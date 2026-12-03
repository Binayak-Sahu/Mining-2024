"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { addDays, todayKey } from "./date";
import { SRS_INTERVALS, type LessonRecord, type SrsItem } from "./store";
import type { LawBookId } from "./law";

/**
 * Law progress (Phase 17): a separate store, `strata-law-v1` version 1. The main progress store
 * (`strata-progress-v1` v2), `strata-prefs` and the sync schema 2 are not touched. The one write a law run makes to the
 * main store is XP via the existing `addXp` (owner Q6, values only). Law flows have no hearts (owner Q7).
 *
 * SRS keys are `law:<stopId>@sit` / `law:<stopId>@q<k>` (the slot, not a screen index, so they survive layout changes);
 * `lessonId` holds the stop id and `stageIndex` is always 0.
 */

/** Legislation-paper attempts (17B3). */
export interface LawExamAttempt {
  at: string;
  score: number;
  total: number;
  seconds: number;
  /** book id -> [correct, asked] */
  byBook: Record<string, [number, number]>;
}

export interface LawState {
  stops: Record<string, LessonRecord>;
  attempts: Record<string, number>;
  srs: Record<string, SrsItem>;
  /** Numbers-drill items (17B3), key `drill:<stopId>#<card>.<k>`. */
  drill: Record<string, SrsItem>;
  lastBook: LawBookId | null;
  exams: LawExamAttempt[];

  startAttempt: (stopId: string) => void;
  completeStop: (stopId: string, xp: number) => void;
  recordMiss: (stopId: string, key: string, concept: string) => void;
  reviewResult: (key: string, correct: boolean) => void;
  /** Numbers drill miss (17B3): the item (re)enters the drill bag at box 1, due tomorrow. */
  recordDrillMiss: (stopId: string, key: string, concept: string) => void;
  /** Legislation-paper attempt (17B3). */
  recordExam: (e: LawExamAttempt) => void;
  setLastBook: (b: LawBookId) => void;
  resetAll: () => void;
}

const initial = {
  stops: {} as Record<string, LessonRecord>,
  attempts: {} as Record<string, number>,
  srs: {} as Record<string, SrsItem>,
  drill: {} as Record<string, SrsItem>,
  lastBook: null as LawBookId | null,
  exams: [] as LawExamAttempt[],
};

/** Persisted fields (the law backup file carries exactly these). */
export const LAW_KEYS = ["stops", "attempts", "srs", "drill", "lastBook", "exams"] as const;

export const useLaw = create<LawState>()(
  persist(
    (set, get) => ({
      ...initial,

      startAttempt: (stopId) => set((s) => ({ attempts: { ...s.attempts, [stopId]: (s.attempts[stopId] ?? 0) + 1 } })),

      completeStop: (stopId, xp) => {
        const prev = get().stops[stopId];
        set((s) => ({
          stops: {
            ...s.stops,
            [stopId]: {
              completedAt: prev?.completedAt ?? todayKey(),
              attempts: s.attempts[stopId] ?? 1,
              bestHearts: 0,
              bestXp: Math.max(prev?.bestXp ?? 0, xp),
            },
          },
        }));
      },

      recordMiss: (stopId, key, concept) => {
        const day = todayKey();
        const prev = get().srs[key];
        set((s) => ({
          srs: {
            ...s.srs,
            [key]: { key, lessonId: stopId, stageIndex: 0, concept, box: 0, due: addDays(day, 1), misses: (prev?.misses ?? 0) + 1, lastSeen: day },
          },
        }));
      },

      recordDrillMiss: (stopId, key, concept) => {
        const day = todayKey();
        const prev = get().drill[key];
        set((s) => ({
          drill: {
            ...s.drill,
            [key]: { key, lessonId: stopId, stageIndex: 0, concept, box: 0, due: addDays(day, 1), misses: (prev?.misses ?? 0) + 1, lastSeen: day },
          },
        }));
      },

      recordExam: (e) => set((s) => ({ exams: [...s.exams, e].slice(-30) })),

      reviewResult: (key, correct) => {
        const day = todayKey();
        const pick = (bag: "srs" | "drill") => {
          const item = get()[bag][key];
          if (!item) return false;
          const box = correct ? Math.min(item.box + 1, SRS_INTERVALS.length - 1) : 0;
          set((s) => ({ [bag]: { ...s[bag], [key]: { ...item, box, due: addDays(day, SRS_INTERVALS[box]), lastSeen: day, misses: item.misses + (correct ? 0 : 1) } } }) as Partial<LawState>);
          return true;
        };
        if (!pick("srs")) pick("drill");
      },

      setLastBook: (b) => set({ lastBook: b }),
      resetAll: () => set({ ...initial }),
    }),
    { name: "strata-law-v1", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);

/** The book a stop id belongs to (ids are prefixed: `osh-…`, `cmr-…`, `rules-…`, `mg-…`). */
export function bookOfStop(stopId: string): LawBookId | null {
  if (stopId.startsWith("osh-")) return "osh";
  if (stopId.startsWith("cmr-")) return "cmr";
  if (stopId.startsWith("rules-")) return "rules";
  if (stopId.startsWith("mg-")) return "mgmt";
  return null;
}
