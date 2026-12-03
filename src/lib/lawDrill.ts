/**
 * Numbers drill (Phase 17B3, plan §9, owner Q10): one multiple-choice item per entry of a law card's numbers strip
 * (`n`). Until 17D, the drill uses only these strips; the old Management `CALC` generators stay hidden.
 *
 * Trust: an entry is drilled only when its card's cite resolves to the Gazette text and every number the card states
 * (body and strip) is found in that text (the same check `npm run validate` lists in `docs/law-check/`). Cards on that
 * list are left out until the owner rules on them.
 *
 * Options: the strip value as written plus three other strip values, as written, from other stops of the same book
 * with the same shape (e.g. "# days", "≥# m") whose numbers the card itself does not state. No value is invented or
 * reworded. The correct option is dealt to the least-used slot per book, as for every law item.
 * Pure: no store, no React. Run by `npm run validate` over every sourced book.
 */
import { citeKeys, type LawBook, type LawText } from "./law";
import { cardNumbers, lawNumbers } from "./lawNumbers";
import { order } from "./shuffle";
import { secsLabel } from "./lawFlow";
import type { FlowScreen, TheoryStage } from "./types";

export interface DrillItem {
  /** `drill:<stopId>#<card>.<k>` (the law store's drill key). */
  key: string;
  stopId: string;
  stopTitle: string;
  card: number;
  k: number;
  value: string;
  label: string;
  heading: string;
  cite: string;
  /** Options in display order; `options[answer] === value`. */
  options: string[];
  answer: number;
}

const OPTIONS = 4;

/** "48 h" → "# h", "≥1.5 m" → "≥# m": the value with its numbers masked. */
export const drillShape = (v: string) =>
  v
    .replace(/[0-9][0-9.,]*|[½¼¾]/g, "#")
    .replace(/\s+/g, " ")
    .trim();

function hash(seed: string): number {
  let h = 2166136261;
  for (let k = 0; k < seed.length; k++) h = Math.imul(h ^ seed.charCodeAt(k), 16777619);
  return h >>> 0;
}

interface Entry {
  key: string;
  stopId: string;
  stopTitle: string;
  card: number;
  k: number;
  value: string;
  label: string;
  heading: string;
  cite: string;
  shape: string;
  nums: string[];
  cardNums: Set<string>;
}

const cache = new WeakMap<LawBook, DrillItem[]>();

/** Every drill item of a sourced book with Gazette text, in book order. Deterministic. */
export function drillItems(book: LawBook, text: LawText | null): DrillItem[] {
  const hit = cache.get(book);
  if (hit) return hit;
  const entries: Entry[] = [];
  if (text && book.sourced) {
    for (const st of book.stops) {
      if (!st.sourced) continue;
      st.cards.forEach((c, ci) => {
        if (!c.n?.length) return;
        const keys = citeKeys(c.s, text);
        if (!keys.length || keys.some((key) => !text.sections[key] && !text.extra[key])) return;
        const cited = keys.map((key) => (text.sections[key] ?? text.extra[key]).join(" ")).join(" ");
        const have = lawNumbers(cited + " " + c.s);
        const stated = cardNumbers([c.p, ...c.n.flat()].join(" "));
        if (stated.some((x) => !have.has(x))) return;
        const cardNums = new Set(stated);
        c.n.forEach(([value, label], k) => {
          const nums = cardNumbers(value);
          if (!nums.length || label.trim().length < 3) return;
          entries.push({ key: `drill:${st.id}#${ci}.${k}`, stopId: st.id, stopTitle: st.t, card: ci, k, value, label, heading: c.h, cite: c.s, shape: drillShape(value), nums, cardNums });
        });
      });
    }
  }

  const counts = Array(OPTIONS).fill(0) as number[];
  const out: DrillItem[] = [];
  for (const e of entries) {
    const seen = new Set([e.value.replace(/\s+/g, "")]);
    const pool: string[] = [];
    for (const d of entries) {
      if (d.stopId === e.stopId || d.shape !== e.shape) continue;
      const norm = d.value.replace(/\s+/g, "");
      if (seen.has(norm)) continue;
      // A value whose numbers this card also states could be right for this label too: never offer it.
      if (d.nums.every((x) => e.cardNums.has(x))) continue;
      seen.add(norm);
      pool.push(d.value);
    }
    if (pool.length < OPTIONS - 1) continue;
    const wrong = [...pool].sort((x, y) => hash(e.key + x) - hash(e.key + y) || x.localeCompare(y)).slice(0, OPTIONS - 1);
    const min = Math.min(...counts);
    const free = counts.flatMap((c, k) => (c === min ? [k] : []));
    const slot = free[hash(e.key) % free.length];
    counts[slot]++;
    const rest = order(OPTIONS - 1, e.key).map((k) => wrong[k]);
    const options = Array.from({ length: OPTIONS }, (_, k) => (k === slot ? e.value : (rest.shift() as string)));
    out.push({ key: e.key, stopId: e.stopId, stopTitle: e.stopTitle, card: e.card, k: e.k, value: e.value, label: e.label, heading: e.heading, cite: e.cite, options, answer: slot });
  }
  cache.set(book, out);
  return out;
}

/** One drill item as a law check screen. The numbers strip is never shown here: it holds the answer. */
export function drillScreen(it: DrillItem): FlowScreen {
  const label = it.label.charAt(0).toUpperCase() + it.label.slice(1);
  return {
    kind: "check",
    q: `${label}: which number?`,
    options: it.options,
    answer: it.answer,
    why: it.options.map((o, k) => (k === it.answer ? `${it.heading}: ${it.value}, ${it.label} (${it.cite}).` : "")),
    concept: it.heading,
    src: [],
    law: { cite: it.cite, role: it.heading },
  };
}

/** A one-screen stage for a drill item (played by ConceptFlow in single-screen mode, as Warmup does). */
export function drillStage(book: LawBook, it: DrillItem): TheoryStage {
  const stop = book.stops.find((s) => s.id === it.stopId);
  return {
    kind: "theory",
    title: `Numbers · ${it.stopTitle}`,
    lines: [],
    sim: "",
    hotspots: [],
    drawers: [],
    codex: { id: it.key, title: it.stopTitle, bullets: [] },
    flow: [drillScreen(it)],
    flowSummary: [stop ? `${book.short} · ${secsLabel(book, stop.secs)}` : book.short],
  };
}
