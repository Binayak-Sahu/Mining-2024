"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Flag, Scale, Timer, XCircle } from "lucide-react";
import { useHydrated } from "@/lib/useHydrated";
import { todayKey } from "@/lib/date";
import { useStrata } from "@/lib/store";
import { useLaw } from "@/lib/lawStore";
import { loadLawBook } from "@/lib/lawLoad";
import { LAW_PASS, makeLawPaper, type LawPaper } from "@/lib/lawExam";
import { LAW_BOOK_META } from "@/content/law";
import type { LawBook, LawBookId } from "@/lib/law";

const LIVE: LawBookId[] = ["osh", "cmr", "rules"];
const N = 25;
type Resp = Record<number, number>;

const bookShort = (id: string) => LAW_BOOK_META[id as LawBookId]?.short ?? id;

/**
 * Legislation paper (`/exam/law/`, Phase 17B3): 25 questions from the three law books, 30 minutes, marked at the
 * DGMS pass mark. Results go to the law store (attempt, missed items into law SRS) and XP through `addXp`, as the
 * exam simulator does. The simulator's own paper and analytics are untouched.
 */
export function LawExam() {
  const hydrated = useHydrated();
  const exams = useLaw((s) => s.exams);
  const [books, setBooks] = useState<LawBook[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [paper, setPaper] = useState<LawPaper | null>(null);
  const [resp, setResp] = useState<Resp>({});
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(0);
  const [done, setDone] = useState<null | {
    score: number;
    byBook: Record<string, [number, number]>;
    used: number;
  }>(null);

  useEffect(() => {
    let live = true;
    Promise.all(LIVE.map(loadLawBook)).then(
      (b) => live && setBooks(b),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!paper || done) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [paper, done]);

  const submit = () => {
    if (!paper || done) return;
    const byBook: Record<string, [number, number]> = {};
    let score = 0;
    const law = useLaw.getState();
    paper.questions.forEach((q, k) => {
      const ok = resp[k] === q.answer;
      byBook[q.book] = byBook[q.book] ?? [0, 0];
      byBook[q.book][1]++;
      if (ok) {
        score++;
        byBook[q.book][0]++;
      } else law.recordMiss(q.stopId, q.key, q.stopTitle);
    });
    const used = paper.seconds - left;
    setDone({ score, byBook, used });
    law.recordExam({
      at: todayKey(),
      score,
      total: paper.questions.length,
      seconds: used,
      byBook,
    });
    useStrata.getState().addXp(score * 8);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (paper && !done && left === 0) submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const start = () => {
    if (!books) return;
    const p = makeLawPaper(books, N);
    setPaper(p);
    setLeft(p.seconds);
    setResp({});
    setFlags(new Set());
    setI(0);
    setDone(null);
    window.scrollTo({ top: 0 });
  };

  const byBookAll = useMemo(() => {
    const agg: Record<string, [number, number]> = {};
    for (const e of hydrated ? exams : [])
      for (const [b, [c, a]] of Object.entries(e.byBook)) {
        agg[b] = agg[b] ?? [0, 0];
        agg[b][0] += c;
        agg[b][1] += a;
      }
    return agg;
  }, [exams, hydrated]);

  if (!hydrated) return null;

  if (!paper) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-6 py-8 space-y-8" data-family="teal">
        <div className="card p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <span className="unit-tile w-14 h-14 shrink-0" aria-hidden>
              <Scale size={26} />
            </span>
            <div className="min-w-0">
              <div className="t-eyebrow">Exam hall · Paper A · Legislation</div>
              <h1 className="t-display text-fg mt-1">Legislation paper</h1>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {[`${N} questions`, `${(N * 72) / 60} minutes`, "Pass at 50 %"].map((t) => (
              <span key={t} className="readout t-label rounded-[12px] bg-surface-2 text-fg px-3 py-1">
                {t}
              </span>
            ))}
          </div>
          <p className="t-secondary mt-4">
            Questions come from the three law books (OSH Code 2020, CMR 2017 and the OSH (Central) Rules 2026), in proportion to each book’s questions, one per stop at most. The pass mark is the DGMS
            one: at least 50 % in each subject (G.S.R. 555(E), 2021). Anything you miss is added to your Daily Warmup.
          </p>
          {failed && <p className="t-secondary mt-4 text-danger-tint-text">The law books could not be loaded. Check your connection and try again.</p>}
          <button type="button" onClick={start} disabled={!books} className="btn-3d tone-tech w-full mt-6">
            {books ? "Start Legislation paper" : failed ? "Not available" : "Loading the law books…"}
          </button>
          <Link href="/exam/" className="mt-3 inline-flex items-center gap-2 min-h-[44px] t-label text-fg-2 hover:text-fg" style={{ fontWeight: 700 }}>
            <ArrowLeft size={16} aria-hidden /> Exam simulator
          </Link>
        </div>
        {exams.length > 0 && (
          <div className="grid md:grid-cols-2 gap-8 md:gap-6">
            <div className="card p-5">
              <div className="t-eyebrow">Recent Legislation papers</div>
              <div className="mt-2">
                {exams
                  .slice(-8)
                  .reverse()
                  .map((e, k) => (
                    <div key={k} className="ds-readout-row last:border-b-0">
                      <span className="t-label text-fg-2 readout" style={{ fontWeight: 400 }}>
                        {e.at}
                      </span>
                      <span className={`t-readout ${e.score / e.total >= LAW_PASS ? "text-success-tint-text" : "text-danger-tint-text"}`}>
                        {e.score}/{e.total} · {Math.round(e.seconds / 60)} min
                      </span>
                    </div>
                  ))}
              </div>
            </div>
            <div className="card p-5">
              <div className="t-eyebrow">By book, all papers</div>
              <div className="mt-4 space-y-4">
                {LIVE.filter((b) => byBookAll[b]).map((b) => {
                  const [c, a] = byBookAll[b];
                  const pct = a ? (100 * c) / a : 0;
                  return (
                    <div key={b}>
                      <div className="flex justify-between gap-3 t-label">
                        <span className="text-fg">{bookShort(b)}</span>
                        <span className="readout text-fg-2" style={{ fontWeight: 400 }}>
                          {c}/{a} · {pct.toFixed(0)} %
                        </span>
                      </div>
                      <div className="ds-progress mt-2" aria-hidden>
                        <div className={`ds-progress-fill ${pct < 50 ? "!bg-danger" : ""}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (done) {
    const frac = done.score / paper.questions.length;
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-6 py-8 space-y-8" data-family="teal">
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className={`readout t-display ${frac >= LAW_PASS ? "text-success-tint-text" : "text-danger-tint-text"}`}>
              {done.score}/{paper.questions.length}
            </div>
            <div className="flex-1 min-w-[200px]">
              <div className="t-heading text-fg">{frac >= LAW_PASS ? "Pass mark reached" : "Below the 50 % pass mark"}</div>
              <div className="t-label text-fg-2 readout" style={{ fontWeight: 400 }}>
                {Math.round(done.used / 60)} min used · +{done.score * 8} XP
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-5">
            {LIVE.filter((b) => done.byBook[b]).map((b) => {
              const [c, a] = done.byBook[b];
              return (
                <div key={b} className={`rounded-[12px] px-3 py-2 t-label ${c / a >= LAW_PASS ? "bg-success-tint text-success-tint-text" : "bg-danger-tint text-danger-tint-text"}`}>
                  <div style={{ fontWeight: 800 }}>{bookShort(b)}</div>
                  <div className="readout">
                    {c}/{a}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-5">
            <button type="button" onClick={start} className="btn-3d tone-tech flex-1">
              New paper
            </button>
            <button type="button" onClick={() => setPaper(null)} className="btn-3d tone-ghost flex-1">
              Back to start
            </button>
          </div>
        </div>
        {paper.questions
          .map((q, k) => ({ q, k }))
          .sort((x, y) => Number(resp[x.k] === x.q.answer) - Number(resp[y.k] === y.q.answer) || x.k - y.k)
          .map(({ q, k }) => {
            const r = resp[k];
            const ok = r === q.answer;
            return (
              <div key={q.key} className="card p-5 sm:p-6">
                <div className="t-eyebrow flex items-center gap-2">
                  {ok ? (
                    <CheckCircle2 size={16} className="text-success-tint-text shrink-0" aria-label="Correct" />
                  ) : (
                    <XCircle size={16} className="text-danger-tint-text shrink-0" aria-label="Wrong" />
                  )}
                  <span className="min-w-0">
                    Q{k + 1} · {bookShort(q.book)} · {q.cite}
                  </span>
                </div>
                <p className="t-label text-fg-2 mt-2">{q.role}</p>
                <p className="t-body text-fg mt-1" style={{ fontWeight: 700 }}>
                  {q.prompt}
                </p>
                <p className="t-secondary !text-fg mt-2">
                  Your answer: <b>{r === undefined ? "—" : q.options[r]}</b> · Correct: <b>{q.options[q.answer]}</b>
                </p>
                <p className="t-label mt-3 rounded-[12px] bg-surface-2 text-fg px-4 py-3" style={{ fontWeight: 400 }}>
                  {q.why}
                </p>
                <Link href={`/law/${q.book}/${q.stopId}/`} className="mt-2 inline-flex items-center gap-2 min-h-[44px] t-label text-action-tint-text" style={{ fontWeight: 700 }}>
                  Open the stop: {q.stopTitle} <ChevronRight size={16} aria-hidden />
                </Link>
              </div>
            );
          })}
      </div>
    );
  }

  const q = paper.questions[i];
  const r = resp[i];
  const answered = Object.keys(resp).length;
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-6 py-6 space-y-4" data-family="teal">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`readout t-label inline-flex items-center gap-1.5 ${left < 120 ? "text-danger-tint-text" : "text-fg"}`} aria-label={`${mm} minutes ${ss} seconds left`}>
          <Timer size={18} aria-hidden /> {mm}:{ss}
        </span>
        <div className="ds-progress flex-1 min-w-[80px]" aria-hidden>
          <div className="ds-progress-fill" style={{ width: `${(answered / paper.questions.length) * 100}%` }} />
        </div>
        <span className="readout t-label text-fg-2" style={{ fontWeight: 400 }} aria-label={`${answered} of ${paper.questions.length} answered`}>
          {answered}/{paper.questions.length}
        </span>
        <button type="button" onClick={submit} className="btn-3d btn-sm tone-ghost">
          Submit
        </button>
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap pt-1 pb-2" aria-label="Questions">
        {paper.questions.map((_, k) => {
          const has = resp[k] !== undefined;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setI(k)}
              data-on={k === i}
              aria-current={k === i ? "step" : undefined}
              aria-label={`Question ${k + 1}${has ? ", answered" : ""}${flags.has(k) ? ", flagged" : ""}`}
              className={`tile-3d readout t-label shrink-0 w-11 h-11 !rounded-[12px] flex items-center justify-center ${k === i ? "text-action-tint-text" : has ? "!bg-success-tint !border-success text-success-tint-text" : "text-fg-2"} ${flags.has(k) ? "ring-2 ring-energy ring-offset-2 ring-offset-[var(--bg)]" : ""}`}
              style={{ fontWeight: 800 }}
            >
              {k + 1}
            </button>
          );
        })}
      </div>
      <div className="card p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 t-eyebrow">
          <span className="min-w-0">
            Q{i + 1} · {bookShort(q.book)} · {q.cite}
          </span>
          <button
            type="button"
            onClick={() =>
              setFlags((f) => {
                const n = new Set(f);
                if (n.has(i)) n.delete(i);
                else n.add(i);
                return n;
              })
            }
            aria-pressed={flags.has(i)}
            className={`ml-auto shrink-0 inline-flex items-center gap-1.5 min-h-[44px] px-2 t-label normal-case tracking-normal ${flags.has(i) ? "text-energy-tint-text" : "text-fg-2"}`}
          >
            <Flag size={16} aria-hidden fill={flags.has(i) ? "currentColor" : "none"} /> {flags.has(i) ? "Flagged" : "Flag"}
          </button>
        </div>
        <div className="space-y-2">
          <p className="t-label text-fg-2">{q.role}</p>
          <p className="t-body text-fg" style={{ fontWeight: 700 }}>
            {q.prompt}
          </p>
        </div>
        <div className="grid gap-3">
          {q.options.map((o, k) => (
            <button
              key={k}
              type="button"
              onClick={() => setResp((p) => ({ ...p, [i]: k }))}
              data-on={r === k}
              aria-pressed={r === k}
              className="tile-3d w-full flex items-center text-left px-4 py-3 t-secondary !text-fg"
              style={{ fontWeight: 600 }}
            >
              <span
                className={`readout t-label mr-3 inline-flex w-8 h-8 shrink-0 items-center justify-center rounded-[8px] border-2 ${r === k ? "bg-action border-action text-[var(--action-on)]" : "border-line-strong text-fg-2"}`}
                style={{ fontWeight: 800 }}
                aria-hidden
              >
                {String.fromCharCode(65 + k)}
              </span>
              <span>{o}</span>
            </button>
          ))}
        </div>
        <div className="flex justify-between gap-3 pt-2">
          <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="btn-3d tone-ghost flex-1 sm:flex-none">
            <ChevronLeft size={20} aria-hidden /> Previous
          </button>
          <button type="button" disabled={i === paper.questions.length - 1} onClick={() => setI(i + 1)} className="btn-3d tone-tech flex-1 sm:flex-none">
            Next <ChevronRight size={20} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
