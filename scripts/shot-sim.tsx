/**
 * Dev tool: one sim drawing to a PNG, light and dark, without a build.
 *   NODE_PATH=$(npm root -g) npx tsx --tsconfig scripts/tsconfig.json scripts/shot-sim.tsx <sim-id> <out-dir> ['{"param":1}' …]
 */
import { renderToStaticMarkup } from "react-dom/server";
import { createElement, type ReactNode } from "react";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { ALL_SIMS } from "../src/content/sims";
import { FAMILIES } from "../src/components/ds/v3/tokens";
import { familyOf } from "../src/lib/family";

const [id, out, ...states] = process.argv.slice(2);
const def = ALL_SIMS.find((s) => s.id === id);
if (!def || !out) throw new Error("usage: shot-sim.tsx <sim-id> <out-dir> [params json…]");
const f = FAMILIES[familyOf(id.split("-")[0])];
const base = Object.fromEntries(def.params.map((p) => [p.key, p.default]));
const vars = (dark: boolean) =>
  `--u-light:${f.light};--u-mid:${f.mid};--u-deep:${f.deep};--u-ink:${dark ? f.ink.dark : f.ink.light};--text:${dark ? "#F5F5F5" : "#141414"};--text-2:${dark ? "#C7C7C7" : "#4A4A4A"};--text-3:#8A8A8A;--surface:${dark ? "#1C1C1C" : "#FFFFFF"};--success:#22C55E;--danger:#EF4444`;
async function main() {
  const cells = (states.length ? states : ["{}"]).flatMap((s) =>
    [false, true].map((dark) => {
      const p = { ...base, ...(JSON.parse(s) as Record<string, number>) };
      const svg = renderToStaticMarkup(createElement("svg", { viewBox: `0 0 400 ${def!.v3?.viewH ?? 240}`, width: 400 }, def!.render(p, def!.compute(p), 0) as ReactNode));
      const outs = def!.outputs.map((o) => `${o.label}: ${o.format ? o.format(def!.compute(p)[o.key], def!.compute(p), p) : def!.compute(p)[o.key].toFixed(o.digits ?? 2)}`).join(" · ");
      return `<div style="${vars(dark)};background:var(--surface);color:var(--text);padding:16px;width:400px">${svg}<small>${s} ${outs}</small></div>`;
    }),
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { chromium } = createRequire(import.meta.url)("playwright") as { chromium: { launch(): Promise<any> } };
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 900, height: 600 } });
  await page.setContent(`<body style="margin:0;font-family:Figtree,Arial,sans-serif;display:grid;grid-template-columns:1fr 1fr">${cells.join("")}</body>`);
  mkdirSync(out, { recursive: true });
  await page.screenshot({ path: `${out}/${id}.png`, fullPage: true });
  await b.close();
}
main();
