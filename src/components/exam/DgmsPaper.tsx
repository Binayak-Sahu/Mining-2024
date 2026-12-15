"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, CheckCircle2, ChevronLeft, ChevronRight, Grid3x3, Info, Lock, MinusCircle, SlidersHorizontal, Timer, XCircle } from "lucide-react";
import { Sheet } from "@/components/shell/LessonSheets";
import { ASSUMPTION_DEFAULTS, ASSUMPTION_LABEL, DGMS_FORMAT, FORMAT_CITES } from "@/content/examFormat";
import { PAPER_NAMES, type Paper } from "@/lib/examPool";
import { useExam, type ActivePaper, type PaperAttempt } from "@/lib/examStore";
import { useLaw } from "@/lib/lawStore";
import { useStrata } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { todayKey } from "@/lib/date";
import { loadExamPool, useExamPool } from "@/lib/useExamPool";
import { clock, drawPaper, fmtMarks, scorePaper, topicName, topicQuotas, type PaperQ } from "@/lib/dgmsPaper";
import { AssumptionsSheet, HowBuiltSheet } from "./ExamSheets";

/** QA only (`strata-qa` = "1"): `strata-qa-paper-seconds` shortens the clock; the lock scales to a third of it. */
function qaSeconds(): number | null {
  try {
    if (localStorage.getItem("strata-qa") !== "1") return null;
    const v = Number(localStorage.getItem("strata-qa-paper-seconds"));
    return Number.isFinite(v) && v > 0 ? Math.round(v) : null;
  } catch {
    return null;
  }
}

const answered = (r: number | null | undefined) => r !== null && r !== undefined;

/** One DGMS paper (`/exam/paper/<a|b|c>/`), Phase 18.3. */
export function DgmsPaper({ p }: { p: Paper }) {
  const hydrated = useHydrated();
  const active = useExam((s) => s.active);
  const last = useExam((s) => s.last);
  const [view, setView] = useState<"auto" | "result">("auto");

  if (!hydrated) return null;
  if (active && active.paper === p) return <Hall a={active} onFinished={() => setView("result")} />;
  if (view === "result" && last && last.attempt.paper === p) return <Result attempt={last.attempt} questions={last.questions} onBack={() => setView("auto")} />;
  return <Start p={p} onReview={() => setView("result")} />;
}

function Start({ p, onReview }: { p: Paper; onReview: () => void }) {
  const active = useExam((s) => s.active);
  const last = useExam((s) => s.last);
  const history = useExam((s) => s.history);
  const abandon = useExam((s) => s.abandon);
  const settings = { ...ASSUMPTION_DEFAULTS, ...useExam((s) => s.settings) };
  const { pool, failed } = useExamPool();
  const [sheet, setSheet] = useState<null | "set" | "how">(null);
  const quotas = useMemo(() => (pool ? topicQuotas(pool, p, settings.questions, p === "a" ? settings.legisShare : 0) : undefined), [pool, p, settings.questions, settings.legisShare]);
  const mine = history.filter((h) => h.paper === p);
  const lastMine = last && last.attempt.paper === p ? last.attempt : null;

  const start = async () => {
    const all = pool ?? (await loadExamPool());
    const recent = new Set(mine.slice(-3).flatMap((h) => h.items.map((it) => it[0])));
    const questions = drawPaper(all, p, settings.questions, Math.random, recent, p === "a" ? settings.legisShare : 0);
    const now = Date.now();
    const qa = qaSeconds();
    const seconds = qa ?? DGMS_FORMAT.seconds;
    const lock = qa ? Math.round(qa / 3) : DGMS_FORMAT.lockSeconds;
    const n = questions.length;
    const a: ActivePaper = {
      id: `${p}-${now}`,
      paper: p,
      startedAt: now,
      deadline: now + seconds * 1000,
      lockUntil: now + lock * 1000,
      seconds,
      marksPer: DGMS_FORMAT.maxMarks / n,
      negative: settings.negative,
      questions,
      resp: Array(n).fill(null),
      review: Array(n).fill(false),
      visited: Array.from({ length: n }, (_, k) => k === 0),
      spent: Array(n).fill(0),
      cur: 0,
    };
    useExam.getState().begin(a);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-6 py-8 space-y-8">
      <div className="card p-5 sm:p-6" data-testid="paper-start">
        <div className="flex items-start gap-4">
          <span className="unit-tile w-14 h-14 shrink-0 t-display" aria-hidden>
            {p}
          </span>
          <div className="min-w-0">
            <div className="t-eyebrow">Exam hall · Paper ({p})</div>
            <h1 className="t-display text-fg mt-1">{PAPER_NAMES[p]}</h1>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {[clock(DGMS_FORMAT.seconds), `${DGMS_FORMAT.maxMarks} marks`, `Pass ${DGMS_FORMAT.passMarks}`, `${settings.questions} questions*`, `${fmtMarks(DGMS_FORMAT.maxMarks / settings.questions)} marks each*`, `Negative marking ${settings.negative ? "on" : "off"}*`].map((t) => (
            <span key={t} className="readout t-label rounded-[12px] bg-surface-2 text-fg px-3 py-1">
              {t}
            </span>
          ))}
        </div>
        <p className="t-label text-fg-2 mt-2" style={{ fontWeight: 400 }}>
          * {ASSUMPTION_LABEL}.
        </p>
        <ul className="t-secondary list-disc pl-5 space-y-2 mt-5">
          <li>
            One computer-based test of three hours, {DGMS_FORMAT.maxMarks} marks, pass at {DGMS_FORMAT.passMarks} ({FORMAT_CITES.duration}, 2.4, 2.6).
          </li>
          <li>Submit stays locked for the first hour, as no candidate may leave the hall before then ({FORMAT_CITES.lock}). You can still finish early for practice.</li>
          <li>The clock keeps running if you leave the app, as it would in the hall. Your answers are saved; the paper submits itself at 0:00.</li>
        </ul>
        {active && active.paper !== p ? (
          <div className="mt-6 space-y-3">
            <p className="t-secondary !text-fg">Paper ({active.paper}) is in progress. Finish it, or abandon it, before starting another.</p>
            <Link href={`/exam/paper/${active.paper}/`} className="btn-3d tone-tech w-full">
              Resume paper ({active.paper})
            </Link>
            <button type="button" onClick={abandon} className="btn-3d tone-ghost w-full">
              Abandon paper ({active.paper})
            </button>
          </div>
        ) : (
          <>
            {failed && <p className="t-secondary mt-4 text-danger-tint-text">The question pool could not be loaded. Check your connection and try again.</p>}
            <button type="button" onClick={start} disabled={!pool} className="btn-3d tone-tech w-full mt-6" data-testid="paper-begin">
              {pool ? `Start paper (${p})` : failed ? "Not available" : "Loading questions…"}
            </button>
          </>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/exam/" className="btn-3d btn-sm tone-ghost">
            <ArrowLeft size={16} aria-hidden /> Exam hall
          </Link>
          <button type="button" onClick={() => setSheet("set")} className="btn-3d btn-sm tone-ghost">
            <SlidersHorizontal size={16} aria-hidden /> Exam assumptions
          </button>
          <button type="button" onClick={() => setSheet("how")} className="btn-3d btn-sm tone-ghost" data-testid="paper-how">
            <Info size={16} aria-hidden /> How it&apos;s built
          </button>
        </div>
      </div>

      {(lastMine || mine.length > 0) && (
        <div className="card p-5">
          <div className="t-eyebrow">Paper ({p}) attempts</div>
          <div className="mt-2">
            {mine
              .slice(-8)
              .reverse()
              .map((e) => (
                <div key={e.id} className="ds-readout-row last:border-b-0">
                  <span className="t-label text-fg-2 readout" style={{ fontWeight: 400 }}>
                    {e.at}
                    {e.early ? " · early" : e.auto ? " · timed out" : ""}
                  </span>
                  <span className={`t-readout ${e.pass ? "text-success-tint-text" : "text-danger-tint-text"}`}>
                    {fmtMarks(e.marks)}/{DGMS_FORMAT.maxMarks} · {clock(e.used)}
                  </span>
                </div>
              ))}
          </div>
          {lastMine && (
            <button type="button" onClick={onReview} className="btn-3d btn-sm tone-ghost mt-4" data-testid="paper-review-last">
              Review the last paper
            </button>
          )}
        </div>
      )}
      <AssumptionsSheet open={sheet === "set"} onOpenChange={(v) => setSheet(v ? "set" : null)} />
      <HowBuiltSheet open={sheet === "how"} onOpenChange={(v) => setSheet(v ? "how" : null)} paper={p} quotas={quotas} />
    </div>
  );
}

/**
 * Finish an attempt: score, history, wrong law answers into law SRS (the Legislation paper's existing action), XP via
 * the existing `addXp`. Other misses stay in the exam history only: the main SRS is written by LessonPlayer alone.
 */
function finishAttempt(a: ActivePaper, how: { early: boolean; auto: boolean }, extraSpent: number) {
  const now = Date.now();
  const spent = [...a.spent];
  spent[a.cur] = (spent[a.cur] ?? 0) + Math.max(0, Math.round(extraSpent));
  const sc = scorePaper(a.questions, a.resp, a.marksPer, a.negative);
  const used = Math.min(a.seconds, Math.max(0, Math.round((Math.min(now, a.deadline) - a.startedAt) / 1000)));
  const attempt: PaperAttempt = {
    id: a.id,
    paper: a.paper,
    at: todayKey(),
    startedAt: a.startedAt,
    endedAt: Math.min(now, a.deadline),
    seconds: a.seconds,
    used,
    n: a.questions.length,
    ...sc,
    marksPer: a.marksPer,
    negative: a.negative,
    early: how.early,
    auto: how.auto,
    items: a.questions.map((q, k) => [q.id, answered(a.resp[k]) ? (a.resp[k] as number) : -1, a.resp[k] === q.answer ? 1 : 0, spent[k] ?? 0]),
  };
  const law = useLaw.getState();
  a.questions.forEach((q, k) => {
    if (q.lawStop && answered(a.resp[k]) && a.resp[k] !== q.answer) law.recordMiss(q.lawStop, q.id, q.source.split(" · ").slice(1).join(" · ") || q.source);
  });
  useExam.getState().finish(attempt);
  if (sc.correct) useStrata.getState().addXp(sc.correct * 8);
}

type Status = "answered" | "review" | "seen" | "unseen";
const statusOf = (a: ActivePaper, k: number): Status => (a.review[k] ? "review" : answered(a.resp[k]) ? "answered" : a.visited[k] ? "seen" : "unseen");
const STATUS_LABEL: Record<Status, string> = { answered: "Answered", review: "Marked for review", seen: "Not answered", unseen: "Not visited" };
const STATUS_CLASS: Record<Status, string> = {
  answered: "!bg-success-tint !border-success text-success-tint-text",
  review: "!bg-energy-tint !border-energy text-energy-tint-text",
  seen: "!bg-danger-tint !border-danger text-danger-tint-text",
  unseen: "text-fg-2",
};

function Hall({ a, onFinished }: { a: ActivePaper; onFinished: () => void }) {
  const answer = useExam((s) => s.answer);
  const toggleReview = useExam((s) => s.toggleReview);
  const goToStore = useExam((s) => s.goTo);
  const [now, setNow] = useState(() => Date.now());
  const [sheet, setSheet] = useState<null | "grid" | "submit">(null);
  const entered = useRef(Date.now());
  const finished = useRef(false);

  const left = Math.max(0, (a.deadline - now) / 1000);
  const locked = now < a.lockUntil;
  const q = a.questions[a.cur];
  const r = a.resp[a.cur];
  const counts = useMemo(() => {
    const c: Record<Status, number> = { answered: 0, review: 0, seen: 0, unseen: 0 };
    a.questions.forEach((_, k) => c[statusOf(a, k)]++);
    return c;
  }, [a]);
  const nAnswered = a.resp.filter(answered).length;

  const end = useCallback(
    (how: { early: boolean; auto: boolean }) => {
      if (finished.current) return;
      finished.current = true;
      finishAttempt(useExam.getState().active ?? a, how, (Date.now() - entered.current) / 1000);
      setSheet(null);
      onFinished();
      window.scrollTo({ top: 0 });
    },
    [a, onFinished],
  );

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  useEffect(() => {
    if (left <= 0) end({ early: false, auto: true });
  }, [left, end]);

  const goTo = (k: number) => {
    if (k < 0 || k >= a.questions.length) return;
    goToStore(k, (Date.now() - entered.current) / 1000);
    entered.current = Date.now();
    setSheet(null);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-6 py-4 sm:py-6 space-y-4" data-testid="paper-hall">
      {/* §5.13 instrument strip */}
      <div className="card px-4 py-2 flex items-center gap-3 sticky top-2 z-20">
        <span className={`t-readout flex items-center gap-2 ${left < 600 ? "text-danger-tint-text" : "text-fg"}`} style={{ fontSize: 20 }} role="timer" aria-label={`${clock(left)} left`} data-testid="paper-clock">
          <Timer size={18} aria-hidden /> <span className="readout">{clock(left)}</span>
        </span>
        <span className="readout t-label text-fg-2 ml-auto" style={{ fontWeight: 400 }} aria-label={`${nAnswered} of ${a.questions.length} answered`}>
          {nAnswered}/{a.questions.length}
        </span>
        <button type="button" onClick={() => setSheet("grid")} className="btn-3d btn-sm tone-ghost" aria-label="Question navigator" data-testid="paper-grid-open">
          <Grid3x3 size={18} aria-hidden />
        </button>
        <button type="button" onClick={() => setSheet("submit")} className="btn-3d btn-sm tone-ghost" data-testid="paper-submit-open">
          {locked && <Lock size={16} aria-hidden />} Submit
        </button>
      </div>

      <div className="card p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-2">
          <div className="min-w-0">
            <div className="t-eyebrow readout">
              Q{a.cur + 1} of {a.questions.length} · {fmtMarks(a.marksPer)} marks
            </div>
            <div className="t-label text-fg-2 mt-1" style={{ fontWeight: 400 }}>
              {topicName(q.topic)}
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleReview(a.cur)}
            aria-pressed={!!a.review[a.cur]}
            className={`ml-auto shrink-0 inline-flex items-center gap-1.5 min-h-[44px] px-2 t-label ${a.review[a.cur] ? "text-energy-tint-text" : "text-fg-2"}`}
            data-testid="paper-mark"
          >
            <Bookmark size={16} aria-hidden fill={a.review[a.cur] ? "currentColor" : "none"} /> {a.review[a.cur] ? "Marked" : "Mark for review"}
          </button>
        </div>
        {q.context && <p className="t-secondary">{q.context}</p>}
        <p className="t-body text-fg" style={{ fontWeight: 700 }}>
          {q.prompt}
        </p>
        <div className="grid gap-3" role="radiogroup" aria-label="Options">
          {q.options.map((o, k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={r === k}
              onClick={() => answer(a.cur, k)}
              data-on={r === k}
              className="tile-3d w-full flex items-center text-left px-4 py-3 t-secondary !text-fg"
              style={{ fontWeight: 600 }}
              data-testid={`paper-opt-${k}`}
            >
              <span className={`readout t-label mr-3 inline-flex w-8 h-8 shrink-0 items-center justify-center rounded-[8px] border-2 ${r === k ? "bg-action border-action text-[var(--action-on)]" : "border-line-strong text-fg-2"}`} style={{ fontWeight: 800 }} aria-hidden>
                {String.fromCharCode(65 + k)}
              </span>
              <span>{o}</span>
            </button>
          ))}
        </div>
        <div className="min-h-[44px]">
          <button type="button" onClick={() => answer(a.cur, null)} disabled={!answered(r)} className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 t-label text-fg-2 disabled:opacity-0" data-testid="paper-clear">
            <MinusCircle size={16} aria-hidden /> Clear response
          </button>
        </div>
        <div className="flex justify-between gap-3">
          <button type="button" disabled={a.cur === 0} onClick={() => goTo(a.cur - 1)} className="btn-3d tone-ghost flex-1 sm:flex-none">
            <ChevronLeft size={20} aria-hidden /> Previous
          </button>
          <button type="button" disabled={a.cur === a.questions.length - 1} onClick={() => goTo(a.cur + 1)} className="btn-3d tone-tech flex-1 sm:flex-none" data-testid="paper-next">
            Next <ChevronRight size={20} aria-hidden />
          </button>
        </div>
      </div>

      <Sheet open={sheet === "grid"} onOpenChange={(v) => setSheet(v ? "grid" : null)} title="Questions">
        <div className="flex flex-wrap gap-x-4 gap-y-2 mb-4" data-testid="paper-legend">
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-2 t-label text-fg" style={{ fontWeight: 400 }}>
              <span className={`tile-3d !rounded-[6px] w-5 h-5 inline-block ${STATUS_CLASS[s]}`} aria-hidden />
              {STATUS_LABEL[s]} <span className="readout text-fg-2">{counts[s]}</span>
            </span>
          ))}
        </div>
        <div className="grid grid-cols-6 sm:grid-cols-10 gap-2" data-testid="paper-grid">
          {a.questions.map((_, k) => {
            const s = statusOf(a, k);
            return (
              <button
                key={k}
                type="button"
                onClick={() => goTo(k)}
                aria-current={k === a.cur ? "step" : undefined}
                aria-label={`Question ${k + 1}, ${STATUS_LABEL[s]}${s === "review" && answered(a.resp[k]) ? ", answered" : ""}`}
                className={`tile-3d readout t-label h-11 !rounded-[12px] flex items-center justify-center ${STATUS_CLASS[s]} ${k === a.cur ? "ring-2 ring-action ring-offset-2 ring-offset-[var(--surface-2)]" : ""}`}
                style={{ fontWeight: 800 }}
              >
                {k + 1}
              </button>
            );
          })}
        </div>
      </Sheet>

      <Sheet open={sheet === "submit"} onOpenChange={(v) => setSheet(v ? "submit" : null)} title={locked ? "Submit is locked" : "Submit the paper?"}>
        <div className="space-y-4 pb-2" data-testid="paper-submit-sheet">
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                ["Answered", nAnswered],
                ["Not answered", a.questions.length - nAnswered],
                ["Marked", counts.review],
              ] as const
            ).map(([label, v]) => (
              <div key={label} className="rounded-[12px] bg-surface px-3 py-2">
                <div className="t-label text-fg-2" style={{ fontWeight: 400 }}>
                  {label}
                </div>
                <div className="t-readout text-fg">{v}</div>
              </div>
            ))}
          </div>
          {locked ? (
            <>
              <p className="t-secondary">
                No candidate may leave the hall within one hour of the start ({FORMAT_CITES.lock}). Submit unlocks in <span className="readout">{clock((a.lockUntil - now) / 1000)}</span>.
              </p>
              <button type="button" onClick={() => end({ early: true, auto: false })} className="btn-3d tone-ghost w-full" data-testid="paper-early">
                Finish early (practice)
              </button>
            </>
          ) : (
            <button type="button" onClick={() => end({ early: false, auto: false })} className="btn-3d tone-tech w-full" data-testid="paper-submit">
              Submit paper
            </button>
          )}
        </div>
      </Sheet>
    </div>
  );
}

type Filter = "all" | "wrong" | "skipped";

function Result({ attempt, questions, onBack }: { attempt: PaperAttempt; questions: PaperQ[]; onBack: () => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const resp = attempt.items.map((it) => (it[1] < 0 ? null : it[1]));
  const byTopic = useMemo(() => {
    const m = new Map<string, [number, number]>();
    questions.forEach((q, k) => {
      const v = m.get(q.topic) ?? [0, 0];
      v[1]++;
      if (resp[k] === q.answer) v[0]++;
      m.set(q.topic, v);
    });
    return [...m].sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, attempt]);
  const lawMisses = questions.filter((q, k) => q.lawStop && resp[k] !== null && resp[k] !== q.answer).length;
  const shown = questions.map((q, k) => ({ q, k })).filter(({ q, k }) => (filter === "all" ? true : filter === "skipped" ? resp[k] === null : resp[k] !== null && resp[k] !== q.answer));

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-6 py-8 space-y-8" data-testid="paper-result">
      <div className="card p-5 sm:p-6">
        <div className="t-eyebrow">
          Paper ({attempt.paper}) · {PAPER_NAMES[attempt.paper]}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-3">
          <div className={`readout t-display ${attempt.pass ? "text-success-tint-text" : "text-danger-tint-text"}`} data-testid="paper-marks">
            {fmtMarks(attempt.marks)}/{DGMS_FORMAT.maxMarks}
          </div>
          <div className="flex-1 min-w-[180px]">
            <div className="t-heading text-fg">{attempt.pass ? `Pass: at or above ${DGMS_FORMAT.passMarks}` : `Below the pass line of ${DGMS_FORMAT.passMarks}`}</div>
            <div className="t-label text-fg-2 readout" style={{ fontWeight: 400 }}>
              {clock(attempt.used)} used of {clock(attempt.seconds)}
              {attempt.early ? " · finished early (practice)" : attempt.auto ? " · submitted at 0:00" : ""}
            </div>
          </div>
        </div>
        <div className="ds-progress mt-4 relative" aria-hidden>
          <div className={`ds-progress-fill ${attempt.pass ? "" : "!bg-danger"}`} style={{ width: `${(100 * attempt.marks) / DGMS_FORMAT.maxMarks}%` }} />
          <span className="absolute top-[-4px] bottom-[-4px] w-[2px] bg-fg" style={{ left: `${(100 * DGMS_FORMAT.passMarks) / DGMS_FORMAT.maxMarks}%` }} />
        </div>
        <div className="grid grid-cols-3 gap-3 mt-5">
          {(
            [
              ["Correct", attempt.correct, "bg-success-tint text-success-tint-text"],
              ["Wrong", attempt.wrong, "bg-danger-tint text-danger-tint-text"],
              ["Skipped", attempt.skipped, "bg-surface-2 text-fg"],
            ] as const
          ).map(([label, v, cls]) => (
            <div key={label} className={`rounded-[12px] px-3 py-2 ${cls}`}>
              <div className="t-label" style={{ fontWeight: 400 }}>
                {label}
              </div>
              <div className="t-readout">{v}</div>
            </div>
          ))}
        </div>
        <p className="t-label text-fg-2 mt-3" style={{ fontWeight: 400 }}>
          {fmtMarks(attempt.marksPer)} marks a question, negative marking {attempt.negative ? `${fmtMarks(attempt.negative * attempt.marksPer)} a wrong answer` : "off"} ({ASSUMPTION_LABEL}).
          {lawMisses > 0 && ` ${lawMisses} wrong law answer${lawMisses === 1 ? " was" : "s were"} added to your law Warmup.`}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-5">
          <Link href="/exam/" className="btn-3d tone-tech flex-1">
            Exam hall
          </Link>
          <button type="button" onClick={onBack} className="btn-3d tone-ghost flex-1" data-testid="paper-result-back">
            Paper ({attempt.paper}) start page
          </button>
        </div>
      </div>

      <div>
        <div className="t-eyebrow">By topic, weakest first</div>
        <div className="card p-5 mt-3">
          {byTopic.map(([t, [c, n]]) => (
            <div key={t} className="ds-readout-row last:border-b-0 gap-3">
              <span className="t-label text-fg min-w-0" style={{ fontWeight: 400 }}>
                {topicName(t)}
              </span>
              <span className={`t-readout shrink-0 ${c / n >= 0.5 ? "text-success-tint-text" : "text-danger-tint-text"}`}>
                {c}/{n}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Show questions">
          {(
            [
              ["all", `All ${questions.length}`],
              ["wrong", `Wrong ${attempt.wrong}`],
              ["skipped", `Skipped ${attempt.skipped}`],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} aria-pressed={filter === k} data-on={filter === k} className="tile-3d readout t-label px-4 min-h-[44px] !rounded-full" style={{ fontWeight: 700 }}>
              {label}
            </button>
          ))}
        </div>
        <div className="space-y-4 mt-4">
          {shown.map(({ q, k }) => {
            const rr = resp[k];
            const ok = rr === q.answer;
            return (
              <div key={q.id} className="card p-5 sm:p-6" data-testid="paper-review-item">
                <div className="t-eyebrow flex items-center gap-2">
                  {ok ? (
                    <CheckCircle2 size={16} className="text-success-tint-text shrink-0" aria-label="Correct" />
                  ) : rr === null ? (
                    <MinusCircle size={16} className="text-fg-2 shrink-0" aria-label="Skipped" />
                  ) : (
                    <XCircle size={16} className="text-danger-tint-text shrink-0" aria-label="Wrong" />
                  )}
                  <span className="min-w-0 readout">Q{k + 1}</span>
                </div>
                <div className="t-label text-fg-2 mt-1" style={{ fontWeight: 400 }}>
                  {topicName(q.topic)}
                </div>
                {q.context && <p className="t-secondary mt-2">{q.context}</p>}
                <p className="t-body text-fg mt-2" style={{ fontWeight: 700 }}>
                  {q.prompt}
                </p>
                <p className="t-secondary !text-fg mt-2">
                  Your answer: <b>{rr === null ? "not answered" : q.options[rr]}</b> · Correct: <b className="text-success-tint-text">{q.options[q.answer]}</b>
                </p>
                {!ok && rr !== null && q.optionWhy?.[rr] && (
                  <p className="t-label mt-3 rounded-[12px] bg-danger-tint text-danger-tint-text px-4 py-3" style={{ fontWeight: 400 }}>
                    <b>Why that fails: </b>
                    {q.optionWhy[rr]}
                  </p>
                )}
                {q.derivation.length > 0 && (
                  <div className="mt-3 rounded-[12px] bg-surface-2 px-4 py-3 space-y-1">
                    {q.derivation.map((d, j) => (
                      <p key={j} className="t-secondary">
                        {d}
                      </p>
                    ))}
                  </div>
                )}
                <p className="t-label text-fg-2 mt-3" style={{ fontWeight: 400 }}>
                  Source: {q.source}
                </p>
                {q.href && (
                  <Link href={q.href} className="inline-flex items-center gap-1 min-h-[44px] mt-1 t-label text-action-tint-text" style={{ fontWeight: 700 }}>
                    {q.origin === "law" || q.origin === "mgmt" ? "Open the stop" : "Open the lesson"} <ChevronRight size={16} aria-hidden />
                  </Link>
                )}
              </div>
            );
          })}
          {shown.length === 0 && <p className="t-secondary">Nothing to show here.</p>}
        </div>
      </div>
    </div>
  );
}
