/**
 * Phase 18.0: script-check every pending statute-gate entry in ROADMAP.md against its cited source text.
 * For each entry: resolve the cited regulation(s) of CMR 2017 in `src/content/law/cmr.text.json` (or a line range of a
 * Gazette / DGMS circular compilation in `sources/*.txt`), confirm each cited sub-regulation exists, and check that every
 * number in the proposed rule appears in that text (digits or number words). Report only: nothing in src/ is changed.
 * Writes docs/statute-review-checks.md (the evidence table behind docs/STATUTE_REVIEW.md).
 * Run: npx tsx --tsconfig scripts/tsconfig.json scripts/statute-review.ts
 */
import { readFileSync, writeFileSync } from "node:fs";

type Text = { sections: Record<string, string[]> };
const CMR = (JSON.parse(readFileSync("src/content/law/cmr.text.json", "utf8")) as Text).sections;
const lines = (f: string) => readFileSync(`sources/${f}`, "utf8").split("\n");
const GAZ = lines("GAZETTE_NOTIFICATIONS_03072024.txt");
const CIRC = lines("DGMScircularsfrom20182024_06122024.txt");

/** Non-CMR citations: the line ranges (1-based, inclusive) that hold the cited text. */
const RANGES: Record<string, { label: string; text: string }[]> = {
  G40: [{ label: "G.S.R. 985(E), GAZETTE_NOTIFICATIONS_03072024.txt l. 4885–5133", text: GAZ.slice(4884, 5133).join("\n") }],
  G41: [{ label: "DGMS (Tech) Circ. 06/2020 para 14.1.5(c), circular compilation l. 4192–4209", text: CIRC.slice(4191, 4209).join("\n") }],
  G43: [
    { label: "DGMS Tech. Circ. 02/2022 rec. (vi), circular compilation l. 2234–2237", text: CIRC.slice(2233, 2237).join("\n") },
    { label: "DGMS 2020 slope guidelines §3.2 (OCR page), circular compilation l. 4944–4946", text: CIRC.slice(4943, 4946).join("\n") },
  ],
};

const WORDS: [string, string][] = [
  ["five hundred", "500"], ["one-and-a-half", "1.5"], ["one and a half", "1.5"], ["three and a half", "3.5"], ["one and a quarter", "1.25"], ["one-half", "0.5"], ["half", "0.5"],
  ["twice", "2"], ["one", "1"], ["two", "2"], ["three", "3"], ["four", "4"], ["five", "5"], ["six", "6"], ["seven", "7"],
  ["eight", "8"], ["nine", "9"], ["ten", "10"], ["eleven", "11"], ["twelve", "12"], ["fourteen", "14"], ["fifteen", "15"],
  ["sixteen", "16"], ["twenty", "20"], ["twenty-four", "24"], ["twenty four", "24"], ["thirty", "30"], ["forty-five", "45"], ["sixty", "60"],
  ["eighty", "80"], ["ninety", "90"], ["hundred", "100"],
];

/** Numbers in source text, ignoring sub-regulation markers like (5) and cross-references like "regulation 111". */
function textNumbers(t: string): Set<string> {
  const low = t.toLowerCase().replace(/·/g, ".")
    .replace(/\((?:\d{1,3}|[a-z]{1,5})\)/g, " ")
    .replace(/\b(?:regulations?|sub-regulations?|clause|rule|section|form)\s+\d+/g, " ");
  const s = new Set<string>();
  for (const m of low.matchAll(/\d+(?:\.\d+)?/g)) s.add(String(Number(m[0])));
  for (const [w, d] of WORDS) if (new RegExp(`\\b${w}\\b`).test(low)) s.add(d);
  return s;
}

/** Numbers stated in a proposed rule, minus regulation references, grade labels and dates. */
function ruleNumbers(rule: string): string[] {
  const stripped = rule
    .replace(/½/g, ".5")
    .replace(/\b(?:CMR|OSH \(Central\) Rules|Rules) 20\d\d\b/g, " ")
    .replace(/\b(?:Regs?|Rule|Reg\.)\.?\s*\d+(?:\(\w+\))*/gi, " ")
    .replace(/\bG\d+(?:–G\d+)?\b/g, " ")
    .replace(/\b\d{1,2}-\d{1,2}-\d{4}\b/g, " ")
    .replace(/\(\w{1,4}\)/g, " ")
    .replace(/[₀-₉²³]/g, " ");
  const nums = new Set([...stripped.matchAll(/\d+(?:\.\d+)?/g)].map((m) => String(Number(m[0]))));
  // Number words in the rule too ("at least two doors", "once in three months"), except "one"/"half", which are too common.
  const low = stripped.toLowerCase();
  for (const [w, d] of WORDS) if (w !== "one" && w !== "half" && new RegExp(`\\b${w}\\b`).test(low)) nums.add(d);
  return [...nums];
}

/** Paragraphs of a regulation that belong to sub-regulation (s): from its "(s)" paragraph to the next "(n)" one. */
function subText(sec: string[], s: string): string | null {
  const isTop = (p: string) => /^\(\d+\)/.test(p);
  let i = sec.findIndex((p) => p.startsWith(`(${s})`));
  if (i < 0 && s === "1" && /[–-]\s*\(1\)/.test(sec[0])) i = 0;
  if (i < 0) return null;
  const out = [sec[i]];
  for (let j = i + 1; j < sec.length && !isTop(sec[j]); j++) out.push(sec[j]);
  return out.join("\n");
}

/** Top-level regs and sub-regulation markers from a CMR citation like "Regs 124(6), (8), 125(2)(c)". */
function cmrCites(src: string): { reg: string; subs: string[] }[] {
  const m = src.match(/CMR 2017 Regs?\.?\s*(.*?)(?:,\s*(?:Gazette|PDF|`)|\(Chapter|$)/);
  if (!m) return [];
  const out: { reg: string; subs: string[] }[] = [];
  for (const tok of m[1].split(/,\s*/)) {
    const range = tok.match(/^(\d{1,3})?\((\d+)\)\s*[–-]\s*\((\d+)\)/) ?? tok.match(/^(\d{1,3})?\((\d+)\)[^–]*–\s*\((\d+)\)/);
    const top = tok.match(/^(\d{1,3})/);
    if (top) out.push({ reg: top[1], subs: [] });
    const cur = out[out.length - 1];
    if (!cur) continue;
    if (range) for (let i = +range[2]; i <= +range[3]; i++) cur.subs.push(String(i));
    else {
      const sub = tok.replace(/^\d{1,3}/, "").match(/^\((\d+)\)/);
      if (sub) cur.subs.push(sub[1]);
    }
  }
  return out;
}

type Row = { id: string; rule: string; source: string; used: string };
const road = readFileSync("ROADMAP.md", "utf8");
const pending = road.slice(road.indexOf("## Statute gate: pending"), road.indexOf("## Service-worker change"));
const rows: Row[] = [];
for (const l of pending.split("\n")) {
  const c = l.split("|").map((x) => x.trim());
  if (/^G\d+$/.test(c[1] ?? "")) rows.push({ id: c[1], rule: c[3], source: c[4], used: c[5] });
}
// The air-quantity wording change (note under run 1) and L1 (17B3 wording), checked the same way.
rows.push({ id: "air-quantity", rule: "Air quantity at least the greater of 6 m³/min per person employed in the largest shift and 2.5 m³/min per tonne of daily output, whichever is larger, passing along the last ventilation connection (in-bye-most gallery) of every ventilating district.", source: "CMR 2017 Reg. 153(2)", used: "u7-l2" });
rows.push({ id: "L1", rule: "Boundary barrier: no working within half the column (5) pillar-centre distance (galleries ≤ 4.8 m wide) of the reg 111(4) table for the seam's depth, from the mine boundary or a disputed boundary; barriers in more than one seam vertically coincident and the same size; Chief Inspector's written order may vary.", source: "CMR 2017 Regs 121(2), (3)", used: "law book (17B3)" });

const out: string[] = [];
const summary: Record<string, string> = {};
for (const r of rows) {
  let corpus = "";
  let scoped = "";
  const found: string[] = [];
  const problems: string[] = [];
  if (RANGES[r.id]) {
    for (const g of RANGES[r.id]) { corpus += "\n" + g.text; found.push(g.label); }
    scoped = corpus;
  } else if (/CMR 2017 Reg/.test(r.source)) {
    for (const { reg, subs } of cmrCites(r.source)) {
      const sec = CMR[reg];
      if (!sec) { problems.push(`reg ${reg} not found`); continue; }
      const t = sec.join("\n");
      corpus += "\n" + t;
      const missingSubs = subs.filter((s) => subText(sec, s) === null);
      scoped += "\n" + (subs.length ? subs.map((s) => subText(sec, s) ?? "").join("\n") : t);
      found.push(`reg ${reg}${subs.length ? `(${subs.join(",")})` : ""}`);
      if (missingSubs.length) problems.push(`reg ${reg}: sub-reg (${missingSubs.join("),(")}) not located`);
    }
  } else {
    out.push(`| ${r.id} | ${r.source.replace(/\|/g, "/")} | not a Gazette text in sources/ | — | secondary only |`);
    summary[r.id] = "secondary";
    continue;
  }
  const have = textNumbers(corpus);
  const nums = ruleNumbers(r.rule);
  const absent = nums.filter((n) => !have.has(n));
  const haveScoped = textNumbers(scoped);
  const elsewhere = nums.filter((n) => have.has(n) && !haveScoped.has(n));
  const res = problems.length || absent.length || elsewhere.length
    ? [problems.join("; "), absent.length ? `**not in cited text: ${absent.join(", ")}**` : "", elsewhere.length ? `only outside the cited sub-regs: ${elsewhere.join(", ")}` : ""].filter(Boolean).join(" · ")
    : "all found";
  summary[r.id] = res === "all found" ? "ok" : "check";
  out.push(`| ${r.id} | ${r.source.replace(/\|/g, "/")} | ${found.join(", ") || "—"} | ${nums.join(", ") || "none"} | ${res} |`);
}

const n = (k: string) => Object.values(summary).filter((v) => v === k).length;
const md = `# Pending statute entries ↔ source text (Phase 18.0 check)

_Generated by \`npx tsx --tsconfig scripts/tsconfig.json scripts/statute-review.ts\`. Report only; the batches and the human review are in \`docs/STATUTE_REVIEW.md\`._

Method: the regulations each entry cites are read from \`src/content/law/cmr.text.json\` (extracted from \`sources/CMR 2017.txt\`); non-CMR entries read fixed line ranges of \`sources/GAZETTE_NOTIFICATIONS_03072024.txt\` or \`sources/DGMScircularsfrom20182024_06122024.txt\`. Each cited sub-regulation must be present, and every number in the proposed rule must appear in the cited text as digits or a number word (sub-regulation markers and cross-references are ignored, so "(5)" does not count as 5). Numbers are looked for first in the cited sub-regulations (a sub-regulation runs from its \"(n)\" paragraph to the next one) and then in the whole regulation; a number found only outside the cited sub-regulations is flagged. Entries citing a whole regulation are checked over all of it.

Summary: ${n("ok")} all found · ${n("check")} need a look · ${n("secondary")} secondary only.

| id | cited | text located | numbers in rule | result |
|---|---|---|---|---|
${out.join("\n")}
`;
writeFileSync("docs/statute-review-checks.md", md);
console.log(`pending: ${rows.length} entries · ${n("ok")} all found · ${n("check")} need a look · ${n("secondary")} secondary`);
