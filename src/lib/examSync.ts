"use client";

import { useExam, type PaperAttempt, type PracticeRun } from "./examStore";
import type { ExamRoute } from "@/content/examFormat";
import { todayKey } from "./date";

/**
 * Exam history backup (Phase 18.4): a separate file, `app: "strata-exam"`, schema 1, like the Law backup. It carries the
 * route, the exam assumptions, the finished papers and the weak-spot practice sets. The paper in progress and the last
 * result's question text are left out. The main progress export (schema 2) is unchanged.
 */
export const EXAM_SCHEMA = 1;

export interface ExamHistoryFile {
  app: "strata-exam";
  schema: number;
  exportedAt: string;
  data: { route: ExamRoute | null; settings: Record<string, number>; history: PaperAttempt[]; practice: PracticeRun[] };
}

export function exportExam(): ExamHistoryFile {
  const s = useExam.getState();
  return { app: "strata-exam", schema: EXAM_SCHEMA, exportedAt: new Date().toISOString(), data: { route: s.route, settings: { ...s.settings }, history: s.history, practice: s.practice ?? [] } };
}

export function downloadExam(): void {
  const blob = new Blob([JSON.stringify(exportExam(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `strata-exam-history-${todayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const PAPERS = new Set(["a", "b", "c"]);
const isItem = (v: unknown) => Array.isArray(v) && v.length === 4 && typeof v[0] === "string" && num(v[1]) && (v[2] === 0 || v[2] === 1) && num(v[3]);

const okAttempt = (v: unknown): v is PaperAttempt =>
  isObj(v) && typeof v.paper === "string" && PAPERS.has(v.paper) && num(v.startedAt) && num(v.marks) && num(v.used) && num(v.n) && Array.isArray(v.items) && v.items.every(isItem);

const okPractice = (v: unknown): v is PracticeRun =>
  isObj(v) && num(v.endedAt) && num(v.n) && num(v.correct) && Array.isArray(v.papers) && v.papers.every((p) => PAPERS.has(p as string)) && Array.isArray(v.items) && v.items.every(isItem);

/** Validates an exam history file and returns clean data; throws a readable error otherwise. */
export function parseExam(text: string): ExamHistoryFile["data"] {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("Not a JSON file.");
  }
  if (!isObj(raw) || raw.app !== "strata-exam" || !isObj(raw.data)) throw new Error("This is not a STRATA exam history file.");
  if (typeof raw.schema === "number" && raw.schema > EXAM_SCHEMA) throw new Error("This file comes from a newer version of STRATA — update the app first.");
  const d = raw.data;
  const settings: Record<string, number> = {};
  if (isObj(d.settings)) for (const [k, v] of Object.entries(d.settings)) if (num(v)) settings[k] = v;
  return {
    route: d.route === "degree" || d.route === "diploma" ? d.route : null,
    settings,
    history: Array.isArray(d.history) ? d.history.filter(okAttempt) : [],
    practice: Array.isArray(d.practice) ? d.practice.filter(okPractice) : [],
  };
}

/** Union of attempts and practice sets (same start time and paper = the same one), newest 30 of each kept. */
export function mergeExam(c: ExamHistoryFile["data"], i: ExamHistoryFile["data"]): ExamHistoryFile["data"] {
  const uniq = <T,>(a: T[], key: (x: T) => string) => a.filter((x, k) => a.findIndex((y) => key(y) === key(x)) === k);
  return {
    route: c.route ?? i.route,
    settings: { ...i.settings, ...c.settings },
    history: uniq([...c.history, ...i.history], (h) => `${h.paper}|${h.startedAt}`)
      .sort((x, y) => x.startedAt - y.startedAt)
      .slice(-30),
    practice: uniq([...c.practice, ...i.practice], (r) => `${r.endedAt}|${r.n}`)
      .sort((x, y) => x.endedAt - y.endedAt)
      .slice(-30),
  };
}

export function importExam(text: string, mode: "replace" | "merge"): { papers: number; practice: number } {
  const inc = parseExam(text);
  const cur = exportExam().data;
  const next = mode === "merge" ? mergeExam(cur, inc) : inc;
  const s = useExam.getState();
  useExam.getState().load({ route: next.route, settings: { ...s.settings, ...next.settings }, history: next.history, practice: next.practice });
  return { papers: next.history.length, practice: next.practice.length };
}
