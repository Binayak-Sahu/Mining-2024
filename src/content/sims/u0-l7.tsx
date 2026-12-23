import type { SimDef } from "@/lib/types";
import { T, Arrow, GREYS, INK, ON_DEEP, ON_LIGHT, SURFACE, U, pts } from "@/components/sim/v3";

/** Picture for u0-l7 "Air, Gas and Water" (Phase 21). */

const VH = 270;
/** The gallery: roof line, floor line, face. */
const RT = 84;
const FB = 204;
const FACE = 318;
const PIPE_END = [160, 278];
/** The side tunnel in the far wall, where the main airflow turns off: left and right edge. */
const SIDE = [92, 144];

const AIR = ["None", "Stops short of the face", "Reaches the face"];
const GAS = ["Gathers under the roof", "Still there at the face", "Carried away"];

/** Where water comes from: the hidden scene `w` (flow screens only). Blue is water. */
function Water() {
  const ST = 176;
  const SB = 216;
  return (
    <g>
      <defs>
        <clipPath id="u0-water-clip">
          <rect x={0} y={0} width={400} height={VH} rx={12} />
        </clipPath>
      </defs>
      <g clipPath="url(#u0-water-clip)">
        <rect x={0} y={0} width={400} height={64} style={{ fill: SURFACE }} />
        <rect x={0} y={64} width={400} height={ST - 64} fill={GREYS.mid} />
        {/* the rock layer that holds water */}
        <rect x={0} y={108} width={400} height={36} style={{ fill: U.light }} />
        <rect x={0} y={ST} width={400} height={SB - ST} fill={GREYS.deep} />
        <rect x={0} y={SB} width={400} height={VH - SB} fill={GREYS.light} />
        {/* the river */}
        <path d="M20 64 Q30 96 66 96 Q102 96 112 64 Z" style={{ fill: U.light, stroke: ON_LIGHT }} strokeWidth={1.5} />
        {/* a crack above the old workings */}
        <path d={`M152 64 l6 22 l-9 20 l9 24 l-9 22 l4 24 M158 86 l14 14 l-4 16`} fill="none" stroke={ON_LIGHT} strokeWidth={2.5} strokeLinejoin="round" />
        {/* old workings, full of water */}
        <rect x={20} y={ST} width={140} height={SB - ST} style={{ fill: U.light, stroke: ON_LIGHT }} strokeWidth={1.5} />
        {/* today's gallery with its sump, and the pipe up to the surface */}
        <path d={`M214 ${ST} H380 V${SB + 34} H334 V${SB} H214 Z`} style={{ fill: SURFACE, stroke: INK }} strokeWidth={2.5} strokeLinejoin="round" />
        <rect x={335.5} y={SB + 6} width={43} height={26.5} style={{ fill: U.light }} />
        <path d={`M357 ${SB + 24} V42 H382`} fill="none" stroke={ON_LIGHT} strokeWidth={9} strokeLinejoin="round" />
        <path d={`M357 ${SB + 24} V42 H382`} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinejoin="round" />
        <line x1={0} x2={20} y1={64} y2={64} style={{ stroke: INK }} strokeWidth={2.5} />
        <line x1={112} x2={400} y1={64} y2={64} style={{ stroke: INK }} strokeWidth={2.5} />
      </g>
      {/* rain */}
      <g style={{ stroke: INK }} strokeWidth={1.5} strokeLinecap="round">
        {[138, 154, 170, 186, 202].map((x, i) => (
          <path key={x} d={`M${x} ${26 + (i % 2) * 8} l-5 16`} />
        ))}
      </g>
      <T x={187} y={202} anchor="middle" fill={ON_DEEP} weight={700}>
        Coal
      </T>
    </g>
  );
}

/**
 * u0-airflow: the end of a gallery, cut from the side, with its small fan and air pipe.
 * The main airflow comes in from the left, past the fan, and leaves by the side tunnel (SIDE). The dead end starts beyond it, so
 * used air joins the main airflow after the fan and is never drawn in again (CMR 2017, Reg. 161(1)(a)).
 * It shows three outcomes only (no air, air that stops short, air that reaches the face); it calculates nothing.
 * The hidden parameter `w` = 1 (flow screens only) draws the ground instead, with the places water comes from.
 */
export const airflowSim: SimDef = {
  id: "u0-airflow",
  primary: ["air", "gas"],
  title: "The end of a tunnel: fan, air pipe and firedamp",
  params: [
    { key: "fan", label: "Small fan", min: 0, max: 1, step: 1, default: 1, options: [{ value: 0, label: "Off" }, { value: 1, label: "On" }] },
    { key: "pipe", label: "End of the air pipe", min: 0, max: 1, step: 1, default: 1, options: [{ value: 0, label: "Far from the face" }, { value: 1, label: "Close to the face" }] },
  ],
  compute: (p) => {
    const s = p.fan < 0.5 ? 0 : p.pipe < 0.5 ? 1 : 2;
    return { air: s, gas: s };
  },
  outputs: [
    { key: "air", label: "Fresh air", format: (v) => AIR[Math.round(v)] ?? "" },
    { key: "gas", label: "Firedamp", format: (v) => GAS[Math.round(v)] ?? "" },
  ],
  caption: "A model with nobody inside. Real firedamp can't be seen, and its layer can be much thinner.",
  v3: { viewH: VH },
  render: (p, o) => {
    if (p.w === 1) return <Water />;
    const s = Math.round(o.air);
    const end = PIPE_END[p.pipe < 0.5 ? 0 : 1];
    return (
      <g>
        <defs>
          <clipPath id="u0-air-clip">
            <rect x={0} y={0} width={400} height={VH} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#u0-air-clip)">
          <rect x={0} y={0} width={400} height={RT} fill={GREYS.mid} />
          <rect x={0} y={RT} width={FACE} height={FB - RT} style={{ fill: SURFACE }} />
          <rect x={FACE} y={RT} width={400 - FACE} height={FB - RT} fill={GREYS.deep} />
          <rect x={0} y={FB} width={400} height={VH - FB} fill={GREYS.light} />
          {/* firedamp: a layer under the roof, gone when air sweeps the face */}
          {s === 0 && <polygon points={pts([[146, RT], [FACE, RT], [FACE, RT + 40], [176, RT + 34], [152, RT + 14]])} style={{ fill: U.mid }} />}
          {s === 1 && <polygon points={pts([[200, RT], [FACE, RT], [FACE, RT + 40], [220, RT + 34], [206, RT + 14]])} style={{ fill: U.mid }} />}
          {/* the side tunnel, looking into it: dark far end, lines of roof and floor running away */}
          <rect x={SIDE[0] + 14} y={RT + 20} width={SIDE[1] - SIDE[0] - 28} height={54} fill={GREYS.deep} />
          <path
            d={`M${SIDE[0]} ${FB} V${RT} l14 20 v54 l-14 46 M${SIDE[1]} ${FB} V${RT} l-14 20 v54 l14 46 M${SIDE[0] + 14} ${RT + 20} H${SIDE[1] - 14} M${SIDE[0] + 14} ${RT + 74} H${SIDE[1] - 14}`}
            fill="none"
            style={{ stroke: INK }}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <path d={`M0 ${RT} H${FACE} V${FB} H0`} fill="none" style={{ stroke: INK }} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
        {/* fan and pipe */}
        <rect x={64} y={135} width={end - 64} height={14} style={{ fill: U.light, stroke: INK }} strokeWidth={1.5} />
        <rect x={34} y={126} width={32} height={32} rx={6} style={{ fill: U.deep, stroke: INK }} strokeWidth={1.5} />
        {/* the main airflow, moved by the main fan: in from the left, out by the side tunnel */}
        <path d="M12 192 H98 Q111 192 111 180" fill="none" style={{ stroke: INK }} strokeWidth={2.5} strokeLinecap="round" />
        <Arrow x1={111} y1={182} x2={111} y2={161} />
        <T x={24} y={180} weight={700}>
          Fresh
        </T>
        {s > 0 && (
          <g>
            <path
              d={s === 1 ? "M168 142 H204 Q226 142 226 160 Q226 178 204 178 H138 Q126 178 126 174" : "M286 142 H292 Q304 142 304 154 V166 Q304 178 292 178 H138 Q126 178 126 174"}
              fill="none"
              style={{ stroke: INK }}
              strokeWidth={2.5}
              strokeDasharray="6 4"
            />
            <Arrow x1={126} y1={176} x2={126} y2={161} />
            <T x={252} y={197} anchor="middle" weight={700}>
              Used
            </T>
          </g>
        )}
        {s < 2 && (
          <T x={s === 0 ? 232 : 267} y={RT + 24} anchor="middle" fill={ON_LIGHT} weight={700}>
            Firedamp
          </T>
        )}
        <T x={376} y={50} anchor="end" fill={ON_LIGHT} weight={700}>
          Roof
        </T>
        <T x={118} y={74} anchor="middle" fill={ON_LIGHT} weight={700}>
          Side tunnel
        </T>
        <T x={24} y={240} fill={ON_LIGHT} weight={700}>
          Floor
        </T>
        <T x={376} y={150} anchor="end" fill={ON_DEEP} weight={700}>
          Coal
        </T>
      </g>
    );
  },
};
