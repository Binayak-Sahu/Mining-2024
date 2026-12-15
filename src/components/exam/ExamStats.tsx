"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Target } from "lucide-react";
import { DGMS_FORMAT, ROUTE_PAPERS } from "@/content/examFormat";
import { PAPER_NAMES, type Paper } from "@/lib/examPool";
import { useExam } from "@/lib/examStore";
import { clock, fmtMarks, topicName } from "@/lib/dgmsPaper";
import { paperStats, readiness, secsPerQuestion, sittings, strength, trends, type Tally } from "@/lib/examStats";
import { useExamPool } from "@/lib/useExamPool";
import { useHydrated } from "@/lib/useHydrated";

const READY_CLASS = { none: "bg-surface-2 text-fg", below: "bg-danger-tint text-danger-tint-text", near: "bg-energy-tint text-energy-tint-text", above: "bg-success-tint text-success-tint-text" } as const;
const tone = (t: Tally) => (strength(t) >= 0.7 ? "text-success-tint-text" : strength(t) >= 0.5 ? "text-energy-tint-text" : "text-danger-tint-text");

/** "Not yet tested" or "3/5 · 1:10 each". */
function Score({ t }: { t: Tally }) {
  if (!t.n) {
    return (
      <span className="t-label text-fg-2 shrink-0" style={{ fontWeight: 400 }}>
        Not yet tested
      </span>
    );
  }
  return (
    <span className={`t-readout shrink-0 ${tone(t)}`} aria-label={`${t.correct} of ${t.n} right, ${Math.round((100 * t.correct) / t.n)} percent`}>
      {t.correct}/{t.n} · {Math.round((100 * t.correct) / t.n)}%
    </span>
  );
}

const Bar = ({ t }: { t: Tally }) => (
  <div className="ds-progress mt-2" aria-hidden>
    <div className={`ds-progress-fill ${t.n && strength(t) < 0.5 ? "!bg-danger" : ""}`} style={{ width: `${t.n ? (100 * t.correct) / t.n : 0}%` }} />
  </div>
);

/** Marks of the last attempts against the pass line (a small line chart; the list below carries the same numbers). */
function TrendChart({ marks }: { marks: number[] }) {
  const W = 300;
  const H = 110;
  const x = (i: number) => 24 + (marks.length === 1 ? (W - 48) / 2 : (i * (W - 48)) / (marks.length - 1));
  const y = (m: number) => 10 + (H - 24) * (1 - m / DGMS_FORMAT.maxMarks);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`Marks of your last ${marks.length} attempts, pass line ${DGMS_FORMAT.passMarks}`} data-testid="trend-chart">
      <line x1={24} x2={W - 8} y1={y(DGMS_FORMAT.passMarks)} y2={y(DGMS_FORMAT.passMarks)} stroke="var(--fg-2)" strokeDasharray="5 4" strokeWidth={1.5} />
      <text x={2} y={y(DGMS_FORMAT.passMarks) + 4} fontSize={11} fill="var(--fg-2)">
        {DGMS_FORMAT.passMarks}
      </text>
      {marks.length > 1 && <polyline points={marks.map((m, i) => `${x(i)},${y(m)}`).join(" ")} fill="none" stroke="var(--action)" strokeWidth={2.5} />}
      {marks.map((m, i) => (
        <circle key={i} cx={x(i)} cy={y(m)} r={5} fill={m >= DGMS_FORMAT.passMarks ? "var(--success)" : "var(--danger)"} stroke="var(--surface)" strokeWidth={2} />
      ))}
    </svg>
  );
}

/** Exam analytics (`/exam/stats/`), Phase 18.4. */
export function ExamStats() {
  const hydrated = useHydrated();
  const route = useExam((s) => s.route);
  const history = useExam((s) => s.history);
  const practice = useExam((s) => s.practice);
  const { pool, failed } = useExamPool(hydrated);
  const papers = route ? ROUTE_PAPERS[route] : [];
  const [which, setWhich] = useState<Paper>("a");
  const paper = papers.includes(which) ? which : (papers[0] ?? "a");

  const stats = useMemo(() => (pool ? paperStats(pool, sittings(history, practice ?? []), papers) : null), [pool, history, practice, papers.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const tr = useMemo(() => trends(history, papers), [history, papers.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!hydrated) return null;
  const back = (
    <Link href="/exam/" className="inline-flex items-center gap-1.5 min-h-[44px] t-label text-fg-2">
      <ArrowLeft size={16} aria-hidden /> Exam hall
    </Link>
  );
  if (!route) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-6 py-8 space-y-4">
        {back}
        <div className="card p-5">
          <h1 className="t-display text-fg">Exam analytics</h1>
          <p className="t-secondary mt-2">Choose your route in the Exam hall first. Then sit a paper and your results show up here.</p>
          <Link href="/exam/" className="btn-3d tone-tech mt-4">
            Go to the Exam hall
          </Link>
        </div>
      </div>
    );
  }

  const ps = stats?.find((s) => s.paper === paper);
  const t = tr.find((x) => x.paper === paper)!;
  const ready = ps ? readiness(t, ps) : null;
  const nPractice = (practice ?? []).filter((r) => r.papers.includes(paper)).length;

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-6 py-8 space-y-6" data-testid="exam-stats">
      {back}
      <div>
        <div className="t-eyebrow">Exam hall · DGMS First Class</div>
        <h1 className="t-display text-fg mt-1">Where you stand</h1>
        <p className="t-secondary mt-2">
          Worked out from your paper attempts and weak-line practice, using this app&apos;s own questions. They are not DGMS questions, and the syllabus gives every line the same weight, so every line counts the same here. A skipped question counts as not right.
        </p>
      </div>

      {papers.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Paper">
          {papers.map((p) => (
            <button key={p} type="button" onClick={() => setWhich(p)} aria-pressed={paper === p} data-on={paper === p} className="tile-3d readout t-label px-4 min-h-[44px] !rounded-full" style={{ fontWeight: 700 }} data-testid={`stats-tab-${p}`}>
              Paper ({p})
            </button>
          ))}
        </div>
      )}

      <div className="t-card-title text-fg">
        Paper ({paper}) · {PAPER_NAMES[paper]}
      </div>

      {failed && <p className="t-secondary text-danger-tint-text">The question pool did not load. Reload the page and try again.</p>}
      {!pool && !failed && <p className="t-secondary">Loading your statistics…</p>}

      {ready && ps && (
        <>
          <div className={`rounded-[12px] px-4 py-3 ${READY_CLASS[ready.level]}`} data-testid="stats-ready">
            <div className="t-eyebrow !text-current">Readiness</div>
            <p className="t-secondary !text-current mt-1">{ready.text}</p>
            <p className="t-label !text-current mt-2" style={{ fontWeight: 400 }}>
              This is based on this app&apos;s question pool, not DGMS&apos;s papers. Treat it as a guide, not a prediction.
            </p>
          </div>

          <div className="card p-5">
            <div className="t-eyebrow">Trend · last {t.attempts.length || 0} attempt{t.attempts.length === 1 ? "" : "s"} against the pass line {DGMS_FORMAT.passMarks}</div>
            {t.attempts.length === 0 ? (
              <p className="t-secondary mt-2">No attempt of paper ({paper}) yet.</p>
            ) : (
              <>
                <div className="mt-3">
                  <TrendChart marks={t.attempts.map((a) => a.marks)} />
                </div>
                <div className="mt-2" data-testid="stats-attempts">
                  {[...t.attempts].reverse().map((a) => (
                    <div key={a.id} className="ds-readout-row last:border-b-0 gap-3">
                      <span className="t-label text-fg min-w-0" style={{ fontWeight: 400 }}>
                        {a.at}
                        <span className="block text-fg-2 readout">
                          {clock(secsPerQuestion(a))} per question · {clock(a.used)} used
                        </span>
                      </span>
                      <span className={`t-readout shrink-0 ${a.pass ? "text-success-tint-text" : "text-danger-tint-text"}`}>
                        {fmtMarks(a.marks)}/{DGMS_FORMAT.maxMarks} · {a.pass ? "pass" : "below"}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <Link href="/exam/weak/" className="btn-3d tone-tech" data-testid="stats-weak">
              <Target size={18} aria-hidden /> Practise my weak lines
            </Link>
            <span className="t-label text-fg-2" style={{ fontWeight: 400 }}>
              20 questions from the lines you do worst on. {nPractice ? `${nPractice} set${nPractice === 1 ? "" : "s"} done for this paper.` : ""}
            </span>
          </div>

          <div>
            <div className="t-eyebrow">By topic and syllabus line, weakest first</div>
            <p className="t-label text-fg-2 mt-1" style={{ fontWeight: 400 }}>
              {ps.tested} of {ps.total} lines tested. Open a topic to see its lines.
            </p>
            <div className="space-y-3 mt-3" data-testid="stats-heat">
              {ps.topics.map((tp) => (
                <details key={tp.topic} className="card p-0 group" data-testid="stats-topic">
                  <summary className="list-none cursor-pointer p-4 min-h-[56px]">
                    <div className="flex items-center gap-3">
                      <span className="t-secondary !text-fg min-w-0 flex-1" style={{ fontWeight: 700 }}>
                        {topicName(tp.topic)}
                      </span>
                      <Score t={tp} />
                      <ChevronRight size={18} className="text-fg-2 shrink-0 transition-transform group-open:rotate-90" aria-hidden />
                    </div>
                    <Bar t={tp} />
                    <div className="t-label text-fg-2 mt-1 readout" style={{ fontWeight: 400 }}>
                      {tp.tested}/{tp.lines.length} lines tested{tp.n ? ` · ${clock(tp.secs / tp.n)} per question` : ""}
                    </div>
                  </summary>
                  <div className="px-4 pb-4 border-t-2 border-line">
                    {tp.lines.map((l) => (
                      <div key={l.id} className="py-3 border-b border-line last:border-b-0" data-testid="stats-line">
                        <div className="flex items-start gap-3">
                          <span className="t-label text-fg min-w-0 flex-1" style={{ fontWeight: 400 }}>
                            {l.text}
                          </span>
                          <Score t={l} />
                        </div>
                        {l.n > 0 && <Bar t={l} />}
                        {l.study.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {l.study.map((s) => (
                              <Link key={s.href} href={s.href} className="btn-3d btn-sm tone-ghost max-w-full" aria-label={`Open the lesson: ${s.label}`}>
                                <span className="truncate">{s.label}</span>
                                <ChevronRight size={14} aria-hidden className="shrink-0" />
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
