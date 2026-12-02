import type { Family } from "./family";
import type { LawBook, LawBookId, LawStop } from "./law";
import { lawStopOpen, sourcedStops } from "./lawFlow";

/**
 * Law map helpers (Phase 17B1b, plan §3): levels (chapters, and OSH Chapter XI's parts) and node states for the law
 * boards and the Law Path. Pure functions over the book and the law store's `stops`; nothing here writes progress.
 */

/** The law books use the U10 family; the Management book (17D) uses U9's. */
export const lawFamily = (id: LawBookId): Family => (id === "mgmt" ? "orange" : "teal");

export interface LawLevel {
  /** Stable id for anchors and keys, e.g. "V" or "XI-4". */
  key: string;
  ch: string;
  /** Header card eyebrow: "Chapter V", "Chapter XI · Part IV", or the book's own chapter label ("Mines"). */
  eyebrow: string;
  /** Header card title: the chapter (or part) name as written in the book. */
  title: string;
  /** "Chapter V" for the warmup's locked pill. */
  label: string;
  stops: LawStop[];
  /** The warmup node follows the last level of each chapter. */
  lastOfChapter: boolean;
}

/** Deep link into the Law Library (Codex → Law, 17B2): `/codex/?tab=law&book=<id>&sec=<key>`. */
export const libraryHref = (book: LawBookId, sec?: string) => `/codex/?tab=law&book=${book}${sec ? `&sec=${encodeURIComponent(sec)}` : ""}`;

const ROMAN = /^[IVXLC]+$/;

export function chapterLabel(ch: string): string {
  return ROMAN.test(ch) ? `Chapter ${ch}` : ch === "Sch" ? "Schedules" : ch;
}

/** Sourced stops grouped into levels in book order: one per chapter, or one per part where a chapter has parts. */
export function lawLevels(book: LawBook): LawLevel[] {
  const out: LawLevel[] = [];
  let k = 0;
  for (const stop of sourcedStops(book)) {
    const last = out[out.length - 1];
    if (last && last.ch === stop.ch && (last.stops[0].part ?? "") === (stop.part ?? "")) {
      last.stops.push(stop);
      continue;
    }
    const [partNo, partName] = (stop.part ?? "").split(" · ");
    k = last && last.ch === stop.ch ? k + 1 : 0;
    out.push({
      key: stop.part ? `${stop.ch}-${k + 1}` : stop.ch,
      ch: stop.ch,
      eyebrow: stop.part ? `${chapterLabel(stop.ch)} · ${partNo}` : chapterLabel(stop.ch),
      title: stop.part ? (partName ?? stop.part) : (book.chapters[stop.ch] ?? ""),
      label: chapterLabel(stop.ch),
      stops: [stop],
      lastOfChapter: true,
    });
  }
  for (let i = 0; i + 1 < out.length; i++) if (out[i].ch === out[i + 1].ch) out[i].lastOfChapter = false;
  return out;
}

export type LawNodeState = "done" | "current" | "open" | "locked" | "inspect";

/** The stop to do next: the first sourced stop in book order that is open and not done. */
export function currentStopId(book: LawBook, done: Record<string, unknown>, freeRoam: boolean): string | null {
  return sourcedStops(book).find((s) => !done[s.id] && lawStopOpen(book, s.id, done, freeRoam))?.id ?? null;
}

/** `current` = `currentStopId(…)`, computed once per render. Same rules as the player's lock (`lawStopOpen`), so the board and the stop page always agree. */
export function lawStopState(book: LawBook, stopId: string, done: Record<string, unknown>, freeRoam: boolean, master: boolean, current: string | null): LawNodeState {
  if (done[stopId]) return "done";
  if (!lawStopOpen(book, stopId, done, freeRoam)) return master ? "inspect" : "locked";
  return stopId === current ? "current" : "open";
}
