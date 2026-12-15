"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { ASSUMPTION_DEFAULTS, type ExamRoute } from "@/content/examFormat";
import type { Paper } from "./examPool";
import type { PaperQ } from "./dgmsPaper";

/**
 * DGMS paper simulator state (Phase 18.3): a separate store, `strata-exam-v1` version 1. The main progress store
 * (`strata-progress-v1` v2), `strata-prefs`, `strata-law-v1` and sync schema 2 are not touched by it.
 *
 * Holds the route (degree / diploma), the owner-editable exam assumptions, the paper in progress (so it resumes after
 * the app is closed), the last finished paper with its questions (for review) and a compact history (for 18.4).
 */

export interface ExamSettings {
  /** Questions per paper (assumption). */
  questions: number;
  /** Fraction of a question's marks lost per wrong answer (assumption; 0 = off). */
  negative: number;
  /** Paper (a) share for Legislation (assumption; 0 = by syllabus lines). */
  legisShare: number;
}

export interface ActivePaper {
  id: string;
  paper: Paper;
  /** Epoch ms. The clock runs on wall time, so it keeps running while the app is closed, as in the hall. */
  startedAt: number;
  deadline: number;
  /** Submit unlocks at this epoch ms (G.S.R. 910(E) cl. 9.6, one hour). */
  lockUntil: number;
  seconds: number;
  marksPer: number;
  negative: number;
  questions: PaperQ[];
  resp: (number | null)[];
  review: boolean[];
  visited: boolean[];
  /** Seconds spent on each question (added when leaving it). */
  spent: number[];
  cur: number;
}

/** One answered item in history: [item id, response (-1 = not answered), correct 0/1, seconds spent]. */
export type AttemptItem = [string, number, 0 | 1, number];

export interface PaperAttempt {
  id: string;
  paper: Paper;
  at: string;
  startedAt: number;
  endedAt: number;
  seconds: number;
  used: number;
  n: number;
  correct: number;
  wrong: number;
  skipped: number;
  marks: number;
  marksPer: number;
  negative: number;
  pass: boolean;
  /** Submitted inside the first hour through the practice override. */
  early: boolean;
  /** Submitted by the clock at 0:00. */
  auto: boolean;
  items: AttemptItem[];
}

/** One weak-spot practice set (18.4): not a paper, so it never counts in the trend against the pass line. */
export interface PracticeRun {
  at: string;
  /** Epoch ms of the finish (the merge key with `at`). */
  endedAt: number;
  /** Papers whose syllabus lines this set counts for (the route when it was drawn). */
  papers: Paper[];
  correct: number;
  n: number;
  items: AttemptItem[];
}

interface ExamState {
  route: ExamRoute | null;
  settings: ExamSettings;
  active: ActivePaper | null;
  last: { attempt: PaperAttempt; questions: PaperQ[] } | null;
  history: PaperAttempt[];
  /** Weak-spot practice sets, newest last (18.4; added to version 1: an older save simply has none). */
  practice: PracticeRun[];

  setRoute: (r: ExamRoute | null) => void;
  setSettings: (s: Partial<ExamSettings>) => void;
  begin: (a: ActivePaper) => void;
  answer: (k: number, r: number | null) => void;
  toggleReview: (k: number) => void;
  goTo: (k: number, spentOnCurrent: number) => void;
  finish: (attempt: PaperAttempt) => void;
  abandon: () => void;
  clearLast: () => void;
  addPractice: (r: PracticeRun) => void;
  /** Backup import: replace the exported fields (history, practice, route, settings). */
  load: (d: Partial<Pick<ExamState, "route" | "settings" | "history" | "practice">>) => void;
  resetAll: () => void;
}

export const EXAM_STORE_KEY = "strata-exam-v1";
/** Persisted fields (an exam backup would carry exactly these). */
export const EXAM_KEYS = ["route", "settings", "active", "last", "history", "practice"] as const;

const initial = {
  route: null as ExamRoute | null,
  settings: { ...ASSUMPTION_DEFAULTS } as ExamSettings,
  active: null as ActivePaper | null,
  last: null as ExamState["last"],
  history: [] as PaperAttempt[],
  practice: [] as PracticeRun[],
};

const patchActive = (s: ExamState, f: (a: ActivePaper) => Partial<ActivePaper>) => (s.active ? { active: { ...s.active, ...f(s.active) } } : {});

export const useExam = create<ExamState>()(
  persist(
    (set) => ({
      ...initial,
      setRoute: (route) => set({ route }),
      setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      begin: (active) => set({ active }),
      answer: (k, r) =>
        set((s) =>
          patchActive(s, (a) => {
            const resp = [...a.resp];
            resp[k] = r;
            return { resp };
          }),
        ),
      toggleReview: (k) =>
        set((s) =>
          patchActive(s, (a) => {
            const review = [...a.review];
            review[k] = !review[k];
            return { review };
          }),
        ),
      goTo: (k, spentOnCurrent) =>
        set((s) =>
          patchActive(s, (a) => {
            const spent = [...a.spent];
            spent[a.cur] = (spent[a.cur] ?? 0) + Math.max(0, Math.round(spentOnCurrent));
            const visited = [...a.visited];
            visited[k] = true;
            return { spent, visited, cur: k };
          }),
        ),
      finish: (attempt) =>
        set((s) => ({
          active: null,
          last: s.active ? { attempt, questions: s.active.questions } : s.last,
          history: [...s.history, attempt].slice(-30),
        })),
      abandon: () => set({ active: null }),
      clearLast: () => set({ last: null }),
      addPractice: (r) => set((s) => ({ practice: [...(s.practice ?? []), r].slice(-30) })),
      load: (d) => set(d),
      resetAll: () => set({ ...initial }),
    }),
    { name: EXAM_STORE_KEY, version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);
