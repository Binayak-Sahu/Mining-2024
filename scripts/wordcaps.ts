/** Word-cap report (Phase 19.5): situation scene ≤ 30, scene+options ≤ 80, any `why` ≤ 30. Run: npx tsx scripts/wordcaps.ts [--json] */
import { UNITS } from "../src/content";
import { MGMT_FLOWS } from "../src/content/mgmtFlows";
import type { FlowScreen } from "../src/lib/types";
export const CAPS = { scene: 30, screen: 80, why: 30 };
const w = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
export type Over = { at: string; idx: number; kind: string; scene?: number; screen?: number; whys: number[] };
export function overs(at: string, flow: FlowScreen[]): Over[] {
  const out: Over[] = [];
  flow.forEach((f, idx) => {
    if (f.kind !== "situation" && f.kind !== "check" && f.kind !== "predict") return;
    const whys = f.why.map((x, i) => (w(x) > CAPS.why ? i : -1)).filter((i) => i >= 0);
    const o: Over = { at, idx, kind: f.kind, whys };
    let bad = whys.length > 0;
    if (f.kind === "situation") {
      const sc = w(f.scene), sr = sc + f.options.reduce((a, x) => a + w(x), 0);
      o.scene = sc; o.screen = sr;
      if (sc > CAPS.scene || sr > CAPS.screen) bad = true;
    }
    if (bad) out.push(o);
  });
  return out;
}
export function allOvers(): Over[] {
  const r: Over[] = [];
  for (const u of UNITS) for (const l of u.lessons) for (const st of l.stages) if (st.kind === "theory" && st.flow) r.push(...overs(l.id, st.flow));
  for (const [k, f] of Object.entries(MGMT_FLOWS)) r.push(...overs("mgmt:" + k, f.flow));
  return r;
}
if (process.argv[1]?.endsWith("wordcaps.ts")) {
  const r = allOvers();
  if (process.argv.includes("--json")) console.log(JSON.stringify(r));
  else {
    const by = new Map<string, Over[]>();
    r.forEach((o) => by.set(o.at, [...(by.get(o.at) ?? []), o]));
    for (const [k, v] of by) console.log(k, v.map((o) => `#${o.idx}${o.kind[0]}${o.scene !== undefined ? ` sc${o.scene}/sr${o.screen}` : ""}${o.whys.length ? ` why[${o.whys}]` : ""}`).join("  "));
    console.log(`\n${by.size} flows, ${r.length} screens over`);
  }
}
