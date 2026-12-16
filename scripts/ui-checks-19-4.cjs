/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-unused-vars -- plain Node/CJS check runner (Playwright from the global install) */
// Phase 19.4 checks: compact wrong-answer strip, switch tracks, 44 px nav tabs, drill. Usage: NODE_PATH=$(npm root -g) node scripts/ui-checks-19-4.cjs (serve out/ on :4310 with the base path first).
const { chromium } = require("playwright");
const base = "http://localhost:4310/Mining-2024";
const OUT = ".audit/p19-4"; require("fs").mkdirSync(OUT, { recursive: true });
const INSPECTOR = JSON.stringify({ state: { masterUnlock: true, muted: true }, version: 1 });
(async () => {
  const b = await chromium.launch();
  const res = [];
  for (const scheme of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: scheme, serviceWorkers: "block" });
    const prefsRaw = await (async () => null)();
    await ctx.addInitScript(([p, sc]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("strata-prefs", p); localStorage.setItem("strata-qa", "1"); }, [JSON.stringify({ state: { masterUnlock: true, muted: true, theme: scheme === "dark" ? "dark" : "light" }, version: 1 }), scheme]);
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message.slice(0, 120)));
    p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 120)));
    // lesson: walk to first predict-like screen with options, tap a wrong option
    await p.goto(base + "/lesson/u7-l2/", { waitUntil: "networkidle" });
    let found = false;
    for (let step = 0; step < 14 && !found; step++) {
      const radios = await p.locator('[role="radiogroup"] button, .answer-tile').count();
      if (radios >= 3) { found = true; break; }
      const cta = p.locator(".action-bar button").last();
      if (await cta.count()) await cta.click().catch(() => {});
      await p.waitForTimeout(350);
    }
    res.push([scheme, "reached options", found]);
    if (found) {
      const tiles = p.locator(".answer-tile");
      const n = await tiles.count();
      // try each option until a wrong one yields the strip
      let strip = false;
      for (let k = 0; k < n && !strip; k++) {
        await tiles.nth(k).click(); await p.waitForTimeout(150);
        await p.locator(".action-bar button", { hasText: "Check" }).click(); await p.waitForTimeout(500);
        strip = (await p.getByText("Tap another answer, then Check.").count()) > 0;
        if (!strip) { // was right; continue button; go on isn't possible - break
          break;
        }
      }
      res.push([scheme, "strip shown", strip]);
      if (strip) {
        await p.screenshot({ path: `${OUT}/strip-${scheme}.png` });
        const tryAgain = await p.getByText("Try again").count();
        res.push([scheme, "no Try again button", tryAgain === 0]);
        const whyPill = await p.getByRole("button", { name: "Why?" }).count();
        res.push([scheme, "no Why? pill on strip", whyPill === 0]);
        // tap another not-struck option directly
        const enabled = p.locator(".answer-tile:not([disabled])");
        await enabled.first().click(); await p.waitForTimeout(400);
        res.push([scheme, "strip dismissed after tap", (await p.getByText("Tap another answer, then Check.").count()) === 0]);
        const chk = p.locator(".action-bar button", { hasText: "Check" });
        res.push([scheme, "Check enabled", (await chk.count()) > 0 && await chk.isEnabled()]);
        await p.screenshot({ path: `${OUT}/after-tap-${scheme}.png` });
      }
    }
    const ov = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    res.push([scheme, "lesson overflow", ov]);
    // profile toggles
    await p.goto(base + "/profile/", { waitUntil: "networkidle" });
    const sw = p.locator('[role="switch"]');
    const sn = await sw.count();
    res.push([scheme, "switch rows", sn]);
    const states = await p.locator('[data-switch]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width + "x" + e.getBoundingClientRect().height));
    res.push([scheme, "tracks", states.join(",")]);
    const rowH = await sw.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    res.push([scheme, "switch row heights", rowH.join(",")]);
    await sw.first().scrollIntoViewIfNeeded();
    await p.screenshot({ path: `${OUT}/toggles-${scheme}.png` });
    const before = await p.locator("[data-switch]").first().getAttribute("data-switch");
    await sw.first().click(); await p.waitForTimeout(300);
    const after = await p.locator("[data-switch]").first().getAttribute("data-switch");
    res.push([scheme, "toggle flips", before + "→" + after]);
    res.push([scheme, "profile overflow", await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)]);
    // drill empty state
    await p.goto(base + "/law/cmr/drill/", { waitUntil: "networkidle" });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/drill-${scheme}.png` });
    res.push([scheme, "drill overflow", await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)]);
    res.push([scheme, "console errors", errs.length + " " + errs.join(" | ")]);
    await ctx.close();
  }
  // desktop nav
  for (const scheme of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, serviceWorkers: "block" });
    const p = await ctx.newPage(); const errs = [];
    p.on("pageerror", (e) => errs.push(e.message.slice(0, 120)));
    p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 120)));
    await p.goto(base + "/", { waitUntil: "networkidle" });
    const h = await p.locator("header nav a").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    res.push([scheme + " 1440", "nav tab heights", h.join(",")]);
    res.push([scheme + " 1440", "errors", errs.length]);
    await p.screenshot({ path: `${OUT}/nav-${scheme}.png`, clip: { x: 0, y: 0, width: 1440, height: 120 } });
    await ctx.close();
  }
  console.log(res.map((r) => r.join(" | ")).join("\n"));
  await b.close();
})();
