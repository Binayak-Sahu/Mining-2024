/* eslint-disable @typescript-eslint/no-require-imports -- plain Node/CJS check runner (Playwright from the global install). */
/**
 * Phase 19.1 trust checks (regressions for the 19.0 triage items T1 and T2).
 *
 *   npm run build && PORT=4310 node scripts/serve-out.mjs &
 *   NODE_PATH=$(npm root -g) node scripts/trust-checks.cjs http://localhost:4310 [walks]
 *
 *  1. offline   After one online load (service worker installed, precache complete), every dynamic route group opens
 *               offline the first time: a lesson, a unit, a law book, a law stop, a law drill, a DGMS paper.
 *  2. weekday   The export is built on one day and opened on another: Home's streak row (1440 px) rings the phone's
 *               own weekday, not the build day's.
 *  3. hydration Fresh-profile walks of / and /lesson/u7-l2/ (Inspector on, clock moved 3 days past the build) log
 *               0 React #418/#423/#425 hydration errors.
 * Exit code 1 on any failure.
 */
const { chromium } = require("playwright");

const base = (process.argv[2] || "http://localhost:4310").replace(/\/$/, "");
const walks = Number(process.argv[3] || 3);
let failures = 0;
const ok = (name, pass, detail = "") => {
  if (!pass) failures++;
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};
const INSPECTOR = JSON.stringify({ state: { theme: "system", muted: true, masterUnlock: true, theoryFirst: true }, version: 1 });

async function offline(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  await p.goto(base + "/", { waitUntil: "networkidle" });
  const want = await p.evaluate(async () => (await (await fetch("precache.json", { cache: "no-store" })).json()).files.length);
  await p.waitForFunction(
    async (n) => {
      const r = await navigator.serviceWorker.getRegistration();
      if (!r || !r.active) return false;
      const name = (await caches.keys()).filter((k) => k.startsWith("strata-") && k !== "strata-runtime").sort().pop();
      return !!name && (await (await caches.open(name)).keys()).length >= n * 0.98;
    },
    want,
    { timeout: 240000, polling: 1000 },
  );
  await p.reload({ waitUntil: "networkidle" });
  await ctx.setOffline(true);
  for (const r of ["/lesson/u3-l1/", "/unit/u4/", "/law/osh/", "/law/cmr/cmr-assistant-managers/", "/law/rules/drill/", "/exam/paper/b/"]) {
    const bad = [];
    const onRes = (res) => res.status() >= 500 && bad.push(`${res.status()} ${res.url().replace(base, "")}`);
    p.on("response", onRes);
    await p.goto(base + r).catch((e) => bad.push(e.message.slice(0, 60)));
    await p.waitForTimeout(1500);
    const text = (await p.evaluate(() => document.body.innerText).catch(() => "")).replace(/\s+/g, " ");
    p.off("response", onRes);
    const chunkMiss = bad.filter((x) => /\/_next\/static\//.test(x));
    ok(`offline cold open ${r}`, !/Something went wrong|^Offline/.test(text) && chunkMiss.length === 0 && text.length > 40, chunkMiss[0] || (text.length <= 40 ? `body "${text}"` : ""));
  }
  await ctx.close();
}

async function weekday(b) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  for (const days of [1, 3]) {
    await p.clock.install({ time: new Date(Date.now() + days * 86400000) }).catch(() => {});
    await p.goto(base + "/", { waitUntil: "networkidle" });
    await p.waitForTimeout(400);
    const res = await p.evaluate(() => {
      const want = (new Date().getDay() + 6) % 7;
      const row = [...document.querySelectorAll("aside .grid-cols-7 > div")];
      const ringed = row.findIndex((d) => d.querySelector("span")?.className.includes("border-energy"));
      return { want, ringed, n: row.length };
    });
    ok(`Home weekday ring (+${days} d)`, res.n === 7 && res.ringed === res.want, `ringed ${res.ringed}, phone's weekday ${res.want}`);
  }
  await ctx.close();
}

async function hydration(b) {
  let total = 0;
  for (let i = 0; i < walks; i++) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: i % 2 ? "allow" : "block" });
    await ctx.addInitScript((prefs) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("strata-prefs", prefs);
    }, INSPECTOR);
    const p = await ctx.newPage();
    await p.clock.install({ time: new Date(Date.now() + 3 * 86400000) });
    const hits = [];
    p.on("pageerror", (e) => /#4(18|23|25)\b|hydrat/i.test(e.message) && hits.push(e.message.slice(0, 60)));
    p.on("console", (m) => m.type() === "error" && /#4(18|23|25)\b|hydrat/i.test(m.text()) && hits.push(m.text().slice(0, 60)));
    for (const r of ["/", "/lesson/u7-l2/", "/", "/lesson/u7-l2/", "/"]) {
      await p.goto(base + r, { waitUntil: "networkidle" }).catch(() => {});
      await p.waitForTimeout(250);
    }
    total += hits.length;
    ok(`fresh-profile walk ${i + 1} (/ and /lesson/u7-l2/, sw ${i % 2 ? "on" : "off"})`, hits.length === 0, hits[0] || "");
    await ctx.close();
  }
  return total;
}

(async () => {
  const b = await chromium.launch();
  const only = process.env.ONLY;
  if (!only || only === "offline") await offline(b);
  if (!only || only === "weekday") await weekday(b);
  if (!only || only === "hydration") await hydration(b);
  await b.close();
  console.log(`\n${failures} failure(s)`);
  process.exit(failures ? 1 : 0);
})();
