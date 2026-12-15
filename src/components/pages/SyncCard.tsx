"use client";

import { useRef, useState } from "react";
import { Download, Upload, Smartphone, Scale, ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { downloadProgress } from "@/lib/sync";
import { restoreFromFile } from "@/lib/restore";
import { downloadLaw, importLaw } from "@/lib/lawSync";
import { downloadExam, importExam } from "@/lib/examSync";

/** Export / import progress JSON so XP, streaks, Codex unlocks and SRS move between PC and phone. */
export function SyncCard() {
  const fileRef = useRef<HTMLInputElement>(null);
  const lawRef = useRef<HTMLInputElement>(null);
  const examRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"merge" | "replace">("merge");

  // Law progress is a separate file (owner Q8); the main export (schema 2) is unchanged.
  const onLawFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      const text = await f.text();
      if (mode === "replace" && !window.confirm("Replace ALL law progress on this device with the imported file?")) return;
      const r = importLaw(text, mode);
      toast.success(`Law progress imported (${mode}): ${r.stops} stops done.`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      if (lawRef.current) lawRef.current.value = "";
    }
  };

  // Exam history (DGMS papers and weak-spot practice) is a third file (Phase 18.4).
  const onExamFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      const text = await f.text();
      if (mode === "replace" && !window.confirm("Replace ALL exam history on this device with the imported file?")) return;
      const r = importExam(text, mode);
      toast.success(`Exam history imported (${mode}): ${r.papers} paper attempts, ${r.practice} practice sets.`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      if (examRef.current) examRef.current.value = "";
    }
  };

  const onFile = async (f: File | undefined) => {
    await restoreFromFile(f, mode);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div id="sync" className="card p-5 space-y-3 scroll-mt-24">
      <div className="t-eyebrow flex items-center gap-2">
        <Smartphone size={16} aria-hidden /> Move progress between devices
      </div>
      <p className="t-secondary">
        Progress lives in this browser. Export it as a JSON file on one device and import it on the other — XP, streaks, lessons, Codex unlocks, spaced-repetition queue and exam history all transfer.
      </p>
      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" onClick={downloadProgress} className="btn-3d tone-tech">
          <Download size={18} aria-hidden /> Export progress (JSON)
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className="btn-3d tone-ghost">
          <Upload size={18} aria-hidden /> Import progress (JSON)
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" aria-label="Progress file" onChange={(e) => onFile(e.target.files?.[0])} />
      </div>
      <div className="flex flex-wrap gap-x-6 t-label text-fg" aria-label="Import mode (both files)">
        <label className="flex items-center gap-2 min-h-[44px]">
          <input type="radio" name="sync-mode" checked={mode === "merge"} onChange={() => setMode("merge")} className="w-5 h-5 accent-[var(--action)]" />
          Merge (keep the best of both)
        </label>
        <label className="flex items-center gap-2 min-h-[44px]">
          <input type="radio" name="sync-mode" checked={mode === "replace"} onChange={() => setMode("replace")} className="w-5 h-5 accent-[var(--action)]" />
          Replace this device
        </label>
      </div>
      <div className="border-t-2 border-line pt-6 mt-6 t-card-title text-fg flex items-center gap-2">
        <Scale size={20} className="text-fg-2" aria-hidden /> Law books
      </div>
      <p className="t-secondary">Law book progress is saved in its own file. The Merge / Replace choice above applies to it too.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" onClick={downloadLaw} className="btn-3d tone-ghost">
          <Download size={18} aria-hidden /> Export law progress
        </button>
        <button type="button" onClick={() => lawRef.current?.click()} className="btn-3d tone-ghost">
          <Upload size={18} aria-hidden /> Import law progress
        </button>
        <input ref={lawRef} type="file" accept="application/json,.json" className="hidden" aria-label="Law progress file" onChange={(e) => onLawFile(e.target.files?.[0])} />
      </div>
      <div className="border-t-2 border-line pt-6 mt-6 t-card-title text-fg flex items-center gap-2">
        <ClipboardList size={20} className="text-fg-2" aria-hidden /> Exam history
      </div>
      <p className="t-secondary">DGMS paper attempts, weak-line practice and your exam settings are saved in their own file. The Merge / Replace choice above applies to it too.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" onClick={downloadExam} className="btn-3d tone-ghost" data-testid="export-exam">
          <Download size={18} aria-hidden /> Export exam history
        </button>
        <button type="button" onClick={() => examRef.current?.click()} className="btn-3d tone-ghost">
          <Upload size={18} aria-hidden /> Import exam history
        </button>
        <input ref={examRef} type="file" accept="application/json,.json" className="hidden" aria-label="Exam history file" data-testid="import-exam" onChange={(e) => onExamFile(e.target.files?.[0])} />
      </div>
    </div>
  );
}
