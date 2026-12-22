import type { SimDef } from "@/lib/types";
import { T, GREYS, INK, INK3, ON_DEEP, ON_LIGHT, SURFACE, U } from "@/components/sim/v3";

/** Picture for u0-l8 "Who Does What" (Phase 21): the ladder of a mine, its specialists, and the inspector outside it. */

interface Box {
  /** Value of the `who` parameter; 0 = not selectable. */
  who: number;
  lines: string[];
  x: number;
  y: number;
  w: number;
  h: number;
  /** ladder = rank counts · side = answers to the manager · out = not part of the mine. */
  group: "ladder" | "side" | "out";
}

const VH = 336;
const LX = 24;
const LW = 184;
const SX = 238;
const SW = 138;
const RUNG = 36;
const STEP = 42;
const TOP = 68;

/** Bottom rung first, so `n` counts the rungs named so far. */
const LADDER: Box[] = (
  [
    [0, "Miners"],
    [1, "Sirdar"],
    [2, "Overman"],
    [3, "Assistant manager"],
    [4, "Manager"],
    [5, "Owner, agent"],
  ] as [number, string][]
).map(([who, name], i) => ({ who, lines: [name], x: LX, y: TOP + (5 - i) * STEP, w: LW, h: RUNG, group: "ladder" }));

const SIDE: Box[] = [
  { who: 7, lines: ["Surveyor"], x: SX, y: TOP, w: SW, h: 36, group: "side" },
  { who: 8, lines: ["Safety", "officer"], x: SX, y: TOP + STEP, w: SW, h: 54, group: "side" },
  { who: 9, lines: ["Ventilation", "officer"], x: SX, y: TOP + STEP + 60, w: SW, h: 54, group: "side" },
  { who: 6, lines: ["Shotfirer"], x: SX, y: TOP + 4 * STEP, w: SW, h: 36, group: "side" },
];
const INSPECTOR: Box = { who: 10, lines: ["Government inspector"], x: LX, y: 14, w: 376 - LX, h: 36, group: "out" };

const JOBS = [
  "",
  "Inspects a district for danger",
  "In charge of a district",
  "Runs a part of the mine",
  "Runs the whole mine",
  "Provides what the law needs",
  "Fires the explosive charges",
  "Keeps the plans true",
  "Spreads safe ways of working",
  "Watches over the mine's air",
  "Checks that the law is kept",
];
const BOSS = ["", "The overman", "The assistant manager", "The manager", "The owner or agent", "Nobody on this ladder", "The mine's officials", "The manager", "The manager", "The manager", "The government"];

function Rung({ b, on, named }: { b: Box; on: boolean; named: boolean }) {
  const fill = !named ? SURFACE : on ? U.deep : b.group === "out" ? GREYS.light : U.light;
  return (
    <g>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={8} style={{ fill, stroke: on ? INK : INK3 }} strokeWidth={on ? 2.5 : 1.5} strokeDasharray={named ? undefined : "4 5"} />
      {named &&
        b.lines.map((l, i) => (
          <T key={l} x={b.x + 12} y={b.y + 24 + i * 21} fill={on ? ON_DEEP : ON_LIGHT} weight={700}>
            {l}
          </T>
        ))}
    </g>
  );
}

/**
 * u0-who: who stands where. Hidden parameters (flow screens only): `n` = how many rungs carry a name yet, from the bottom;
 * `side` = 1 names the four specialists; `out` = 1 names the inspector. Left out, everything is named. `who` = 0 marks nobody.
 */
export const whoSim: SimDef = {
  id: "u0-who",
  primary: ["job", "boss"],
  title: "Who does what in a mine",
  params: [
    {
      key: "who", label: "Person", min: 1, max: 10, step: 1, default: 1,
      options: ["Sirdar", "Overman", "Assistant manager", "Manager", "Owner, agent", "Shotfirer", "Surveyor", "Safety officer", "Ventilation officer", "Inspector"].map((label, i) => ({ value: i + 1, label })),
    },
  ],
  compute: (p) => ({ job: p.who, boss: p.who }),
  outputs: [
    { key: "job", label: "Main job", format: (v) => JOBS[Math.round(v)] ?? "" },
    { key: "boss", label: "Next one above", format: (v) => BOSS[Math.round(v)] ?? "" },
  ],
  caption: "The dashed frame is the company. The inspector stands outside it.",
  v3: { viewH: VH },
  render: (p) => {
    const who = Math.round(p.who);
    const n = p.n ?? 6;
    const side = p.side !== 0;
    const out = p.out !== 0;
    const busX = 223;
    const mid = (b: Box) => b.y + b.h / 2;
    const helpers = SIDE.slice(0, 3);
    return (
      <g>
        <rect x={10} y={57} width={380} height={VH - 57 - 10} rx={12} style={{ fill: SURFACE, stroke: INK3 }} strokeWidth={1.5} strokeDasharray="8 6" />
        {/* the ladder's rails */}
        {[LX + 40, LX + LW - 40].map((x) => (
          <line key={x} x1={x} x2={x} y1={TOP + RUNG} y2={TOP + 5 * STEP} style={{ stroke: INK3 }} strokeWidth={4} />
        ))}
        {/* the manager's three specialists */}
        {side && (
          <path d={`M${LX + LW} ${mid(LADDER[4])} H${busX} M${SX} ${mid(helpers[0])} H${busX} V${mid(helpers[2])} H${SX} M${busX} ${mid(helpers[1])} H${SX}`} fill="none" style={{ stroke: INK3 }} strokeWidth={1.5} />
        )}
        {LADDER.map((b, i) => (
          <Rung key={b.lines[0]} b={b} on={b.who > 0 && b.who === who && i < n} named={i < n} />
        ))}
        {SIDE.map((b) => (
          <Rung key={b.lines[0]} b={b} on={side && b.who === who} named={side} />
        ))}
        <Rung b={INSPECTOR} on={out && who === 10} named={out} />
      </g>
    );
  },
};

export const U0_L8_SIMS: SimDef[] = [whoSim];
