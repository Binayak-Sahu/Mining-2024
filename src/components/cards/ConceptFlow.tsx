"use client";

import { savedNumbers } from "@/lib/flowKeys";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { BookMarked, Check, Lightbulb, Scale } from "lucide-react";
import type { FlowScreen, FlowVisual, LawScreenMeta, TheoryStage, Vals } from "@/lib/types";
import { getSim } from "@/content";
import { useLessonSources } from "@/lib/lessonSources";
import { fadeQuick, stageSlide } from "@/lib/motion";
import { SimCanvas, SimView, defaults } from "@/components/sim/SimView";
import { C } from "@/components/sim/svg";
import { shuffleItem } from "@/lib/shuffle";
import { useWhere } from "@/lib/reports";
import { useNotes, stageOf } from "@/lib/notes";
import { ChevronLeft } from "lucide-react";
import { SituationHeader } from "./Situation";
import { CiteChip, NumbersStrip, useLawCtx } from "@/components/law/LawContext";
import { nb } from "./ui";
import { GoDeeper, TermSheet, VIVA_FRESH, VivaBody, VivaFooter, markTerms, useTermSheet, type VivaState } from "./FlowExtras";
import { CardFrame, OptionKey, PrimaryButton, VerdictBar, optionClass, type CardProps } from "./ui";

function Visual({ stage, v }: { stage: TheoryStage; v?: FlowVisual }) {
  const def = getSim((v?.sim ?? stage.sim)!); // validator: a sim-less stage has no visual without its own sim
  const values = defaults(def, v?.params ?? stage.simParams);
  const pins = (v?.focus ?? []).map((i) => stage.hotspots[i]).filter(Boolean);
  const big = v?.bigPins;
  const overlay = (
    <g>
      {pins.map((h, i) => (
        <g key={i}>
          <circle cx={h.x} cy={h.y} r={big ? 13 : 9} fill={C.tech} stroke="white" strokeWidth={2} />
          <text x={h.x} y={h.y + (big ? 6.4 : 3.5)} fontSize={big ? 18 : 9} fill="white" textAnchor="middle" fontWeight={700}>
            {i + 1}
          </text>
        </g>
      ))}
    </g>
  );
  return <SimCanvas def={def} values={values} still focus={pins.map((h) => [h.x, h.y] as [number, number])} overlay={pins.length ? overlay : undefined} />;
}

const LAW_EYEBROW = { osh: "Law · OSH Code 2020", cmr: "Law · CMR 2017", rules: "Law · OSH Rules 2026", mgmt: "Law · Management" } as const;
const lawOf = (f: FlowScreen): LawScreenMeta | undefined => ("law" in f ? f.law : undefined);

type Phase = { pick: number | null; tried: number[]; verdict: "none" | "wrong" | "right"; revealed: boolean; met: boolean; /** Multi-pin reveal (§5.17): pins found so far, and the one whose text shows. */ found?: number; show?: number };
const FRESH: Phase = { pick: null, tried: [], verdict: "none", revealed: false, met: false };

export function ConceptFlow({ stage, onMistake, onDone, onSubProgress, seed, screen: savedScreen }: CardProps<TheoryStage>) {
  const screens = stage.flow ?? [];
  // Review items name a screen by its saved number, which can differ from its position (flowKeys).
  const nums = useMemo(() => savedNumbers(stage.flow ?? []), [stage.flow]);
  const screen = savedScreen === undefined ? undefined : nums.indexOf(savedScreen);
  // Warmup review renders exactly one screen (a per-screen SRS item) and finishes after it.
  const single = screen !== undefined && screen >= 0 && screen < screens.length;
  const viva = single ? undefined : stage.viva;
  const lastScreen = screens.length + (viva ? 1 : 0); // summary, then "Explain it back" when the stage has one
  const total = single ? 1 : lastScreen + 1;
  const [i, setI] = useState(single ? (screen as number) : 0);
  const [ph, setPh] = useState<Phase>(FRESH);
  const missed = useRef<Set<number>>(new Set());
  const [nudgeVals, setNudgeVals] = useState<Vals | null>(null);
  const revealBox = useRef<HTMLDivElement>(null);
  // Back navigation: screens before `furthest` are already done and reopen in a review state (their final
  // answer shown, no re-scoring, no hearts). `done` keeps each finished screen's end state.
  const [furthest, setFurthest] = useState(single ? (screen as number) : 0);
  const done = useRef<Map<number, Phase>>(new Map());
  const review = !single && i < furthest;
  const [vivaState, setVivaState] = useState<VivaState>(VIVA_FRESH);
  // A trip from "Explain it back" to a missed screen: Continue then returns to the key points.
  const [fromViva, setFromViva] = useState(false);
  const { entry: termEntry, open: openTerm, close: closeTerm } = useTermSheet();
  const touch0 = useRef<{ x: number; y: number; ok: boolean } | null>(null);

  useEffect(() => {
    useWhere.setState({ screenIndex: i });
  }, [i]);

  useEffect(() => {
    if (!single) onSubProgress?.(i / total);
  }, [i, total, onSubProgress, single]);

  const go = (to: number) => {
    const target = Math.max(0, Math.min(to, lastScreen));
    setNudgeVals(null);
    setPh(done.current.get(target) ?? FRESH);
    setI(target);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const next = () => {
    if (single) return onDone();
    if (fromViva) {
      setFromViva(false);
      return go(lastScreen);
    }
    if (!review) done.current.set(i, { ...ph, verdict: ph.verdict === "none" ? "right" : ph.verdict, revealed: true, met: true });
    setFurthest((f) => Math.max(f, i + 1));
    go(i + 1);
  };
  const back = () => {
    if (single || i === 0) return;
    if (!review && i >= furthest) setFurthest(i);
    go(i - 1);
  };
  // Swipe right (outside sliders, grips and the diagram) goes back one screen.
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0];
      const el = e.target as Element;
      touch0.current = { x: t.clientX, y: t.clientY, ok: !el.closest(".slider, [data-grip], svg, input, textarea, button[role=radio]") };
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const s0 = touch0.current;
      touch0.current = null;
      const t = e.changedTouches[0];
      if (!s0 || !s0.ok || !t) return;
      const dx = t.clientX - s0.x;
      const dy = Math.abs(t.clientY - s0.y);
      if (dx > 70 && dy < 45) back();
    },
  };

  // Notes: every explain / misconception / revealed screen seen in this lesson run.
  const addNote = useNotes((n) => n.add);
  const stageIndex = stageOf(seed);

  const raw: FlowScreen | null = i < screens.length ? screens[i] : null;
  // Law mode (Phase 17): a LawProvider above supplies the book and the Read-the-law sheet.
  const lawCtx = useLawCtx();
  // Balanced deterministic option order (answer and reasons follow their option); key `${lesson}#${stage}@${screen}`.
  // Law screens arrive already in their display order (`lawArrange`), so they are not shuffled again.
  const s: FlowScreen | null = useMemo(() => {
    if (!raw || (raw.kind !== "predict" && raw.kind !== "check" && raw.kind !== "situation") || lawOf(raw)) return raw;
    const sh = shuffleItem(`${seed ?? stage.title}@${nums[i]}`, raw.options, raw.answer, raw.why);
    return { ...raw, options: sh.options, why: sh.why as string[], answer: sh.answer };
  }, [raw, stage.title, seed, i, nums]);

  // The top bar's ⋯ menu shows the sources behind the screen on show (§5.6); cleared when the flow unmounts.
  const srcKey = s ? s.src.join("|") : "";
  useEffect(() => {
    useLessonSources.getState().set(srcKey ? srcKey.split("|") : [], seed?.split("#")[0] ?? null);
  }, [srcKey, seed]);
  useEffect(() => () => useLessonSources.getState().set([], null), []);
  const reduce = useReducedMotion();

  const nudgeDef = s?.kind === "nudge" ? getSim(s.sim) : null;
  const nudgeStart = useMemo(() => (s?.kind === "nudge" && nudgeDef ? defaults(nudgeDef, s.start) : null), [s, nudgeDef]);

  useEffect(() => {
    if (!s || single) return;
    const key = `${stageIndex}@${i}`;
    if (s.kind === "explain") addNote({ key, stageIndex, kind: "explain", text: s.text });
    if (s.kind === "misconception") addNote({ key, stageIndex, kind: "misconception", title: `Not: “${s.claim}”`, text: s.truth });
    if (s.kind === "reveal" && ph.revealed && !s.more) addNote({ key, stageIndex, kind: "reveal", title: s.hotspot.title, text: s.hotspot.body });
    if (s.kind === "reveal" && s.more) {
      const h = [s.hotspot, ...s.more][ph.show ?? -1];
      if (h) addNote({ key: `${key}.${ph.show}`, stageIndex, kind: "reveal", title: h.title, text: h.body });
    }
  }, [s, i, ph.revealed, ph.show, single, stageIndex, addNote]);

  const check = () => {
    if (review) return;
    if (!s || (s.kind !== "predict" && s.kind !== "check" && s.kind !== "situation") || ph.pick === null) return;
    if (ph.pick === s.answer) {
      setPh((p) => ({ ...p, verdict: "right" }));
    } else {
      if (!missed.current.has(i)) {
        missed.current.add(i);
        onMistake(s.concept, { heart: false, screen: nums[i] });
      }
      setPh((p) => ({ ...p, verdict: "wrong", tried: [...p.tried, p.pick as number] }));
    }
  };

  const firstLaw = screens.map(lawOf).find(Boolean);

  let body: React.ReactNode = null;
  let footer: React.ReactNode = null;
  let label = "";
  const goOn = single ? "Done" : fromViva ? "Back to the key points" : "Continue";
  // Tap-a-word (§5.17): the first match of each listed term on this screen, across all its marked text.
  const used = new Set<string>();
  const mark = (t: string) => markTerms(t, s?.terms, used, openTerm);
  const fileLabel = (
    <>
      <BookMarked size={18} /> File to Codex
    </>
  );

  if (!s && viva && i > screens.length) {
    label = "Explain it back";
    body = (
      <VivaBody
        viva={viva}
        state={vivaState}
        onState={setVivaState}
        onScreen={(k) => {
          setFromViva(true);
          go(k);
        }}
      />
    );
    footer = <VivaFooter state={vivaState} onState={setVivaState} onDone={onDone} doneLabel={fileLabel} />;
  } else if (!s) {
    label = "Summary";
    body = (
      <div className="space-y-4">
        <p className="flow-body text-fg">What you now know:</p>
        <ul className="space-y-4">
          {(stage.flowSummary ?? stage.codex.bullets.slice(0, 3)).map((b, k) => (
            <motion.li key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...fadeQuick, delay: 0.06 * k }} className="flex gap-3 flow-body text-fg">
              <span className="mt-[11px] w-2 h-2 shrink-0 rounded-full bg-success" />
              <span>{b}</span>
            </motion.li>
          ))}
        </ul>
        {lawCtx && firstLaw && (
          <button type="button" onClick={() => lawCtx.open(firstLaw.cite, firstLaw.secs)} className="tile-3d w-full flex items-center gap-3 px-4 min-h-[56px] text-left">
            <Scale size={20} className="text-action-tint-text shrink-0" aria-hidden />
            <span className="flex-1 t-label text-fg">Read the law: {firstLaw.cite}</span>
          </button>
        )}
      </div>
    );
    footer = lawCtx ? (
      <PrimaryButton onClick={onDone}>
        <Check size={18} /> Finish stop
      </PrimaryButton>
    ) : viva ? (
      <PrimaryButton onClick={next}>Continue</PrimaryButton>
    ) : (
      <PrimaryButton onClick={onDone}>{fileLabel}</PrimaryButton>
    );
  } else if (s.kind === "predict" || s.kind === "check" || s.kind === "situation") {
    label = s.kind === "predict" ? "Predict first" : s.kind === "situation" ? "On the job" : "Check yourself";
    const done = ph.verdict === "right";
    body = (
      <div className="space-y-8">
        {s.kind === "predict" && s.visual && <Visual stage={stage} v={s.visual} />}
        {s.kind === "situation" ? (
          <SituationHeader role={s.role} roleText={s.law?.role} scene={mark(s.scene)} claim={s.claim} claimBy={s.claimBy} visual={s.visual ? <Visual stage={stage} v={s.visual} /> : undefined} />
        ) : (
          <div className="space-y-2">
            {s.kind === "check" && s.law?.role && <p className="t-label text-fg-2">{s.law.role}</p>}
            <p className="flow-q text-fg">{mark(s.q)}</p>
          </div>
        )}
        <div className="grid gap-3" role="radiogroup">
          {s.options.map((o, k) => {
            const tried = ph.tried.includes(k);
            const sel = !done && ph.pick === k && ph.verdict !== "wrong";
            // While the "Not quite" sheet is up, the pick shows as wrong (§5.2); after Try again it is struck through.
            const wrongNow = ph.verdict === "wrong" && ph.pick === k;
            const state = done ? (k === s.answer ? "right" : "dim") : wrongNow ? "wrong" : tried ? "dim" : sel ? "selected" : "idle";
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={ph.pick === k}
                disabled={done || tried}
                onClick={() => setPh((p) => ({ ...p, pick: k, verdict: "none" }))}
                className={optionClass(state)}
              >
                <OptionKey i={k} state={state} />
                <span className={tried && !done && !wrongNow ? "line-through decoration-[var(--text-3)]" : ""}>{nb(o)}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
    if (ph.verdict === "right")
      footer = (
        <VerdictBar ok title={s.kind === "predict" && ph.tried.length === 0 ? "Good prediction" : s.kind === "situation" && ph.tried.length === 0 ? "Right call" : "That's it"} why={s.why[s.answer]}>
          <PrimaryButton tone="safe" onClick={next}>{goOn}</PrimaryButton>
        </VerdictBar>
      );
    else if (ph.verdict === "wrong" && ph.pick !== null)
      footer = (
        <VerdictBar ok={false} strip title="Not quite" why={s.kind === "check" && s.hint && ph.tried.length > 1 ? <span className="font-semibold text-fg"><Lightbulb size={16} className="inline -mt-0.5 mr-1" />{s.hint}</span> : s.why[ph.pick]}>
        </VerdictBar>
      );
    else footer = <PrimaryButton tone="tech" onClick={check} disabled={ph.pick === null}>Check</PrimaryButton>;
  } else if (s.kind === "explain") {
    label = "How it works";
    body = (
      <div className="space-y-8">
        {s.visual && <Visual stage={stage} v={s.visual} />}
        <div className="space-y-2">
          {s.law?.heading && <h2 className="t-heading text-fg">{s.law.heading}</h2>}
          <p className="flow-body text-fg">{mark(s.text)}</p>
        </div>
        {s.law?.nums && <NumbersStrip nums={s.law.nums} />}
        {s.law?.example && (
          <div className="rounded-[18px] bg-surface-2 p-5">
            <div className="t-label !font-bold text-fg-2 mb-1">Example</div>
            <p className="flow-body text-fg">{nb(s.law.example)}</p>
          </div>
        )}
        {s.deeper && s.deeper.length > 0 && <GoDeeper items={s.deeper} />}
      </div>
    );
    footer = <PrimaryButton onClick={next}>{goOn}</PrimaryButton>;
  } else if (s.kind === "reveal" && s.more) {
    label = "Look closer";
    // §5.17: several pins on one picture, met one at a time. The next pin pulses; found pins stay tappable to re-read.
    const def = getSim((s.visual?.sim ?? stage.sim)!);
    const values = defaults(def, s.visual?.params ?? stage.simParams);
    const pins = [s.hotspot, ...s.more];
    const found = ph.found ?? 0;
    const shown = ph.show !== undefined ? pins[ph.show] : null;
    const tap = (k: number) => {
      setPh((p) => ({ ...p, show: k, found: Math.max(p.found ?? 0, k + 1), revealed: Math.max(p.found ?? 0, k + 1) >= pins.length }));
      window.setTimeout(() => revealBox.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }), 250);
    };
    // Pins can sit closer than 44 px, so a tap goes to the nearest one (within 30 units) instead of to overlapping circles.
    const tapNearest = (e: React.MouseEvent<SVGRectElement>) => {
      const m = e.currentTarget.getScreenCTM();
      if (!m) return;
      const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      let best = -1;
      let min = 30;
      pins.slice(0, found + 1).forEach((h, k) => {
        const d = Math.hypot(h.x - at.x, h.y - at.y);
        if (d < min) [best, min] = [k, d];
      });
      if (best >= 0) tap(best);
    };
    const overlay = (
      <g>
        {pins.slice(0, found + 1).map((h, k) => (
          <g
            key={h.title}
            role="button"
            aria-label={k < found ? `Show again: ${h.title}` : `Reveal: ${h.title}`}
            tabIndex={0}
            data-pin={k}
            onClick={() => tap(k)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              tap(k);
            }}
            className="flow-pin"
          >
            <circle cx={h.x} cy={h.y} r={16} fill="none" stroke="#141414" strokeWidth={7} className="flow-pin-focus" />
            <circle cx={h.x} cy={h.y} r={16} fill="none" stroke="white" strokeWidth={3} className="flow-pin-focus" />
            {k === found && <circle cx={h.x} cy={h.y} r={6} fill="none" stroke={C.tech} strokeWidth={2} className="hotspot-ring" />}
            {k === found && <circle cx={h.x} cy={h.y} r={14} fill="none" stroke="white" strokeWidth={2} />}
            <circle cx={h.x} cy={h.y} r={k === ph.show ? 11 : 9} fill={k < found ? C.safe : C.tech} stroke="white" strokeWidth={2} />
            {k < found && <path d={`M${h.x - 4} ${h.y} l3 3 l5 -6`} fill="none" stroke="#141414" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        ))}
        <rect x={0} y={0} width={400} height={def.v3?.viewH ?? 300} fill="transparent" className="cursor-pointer" onClick={tapNearest} />
      </g>
    );
    body = (
      <div className="space-y-6">
        <p className="flow-body text-fg">{mark(s.prompt)}</p>
        <SimCanvas def={def} values={values} still interactive overlay={overlay} />
        <div ref={revealBox} aria-live="polite" className="min-h-[90px] scroll-mb-40">
          {shown && (
            <motion.div key={shown.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={fadeQuick}>
              <div className="t-heading text-fg">{shown.title}</div>
              <p className="flow-body text-fg mt-2">{mark(shown.body)}</p>
            </motion.div>
          )}
        </div>
      </div>
    );
    footer = ph.revealed ? <PrimaryButton onClick={next}>{goOn}</PrimaryButton> : <PrimaryButton disabled>{`Tap the ringed pin: ${found} of ${pins.length} found`}</PrimaryButton>;
  } else if (s.kind === "reveal") {
    label = "Look closer";
    const def = getSim((s.visual?.sim ?? stage.sim)!); // validator: a sim-less stage has no reveal screen
    const values = defaults(def, s.visual?.params ?? stage.simParams);
    const h = s.hotspot;
    const overlay = (
      <g
        role="button"
        aria-label={`Reveal: ${h.title}`}
        tabIndex={0}
        onClick={() => {
          setPh((p) => ({ ...p, revealed: true }));
          window.setTimeout(() => revealBox.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 250);
        }}
        style={{ cursor: "pointer" }}
      >
        <circle cx={h.x} cy={h.y} r={30} fill="transparent" />
        {!ph.revealed && <circle cx={h.x} cy={h.y} r={6} fill="none" stroke={C.tech} strokeWidth={2} className="hotspot-ring" />}
        <circle cx={h.x} cy={h.y} r={9} fill={ph.revealed ? C.safe : C.tech} stroke="white" strokeWidth={2} />
      </g>
    );
    body = (
      <div className="space-y-8">
        <p className="flow-body text-fg">{s.prompt}</p>
        <SimCanvas def={def} values={values} still overlay={overlay} focus={ph.revealed ? [[h.x, h.y]] : undefined} />
        <AnimatePresence>
          {ph.revealed && (
            <motion.div ref={revealBox} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={fadeQuick} className="scroll-mb-40">
              <div className="t-heading text-fg">{h.title}</div>
              <p className="flow-body text-fg mt-2">{h.body}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
    footer = ph.revealed ? <PrimaryButton onClick={next}>{goOn}</PrimaryButton> : <PrimaryButton disabled>Find the pin to continue</PrimaryButton>;
  } else if (s.kind === "misconception") {
    label = "Common trap";
    body = (
      <div className="space-y-8">
        <div className="rounded-[20px] bg-danger-tint p-5">
          <div className="t-label !font-bold text-danger-tint-text mb-1">Many people think</div>
          <p className="flow-body text-fg">“{s.claim}”</p>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...fadeQuick, delay: 0.25 }} className="rounded-[20px] bg-success-tint p-5">
          <div className="t-label !font-bold text-success-tint-text mb-1">What actually happens</div>
          <p className="flow-body text-fg">{mark(s.truth)}</p>
        </motion.div>
        {s.visual && <Visual stage={stage} v={s.visual} />}
      </div>
    );
    footer = <PrimaryButton onClick={next}>{goOn}</PrimaryButton>;
  } else if (s.kind === "nudge" && nudgeDef && nudgeStart) {
    label = "Try it";
    const vals = nudgeVals ?? nudgeStart;
    body = (
      <div className="space-y-8">
        <SimView
          def={nudgeDef}
          values={vals}
          onChange={(raw) => {
            const v = s.couple ? s.couple(raw) : raw;
            setNudgeVals(v);
            if (s.goal(v, nudgeDef.compute(v))) setPh((p) => ({ ...p, met: true }));
          }}
          objective={{ text: s.ask, met: ph.met }}
        />
      </div>
    );
    footer = ph.met ? (
      <VerdictBar ok title="You found it" why={s.after}>
        <PrimaryButton tone="safe" onClick={next}>{goOn}</PrimaryButton>
      </VerdictBar>
    ) : (
      <PrimaryButton disabled>Reach the target to continue</PrimaryButton>
    );
  }

  return (
    <>
    <CardFrame kind="theory" title={stage.title} eyebrow={lawCtx ? { label: LAW_EYEBROW[lawCtx.book], Icon: Scale } : undefined} compact={i > 0 && !single} footer={footer} footerKey={`${i}-${ph.verdict}-${ph.revealed}-${ph.met}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={i}
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={reduce ? fadeQuick : stageSlide}
          className="flow-screen space-y-8"
          {...swipe}
        >
          <div className="flex items-center justify-between gap-3 -mt-4">
            <span className="flex items-center gap-1 t-label text-fg-2">
              {!single && i > 0 && (
                <button type="button" onClick={back} aria-label="Previous screen" className="-ml-3 w-11 h-11 shrink-0 -my-2 rounded-full flex items-center justify-center text-fg-2">
                  <ChevronLeft size={22} />
                </button>
              )}
              {review && <span className="rounded-full bg-surface-2 px-2.5 py-0.5 t-label !font-bold text-fg mr-1">Review</span>}
              {single ? "Review" : label}
              {!single && (
                <>
                  {" "}
                  · <span className="readout">{i + 1}/{total}</span>
                </>
              )}
            </span>
            {s && lawOf(s) && <CiteChip meta={lawOf(s) as LawScreenMeta} />}
          </div>
          {body}
        </motion.div>
      </AnimatePresence>
    </CardFrame>
    <TermSheet entry={termEntry} onClose={closeTerm} />
    </>
  );
}
