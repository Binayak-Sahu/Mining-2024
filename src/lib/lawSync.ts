"use client";

import { useLaw, LAW_KEYS, type LawExamAttempt } from "./lawStore";
import type { LessonRecord, SrsItem } from "./store";
import { todayKey } from "./date";

/**
 * Law progress backup (owner Q8): a separate file, `app: "strata-law"`, schema 1. The main progress export (schema 2)
 * is unchanged and does not include law progress.
 */
export const LAW_SCHEMA = 1;

export interface LawProgressFile {
  app: "strata-law";
  schema: number;
  exportedAt: string;
  data: Record<string, unknown>;
}

export function exportLaw(): LawProgressFile {
  const s = useLaw.getState() as unknown as Record<string, unknown>;
  const data: Record<string, unknown> = {};
  for (const k of LAW_KEYS) data[k] = s[k];
  return { app: "strata-law", schema: LAW_SCHEMA, exportedAt: new Date().toISOString(), data };
}

export function downloadLaw(): void {
  const blob = new Blob([JSON.stringify(exportLaw(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `strata-law-progress-${todayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const BOOKS = new Set(["osh", "cmr", "rules", "mgmt"]);

/** Validates a law backup file and returns clean data — throws a readable error otherwise. */
export function parseLaw(text: string): Record<string, unknown> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("Not a JSON file.");
  }
  if (!isObj(raw) || raw.app !== "strata-law" || !isObj(raw.data)) throw new Error("This is not a STRATA law progress file.");
  if (typeof raw.schema === "number" && raw.schema > LAW_SCHEMA) throw new Error("This file comes from a newer version of STRATA — update the app first.");
  const d = raw.data;
  const o = (v: unknown) => (isObj(v) ? v : {});
  return {
    stops: o(d.stops),
    attempts: o(d.attempts),
    srs: o(d.srs),
    drill: o(d.drill),
    lastBook: typeof d.lastBook === "string" && BOOKS.has(d.lastBook) ? d.lastBook : null,
    exams: Array.isArray(d.exams) ? d.exams : [],
  };
}

function mergeSrs(a: Record<string, SrsItem>, b: Record<string, SrsItem>) {
  const out = { ...a };
  for (const [k, it] of Object.entries(b)) if (!out[k] || it.lastSeen > out[k].lastSeen) out[k] = it;
  return out;
}

/** Union of finished stops (best of each), maxima of attempts, the newer of each SRS item. */
export function mergeLaw(c: Record<string, unknown>, i: Record<string, unknown>): Record<string, unknown> {
  const stops: Record<string, LessonRecord> = { ...(c.stops as Record<string, LessonRecord>) };
  for (const [id, r] of Object.entries(i.stops as Record<string, LessonRecord>)) {
    const p = stops[id];
    stops[id] = p ? { completedAt: p.completedAt < r.completedAt ? p.completedAt : r.completedAt, attempts: Math.max(p.attempts, r.attempts), bestHearts: 0, bestXp: Math.max(p.bestXp, r.bestXp) } : r;
  }
  const attempts: Record<string, number> = { ...(c.attempts as Record<string, number>) };
  for (const [id, n] of Object.entries(i.attempts as Record<string, number>)) attempts[id] = Math.max(attempts[id] ?? 0, Number(n) || 0);
  const key = (e: LawExamAttempt) => `${e.at}|${e.score}|${e.total}|${e.seconds}`;
  const exams = [...(c.exams as LawExamAttempt[]), ...(i.exams as LawExamAttempt[])].filter((e, k, all) => all.findIndex((x) => key(x) === key(e)) === k).slice(-30);
  return {
    stops,
    attempts,
    srs: mergeSrs(c.srs as Record<string, SrsItem>, i.srs as Record<string, SrsItem>),
    drill: mergeSrs(c.drill as Record<string, SrsItem>, i.drill as Record<string, SrsItem>),
    lastBook: c.lastBook ?? i.lastBook ?? null,
    exams,
  };
}

export function importLaw(text: string, mode: "replace" | "merge"): { stops: number } {
  const inc = parseLaw(text);
  const next = mode === "merge" ? mergeLaw(exportLaw().data, inc) : inc;
  useLaw.setState(next as never);
  return { stops: Object.keys(next.stops as object).length };
}
