"use client";

/**
 * The four trial pieces of u6-l8 (DESIGN.md §5.17, "trial, one lesson only"): tap a word, Go deeper, Explain it back,
 * See it on shift. All are driven by optional content fields; a lesson without them never renders anything from here.
 */
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, HardHat, Layers } from "lucide-react";
import type { Deeper, ShiftTask, Viva } from "@/lib/types";
import { findTerm, glossaryEntry, type GlossaryEntry } from "@/content/glossary";
import { REFS } from "@/content/references";
import { Sheet } from "@/components/shell/LessonSheets";
import { PrimaryButton, nb } from "./ui";

/** Text with the first match of each listed term made tappable. `used` is shared by all the text of one screen. */
export function markTerms(text: string, terms: string[] | undefined, used: Set<string>, onOpen: (g: GlossaryEntry, from: HTMLElement) => void): ReactNode {
  const t = nb(text);
  if (!terms?.length) return t;
  const hits: { at: number; len: number; g: GlossaryEntry }[] = [];
  for (const id of terms) {
    const g = glossaryEntry(id);
    const m = g && !used.has(id) ? findTerm(t, g) : null;
    if (!g || !m || hits.some((h) => m.at < h.at + h.len && h.at < m.at + m.len)) continue;
    used.add(id);
    hits.push({ ...m, g });
  }
  if (!hits.length) return t;
  hits.sort((a, b) => a.at - b.at);
  const out: ReactNode[] = [];
  let from = 0;
  for (const h of hits) {
    const word = t.slice(h.at, h.at + h.len);
    out.push(
      <Fragment key={h.at}>
        {t.slice(from, h.at)}
        <button type="button" className="law-term flow-term ds-focus" aria-haspopup="dialog" aria-label={`${word}: show meaning`} data-term={h.g.id} onClick={(e) => onOpen(h.g, e.currentTarget)}>
          {word}
        </button>
      </Fragment>,
    );
    from = h.at + h.len;
  }
  out.push(t.slice(from));
  return out;
}

const SourceLine = ({ src }: { src: string[] }) => (
  <p className="t-label text-fg-2 mt-3">Source: {src.map((id) => REFS[id]?.title ?? id).join("; ")}</p>
);

/** The small sheet a tapped word opens. */
export function TermSheet({ entry, onClose }: { entry: GlossaryEntry | null; onClose: () => void }) {
  return (
    <Sheet open={!!entry} onOpenChange={(v) => !v && onClose()} title={entry?.term ?? ""}>
      {entry && (
        <div data-testid="term-sheet">
          <p className="flow-body text-fg">{nb(entry.plain)}</p>
          <SourceLine src={entry.src} />
        </div>
      )}
    </Sheet>
  );
}

/** Quiet "Go deeper" pill and its sheet. */
export function GoDeeper({ items }: { items: Deeper[] }) {
  return (
    <Sheet
      title="Go deeper"
      trigger={
        <button type="button" className="btn-3d btn-sm tone-ghost px-5" data-testid="go-deeper">
          <Layers size={18} aria-hidden /> Go deeper
        </button>
      }
    >
      <div className="space-y-6" data-testid="deeper-sheet">
        {items.map((d) => (
          <section key={d.title}>
            <h3 className="t-card-title text-fg">{d.title}</h3>
            <p className="flow-body text-fg mt-2">{nb(d.text)}</p>
            <SourceLine src={d.src} />
          </section>
        ))}
      </div>
    </Sheet>
  );
}

/** Where the learner is in "Explain it back". Held by ConceptFlow, so a trip to a missed screen keeps the ticks. Never saved. */
export interface VivaState {
  shown: boolean;
  said: number[];
}
export const VIVA_FRESH: VivaState = { shown: false, said: [] };

export function VivaBody({ viva, state, onState, onScreen }: { viva: Viva; state: VivaState; onState: (s: VivaState) => void; onScreen: (screen: number) => void }) {
  // "Show the key points" unmounts itself: move focus to the instruction, so keyboard and screen-reader users follow.
  const tickLine = useRef<HTMLParagraphElement>(null);
  const wasShown = useRef(state.shown);
  useEffect(() => {
    if (state.shown && !wasShown.current) tickLine.current?.focus({ preventScroll: true });
    wasShown.current = state.shown;
  }, [state.shown]);
  return (
    <div className="space-y-6" data-testid="viva">
      <p className="flow-q text-fg">{nb(viva.q)}</p>
      {!state.shown ? (
        <p className="flow-body text-fg">Say it out loud first, in your own words. Nothing is recorded or scored.</p>
      ) : (
        <>
          <p ref={tickLine} tabIndex={-1} className="flow-body text-fg outline-none">Tick the points you said. For one you missed, tap the arrow to see its screen again.</p>
          <ul className="space-y-3">
            {viva.points.map((p, k) => {
              const on = state.said.includes(k);
              return (
                <li key={k} className="flex items-center gap-2">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => onState({ ...state, said: on ? state.said.filter((x) => x !== k) : [...state.said, k] })}
                    className="tile-3d min-w-0 flex-1 flex items-center gap-3 px-4 py-3 min-h-[56px] text-left"
                  >
                    <span className={`w-6 h-6 shrink-0 rounded-[8px] border-2 flex items-center justify-center ${on ? "bg-success border-success text-[var(--success-on)]" : "border-line-strong"}`} aria-hidden>
                      {on && <Check size={16} strokeWidth={3} />}
                    </span>
                    <span className="t-secondary !text-fg">{nb(p.text)}</span>
                  </button>
                  {/* keeps its space when ticked, so nothing moves */}
                  <button type="button" onClick={() => onScreen(p.screen)} className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-fg-2 ${on ? "invisible" : ""}`} aria-label={`See the screen again: ${p.text}`}>
                    <ArrowRight size={20} aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export function VivaFooter({ state, onState, onDone, doneLabel }: { state: VivaState; onState: (s: VivaState) => void; onDone: () => void; doneLabel: ReactNode }) {
  if (state.shown) return <PrimaryButton onClick={onDone}>{doneLabel}</PrimaryButton>;
  return (
    <div className="flex gap-3">
      <button type="button" className="btn-3d tone-ghost !px-6" onClick={onDone}>
        Skip
      </button>
      <PrimaryButton className="flex-1 min-w-0 !px-4" onClick={() => onState({ ...state, shown: true })}>
        Show the key points <ArrowRight size={18} aria-hidden />
      </PrimaryButton>
    </div>
  );
}

/** "See it on shift": one thing to notice on the next underground visit, on the lesson's final screen. */
export function ShiftPanel({ task }: { task: ShiftTask }) {
  return (
    <section className="mt-8 w-full text-left rounded-[20px] bg-surface-2 p-5" aria-labelledby="shift-h" data-testid="shift-task">
      <h2 id="shift-h" className="t-eyebrow flex items-center gap-1.5">
        <HardHat size={16} aria-hidden /> See it on shift
      </h2>
      <p className="flow-body text-fg mt-3">{nb(task.look)}</p>
      <p className="t-secondary mt-2">{nb(task.why)}</p>
      <p className="t-label !font-bold text-fg mt-3">Safety: {nb(task.safety)}</p>
    </section>
  );
}

export function useTermSheet() {
  const [entry, setEntry] = useState<GlossaryEntry | null>(null);
  const from = useRef<HTMLElement | null>(null);
  return {
    entry,
    open: (g: GlossaryEntry, el: HTMLElement) => {
      from.current = el;
      setEntry(g);
    },
    // The sheet has no Radix trigger, so hand focus back to the tapped word ourselves, after the sheet has let go of it.
    close: () => {
      setEntry(null);
      window.setTimeout(() => from.current?.focus({ preventScroll: true }), 50);
    },
  };
}
