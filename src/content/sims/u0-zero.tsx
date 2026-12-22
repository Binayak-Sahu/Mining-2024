import type { SimDef } from "@/lib/types";
import { T, GREYS, INK, ON_DEEP, ON_LIGHT, SURFACE, U, rad, pts } from "@/components/sim/v3";
import { MINE } from "@/content/mine";

/** Pictures for the "Mining from Zero" lessons of Unit 0 (Phase 21). */

/* ------------------------------------------------------------------ u0-minelife */

const JOBS = ["", "Drilling to find the coal", "Deciding if it pays, and how", "Making the way in", "Taking out the coal", "Making the place safe"];
const WAYS = ["None yet", "Being made", "In use", "Shut for good"];

const GROUND = 90;
const SEAM_T = 190;
const SEAM_B = 216;
/** An incline: a sloping strip from the ground at x to the seam. */
const incline = (x: number): [number, number][] => [[x, GROUND], [x + 18, GROUND], [x + 128, SEAM_B], [x + 100, SEAM_B]];
const ROOMS = [236, 264, 292, 320, 348];

function Tree({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 2} y={GROUND - 18} width={4} height={18} style={{ fill: INK }} />
      <circle cx={x} cy={GROUND - 28} r={14} style={{ fill: U.mid }} />
    </g>
  );
}

/** u0-minelife: one piece of ground, cut from the side, in the five phases of a mine's life. */
export const mineLifeSim: SimDef = {
  id: "u0-minelife",
  primary: ["job", "way"],
  title: "The life of a mine, seen from the side",
  params: [
    {
      key: "s", label: "Phase of the mine's life", min: 1, max: 5, step: 1, default: 1,
      options: [{ value: 1, label: "Find" }, { value: 2, label: "Plan" }, { value: 3, label: "Open" }, { value: 4, label: "Work" }, { value: 5, label: "Close" }],
    },
  ],
  compute: (p) => ({ job: p.s, way: p.s < 3 ? 0 : p.s - 2 }),
  outputs: [
    { key: "job", label: "Main work", format: (v) => JOBS[Math.round(v)] ?? "" },
    { key: "way", label: "Way in for people", format: (v) => WAYS[Math.round(v)] ?? "" },
  ],
  caption: "A made-up mine. Not to scale.",
  v3: { viewH: 270 },
  render: (p) => {
    const s = Math.round(p.s);
    return (
      <g>
        <defs>
          <clipPath id="u0-life-clip">
            <rect x={0} y={0} width={400} height={270} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#u0-life-clip)">
          <rect x={0} y={0} width={400} height={GROUND} style={{ fill: SURFACE }} />
          <rect x={0} y={GROUND} width={400} height={SEAM_T - GROUND} fill={GREYS.mid} />
          <rect x={0} y={SEAM_T} width={400} height={SEAM_B - SEAM_T} fill={GREYS.deep} />
          <rect x={0} y={SEAM_B} width={400} height={270 - SEAM_B} fill={GREYS.light} />
          {/* find: boreholes, and the rig over the middle one */}
          {s <= 2 &&
            [90, 200, 310].map((x) => (
              <rect key={x} x={x - 3} y={GROUND} width={6} height={SEAM_B - GROUND} style={{ fill: U.light, stroke: ON_LIGHT }} strokeWidth={1.5} />
            ))}
          {/* plan: the way in and the tunnels, still only lines on paper */}
          {s === 2 && (
            <g fill="none" strokeWidth={2.5} strokeDasharray="7 5">
              {[30, 84].map((x) => (
                <polygon key={x} points={pts(incline(x))} stroke={ON_LIGHT} />
              ))}
              <rect x={214} y={SEAM_T + 3} width={160} height={SEAM_B - SEAM_T - 6} stroke={ON_DEEP} />
            </g>
          )}
          {s >= 3 &&
            [30, 84].map((x) => (
              <polygon key={x} points={pts(incline(x))} style={{ fill: s === 5 ? GREYS.light : U.light, stroke: ON_LIGHT }} strokeWidth={1.5} strokeLinejoin="round" />
            ))}
          {/* the passage from the foot of the inclines to the workings */}
          {s >= 4 && <rect x={150} y={SEAM_B - 12} width={92} height={12} style={{ fill: s === 5 ? GREYS.light : U.light }} />}
          {s >= 4 && ROOMS.map((x) => <rect key={x} x={x} y={SEAM_T} width={14} height={SEAM_B - SEAM_T} style={{ fill: s === 5 ? GREYS.light : U.light }} />)}
          {/* close: both mouths shut */}
          {s === 5 &&
            [30, 84].map((x) => (
              <polygon key={x} points={pts([[x - 3, GROUND - 4], [x + 21, GROUND - 4], [x + 48, GROUND + 34], [x + 24, GROUND + 34]])} style={{ fill: U.deep, stroke: ON_LIGHT }} strokeWidth={1.5} strokeLinejoin="round" />
            ))}
          <line x1={0} x2={400} y1={GROUND} y2={GROUND} style={{ stroke: INK }} strokeWidth={2.5} />
        </g>
        {s === 1 && <path d={`M184 ${GROUND} L200 36 L216 ${GROUND} M190 70 H210`} fill="none" style={{ stroke: INK }} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />}
        {s === 4 && (
          <g>
            <path d={`M170 ${GROUND} V58 L192 44 L214 58 V${GROUND} Z`} style={{ fill: U.mid, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
            <path d={`M262 ${GROUND} L296 54 L330 ${GROUND} Z`} fill={GREYS.deep} />
          </g>
        )}
        {s === 5 && [180, 232, 284, 336].map((x) => <Tree key={x} x={x} />)}
        <T x={24} y={239} fill={ON_LIGHT} weight={700}>
          Coal layer
        </T>
      </g>
    );
  },
};

/* ------------------------------------------------------------------ u0-layers */

/** Drawn 1 viewBox unit = 1 m (the seam's thickness is exaggerated). Holes A and B are 300 m apart. */
const TOP = 56;
const AX = 50;
const BX = 350;
const VH = 300;
const THICK = 16;

export function layers(p: Record<string, number>) {
  const drop = (BX - AX) * Math.tan(rad(p.T));
  return { a: MINE.depth, b: MINE.depth + drop + p.F, drop };
}

/** x of the fault line at height y; it passes through the seam in the middle of the picture. */
const fx = (y: number) => 200 + (y - 190) * 0.3;

/** The rock layers: all parallel, tilted together, one side slipped down by dy. */
function Beds({ tilt, dy }: { tilt: number; dy: number }) {
  const at = (x: number, off: number) => TOP + MINE.depth + (x - AX) * Math.tan(rad(tilt)) + off + dy;
  const band = (a: number, b: number) => pts([[0, at(0, a)], [400, at(400, a)], [400, at(400, b)], [0, at(0, b)]]);
  return (
    <g>
      <rect x={0} y={TOP} width={400} height={VH - TOP} fill={GREYS.mid} />
      <polygon points={band(-92, -58)} fill={GREYS.light} />
      <polygon points={band(-24, 0)} fill={GREYS.light} />
      <polygon points={band(0, THICK)} fill={GREYS.deep} />
      <polygon points={band(THICK, THICK + 26)} fill={GREYS.light} />
    </g>
  );
}

/**
 * u0-layers: the same ground through time. The hidden parameter `form` (flow screens only) draws the two early scenes:
 * 1 = swamp with peat, 2 = peat buried under mud and sand. Otherwise: today's rock layers, tilted by T and broken by F.
 */
export const layersSim: SimDef = {
  id: "u0-layers",
  primary: ["a", "b"],
  title: "Rock layers, tilted and broken",
  params: [
    { key: "T", label: "Tilt of the layers", min: 0, max: 10, step: 0.5, unit: "°", default: 0 },
    { key: "F", label: "Slip on the break", min: 0, max: 20, step: 1, unit: "m", default: 0 },
  ],
  compute: (p) => layers(p),
  outputs: [
    { key: "a", label: "Depth of the coal at hole A", unit: "m", digits: 0 },
    { key: "b", label: "Depth of the coal at hole B", unit: "m", digits: 0 },
  ],
  caption: "Holes A and B are 300 m apart. The coal is drawn thicker than it is.",
  v3: { viewH: VH },
  render: (p) => {
    const clip = (
      <clipPath id="u0-lay-clip">
        <rect x={0} y={0} width={400} height={VH} rx={12} />
      </clipPath>
    );
    if (p.form === 1 || p.form === 2) {
      const early = p.form === 1;
      const peatT = early ? 160 : 216;
      const peatB = early ? 206 : 238;
      return (
        <g>
          <defs>{clip}</defs>
          <g clipPath="url(#u0-lay-clip)">
            <rect x={0} y={0} width={400} height={VH} style={{ fill: SURFACE }} />
            {early ? (
              <rect x={0} y={114} width={400} height={46} style={{ fill: U.light }} />
            ) : (
              <g>
                <rect x={0} y={66} width={400} height={50} fill={GREYS.light} />
                <rect x={0} y={116} width={400} height={50} fill={GREYS.mid} />
                <rect x={0} y={166} width={400} height={50} fill={GREYS.light} />
              </g>
            )}
            <rect x={0} y={peatT} width={400} height={peatB - peatT} style={{ fill: U.mid }} />
            <rect x={0} y={peatB} width={400} height={VH - peatB} fill={GREYS.mid} />
            {early &&
              [150, 196, 250, 296, 344].map((x, i) => (
                <g key={x} style={{ stroke: U.ink }} strokeWidth={2.5} strokeLinecap="round" fill="none">
                  <path d={`M${x} 160 V${50 + (i % 2) * 16} M${x} ${78 + (i % 2) * 14} l-14 -14 M${x} ${78 + (i % 2) * 14} l14 -14 M${x} ${98 + (i % 2) * 8} l-12 -10 M${x} ${98 + (i % 2) * 8} l12 -10`} />
                </g>
              ))}
          </g>
          {early ? (
            <T x={24} y={143} fill={ON_LIGHT} weight={700}>
              Water
            </T>
          ) : (
            <>
              <T x={24} y={97} fill={ON_LIGHT} weight={700}>
                Sand
              </T>
              <T x={24} y={147} fill={ON_LIGHT} weight={700}>
                Mud
              </T>
              <T x={24} y={197} fill={ON_LIGHT} weight={700}>
                Sand
              </T>
            </>
          )}
          <T x={24} y={early ? 189 : 264} fill={ON_LIGHT} weight={700}>
            {early ? "Peat" : "Peat, squeezed thin"}
          </T>
        </g>
      );
    }
    const seamA = TOP + MINE.depth + THICK;
    const seamB = seamA + (BX - AX) * Math.tan(rad(p.T)) + p.F;
    return (
      <g>
        <defs>
          {clip}
          <clipPath id="u0-lay-right">
            <polygon points={pts([[fx(TOP), TOP], [400, TOP], [400, VH], [fx(VH), VH]])} />
          </clipPath>
          <clipPath id="u0-lay-ground">
            <rect x={0} y={TOP} width={400} height={VH - TOP} />
          </clipPath>
        </defs>
        <g clipPath="url(#u0-lay-clip)">
          <rect x={0} y={0} width={400} height={TOP} style={{ fill: SURFACE }} />
          <g clipPath="url(#u0-lay-ground)">
            <Beds tilt={p.T} dy={0} />
          </g>
          {p.F > 0 && (
            <>
              <g clipPath="url(#u0-lay-right)">
                <Beds tilt={p.T} dy={p.F} />
              </g>
              <line x1={fx(TOP)} y1={TOP} x2={fx(VH)} y2={VH} style={{ stroke: ON_LIGHT }} strokeWidth={2.5} />
            </>
          )}
          {[[AX, seamA], [BX, seamB]].map(([x, y]) => (
            <rect key={x} x={x - 3} y={TOP} width={6} height={y - TOP} style={{ fill: U.light, stroke: ON_LIGHT }} strokeWidth={1.5} />
          ))}
          <line x1={0} x2={400} y1={TOP} y2={TOP} style={{ stroke: INK }} strokeWidth={2.5} />
        </g>
        <T x={24} y={44} fill={INK} weight={700}>
          Hole A
        </T>
        <T x={376} y={44} anchor="end" fill={INK} weight={700}>
          Hole B
        </T>
      </g>
    );
  },
};

export const U0_ZERO_SIMS: SimDef[] = [mineLifeSim, layersSim];
