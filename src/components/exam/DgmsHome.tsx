"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, ChevronRight, ClipboardList, Info, SlidersHorizontal, Timer } from "lucide-react";
import { ASSUMPTION_DEFAULTS, DGMS_FORMAT, ROUTE_LABEL, ROUTE_PAPERS, type ExamRoute } from "@/content/examFormat";
import { PAPER_NAMES } from "@/lib/examPool";
import { useExam } from "@/lib/examStore";
import { clock, fmtMarks } from "@/lib/dgmsPaper";
import { AssumptionsSheet, HowBuiltSheet, RadioRows } from "./ExamSheets";

/**
 * Exam hall, DGMS papers (Phase 18.3): choose the route once (saved in `strata-exam-v1`), then one card per paper of
 * that route. A paper in progress shows a resume row. The Quick exam and the Legislation paper below are unchanged.
 */
export function DgmsHome() {
  const route = useExam((s) => s.route);
  const setRoute = useExam((s) => s.setRoute);
  const active = useExam((s) => s.active);
  const history = useExam((s) => s.history);
  const settings = { ...ASSUMPTION_DEFAULTS, ...useExam((s) => s.settings) };
  const [sheet, setSheet] = useState<null | "set" | "how">(null);
  const [changing, setChanging] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);

  const pickRoute = (r: ExamRoute) => {
    setRoute(r);
    setChanging(false);
  };

  return (
    <section className="card p-5 sm:p-6" data-testid="dgms-home">
      <div className="flex items-start gap-4">
        <span className="unit-tile w-14 h-14 shrink-0" aria-hidden>
          <ClipboardList size={26} />
        </span>
        <div className="min-w-0">
          <div className="t-eyebrow">Exam hall · DGMS First Class</div>
          <h1 className="t-display text-fg mt-1">DGMS paper simulator</h1>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {[`${DGMS_FORMAT.seconds / 3600} hours`, `${DGMS_FORMAT.maxMarks} marks`, `Pass ${DGMS_FORMAT.passMarks}`, `${settings.questions} questions*`].map((t) => (
          <span key={t} className="readout t-label rounded-[12px] bg-surface-2 text-fg px-3 py-1">
            {t}
          </span>
        ))}
      </div>
      <p className="t-label text-fg-2 mt-2" style={{ fontWeight: 400 }}>
        * {fmtMarks(DGMS_FORMAT.maxMarks / settings.questions)} marks each, negative marking {settings.negative ? "on" : "off"}: assumptions, not stated by DGMS.
      </p>

      {active && (
        <Link href={`/exam/paper/${active.paper}/`} className="tile-3d mt-5 w-full flex items-center gap-3 px-4 min-h-[56px] text-left" data-testid="dgms-resume">
          <Timer size={20} className="text-action-tint-text shrink-0" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="t-secondary !text-fg block" style={{ fontWeight: 700 }}>
              Resume paper ({active.paper})
            </span>
            <span className="readout t-label text-fg-2 block" style={{ fontWeight: 400 }}>
              {clock((active.deadline - now) / 1000)} left · {active.resp.filter((r) => r !== null && r !== undefined).length}/{active.questions.length} answered
            </span>
          </span>
          <ChevronRight size={20} className="text-fg-2 shrink-0" aria-hidden />
        </Link>
      )}

      <div className="mt-6">
        {!route || changing ? (
          <RadioRows
            legend="Your route (G.S.R. 910(E) cl. 11.1)"
            value={route ?? ("" as ExamRoute)}
            options={(["degree", "diploma"] as const).map((r) => ({ v: r, label: ROUTE_LABEL[r].title, sub: ROUTE_LABEL[r].sub }))}
            onPick={pickRoute}
            testid="dgms-route"
          />
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <div className="t-label text-fg-2">Your route</div>
                <div className="t-secondary !text-fg" style={{ fontWeight: 700 }}>
                  {ROUTE_LABEL[route].title}
                </div>
              </div>
              <button type="button" onClick={() => setChanging(true)} className="btn-3d btn-sm tone-ghost shrink-0" data-testid="dgms-route-change">
                Change
              </button>
            </div>
            {ROUTE_PAPERS[route].map((p) => {
              const mine = history.filter((h) => h.paper === p);
              const lastA = mine[mine.length - 1];
              return (
                <Link key={p} href={`/exam/paper/${p}/`} className="card press-card flex items-center gap-4 p-4" data-testid={`dgms-paper-${p}`}>
                  <span className="unit-tile w-11 h-11 shrink-0 t-heading" aria-hidden>
                    {p}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="t-eyebrow block">Paper ({p})</span>
                    <span className="t-card-title text-fg block mt-0.5">{PAPER_NAMES[p]}</span>
                    <span className="readout t-label text-fg-2 block mt-0.5" style={{ fontWeight: 400 }}>
                      {lastA ? `Last: ${fmtMarks(lastA.marks)}/${DGMS_FORMAT.maxMarks} · ${lastA.pass ? "pass" : "below 75"} · ${mine.length} attempt${mine.length === 1 ? "" : "s"}` : "Not attempted yet"}
                    </span>
                  </span>
                  <ChevronRight size={20} className="text-fg-2 shrink-0" aria-hidden />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {route && (
        <Link href="/exam/stats/" className="tile-3d mt-5 w-full flex items-center gap-3 px-4 min-h-[56px] text-left" data-testid="dgms-stats-link">
          <BarChart3 size={20} className="text-action-tint-text shrink-0" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="t-secondary !text-fg block" style={{ fontWeight: 700 }}>
              Analytics and weak-line practice
            </span>
            <span className="t-label text-fg-2 block" style={{ fontWeight: 400 }}>
              Accuracy by topic and syllabus line, trend against the pass line
            </span>
          </span>
          <ChevronRight size={20} className="text-fg-2 shrink-0" aria-hidden />
        </Link>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={() => setSheet("set")} className="btn-3d btn-sm tone-ghost" data-testid="dgms-open-assumptions">
          <SlidersHorizontal size={16} aria-hidden /> Exam assumptions
        </button>
        <button type="button" onClick={() => setSheet("how")} className="btn-3d btn-sm tone-ghost" data-testid="dgms-open-how">
          <Info size={16} aria-hidden /> How papers are built
        </button>
      </div>
      <AssumptionsSheet open={sheet === "set"} onOpenChange={(v) => setSheet(v ? "set" : null)} />
      <HowBuiltSheet open={sheet === "how"} onOpenChange={(v) => setSheet(v ? "how" : null)} />
    </section>
  );
}
