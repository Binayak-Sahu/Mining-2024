import type { SimDef } from "@/lib/types";
import { clamp, polyline } from "@/components/sim/svg";
import { SvgTex } from "@/components/sim/Tex";
import { T as ET, INK as EINK, INK2 as EINK2, INK3 as EINK3, GREYS as EGREYS, U as EU, ON_LIGHT as EON_LIGHT, OK_LIGHT as EOK_LIGHT, BAD as EBAD, BAD_LIGHT as EBAD_LIGHT } from "@/components/sim/v3";
import { T as T3, GREYS, Arrow as Arrow3, INK as BINK, INK3 as BINK3, U as BU, ON_LIGHT as BON } from "@/components/sim/v3";
import { T, INK, INK3, ON_LIGHT, U, OK, BAD, Dot } from "@/components/sim/v3";
import { Axes as WAxes, px as wpx, OK_LIGHT as W_OK, BAD_LIGHT as W_BAD } from "@/components/sim/v3";

/* ---------------- Closed traverse & Bowditch ---------------- */

const V: [number, number][] = [
  [0, 0],
  [120, 10],
  [210, 80],
  [190, 190],
  [70, 210],
  [-20, 120],
];
const SIGNS = [1, 1, -1, 1, -1, -1];

export function traverse(p: Record<string, number>) {
  const n = V.length;
  const legs = V.map((a, i) => {
    const b = V[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    return { L: Math.hypot(dx, dy), brg: Math.atan2(dx, dy) };
  });
  const e = p.ang / 206265;
  const meas = legs.map((l, i) => {
    const L = l.L + (SIGNS[i] * p.tape) / 1000;
    const b = l.brg + (i + 1) * e;
    return { L, dE: L * Math.sin(b), dN: L * Math.cos(b) };
  });
  const sumE = meas.reduce((s, m) => s + m.dE, 0);
  const sumN = meas.reduce((s, m) => s + m.dN, 0);
  const P = meas.reduce((s, m) => s + m.L, 0);
  const mis = Math.hypot(sumE, sumN);
  const pts: [number, number][] = [[0, 0]];
  const cor: [number, number][] = [[0, 0]];
  meas.forEach((m, i) => {
    const [x, y] = pts[i];
    pts.push([x + m.dE, y + m.dN]);
    const [cx, cy] = cor[i];
    cor.push([cx + m.dE - (sumE * m.L) / P, cy + m.dN - (sumN * m.L) / P]);
  });
  return { mis, P, prec: mis > 0 ? P / mis : Infinity, pts, cor, angMis: n * p.ang };
}

export const bowditchSim: SimDef = {
  id: "u8-bowditch",
  // §5.9: the objective's variables come first in the readout rows.
  primary: ["prec", "angMis"],
  title: "Closed traverse — misclosure and Bowditch adjustment",
  params: [
    { key: "ang", label: "Angular error per station", min: 0, max: 60, step: 1, unit: "″", default: 20 },
    { key: "tape", label: "Distance error per leg", min: 0, max: 50, step: 1, unit: "mm", default: 15 },
    { key: "show", label: "Display", min: 0, max: 1, step: 1, default: 0, options: [{ value: 0, label: "As measured" }, { value: 1, label: "Bowditch-adjusted" }] },
  ],
  compute: (p) => {
    const t = traverse(p);
    return { mis: t.mis, P: t.P, prec: t.prec, angMis: t.angMis };
  },
  outputs: [
    { key: "angMis", label: "Accumulated angular error", unit: "″", digits: 0 },
    { key: "mis", label: "Linear misclosure", unit: "m", digits: 3 },
    { key: "prec", label: "Precision", format: (v) => (Number.isFinite(v) ? `1 in ${Math.round(v).toLocaleString("en-IN")}` : "perfect"), tone: (v) => (v >= 10000 ? "ok" : v >= 5000 ? "warn" : "crit") },
    { key: "P", label: "Perimeter", unit: "m", digits: 1 },
  ],
  caption: "Bowditch: each leg's latitude and departure are corrected in proportion to its length — distributing the misclosure along the traverse.",
  v3: { viewH: 266 },
  render: (p) => {
    const t = traverse(p);
    const k = 1.04;
    const X = (x: number) => 18 + (x + 20) * k;
    const Y = (y: number) => 244 - y * k;
    // Errors are exaggerated for visibility: ×400, stepped down only when the drawn lines would run under the legend box
    // (x 258–394, y 22–134) or off the stage. Display only; every readout uses the true values.
    const exagBy = (ex: number) => (arr: [number, number][]) => arr.map(([x, y], i): [number, number] => [X(V[i % V.length][0] + (x - V[i % V.length][0]) * ex), Y(V[i % V.length][1] + (y - V[i % V.length][1]) * ex)]);
    const clear = (pl: [number, number][]) =>
      pl.every(([x, y], i) => {
        if (x < 14 || x > 386 || y < 14 || y > 252) return false;
        if (i === 0) return true;
        const [x0, y0] = pl[i - 1];
        for (let f = 0; f <= 1; f += 0.02) {
          const sx = x0 + (x - x0) * f;
          const sy = y0 + (y - y0) * f;
          if (sx > 258 && sy > 20 && sy < 134) return false;
        }
        return true;
      });
    const ex = [400, 300, 200, 150, 100, 50].find((e) => clear(exagBy(e)(t.pts)) && clear(exagBy(e)(t.cor))) ?? 25;
    const meas = exagBy(ex)(t.pts);
    const cor = exagBy(ex)(t.cor);
    const truth = [...V, V[0]].map(([x, y]): [number, number] => [X(x), Y(y)]);
    const adj = !!p.show;
    const line = adj ? cor : meas;
    const ends = meas;
    // Station letters sit just inside the drawn corner, pulled toward the traverse's centre, so none runs off the stage.
    const cx = V.reduce((a, v) => a + v[0], 0) / V.length;
    const cy = V.reduce((a, v) => a + v[1], 0) / V.length;
    const lab = V.map(([x, y]): [number, number, "start" | "middle" | "end"] => {
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.hypot(dx, dy) || 1;
      const ox = (-dx / d) * 26;
      const oy = (dy / d) * 26;
      return [X(x) + ox, Y(y) + oy + 6, "middle"];
    });
    return (
      <g>
        <defs>
          <clipPath id="u8bow-clip">
            <rect x={0} y={0} width={400} height={266} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#u8bow-clip)">
          <rect x={0} y={0} width={400} height={266} style={{ fill: U.light }} />
        </g>
        <polygon points={polyline(truth)} style={{ fill: "#FFFFFF", stroke: INK3 }} strokeWidth={1.5} strokeLinejoin="round" />
        <polyline points={polyline(line)} fill="none" data-state={adj ? "safe" : "unsafe"} style={{ stroke: adj ? OK : BAD }} strokeWidth={2} strokeLinejoin="round" />
        {!adj && <line x1={ends[ends.length - 1][0]} y1={ends[ends.length - 1][1]} x2={ends[0][0]} y2={ends[0][1]} style={{ stroke: ON_LIGHT }} strokeWidth={2} strokeDasharray="4 3" />}
        {V.map(([x, y], i) => (
          <Dot key={i} x={X(x)} y={Y(y)} ring={i === 0} fill={ON_LIGHT} />
        ))}
        {lab.map(([x, y, a], i) => (
          <T key={i} x={x} y={y} anchor={a} fill={ON_LIGHT} weight={700}>
            {String.fromCharCode(65 + i)}
          </T>
        ))}
        <g transform="translate(6 0)">
        <rect x={256} y={26} width={128} height={106} rx={8} style={{ fill: "#FFFFFF", stroke: INK3 }} strokeWidth={1.5} />
        <g opacity={adj ? 1 : 0.45}>
          <line x1={266} y1={42} x2={286} y2={42} data-state="safe" style={{ stroke: OK }} strokeWidth={2} />
          <T x={376} y={48} anchor="end" fill={ON_LIGHT}>
            Adjusted
          </T>
        </g>
        <g opacity={adj ? 0.45 : 1}>
          <line x1={266} y1={67} x2={286} y2={67} data-state="unsafe" style={{ stroke: BAD }} strokeWidth={2} />
          <T x={376} y={73} anchor="end" fill={ON_LIGHT}>
            Measured
          </T>
        </g>
        <g opacity={adj ? 0.45 : 1}>
          <line x1={266} y1={92} x2={286} y2={92} style={{ stroke: ON_LIGHT }} strokeWidth={2} strokeDasharray="4 3" />
          <T x={376} y={98} anchor="end" fill={ON_LIGHT}>
            Misclosure
          </T>
        </g>
        <rect x={266} y={113} width={20} height={12} style={{ fill: U.light, stroke: INK3 }} strokeWidth={1.5} />
        <T x={376} y={124} anchor="end" fill={ON_LIGHT}>
          True
        </T>
        </g>
        <T x={376} y={234} anchor="end" fill={ON_LIGHT}>
          {`Errors ×${ex}`}
        </T>
      </g>
    );
  },
};

/* ---------------- Weisbach triangle ---------------- */

export const weisbachSim: SimDef = {
  id: "u8-weisbach",
  // §5.9: the objective's variables come first in the readout rows.
  primary: ["err", "beta"],
  title: "Shaft plumbing — Weisbach triangle error control",
  params: [
    { key: "c", label: "Wire separation W₁W₂", min: 1, max: 6, step: 0.1, unit: "m", default: 3 },
    { key: "b", label: "Instrument to near wire", min: 0.5, max: 10, step: 0.1, unit: "m", default: 4 },
    { key: "al", label: "Measured Weisbach angle α", min: 10, max: 3600, step: 10, unit: "″", default: 300 },
    { key: "d", label: "Angle measuring error", min: 0.5, max: 10, step: 0.5, unit: "″", default: 2 },
  ],
  compute: (p) => {
    const beta = (p.b / p.c) * p.al;
    const err = (p.b / p.c) * p.d;
    return { beta, err, ratio: p.b / p.c, ok: p.al <= 3600 && err <= 1 ? 1 : 0 };
  },
  outputs: [
    { key: "beta", label: "Angle at far wire β = (b/c)·α", unit: "″", digits: 0 },
    { key: "ratio", label: "b / c", digits: 2, tone: (v) => (v <= 0.5 ? "ok" : "warn") },
    { key: "err", label: "Error in far-wire angle β", unit: "″", digits: 2, tone: (v) => (v <= 1 ? "ok" : v <= 3 ? "warn" : "crit") },
  ],
  caption: "Sine rule with small angles: β ≈ (b/c)·α, so any error in α is multiplied by b/c. Keep the instrument close to the near wire and the wires far apart.",
  // v3.2 redraw: instrument, near wire, b/c dimension row and shaft keep their lesson-pin places.
  v3: { viewH: 250, formula: () => "\\beta \\approx \\dfrac{b}{c}\\,\\alpha" },
  handles: [{ key: "b", axis: "x", at: (p) => [360 - p.c * 22 - p.b * 22, 167], toValue: (x, p) => (360 - p.c * 22 - x) / 22, color: "#F59E0B" }],
  render: (p, o) => {
    const k = 22;
    const y = 105;
    const xW2 = 360;
    const xW1 = xW2 - p.c * k;
    const xC = xW1 - p.b * k;
    const off = clamp(p.al / 60, 2, 50);
    const cx = (xW1 + xW2) / 2;
    const r = p.c * (k / 2) + 8;
    const state = o.ok ? "safe" : "unsafe";
    const instrEnd = Math.min(xC + 10, cx - r - 17);
    const instrRight = instrEnd - 124 >= 24;
    return (
      <g>
        <defs>
          <clipPath id="u8wb-clip">
            <rect x={0} y={0} width={400} height={250} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#u8wb-clip)">
          <rect x={0} y={0} width={400} height={250} style={{ fill: GREYS.light }} />
        </g>
        <T x={24} y={44} fill={ON_LIGHT}>
          Rock
        </T>
        <circle cx={cx} cy={y} r={r + 7} style={{ fill: GREYS.mid, stroke: GREYS.deep }} strokeWidth={1.5} />
        <circle cx={cx} cy={y} r={r} style={{ fill: U.light }} />
        <T x={cx - r - 14} y={50} anchor="end" fill={ON_LIGHT}>
          Shaft
        </T>
        <line x1={xC} y1={y} x2={xW1} y2={y} style={{ stroke: ON_LIGHT }} strokeWidth={2} strokeLinecap="round" />
        <line x1={xC} y1={y} x2={xW2} y2={y - off} style={{ stroke: ON_LIGHT }} strokeWidth={2} strokeLinecap="round" />
        <line x1={xW1} y1={y} x2={xW2} y2={y - off} data-state={state} style={{ stroke: ON_LIGHT }} strokeWidth={2} strokeLinecap="round" />
        <Dot x={xW1} y={y} fill={ON_LIGHT} />
        <Dot x={xW2} y={y - off} fill={ON_LIGHT} />
        <polygon points={`${xC - 10},${y + 12} ${xC + 10},${y + 12} ${xC},${y - 10}`} style={{ fill: U.deep, stroke: INK }} strokeWidth={2} strokeLinejoin="round" />
        <T x={xW1 + 6} y={y + 34} fill={ON_LIGHT}>
          W₁
        </T>
        <T x={xW2} y={y - off - 14} anchor="middle" fill={ON_LIGHT}>
          W₂
        </T>
        <T x={instrRight ? instrEnd : 24} y={78} anchor={instrRight ? "end" : "start"} fill={ON_LIGHT}>
          Instrument C
        </T>
        <g style={{ stroke: GREYS.deep }} strokeWidth={1.5} strokeLinecap="round">
          <line x1={xC} y1={167} x2={xW2} y2={167} />
          {[xC, xW1, xW2].map((x) => (
            <line key={x} x1={x} y1={161} x2={x} y2={173} />
          ))}
        </g>
        <SvgTex x={(xC + xW1) / 2} y={210} tex="b" anchor="middle" color={ON_LIGHT} />
        <SvgTex x={(xW1 + xW2) / 2} y={210} tex="c" anchor="middle" color={ON_LIGHT} />
      </g>
    );
  },
};

/* ---------------- Comminution: Bond / Rittinger / Kick ---------------- */

export function bond(p: Record<string, number>) {
  const F = p.F * 1000;
  const W = 10 * p.Wi * (1 / Math.sqrt(p.P) - 1 / Math.sqrt(F));
  return { W, power: W * p.tph, rr: F / p.P };
}

export const bondSim: SimDef = {
  id: "u8-bond",
  title: "Comminution energy — Bond's third theory",
  params: [
    { key: "F", label: "Feed size F80", min: 2, max: 200, step: 1, unit: "mm", default: 100 },
    { key: "P", label: "Product size P80", min: 50, max: 5000, step: 5, unit: "µm", default: 150 },
    { key: "Wi", label: "Bond work index", min: 5, max: 25, step: 0.5, unit: "kWh/t", default: 14 },
    { key: "tph", label: "Throughput", min: 50, max: 2000, step: 10, unit: "t/h", default: 500 },
  ],
  compute: (p) => bond(p),
  outputs: [
    { key: "W", label: "Specific energy", unit: "kWh/t", digits: 2 },
    { key: "power", label: "Mill power", unit: "kW", digits: 0, tone: (v) => (v > 8000 ? "warn" : "ok") },
    { key: "rr", label: "Reduction ratio F80/P80", digits: 0 },
  ],
  caption: "Rittinger (E ∝ new surface, 1/x) suits fine grinding; Bond (E ∝ 1/√x) suits coarse grinding and secondary or tertiary crushing; Kick (E ∝ log ratio) suits primary crushing.",
  animated: true,
  v3: { viewH: 250, formula: () => "W = 10\\,W_i\\left(\\frac{1}{\\sqrt{P_{80}}}-\\frac{1}{\\sqrt{F_{80}}}\\right)" },
  handles: [
    { key: "F", axis: "x", at: (p) => [30 + ((Math.log10(p.F * 1000) - 1) / (Math.log10(300000) - 1)) * 340, 40], toValue: (x) => Math.pow(10, 1 + ((x - 30) / 340) * (Math.log10(300000) - 1)) / 1000, color: "#0F172A" },
    { key: "P", axis: "x", at: (p) => [30 + ((Math.log10(p.P) - 1) / (Math.log10(300000) - 1)) * 340, 40], toValue: (x) => Math.pow(10, 1 + ((x - 30) / 340) * (Math.log10(300000) - 1)), color: "#3B82F6" },
  ],
  render: (p, o, t) => {
    const lx = (um: number) => 30 + ((Math.log10(um) - 1) / (Math.log10(300000) - 1)) * 340;
    const xF = lx(p.F * 1000);
    const xP = lx(p.P);
    const close = Math.abs(xF - xP) < 64;
    const cx = 90;
    const cy = 165;
    const R = 38;
    const bar = clamp(o.W / 32, 0, 1) * 68;
    const ticks: [number, string][] = [
      [100, "100 µm"],
      [1000, "1 mm"],
      [10000, "10 mm"],
      [100000, "100 mm"],
    ];
    return (
      <g>
        <defs>
          <clipPath id="u8bond-clip">
            <rect x={0} y={0} width={400} height={250} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#u8bond-clip)">
          <rect x={0} y={cy + R} width={400} height={250 - cy - R} style={{ fill: GREYS.light }} />
        </g>
        <rect x={30} y={30} width={340} height={20} rx={10} style={{ fill: BU.light, stroke: BINK3 }} strokeWidth={1.5} />
        {ticks.map(([u, l]) => (
          <g key={u}>
            <line x1={lx(u)} y1={50} x2={lx(u)} y2={54} style={{ stroke: BINK3 }} strokeWidth={1.5} strokeLinecap="round" />
            <T3 x={lx(u)} y={80} anchor="middle">
              {l}
            </T3>
          </g>
        ))}
        {Math.abs(xF - xP) > 16 && <Arrow3 x1={xF} y1={96} x2={xP + (xF > xP ? 6 : -6)} y2={96} color={BU.deep} />}
        <T3 x={xF} y={118} anchor="middle" fill={BINK} weight={700}>
          F80
        </T3>
        <T3 x={xP} y={close ? 140 : 118} anchor="middle" fill={BINK} weight={700}>
          P80
        </T3>
        <circle cx={cx} cy={cy} r={R} style={{ fill: GREYS.light, stroke: BINK }} strokeWidth={2.5} />
        <circle cx={cx} cy={cy} r={R - 7} style={{ fill: BU.light }} />
        <path
          d={`M${cx + (R - 7) * Math.cos(0.35)} ${cy + (R - 7) * Math.sin(0.35)} A${R - 7} ${R - 7} 0 0 1 ${cx + (R - 7) * Math.cos(2.5)} ${cy + (R - 7) * Math.sin(2.5)} Z`}
          transform={`rotate(-25 ${cx} ${cy})`}
          style={{ fill: GREYS.mid }}
        />
        <g transform={`rotate(${((t * 40) % 360).toFixed(0)} ${cx} ${cy})`}>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <rect key={a} x={cx - 2.5} y={cy - R + 5} width={5} height={7} style={{ fill: GREYS.deep }} transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
        </g>
        <T3 x={148} y={cy - 4} fill={BINK} weight={700}>
          Ball mill
        </T3>
        <T3 x={148} y={cy + 20}>
          Shell
        </T3>
        <rect x={344} y={124} width={32} height={72} rx={4} style={{ fill: "none", stroke: BINK3 }} strokeWidth={1.5} />
        <rect x={347} y={193 - bar} width={26} height={bar} rx={2} style={{ fill: BU.mid }} />
        <T3 x={376} y={222} anchor="end" fill={BON} weight={700}>
          Energy
        </T3>
      </g>
    );
  },
};

/* ---------------- Coal washability ---------------- */

const FRACS = [
  { lo: 1.3, hi: 1.4, m: 10, a: 8 },
  { lo: 1.4, hi: 1.45, m: 12, a: 13 },
  { lo: 1.45, hi: 1.5, m: 14, a: 17 },
  { lo: 1.5, hi: 1.55, m: 13, a: 21 },
  { lo: 1.55, hi: 1.6, m: 11, a: 26 },
  { lo: 1.6, hi: 1.7, m: 12, a: 32 },
  { lo: 1.7, hi: 1.8, m: 8, a: 40 },
  { lo: 1.8, hi: 1.9, m: 6, a: 50 },
  { lo: 1.9, hi: 2.4, m: 14, a: 70 },
];

export function wash(p: Record<string, number>) {
  let y = 0;
  let ya = 0;
  for (const f of FRACS) {
    // fraction of this density band reporting to floats (ideal partition = density below cut-point)
    const mid = (f.lo + f.hi) / 2;
    let part: number;
    if (p.Ep <= 0.001) part = Math.max(0, Math.min(1, (p.rho - f.lo) / (f.hi - f.lo)));
    else part = 1 / (1 + Math.exp((1.0986 * (mid - p.rho)) / p.Ep));
    y += f.m * part;
    ya += f.m * f.a * part;
  }
  const headA = FRACS.reduce((s, f) => s + f.m * f.a, 0) / 100;
  let ngm = 0;
  for (const f of FRACS) {
    const lo = Math.max(f.lo, p.rho - 0.1);
    const hi = Math.min(f.hi, p.rho + 0.1);
    if (hi > lo) ngm += (f.m * (hi - lo)) / (f.hi - f.lo);
  }
  const cleanAsh = y > 0 ? ya / y : 0;
  const rejAsh = 100 - y > 0 ? (headA * 100 - ya) / (100 - y) : 0;
  const cls = ngm < 7 ? 0 : ngm < 10 ? 1 : ngm < 15 ? 2 : ngm < 20 ? 3 : ngm < 25 ? 4 : 5;
  return { y, cleanAsh, rejAsh, ngm, cls, headA };
}

const DIFF = ["Simple", "Moderately difficult", "Difficult", "Very difficult", "Exceedingly difficult", "Formidable"];

export const washSim: SimDef = {
  id: "u8-wash",
  title: "Coal washability — cut-point, yield, ash and misplacement",
  params: [
    { key: "rho", label: "Separation density (cut-point)", min: 1.4, max: 1.9, step: 0.01, unit: "g/cc", default: 1.7 },
    { key: "Ep", label: "Separator probable error Ep", min: 0, max: 0.15, step: 0.01, default: 0 },
  ],
  compute: (p) => wash(p),
  outputs: [
    { key: "y", label: "Clean coal yield", unit: "%", digits: 1 },
    { key: "cleanAsh", label: "Clean coal ash", unit: "%", digits: 1, tone: (v) => (v <= 17 ? "ok" : "warn") },
    { key: "rejAsh", label: "Rejects ash", unit: "%", digits: 1 },
    { key: "ngm", label: "Material within ±0.1 of the cut", unit: "%", digits: 1 },
    { key: "cls", label: "Ease of washing (illustrative)", format: (v) => DIFF[v], tone: (v) => (v <= 1 ? "ok" : v <= 3 ? "warn" : "crit") },
  ],
  caption: "Illustrative float–sink data for a high-ash coal (head ash ≈ 30 %). Ep = 0 is an ideal separator; a larger Ep blurs the cut and misplaces material.",
  v3: { viewH: 300 },
  render: (p, o) => {
    const cum: [number, number][] = [];
    let m = 0;
    let ma = 0;
    for (const f of FRACS) {
      m += f.m;
      ma += f.m * f.a;
      cum.push([ma / m, m]);
    }
    const sx = (a: number) => 40 + (a / 35) * 340;
    const sy = (yv: number) => 204 - yv * 1.9;
    const line = cum.map(([a, yv]) => `${sx(a).toFixed(1)},${sy(yv).toFixed(1)}`).join(" ");
    const area = `${sx(0)},${sy(0)} ${line} ${sx(cum[cum.length - 1][0])},${sy(0)}`;
    const met = o.cleanAsh <= 17;
    const ox = sx(clamp(o.cleanAsh, 0, 35));
    return (
      <g>
        <rect x={sx(0)} y={sy(100)} width={sx(17) - sx(0)} height={sy(0) - sy(100)} style={{ fill: GREYS.light }} opacity={0.35} />
        <polygon points={area} style={{ fill: BU.light }} />
        <WAxes x={40} y={14} w={340} h={190} />
        <polyline points={line} fill="none" style={{ stroke: BU.ink }} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {cum.map(([a, yv], i) => (
          <circle key={i} cx={sx(a)} cy={sy(yv)} r={3} style={{ fill: BU.ink }} />
        ))}
        <line x1={sx(17)} x2={sx(17)} y1={sy(0)} y2={sy(100)} style={{ stroke: INK3 }} strokeWidth={1.5} strokeDasharray="5 4" />
        <g data-state={met ? "safe" : "unsafe"}>
          <circle cx={ox} cy={sy(o.y)} r={wpx(8)} fill="none" style={{ stroke: INK }} strokeWidth={1.5} />
          <circle cx={ox} cy={sy(o.y)} r={wpx(4)} style={{ fill: met ? W_OK : W_BAD, stroke: INK }} strokeWidth={1.5} />
        </g>
        <T x={52} y={42}>
          Yield %
        </T>
        <T x={376} y={232} anchor="end">
          Cumulative ash of floats (%)
        </T>
        <line x1={40} x2={62} y1={258} y2={258} style={{ stroke: BU.ink }} strokeWidth={2} strokeLinecap="round" />
        <T x={68} y={264}>
          Float–sink curve
        </T>
        <line x1={218} x2={240} y1={258} y2={258} style={{ stroke: INK3 }} strokeWidth={1.5} strokeDasharray="5 4" />
        <T x={246} y={264}>
          Ash target
        </T>
      </g>
    );
  },
};

/* ---------------- Earth leakage & restricted neutral ---------------- */

export function earth(p: Record<string, number>) {
  const vph = p.V / Math.sqrt(3);
  const If = vph / (p.Rn + p.Rf + p.Re);
  const Vt = If * p.Re;
  const tripped = If * 1000 >= p.trip ? 1 : 0;
  return { vph, If, Vt, tripped, Rreq: vph / 0.75 - p.Rf - p.Re };
}

export const earthSim: SimDef = {
  id: "u8-earth",
  // §5.9: the objective's variables come first in the readout rows.
  primary: ["If", "tripped"],
  title: "Earth fault on a UG feeder — restricted neutral & earth-leakage relay",
  params: [
    { key: "V", label: "System voltage", min: 550, max: 3300, step: 1, default: 550, options: [550, 1100, 3300].map((v) => ({ value: v, label: `${v} V` })) },
    { key: "Rn", label: "Neutral earthing resistor", min: 0, max: 3000, step: 1, unit: "Ω", default: 0 },
    { key: "Rf", label: "Fault resistance", min: 0.5, max: 50, step: 0.5, unit: "Ω", default: 2 },
    { key: "Re", label: "Frame-to-earth conductor resistance", min: 0.1, max: 5, step: 0.1, unit: "Ω", default: 1 },
    { key: "trip", label: "Earth-leakage relay setting", min: 50, max: 1000, step: 25, unit: "mA", default: 300 },
  ],
  compute: (p) => earth(p),
  outputs: [
    { key: "If", label: "Earth-fault current", unit: "A", digits: 3, tone: (v) => (v <= 0.75 ? "ok" : "crit") },
    { key: "Vt", label: "Touch voltage on frame", unit: "V", digits: 2, tone: (v) => (v > 50 ? "crit" : v > 25 ? "warn" : "ok") },
    { key: "tripped", label: "Relay", format: (v) => (v ? "TRIPS — supply isolated" : "Does not trip!"), tone: (v) => (v ? "ok" : "crit") },
    { key: "Rreq", label: "Resistor for 750 mA limit", unit: "Ω", digits: 0 },
  ],
  caption: "CEA Regulation 102 limits earth-fault current to 750 mA on 250–1100 V underground systems; as a rule of relay setting, the pick-up should sit below the fault current the resistor allows.",
  v3: { viewH: 250 },
  render: (_p, o) => {
    const tripped = o.tripped > 0;
    const hot = o.Vt > 50;
    const bolt = tripped ? EINK2 : EBAD;
    return (
      <g>
        <defs>
          <clipPath id="u8earth-clip">
            <rect x={0} y={0} width={400} height={250} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#u8earth-clip)">
          <rect x={0} y={190} width={400} height={60} style={{ fill: EGREYS.light }} />
        </g>
        <ET x={24} y={222} fill={EON_LIGHT} weight={700}>
          Earth
        </ET>
        <line x1={0} y1={190} x2={400} y2={190} style={{ stroke: EINK3 }} strokeWidth={1.5} />
        <path d="M60 94 L60 120 M60 164 L60 190" fill="none" style={{ stroke: EINK }} strokeWidth={2} strokeLinecap="round" />
        <rect x={50} y={120} width={20} height={44} rx={3} style={{ fill: _p.Rn > 0 ? EU.mid : EGREYS.light, stroke: EINK3 }} strokeWidth={1.5} />
        <ET x={82} y={148}>
          {_p.Rn > 0 ? "Resistor" : "Solid link"}
        </ET>
        <path d="M96 72 L250 72 L250 40 L300 40" fill="none" style={{ stroke: EINK }} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <ET x={110} y={62}>
          Phase
        </ET>
        <circle cx={50} cy={72} r={24} style={{ fill: EU.light, stroke: EINK }} strokeWidth={2} />
        <circle cx={74} cy={72} r={24} style={{ fill: EU.mid, stroke: EINK }} strokeWidth={2} />
        <ET x={100} y={38}>
          Transformer
        </ET>
        <rect x={284} y={58} width={92} height={62} rx={8} data-state={hot ? "unsafe" : "safe"} style={{ fill: hot ? EBAD_LIGHT : EU.light, stroke: EINK }} strokeWidth={2} />
        <ET x={330} y={96} anchor="middle" fill={EON_LIGHT} weight={700}>
          Motor
        </ET>
        <path d="M300 40 L294 47 L306 51 L300 58" fill="none" data-state={tripped ? "safe" : "unsafe"} style={{ stroke: bolt }} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <ET x={318} y={44}>
          Fault
        </ET>
        <line x1={350} y1={120} x2={350} y2={190} style={{ stroke: EINK }} strokeWidth={2} strokeLinecap="round" />
        <circle cx={350} cy={150} r={7} style={{ fill: EU.light, stroke: EINK3 }} strokeWidth={1.5} />
        <ET x={340} y={176} anchor="end">
          Frame earth
        </ET>
        <path d="M220 115 L270 115 L270 150 L343 150" fill="none" style={{ stroke: EINK3 }} strokeWidth={1.5} strokeDasharray="5 5" strokeLinejoin="round" />
        <rect x={160} y={98} width={60} height={34} rx={6} data-state={tripped ? "safe" : "unsafe"} style={{ fill: tripped ? EOK_LIGHT : EBAD_LIGHT, stroke: EINK }} strokeWidth={2} />
        <ET x={196} y={156} anchor="start">
          Relay
        </ET>
      </g>
    );
  },
};

/* ---------------- Koepe friction winder ---------------- */

export function koepe(p: Record<string, number>) {
  const g = 9.81;
  const M1 = p.skip + p.Q + p.rope;
  const M2 = p.skip + p.rope;
  const T1 = M1 * (g + p.a);
  const T2 = M2 * (g - p.a);
  const lim = Math.exp(p.mu * (p.wrap * Math.PI) / 180);
  const ratio = T1 / T2;
  const amax = (g * (lim * M2 - M1)) / (M1 + lim * M2);
  return { T1, T2, ratio, lim, margin: lim / ratio, amax };
}

export const koepeSim: SimDef = {
  id: "u8-koepe",
  // §5.9: the objective's variables come first in the readout rows.
  primary: ["margin", "ratio"],
  title: "Koepe friction winder — rope slip check",
  params: [
    { key: "Q", label: "Payload", min: 5, max: 40, step: 1, unit: "t", default: 20 },
    { key: "skip", label: "Skip (conveyance) mass", min: 10, max: 40, step: 1, unit: "t", default: 20 },
    { key: "rope", label: "Rope mass per side (balanced)", min: 5, max: 20, step: 1, unit: "t", default: 10 },
    { key: "a", label: "Acceleration / braking", min: 0, max: 1.5, step: 0.05, unit: "m/s²", default: 0.8 },
    { key: "mu", label: "Tread friction μ", min: 0.15, max: 0.35, step: 0.01, default: 0.25 },
    { key: "wrap", label: "Angle of wrap", min: 180, max: 200, step: 20, default: 180, options: [{ value: 180, label: "180°" }, { value: 200, label: "200° (more wrap)" }] },
  ],
  compute: (p) => koepe(p),
  outputs: [
    { key: "ratio", label: "T₁ / T₂", digits: 3 },
    { key: "lim", label: "Limit e^(μθ)", digits: 3 },
    { key: "margin", label: "Slip margin e^(μθ) / (T₁/T₂)", digits: 2, tone: (v) => (v >= 1.1 ? "ok" : v >= 1 ? "warn" : "crit") },
    { key: "amax", label: "Max a before slip", unit: "m/s²", digits: 2 },
  ],
  caption: "No slip while T₁/T₂ ≤ e^(μθ). Check the ratio while accelerating and braking, not just at rest.",
  animated: true,
  // v3.2 redraw: wheel, tight-side rope, loaded skip and tail rope keep their lesson-pin places.
  v3: { viewH: 262 },
  render: (p, o, t) => {
    const cx = 220;
    const cy = 64;
    const r = 45;
    const slip = o.margin < 1;
    const tr = Math.sin(t * 0.6) * 8;
    const lx = cx - r;
    const rx = cx + r;
    const yL = 216 + tr;
    const yR = 186 - tr;
    return (
      <g>
        <clipPath id="koepe-clip">
          <rect x={0} y={0} width={400} height={262} rx={12} />
        </clipPath>
        <g clipPath="url(#koepe-clip)">
          <rect x={0} y={112} width={400} height={150} style={{ fill: GREYS.light }} />
          <rect x={120} y={112} width={236} height={138} style={{ fill: "var(--surface)" }} />
        </g>
        <path d={`M 130 112 L 195 24 M 300 112 L 245 24`} fill="none" style={{ stroke: INK3 }} strokeWidth={1.5} />
        <line x1={lx} y1={cy} x2={lx} y2={170 + tr} style={{ stroke: GREYS.deep }} strokeWidth={2} />
        <line x1={rx} y1={cy} x2={rx} y2={146 - tr} style={{ stroke: GREYS.deep }} strokeWidth={2} />
        <circle cx={cx} cy={cy} r={r} style={{ fill: U.light, stroke: U.ink }} strokeWidth={2} />
        <g data-state={slip ? "unsafe" : "safe"}>
          <circle cx={cx} cy={cy} r={41} fill="none" style={{ stroke: slip ? W_BAD : W_OK }} strokeWidth={5} />
        </g>
        <g transform={`rotate(${((t * (slip ? 160 : 60)) % 360).toFixed(0)} ${cx} ${cy})`}>
          {[0, 60, 120].map((a) => (
            <line key={a} x1={cx - 24} y1={cy} x2={cx + 24} y2={cy} style={{ stroke: INK3 }} strokeWidth={1.5} transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
        </g>
        <circle cx={cx} cy={cy} r={8} style={{ fill: GREYS.mid, stroke: INK3 }} strokeWidth={1.5} />
        <rect x={lx - 22} y={170 + tr} width={44} height={46} rx={3} style={{ fill: U.mid, stroke: INK3 }} strokeWidth={1.5} />
        <rect x={rx - 22} y={146 - tr} width={44} height={40} rx={3} style={{ fill: GREYS.light, stroke: INK3 }} strokeWidth={1.5} />
        <path d={`M ${lx} ${yL} Q ${(lx + rx) / 2} 226.5 ${rx} ${yR}`} fill="none" style={{ stroke: INK3 }} strokeWidth={1.5} strokeDasharray="5 4" />
        {/* T₁ leader to the tight-side rope; lesson pin 2 (153,135) sits on it whatever the rope does */}
        <line x1={52} x2={120} y1={135} y2={135} style={{ stroke: ON_LIGHT }} strokeWidth={1.5} />
        <line x1={120} x2={lx - 3} y1={135} y2={135} style={{ stroke: INK3 }} strokeWidth={1.5} />
        <T x={26} y={141} fill={ON_LIGHT}>
          T₁
        </T>
        <T x={296} y={132} fill={INK}>
          T₂
        </T>
        <T x={278} y={52}>
          Wheel
        </T>
        <T x={26} y={206} fill={ON_LIGHT}>
          Loaded
        </T>
        <T x={296} y={176}>
          Empty
        </T>
        <T x={232} y={232}>
          Tail rope
        </T>
        <T x={26} y={232} fill={ON_LIGHT}>
          Host rock
        </T>
      </g>
    );
  },
};

export const U8_SIMS = [bowditchSim, weisbachSim, bondSim, washSim, earthSim, koepeSim];

/** Stokes terminal velocity (m/s) for diameter d (m), densities kg/m³, viscosity Pa·s. */
export function stokes(d: number, rs: number, rf: number, mu: number): number {
  return (9.81 * d * d * (rs - rf)) / (18 * mu);
}

