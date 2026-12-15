"use client";

import { useEffect, useState } from "react";
import { loadLawBook } from "./lawLoad";
import { buildExamPool, type ExamPoolItem } from "./examPool";

let cache: Promise<ExamPoolItem[]> | null = null;

/** The tagged DGMS pool (Phase 18.2), built once per session after the four law books load (lazy chunks, precached). */
export function loadExamPool(): Promise<ExamPoolItem[]> {
  if (!cache) {
    cache = Promise.all((["osh", "cmr", "rules", "mgmt"] as const).map(loadLawBook)).then((books) => buildExamPool(books));
    cache.catch(() => {
      cache = null;
    });
  }
  return cache;
}

export function useExamPool(enabled = true): { pool: ExamPoolItem[] | null; failed: boolean } {
  const [state, setState] = useState<{ pool: ExamPoolItem[] | null; failed: boolean }>({ pool: null, failed: false });
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    loadExamPool().then(
      (pool) => live && setState({ pool, failed: false }),
      () => live && setState({ pool: null, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [enabled]);
  return state;
}
