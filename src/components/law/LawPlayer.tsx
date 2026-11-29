"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { LessonPlayer, type LawRun } from "@/components/LessonPlayer";
import { isLawBook, useLawBook } from "@/lib/lawLoad";
import { lawFlow, lawStopOpen, nextStop } from "@/lib/lawFlow";
import { useLaw } from "@/lib/lawStore";
import { useHydrated } from "@/lib/useHydrated";
import { LawProvider } from "./LawContext";

/** Loads a law book and plays one stop through the existing LessonPlayer in law mode (plan §2.4, §4). */
export function LawPlayer({ bookId, stopId }: { bookId: string; stopId: string }) {
  const id = isLawBook(bookId) ? bookId : null;
  const book = useLawBook(id);
  const hydrated = useHydrated();
  const data = book.state === "ready" ? book.data : null;
  const run = useMemo<LawRun | null>(() => {
    if (!data) return null;
    const stop = data.stops.find((s) => s.id === stopId && s.sourced);
    if (!stop) return null;
    const f = lawFlow(data, stop);
    const nx = nextStop(data, stop.id);
    return {
      lesson: f.lesson,
      keys: f.keys,
      mc: f.mc,
      open: (done, freeRoam) => lawStopOpen(data, stop.id, done, freeRoam),
      backHref: `/law/${data.id}/`,
      backLabel: data.short,
      next: nx ? { href: `/law/${data.id}/${nx.id}/`, title: nx.t } : null,
    };
  }, [data, stopId]);

  // Remembers the last book opened (UI convenience in the law store; not lesson progress).
  useEffect(() => {
    if (hydrated && id && run) useLaw.getState().setLastBook(id);
  }, [hydrated, id, run]);

  if (book.state === "error" || (data && !run) || !id) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center space-y-4">
        <p className="t-secondary">{book.state === "error" ? "This law book could not be loaded. Check your connection and try again." : "Law stop not found."}</p>
        <Link href="/" className="btn-3d tone-ghost">
          Back to the expedition
        </Link>
      </div>
    );
  }
  if (!run) return <div className="max-w-2xl mx-auto p-6 t-secondary">Opening the law book…</div>;
  return (
    <LawProvider book={id}>
      <LessonPlayer key={stopId} lessonId={stopId} law={run} />
    </LawProvider>
  );
}
