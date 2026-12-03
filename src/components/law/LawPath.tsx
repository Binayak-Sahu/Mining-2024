"use client";

import Link from "next/link";
import { ArrowLeft, Check, ChevronRight, GraduationCap, Hash, Pickaxe, Scale, ScrollText, type LucideIcon } from "lucide-react";
import { LAW_BOOK_META, LAW_BOOK_ORDER } from "@/content/law";
import type { LawBookId } from "@/lib/law";
import { lawFamily } from "@/lib/lawMap";
import { useLaw } from "@/lib/lawStore";
import { useHydrated } from "@/lib/useHydrated";
import { nbh } from "@/lib/typo";
import { ProgressBar } from "@/components/pages/course";
import { UnitArt } from "@/components/pages/UnitArt";
import { UnitTabs } from "@/components/pages/UnitMap";

const NNBSP = " ";
const ICON: Record<LawBookId, LucideIcon> = { osh: Scale, cmr: Pickaxe, rules: ScrollText, mgmt: ScrollText };
const ROMAN = /^[IVXLC]+$/;

/** A §5.3 course card for one law book: icon tile, "N STOPS · M CHAPTERS", title, progress, one chip per chapter. */
function BookCard({ id, done }: { id: LawBookId; done: Record<string, unknown> }) {
  const meta = LAW_BOOK_META[id];
  const stops = meta.chapters.flatMap((c) => c.stops);
  const nDone = stops.filter((s) => done[s]).length;
  const Icon = ICON[id];
  const complete = nDone === stops.length;
  return (
    <Link href={`/law/${id}/`} className="card press-card block p-5" data-family={lawFamily(id)} data-book={id} aria-label={`${meta.title}: ${nDone} of ${stops.length} stops done. Open the board`}>
      <div className="flex items-center gap-4">
        <span className="lesson-tile" data-state={complete ? "done" : undefined} style={{ width: 96, height: 96 }} aria-hidden>
          {complete ? <Check size={36} strokeWidth={3} /> : <Icon size={36} strokeWidth={2.2} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="t-eyebrow tnum">
            {stops.length}
            {NNBSP}stops · {meta.chapters.length > 0 ? new Set(meta.chapters.map((c) => c.ch)).size : 0}
            {NNBSP}chapters
          </div>
          <div className="t-card-title text-fg mt-1" lang="en">
            {nbh(meta.title)}
          </div>
          {nDone > 0 && (
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1">
                <ProgressBar f={nDone / stops.length} label={`${meta.short} progress`} />
              </div>
              <span className="t-label text-fg-2 tnum">
                {nDone}/{stops.length}
              </span>
            </div>
          )}
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Chapters">
        {[...new Set(meta.chapters.map((c) => c.ch))].map((ch) => {
          const ids = meta.chapters.filter((c) => c.ch === ch).flatMap((c) => c.stops);
          const chDone = ids.every((s) => done[s]);
          return (
            <li key={ch} className="law-ch-chip t-label tnum" data-done={chDone || undefined} title={meta.chapters.find((c) => c.ch === ch)?.name}>
              {chDone && <Check size={14} strokeWidth={3} aria-hidden />}
              {ROMAN.test(ch) ? ch : ch === "Sch" ? "Sch." : ch}
              <span className="sr-only">{chDone ? " (done)" : ""}</span>
            </li>
          );
        })}
      </ul>
    </Link>
  );
}

/**
 * The Law Path (`/law/`, plan §3): the unit tabs with "Law" selected, the §5.3 header and one course card per law book.
 * The Management book appears (in the U9 family) only once 17D has sourced a stop. Reads the law store only.
 */
export function LawPath() {
  const hydrated = useHydrated();
  const stops = useLaw((s) => s.stops);
  const done = hydrated ? stops : {};
  const books = LAW_BOOK_ORDER.filter((id) => LAW_BOOK_META[id].chapters.length > 0);
  const total = books.reduce((n, id) => n + LAW_BOOK_META[id].chapters.reduce((m, c) => m + c.stops.length, 0), 0);
  return (
    <div className="page-glow" data-family="teal">
      <div className="max-w-[640px] mx-auto pt-2 pb-8 sm:pb-10">
        <div className="px-6">
          <Link href="/" aria-label="Home" className="w-11 h-11 -ml-2 rounded-full inline-flex items-center justify-center text-fg-2 hover:text-fg">
            <ArrowLeft size={24} aria-hidden />
          </Link>
        </div>
        <div className="mt-2">
          <UnitTabs selected="law" />
        </div>
        <header className="px-6 mt-8 flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <div className="t-eyebrow">DGMS 1st class · Paper A · Legislation</div>
            <h1 className="t-hero text-fg mt-2 text-balance">The law books</h1>
            <p className="t-secondary mt-2 text-balance">
              {books.length}
              {NNBSP}books · {total}
              {NNBSP}stops, chapter by chapter.
            </p>
          </div>
          <UnitArt unitId="law" size={120} />
        </header>
        <div className="px-6 mt-10" style={{ visibility: hydrated ? "visible" : "hidden" }}>
          {books.map((id, k) => (
            <div key={id}>
              {k > 0 && <div className="v3-spine" aria-hidden />}
              <BookCard id={id} done={done} />
            </div>
          ))}
          <section className="mt-10" aria-labelledby="law-practice">
            <h2 id="law-practice" className="t-eyebrow">
              Practice
            </h2>
            <ul className="mt-3 space-y-3">
              {books
                .filter((id) => id !== "mgmt")
                .map((id) => (
                  <li key={id}>
                    <Link href={`/law/${id}/drill/`} className="tile-3d w-full flex items-center gap-3 px-4 min-h-[56px] text-left" data-testid={`law-drill-${id}`}>
                      <Hash size={20} className="text-action-tint-text shrink-0" aria-hidden />
                      <span className="flex-1 t-label text-fg">Numbers drill · {LAW_BOOK_META[id].short}</span>
                      <ChevronRight size={18} className="text-fg-2 shrink-0" aria-hidden />
                    </Link>
                  </li>
                ))}
              <li>
                <Link href="/exam/law/" className="tile-3d w-full flex items-center gap-3 px-4 min-h-[56px] text-left" data-testid="law-exam-link">
                  <GraduationCap size={20} className="text-action-tint-text shrink-0" aria-hidden />
                  <span className="flex-1 t-label text-fg">Legislation paper · 25 questions, 30 min</span>
                  <ChevronRight size={18} className="text-fg-2 shrink-0" aria-hidden />
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
