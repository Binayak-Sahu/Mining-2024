/**
 * Stop → law flow (Phase 17B1a, plan §2.4). Built at run time from the generated law JSON; nothing is stored.
 *
 * Screen order: the stop's situation; for each card one explain screen per sentence piece (cite on every screen, the
 * heading and numbers strip on the card's first piece, the example on its last); one check per item in `qs`; then the
 * summary (ConceptFlow adds it). Wording is copied verbatim; only the option display order changes (`lawArrange`).
 * Pure: no store, no React. Also run by `npm run validate` over every sourced stop.
 */
import type { FlowScreen, LawScreenMeta, Lesson, SituationRole, TheoryStage } from "./types";
import { lawArrange, type LawBook, type LawItem, type LawStop } from "./law";
import { MGMT_FLOWS } from "../content/mgmtFlows";

/** Icon role for the badge, picked from the role as written (the text itself is shown unchanged). */
export function roleIcon(role: string): SituationRole {
  const r = role.toLowerCase();
  if (/inspector|director general/.test(r)) return "DGMS Inspector";
  if (/safety officer/.test(r)) return "Safety Officer";
  if (/ventilation/.test(r)) return "Ventilation Officer";
  if (/surveyor/.test(r)) return "Surveyor";
  if (/shot-?firer|blaster|magazine/.test(r)) return "Shotfirer";
  if (/sirdar|\bmate\b/.test(r)) return "Sirdar";
  if (/overman|foreman/.test(r)) return "Overman";
  if (/candidate/.test(r)) return "Exam candidate";
  if (/manager|agent|owner|occupier|in charge|head|employer|director/.test(r)) return "Manager";
  return "Overman";
}

/** "s. 6", "regs 39–40", "rules 7, 9": the stop's sections in the book's own cite word. */
export function secsLabel(book: LawBook, secs: (number | string)[]): string {
  if (!secs.length) return book.short;
  const nums = secs.map(String);
  const parts: string[] = [];
  for (let k = 0; k < nums.length; k++) {
    let j = k;
    while (j + 1 < nums.length && /^\d+$/.test(nums[j]) && Number(nums[j + 1]) === Number(nums[j]) + 1) j++;
    parts.push(j > k + 1 ? `${nums[k]}–${nums[j]}` : j === k + 1 ? `${nums[k]}, ${nums[j]}` : nums[k]);
    k = j;
  }
  const many = nums.length > 1;
  const word = book.id === "osh" ? (many ? "ss." : "s.") : book.id === "cmr" ? (many ? "regs" : "reg") : book.id === "rules" ? (many ? "rules" : "rule") : "";
  return `${word} ${parts.join(", ")}`.trim();
}

export interface LawFlow {
  lesson: Lesson;
  stage: TheoryStage;
  /** SRS key per flow screen (`law:<stop>@sit` / `@q<k>`), null for explain screens. */
  keys: (string | null)[];
  /** Number of multiple-choice screens (situation + checks). */
  mc: number;
}

function mcScreen(book: LawBook, stop: LawStop, key: string, item: LawItem, kind: "situation" | "check", meta: LawScreenMeta): FlowScreen {
  const perm = lawArrange(book, key, item);
  const options = perm.map((k) => item.o[k]);
  const answer = perm.indexOf(item.a);
  const why = perm.map((k) => (k === item.a ? item.w : ""));
  if (kind === "situation") return { kind, role: roleIcon(item.role), scene: item.q, options, answer, why, concept: stop.t, src: [], law: meta };
  return { kind, q: item.q, options, answer, why, concept: stop.t, src: [], law: meta };
}

/**
 * Management book (17D): a re-sourced stop plays a hand-written ConceptFlow from `src/content/mgmtFlows.ts` (the old card
 * text is never shown). No SRS keys: its screens carry no law cite and the numbers drill and Legislation paper skip it.
 */
function mgmtFlow(book: LawBook, stop: LawStop): LawFlow {
  const m = MGMT_FLOWS[stop.id];
  if (!m) throw new Error(`mgmt stop ${stop.id} has no flow in mgmtFlows.ts`);
  const flow = m.flow;
  const stage: TheoryStage = {
    kind: "theory",
    title: stop.t,
    lines: [],
    sim: "",
    hotspots: [],
    drawers: [],
    codex: { id: `law:${stop.id}`, title: stop.t, bullets: [] },
    flow,
    flowSummary: m.summary,
  };
  const lesson: Lesson = { id: stop.id, unitId: `law-${book.id}`, title: stop.t, subtitle: `${book.short} · ${m.topic}`, stages: [stage] };
  const mc = flow.filter((f) => f.kind === "predict" || f.kind === "situation" || f.kind === "check").length;
  return { lesson, stage, keys: flow.map(() => null), mc };
}

export function lawFlow(book: LawBook, stop: LawStop): LawFlow {
  if (book.id === "mgmt") return mgmtFlow(book, stop);
  const flow: FlowScreen[] = [];
  const keys: (string | null)[] = [];
  const secs = stop.secs.map(String);
  const cite = secsLabel(book, stop.secs);

  flow.push(mcScreen(book, stop, `law:${stop.id}@sit`, stop.sit, "situation", { cite, secs, role: stop.sit.role }));
  keys.push(`law:${stop.id}@sit`);

  for (const c of stop.cards) {
    const n = c.pieces.length;
    c.pieces.forEach((piece, j) => {
      const meta: LawScreenMeta = { cite: c.s };
      if (j === 0) meta.heading = c.h;
      if (j === 0 && c.n?.length) meta.nums = c.n;
      if (j === n - 1 && c.ex) meta.example = c.ex;
      flow.push({ kind: "explain", text: piece.trim(), src: [], law: meta });
      keys.push(null);
    });
  }

  stop.qs.forEach((q, k) => {
    const key = `law:${stop.id}@q${k}`;
    flow.push(mcScreen(book, stop, key, q, "check", { cite, secs, role: q.role }));
    keys.push(key);
  });

  const stage: TheoryStage = {
    kind: "theory",
    title: stop.t,
    lines: [],
    sim: "",
    hotspots: [],
    drawers: [],
    codex: { id: `law:${stop.id}`, title: stop.t, bullets: [] },
    flow,
    flowSummary: stop.cards.slice(0, 3).map((c) => c.h),
  };
  const lesson: Lesson = { id: stop.id, unitId: `law-${book.id}`, title: stop.t, subtitle: `${book.short} · ${cite}`, stages: [stage] };
  return { lesson, stage, keys, mc: 1 + stop.qs.length };
}

/** Sourced stops of a book in book order. */
export function sourcedStops(book: LawBook): LawStop[] {
  return book.stops.filter((s) => s.sourced);
}

/**
 * Whether a stop is open through real progress (plan §3): free roam opens all; each chapter's first sourced stop is open
 * from the start; inside a chapter, a stop opens once the previous sourced stop is done.
 */
export function lawStopOpen(book: LawBook, stopId: string, done: Record<string, unknown>, freeRoam: boolean): boolean {
  const list = sourcedStops(book);
  const i = list.findIndex((s) => s.id === stopId);
  if (i < 0) return false;
  if (freeRoam || i === 0 || list[i - 1].ch !== list[i].ch) return true;
  return !!done[list[i - 1].id];
}

/** The next sourced stop after `stopId`, or null at the end of the book. */
export function nextStop(book: LawBook, stopId: string): LawStop | null {
  const list = sourcedStops(book);
  const i = list.findIndex((s) => s.id === stopId);
  return i >= 0 ? (list[i + 1] ?? null) : null;
}
