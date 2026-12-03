"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle2, Hash, X } from "lucide-react";
import { tactilePress, stageSlide } from "@/lib/motion";
import { sfx } from "@/lib/sfx";
import { todayKey } from "@/lib/date";
import { useHydrated } from "@/lib/useHydrated";
import { isLawBook, useLawBook, useLawText } from "@/lib/lawLoad";
import { drillItems, drillStage, type DrillItem } from "@/lib/lawDrill";
import { lawFamily } from "@/lib/lawMap";
import { useLaw } from "@/lib/lawStore";
import type { LawBook } from "@/lib/law";
import { StageRenderer } from "@/components/cards/StageRenderer";
import { LawProvider } from "./LawContext";

const ROUND = 10;
type Scope = "done" | "all";

/** Due drill items first (oldest), then a seeded-random draw from the rest. */
function buildRound(pool: DrillItem[], bag: Record<string, { due: string }>, today: string): DrillItem[] {
  const due = pool.filter((x) => bag[x.key] && bag[x.key].due <= today).sort((a, b) => bag[a.key].due.localeCompare(bag[b.key].due));
  const rest = pool.filter((x) => !due.includes(x));
  for (let k = rest.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [rest[k], rest[j]] = [rest[j], rest[k]];
  }
  return [...due, ...rest].slice(0, ROUND);
}

/**
 * Numbers drill for one law book (`/law/<book>/drill/`, Phase 17B3): ten questions from the cards' numbers strips.
 * A miss enters the law store's drill bag and returns in the Daily Warmup. Writes only the law store (no XP here:
 * main-store writes stay in LessonPlayer, Warmup and Exam).
 */
export function LawDrill({ bookId }: { bookId: string }) {
  const id = isLawBook(bookId) && bookId !== "mgmt" ? bookId : null;
  const book = useLawBook(id);
  const text = useLawText(id);
  if (!id || book.state === "error" || text.state === "error") {
    return (
      <div className="max-w-xl mx-auto p-6 text-center space-y-4">
        <p className="t-secondary">{id ? "This law book could not be loaded. Check your connection and try again." : "Law book not found."}</p>
        <Link href="/law/" className="btn-3d tone-ghost">
          Law books
        </Link>
      </div>
    );
  }
  if (book.state !== "ready" || text.state !== "ready") return <div className="max-w-xl mx-auto p-6 t-secondary">Opening the law book…</div>;
  return (
    <LawProvider book={id}>
      <Drill book={book.data} items={drillItems(book.data, text.data)} />
    </LawProvider>
  );
}

function Drill({ book, items }: { book: LawBook; items: DrillItem[] }) {
  const hydrated = useHydrated();
  const stops = useLaw((s) => s.stops);
  const bag = useLaw((s) => s.drill);
  const [scope, setScope] = useState<Scope | null>(null);
  const [round, setRound] = useState<DrillItem[] | null>(null);
  const [i, setI] = useState(0);
  const [missed, setMissed] = useState(false);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);

  const today = todayKey();
  const mine = useMemo(() => (hydrated ? items.filter((x) => stops[x.stopId]) : []), [hydrated, items, stops]);
  const dueN = hydrated ? items.filter((x) => bag[x.key] && bag[x.key].due <= today).length : 0;
  const pick: Scope = scope ?? (mine.length >= ROUND ? "done" : "all");
  const fam = lawFamily(book.id);

  const start = () => {
    setRound(buildRound(pick === "done" ? mine : items, useLaw.getState().drill, today));
    setI(0);
    setScore(0);
    setMisses(0);
    setMissed(false);
  };

  const cur = round?.[i];
  const stage = useMemo(() => (cur ? drillStage(book, cur) : null), [book, cur]);

  const onMistake = useCallback(() => {
    if (!cur) return;
    setMissed(true);
    setMisses((n) => n + 1);
    useLaw.getState().recordDrillMiss(cur.stopId, cur.key, cur.heading);
  }, [cur]);

  const onDone = useCallback(() => {
    if (!cur || !round) return;
    if (!missed) {
      setScore((n) => n + 1);
      if (useLaw.getState().drill[cur.key]) useLaw.getState().reviewResult(cur.key, true);
    }
    if (i + 1 >= round.length) sfx.fanfare();
    setMissed(false);
    setI(i + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [cur, round, missed, i]);

  if (!hydrated) return null;

  if (!round) {
    return (
      <div className="max-w-xl mx-auto px-5 py-8" data-family={fam}>
        <div className="card p-5 sm:p-6 space-y-5">
          <div className="flex items-start gap-4">
            <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={tactilePress} className="unit-tile w-14 h-14 shrink-0" aria-hidden>
              <Hash size={26} />
            </motion.span>
            <div className="min-w-0">
              <div className="t-eyebrow">{book.short} · Practice</div>
              <h1 className="t-display text-fg mt-1">Numbers drill</h1>
            </div>
          </div>
          <p className="t-secondary">
            {ROUND} questions on the numbers in this book: limits, periods and headcounts from each card’s key numbers. Every number has been checked against the Gazette text. A number you miss comes back in the Daily Warmup.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[12px] bg-surface-2 p-4">
              <div className="t-label text-fg-2">Numbers</div>
              <div className="readout t-display text-fg mt-1">{items.length}</div>
            </div>
            <div className="rounded-[12px] bg-surface-2 p-4">
              <div className="t-label text-fg-2">Due to review</div>
              <div className={`readout t-display mt-1 ${dueN > 0 ? "text-danger-tint-text" : "text-fg"}`}>{dueN}</div>
            </div>
          </div>
          <fieldset className="space-y-3">
            <legend className="t-label text-fg-2 mb-3">Draw from</legend>
            {(
              [
                ["done", `Stops I’ve finished (${mine.length} numbers)`],
                ["all", `The whole book (${items.length} numbers)`],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setScope(k)}
                disabled={k === "done" && mine.length === 0}
                aria-pressed={pick === k}
                data-on={pick === k}
                className="tile-3d w-full flex items-center gap-3 text-left px-4 min-h-[52px] t-secondary !text-fg disabled:opacity-50"
                style={{ fontWeight: 600 }}
              >
                <span className={`w-5 h-5 shrink-0 rounded-full border-2 ${pick === k ? "border-action bg-action" : "border-line-strong"}`} aria-hidden />
                {label}
              </button>
            ))}
          </fieldset>
          <button type="button" onClick={start} className="btn-3d tone-tech w-full" disabled={items.length === 0}>
            Start drill
          </button>
          <Link href={`/law/${book.id}/`} className="inline-flex items-center gap-2 min-h-[44px] t-label text-fg-2 hover:text-fg" style={{ fontWeight: 700 }}>
            <ArrowLeft size={16} aria-hidden /> {book.short} board
          </Link>
        </div>
      </div>
    );
  }

  if (!cur) {
    return (
      <div className="max-w-xl mx-auto px-5 py-8" data-family={fam}>
        <div className="card p-5 sm:p-6 text-center space-y-4">
          <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={tactilePress} className="mx-auto w-[88px] h-[88px] rounded-full bg-success text-[var(--success-on)] flex items-center justify-center" aria-hidden>
            <CheckCircle2 size={44} />
          </motion.span>
          <h1 className="t-display text-fg">Drill complete</h1>
          <p className="t-readout text-fg-2">
            {score}/{round.length} right first time
          </p>
          {misses > 0 && <p className="t-secondary">{misses === 1 ? "1 number goes" : `${misses} numbers go`} to the Daily Warmup for review.</p>}
          <div className="flex gap-3">
            <button type="button" onClick={start} className="btn-3d tone-ghost flex-1">
              Another round
            </button>
            <Link href={`/law/${book.id}/`} className="btn-3d tone-safe flex-1">
              Board
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-6 py-4" data-family={fam}>
      <div className="flex items-center gap-3 mb-3">
        <button type="button" onClick={() => setRound(null)} aria-label="Leave the drill" className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-fg-2 hover:text-fg">
          <X size={24} strokeWidth={2.4} />
        </button>
        <div className="flex-1 flex gap-1" aria-hidden>
          {round.map((q, k) => (
            <div key={q.key} className="ds-progress flex-1">
              <motion.div className="ds-progress-fill" initial={false} animate={{ width: k < i ? "100%" : k === i ? "40%" : "0%" }} transition={stageSlide} />
            </div>
          ))}
        </div>
        <span className="readout t-label text-fg-2" aria-label={`Question ${i + 1} of ${round.length}`}>
          {i + 1}/{round.length}
        </span>
      </div>
      <div className="t-label text-fg-2 mb-4 truncate">Numbers drill · {cur.stopTitle}</div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={`${cur.key}-${i}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={stageSlide}>
          <StageRenderer stage={stage!} onMistake={onMistake} onDone={onDone} seed={`${cur.key}#0`} screen={0} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
