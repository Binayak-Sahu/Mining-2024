import type { SimDef } from "@/lib/types";
import { T, GREYS, INK, ON_DEEP, ON_LIGHT, SURFACE, U, pts } from "@/components/sim/v3";

/** u0-opencast: the picture for u0-l5, "An Opencast Mine from Zero" (Phase 21). */

type P = [number, number];

const VH = 300;
/**
 * Heights follow PIT in mine.ts: 3 m of soft ground (one low bench, Reg. 106(4) CMR 2017), 3 rock benches of 11 m, 10 m of coal.
 * Ground level, then the top of the rock and the flat tops of the benches going down; the last one is the top of the coal.
 */
const G = 100;
const LEV = [110, 147, 184, 220];
const FLOOR = 254;
const FX = [140, 192] as const;

/** Where the soft ground is cut back, left and right. */
const SL = 94;
const SR = 377;
/** Ground left of the pit: one low, wide step in the soft ground, then three rock steps. */
const LEFT: P[] = [[0, G], [SL, G], [SL, LEV[0]], [124, LEV[0]], [124, LEV[1]], [129, LEV[1]], [129, LEV[2]], [134, LEV[2]], [134, LEV[3]], [FX[0], LEV[3]], [FX[0], FLOOR], [0, FLOOR]];
/** Ground right of the pit, where the work goes on. `x` is the edge of the top rock bench: 318 before the blast, 346 once the slice is gone. */
const right = (x: number): P[] => [[400, G], [SR, G], [SR, LEV[0]], [x, LEV[0]], [x, LEV[1]], [232, LEV[1]], [232, LEV[2]], [214, LEV[2]], [214, LEV[3]], [FX[1], LEV[3]], [FX[1], FLOOR], [400, FLOOR]];
const ROAD: P[] = [[92, 102], [126, 107], [232, 150], [138, 176], [206, 201], [148, 227], [187, 252]];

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

/** Top of the dump beside the pit. */
const DUMP = 79;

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
        <Ground x={346} left={false} />
        <polygon points={pts([[0, 150], [40, 150], [178, FLOOR], [0, FLOOR]])} fill={GREYS.light} style={line} strokeWidth={1.5} />
        <path d="M60 158 l7 -4 6 5 -6 5 z M84 178 l6 -5 7 4 -4 7 z M112 200 l7 -4 6 5 -7 5 z" fill={GREYS.mid} style={line} strokeWidth={1.5} strokeLinejoin="round" />
        <Stop y={150} />
        <rect x={SR} y={G} width={400 - SR} height={7} style={{ fill: U.mid }} />
        <polyline points={pts(right(346).slice(0, 11))} fill="none" style={line} strokeWidth={2.5} strokeLinejoin="round" />
      </g>
      <Dumper x={18} y={150} tip={38} />
      <Shovel x={282} y={LEV[1]} />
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
  caption: "Belkhari, a made-up mine. Not to scale: real benches are much wider, and haul roads climb far more gently.",
  v3: { viewH: VH },
  render: (p) => {
    if (p.s === 7) return <Blind />;
    if (p.view === 1) return <Refill />;
    const s = Math.round(p.s);
    const edge = s >= 3 ? 346 : 318;
    const soilFrom = s === 0 ? SR : 389;
    return (
      <g>
        <defs>
          <Clip />
        </defs>
        <g clipPath="url(#u0-oc-clip)">
          <rect x={0} y={0} width={400} height={VH} style={{ fill: SURFACE }} />
          {/* the wall at the back of the pit, with the haul road climbing across it */}
          <polygon points={pts([[SL, G], [SR, G], [SR, LEV[0]], [edge, LEV[0]], [edge, LEV[1]], [232, FLOOR], [SL, FLOOR]])} fill={GREYS.light} />
          <polyline points={pts(ROAD)} fill="none" stroke={ON_LIGHT} strokeWidth={11} strokeLinejoin="round" />
          <polyline points={pts(ROAD)} fill="none" style={{ stroke: U.light }} strokeWidth={8} strokeLinejoin="round" />
          {/* the bank along the drop side of the road */}
          <polyline points={pts([[132, 116], [222, 152.5]])} fill="none" style={{ stroke: U.deep }} strokeWidth={3.5} strokeLinecap="round" />
          <Ground x={edge} />
          {s > 0 && <polygon points={pts([[0, DUMP], [40, DUMP], [68, G], [0, G]])} fill={GREYS.mid} style={line} strokeWidth={1.5} strokeLinejoin="round" />}
          {s > 0 && <polygon points={pts([[70, G], [77, s === 1 ? 93 : 89], [83, s === 1 ? 93 : 89], [90, G]])} style={{ fill: U.mid, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />}
          <rect x={soilFrom} y={G} width={400 - soilFrom} height={7} style={{ fill: U.mid }} />
          {/* where the soft ground ends and the rock begins */}
          <path d={`M0 ${LEV[0]} H${SL} M${SR} ${LEV[0]} H400`} stroke={ON_LIGHT} strokeWidth={1.5} />
          {/* steps stand against the light back wall, so their edges stay dark in both themes; the ground line meets the sky */}
          <polyline points={pts(LEFT.slice(1, 11))} fill="none" stroke={ON_LIGHT} strokeWidth={2.5} strokeLinejoin="round" />
          <polyline points={pts(LEFT.slice(0, 2))} fill="none" style={line} strokeWidth={2.5} />
          <polyline points={pts([...right(edge).slice(1, 11), [FX[0], FLOOR]])} fill="none" stroke={ON_LIGHT} strokeWidth={2.5} strokeLinejoin="round" />
          <polyline points={pts(right(edge).slice(0, 2))} fill="none" style={line} strokeWidth={2.5} />
          <polygon points="232,147 238,133 244,147" style={{ fill: U.deep, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
          {s === 6 && <Stop y={DUMP} />}
          {s === 6 && <path d="M43 80 l6 -4 5 5 -6 4 z M55 90 l5 -4 6 4 -5 5 z" fill={GREYS.light} style={line} strokeWidth={1.5} strokeLinejoin="round" />}
          {s === 2 &&
            [322, 330, 338].map((x, i) => (
              <line key={x} x1={x} x2={x} y1={LEV[0] + 1} y2={i === 2 ? 130 : 145} style={{ stroke: ON_LIGHT }} strokeWidth={3} />
            ))}
          {(s === 3 || s === 4) && (
            <polygon
              points={pts(s === 3 ? [[266, 147], [282, 134], [298, 128], [316, 118], [334, 119], [346, 114], [346, 147]] : [[304, 147], [316, 132], [332, 123], [346, 117], [346, 147]])}
              fill={GREYS.mid}
              style={line}
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          )}
          {s === 3 && <path d="M280 146 L288 132 L298 145 L306 125 L318 143 L326 120 M298 145 L318 143 L334 145 L346 127" fill="none" stroke={ON_LIGHT} strokeWidth={1.5} strokeLinejoin="round" />}
          {s === 4 && <path d="M316 146 L324 129 L336 145 L340 121" fill="none" stroke={ON_LIGHT} strokeWidth={1.5} strokeLinejoin="round" />}
        </g>
        {s === 1 && <Shovel x={353} y={LEV[0]} />}
        {s === 2 && (
          <g>
            <line x1={338} x2={338} y1={LEV[0]} y2={62} style={line} strokeWidth={5} strokeLinecap="round" />
            <polygon points="341,102 341,86 359,86 366,94 366,102" style={{ fill: U.mid, stroke: INK }} strokeWidth={1.5} strokeLinejoin="round" />
            <rect x={334} y={103} width={35} height={7} rx={3} fill={GREYS.deep} style={line} strokeWidth={1.5} />
          </g>
        )}
        {s === 4 && (
          <>
            <Dumper x={260} y={LEV[1]} load />
            <Shovel x={290} y={LEV[1]} />
          </>
        )}
        {s === 5 && <Dumper x={176} y={123.5} load turn={22} />}
        {s === 6 && <Dumper x={18} y={DUMP} tip={38} />}
        {s > 0 && (
          <T x={70} y={70} fill={INK} weight={700}>
            Dump
          </T>
        )}
        {s === 1 && (
          <T x={96} y={92} fill={INK} weight={700}>
            Topsoil
          </T>
        )}
        {s === 0 && (
          <>
            <line x1={388} x2={388} y1={84} y2={105} style={line} strokeWidth={1.5} />
            <T x={376} y={78} anchor="end" fill={INK} weight={700}>
              Soft ground
            </T>
          </>
        )}
        <T x={376} y={203} anchor="end" fill={ON_LIGHT} weight={700}>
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
