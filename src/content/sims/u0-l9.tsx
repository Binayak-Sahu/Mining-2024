import type { SimDef } from "@/lib/types";
import { T, GREYS, INK, INK3, ON_DEEP, ON_LIGHT, SURFACE, U, pts } from "@/components/sim/v3";

/** Picture for u0-l9 "The Life of One Tonne of Coal" (Phase 21). */

const VH = 290;
const GROUND = 130;
const SEAM_T = 226;
const SEAM_B = 256;

/** The journey, cut from the side: face, belt, crusher, store, train. Drawn by the hidden parameter `view: 1`. */
function Journey() {
  return (
    <g>
      <defs>
        <clipPath id="u0-tonne-clip">
          <rect x={0} y={0} width={400} height={VH} rx={12} />
        </clipPath>
      </defs>
      <g clipPath="url(#u0-tonne-clip)">
        <rect x={0} y={0} width={400} height={GROUND} style={{ fill: SURFACE }} />
        <rect x={0} y={GROUND} width={400} height={SEAM_T - GROUND} fill={GREYS.mid} />
        <rect x={0} y={SEAM_T} width={400} height={SEAM_B - SEAM_T} fill={GREYS.deep} />
        <rect x={0} y={SEAM_B} width={400} height={VH - SEAM_B} fill={GREYS.light} />
        {/* the gallery and the incline */}
        <polygon points={pts([[52, SEAM_T], [128, SEAM_T], [176, GROUND], [214, GROUND], [150, SEAM_B], [52, SEAM_B]])} style={{ fill: U.light, stroke: ON_LIGHT }} strokeWidth={1.5} strokeLinejoin="round" />
        {/* broken coal at the face, and the car that carries it */}
        <polygon points={pts([[52, SEAM_B], [52, 240], [62, 244], [74, SEAM_B]])} fill={GREYS.deep} stroke={ON_LIGHT} strokeWidth={1.5} />
        <rect x={82} y={237} width={34} height={12} rx={2} style={{ fill: U.deep }} />
        <circle cx={90} cy={251} r={4.5} fill={ON_LIGHT} />
        <circle cx={108} cy={251} r={4.5} fill={ON_LIGHT} />
        <line x1={0} x2={400} y1={GROUND} y2={GROUND} style={{ stroke: INK }} strokeWidth={2.5} />
      </g>
      {/* belts: up the incline to the crusher, then on to the store */}
      <path d="M126 248 L204 124 L232 84" fill="none" style={{ stroke: ON_LIGHT }} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M126 248 L204 124 L232 84" fill="none" style={{ stroke: U.mid }} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M252 122 L322 54" fill="none" style={{ stroke: ON_LIGHT }} strokeWidth={6} strokeLinecap="round" />
      <path d="M252 122 L322 54" fill="none" style={{ stroke: U.mid }} strokeWidth={3} strokeLinecap="round" />
      <path d={`M226 80 H262 V112 L254 ${GROUND} H234 L226 112 Z`} style={{ fill: U.mid, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
      {/* the store stands over the track; wagons pass under it */}
      <path d={`M310 88 V${GROUND} M350 88 V${GROUND}`} style={{ stroke: INK }} strokeWidth={2.5} />
      <path d="M306 50 H354 V82 L338 95 H322 L306 82 Z" style={{ fill: U.mid, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
      {[288, 318, 348, 378].map((x) => (
        <g key={x}>
          <rect x={x - 13} y={106} width={26} height={16} rx={1.5} fill={GREYS.deep} style={{ stroke: INK }} strokeWidth={1.5} />
          <circle cx={x - 7} cy={125} r={3.5} style={{ fill: INK }} />
          <circle cx={x + 7} cy={125} r={3.5} style={{ fill: INK }} />
        </g>
      ))}
      <T x={262} y={66} anchor="end" fill={INK} weight={700}>
        Crusher
      </T>
      <T x={330} y={42} anchor="middle" fill={INK} weight={700}>
        Store
      </T>
      <T x={376} y={155} anchor="end" fill={ON_LIGHT} weight={700}>
        Train
      </T>
      <T x={376} y={247} anchor="end" fill={ON_DEEP} weight={700}>
        Coal layer
      </T>
    </g>
  );
}

const LINKS = [
  { key: "L", name: "Loading", x: 24 },
  { key: "B", name: "Belt", x: 144 },
  { key: "C", name: "Crusher", x: 264 },
] as const;
const W = 112;
const MID = 150;
const SCALE = 0.35;

/**
 * u0-tonne: three links of the coal's journey drawn as one pipe. A link's height is what it can pass in an hour; the dark
 * band is the coal that really gets through, set by the narrowest link. Hidden parameter `view: 1` draws the journey.
 */
export const tonneSim: SimDef = {
  id: "u0-tonne",
  primary: ["out", "idle"],
  title: "The coal's journey and its slowest link",
  params: [
    { key: "L", label: "Loading at the face", min: 100, max: 400, step: 50, unit: "t/h", default: 300 },
    { key: "B", label: "Belt to the surface", min: 100, max: 400, step: 50, unit: "t/h", default: 150 },
    { key: "C", label: "Crusher", min: 100, max: 400, step: 50, unit: "t/h", default: 250 },
  ],
  compute: (p) => {
    const out = Math.min(p.L, p.B, p.C);
    return { out, idle: p.L - out };
  },
  outputs: [
    { key: "out", label: "Coal that gets through", unit: "t/h", digits: 0 },
    { key: "idle", label: "Loading ability not used", unit: "t/h", digits: 0 },
  ],
  caption: "t/h means tonnes in one hour. The taller a link, the more it can pass. The dark band is the coal that gets through.",
  v3: { viewH: VH },
  render: (p, o) => {
    if (p.view === 1) return <Journey />;
    const h = o.out * SCALE;
    return (
      <g>
        {LINKS.map(({ key, name, x }) => {
          const cap = p[key];
          const slow = cap <= o.out;
          return (
            <g key={key}>
              <rect x={x} y={MID - (cap * SCALE) / 2} width={W} height={cap * SCALE} rx={4} style={{ fill: U.light, stroke: slow ? INK : INK3 }} strokeWidth={slow ? 2.5 : 1.5} />
              <T x={x + W / 2} y={42} anchor="middle" fill={INK} weight={700}>
                {name}
              </T>
              {slow && (
                <T x={x + W / 2} y={250} anchor="middle" fill={INK} weight={700}>
                  Slowest
                </T>
              )}
            </g>
          );
        })}
        <rect x={24} y={MID - h / 2 + 2.5} width={352} height={h - 5} fill={GREYS.deep} />
        {[80, 200, 320].map((x) => (
          <path key={x} d={`M${x - 6} ${MID - 9} L${x + 6} ${MID} L${x - 6} ${MID + 9}`} fill="none" stroke={ON_DEEP} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>
    );
  },
};
