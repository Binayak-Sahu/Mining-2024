import type { SimDef } from "@/lib/types";
import { T, GREYS, INK, ON_LIGHT, SURFACE, U, BAD, pts } from "@/components/sim/v3";

/** Picture for u0-l6 "The Way In" (Phase 21). */

const VH = 276;
/** Surface level on flat ground, and the seam (the coal layer) with the galleries cut in it. */
const G = 86;
const SEAM_T = 180;
const SEAM_B = 222;
const GAL_T = 188;
const GAL_B = 214;
const MID = 201;
/** The picture is mirrored about x = 205, so Way 2 is Way 1 seen in a mirror. */
const mir = (x: number) => 410 - x;
const HILL: [number, number][] = [[84, SEAM_B], [140, 70], [270, 70], [326, SEAM_B]];
const SHAFT_X = 125;
const CAGE_B = 124;

type Pt = [number, number];
const flip = (l: Pt[]): Pt[] => l.map(([x, y]) => [mir(x), y]);

/** Centre line of Way 1 from the gallery to the surface, by type (1 adit, 2 incline, 3 shaft: it ends under the cage). */
const PATH: Record<number, Pt[]> = {
  1: [[202, MID], [66, MID]],
  2: [[202, MID], [136, MID], [58, 100]],
  3: [[202, MID], [SHAFT_X, MID], [SHAFT_X, 136]],
};
const BLOCK_AT: Record<number, Pt> = { 1: [108, MID], 2: [92, 146], 3: [SHAFT_X, 160] };

/** What is left open: `one` = the mine has only Way 1. */
export function waysOut(p: Record<string, number>) {
  const b = Math.round(p.block);
  const one = p.one === 1;
  const open = (b === 1 ? 0 : 1) + (one || b === 2 ? 0 : 1);
  const first = b !== 1 && b !== 3;
  const second = !one && b !== 2;
  return { open, reach: (first ? 1 : 0) + (second ? 1 : 0), first: first ? 1 : 0, second: second ? 1 : 0 };
}

function Arrow({ line }: { line: Pt[] }) {
  const [ax, ay] = line[line.length - 2];
  const [bx, by] = line[line.length - 1];
  const n = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / n, (by - ay) / n];
  const at = (f: number, s: number): Pt => [bx + ux * f - uy * s, by + uy * f + ux * s];
  return (
    <g>
      <polyline points={pts(line)} fill="none" style={{ stroke: U.deep }} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={pts([at(9, 0), at(-3, 8), at(-3, -8)])} style={{ fill: U.deep }} />
    </g>
  );
}

function Way({ way, second }: { way: number; second: boolean }) {
  const m = (l: Pt[]) => (second ? flip(l) : l);
  const edge = { fill: U.light, stroke: ON_LIGHT };
  if (way === 1) return null;
  if (way === 2) return <polygon points={pts(m([[34, G], [60, G], [150, GAL_B - 1], [124, GAL_B - 1]]))} style={edge} strokeWidth={1.5} strokeLinejoin="round" />;
  const x = second ? mir(SHAFT_X) : SHAFT_X;
  return (
    <g>
      {/* the lining: a wall of concrete or brick round the hole */}
      <rect x={x - 20} y={G} width={40} height={GAL_T - G} fill={GREYS.light} />
      <rect x={x - 14} y={G} width={28} height={GAL_B - G} style={{ fill: U.light }} />
    </g>
  );
}

/** Headgear, rope and cage: they stand above and hang in the shaft. */
function Winding({ x, second = false }: { x: number; second?: boolean }) {
  /** Outwards: the engine stands on the far side of the headgear from the crew. */
  const d = second ? 1 : -1;
  return (
    <g>
      <path d={`M${x - 24} ${G} L${x - 5} 36 H${x + 5} L${x + 24} ${G} M${x - 15} 62 H${x + 15}`} fill="none" style={{ stroke: INK }} strokeWidth={2.5} strokeLinejoin="round" />
      {/* the rope runs from the engine over the wheel and hangs down on the other side */}
      <line x1={x + 15 * d} y1={30} x2={x + 52 * d} y2={74} style={{ stroke: INK }} strokeWidth={1.5} />
      <rect x={x + 54 * d - 10} y={72} width={20} height={G - 72} style={{ fill: U.mid, stroke: INK }} strokeWidth={1.5} />
      <circle cx={x + 9 * d} cy={36} r={9} style={{ fill: SURFACE, stroke: INK }} strokeWidth={2.5} />
      <line x1={x} x2={x} y1={36} y2={G} style={{ stroke: INK }} strokeWidth={1.5} />
      <line x1={x} x2={x} y1={G} y2={100} style={{ stroke: ON_LIGHT }} strokeWidth={1.5} />
      <rect x={x - 10} y={100} width={20} height={CAGE_B - 100} rx={2} style={{ fill: U.mid, stroke: ON_LIGHT }} strokeWidth={1.5} />
    </g>
  );
}

/**
 * u0-wayin: the same seam reached by two adits, two inclines or two shafts, with one place blocked.
 * Hidden parameters for flow screens: `plain` 1 = no crew and no arrows; `one` 1 = only Way 1 exists; `air` 1 = arrows show the air.
 */
export const wayInSim: SimDef = {
  id: "u0-wayin",
  primary: ["open", "reach"],
  title: "Ways in, and ways out",
  params: [
    { key: "way", label: "Kind of way in", min: 1, max: 3, step: 1, default: 2, options: [{ value: 1, label: "Adit" }, { value: 2, label: "Incline" }, { value: 3, label: "Shaft" }] },
    { key: "block", label: "What is blocked", min: 0, max: 3, step: 1, default: 0, options: [{ value: 0, label: "Nothing" }, { value: 1, label: "Way 1" }, { value: 2, label: "Way 2" }, { value: 3, label: "Road between" }] },
  ],
  compute: (p) => waysOut(p),
  outputs: [
    { key: "open", label: "Ways in that are open", digits: 0 },
    { key: "reach", label: "Ways out the crew can reach", digits: 0 },
  ],
  caption: "A made-up mine. Not to scale.",
  v3: { viewH: VH },
  render: (p, o) => {
    const way = Math.round(p.way);
    const block = Math.round(p.block);
    const one = p.one === 1;
    const plain = p.plain === 1;
    const air = p.air === 1;
    const hill = way === 1;
    const line = PATH[way];
    const cross: Pt | null = block === 1 ? BLOCK_AT[way] : block === 2 ? [mir(BLOCK_AT[way][0]), BLOCK_AT[way][1]] : block === 3 ? [172, MID] : null;
    const galL = hill ? 84 : 124;
    const galR = mir(galL);
    return (
      <g>
        <defs>
          <clipPath id="u0-way-clip">
            <rect x={0} y={0} width={400} height={VH} rx={12} />
          </clipPath>
          <clipPath id="u0-way-hill">
            <polygon points={pts(HILL)} />
          </clipPath>
        </defs>
        <g clipPath="url(#u0-way-clip)">
          <rect x={0} y={0} width={400} height={VH} style={{ fill: SURFACE }} />
          {hill ? <polygon points={pts(HILL)} fill={GREYS.mid} /> : <rect x={0} y={G} width={400} height={SEAM_T - G} fill={GREYS.mid} />}
          <rect x={0} y={SEAM_B} width={400} height={VH - SEAM_B} fill={GREYS.light} />
          <g clipPath={hill ? "url(#u0-way-hill)" : undefined}>
            <rect x={0} y={SEAM_T} width={400} height={SEAM_B - SEAM_T} fill={GREYS.deep} />
            <rect x={galL} y={GAL_T} width={galR - galL} height={GAL_B - GAL_T} style={{ fill: U.light }} />
          </g>
          {hill ? (
            <polyline points={pts([[0, SEAM_B], ...HILL, [400, SEAM_B]])} fill="none" style={{ stroke: INK }} strokeWidth={2.5} strokeLinejoin="round" />
          ) : (
            <line x1={0} x2={400} y1={G} y2={G} style={{ stroke: INK }} strokeWidth={2.5} />
          )}
          <Way way={way} second={false} />
          {!one && <Way way={way} second />}
          {!hill && <rect x={galL + 2} y={GAL_T} width={galR - galL - 4} height={GAL_B - GAL_T} style={{ fill: U.light }} />}
          {way === 3 && <Winding x={SHAFT_X} />}
          {way === 3 && !one && <Winding x={mir(SHAFT_X)} second />}
          {air && (
            <g>
              <Arrow line={[...line].reverse().map(([x, y], i) => (i === line.length - 1 ? [190, y] : [x, y]) as Pt)} />
              <Arrow line={flip(line).map(([x, y], i) => (i === 0 ? [246, y] : [x, y]) as Pt)} />
            </g>
          )}
          {!plain && !air && o.first === 1 && <Arrow line={line} />}
          {!plain && !air && o.second === 1 && <Arrow line={flip(line).map(([x, y], i) => (i === 0 ? [246, y] : [x, y]) as Pt)} />}
          {!plain &&
            [212, 225, 238].map((x) => (
              <g key={x} style={{ fill: ON_LIGHT }}>
                <circle cx={x} cy={194} r={3.5} />
                <path d={`M${x - 4} 212 V203 a4 4 0 0 1 8 0 V212 Z`} />
              </g>
            ))}
          {cross && (
            <g data-state="blocked">
              <circle cx={cross[0]} cy={cross[1]} r={14} style={{ fill: BAD }} />
              <path d={`M${cross[0] - 6} ${cross[1] - 6} l12 12 M${cross[0] + 6} ${cross[1] - 6} l-12 12`} stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" />
            </g>
          )}
        </g>
        <T x={24} y={hill ? 172 : 48} fill={INK} weight={700}>
          Way 1
        </T>
        {!one && (
          <T x={376} y={hill ? 172 : 48} anchor="end" fill={INK} weight={700}>
            Way 2
          </T>
        )}
        <line x1={104} x2={104} y1={218} y2={230} style={{ stroke: ON_LIGHT }} strokeWidth={1.5} />
        <T x={24} y={245} fill={ON_LIGHT} weight={700}>
          Coal layer
        </T>
        {!plain && (
          <T x={225} y={245} anchor="middle" fill={ON_LIGHT} weight={700}>
            Crew
          </T>
        )}
      </g>
    );
  },
};

export const U0_L6_SIMS: SimDef[] = [wayInSim];
