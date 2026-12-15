"use client";

import { useEffect, useState } from "react";
import { Sheet } from "@/components/shell/LessonSheets";
import { ASSUMPTION_DEFAULTS, ASSUMPTION_LABEL, DGMS_FORMAT, FORMAT_CITES, LEGIS_CHOICES, NEGATIVE_CHOICES, QUESTION_CHOICES } from "@/content/examFormat";
import { useExam, type ExamSettings } from "@/lib/examStore";
import { fmtMarks, topicName, type TopicQuota } from "@/lib/dgmsPaper";
import { PAPER_NAMES, type Paper } from "@/lib/examPool";

/** 52 px radio rows (the Law drill "Draw from" pattern, DESIGN §5.8d). */
export function RadioRows<T extends string | number>({ legend, value, options, onPick, testid }: { legend: string; value: T; options: readonly { v: T; label: string; sub?: string }[]; onPick: (v: T) => void; testid?: string }) {
  return (
    <fieldset className="space-y-3" data-testid={testid}>
      <legend className="t-label text-fg-2 mb-3">{legend}</legend>
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          onClick={() => onPick(o.v)}
          aria-pressed={value === o.v}
          data-on={value === o.v}
          className="tile-3d w-full flex items-center gap-3 text-left px-4 py-2 min-h-[52px] t-secondary !text-fg"
          style={{ fontWeight: 600 }}
        >
          <span className={`w-5 h-5 shrink-0 rounded-full border-2 ${value === o.v ? "border-action bg-action" : "border-line-strong"}`} aria-hidden />
          <span className="min-w-0">
            <span className="block">{o.label}</span>
            {o.sub && (
              <span className="block t-label text-fg-2" style={{ fontWeight: 400 }}>
                {o.sub}
              </span>
            )}
          </span>
        </button>
      ))}
    </fieldset>
  );
}

function AssumptionTag() {
  return (
    <p className="t-label rounded-[12px] bg-energy-tint text-energy-tint-text px-3 py-2 mt-2" style={{ fontWeight: 600 }}>
      {ASSUMPTION_LABEL}
    </p>
  );
}

/** Owner-editable exam assumptions. Changes apply to new attempts only (a paper in progress keeps its own copy). */
export function AssumptionsSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const settings = useExam((s) => s.settings);
  const setSettings = useExam((s) => s.setSettings);
  const s: ExamSettings = { ...ASSUMPTION_DEFAULTS, ...settings };
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Exam assumptions">
      <div className="space-y-8 pb-2" data-testid="exam-assumptions">
        <p className="t-secondary">
          The DGMS notifications fix the time ({DGMS_FORMAT.seconds / 3600} hours), the marks ({DGMS_FORMAT.maxMarks}) and the pass line ({DGMS_FORMAT.passMarks}). They do not say how many questions a paper has, how many marks
          each carries or whether wrong answers lose marks. Set those here. A change applies to your next paper, not one in progress.
        </p>
        <div>
          <RadioRows legend="Questions per paper" value={s.questions} options={QUESTION_CHOICES.map((n) => ({ v: n, label: `${n} questions`, sub: `${fmtMarks(DGMS_FORMAT.maxMarks / n)} marks each` }))} onPick={(questions) => setSettings({ questions })} testid="set-questions" />
          <AssumptionTag />
        </div>
        <div>
          <RadioRows legend="Negative marking" value={s.negative} options={NEGATIVE_CHOICES.map((c) => ({ v: c.v, label: c.label }))} onPick={(negative) => setSettings({ negative })} testid="set-negative" />
          <AssumptionTag />
        </div>
        <div>
          <RadioRows
            legend="Legislation share of paper (a)"
            value={s.legisShare}
            options={LEGIS_CHOICES.map((c) => ({ v: c.v, label: c.label, sub: c.v === 0 ? "Legislation is 3 of the 99 syllabus lines of paper (a)" : undefined }))}
            onPick={(legisShare) => setSettings({ legisShare })}
            testid="set-legis"
          />
          <AssumptionTag />
        </div>
      </div>
    </Sheet>
  );
}

/** How a paper is built, with the format facts and their citations, and the topic quotas for the current settings. */
export function HowBuiltSheet({ open, onOpenChange, paper, quotas }: { open: boolean; onOpenChange: (v: boolean) => void; paper?: Paper; quotas?: TopicQuota[] }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) setShown(true);
  }, [open]);
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="How papers are built">
      <div className="space-y-6 pb-2" data-testid="exam-howbuilt">
        <div>
          <div className="t-eyebrow">What DGMS states</div>
          <ul className="t-secondary list-disc pl-5 space-y-2 mt-3">
            <li>First Class Manager&apos;s papers: (a) {PAPER_NAMES.a}; (b) {PAPER_NAMES.b}; (c) {PAPER_NAMES.c}. A mining degree holder sits (a) only; a diploma holder or other candidate sits all three ({FORMAT_CITES.papers}).</li>
            <li>Each subject is one computer-based test of three hours ({FORMAT_CITES.duration}) carrying a maximum of {DGMS_FORMAT.maxMarks} marks ({FORMAT_CITES.marks}).</li>
            <li>To pass, at least 50 % in each subject, that is {DGMS_FORMAT.passMarks} of {DGMS_FORMAT.maxMarks} ({FORMAT_CITES.pass}).</li>
            <li>No candidate may leave the hall within one hour of the start ({FORMAT_CITES.lock}). Here, Submit stays locked for the first hour unless you choose &ldquo;Finish early (practice)&rdquo;.</li>
          </ul>
        </div>
        <div>
          <div className="t-eyebrow">What this app adds</div>
          <ul className="t-secondary list-disc pl-5 space-y-2 mt-3">
            <li>Questions come from this app&apos;s own lessons, law books and Management stops, tagged to the G.S.R. 910(E) syllabus lines. They are not DGMS questions.</li>
            <li>Each topic heading gets questions in proportion to its number of syllabus lines. The syllabus gives every line the same weight, so this app does too. A topic with too few questions passes its share to the others.</li>
            <li>No question appears twice in a paper, and questions from your recent attempts come last.</li>
            <li>Questions per paper, marks per question, negative marking and the Legislation share are assumptions: change them in Exam assumptions.</li>
          </ul>
        </div>
        {shown && paper && quotas && (
          <div>
            <div className="t-eyebrow">Paper ({paper}) with your settings</div>
            <div className="mt-2">
              {quotas.map((q) => (
                <div key={q.topic} className="ds-readout-row last:border-b-0 gap-3">
                  <span className="t-label text-fg min-w-0" style={{ fontWeight: 400 }}>
                    {topicName(q.topic)}
                  </span>
                  <span className="t-readout text-fg-2 shrink-0" aria-label={`${q.quota} questions from ${q.lines} lines`}>
                    {q.quota} · {q.lines} {q.lines === 1 ? "line" : "lines"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Sheet>
  );
}
