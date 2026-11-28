import type { SimDef } from "@/lib/types";
import { clamp, rad } from "@/components/sim/svg";
import { T, INK, INK3, ON_LIGHT, GREYS, U, OK_LIGHT } from "@/components/sim/v3";
import * as F3 from "@/components/sim/v3";

/* ---------------- Access selection: adit vs incline vs shaft ---------------- */

// Depth → stage y. Legacy scale (170 per 900 m from the surface at y 40) down to 250 m, so the lesson pins at the
// default depth stay put; deeper seams compress so the seam never drops below y 128 into the capex bars (y 148+).
const ACC_KNEE = 250;
const ACC_K = (128 - (40 + (ACC_KNEE * 170) / 900)) / (900 - ACC_KNEE);
const accY = (D: number) => (D <= ACC_KNEE ? 40 + (D * 170) / 900 : 40 + (ACC_KNEE * 170) / 900 + (D - ACC_KNEE) * ACC_K);
const accD = (y: number) => {
  const yk = 40 + (ACC_KNEE * 170) / 900;
  return y <= yk ? ((y - 40) * 900) / 170 : ACC_KNEE + (y - yk) / ACC_K;
};

export const accessSim: SimDef = {
  id: "u2-access",
  // §5.9: the objective's variables come first in the readout rows.
  primary: ["best", "shaft"],
  title: "Access trade-off — adit, incline or shaft",
  params: [
    { key: "D", label: "Seam depth below portal", min: 50, max: 900, step: 10, unit: "m", default: 250 },
    { key: "ang", label: "Incline gradient (belt)", min: 8, max: 16, step: 0.5, unit: "°", default: 14 },
    { key: "P", label: "Target output", min: 0.5, max: 10, step: 0.5, unit: "Mtpa", default: 3 },
    { key: "hill", label: "Topography", min: 0, max: 1, step: 1, default: 0, options: [{ value: 0, label: "Flat (seam below valley)" }, { value: 1, label: "Hilly (seam above valley floor)" }] },
  ],
  compute: (p) => {
    const L = p.D / Math.sin(rad(p.ang));
    const incline = 0.08 * L + 1.5 * p.P; // ₹ crore: drivage+belt per metre + belt drive per Mtpa
    const shaft = 25 + 0.25 * p.D + 4 * p.P; // headgear/winder fixed + sinking/lining per metre + winding capacity
    const adit = p.hill ? 0.05 * 600 + 1.2 * p.P : Infinity;
    const best = p.hill ? 0 : incline <= shaft ? 1 : 2;
    return { L, incline, shaft, adit, best };
  },
  outputs: [
    { key: "L", label: "Incline length", unit: "m", digits: 0 },
    { key: "incline", label: "Incline capex", unit: "₹ cr", digits: 0 },
    { key: "shaft", label: "Shaft capex", unit: "₹ cr", digits: 0 },
    { key: "best", label: "Preferred access", format: (v) => ["ADIT (drift from hillside)", "INCLINE (belt conveyor)", "VERTICAL SHAFT (winding)"][v], tone: () => "ok" },
  ],
  caption: "Indicative cost model (₹ crore): incline ≈ 0.08/m + belt drives; shaft ≈ fixed headgear + 0.25/m sinking & lining + winding capacity. Adit only where the seam outcrops above drainage.",
  handles: [{ key: "D", axis: "y", at: (p) => [372, accY(p.D) + 3], toValue: (y) => accD(y - 3), color: "#0F172A" }],
  // §5.6d redraw (v3.2): legacy frame kept (surface y 40, scale 170/900 to 250 m then compressed, shaft x 324, bars at y 148) so the four pins stay put.
  v3: { viewH: 250 },
  render: (p, o) => {
    const surf = 40;
    const yS = accY(p.D);
    const xShaft = 324;
    const xEnd = 270;
    const tan = Math.tan(rad(p.ang));
    const xStart = xEnd - (yS - surf) / tan;
    const hill = p.hill === 1;
    const ground = hill ? "M0 100 L120 100 L220 15 L400 15 L400 250 L0 250 Z" : `M0 ${surf} H400 V250 H0 Z`;
    const best = o.best;
    const yAt = (x: number) => yS - (xEnd - x) * tan;
    const x0 = Math.max(xStart, 0);
    const y0 = xStart < 0 ? yAt(0) : surf;
    const adit0 = clamp(120 + (100 - yS) / 0.85, 24, 220);
    const bars = [
      { label: "Incline", v: o.incline, on: best === 1 },
      { label: "Shaft", v: o.shaft, on: best === 2 },
      ...(hill ? [{ label: "Adit", v: o.adit, on: best === 0 }] : []),
    ];
    const max = Math.max(...bars.map((b) => b.v));
    const seamY = yS + 28 <= 221 ? yS + 28 : yS - 30;
    return (
      <g>
        <defs>
          <clipPath id="u2acc-clip">
            <rect x={12} y={12} width={376} height={226} rx={12} />
          </clipPath>
          <clipPath id="u2acc-gnd">
            <path d={ground} />
          </clipPath>
        </defs>
        <g clipPath="url(#u2acc-clip)">
          <g clipPath="url(#u2acc-gnd)">
            <rect x={0} y={0} width={400} height={250} fill={GREYS.light} />
            <rect x={0} y={yS + 6} width={400} height={250 - yS} fill={GREYS.mid} />
          </g>
          <path d={hill ? "M0 100 L120 100 L220 15 L400 15" : `M0 ${surf} H400`} fill="none" style={{ stroke: INK3 }} strokeWidth={1.5} />
        </g>
        {bars.map((b, i) => (
          <g key={b.label}>
            <rect x={100} y={148 + i * 28} width={(140 * b.v) / max} height={20} rx={4} data-state={b.on ? "safe" : undefined} fill={b.on ? OK_LIGHT : U.mid} />
            <T x={28} y={148 + i * 28 + 15} fill={ON_LIGHT}>
              {b.label}
            </T>
          </g>
        ))}
        <g clipPath="url(#u2acc-clip)">
          <g clipPath="url(#u2acc-gnd)">
            <rect x={0} y={yS} width={400} height={6} fill={GREYS.deep} />
          </g>
        </g>
        {hill ? (
          <g>
            <path d={`M${adit0} ${yS - 1} H300 V${yS + 7} H${adit0} Z`} data-state="safe" fill={OK_LIGHT} stroke={ON_LIGHT} strokeWidth={1.5} strokeLinejoin="round" />
            <T x={262} y={seamY} fill={ON_LIGHT} weight={700}>
              Adit
            </T>
          </g>
        ) : (
          <g>
            <path
              d={`M${x0} ${y0 - 3} L${xEnd} ${yS - 3} V${yS + 3} L${x0} ${y0 + 3} Z`}
              data-state={best === 1 ? "safe" : undefined}
              fill={best === 1 ? OK_LIGHT : U.deep}
              stroke={ON_LIGHT}
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
            <rect x={xShaft - 3} y={surf} width={6} height={yS - surf} data-state={best === 2 ? "safe" : undefined} fill={best === 2 ? OK_LIGHT : U.deep} stroke={ON_LIGHT} strokeWidth={1.5} />
            <path d={`M${xShaft - 9} ${surf} L${xShaft - 5} ${surf - 16} H${xShaft + 5} L${xShaft + 9} ${surf}`} fill="none" style={{ stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
            <circle cx={xShaft} cy={surf - 16} r={4} fill={GREYS.mid} style={{ stroke: INK }} strokeWidth={1.5} />
            <T x={312} y={38} anchor="end" fill={INK}>
              Shaft
            </T>
            <T x={xStart >= 100 ? xStart - 6 : Math.max(24, xStart + 8)} y={38} anchor={xStart >= 100 ? "end" : "start"} fill={INK}>
              Incline
            </T>
            <T x={262} y={seamY} fill={ON_LIGHT} weight={700}>
              Seam
            </T>
          </g>
        )}
        <F3.DimLine x1={372} y1={surf} x2={372} y2={yS} />
      </g>
    );
  },
};

/* ---------------- Shaft sinking cycle with Galloway stage ---------------- */

export const sinkingSim: SimDef = {
  id: "u2-sinking",
  // §5.9: the objective's variables come first in the readout rows.
  primary: ["perMonth", "cycle"],
  title: "Conventional sinking cycle & Galloway stage",
  params: [
    { key: "dia", label: "Finished shaft diameter", min: 4, max: 8, step: 0.5, unit: "m", default: 6 },
    { key: "hole", label: "Hole depth per round", min: 1.5, max: 4, step: 0.1, unit: "m", default: 2.4 },
    { key: "pull", label: "Pull efficiency", min: 0.7, max: 0.95, step: 0.01, default: 0.85 },
    { key: "grab", label: "Cactus-grab mucking rate", min: 10, max: 60, step: 1, unit: "m³/h", default: 20 },
    { key: "conc", label: "Lining method", min: 0, max: 1, step: 1, default: 0, options: [{ value: 0, label: "Sequential (pause to line)" }, { value: 1, label: "Concurrent from Galloway stage" }] },
  ],
  compute: (p) => {
    const dexc = p.dia + 2 * 0.45;
    const area = (Math.PI / 4) * dexc * dexc;
    const adv = p.hole * p.pull;
    const loose = area * adv * 1.6;
    const holes = Math.round(area * 1.6);
    const drill = (holes * p.hole) / (6 * 18);
    const blast = 1.5;
    const muck = loose / p.grab;
    const line = p.conc ? 0 : 2.2;
    const misc = 1.0;
    const cycle = drill + blast + muck + line + misc;
    const perMonth = (24 / cycle) * adv * 26 * 0.6;
    return { dexc, area, adv, loose, holes, drill, blast, muck, line, misc, cycle, perMonth };
  },
  outputs: [
    { key: "adv", label: "Advance / round", unit: "m", digits: 2 },
    { key: "loose", label: "Loose muck / round", unit: "m³", digits: 0 },
    { key: "cycle", label: "Cycle time", unit: "h", digits: 1 },
    { key: "muck", label: "Mucking time", unit: "h", digits: 1, tone: (v, o) => (v / o.cycle > 0.5 ? "warn" : "ok") },
    { key: "perMonth", label: "Sinking rate", unit: "m/month", digits: 0, tone: (v) => (v >= 70 ? "ok" : v >= 45 ? "warn" : "crit") },
  ],
  caption: "Monthly rate = rounds/day × advance × 26 working days × 0.6 availability (dewatering, inspections, shift changes).",
  animated: true,
  // v3.2 redraw: same shaft centre (x 75) and legacy Gantt/gauge rows, so the lesson pins stay on Galloway stage, kibble, muck bar and rate.
  v3: { viewH: 250 },
  render: (p, o, t) => {
    const ky = 160 + 28 * Math.sin(t * 1.3);
    const segs = [
      { k: "drill", label: "Drill", fill: GREYS.deep },
      { k: "blast", label: "Blast", fill: "var(--u-mid)" },
      { k: "muck", label: "Muck", fill: "var(--u-deep)" },
      { k: "line", label: "Line", fill: "var(--u-light)" },
      { k: "misc", label: "Misc", fill: GREYS.light },
    ];
    const RX = 208;
    const RW = 168;
    let x = RX;
    const w = RW / o.cycle;
    const sw = 60 + p.dia * 5;
    const sl = 75 - sw / 2;
    const sr = 75 + sw / 2;
    const liningH = p.conc ? 150 : 110;
    const rate = clamp(o.perMonth / 100, 0, 1);
    const met = o.perMonth >= 70;
    return (
      <g>
        <defs>
          <clipPath id="u2sk-clip">
            <rect x={12} y={12} width={376} height={226} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#u2sk-clip)">
          {/* host rock, flat bands */}
          <rect x={0} y={0} width={200} height={250} fill={GREYS.light} />
          <rect x={0} y={70} width={200} height={46} fill={GREYS.mid} opacity={0.45} />
          <rect x={0} y={160} width={200} height={34} fill={GREYS.mid} opacity={0.45} />
          {/* open shaft */}
          <rect x={sl} y={0} width={sw} height={220} style={{ fill: "var(--surface)" }} />
          {/* lining: only above the working level (sequential) or down to the stage (concurrent) */}
          <rect x={sl - 6} y={0} width={6} height={liningH + 12} style={{ fill: U.mid }} />
          <rect x={sr} y={0} width={6} height={liningH + 12} style={{ fill: U.mid }} />
          {/* sump */}
          <rect x={sl} y={208} width={sw} height={14} fill={GREYS.mid} />
          {/* shaft walls */}
          <line x1={sl - 6} y1={0} x2={sl - 6} y2={222} style={{ stroke: INK }} strokeWidth={2.5} />
          <line x1={sr + 6} y1={0} x2={sr + 6} y2={222} style={{ stroke: INK }} strokeWidth={2.5} />
          <line x1={sl - 6} y1={222} x2={sr + 6} y2={222} style={{ stroke: INK }} strokeWidth={2.5} />
        </g>
        {/* Galloway stage deck, with the hoist rope passing through it */}
        <rect x={sl} y={120} width={sw} height={14} fill={GREYS.deep} />
        <T x={140} y={132} fill={ON_LIGHT} weight={700}>
          Stage
        </T>
        <line x1={75} y1={12} x2={75} y2={ky} style={{ stroke: INK3 }} strokeWidth={1.5} />
        <path d={`M${66} ${ky} h18 l-3 18 h-12 z`} style={{ fill: U.deep }} stroke={ON_LIGHT} strokeWidth={1.5} strokeLinejoin="round" />
        <T x={140} y={ky + 15} fill={ON_LIGHT} weight={700}>
          Kibble
        </T>
        {/* cycle Gantt */}
        <rect x={RX} y={36} width={RW} height={28} rx={3} fill={GREYS.light} />
        {segs.map((s) => {
          const v = o[s.k];
          const el = <rect key={s.k} x={x} y={36} width={Math.max(v * w, 0)} height={28} style={{ fill: s.fill }} />;
          x += v * w;
          return el;
        })}
        <rect x={RX} y={36} width={RW} height={28} rx={3} fill="none" style={{ stroke: INK3 }} strokeWidth={1.5} />
        {/* legend */}
        {segs.map((s, i) => {
          const lx = i < 3 ? RX : RX + 88;
          const ly = 96 + (i % 3) * 24;
          return (
            <g key={s.k}>
              <rect x={lx} y={ly - 14} width={14} height={14} rx={2} style={{ fill: s.fill, stroke: INK3 }} strokeWidth={1.5} />
              <T x={lx + 22} y={ly} fill={INK}>
                {s.label}
              </T>
            </g>
          );
        })}
        {/* sinking-rate gauge against the 70 m/month target */}
        <T x={RX} y={184} fill={INK}>
          Rate
        </T>
        <T x={RX + RW * 0.7} y={184} anchor="middle">
          target
        </T>
        <rect x={RX} y={196} width={RW} height={16} rx={8} fill={GREYS.light} />
        <rect x={RX} y={196} width={Math.max(RW * rate, 0)} height={16} rx={8} data-state={met ? "safe" : undefined} style={{ fill: met ? OK_LIGHT : "var(--u-mid)" }} />
        <line x1={RX + RW * 0.7} y1={192} x2={RX + RW * 0.7} y2={216} style={{ stroke: INK }} strokeWidth={2} strokeLinecap="round" />
      </g>
    );
  },
};

/* ---------------- Ground freezing ---------------- */

export const freezeSim: SimDef = {
  id: "u2-freeze",
  // §5.9: the objective's variables come first in the readout rows.
  primary: ["e", "pr"],
  title: "Freeze-wall design through a running-sand aquifer",
  params: [
    { key: "h", label: "Depth to base of aquifer", min: 30, max: 300, step: 5, unit: "m", default: 120 },
    { key: "r", label: "Excavated shaft radius", min: 2.5, max: 5, step: 0.1, unit: "m", default: 3.5 },
    { key: "sig", label: "Frozen-ground strength σ", min: 2, max: 10, step: 0.5, unit: "MPa", default: 4 },
  ],
  compute: (p) => {
    const pr = 0.013 * p.h;
    const lameOk = p.sig > 2 * pr;
    const lame = lameOk ? p.r * (Math.sqrt(p.sig / (p.sig - 2 * pr)) - 1) : NaN;
    const x = pr / p.sig;
    const domke = p.r * (0.29 * x + 2.3 * x * x);
    const e = lameOk ? Math.max(lame, domke) : NaN;
    const Rf = p.r + (Number.isFinite(e) ? e * 0.55 : 0);
    const n = Number.isFinite(e) ? Math.ceil((2 * Math.PI * Rf) / 1.2) : 0;
    return { pr, lame, domke, e, Rf, n, ok: lameOk ? 1 : 0 };
  },
  outputs: [
    { key: "pr", label: "Lateral pressure p", unit: "MPa", digits: 2 },
    { key: "lame", label: "Lamé thickness", unit: "m", digits: 2, format: (v) => (Number.isFinite(v) ? `${v.toFixed(2)} m` : "σ ≤ 2p — fails") , tone: (v) => (Number.isFinite(v) ? "info" : "crit") },
    { key: "domke", label: "Domke thickness", unit: "m", digits: 2 },
    { key: "e", label: "Design wall thickness", format: (v) => (Number.isFinite(v) ? `${v.toFixed(2)} m` : "INFEASIBLE"), tone: (v) => (!Number.isFinite(v) ? "crit" : v > 4 ? "warn" : "ok") },
    { key: "n", label: "Freeze holes @1.2 m", digits: 0, format: (v) => (v ? String(v) : "—") },
  ],
  // §5.6d redraw (v3.2): same plan scale and centre as legacy (centre 120,125, 12 px per m) so the four pins stay put.
  v3: { viewH: 250, formula: () => "e_{\\text{Lamé}} = r\\left[\\sqrt{\\dfrac{\\sigma}{\\sigma-2p}}-1\\right]" },
  render: (p, o) => {
    const cx = 120;
    const cy = 125;
    const k = 12; // px per m
    const rIn = p.r * k;
    const e = Number.isFinite(o.e) ? o.e : 0;
    const rWall = o.ok ? Math.min((p.r + e) * k, 110) : Math.min(rIn + 26, 110);
    const state = o.ok ? "safe" : "unsafe";
    const rArr = rWall + 22;
    return (
      <g>
        <defs>
          <clipPath id="u2fz-clip">
            <rect x={12} y={12} width={376} height={226} rx={12} />
          </clipPath>
        </defs>
        {/* sand aquifer: host ground, edge to edge, clipped */}
        <rect x={0} y={0} width={400} height={250} fill={F3.GREYS.light} clipPath="url(#u2fz-clip)" />
        <g clipPath="url(#u2fz-clip)">
        {/* frozen wall (annulus: the shaft disc sits on top) */}
        <circle cx={cx} cy={cy} r={rWall} data-state={state} fill={o.ok ? undefined : F3.BAD_LIGHT} style={o.ok ? { fill: F3.U.mid } : undefined} stroke={F3.ON_LIGHT} strokeWidth={1.5} strokeDasharray={o.ok ? undefined : "6 5"} />
        {/* excavated shaft */}
        <circle cx={cx} cy={cy} r={rIn} fill="#F5F5F5" style={{ stroke: F3.INK }} strokeWidth={2.5} />
        {/* freeze holes on the pitch circle */}
        {Array.from({ length: o.n }).map((_, i) => {
          const a = (2 * Math.PI * i) / Math.max(o.n, 1);
          const R = o.Rf * k;
          return <circle key={i} cx={cx + R * Math.cos(a)} cy={cy + R * Math.sin(a)} r={3.5} fill={F3.ON_LIGHT} />;
        })}
        {/* ground + water pressure acting inwards */}
        {[0, 1, 2, 3].map((i) => {
          const a = (Math.PI / 2) * i + Math.PI / 4;
          return <F3.Arrow key={i} x1={cx + rArr * Math.cos(a)} y1={cy + rArr * Math.sin(a)} x2={cx + (rArr - 32) * Math.cos(a)} y2={cy + (rArr - 32) * Math.sin(a)} color={F3.ON_LIGHT} width={2} />;
        })}
        </g>
        {/* legend */}
        <circle cx={256} cy={52} r={9} fill="#F5F5F5" style={{ stroke: F3.INK }} strokeWidth={2.5} />
        <F3.T x={272} y={58} fill={F3.ON_LIGHT}>
          Shaft
        </F3.T>
        <rect x={247} y={84} width={18} height={18} rx={3} style={{ fill: F3.U.mid }} stroke={F3.ON_LIGHT} strokeWidth={1.5} />
        <F3.T x={272} y={99} fill={F3.ON_LIGHT}>
          Ice wall
        </F3.T>
        <circle cx={256} cy={128} r={3.5} fill={F3.ON_LIGHT} />
        <F3.T x={272} y={134} fill={F3.ON_LIGHT}>
          Holes
        </F3.T>
        <F3.Arrow x1={247} y1={166} x2={265} y2={166} color={F3.ON_LIGHT} width={2} />
        <F3.T x={272} y={172} fill={F3.ON_LIGHT}>
          Pressure
        </F3.T>
        <F3.T x={376} y={222} anchor="end" fill={F3.ON_LIGHT}>
          Sand aquifer
        </F3.T>
      </g>
    );
  },
};

/* ---------------- Burn-cut drift round ---------------- */

export const burnCutSim: SimDef = {
  id: "u2-burncut",
  title: "Parallel-hole burn cut — pull and firing sequence",
  animated: true,
  params: [
    { key: "phi", label: "Empty relief hole Ø", min: 51, max: 200, step: 1, unit: "mm", default: 64 },
    { key: "S", label: "Drift cross-section", min: 6, max: 30, step: 1, unit: "m²", default: 16 },
    { key: "f", label: "Protodyakonov hardness f", min: 2, max: 15, step: 1, default: 8 },
  ],
  compute: (p) => {
    const phi = p.phi / 1000;
    const H = 0.15 + 34.1 * phi - 39.4 * phi * phi;
    const adv = 0.95 * H;
    const a1 = 1.5 * phi * 1000;
    const N = Math.round(2.7 * Math.sqrt(p.f * p.S));
    return { H, adv, a1, N, vol: adv * p.S };
  },
  outputs: [
    { key: "H", label: "Max hole depth (Holmberg)", unit: "m", digits: 2 },
    { key: "adv", label: "Expected pull (95%)", unit: "m", digits: 2, tone: (v) => (v >= 3.5 ? "ok" : v >= 2.5 ? "warn" : "crit") },
    { key: "a1", label: "1st-square burden ≤ 1.5φ", unit: "mm", digits: 0 },
    { key: "N", label: "Holes N = 2.7√(fS)", digits: 0 },
    { key: "vol", label: "Solid rock / round", unit: "m³", digits: 1 },
  ],
  // §5.6d redraw (v3.2): face geometry and centre unchanged (pins stay put); room added below for the labels.
  v3: { viewH: 260 },
  render: (p, o, t) => {
    const w = Math.sqrt(p.S) * 1.15;
    const h = p.S / w;
    const k = 150 / Math.max(w, h);
    const cx = 140;
    const by = 200;
    const W = w * k;
    const Hh = h * k;
    const x0 = cx - W / 2;
    const y0 = by - Hh;
    // generate holes: cut square, easers ring, perimeter, lifters
    type Hole = { x: number; y: number; d: number };
    const holes: Hole[] = [];
    const ccx = cx;
    const ccy = y0 + Hh * 0.55;
    const s1 = 12;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => holes.push({ x: ccx + a * s1, y: ccy + b * s1, d: 1 }));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => holes.push({ x: ccx + a * s1 * 1.9, y: ccy + b * s1 * 1.9, d: 2 }));
    const rest = Math.max(o.N - 8, 8);
    const per = Math.round(rest * 0.45);
    const yA = y0 + Hh * 0.25;
    const wall = by - 14 - yA;
    const archN = Math.max(3, Math.round(per * 0.5));
    const wallN = Math.max(1, Math.floor((per - archN) / 2));
    for (let i = 0; i < wallN; i++) {
      const y = by - 14 - (i * wall) / wallN;
      holes.push({ x: x0 + 7, y, d: 5 }, { x: x0 + W - 7, y, d: 5 });
    }
    for (let i = 0; i <= archN; i++) {
      const u = i / archN;
      const bx = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * (x0 + W);
      const byy = (1 - u) * (1 - u) * yA + 2 * u * (1 - u) * (y0 - Hh * 0.15) + u * u * yA;
      holes.push({ x: bx + (cx - bx) * 0.06, y: byy + 7, d: 5 });
    }
    const lifters = Math.max(3, Math.round(rest * 0.2));
    for (let i = 0; i < lifters; i++) holes.push({ x: x0 + 8 + (i * (W - 16)) / Math.max(lifters - 1, 1), y: by - 6, d: 6 });
    const easers = Math.max(o.N - holes.length, 0);
    for (let i = 0; i < easers; i++) {
      const a = (2 * Math.PI * i) / easers;
      holes.push({ x: ccx + Math.cos(a) * W * 0.3, y: ccy + Math.sin(a) * Hh * 0.28, d: 3 + (i % 2) });
    }
    const phase = (t % 4) / 4 * 7;
    const KP = 31; // px per metre of pull in the side column
    const colTop = 36;
    const colBase = 200;
    const pullH = Math.min(o.adv * KP, colBase - colTop);
    const holeFill = (fired: boolean) => (fired ? F3.U.mid : F3.ON_LIGHT);
    return (
      <g>
        <defs>
          <clipPath id="u2bc-clip">
            <rect x={12} y={12} width={376} height={236} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#u2bc-clip)">
          {/* host rock */}
          <rect x={0} y={0} width={400} height={260} fill={GREYS.mid} />
        </g>
        <F3.T x={24} y={48} fill={F3.ON_LIGHT}>
          Host rock
        </F3.T>
        {/* drift face, seen end-on */}
        <path d={`M ${x0} ${by} L ${x0} ${y0 + Hh * 0.25} Q ${cx} ${y0 - Hh * 0.15} ${x0 + W} ${y0 + Hh * 0.25} L ${x0 + W} ${by} Z`} fill={GREYS.light} style={{ stroke: INK }} strokeWidth={2} strokeLinejoin="round" />
        <circle cx={ccx} cy={ccy} r={Math.max(3, (p.phi / 1000) * k * 2.2)} fill="#F5F5F5" stroke={ON_LIGHT} strokeWidth={1.5} />
        {holes.map((hh, i) => {
          const fired = phase >= hh.d;
          return <circle key={i} cx={hh.x} cy={hh.y} r={fired ? 4 : 3.2} style={{ fill: holeFill(fired) }} stroke={fired ? ON_LIGHT : "none"} strokeWidth={1} />;
        })}
        <F3.T x={cx} y={228} anchor="middle" fill={ON_LIGHT}>
          Drift face
        </F3.T>
        {/* legend */}
        <circle cx={240} cy={72} r={4} fill={ON_LIGHT} />
        <F3.T x={254} y={78} fill={ON_LIGHT}>
          Loaded
        </F3.T>
        <circle cx={240} cy={102} r={4} style={{ fill: F3.U.mid }} stroke={ON_LIGHT} strokeWidth={1} />
        <F3.T x={254} y={108} fill={ON_LIGHT}>
          Fired
        </F3.T>
        <circle cx={240} cy={132} r={6} fill="#F5F5F5" stroke={ON_LIGHT} strokeWidth={1.5} />
        <F3.T x={254} y={138} fill={ON_LIGHT}>
          Relief
        </F3.T>
        {/* pull column: round length with the pulled part filled */}
        <rect x={330} y={colTop} width={40} height={colBase - colTop} rx={4} fill={GREYS.light} style={{ stroke: INK3 }} strokeWidth={1.5} />
        <rect x={330} y={colBase - pullH} width={40} height={pullH} rx={4} style={{ fill: F3.U.mid }} stroke={ON_LIGHT} strokeWidth={1.5} />
        <F3.T x={350} y={228} anchor="middle" fill={ON_LIGHT}>
          Pull
        </F3.T>
      </g>
    );
  },
};

/* ---------------- Mechanical excavation ---------------- */

const MACH = [
  { name: "Roadheader (boom-type)", k: 0.55, max: 100 },
  { name: "Continuous miner (drum)", k: 0.65, max: 40 },
  { name: "Hard-rock TBM (disc cutters)", k: 0.8, max: 250 },
];

export const cuttingSim: SimDef = {
  id: "u2-cutting",
  title: "Rock-cutting machines — specific energy and cutting rate",
  params: [
    { key: "m", label: "Machine", min: 0, max: 2, step: 1, default: 0, options: MACH.map((m, i) => ({ value: i, label: m.name.split(" (")[0] })) },
    { key: "ucs", label: "Rock UCS", min: 10, max: 250, step: 5, unit: "MPa", default: 60 },
    { key: "P", label: "Cutting power", min: 100, max: 500, step: 10, unit: "kW", default: 300 },
  ],
  compute: (p) => {
    const m = MACH[p.m];
    const se = 0.11 * p.ucs;
    const icr = (m.k * p.P) / se;
    return { se, icr, ok: p.ucs <= m.max ? 1 : 0, max: m.max };
  },
  outputs: [
    { key: "se", label: "Specific energy SE", unit: "kWh/m³", digits: 1 },
    { key: "icr", label: "Instantaneous cutting rate", unit: "m³/h", digits: 1, tone: (v, o) => (!o.ok ? "crit" : v >= 15 ? "ok" : "warn") },
    { key: "ok", label: "Within machine envelope?", format: (v, o) => (v ? `Yes (≤ ${o.max} MPa)` : `NO — exceeds ${o.max} MPa; pick wear/vibration`), tone: (v) => (v ? "ok" : "crit") },
  ],
  caption: "ICR = k·P / SE with energy-transfer ratio k; SE ≈ 0.11 × UCS (kWh/m³) is an indicative linear fit for sedimentary rocks.",
  animated: true,
  handles: [{ key: "ucs", axis: "x", at: (p) => [30 + (p.ucs / 250) * 340, 36], toValue: (x) => ((x - 30) / 340) * 250, color: "#EF4444" }],
  // §5.6d redraw (v3.2): legacy frame kept (UCS scale x 30..370 at y 36, TBM bar at y 106, machine at y 180..210) so the four pins stay put.
  v3: { viewH: 250, formula: () => "\\mathrm{ICR}=\\dfrac{k\\,P}{\\mathrm{SE}},\\quad \\mathrm{SE}\\approx 0.11\\,\\mathrm{UCS}" },
  render: (p, o, t) => {
    const sx = (u: number) => 30 + (u / 250) * 340;
    const spin = (t * 240) % 360;
    const met = !!o.ok;
    const rate = F3.clamp(Math.log10(Math.max(o.icr, 1)) / 2.6, 0.03, 1);
    const rateOk = met && o.icr >= 15;
    const rock = p.ucs >= 120 ? GREYS.mid : GREYS.light;
    const FACE = 234;
    const rows = [74, 90, 106];
    return (
      <g>
        <clipPath id="u2cut-clip">
          <rect x={12} y={12} width={376} height={226} rx={12} />
        </clipPath>
        {/* UCS scale */}
        <rect x={30} y={30} width={340} height={12} rx={6} fill={GREYS.light} />
        {[0, 50, 100, 150, 200, 250].map((u) => (
          <line key={u} x1={sx(u)} x2={sx(u)} y1={42} y2={47} style={{ stroke: INK3 }} strokeWidth={1.5} />
        ))}
        <T x={376} y={132} anchor="end">
          UCS, MPa
        </T>
        {/* machine envelopes */}
        {MACH.map((m, i) => {
          const on = i === p.m;
          const w = sx(m.max) - sx(0);
          const bar = (
            <rect x={sx(0)} y={rows[i] - 4} width={w} height={8} rx={4} data-state={on ? (met ? "safe" : "unsafe") : undefined} style={{ fill: on ? (met ? OK_LIGHT : F3.BAD_LIGHT) : GREYS.light }} />
          );
          const name = ["Roadheader", "Continuous miner", "Hard-rock TBM"][i];
          return (
            <g key={m.name}>
              {bar}
              {i < 2 ? (
                <T x={sx(0) + w + 8} y={rows[i] + 6} fill={on ? INK : F3.INK2} weight={on ? 700 : 600}>
                  {name}
                </T>
              ) : (
                <T x={30} y={132} fill={on ? INK : F3.INK2} weight={on ? 700 : 600}>
                  {name}
                </T>
              )}
            </g>
          );
        })}
        {/* host rock: roof, floor and the face ahead, tone follows UCS; the heading is a surface-coloured cut */}
        <g clipPath="url(#u2cut-clip)">
          <rect x={0} y={142} width={400} height={108} fill={rock} />
          <rect x={0} y={174} width={FACE} height={52} style={{ fill: F3.SURFACE }} />
          <path d={`M0 174 H${FACE} V226 H0`} fill="none" style={{ stroke: INK3 }} strokeWidth={1.5} />
        </g>
        <T x={30} y={163} fill={ON_LIGHT}>
          Rock
        </T>
        {/* machine */}
        {p.m === 2 ? (
          <g>
            <rect x={40} y={178} width={166} height={38} rx={8} style={{ fill: U.mid, stroke: INK }} strokeWidth={2.5} />
            <rect x={206} y={176} width={14} height={44} rx={4} style={{ fill: GREYS.deep, stroke: INK }} strokeWidth={2.5} />
            {[184, 196, 208].map((y) => (
              <circle key={y} cx={226} cy={y} r={4} fill={GREYS.light} style={{ stroke: INK3 }} strokeWidth={1.5} />
            ))}
          </g>
        ) : (
          <g>
            <rect x={44} y={210} width={102} height={12} rx={6} fill={GREYS.deep} />
            <rect x={40} y={180} width={110} height={30} rx={6} style={{ fill: U.mid, stroke: INK }} strokeWidth={2.5} />
            <rect x={48} y={186} width={34} height={8} rx={3} fill={GREYS.light} />
            {p.m === 0 ? (
              <g>
                <line x1={150} y1={194} x2={200} y2={188} style={{ stroke: INK }} strokeWidth={6} strokeLinecap="round" />
                <g transform={`rotate(${spin.toFixed(0)} 212 188)`}>
                  <circle cx={212} cy={188} r={13} fill={GREYS.mid} style={{ stroke: INK }} strokeWidth={2.5} />
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <path key={a} d="M212 172 l3 4 h-6 z" fill={ON_LIGHT} transform={`rotate(${a} 212 188)`} />
                  ))}
                </g>
              </g>
            ) : (
              <g>
                <line x1={150} y1={196} x2={196} y2={196} style={{ stroke: INK }} strokeWidth={6} strokeLinecap="round" />
                <rect x={196} y={180} width={26} height={42} rx={9} fill={GREYS.mid} style={{ stroke: INK }} strokeWidth={2.5} />
                {[0, 1, 2, 3].map((i) => (
                  <line key={i} x1={196} x2={222} y1={185 + ((i * 10 + t * 30) % 34)} y2={189 + ((i * 10 + t * 30) % 34)} style={{ stroke: ON_LIGHT }} strokeWidth={1.5} />
                ))}
              </g>
            )}
          </g>
        )}
        {/* cutting-rate gauge (log scale) */}
        <rect x={262} y={155} width={110} height={20} rx={10} style={{ fill: F3.SURFACE, stroke: INK3 }} strokeWidth={1.5} />
        <rect x={263} y={156} width={Math.max(108 * rate, 18)} height={18} rx={9} data-state={rateOk ? "safe" : "unsafe"} style={{ fill: rateOk ? OK_LIGHT : F3.BAD_LIGHT }} />
        <T x={266} y={204} fill={ON_LIGHT}>
          Cut rate
        </T>
      </g>
    );
  },
};

export const U2_SIMS = [accessSim, sinkingSim, freezeSim, burnCutSim, cuttingSim];
