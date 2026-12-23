import type { SimDef } from "@/lib/types";
import { T, Arrow, GREYS, INK, INK3, ON_DEEP, ON_LIGHT, SURFACE, U, clamp } from "@/components/sim/v3";
import { minPillarCentres } from "@/content/statutes";

/** Development on a square grid: least centres from Reg. 111(4) CMR 2017 (statutes.ts), pillar side, share of coal taken. */
export function bord(p: Record<string, number>) {
  const c = minPillarCentres(p.H, p.B) ?? NaN; // B ≤ 4.8 m, so the table always has a column
  const w = c - p.B;
  return { c, w, e: (1 - (w * w) / (c * c)) * 100 };
}

/** Drawing scale: viewBox units per metre, for the plan and for widths in the side view. */
const K = 2.2;
const PLAN_H = 176;
const CY = 110;
const MAIN_X = [36, 62];
const COL0 = 108;

/** Gallery centre lines on the plan. */
export function bordGrid(p: Record<string, number>) {
  const { c } = bord(p);
  const pitch = c * K;
  const cols: number[] = [];
  for (let x = COL0; x <= 322; x += pitch) cols.push(x);
  const n = Math.floor(112 / pitch) + 1;
  const rows = Array.from({ length: n }, (_, j) => CY + (j - (n - 1) / 2) * pitch);
  const face = Math.min(cols[cols.length - 1] + pitch * 0.4, 336);
  return { pitch, cols, rows, face };
}

/**
 * u6-bord — a bord and pillar panel from above, with the same panel cut from the side below it.
 * Plan: main roadways on the left (outbye), a barrier, the panel, solid coal ahead of the faces (inbye). Dip is down the page.
 * The outlined square is one repeat of the grid: its strip of gallery is the coal taken, its block is the pillar left.
 */
export const bordSim: SimDef = {
  id: "u6-bord",
  primary: ["c", "e"],
  title: "Bord and pillar panel, from above and from the side",
  params: [
    { key: "H", label: "Depth of the seam", min: 30, max: 400, step: 5, unit: "m", default: 120 },
    { key: "B", label: "Gallery width", min: 3, max: 4.8, step: 0.1, unit: "m", default: 4.2 },
  ],
  compute: (p) => bord(p),
  outputs: [
    { key: "c", label: "Pillar centres (least allowed)", unit: "m", digits: 1 },
    { key: "w", label: "Pillar width", unit: "m", digits: 1 },
    { key: "e", label: "Coal taken in development", unit: "%", digits: 1 },
  ],
  caption: "Square pillars at the least centres of Reg. 111(4), CMR 2017. Barrier and heights are not to scale.",
  v3: { viewH: 296 },
  render: (p) => {
    const { pitch, cols, rows, face } = bordGrid(p);
    const g = p.B * K;
    const top = rows[0];
    const bot = rows[rows.length - 1];
    // side view: the seam stays put and the ground surface rises as the seam gets deeper
    const seamT = 230;
    const seamB = 246;
    const ground = clamp(222 - ((p.H - 30) / 370) * 38, 184, 222);
    const strips = [...MAIN_X, ...cols];
    return (
      <g>
        <defs>
          <clipPath id="u6-bord-clip">
            <rect x={0} y={0} width={400} height={296} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#u6-bord-clip)">
          {/* plan: solid coal with roadways cut through it */}
          <rect x={0} y={0} width={400} height={PLAN_H} fill={GREYS.deep} />
          {rows.map((y, j) => {
            const x0 = j === 0 || j === rows.length - 1 ? MAIN_X[0] : COL0 - g / 2;
            return <rect key={`r${j}`} x={x0} y={y - g / 2} width={face - x0} height={g} style={{ fill: U.light }} />;
          })}
          {cols.map((x) => (
            <rect key={`c${x}`} x={x - g / 2} y={top - g / 2} width={g} height={bot - top + g} style={{ fill: U.light }} />
          ))}
          {MAIN_X.map((x) => (
            <rect key={`m${x}`} x={x - g / 2} y={0} width={g} height={PLAN_H} style={{ fill: U.mid }} />
          ))}
          {/* air: 1 (the ventilation screen only): stoppings, and the return carried over the intake roadway on an air crossing */}
          {p.air === 1 && (
            <g>
              <rect x={MAIN_X[1] - g / 2 - 2} y={top - g / 2} width={g + 4} height={g} style={{ fill: U.light }} />
              {/* bridge symbol: two thin edges that open out at both ends */}
              {[-1, 1].map((k) => (
                <path
                  key={k}
                  d={`M${MAIN_X[1] - g / 2 - 5} ${top + k * (g / 2 + 5)} L${MAIN_X[1] - g / 2 - 1} ${top + (k * g) / 2} H${MAIN_X[1] + g / 2 + 1} l4 ${k * 5}`}
                  fill="none"
                  stroke={ON_DEEP}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              ))}
              <rect x={(MAIN_X[0] + MAIN_X[1]) / 2 - 3.5} y={bot - g / 2} width={7} height={g} fill={ON_LIGHT} />
              {cols.slice(0, -1).map((x) => (
                <rect key={x} x={x - g / 2} y={bot - pitch / 2 - 4} width={g} height={8} fill={ON_LIGHT} />
              ))}
            </g>
          )}
          {/* one repeat of the grid: gallery strip (coal taken) + pillar (coal left) */}
          <path
            d={`M${cols[1]} ${top} h${pitch} v${pitch} h${-pitch} z M${cols[1] + g / 2} ${top + g / 2} v${pitch - g} h${pitch - g} v${-(pitch - g)} z`}
            fillRule="evenodd"
            style={{ fill: U.mid }}
          />
          <rect x={cols[1]} y={top} width={pitch} height={pitch} fill="none" stroke={ON_LIGHT} strokeWidth={2.5} />

          {/* side view: rock, seam with the galleries cut through it, floor */}
          <rect x={0} y={PLAN_H} width={400} height={296 - PLAN_H} style={{ fill: SURFACE }} />
          <rect x={0} y={ground} width={400} height={seamT - ground} fill={GREYS.mid} />
          <line x1={0} x2={400} y1={ground} y2={ground} style={{ stroke: INK }} strokeWidth={2.5} />
          <rect x={0} y={seamT} width={400} height={seamB - seamT} fill={GREYS.deep} />
          {strips.map((x, i) => (
            <rect key={`s${x}`} x={x - g / 2} y={seamT} width={g} height={seamB - seamT} style={{ fill: i < 2 ? U.mid : U.light }} />
          ))}
          <rect x={0} y={seamB} width={400} height={296 - seamB} fill={GREYS.light} />
          <line x1={0} x2={400} y1={seamB} y2={seamB} style={{ stroke: INK3 }} strokeWidth={1.5} />
        </g>
        <T x={p.air === 1 ? 190 : 112} y={42} fill={ON_DEEP} weight={700}>
          From above
        </T>
        {p.air === 1 && (
          <T x={76} y={38} fill={ON_DEEP} weight={700}>
            Bridge
          </T>
        )}
        {/* a flow screen may pass dip: 0 to hide the word until it has been taught */}
        {p.dip !== 0 && (
          <>
            <Arrow x1={361} y1={62} x2={361} y2={132} color={ON_DEEP} />
            <T x={361} y={158} anchor="middle" fill={ON_DEEP} weight={700}>
              Dip
            </T>
          </>
        )}
        <T x={24} y={268} fill={ON_LIGHT} weight={700}>
          {`Side view, ${p.H} m deep`}
        </T>
      </g>
    );
  },
};
