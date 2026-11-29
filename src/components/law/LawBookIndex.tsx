"use client";

import Link from "next/link";
import { ArrowLeft, Check, Lock } from "lucide-react";
import { isLawBook, useLawBook } from "@/lib/lawLoad";
import { lawStopOpen, secsLabel, sourcedStops } from "@/lib/lawFlow";
import { useLaw } from "@/lib/lawStore";
import { useStrata } from "@/lib/store";
import { usePrefs } from "@/lib/prefs";
import { useHydrated } from "@/lib/useHydrated";

/**
 * A law book's stops, chapter by chapter (Phase 17B1a). A plain list so the law player can be reached and walked; 17B1b
 * replaces it with the animated law board. Reads progress only.
 */
export function LawBookIndex({ bookId }: { bookId: string }) {
  const id = isLawBook(bookId) && bookId !== "mgmt" ? bookId : null;
  const book = useLawBook(id);
  const hydrated = useHydrated();
  const done = useLaw((s) => s.stops);
  const freeRoam = useStrata((s) => s.freeRoam);
  const master = usePrefs((p) => p.masterUnlock);

  if (!id || book.state === "error") {
    return (
      <div className="max-w-xl mx-auto p-6 text-center space-y-4">
        <p className="t-secondary">{id ? "This law book could not be loaded. Check your connection and try again." : "Law book not found."}</p>
        <Link href="/" className="btn-3d tone-ghost">
          Back to the expedition
        </Link>
      </div>
    );
  }
  if (book.state !== "ready" || !hydrated) return <div className="max-w-2xl mx-auto p-6 t-secondary">Opening the law book…</div>;
  const b = book.data;
  const stops = sourcedStops(b);
  const chapters = [...new Set(stops.map((s) => s.ch))];
  const nDone = stops.filter((s) => done[s.id]).length;

  return (
    <div className="max-w-[640px] mx-auto px-5 sm:px-6 pt-6 pb-12">
      <Link href="/" className="inline-flex items-center gap-2 min-h-[44px] t-label text-fg-2 -ml-1" style={{ fontWeight: 700 }}>
        <ArrowLeft size={16} aria-hidden /> Expedition
      </Link>
      <div className="t-eyebrow !text-action-tint-text mt-4">DGMS 1st class · Paper A · Legislation</div>
      <h1 className="t-display text-fg mt-2">{b.title}</h1>
      <p className="t-secondary mt-2">
        {stops.length} stops · {nDone} done
      </p>
      <div className="ds-progress mt-4" aria-hidden>
        <div className="ds-progress-fill" style={{ width: `${(nDone / Math.max(1, stops.length)) * 100}%` }} />
      </div>

      {chapters.map((ch) => (
        <section key={ch} className="mt-10">
          <h2 className="t-eyebrow !text-action-tint-text">Chapter {ch}</h2>
          <p className="t-heading text-fg mt-1">{b.chapters[ch] ?? ""}</p>
          <ul className="mt-4 grid gap-3">
            {stops
              .filter((s) => s.ch === ch)
              .map((s) => {
                const isDone = !!done[s.id];
                const open = master || lawStopOpen(b, s.id, done, freeRoam);
                const inner = (
                  <>
                    <span className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${isDone ? "bg-success text-[var(--success-on)]" : open ? "bg-action-tint text-action-tint-text" : "bg-surface-2 text-fg-3"}`} aria-hidden>
                      {isDone ? <Check size={20} strokeWidth={3} /> : open ? <span className="t-label !font-extrabold">{secsLabel(b, s.secs.slice(0, 1)).replace(/^\D+/, "") || "•"}</span> : <Lock size={18} />}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block t-label !text-[16px] !font-bold text-fg">{s.t}</span>
                      <span className="block t-label text-fg-2 truncate">{secsLabel(b, s.secs)}</span>
                    </span>
                  </>
                );
                return (
                  <li key={s.id}>
                    {open ? (
                      <Link href={`/law/${b.id}/${s.id}/`} className="tile-3d w-full flex items-center gap-3 px-4 py-3 min-h-[64px] text-left" aria-label={`${s.t}${isDone ? ", done" : ""}`}>
                        {inner}
                      </Link>
                    ) : (
                      <div className="tile-3d w-full flex items-center gap-3 px-4 py-3 min-h-[64px] text-left opacity-60" aria-label={`${s.t}, locked`}>
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
