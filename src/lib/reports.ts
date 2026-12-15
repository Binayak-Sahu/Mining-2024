"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Phone-testing kit (Inspector Mode). Reports and the FPS toggle live in their own device-local store —
 * never in progress, export or sync.
 */
export interface Report {
  id: string;
  at: string;
  lessonId: string | null;
  stageIndex: number | null;
  screenIndex: number | null;
  route: string;
  note: string;
  viewport: string;
  userAgent: string;
  build: string;
}

interface ReportState {
  reports: Report[];
  fps: boolean;
  add: (r: Report) => void;
  clear: () => void;
  setFps: (v: boolean) => void;
}

export const useReports = create<ReportState>()(
  persist(
    (set) => ({
      reports: [],
      fps: false,
      add: (r) => set((s) => ({ reports: [...s.reports, r].slice(-200) })),
      clear: () => set({ reports: [] }),
      setFps: (fps) => set({ fps }),
    }),
    { name: "strata-reports", version: 1 },
  ),
);

/** Where the learner is right now (not persisted). LessonPlayer and ConceptFlow keep it current. */
interface Where {
  lessonId: string | null;
  stageIndex: number | null;
  screenIndex: number | null;
}
export const useWhere = create<Where>()(() => ({ lessonId: null, stageIndex: null, screenIndex: null }));

export const BUILD = process.env.NEXT_PUBLIC_BUILD ?? "dev";

/**
 * Phase 19.1: React hydration errors (#418 and friends) happen in the first ~100 ms of a load, before any effect runs,
 * only in production React and only now and then (see docs/PHASE19_TRIAGE.md T2). This module is loaded with the root
 * layout before React hydrates, so the listener below buffers them; ClientEffects turns each into a report
 * (note "auto: …") so a phone that hits one records route + build. It logs, it does not hide.
 */
export const HYDRATION_ERR_RE = /Minified React error #4(18|19|2[0-5])\b|hydrat/i;
export const earlyErrors: { m: string; p: string }[] = [];
let draining = false;
if (typeof window !== "undefined")
  window.addEventListener("error", (e) => {
    const m = String(e.message || "");
    if (!HYDRATION_ERR_RE.test(m)) return;
    if (draining) autoReport(m.slice(0, 140), location.pathname);
    else if (earlyErrors.length < 5) earlyErrors.push({ m: m.slice(0, 140), p: location.pathname });
  });
/** Called once after hydration: saves the buffered errors and reports later ones directly. */
export function drainEarlyErrors() {
  draining = true;
  for (const e of earlyErrors.splice(0)) autoReport(e.m, e.p);
}

/** Saves one auto report (same shape as a manual one; device-local, never in progress or export). */
export function autoReport(note: string, route: string) {
  const w = useWhere.getState();
  useReports.getState().add({
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    at: new Date().toISOString(),
    lessonId: w.lessonId,
    stageIndex: w.stageIndex,
    screenIndex: w.screenIndex,
    route,
    note: `auto: ${note}`,
    viewport: `${window.innerWidth}×${window.innerHeight}@${window.devicePixelRatio}`,
    userAgent: navigator.userAgent,
    build: BUILD,
  });
}

/** Open state of the Inspector "Report this screen" sheet (triggered from the headers). */
export const useReportUi = create<{ open: boolean; setOpen: (v: boolean) => void }>()((set) => ({ open: false, setOpen: (open) => set({ open }) }));

export function downloadJson(name: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
