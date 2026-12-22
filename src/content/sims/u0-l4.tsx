import type { SimDef } from "@/lib/types";
import { T, GREYS, INK, ON_LIGHT, SURFACE, U, pts } from "@/components/sim/v3";
import { PIT } from "@/content/mine";

/** Picture for u0-l4 "Opencast or Underground?": an opencast cut, and the rock moved for one tonne of coal. */

const VH = 330;
const GROUND = 104;
/** Viewbox units per metre; the seam is drawn 3 times thicker. */
const M = 1.1;
const SEAM_X = 3;
/** Tonnes in one cubic metre of coal, as assumed in a worked problem of NPTEL Surface Mining Technology, lecture 34. */
export const COAL_DENSITY = 1.4;
/** Top edge of the pit side, and the side of one 1 m³ box in the heap. */
const EDGE = 156;
const BOX = 15;
const PER_ROW = 8;

export const strip = (H: number, t: number) => ({ sr: H / (t * COAL_DENSITY), coal: t * COAL_DENSITY });

/** The heap: one box per cubic metre of rock, the last one cut to the fraction left over. */
function Heap({ sr }: { sr: number }) {
  const boxes = Array.from({ length: Math.ceil(sr) }, (_, i) => ({ i, w: Math.min(1, sr - i) * (BOX - 1.5) })).filter((b) => b.w > 0.8);
  return (
    <g>
      {boxes.map(({ i, w }) => (
        <rect key={i} x={24 + (i % PER_ROW) * BOX} y={GROUND - 2 - (Math.floor(i / PER_ROW) + 1) * BOX} width={w} height={BOX - 1.5} style={{ fill: U.mid }} />
      ))}
    </g>
  );
}

/** u0-strip: the hidden parameter `bare` (flow screens only) leaves out the heap, before the stripping ratio is taught. */
export const stripSim: SimDef = {
  id: "u0-strip",
  primary: ["sr", "coal"],
  title: "Rock to move for each tonne of coal",
  params: [
    { key: "H", label: "Thickness of the overburden", min: 30, max: 120, step: 3, unit: "m", default: PIT.overburden },
    { key: "t", label: "Thickness of the seam", min: 2, max: 12, step: 0.4, unit: "m", default: PIT.seamThickness },
  ],
  compute: (p) => strip(p.H, p.t),
  outputs: [
    { key: "sr", label: "Stripping ratio", unit: "m³/t", digits: 1 },
    { key: "coal", label: "Coal under each square metre", unit: "t", digits: 1 },
  ],
  caption: "Made-up ground. The seam is drawn 3 times thicker. Each box is 1 m³ of rock. Real steps are much wider.",
  v3: { viewH: VH },
  render: (p, o) => {
    const top = GROUND + p.H * M;
    const bot = top + p.t * M * SEAM_X;
    // Steps down the side: one low, wide step in the soft ground on top, then rock steps at most PIT.rockBench high.
    const soft = PIT.softGround * M;
    const n = Math.max(1, Math.ceil((p.H - PIT.softGround) / PIT.rockBench));
    const h = (top - GROUND - soft) / n;
    const w = h * 0.6;
    const x0 = EDGE + 3 * soft;
    const side: [number, number][] = [[EDGE, GROUND], [EDGE, GROUND + soft]];
    for (let i = 0; i < n; i++) side.push([x0 + i * w, GROUND + soft + i * h], [x0 + i * w, GROUND + soft + (i + 1) * h]);
    const cut: [number, number][] = [...side, [340, top], [340, bot], [400, bot]];
    return (
      <g>
        <defs>
          <clipPath id="u0-strip-clip">
            <rect x={0} y={0} width={400} height={VH} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#u0-strip-clip)">
          <rect x={0} y={0} width={400} height={VH} style={{ fill: SURFACE }} />
          <rect x={0} y={GROUND} width={400} height={top - GROUND} fill={GREYS.mid} />
          <rect x={0} y={top} width={400} height={bot - top} fill={GREYS.deep} />
          <rect x={0} y={bot} width={400} height={VH - bot} fill={GREYS.light} />
          <polygon points={pts([...cut, [400, GROUND - 1], [EDGE, GROUND - 1]])} style={{ fill: SURFACE }} />
          <polyline points={pts([[0, GROUND], ...cut])} fill="none" style={{ stroke: INK }} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
        {!p.bare && (
          <>
            <Heap sr={o.sr} />
            <T x={180} y={70} fill={INK} weight={700}>
              Rock to move for
            </T>
            <T x={180} y={92} fill={INK} weight={700}>
              1 tonne of coal
            </T>
          </>
        )}
        <T x={24} y={(GROUND + top) / 2 + 6} fill={ON_LIGHT} weight={700}>
          Overburden
        </T>
        <line x1={44} x2={44} y1={bot - 4} y2={bot + 10} stroke={ON_LIGHT} strokeWidth={1.5} />
        <T x={24} y={bot + 27} fill={ON_LIGHT} weight={700}>
          Seam
        </T>
      </g>
    );
  },
};

export const U0_L4_SIMS: SimDef[] = [stripSim];
