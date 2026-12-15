"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronRight, XCircle } from "lucide-react";
import { ROUTE_PAPERS } from "@/content/examFormat";
import { useExam, type AttemptItem } from "@/lib/examStore";
import { topicName, type PaperQ } from "@/lib/dgmsPaper";
import { drawWeakSet, sittings, type WeakSet } from "@/lib/examStats";
import { todayKey } from "@/lib/date";
import { useExamPool } from "@/lib/useExamPool";
import { useHydrated } from "@/lib/useHydrated";

const SET_SIZE = 20;

/**
 * "Practise my weak lines" (`/exam/weak/`), Phase 18.4: a short set from the lines you do worst on, with the answer and
 * the reason shown after every question. Results are written to the exam history store only (`strata-exam-v1`).
 */
export function WeakPractice() {
  const hydrated = useHydrated();
  const route = useExam((s) => s.route);
  const { pool, failed } = useExamPool(hydrated);
  const [set, setSet] = useState<WeakSet | null | undefined>(undefined);
  const [i, setI] = useState(0);
  const [resp, setResp] = useState<(number | null)[]>([]);
  const [done, setDone] = useState<AttemptItem[] | null>(null);
  const spent = useRef<number[]>([]);
  const shownAt = useRef(Date.now());
  const saved = useRef(false);

  if (!hydrated) return null;
  const papers = route ? ROUTE_PAPERS[route] : [];
  const back = (
    <Link href="/exam/stats/" className="inline-flex items-center gap-1.5 min-h-[44px] t-label text-fg-2">
      <ArrowLeft size={16} aria-hidden /> Exam analytics
    </Link>
  );

  const draw = () => {
    if (!pool) return;
    const s = useExam.getState();
    const w = drawWeakSet(pool, sittings(s.history, s.practice ?? []), papers, SET_SIZE);
    saved.current = false;
    spent.current = [];
    shownAt.current = Date.now();
    setSet(w);
    setI(0);
    setResp([]);
    setDone(null);
  };

  const wrap = (children: React.ReactNode) => (
    <div className="max-w-3xl mx-auto px-5 sm:px-6 py-8 space-y-5" data-testid="weak-practice">
      {back}
      {children}
    </div>
  );

  if (!route) return wrap(<p className="t-secondary">Choose your route in the Exam hall first.</p>);
  if (failed) return wrap(<p className="t-secondary text-danger-tint-text">The question pool did not load. Reload the page and try again.</p>);
  if (!pool) return wrap(<p className="t-secondary">Loading…</p>);

  if (set === undefined || set === null) {
    return wrap(
      <div className="card p-5 sm:p-6">
        <div className="t-eyebrow">Exam hall · weak-spot practice</div>
        <h1 className="t-display text-fg mt-1">Practise my weak lines</h1>
        {set === null ? (
          <p className="t-secondary mt-3" data-testid="weak-none">
            Nothing to work from yet. Sit a paper first; the lines you get wrong become this practice set.
          </p>
        ) : (
          <p className="t-secondary mt-3">
            {SET_SIZE} questions taken in turn from the syllabus lines where you score lowest. You see the answer and the reason after each one. Results go to your exam analytics only.
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-3 mt-5">
          {set === null ? (
            <Link href="/exam/" className="btn-3d tone-tech flex-1">
              Exam hall
            </Link>
          ) : (
            <button type="button" onClick={draw} className="btn-3d tone-tech flex-1" data-testid="weak-start">
              Start the set
            </button>
          )}
        </div>
      </div>,
    );
  }

  const qs: PaperQ[] = set.questions;
  const q = qs[i];
  const r = resp[i];
  const answeredNow = r !== null && r !== undefined;

  const pick = (k: number) => {
    if (answeredNow) return;
    spent.current[i] = Math.round((Date.now() - shownAt.current) / 1000);
    setResp((x) => {
      const y = [...x];
      y[i] = k;
      return y;
    });
  };

  const finish = (all: (number | null)[]) => {
    const items: AttemptItem[] = qs.map((x, k) => [x.id, all[k] ?? -1, all[k] === x.answer ? 1 : 0, spent.current[k] ?? 0]);
    if (!saved.current) {
      saved.current = true;
      useExam.getState().addPractice({ at: todayKey(), endedAt: Date.now(), papers, correct: items.filter((x) => x[2]).length, n: items.length, items });
    }
    setDone(items);
  };

  const next = () => {
    if (i + 1 >= qs.length) return finish(resp);
    setI(i + 1);
    shownAt.current = Date.now();
  };

  if (done) {
    const right = done.filter((x) => x[2]).length;
    const missed = qs.map((x, k) => ({ x, k })).filter(({ k }) => !done[k][2]);
    return wrap(
      <>
        <div className="card p-5 sm:p-6">
          <div className="t-eyebrow">Weak-spot practice · done</div>
          <div className="readout t-display text-fg mt-2" data-testid="weak-score">
            {right}/{qs.length}
          </div>
          <p className="t-secondary mt-1">{missed.length ? `${missed.length} to look at again below.` : "All right this time."}</p>
          <div className="flex flex-col sm:flex-row gap-3 mt-5">
            <button type="button" onClick={draw} className="btn-3d tone-tech flex-1" data-testid="weak-again">
              Another set
            </button>
            <Link href="/exam/stats/" className="btn-3d tone-ghost flex-1">
              Back to analytics
            </Link>
          </div>
        </div>
        {missed.map(({ x, k }) => (
          <div key={x.id} className="card p-5" data-testid="weak-missed">
            <div className="t-label text-fg-2" style={{ fontWeight: 400 }}>
              {topicName(x.topic)}
            </div>
            {x.context && <p className="t-secondary mt-2">{x.context}</p>}
            <p className="t-body text-fg mt-2" style={{ fontWeight: 700 }}>
              {x.prompt}
            </p>
            <p className="t-secondary !text-fg mt-2">
              Your answer: <b>{done[k][1] < 0 ? "not answered" : x.options[done[k][1]]}</b> · Correct: <b className="text-success-tint-text">{x.options[x.answer]}</b>
            </p>
            {x.derivation.map((d, j) => (
              <p key={j} className="t-secondary mt-2">
                {d}
              </p>
            ))}
            <p className="t-label text-fg-2 mt-3" style={{ fontWeight: 400 }}>
              Source: {x.source}
            </p>
            {x.href && (
              <Link href={x.href} className="btn-3d btn-sm tone-ghost mt-3">
                Open the lesson <ChevronRight size={16} aria-hidden />
              </Link>
            )}
          </div>
        ))}
      </>,
    );
  }

  return wrap(
    <>
      <div className="flex items-center gap-3">
        <span className="readout t-label text-fg" style={{ fontWeight: 700 }} data-testid="weak-count">
          {i + 1} / {qs.length}
        </span>
        <div className="ds-progress flex-1" aria-hidden>
          <div className="ds-progress-fill" style={{ width: `${(100 * (i + (answeredNow ? 1 : 0))) / qs.length}%` }} />
        </div>
      </div>
      <div className="card p-5 sm:p-6 space-y-4">
        <div className="t-label text-fg-2" style={{ fontWeight: 400 }}>
          {topicName(q.topic)}
        </div>
        {q.context && <p className="t-secondary">{q.context}</p>}
        <p className="t-body text-fg" style={{ fontWeight: 700 }}>
          {q.prompt}
        </p>
        <div className="grid gap-3" role="radiogroup" aria-label="Options">
          {q.options.map((o, k) => {
            const state = !answeredNow ? undefined : k === q.answer ? "correct" : k === r ? "wrong" : "dim";
            return (
              <button key={k} type="button" role="radio" aria-checked={r === k} disabled={answeredNow && r !== k && k !== q.answer} onClick={() => pick(k)} data-state={state} className="tile-3d w-full flex items-center text-left px-4 py-3 t-secondary !text-fg" style={{ fontWeight: 600 }} data-testid={`weak-opt-${k}`}>
                <span className="readout t-label mr-3 inline-flex w-8 h-8 shrink-0 items-center justify-center rounded-[8px] border-2 border-line-strong text-fg-2" style={{ fontWeight: 800 }} aria-hidden>
                  {String.fromCharCode(65 + k)}
                </span>
                <span className="flex-1">{o}</span>
                {answeredNow && k === q.answer && <CheckCircle2 size={20} className="text-success-tint-text shrink-0 ml-2" aria-label="Correct answer" />}
                {answeredNow && k === r && k !== q.answer && <XCircle size={20} className="text-danger-tint-text shrink-0 ml-2" aria-label="Your answer, wrong" />}
              </button>
            );
          })}
        </div>
        {answeredNow && (
          <div className="rounded-[18px] bg-surface-2 px-4 py-3 space-y-2" data-testid="weak-why">
            {r !== q.answer && q.optionWhy?.[r!] && <p className="t-secondary">{q.optionWhy[r!]}</p>}
            {q.derivation.map((d, j) => (
              <p key={j} className="t-secondary">
                {d}
              </p>
            ))}
            <p className="t-label text-fg-2" style={{ fontWeight: 400 }}>
              Source: {q.source}
            </p>
          </div>
        )}
      </div>
      <div className="sticky z-10 bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0 -mx-5 sm:mx-0 px-4 pt-3 pb-4 bg-canvas border-t-2 border-line flex justify-end gap-3">
        <button type="button" onClick={next} className={`btn-3d flex-1 sm:flex-none ${answeredNow ? "tone-tech" : "tone-ghost"}`} data-testid="weak-next">
          {answeredNow ? (i + 1 >= qs.length ? "Finish" : "Next") : "Skip"} <ChevronRight size={20} aria-hidden />
        </button>
      </div>
    </>,
  );
}
