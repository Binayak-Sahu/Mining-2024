"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { OrderStage } from "@/lib/types";
import { order } from "@/lib/shuffle";
import { tactilePress } from "@/lib/motion";
import { CardFrame, Feedback, PrimaryButton, optionClass, type CardProps, type OptionState } from "./ui";

/** The shuffled order in which the steps are listed (step indexes); never the right order. */
function listed(n: number, seed: string): number[] {
  const p = order(n, seed);
  return p.every((x, i) => x === i) ? [...p].reverse() : p;
}

const BADGE: Record<OptionState, string> = {
  idle: "text-fg-2 border-line-strong",
  dim: "text-fg-2 border-line-strong",
  selected: "bg-action text-[var(--action-on)] border-action",
  right: "bg-success text-[var(--success-on)] border-success",
  wrong: "bg-danger text-[var(--danger-on)] border-danger",
};

/**
 * "Put it in order" (DESIGN §5.17b): tap the steps in turn and each tile takes the next number; tap it again to take
 * the number back. No dragging, no clock, no hearts. A wrong order marks the first step placed too early and says why
 * it has to wait; the correct start is kept.
 */
export function OrderCard({ stage, onMistake, onDone, seed }: CardProps<OrderStage>) {
  const n = stage.steps.length;
  const list = useMemo(() => listed(n, seed ?? `order:${stage.title}`), [n, seed, stage.title]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [status, setStatus] = useState<"idle" | "wrong" | "right">("idle");
  const [tries, setTries] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const good = placed.findIndex((s, i) => s !== i);

  const tap = (s: number) => {
    if (status !== "idle") return;
    setPlaced((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));
  };
  const check = () => {
    if (good < 0) return setStatus("right");
    setStatus("wrong");
    setTries((t) => t + 1);
    if (tries === 0) onMistake(stage.concept, { heart: false });
  };
  const fix = () => {
    setPlaced((p) => p.slice(0, good));
    setStatus("idle");
  };
  const reveal = () => {
    setRevealed(true);
    setPlaced(stage.steps.map((_, i) => i));
    setStatus("right");
  };

  const stateOf = (s: number): OptionState => {
    const at = placed.indexOf(s);
    if (status === "right") return "right";
    if (status === "wrong") return at < good ? "right" : at === good ? "wrong" : "dim";
    return at >= 0 ? "selected" : "idle";
  };

  return (
    <CardFrame
      kind="order"
      title={stage.title}
      footer={
        status === "right" ? (
          <PrimaryButton tone="safe" onClick={onDone}>
            Continue
          </PrimaryButton>
        ) : status === "wrong" ? (
          <div className="flex gap-3">
            <PrimaryButton onClick={fix}>Fix it</PrimaryButton>
            {tries > 1 && (
              <button type="button" onClick={reveal} className="btn-3d btn-sm tone-ghost shrink-0 self-center">
                Show me
              </button>
            )}
          </div>
        ) : (
          <PrimaryButton tone="tech" onClick={check} disabled={placed.length < n}>
            {placed.length < n ? `Tap step ${placed.length + 1} of ${n}` : "Check the order"}
          </PrimaryButton>
        )
      }
    >
      <p className="flow-body text-fg">{stage.brief}</p>
      <ol className="grid gap-2">
        {(status === "right" ? stage.steps.map((_, i) => i) : list).map((s) => {
          const at = placed.indexOf(s);
          const st = stateOf(s);
          return (
            <motion.li key={s} layout transition={tactilePress}>
              <button type="button" onClick={() => tap(s)} aria-pressed={at >= 0} disabled={status !== "idle"} data-step={s} className={`${optionClass(st)} flex items-center`}>
                <span className={`readout mr-3 inline-flex w-8 h-8 shrink-0 items-center justify-center rounded-lg border-2 text-[14px] font-extrabold ${BADGE[st]}`}>{at >= 0 ? at + 1 : ""}</span>
                <span>{stage.steps[s].text}</span>
              </button>
            </motion.li>
          );
        })}
      </ol>
      <Feedback show={status === "wrong"} ok={false} startOpen title={`Number ${good + 1} is too early`}>
        {status === "wrong" && (
          <>
            <b>{stage.steps[placed[good]].text}.</b> {stage.steps[placed[good]].wait}
          </>
        )}
      </Feedback>
      {revealed && (
        <div className="t-secondary !text-fg" role="status">
          <b>Here is the order.</b> {stage.debrief}
        </div>
      )}
      <Feedback show={status === "right" && !revealed} ok startOpen title="Right order">
        {stage.debrief}
      </Feedback>
    </CardFrame>
  );
}
