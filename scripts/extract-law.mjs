#!/usr/bin/env node
/**
 * Phase 17A: extract the Code Underground law books into STRATA's generated law data.
 *
 *   node scripts/extract-law.mjs          write src/content/law/*
 *   node scripts/extract-law.mjs --check  fail (exit 1) if any generated file would change
 *
 * Reads only the `const BOOKS = {…}` JSON literal of sources/code-underground/code-underground.html
 * (never edited). Writes, per book, `<book>.json` (meta, chapters, glossary, stops) and, for books
 * with Gazette text, `<book>.text.json` (`texts.sections` + `texts.extra`, paragraphs verbatim), plus
 * `index.ts` (stop ids for generateStaticParams).
 *
 * Wording is never changed. Card bodies are split at sentence boundaries into `pieces`
 * (≤ 60 words each where a sentence allows); `pieces.join("") === p` is asserted byte for byte.
 * The one owner-approved content overlay (Phase 17, Q3) is `scripts/law/distractor-rewrites.json`:
 * it replaces WRONG options only, never the question, the correct option or the explanation.
 * Output is deterministic: stable key order, 2-space JSON, trailing newline.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SRC = path.join(ROOT, "sources/code-underground/code-underground.html");
const REWRITES = path.join(ROOT, "scripts/law/distractor-rewrites.json");
const OUT = path.join(ROOT, "src/content/law");
const CHECK = process.argv.includes("--check");
const MAX_WORDS = 60;

const html = fs.readFileSync(SRC, "utf8");
const sha1 = crypto.createHash("sha1").update(html).digest("hex");
const a = html.indexOf("const BOOKS = ");
const b = html.indexOf("const BOOK_ORDER");
if (a < 0 || b < 0) throw new Error("BOOKS literal not found");
let lit = html.slice(a + "const BOOKS = ".length, b).trim();
if (lit.endsWith(";")) lit = lit.slice(0, -1);
const BOOKS = JSON.parse(lit);
const orderMatch = html.slice(b).match(/const BOOK_ORDER = (\[[^\]]*\])/);
const BOOK_ORDER = JSON.parse(orderMatch[1]);
const rewrites = fs.existsSync(REWRITES) ? JSON.parse(fs.readFileSync(REWRITES, "utf8")) : {};

const SOURCED = { osh: true, cmr: true, rules: true, mgmt: false };
// Management book (17D): a stop is shown only once it has a re-sourced flow (src/content/mgmtFlows.ts) and is listed here.
const MGMT_SOURCED_FILE = path.join(path.dirname(REWRITES), "mgmt-sourced.json");
const MGMT_JSON = fs.existsSync(MGMT_SOURCED_FILE) ? JSON.parse(fs.readFileSync(MGMT_SOURCED_FILE, "utf8")) : { stops: [] };
const MGMT_SOURCED = new Set(MGMT_JSON.stops);
// A re-sourced stop whose lesson teaches a narrower scope than the old title promises gets an honest title here.
const MGMT_TITLES = MGMT_JSON.titles ?? {};
const words = (t) => t.trim().split(/\s+/).filter(Boolean).length;

/* ---------- sentence split (never rewords) ---------- */
// Tokens that end in "." but do not end a sentence.
const ABBR = new Set(
  "no nos s ss r rr reg regs sch para paras cl cll e.g i.e viz vs etc. approx rs fig art govt dr mr mrs ms st sec secs sub min max ltd co pvt cf ch kg km mm cm sq ft hp kv kw max. u.s ibid hon jt asst addl dy".split(" "),
);
function isAbbrev(before) {
  const m = before.match(/([A-Za-z.]+)\.$/);
  if (!m) return false;
  const w = m[1].toLowerCase();
  if (w === "etc") return false; // "etc." may end a sentence; a capital after it starts a new one
  if (/^[a-z]$/i.test(w)) return true; // initials, "s.", "r."
  return ABBR.has(w) || ABBR.has(w + ".");
}
/** Split into sentences; whitespace after a sentence stays on that sentence, so join("") is exact. */
export function sentences(p) {
  const out = [];
  let start = 0;
  const re = /[.?!][’”'")\]]*(\s+)(?=[A-Z0-9(“‘"'])/g;
  let m;
  while ((m = re.exec(p))) {
    const endPunct = m.index + m[0].length - m[1].length;
    const before = p.slice(start, endPunct).replace(/[’”'")\]]+$/, "");
    if (isAbbrev(before)) continue;
    // "1. " style list numbers and decimals are not sentence ends
    if (/(^|\s)\d+\.$/.test(before) && /^\s+\d/.test(p.slice(endPunct))) continue;
    out.push(p.slice(start, m.index + m[0].length));
    start = m.index + m[0].length;
  }
  if (start < p.length) out.push(p.slice(start));
  return out;
}
/** Group sentences into the fewest pieces of ≤ MAX_WORDS, then balance them (minimise the longest). */
export function pack(sents) {
  const w = sents.map(words);
  const n = sents.length;
  const total = w.reduce((x, y) => x + y, 0);
  if (total <= MAX_WORDS) return [sents.join("")];
  // best[i] = [pieces, maxLen, cuts] for sents[0..i)
  const best = [[0, 0, []]];
  for (let i = 1; i <= n; i++) {
    let cand = null;
    let sum = 0;
    for (let j = i - 1; j >= 0; j--) {
      sum += w[j];
      if (sum > MAX_WORDS && j < i - 1) break; // a single long sentence may stand alone
      const prev = best[j];
      const c = [prev[0] + 1, Math.max(prev[1], sum), [...prev[2], j]];
      if (!cand || c[0] < cand[0] || (c[0] === cand[0] && c[1] < cand[1])) cand = c;
    }
    best[i] = cand;
  }
  const cuts = [...best[n][2], n];
  const pieces = [];
  for (let k = 0; k < cuts.length - 1; k++) pieces.push(sents.slice(cuts[k], cuts[k + 1]).join(""));
  return pieces;
}

/* ---------- build ---------- */
const longSentences = [];
const rewriteLog = [];
const stopIds = {};
function item(bookId, stopId, slot, x) {
  const o = [...x.o];
  const rw = [];
  const r = rewrites[bookId]?.[`${stopId}@${slot}`];
  if (r) {
    for (const [k, text] of Object.entries(r.o)) {
      const i = Number(k);
      if (i === x.a) throw new Error(`${stopId}@${slot}: rewrite targets the correct option`);
      if (!o[i]) throw new Error(`${stopId}@${slot}: rewrite index ${i} out of range`);
      if (r.was?.[k] !== undefined && r.was[k] !== o[i]) throw new Error(`${stopId}@${slot}: source option ${i} changed; review the rewrite`);
      rewriteLog.push({ bookId, stopId, slot, i, from: o[i], to: text });
      o[i] = text;
      rw.push(i);
    }
  }
  const out = { role: x.role, q: x.q, o, a: x.a, w: x.w };
  if (rw.length) out.rw = rw.sort();
  return out;
}

function card(bookId, stopId, k, c) {
  const pieces = pack(sentences(c.p));
  if (pieces.join("") !== c.p) throw new Error(`${stopId} card ${k}: split does not rejoin byte-identically`);
  pieces.forEach((pc) => {
    if (words(pc) > MAX_WORDS) longSentences.push({ bookId, stopId, card: k, words: words(pc), text: pc.trim() });
  });
  const out = { s: c.s, h: c.h, p: c.p, pieces };
  if (c.n) out.n = c.n;
  if (c.ex) out.ex = c.ex;
  if (c.m) out.m = c.m;
  return out;
}

function stop(bookId, st) {
  const mg = bookId === "mgmt" && MGMT_SOURCED.has(st.id);
  const out = {
    id: st.id,
    ch: st.ch,
    t: mg && MGMT_TITLES[st.id] ? MGMT_TITLES[st.id] : st.t,
    secs: st.secs,
    tags: mg ? [] : st.tags, // the old map labels are unsourced claims: a re-sourced stop shows none
    cam: st.cam,
  };
  if (st.fx) out.fx = st.fx;
  if (st.part) out.part = st.part;
  if (st.extra !== undefined) out.extra = st.extra;
  out.sourced = mg || SOURCED[bookId];
  out.cards = st.cards.map((c, k) => card(bookId, st.id, k, c));
  out.sit = item(bookId, st.id, "sit", st);
  out.qs = st.qs.map((q, k) => item(bookId, st.id, `q${k}`, q));
  return out;
}

const files = new Map();
const bookMeta = {};
const header = `scripts/extract-law.mjs from sources/code-underground/code-underground.html (sha1 ${sha1}); do not hand-edit`;
for (const id of BOOK_ORDER) {
  const bk = BOOKS[id];
  const out = { _generated: header, id: bk.id, title: bk.title, short: bk.short, unit: bk.unit, unitName: bk.unitName };
  if (bk.headWord !== undefined) out.headWord = bk.headWord;
  if (bk.cite !== undefined) out.cite = bk.cite;
  out.total = bk.total;
  out.note = bk.note;
  out.sourced = SOURCED[id];
  out.hasText = !!bk.texts;
  out.extra = bk.extra ?? [];
  if (bk.skip) out.skip = bk.skip;
  if (bk.skipWhy) out.skipWhy = bk.skipWhy;
  out.chapters = bk.chapters;
  out.glossary = bk.glossary;
  out.stops = bk.stops.map((st) => stop(id, st));
  stopIds[id] = out.stops.map((s) => s.id);
  const chapters = [];
  for (const st of out.stops) {
    if (!st.sourced) continue;
    const last = chapters[chapters.length - 1];
    if (last && last.ch === st.ch) last.stops.push(st.id);
    else chapters.push({ ch: st.ch, name: bk.chapters[st.ch] ?? "", stops: [st.id] });
  }
  if (new Set(chapters.map((c) => c.ch)).size !== chapters.length) throw new Error(`${id}: a chapter's stops are not contiguous`);
  bookMeta[id] = { title: bk.title, short: bk.short, chapters };
  files.set(`${id}.json`, JSON.stringify(out, null, 2) + "\n");
  if (bk.texts) files.set(`${id}.text.json`, JSON.stringify({ _generated: header, id, sections: bk.texts.sections, extra: bk.texts.extra ?? {} }, null, 2) + "\n");
}
// Stale rewrites (targets that no longer exist) are an error, not silently ignored.
for (const [bookId, m] of Object.entries(rewrites))
  for (const key of bookId.startsWith("_") ? [] : Object.keys(m)) {
    if (key.startsWith("_")) continue;
    const [stopId, slot] = key.split("@");
    const st = BOOKS[bookId]?.stops.find((s) => s.id === stopId);
    if (!st || (slot !== "sit" && !st.qs[Number(slot.slice(1))])) throw new Error(`rewrite target ${bookId}/${key} not found`);
  }

files.set(
  "index.ts",
  `// Generated by ${header}.\n// Stop ids per law book, for generateStaticParams (the books themselves are lazy-loaded JSON).\n` +
    `export const LAW_BOOK_ORDER = ${JSON.stringify(BOOK_ORDER)} as const;\n` +
    `export const LAW_STOP_IDS: Record<(typeof LAW_BOOK_ORDER)[number], string[]> = ${JSON.stringify(stopIds, null, 2)};\n` +
    `// Per book, for the Law Path cards (17B1b): title, short name and its sourced stops grouped by chapter in book order.\n` +
    `export interface LawBookMeta { title: string; short: string; chapters: { ch: string; name: string; stops: string[] }[] }\n` +
    `export const LAW_BOOK_META: Record<(typeof LAW_BOOK_ORDER)[number], LawBookMeta> = ${JSON.stringify(bookMeta, null, 2)};\n`,
);
files.set(
  "extract-report.json",
  JSON.stringify({ _generated: header, longSentences, rewrites: rewriteLog }, null, 2) + "\n",
);

let changed = 0;
fs.mkdirSync(OUT, { recursive: true });
for (const [name, text] of files) {
  const p = path.join(OUT, name);
  const old = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
  if (old === text) continue;
  changed++;
  if (CHECK) console.error(`✗ ${name} is out of date`);
  else {
    if (old && text.length < old.length * 0.9) console.warn(`! ${name} shrank ${old.length} → ${text.length} bytes; diff it before committing`);
    fs.writeFileSync(p, text);
  }
}
const screens = [...files.keys()].filter((n) => /^[a-z]+\.json$/.test(n) && n !== "extract-report.json");
console.log(`law: ${BOOK_ORDER.length} books, ${Object.values(stopIds).flat().length} stops, ${longSentences.length} pieces > ${MAX_WORDS} words kept whole, ${rewriteLog.length} distractor rewrites, ${screens.length} book files`);
if (CHECK) {
  if (changed) process.exit(1);
  console.log("extract:law --check: generated files are up to date");
} else console.log(`wrote ${changed} file(s) to src/content/law/`);
