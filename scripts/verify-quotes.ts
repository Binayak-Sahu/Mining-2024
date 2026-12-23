/**
 * Quote verifier: every quoted excerpt in research/*.md must actually occur in its source text.
 *
 * Source text lives in research/cache/<file>.txt (public-domain texts, committed) or
 * research/cache/private/<refId>.txt (copyrighted texts — gitignored, fetched locally), or in
 * sources/<name>.txt (owner-supplied documents). Excerpts split on "…" must each be found, in order.
 * Rows that cite the statute register (statutes.ts) are checked against src/content/statutes.ts.
 *
 * Also writes src/content/excerpts.gen.ts (lesson → ref → [{excerpt, location}]) for the Source sheet.
 *
 *   npx tsx scripts/verify-quotes.ts         (part of `npm run validate`)
 * Exit 1 if any excerpt is NOT FOUND.
 *
 * Missing source text (e.g. the deploy, which has no research/cache/private/): a quote is KEPT when the committed
 * excerpts.gen.ts already holds the identical excerpt for the same lesson, reference and location, because an earlier
 * run with the text present verified it. A new or changed quote is never kept: it is SKIPPED and listed at the end.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(__dirname, "..");
const RESEARCH = join(ROOT, "research");
const GEN = "src/content/excerpts.gen.ts";

/** Which text file holds each reference (default: research/cache/private/<refId>.txt). */
const SOURCE_FILE: Record<string, string> = {
  "niosh-ic9486-ch1": "research/cache/niosh-ic9486.txt",
  "niosh-ic9486-ch10": "research/cache/niosh-ic9486.txt",
  "niosh-ic9486-ch6": "research/cache/niosh-ic9486.txt",
  "niosh-ic9486-ch2": "research/cache/niosh-ic9486.txt",
  "niosh-hoc": "research/cache/niosh-hoc.txt",
  "cmr-2017-153": "src/content/statutes.ts",
  "cmr-2017": "sources/CMR 2017.txt",
  "gsr-976-2018": "sources/GAZETTE_NOTIFICATIONS_03072024.txt",
  "niosh-ic9486-ch5": "research/cache/niosh-ic9486.txt",
  "niosh-ic9486-ch12": "research/cache/niosh-ic9486.txt",
  "niosh-ic9486-ch14": "research/cache/niosh-ic9486.txt",
  "osh-code-2020": "sources/OSH Code 2020.txt",
  "osh-rules-2026": "sources/Occupational_Safety_Rules, 2026.txt",
  "dgms-circulars": "sources/DGMScircularsfrom20182024_06122024.txt",
};

function norm(t: string): string {
  return t
    .replace(/ﬂ/g, "fl")
    .replace(/ﬁ/g, "fi")
    .replace(/ﬀ/g, "ff")
    .replace(/­/g, "")
    .replace(/(\w)-\s*\n\s*(\w)/g, "$1$2") // re-join words hyphenated across lines
    .replace(/[‘’`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—−]/g, "-")
    .replace(/þ/g, "+")
    .replace(/¼/g, "=")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();
}
const squash = (t: string) => t.replace(/[^a-z0-9%.]/g, "");

const textCache = new Map<string, { plain: string; squashed: string } | null>();
function sourceText(ref: string): { plain: string; squashed: string } | null {
  if (textCache.has(ref)) return textCache.get(ref)!;
  const candidates = [SOURCE_FILE[ref], `research/cache/${ref}.txt`, `research/cache/private/${ref}.txt`, `sources/${ref}.txt`].filter(Boolean) as string[];
  let out: { plain: string; squashed: string } | null = null;
  for (const c of candidates) {
    const p = join(ROOT, c);
    if (existsSync(p)) {
      const plain = norm(readFileSync(p, "utf8"));
      out = { plain, squashed: squash(plain) };
      break;
    }
  }
  textCache.set(ref, out);
  return out;
}

/** All fragments of an excerpt occur in order (whitespace-insensitive fallback for column-broken PDFs). */
function found(excerpt: string, src: { plain: string; squashed: string }): boolean {
  const frags = excerpt
    .split(/…|\.\.\./)
    .map((f) => norm(f))
    .filter((f) => f.length > 0);
  let at = 0;
  let atSq = 0;
  for (const f of frags) {
    const i = src.plain.indexOf(f, at);
    if (i >= 0) {
      at = i + f.length;
      continue;
    }
    const sq = squash(f);
    const j = src.squashed.indexOf(sq, atSq);
    if (j < 0) return false;
    atSq = j + sq.length;
  }
  return true;
}

interface Row {
  lesson: string;
  claim: string;
  ref: string;
  excerpt: string;
  location: string;
  line: number;
}

function rows(): Row[] {
  const out: Row[] = [];
  for (const f of readdirSync(RESEARCH).filter((x) => x.endsWith(".md"))) {
    const lesson = f.replace(/\.md$/, "");
    const lines = readFileSync(join(RESEARCH, f), "utf8").split("\n");
    lines.forEach((l, n) => {
      if (!/^\|\s*\d+\s*\|/.test(l)) return; // claims-table rows start with "| <number> |"
      const cells = l.split("|").map((c) => c.trim());
      // | # | claim | ref | excerpt | location |
      const [, , claim, ref, excerpt, location] = cells;
      if (!ref || excerpt === undefined) return;
      out.push({ lesson, claim, ref, excerpt, location: location ?? "", line: n + 1 });
    });
  }
  return out;
}

type Excerpts = Record<string, Record<string, { excerpt: string; location: string }[]>>;
const quoteKey = (lesson: string, ref: string, excerpt: string, location: string) => JSON.stringify([lesson, ref, excerpt, location]);

/** Quotes in the committed excerpts.gen.ts (git HEAD; the file on disk when git is not available). */
function lastVerified(): Set<string> {
  let text = "";
  try {
    text = execFileSync("git", ["show", `HEAD:${GEN}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    if (existsSync(join(ROOT, GEN))) text = readFileSync(join(ROOT, GEN), "utf8");
  }
  const out = new Set<string>();
  if (!text) return out;
  const data = JSON.parse(text.slice(text.indexOf("= {") + 2).trim().replace(/;$/, "")) as Excerpts;
  for (const [lesson, refs] of Object.entries(data)) for (const [ref, list] of Object.entries(refs)) for (const q of list) out.add(quoteKey(lesson, ref, q.excerpt, q.location));
  return out;
}

const all = rows();
const verified = lastVerified();
const unverified: string[] = [];
let foundN = 0;
let kept = 0;
let missing = 0;
let skipped = 0;
const excerpts: Excerpts = {};
for (const r of all) {
  const quotes = [...r.excerpt.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const tag = `${r.lesson}.md:${r.line} [${r.ref}]`;
  if (r.ref === "cmr-2017-153" || /statutes\.ts/.test(r.excerpt)) {
    const st = sourceText("cmr-2017-153");
    const ok = !!st && st.plain.includes("1.25 % in any place");
    if (ok) foundN++;
    else missing++;
    console.log(`${ok ? "FOUND    " : "NOT FOUND"} ${tag} statute register`);
    continue;
  }
  if (!quotes.length) {
    skipped++;
    console.log(`SKIPPED   ${tag} (no quoted excerpt: ${r.excerpt.slice(0, 50)})`);
    continue;
  }
  const src = sourceText(r.ref);
  const excerpt = quotes.join(" … ");
  if (!src && verified.has(quoteKey(r.lesson, r.ref, excerpt, r.location))) {
    kept++;
    console.log(`KEPT      ${tag} (no source text here; verified in an earlier run)`);
    ((excerpts[r.lesson] ??= {})[r.ref] ??= []).push({ excerpt, location: r.location });
    continue;
  }
  if (!src) {
    skipped++;
    unverified.push(`${tag} "${excerpt}" (${r.location})`);
    console.log(`SKIPPED   ${tag} (no source text cached for ${r.ref})`);
    continue;
  }
  const bad = quotes.filter((q) => !found(q, src));
  if (bad.length) {
    missing++;
    console.log(`NOT FOUND ${tag} ${bad.map((b) => `"${b}"`).join(", ")}`);
  } else {
    foundN++;
    console.log(`FOUND     ${tag}`);
    ((excerpts[r.lesson] ??= {})[r.ref] ??= []).push({ excerpt, location: r.location });
  }
}

writeFileSync(
  join(ROOT, GEN),
  `/* Generated by scripts/verify-quotes.ts — do not edit. Verified source excerpts per lesson and reference. */\n` +
    `export const EXCERPTS: Record<string, Record<string, { excerpt: string; location: string }[]>> = ${JSON.stringify(excerpts, null, 2)};\n`,
);

if (unverified.length) {
  console.log(`\nNOT VERIFIED: ${unverified.length} new or changed quote(s) with no source text here. They are left out of the app until a run with the text (npm run fetch:sources) finds them:`);
  for (const u of unverified) console.log(`  - ${u}`);
}
console.log(`quotes: ${foundN} found · ${kept} kept from the last verified run (no source text here) · ${missing} not found · ${skipped} skipped (no cached text / no quote)`);
if (missing) process.exit(1);
