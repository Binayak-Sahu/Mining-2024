"use client";

import { motion, useReducedMotion, type TargetAndTransition } from "framer-motion";
import { glyphLoop } from "@/lib/motion";

/**
 * Law-board motion glyphs (plan §3, DESIGN.md §5.8b): a stop's `fx` drawn as a small original SVG loop on the current
 * node, in place of the bobbing illustration. A 56 px tile in the family `light` with a `mid` ledge; the glyph is drawn
 * in the family `deep` and `mid` only. Each loop runs for 1.2 s, then rests 4 s; under reduced motion it is the static
 * last frame.
 */
export const LAW_FX = ["gas", "gascloud", "fan", "clock", "prohibit", "rooffall", "register", "hierarchy", "accident", "welfare", "tape", "spray", "leak", "mineLine", "action"] as const;
export type LawFx = (typeof LAW_FX)[number];
export const isLawFx = (fx: string | undefined): fx is LawFx => !!fx && (LAW_FX as readonly string[]).includes(fx);

const D = "var(--u-deep)";
const M = "var(--u-mid)";
const line = { stroke: D, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
const centre = { transformBox: "fill-box", transformOrigin: "center" } as const;

type Anim = (frames: TargetAndTransition, still: TargetAndTransition, delay?: number) => {
  initial: false;
  animate: TargetAndTransition;
  transition?: object;
};

function useAnim(): Anim {
  const reduce = useReducedMotion();
  return (frames, still, delay = 0) => (reduce ? { initial: false, animate: still } : { initial: false, animate: frames, transition: { ...glyphLoop, delay } });
}

function Body({ fx, a }: { fx: LawFx; a: Anim }) {
  switch (fx) {
    case "gas":
      return (
        <>
          <path d="M20 44 h16" {...line} />
          {[0, 1, 2].map((k) => (
            <motion.circle key={k} cx={22 + k * 6} cy={36} r={4 - k * 0.5} fill={k === 1 ? D : M} {...a({ y: [8, -8 - k * 4], opacity: [0, 1] }, { y: -8 - k * 4, opacity: 1 }, k * 0.18)} />
          ))}
        </>
      );
    case "gascloud":
      return (
        <motion.path
          d="M16 34 a6 6 0 0 1 4 -10 a8 8 0 0 1 15 -2 a6 6 0 0 1 6 12 Z"
          fill={M}
          style={centre}
          {...a({ x: [-4, 4, -4], scale: [1, 1.08, 1] }, { x: 0, scale: 1 })}
        />
      );
    case "fan":
      return (
        <>
          <circle cx={28} cy={28} r={15} {...line} />
          <motion.g style={{ transformOrigin: "28px 28px" }} {...a({ rotate: [0, 360] }, { rotate: 20 })}>
            {[0, 120, 240].map((r) => (
              <path key={r} d="M28 28 C 24 20, 28 15, 32 16 C 33 21, 31 25, 28 28 Z" fill={r ? M : D} transform={`rotate(${r} 28 28)`} />
            ))}
          </motion.g>
          <circle cx={28} cy={28} r={2.5} fill={D} />
        </>
      );
    case "clock":
      return (
        <>
          <circle cx={28} cy={28} r={15} {...line} />
          <path d="M28 28 v-7" {...line} />
          <motion.path d="M28 28 h9" {...line} stroke={M} style={{ transformOrigin: "28px 28px" }} {...a({ rotate: [0, 360] }, { rotate: 0 })} />
        </>
      );
    case "prohibit":
      return (
        <motion.g style={centre} {...a({ scale: [1.35, 0.9, 1], opacity: [0, 1, 1] }, { scale: 1, opacity: 1 })}>
          <circle cx={28} cy={28} r={14} {...line} />
          <path d="M18 18 L38 38" {...line} stroke={M} strokeWidth={4} />
        </motion.g>
      );
    case "rooffall":
      return (
        <>
          <path d="M12 14 H44" {...line} strokeWidth={4} />
          <path d="M12 44 H44" {...line} stroke={M} />
          {[16, 27, 37].map((x, k) => (
            <motion.circle key={x} cx={x} cy={20} r={3} fill={k === 1 ? D : M} {...a({ y: [0, 19] }, { y: 19 }, k * 0.15)} />
          ))}
        </>
      );
    case "register":
      return (
        <>
          <path d="M14 16 h13 v26 h-13 Z" fill={M} />
          <path d="M29 16 h13 v26 h-13 Z" fill={D} />
          <motion.path d="M29 16 h13 v26 h-13 Z" fill={M} style={{ transformOrigin: "29px 29px" }} {...a({ scaleX: [1, -1] }, { scaleX: 1 })} />
        </>
      );
    case "hierarchy":
      return (
        <>
          <rect x={22} y={10} width={12} height={9} rx={2.5} fill={D} />
          <rect x={10} y={36} width={12} height={9} rx={2.5} fill={M} />
          <rect x={34} y={36} width={12} height={9} rx={2.5} fill={M} />
          <motion.path d="M28 19 V28 M16 36 V28 H40 V36" {...line} {...a({ pathLength: [0, 1] }, { pathLength: 1 })} />
        </>
      );
    case "accident":
      return (
        <motion.g style={centre} {...a({ scale: [1, 1.14, 1] }, { scale: 1 })}>
          <path d="M28 12 L44 41 H12 Z" fill={M} stroke={M} strokeWidth={4} strokeLinejoin="round" />
          <path d="M28 23 v8" {...line} />
          <circle cx={28} cy={36} r={2} fill={D} />
        </motion.g>
      );
    case "welfare":
      return (
        <>
          <path d="M16 28 h20 v8 a8 8 0 0 1 -8 8 h-4 a8 8 0 0 1 -8 -8 Z" fill={M} />
          <path d="M36 31 h3 a3.5 3.5 0 0 1 0 7 h-3" {...line} />
          {[22, 30].map((x, k) => (
            <motion.path key={x} d={`M${x} 23 q-3 -4 0 -8`} {...line} {...a({ y: [4, 0], opacity: [0, 1] }, { y: 0, opacity: 1 }, k * 0.25)} />
          ))}
        </>
      );
    case "tape":
      return (
        <>
          <motion.path d="M24 37 H46" {...line} stroke={M} strokeWidth={4} {...a({ pathLength: [0, 1] }, { pathLength: 1 })} />
          <rect x={10} y={22} width={18} height={18} rx={5} fill={D} />
          <circle cx={19} cy={31} r={3.5} fill={M} />
        </>
      );
    case "spray":
      return (
        <>
          <path d="M10 34 h12 l4 -4" {...line} strokeWidth={4} />
          {[
            [32, 22],
            [37, 28],
            [40, 35],
            [33, 30],
          ].map(([x, y], k) => (
            <motion.circle key={k} cx={x} cy={y} r={2.2} fill={k % 2 ? M : D} {...a({ opacity: [0, 1], scale: [0.6, 1] }, { opacity: 1, scale: 1 }, k * 0.12)} style={centre} />
          ))}
        </>
      );
    case "leak":
      return (
        <>
          <path d="M8 16 H40 a4 4 0 0 1 4 4 v2" {...line} strokeWidth={5} />
          <path d="M36 46 H52" {...line} stroke={M} />
          <motion.path d="M44 27 q-4 5 0 8 q4 -3 0 -8 Z" fill={D} {...a({ y: [0, 8], opacity: [0, 1] }, { y: 8, opacity: 1 })} />
        </>
      );
    case "mineLine":
      return <motion.path d="M14 44 L20 14 H36 L42 44 M20 14 L42 44 M36 14 L14 44 M10 44 H46" {...line} {...a({ pathLength: [0, 1] }, { pathLength: 1 })} />;
    case "action":
      return (
        <>
          <circle cx={28} cy={28} r={15} fill={M} />
          <motion.path d="M20 28 l6 6 l11 -12" {...line} strokeWidth={4} {...a({ pathLength: [0, 1] }, { pathLength: 1 })} />
        </>
      );
  }
}

/** A stop's motion glyph, 56 px. */
export function LawGlyph({ fx }: { fx: LawFx }) {
  const a = useAnim();
  return (
    <svg width={56} height={56} viewBox="0 0 56 56" aria-hidden data-fx={fx} className="block overflow-visible">
      <rect x={2} y={6} width={52} height={48} rx={14} fill="var(--u-mid)" />
      <rect x={2} y={2} width={52} height={48} rx={14} fill="var(--u-light)" />
      <g transform="translate(0 -2)">
        <Body fx={fx} a={a} />
      </g>
    </svg>
  );
}
