import type { SimDef } from "@/lib/types";
import { T, GREYS, INK, ON_DEEP, ON_LIGHT, SURFACE, U, pts } from "@/components/sim/v3";

/** u0-opencast: the picture for u0-l5, "An Opencast Mine from Zero" (Phase 21). */

type P = [number, number];

const VH = 300;
/** Ground level, then the flat tops of the benches going down; the last one is the top of the coal. */
const G = 100;
const LEV = [130, 160, 190, 220];
const FLOOR = 254;
const FX = [140, 192] as const;

/** Rock left of the pit: four small steps. */
const LEFT: P[] = [[0, G], [112, G], [112, 130], [119, 130], [119, 160], [126, 160], [126, 190], [133, 190], [133, 220], [FX[0], 220], [FX[0], FLOOR], [0, FLOOR]];
/** Rock right of the pit, where the work goes on. `x` is the edge of the ground: 318 before the blast, 352 once the slice is gone. */
const right = (x: number): P[] => [[400, G], [x, G], [x, LEV[0]], [232, LEV[0]], [232, LEV[1]], [224, LEV[1]], [224, LEV[2]], [208, LEV[2]], [208, LEV[3]], [FX[1], LEV[3]], [FX[1], FLOOR], [400, FLOOR]];
const ROAD: P[] = [[110, 103], [232, 133], [126, 163], [214, 193], [138, 223], [188, 252]];

const JOBS = ["Look around", "Take the topsoil off", "Drill holes", "Break the rock", "Fill the dumper", "Drive out of the pit", "Tip the rock"];
const MACHINES = ["Nothing yet", "Shovel", "Drill", "Explosive in the holes", "Shovel and dumper", "Dumper", "Dumper"];

const line = { stroke: INK } as const;

/** A dumper about 34 wide, wheels on (x, y) = the ground under its middle, cab on the left. */
function Dumper({ x, y, load = false, tip = 0, turn = 0 }: { x: number; y: number; load?: boolean; tip?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <g transform={`rotate(${tip} 14 -10)`}>
        {load && <polygon points="-5,-21 2,-28 10,-27 16,-20" fill={GREYS.mid} style={line} strokeWidth={1.5} strokeLinejoin="round" />}
        <polygon points="-8,-21 19,-21 15,-9 -5,-9" style={{ fill: U.mid, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
      </g>
      <polygon points="-18,-7 -18,-20 -10,-20 -8,-9 16,-9 16,-6" style={{ fill: U.deep, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
      {[-11, 9].map((c) => (
        <circle key={c} cx={c} cy={-5.5} r={5.5} fill={GREYS.deep} style={line} strokeWidth={1.5} />
      ))}
    </g>
  );
}

/** A shovel (excavator) facing right, tracks on (x, y). */
function Shovel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M6 -16 L18 -30 L29 -15" fill="none" style={line} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M6 -16 L18 -30 L29 -15" fill="none" style={{ stroke: U.mid }} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <polygon points="24,-16 34,-14 31,-4 23,-7" style={{ fill: U.deep, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
      <rect x={-14} y={-6} width={26} height={6} rx={3} fill={GREYS.deep} style={line} strokeWidth={1.5} />
      <polygon points="-14,-7 -14,-20 -2,-20 0,-25 10,-25 12,-7" style={{ fill: U.mid, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
    </g>
  );
}

const Clip = () => (
  <clipPath id="u0-oc-clip">
    <rect x={0} y={0} width={400} height={VH} rx={12} />
  </clipPath>
);

/** The bank at a tipping edge: it stops the dumper's back wheels. */
const Stop = ({ y }: { y: number }) => <polygon points={pts([[32, y], [36, y - 8], [40, y]])} style={{ fill: U.deep, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />;

/** Coal in the ground, right (and left) of the pit, and the floor rock under everything. */
function Ground({ x, left = true }: { x: number; left?: boolean }) {
  return (
    <g>
      <polygon points={pts(right(x))} fill={GREYS.mid} />
      <rect x={FX[1]} y={LEV[3]} width={400 - FX[1]} height={FLOOR - LEV[3]} fill={GREYS.deep} />
      {left && (
        <>
          <polygon points={pts(LEFT)} fill={GREYS.mid} />
          <rect x={0} y={LEV[3]} width={FX[0]} height={FLOOR - LEV[3]} fill={GREYS.deep} />
        </>
      )}
      <rect x={0} y={FLOOR} width={400} height={VH - FLOOR} fill={GREYS.light} />
    </g>
  );
}

/** Seen from above: the ground a dumper's driver cannot see. Simplified from the text of NIOSH RI 9672, not to scale. */
function Blind() {
  return (
    <g>
      <g style={{ fill: U.light, stroke: ON_LIGHT }} strokeWidth={1.5} strokeLinejoin="round">
        <polygon points="138,116 138,176 40,206 40,70" />
        <polygon points="272,112 272,180 372,206 372,86" />
        <polygon points="138,112 268,112 240,42 116,42" />
      </g>
      <g style={{ stroke: INK }} strokeWidth={1.5}>
        {[146, 216, 240].map((x) => (
          <g key={x} fill={GREYS.deep}>
            <rect x={x} y={106} width={22} height={12} rx={3} />
            <rect x={x} y={174} width={22} height={12} rx={3} />
          </g>
        ))}
        <rect x={138} y={114} width={134} height={64} rx={6} style={{ fill: U.deep }} />
        <rect x={176} y={119} width={90} height={54} rx={4} style={{ fill: U.mid }} />
        <rect x={146} y={148} width={24} height={24} rx={4} fill={GREYS.light} />
      </g>
      <circle cx={158} cy={160} r={6} fill={ON_LIGHT} />
      <T x={86} y={145} anchor="middle" fill={ON_LIGHT} weight={700}>
        Front
      </T>
      <T x={326} y={152} anchor="middle" fill={ON_LIGHT} weight={700}>
        Behind
      </T>
      <T x={186} y={84} anchor="middle" fill={ON_LIGHT} weight={700}>
        Right side
      </T>
      <line x1={158} x2={158} y1={168} y2={218} style={line} strokeWidth={1.5} />
      <T x={158} y={238} anchor="middle" fill={INK} weight={700}>
        Driver
      </T>
    </g>
  );
}

/** The emptied part of the pit being filled again, while the shovel works on ahead. */
function Refill() {
  return (
    <g>
      <defs>
        <Clip />
      </defs>
      <g clipPath="url(#u0-oc-clip)">
        <rect x={0} y={0} width={400} height={VH} style={{ fill: SURFACE }} />
        <Ground x={352} left={false} />
        <polygon points={pts([[0, 150], [40, 150], [178, FLOOR], [0, FLOOR]])} fill={GREYS.light} style={line} strokeWidth={1.5} />
        <path d="M60 158 l7 -4 6 5 -6 5 z M84 178 l6 -5 7 4 -4 7 z M112 200 l7 -4 6 5 -7 5 z" fill={GREYS.mid} style={line} strokeWidth={1.5} strokeLinejoin="round" />
        <Stop y={150} />
        <rect x={352} y={G} width={48} height={7} style={{ fill: U.mid }} />
        <polyline points={pts(right(352).slice(0, 11))} fill="none" style={line} strokeWidth={2.5} strokeLinejoin="round" />
      </g>
      <Dumper x={18} y={150} tip={38} />
      <Shovel x={282} y={LEV[0]} />
      <T x={24} y={238} fill={ON_LIGHT} weight={700}>
        Loose rock
      </T>
      <T x={376} y={244} anchor="end" fill={ON_DEEP} weight={700}>
        Coal
      </T>
    </g>
  );
}

/**
 * u0-opencast: a pit cut from the side, with the six steps of the order of work as chips.
 * Flow screens may also pass s = 0 (no machines), s = 7 (a dumper from above, with the ground its driver cannot see) and
 * the hidden parameter `view` = 1 (the pit being refilled).
 */
export const opencastSim: SimDef = {
  id: "u0-opencast",
  primary: ["job", "machine"],
  title: "An opencast mine, cut from the side",
  params: [
    {
      key: "s", label: "Step in the order of work", min: 1, max: 6, step: 1, default: 1,
      options: [{ value: 1, label: "Topsoil" }, { value: 2, label: "Drill" }, { value: 3, label: "Blast" }, { value: 4, label: "Load" }, { value: 5, label: "Haul" }, { value: 6, label: "Dump" }],
    },
  ],
  compute: (p) => ({ job: p.s, machine: p.s }),
  outputs: [
    { key: "job", label: "Job", format: (v) => JOBS[Math.round(v)] ?? "" },
    { key: "machine", label: "Done with", format: (v) => MACHINES[Math.round(v)] ?? "" },
  ],
  caption: "Belkhari, a made-up mine. Not to scale: real haul roads climb far more gently.",
  v3: { viewH: VH },
  render: (p) => {
    if (p.s === 7) return <Blind />;
    if (p.view === 1) return <Refill />;
    const s = Math.round(p.s);
    const edge = s >= 3 ? 352 : 318;
    const soilFrom = s === 1 ? 336 : 352;
    return (
      <g>
        <defs>
          <Clip />
        </defs>
        <g clipPath="url(#u0-oc-clip)">
          <rect x={0} y={0} width={400} height={VH} style={{ fill: SURFACE }} />
          {/* the wall at the back of the pit, with the haul road climbing across it */}
          <polygon points={pts([[112, G], [edge, G], [edge, LEV[0]], [232, FLOOR], [112, FLOOR]])} fill={GREYS.light} />
          <polyline points={pts(ROAD)} fill="none" stroke={ON_LIGHT} strokeWidth={11} strokeLinejoin="round" />
          <polyline points={pts(ROAD)} fill="none" style={{ stroke: U.light }} strokeWidth={8} strokeLinejoin="round" />
          {/* the bank along the drop side of the road */}
          <polyline points={pts([[116, 111], [222, 137]])} fill="none" style={{ stroke: U.deep }} strokeWidth={3.5} strokeLinecap="round" />
          <Ground x={edge} />
          {s > 0 && <polygon points={pts([[0, 70], [40, 70], [80, G], [0, G]])} fill={GREYS.mid} style={line} strokeWidth={1.5} strokeLinejoin="round" />}
          {s > 0 && <polygon points={pts([[84, G], [92, s === 1 ? 88 : 82], [101, s === 1 ? 88 : 82], [109, G]])} style={{ fill: U.mid, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />}
          <rect x={s === 0 ? 318 : soilFrom} y={G} width={90} height={7} style={{ fill: U.mid }} />
          {/* steps stand against the light back wall, so their edges stay dark in both themes; the ground line meets the sky */}
          <polyline points={pts(LEFT.slice(1, 11))} fill="none" stroke={ON_LIGHT} strokeWidth={2.5} strokeLinejoin="round" />
          <polyline points={pts(LEFT.slice(0, 2))} fill="none" style={line} strokeWidth={2.5} />
          <polyline points={pts([...right(edge).slice(1, 11), [FX[0], FLOOR]])} fill="none" stroke={ON_LIGHT} strokeWidth={2.5} strokeLinejoin="round" />
          <polyline points={pts(right(edge).slice(0, 2))} fill="none" style={line} strokeWidth={2.5} />
          <polygon points="232,130 238,116 244,130" style={{ fill: U.deep, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
          {s === 6 && <Stop y={70} />}
          {s === 6 && <path d="M46 72 l7 -4 5 5 -6 4 z M61 84 l6 -4 6 4 -5 5 z" fill={GREYS.light} style={line} strokeWidth={1.5} strokeLinejoin="round" />}
          {s === 2 &&
            [326, 335, 344].map((x, i) => (
              <line key={x} x1={x} x2={x} y1={G + 1} y2={i === 2 ? 118 : 128} style={{ stroke: ON_LIGHT }} strokeWidth={3} />
            ))}
          {(s === 3 || s === 4) && (
            <polygon
              points={pts(s === 3 ? [[272, 130], [288, 119], [304, 114], [322, 106], [340, 107], [352, 103], [352, 130]] : [[310, 130], [322, 117], [338, 110], [352, 105], [352, 130]])}
              fill={GREYS.mid}
              style={line}
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          )}
          {s === 3 && <path d="M286 129 L294 119 L304 128 L312 114 L324 126 L332 108 M304 128 L324 126 L340 128 L352 114" fill="none" stroke={ON_LIGHT} strokeWidth={1.5} strokeLinejoin="round" />}
          {s === 4 && <path d="M322 129 L330 116 L342 128 L346 110" fill="none" stroke={ON_LIGHT} strokeWidth={1.5} strokeLinejoin="round" />}
        </g>
        {s === 1 && <Shovel x={312} y={G} />}
        {s === 2 && (
          <g>
            <line x1={344} x2={344} y1={G} y2={52} style={line} strokeWidth={5} strokeLinecap="round" />
            <polygon points="348,92 348,76 368,76 374,84 374,92" style={{ fill: U.mid, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
            <rect x={340} y={93} width={38} height={7} rx={3} fill={GREYS.deep} style={line} strokeWidth={1.5} />
          </g>
        )}
        {s === 4 && (
          <>
            <Dumper x={262} y={LEV[0]} load />
            <Shovel x={294} y={LEV[0]} />
          </>
        )}
        {s === 5 && <Dumper x={176} y={115} load turn={13} />}
        {s === 6 && <Dumper x={18} y={70} tip={38} />}
        {s > 0 && (
          <T x={70} y={70} fill={INK} weight={700}>
            Dump
          </T>
        )}
        {s === 1 && (
          <T x={122} y={90} fill={INK} weight={700}>
            Topsoil
          </T>
        )}
        <T x={376} y={181} anchor="end" fill={ON_LIGHT} weight={700}>
          Overburden
        </T>
        <T x={376} y={244} anchor="end" fill={ON_DEEP} weight={700}>
          Coal
        </T>
      </g>
    );
  },
};

export const U0L5_SIMS: SimDef[] = [opencastSim];
