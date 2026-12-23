"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Check, X, Timer, Layers } from "lucide-react";
import type { SwipeStage } from "@/lib/types";
import { CardFrame, Feedback, PrimaryButton, type CardProps } from "./ui";

/** Marks a card that tests a "Go deeper" sheet. */
function DeeperTag({ className = "" }: { className?: string }) {
  return (
    <span className={`t-eyebrow inline-flex items-center gap-1.5 ${className}`} data-testid="deeper-tag">
      <Layers size={16} aria-hidden /> Deeper
    </span>
  );
}

function SwipeItem({ text, deeper, exitDir, onDragEnd }: { text: string; deeper?: boolean; exitDir: number; onDragEnd: (e: unknown, info: PanInfo) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const yes = useTransform(x, [20, 110], [0, 1]);
  const no = useTransform(x, [-110, -20], [1, 0]);
  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={onDragEnd}
      initial={{ scale: 0.9, opacity: 0, y: 12 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ x: exitDir * 360, opacity: 0, rotate: exitDir * 18, transition: { duration: 0.28 } }}
      style={{ x, rotate, touchAction: "pan-y" }}
      className={`absolute inset-0 card p-6 flex items-center text-left cursor-grab active:cursor-grabbing ${deeper ? "!pb-12" : ""}`}
    >
      <motion.span style={{ opacity: yes }} className="absolute left-5 top-5 rotate-[-12deg] rounded-xl border-[3px] border-success px-3 py-1 text-success-tint-text font-black tracking-[0.12em] text-lg">
        TRUE
      </motion.span>
      <motion.span style={{ opacity: no }} className="absolute right-5 top-5 rotate-[12deg] rounded-xl border-[3px] border-danger px-3 py-1 text-danger-tint-text font-black tracking-[0.12em] text-lg">
        FALSE
      </motion.span>
      <p className="relative t-body-lg !font-bold text-fg">{text}</p>
      {deeper && <DeeperTag className="absolute left-6 bottom-4" />}
    </motion.div>
  );
}

interface Verdict {
  index: number;
  said: boolean | null;
  ok: boolean;
}

export function RapidStatutorySwipeCard({ stage, onMistake, onDone }: CardProps<SwipeStage>) {
  /** Calm drill (no `seconds`): no clock, no hearts; missed cards join the end of the queue until answered right. */
  const calm = stage.seconds === undefined;
  const total = stage.cards.length;
  const [started, setStarted] = useState(false);
  const [queue, setQueue] = useState(() => stage.cards.map((_, k) => k));
  const [i, setI] = useState(0);
  const [verdicts, setVerdicts] = useState<Verdict[]>([]);
  const [left, setLeft] = useState(stage.seconds ?? 0);
  const [flash, setFlash] = useState<null | { ok: boolean; why: string }>(null);
  const [exitDir, setExitDir] = useState(0);
  const finished = i >= queue.length;
  const timeUp = !calm && left <= 0;
  const onMistakeRef = useRef(onMistake);
  onMistakeRef.current = onMistake;

  useEffect(() => {
    if (calm || !started || finished || timeUp) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [calm, started, finished, timeUp]);

  // When time runs out, the remaining cards are recorded as unanswered (one heart for the lapse).
  useEffect(() => {
    if (!started || !timeUp || finished) return;
    const rest: Verdict[] = [];
    for (let k = i; k < stage.cards.length; k++) rest.push({ index: k, said: null, ok: false });
    setVerdicts((v) => [...v, ...rest]);
    setI(stage.cards.length);
    onMistakeRef.current(`${stage.concept} (time lapsed)`);
  }, [timeUp, started, finished, i, stage.cards.length, stage.concept]);

  const answer = (said: boolean) => {
    if (finished || timeUp) return;
    const index = queue[i];
    const card = stage.cards[index];
    const ok = said === card.truth;
    const firstTry = i < total;
    // The results and the review record keep the first try only.
    if (firstTry) {
      if (!ok) onMistake(`${stage.concept}: ${card.text}`, calm ? { heart: false } : undefined);
      setVerdicts((v) => [...v, { index, said, ok }]);
    }
    if (calm && !ok) setQueue((q) => [...q, index]);
    setFlash({ ok, why: card.why });
    setExitDir(said ? 1 : -1);
    setI((n) => n + 1);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 90) answer(true);
    else if (info.offset.x < -90) answer(false);
  };

  if (!started) {
    return (
      <CardFrame kind="swipe" title={stage.title} footer={<PrimaryButton tone="tech" onClick={() => setStarted(true)}>Start drill · {total} cards{calm ? "" : ` · ${stage.seconds}s`}</PrimaryButton>}>
        {calm ? (
          <>
            <p className="flow-body text-fg">
              Swipe <b className="text-success-tint-text">right = TRUE</b>, swipe <b className="text-danger-tint-text">left = FALSE</b>.
            </p>
            <p className="flow-body text-fg">No clock, and no hearts lost. A card you miss comes back at the end until you get it right.</p>
          </>
        ) : (
          <p className="flow-body text-fg">
            Rapid statutory recall. Swipe <b className="text-success-tint-text">right = TRUE / compliant</b>, swipe <b className="text-danger-tint-text">left = FALSE / violation</b>. Each wrong call costs a safety heart.
          </p>
        )}
        {stage.cards.some((c) => c.deeper) && (
          <p className="flow-body text-fg">
            Cards marked <DeeperTag className="align-middle" /> ask about the “Go deeper” sheets in this lesson.
          </p>
        )}
        <p className="t-secondary">
          Values reflect commonly examined provisions of the OSH Code 2020, the OSH (Central) Rules 2026, CMR 2017, MMR 1961 and allied rules. Always verify against the current gazette text and DGMS circulars.
        </p>
      </CardFrame>
    );
  }

  const correct = verdicts.filter((v) => v.ok).length;

  return (
    <CardFrame kind="swipe" title={stage.title} footer={finished && <PrimaryButton onClick={onDone}>Continue</PrimaryButton>}>
      <div className="flex items-center justify-between t-label">
        <span className="readout text-fg-2">
          {calm && finished ? "All cards done" : i >= total && !finished ? `Missed cards · ${queue.length - i} left` : `${Math.min(i + 1, total)}/${total}`}
        </span>
        {!calm && (
          <span className={`readout font-bold flex items-center gap-1 ${left <= 5 ? "text-danger-tint-text" : "text-fg"}`}>
            <Timer size={16} aria-hidden /> {left}s
          </span>
        )}
      </div>

      {!finished ? (
        <>
          <div className="relative h-56">
            <AnimatePresence custom={exitDir}>
              <SwipeItem key={i} text={stage.cards[queue[i]].text} deeper={stage.cards[queue[i]].deeper} exitDir={exitDir} onDragEnd={onDragEnd} />
            </AnimatePresence>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => answer(false)} className="btn-3d tone-ghost">
              <X size={20} className="text-danger-tint-text" aria-hidden /> FALSE
            </button>
            <button type="button" onClick={() => answer(true)} className="btn-3d tone-ghost">
              <Check size={20} className="text-success-tint-text" aria-hidden /> TRUE
            </button>
          </div>
          {flash && (
            <Feedback key={i} show ok={flash.ok} title={flash.ok ? "Correct call" : !calm ? "Wrong call" : queue.length - i === 1 ? "Wrong. Try it again" : "Wrong. It comes back"}>
              {flash.why}
            </Feedback>
          )}
        </>
      ) : (
        <div className="space-y-2">
          <div className="t-title readout text-fg">
            {correct}/{total} <span className="t-label text-fg-2">{calm ? "right first time" : "correct"}</span>
          </div>
          {verdicts.map((v) => {
            const c = stage.cards[v.index];
            return (
              <div key={v.index} className={`rounded-[12px] px-4 py-3 text-[16px] leading-[24px] ${v.ok ? "bg-success-tint" : "bg-danger-tint"}`}>
                {c.deeper && <DeeperTag className="!text-fg-2" />}
                <div className="font-semibold text-fg">
                  {c.truth ? "TRUE" : "FALSE"}: {c.text}
                </div>
                <div className="text-fg-2 text-[14px] mt-0.5">{v.said === null ? "Unanswered. " : ""}{c.why}{calm && !v.ok && " You got it right on a later try."}</div>
              </div>
            );
          })}
        </div>
      )}
    </CardFrame>
  );
}
