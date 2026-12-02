/**
 * Phase 17A law-data checks, run inside `npm run validate`.
 *
 * Errors (structure): generated files up to date; counts equal the source; pieces rejoin; no empty
 * screens; answers in range; numeric cites and stop `secs` exist in the Gazette text; law situations
 * ≤ 60 words; answer-slot ≤ 40 % and correct-is-longest ≤ 40 % per sourced book.
 * Warnings (trust, listed for the owner, never auto-fixed): unresolved text cites, numbers in a card
 * or explanation not found in the cited text, Gazette paragraphs not verbatim in `sources/*.txt`,
 * single sentences > 60 words. The lists are written to `docs/law-check/<book>.md` (generated).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { citeKeys, lawArrange, lawItems, type LawBook, type LawText } from "../../src/lib/law";
import { lawFlow } from "../../src/lib/lawFlow";

const ROOT = path.resolve(__dirname, "../..");
const LAW = path.join(ROOT, "src/content/law");
const DOCS = path.join(ROOT, "docs/law-check");
const SOURCE_TXT: Record<string, string> = {
  osh: "OSH Code 2020.txt",
  cmr: "CMR 2017.txt",
  rules: "Occupational_Safety_Rules, 2026.txt",
};
const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

/* ---------- numbers ---------- */
const UNITS: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const ORD: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, fifteenth: 15, twentieth: 20, thirtieth: 30 };

/** Every number a legal text states, in digits or words (Indian grouping and lakh/crore normalised). */
function lawNumbers(text: string): Set<string> {
  const out = new Set<string>();
  const t = text.toLowerCase().replace(/(\d),(?=\d)/g, "$1");
  for (const m of t.matchAll(/\d+(?:\.\d+)?/g)) add(out, Number(m[0]));
  for (const m of t.matchAll(/(\d+(?:\.\d+)?)\s*(lakh|lakhs|crore|crores)/g)) add(out, Number(m[1]) * (m[2].startsWith("lakh") ? 1e5 : 1e7));
  // word numbers: "forty-eight", "one hundred and fifty", "two thousand", "one-half", "one-third"
  const vocab = [...Object.keys(UNITS), ...Object.keys(TENS), "hundred", "thousand", "lakhs", "lakh", "crores", "crore"].sort((x, y) => y.length - x.length).join("|");
  const re = new RegExp(`\\b((?:(?:${vocab})\\b(?:[\\s-]+(?:and[\\s-]+)?)?)+)`, "g");
  for (const m of t.matchAll(re)) {
    let total = 0;
    let cur = 0;
    let any = false;
    for (const w of m[1].split(/[\s-]+/).filter(Boolean)) {
      if (w in UNITS) {
        cur += UNITS[w];
        any = true;
      } else if (w in TENS) {
        cur += TENS[w];
        any = true;
      } else if (w === "hundred") cur = (cur || 1) * 100;
      else if (w === "thousand" || w.startsWith("lakh") || w.startsWith("crore")) {
        total += (cur || 1) * (w === "thousand" ? 1000 : w.startsWith("lakh") ? 1e5 : 1e7);
        cur = 0;
      }
    }
    if (any || total) add(out, total + cur);
  }
  for (const [w, v] of Object.entries(ORD)) if (new RegExp(`\\b${w}\\b`).test(t)) add(out, v);
  if (/\bhalf\b|one-half/.test(t)) add(out, 0.5);
  if (/one-third/.test(t)) add(out, 1 / 3);
  if (/\bdouble\b|\btwice\b/.test(t)) add(out, 2);
  return out;
}
function add(s: Set<string>, n: number) {
  if (Number.isFinite(n)) s.add(String(+n.toFixed(4)));
}
/** Numbers a card states in digits, skipping references to other sections/regs/rules/forms. */
function cardNumbers(text: string): string[] {
  const t = text.replace(/(\d),(?=\d{2,3}\b)/g, "$1");
  const out: string[] = [];
  const ref = /(?:\bs\.\s?|\bss\.\s?|\bsections?\s|\bregs?\.?\s|\bregulations?\s|\brules?\s|\bforms?[\s-]|\bchapter\s|\bsch(?:edule)?\.?\s|\bpara\.?\s|\bG\.S\.R\.\s?|\bAct\s(?:of\s)?|\bNo\.\s?)$/i;
  for (const m of t.matchAll(/\d+(?:\.\d+)?/g)) {
    const before = t.slice(Math.max(0, m.index! - 14), m.index);
    if (ref.test(before)) continue;
    if (/^\d{4}$/.test(m[0]) && Number(m[0]) >= 1850 && Number(m[0]) <= 2030) continue; // years of Acts
    const after = t.slice(m.index! + m[0].length, m.index! + m[0].length + 8);
    let v = Number(m[0]);
    if (/^\s*(lakh)/i.test(after)) v *= 1e5;
    if (/^\s*(crore)/i.test(after)) v *= 1e7;
    out.push(String(+v.toFixed(4)));
  }
  return [...new Set(out)];
}

/* ---------- verbatim ---------- */
const squash = (t: string) =>
  t
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

/** true when every character of `a` occurs in `b` in order. */
function subseq(a: string, b: string): boolean {
  let j = 0;
  for (let i = 0; i < b.length && j < a.length; i++) if (b[i] === a[j]) j++;
  return j === a.length;
}

function sourceBooks() {
  const s = fs.readFileSync(path.join(ROOT, "sources/code-underground/code-underground.html"), "utf8");
  const a = s.indexOf("const BOOKS = ") + 14;
  let lit = s.slice(a, s.indexOf("const BOOK_ORDER")).trim();
  if (lit.endsWith(";")) lit = lit.slice(0, -1);
  return JSON.parse(lit) as Record<string, { stops: { cards: unknown[]; qs: unknown[] }[]; texts?: { sections: Record<string, unknown> } }>;
}

export function runLawChecks(fail: (m: string) => void): { checks: number; summary: string } {
  let checks = 0;
  try {
    execFileSync("node", [path.join(ROOT, "scripts/extract-law.mjs"), "--check"], { stdio: "pipe" });
  } catch (e) {
    fail(`law: generated files are out of date — run node scripts/extract-law.mjs\n${(e as { stderr?: Buffer }).stderr?.toString() ?? ""}`);
  }
  const SRC = sourceBooks();
  const report = JSON.parse(fs.readFileSync(path.join(LAW, "extract-report.json"), "utf8")) as {
    longSentences: { bookId: string; stopId: string; card: number; words: number; text: string }[];
    rewrites: { bookId: string; stopId: string; slot: string; i: number; from: string; to: string }[];
  };
  const lines: string[] = [];
  const verbatim: Record<string, Record<string, Record<number, "start" | "none">>> = {};
  fs.mkdirSync(DOCS, { recursive: true });

  for (const id of ["osh", "cmr", "rules", "mgmt"] as const) {
    const book = JSON.parse(fs.readFileSync(path.join(LAW, `${id}.json`), "utf8")) as LawBook;
    const textPath = path.join(LAW, `${id}.text.json`);
    const text: LawText | null = fs.existsSync(textPath) ? JSON.parse(fs.readFileSync(textPath, "utf8")) : null;
    const src = SRC[id];
    const at = `law ${id}`;
    checks++;

    // counts equal the source
    if (book.stops.length !== src.stops.length) fail(`${at}: ${book.stops.length} stops vs ${src.stops.length} in source`);
    const cards = book.stops.reduce((n, s) => n + s.cards.length, 0);
    const srcCards = src.stops.reduce((n, s) => n + s.cards.length, 0);
    if (cards !== srcCards) fail(`${at}: ${cards} cards vs ${srcCards} in source`);
    const qs = book.stops.reduce((n, s) => n + s.qs.length, 0);
    const srcQs = src.stops.reduce((n, s) => n + s.qs.length, 0);
    if (qs !== srcQs) fail(`${at}: ${qs} checks vs ${srcQs} in source`);
    if (text && src.texts && Object.keys(text.sections).length !== Object.keys(src.texts.sections).length) fail(`${at}: section count differs from source`);
    if (book.sourced !== !!text) fail(`${at}: sourced flag disagrees with Gazette text presence`);

    const ids = new Set<string>();
    const unresolved: string[] = [];
    const numMiss: string[] = [];
    const whyMiss: string[] = [];
    let screens = 0;
    for (const st of book.stops) {
      checks++;
      if (ids.has(st.id)) fail(`${at}: duplicate stop id ${st.id}`);
      ids.add(st.id);
      if (st.sourced !== book.sourced) fail(`${at} ${st.id}: stop sourced flag differs from book`);
      if (!st.cards.length) fail(`${at} ${st.id}: no cards`);
      for (const it of [st.sit, ...st.qs]) {
        if (it.o.length < 2 || it.a < 0 || it.a >= it.o.length) fail(`${at} ${st.id}: answer out of range`);
        if (it.o.some((o) => !o.trim()) || !it.q.trim() || !it.w.trim()) fail(`${at} ${st.id}: empty question, option or explanation`);
        if (new Set(it.o).size !== it.o.length) fail(`${at} ${st.id}: duplicate options in "${it.q.slice(0, 40)}"`);
      }
      if (book.sourced && words(st.sit.q) > 60) fail(`${at} ${st.id}: situation scene is ${words(st.sit.q)} words (> 60)`);
      for (const c of st.cards) screens += c.pieces.length;
      if (!text) continue;
      const secKeys = st.secs.map(String);
      for (const k of secKeys) if (!text.sections[k] && !text.extra[k]) fail(`${at} ${st.id}: stop sec ${k} not in Gazette text`);
      const stopText = secKeys.map((k) => (text.sections[k] ?? text.extra[k] ?? []).join(" ")).join(" ");
      const cardCiteText: string[] = [];
      st.cards.forEach((c, k) => {
        if (c.pieces.join("") !== c.p) fail(`${at} ${st.id} card ${k}: pieces do not rejoin to p`);
        if (c.pieces.some((p) => !p.trim()) || !c.h.trim()) fail(`${at} ${st.id} card ${k}: empty screen or heading`);
        const keys = citeKeys(c.s, text);
        for (const key of keys) if (!text.sections[key] && !text.extra[key]) fail(`${at} ${st.id} card ${k}: cite "${c.s}" names ${key}, not in Gazette text`);
        if (!keys.length) {
          unresolved.push(`| \`${st.id}\` | ${k + 1} | ${c.s} | ${c.h} |`);
          return;
        }
        const cited = keys.map((key) => (text.sections[key] ?? text.extra[key]).join(" ")).join(" ");
        cardCiteText.push(cited);
        const have = lawNumbers(cited + " " + c.s);
        const stated = cardNumbers([c.p, ...(c.n ?? []).flat()].join(" "));
        const miss = stated.filter((x) => !have.has(x));
        if (miss.length) numMiss.push(`| \`${st.id}\` | ${k + 1} | ${c.s} | ${miss.join(", ")} |`);
      });
      const haveStop = lawNumbers(stopText + " " + cardCiteText.join(" ") + " " + st.cards.map((c) => c.s).join(" "));
      [st.sit, ...st.qs].forEach((it, k) => {
        const miss = cardNumbers(it.o[it.a] + " " + it.w).filter((x) => !haveStop.has(x));
        if (miss.length) whyMiss.push(`| \`${st.id}\` | ${k === 0 ? "situation" : `check ${k}`} | ${miss.join(", ")} |`);
      });
    }

    // answer slots and correct-is-longest, after the render-time shuffle
    const items = lawItems(book);
    const slots = [0, 0, 0, 0, 0, 0];
    let longest = 0;
    for (const it of items) {
      const perm = lawArrange(book, it.key, it.item);
      slots[perm.indexOf(it.item.a)]++;
      const len = (t: string) => t.trim().length;
      const c = len(it.item.o[it.item.a]);
      if (it.item.o.every((o, k) => k === it.item.a || len(o) < c)) longest++;
    }
    let longestAuthored = 0;
    for (const it of lawItems(book, true)) {
      const len = (t: string) => t.trim().length;
      const c = len(it.item.o[it.item.a]);
      if (it.item.o.every((o, k) => k === it.item.a || len(o) < c)) longestAuthored++;
    }
    const allItems = lawItems(book, true).length;
    if (book.sourced && items.length) {
      checks++;
      const share = Math.max(...slots) / items.length;
      if (share > 0.4) fail(`${at}: ${Math.round(share * 100)} % of correct answers in one slot (> 40 %)`);
      if (longest / items.length > 0.4) fail(`${at}: correct option is the longest in ${longest}/${items.length} items (> 40 %)`);
    }

    // Gazette text verbatim against sources/*.txt
    const verb: string[] = [];
    const flags: Record<string, Record<number, "start" | "none">> = {};
    let paras = 0;
    let exact = 0;
    let prefix = 0;
    if (text && SOURCE_TXT[id]) {
      const hay = squash(fs.readFileSync(path.join(ROOT, "sources", SOURCE_TXT[id]), "utf8"));
      for (const [key, ps] of [...Object.entries(text.sections), ...Object.entries(text.extra)])
        ps.forEach((p, k) => {
          paras++;
          const sq = squash(p);
          if (!sq || hay.includes(sq)) return void exact++;
          // Library label (17B2): a paragraph whose start is found and whose letters all follow in order within the next
          // stretch of the PDF text differs only by PDF layout (margin notes, running heads); it is not labelled.
          const at0 = hay.indexOf(sq.slice(0, 60));
          if (at0 < 0) (flags[key] ??= {})[k] = "none";
          else if (!subseq(sq, hay.slice(at0, at0 + sq.length * 2 + 400))) (flags[key] ??= {})[k] = "start";
          if (hay.includes(sq.slice(0, 60))) {
            prefix++;
            verb.push(`| ${key} | ${k + 1} | start found, rest differs | ${p.slice(0, 70).replace(/\|/g, "/")}… |`);
          } else verb.push(`| ${key} | ${k + 1} | not found | ${p.slice(0, 70).replace(/\|/g, "/")}… |`);
        });
    }

    const longS = report.longSentences.filter((l) => l.bookId === id);
    const rw = report.rewrites.filter((r) => r.bookId === id);
    const md = [
      `# Law check: ${book.title}`,
      ``,
      `Generated by \`npm run validate\` (scripts/lib/law-checks.ts) from \`src/content/law/${id}.json\`. Do not hand-edit; fact-checker findings live in \`docs/law-check/fact-check.md\`.`,
      ``,
      `- Stops ${book.stops.length} · cards ${cards} · explain screens ${screens} · situations ${book.stops.length} · checks ${qs}${text ? ` · Gazette sections ${Object.keys(text.sections).length} (+${Object.keys(text.extra).length} extra)` : " · no Gazette text (hidden until re-sourced, 17D)"}`,
      `- Correct option is the longest: ${longestAuthored}/${allItems} after the distractor rewrites (${rw.length} wrong options rewritten). Answer slots after the shuffle: A/B/C ${slots.slice(0, 3).join("/")}.`,
      text ? `- Gazette paragraphs: ${paras}; verbatim in \`sources/${SOURCE_TXT[id]}\`: ${exact}; start found only: ${prefix}; not found: ${paras - exact - prefix}.` : `- No Gazette text.`,
      ``,
      `## Unresolved cites (${unresolved.length})`,
      `These screens show the cite as written and get no "Read the law" link.`,
      ``,
      `| Stop | Card | Cite | Heading |`,
      `|---|---|---|---|`,
      ...unresolved,
      ``,
      `## Card numbers not found in the cited text (${numMiss.length} cards)`,
      `Each number in the card body and numbers strip, normalised (digit grouping, number words, lakh), must appear in the cited section's text or the cite. Many misses are derived values (a half, a sum, "more than 10,000" restated as "10,001"). The owner decides per card: keep, or drop the card. Nothing is auto-fixed.`,
      ``,
      `| Stop | Card | Cite | Numbers not found |`,
      `|---|---|---|---|`,
      ...numMiss,
      ``,
      `## Answer and explanation numbers not found in the stop's sections (${whyMiss.length} items)`,
      ``,
      `| Stop | Item | Numbers not found |`,
      `|---|---|---|`,
      ...whyMiss,
      ``,
      `## Gazette paragraphs not verbatim in sources/ (${verb.length})`,
      `Mostly tables the old app turned into prose and paragraphs that cross a page break. The Law Library labels these.`,
      ``,
      `| Section | Para | Result | Starts |`,
      `|---|---|---|---|`,
      ...verb,
      ``,
      `## Single sentences over 60 words, kept whole (${longS.length})`,
      ``,
      `| Stop | Card | Words |`,
      `|---|---|---|`,
      ...longS.map((l) => `| \`${l.stopId}\` | ${l.card + 1} | ${l.words} |`),
      ``,
      `## Distractor rewrites (${rw.length})`,
      `Owner decision Q3 (2026-11-29): wrong options only, so the correct option is not the longest in more than 40 % of items. The question, the correct option and the explanation are unchanged. Source: \`scripts/law/distractor-rewrites.json\`.`,
      ``,
      `| Stop | Item | Option | Was | Now |`,
      `|---|---|---|---|---|`,
      ...rw.map((r) => `| \`${r.stopId}\` | ${r.slot === "sit" ? "situation" : `check ${Number(r.slot.slice(1)) + 1}`} | ${"ABC"[r.i]} | ${r.from.replace(/\|/g, "/")} | ${r.to.replace(/\|/g, "/")} |`),
      ``,
    ].join("\n");
    // 17B1a: the run-time law flow (lawFlow) for every sourced stop: screen count, cite on every screen, wording and
    // answers unchanged by the display order, one SRS key per multiple-choice screen.
    for (const st of book.stops) {
      if (!st.sourced) continue;
      checks++;
      const lf = lawFlow(book, st);
      const fl = lf.stage.flow ?? [];
      const w = `${at} ${st.id} flow`;
      const pieces = st.cards.reduce((n, c) => n + c.pieces.length, 0);
      if (fl.length !== 1 + pieces + st.qs.length) fail(`${w}: ${fl.length} screens, expected ${1 + pieces + st.qs.length}`);
      if (lf.keys.length !== fl.length) fail(`${w}: keys/screens mismatch`);
      const items = [st.sit, ...st.qs];
      let mcI = 0;
      const shown: string[] = [];
      fl.forEach((f, k) => {
        const meta = "law" in f ? f.law : undefined;
        if (!meta?.cite.trim()) fail(`${w} screen ${k + 1}: no cite`);
        if (f.kind === "explain") {
          if (!f.text.trim()) fail(`${w} screen ${k + 1}: empty`);
          shown.push(f.text);
          if (lf.keys[k] !== null) fail(`${w} screen ${k + 1}: explain has an SRS key`);
        } else if (f.kind === "situation" || f.kind === "check") {
          const it = items[mcI++];
          const sameSet = f.options.length === it.o.length && [...f.options].sort().join("\u0000") === [...it.o].sort().join("\u0000");
          if (!sameSet) fail(`${w} screen ${k + 1}: options changed`);
          if (f.options[f.answer] !== it.o[it.a]) fail(`${w} screen ${k + 1}: answer moved off the correct option`);
          if (f.why[f.answer] !== it.w) fail(`${w} screen ${k + 1}: explanation changed`);
          const want = mcI === 1 ? `law:${st.id}@sit` : `law:${st.id}@q${mcI - 2}`;
          if (lf.keys[k] !== want) fail(`${w} screen ${k + 1}: SRS key ${lf.keys[k]} ≠ ${want}`);
        } else fail(`${w} screen ${k + 1}: unexpected kind ${f.kind}`);
      });
      const norm = (t: string) => t.replace(/\s+/g, " ").trim();
      if (norm(shown.join(" ")) !== norm(st.cards.map((c) => c.p).join(" "))) fail(`${w}: shown card text differs from the cards`);
    }

    if (text) verbatim[id] = flags;
    const docPath = path.join(DOCS, `${id}.md`);
    if (!fs.existsSync(docPath) || fs.readFileSync(docPath, "utf8") !== md) fs.writeFileSync(docPath, md);
    lines.push(
      `${id.padEnd(5)} stops ${book.stops.length} · screens ${screens} · checks ${qs} · unresolved cites ${unresolved.length} · number misses ${numMiss.length} cards / ${whyMiss.length} items · not verbatim ${verb.length} · long sentences ${longS.length} · slots ${slots.slice(0, 3).join("/")} · longest-correct ${longestAuthored}/${allItems}${book.sourced ? "" : " (hidden)"}`,
    );
  }
  // Law Library (17B2) labels these paragraphs: generated here, never hand-edited.
  const vPath = path.join(ROOT, "src/content/lawVerbatim.gen.json");
  const vOut =
    JSON.stringify(
      { _generated: "npm run validate (scripts/lib/law-checks.ts): Gazette paragraphs not verbatim in sources/*.txt, by book → section → paragraph index; do not hand-edit", ...verbatim },
      null,
      2,
    ) + "\n";
  if (!fs.existsSync(vPath) || fs.readFileSync(vPath, "utf8") !== vOut) fs.writeFileSync(vPath, vOut);
  return { checks, summary: `law books (warnings listed in docs/law-check/):\n  ` + lines.join("\n  ") };
}
