# STRATA — Build Progress Log

Lossless state log for multi-session builds. Update at the end of every phase.

## Stack
Next.js 15 (App Router, static SSG) · TypeScript strict · Tailwind CSS v4 · framer-motion · lucide-react · zustand (persist → localStorage key `strata-progress-v1`; UI prefs in `strata-prefs`) · self-hosted Plus Jakarta Sans + JetBrains Mono (@fontsource-variable).
All simulations are hand-built SVG (400×240 viewBox) — no WebGL dependency was needed, so `three` is not installed.

## Architecture
| Concern | Path |
|---|---|
| Domain types (Stage union, SimDef, Unit, Lesson, CodexEntry) | `src/lib/types.ts` |
| Gamification store (XP, streak, hearts lost, lessons, codex, formulas, Leitner SRS, free-roam) | `src/lib/store.ts` |
| Ranks, XP table, hearts per lesson | `src/lib/ranks.ts` |
| Unlock logic (sequential lessons, boss gate) | `src/lib/progress.ts` |
| Safe expression evaluator (scratch calculator, degrees trig) | `src/lib/calc.ts` |
| Date keys / streak maths | `src/lib/date.ts` |
| SVG primitives (Txt, Arrow, Dim, Meter, Plot, sample) | `src/components/sim/svg.tsx` |
| Sim runtime (SimCanvas, Readouts, Controls, SimView) | `src/components/sim/SimView.tsx` |
| 7 card engines | `src/components/cards/*.tsx` |
| Lesson player (hearts, XP, codex unlock, SRS capture, fail/retry) | `src/components/LessonPlayer.tsx` |
| Pages: Campaign skill tree, Unit map, Codex, Warmup, Profile | `src/components/pages/*.tsx`, `src/app/**` |
| Content registry | `src/content/index.ts`, `src/content/units/*.ts`, `src/content/sims/*.tsx` |
| Design tokens, light/dark ramps, 3D buttons/tiles, slider, plate, animations | `src/app/globals.css` |
| Theme + sound prefs (device-local), no-flash theme boot | `src/lib/prefs.ts` |
| Web Audio tactile sound + haptics (global listener) | `src/lib/sfx.ts`, `src/components/shell/ClientEffects.tsx` |
| SVG material library (strata hatch patterns, metal/rock gradients, filters) | `src/components/sim/defs.tsx` (`MAT`) |
| Expedition map (strata bands, S-curve path, nodes) | `src/components/pages/ExpeditionPath.tsx`, `strata.ts` |
| Custom slider | `src/components/ui/Slider.tsx` |

### Content authoring contract
- A **SimDef** = params (sliders / segmented options) + `compute(p)` + `outputs` (tone/format) + `render(p, o, t)` SVG.
- Every lesson follows the 5-stage loop: `theory` → `sim` and/or `predict` → `equation` → `numeric` → `crisis` and/or `swipe`.
- Theory stage reuses a sim's render as the layered diagram, with numbered hotspots in viewBox coordinates.
- SRS key = `${lessonId}#${stageIndex}`; formula codex key = `${lessonId}#eq${stageIndex}`.
- `npm run validate` (scripts/validate-content.ts) proves every SimLab goal is reachable by grid search, hotspots are in-bounds, every crisis phase has exactly one correct option, and every sim renders.
- QA flag: `localStorage["strata-qa"]="1"` keeps one heart so automated walkthroughs can traverse lessons.
- Optional `SimDef.handles` add direct-manipulation grips on the canvas: `{ key, axis, at(p,o) → [x,y], toValue(coord,p) }`; the runtime clamps and snaps to the param's range/step. Theory hotspots are placed over the same render, so diorama upgrades must keep geometry (only fills/overlays change).
- Theming: author UI in light-mode semantics with `slate-*`, `bg-surface`, `bg-canvas`; `.dark` on `<html>` remaps the neutral ramp and accent tints. Since Phase 15.5e every panel follows the theme (DESIGN.md §5.13); only the simulation plates stay daylight-lit in both themes.

## Phase checklist
- [x] **Phase 1** — scaffold, store, Codex, Campaign tree, Unit map, Warmup (SRS), Profile, 7 card engines, Orientation unit (U0) exercising every engine. `npm run build` ✓, `tsc --noEmit` ✓, Playwright walkthrough ✓ (0 console errors).
- [x] **Phase 2** — Unit 1 (6 lessons + boss: coal genesis/rank, ore genesis/supergene, apparent dip, faults, RQD core logging, UNFC & reserves) and Unit 2 (5 lessons + boss: access selection & shaft pillar, sinking cycle & Galloway stage, freezing/cementation, burn-cut drift blasting, roadheader/CM/TBM). 11 new sims in `src/content/sims/u1.tsx`, `u2.tsx`. `npm run validate` ✓ (goal reachability), build ✓.
- [x] **Phase 3** — Unit 3 (7 lessons + boss: Kirsch stresses, Griffith/MC/HB failure, RMR/Q/GSI, roof bolting beam theory, pillar design SM & CMRI, slope stability, subsidence & rockbursts) and Unit 4 (5 lessons + boss: drilling mechanics, explosive thermochemistry/detonation, Kuz-Ram, NONEL delay & misfires, PPV/airblast/flyrock with DGMS TC 7/1997). 12 new sims. Validator upgraded with 1/2/3-parameter subset search. validate ✓ build ✓ walkthrough ✓.
- [x] **Phase 4** — Unit 5 (5 lessons + boss: pit geometry/SR vs BESR, dragline cut-and-cast, truck–shovel match factor, haul-road physics, dump stability), Unit 6 (4 lessons + boss: depillaring goaf/main fall/air blast, longwall abutments & shields, stope dilution, block-cave draw ellipsoids) and Unit 7 (7 lessons + boss: gases & Coward's triangle, Atkinson networks/regulators, fans/stall/NVP, psychrometry & CMR heat limits, spontaneous combustion ratios, coal-dust & stone dusting, pumping & NPSH). 16 new sims. validate ✓ (272 stages) build ✓ walkthrough ✓ (0 runtime errors).
- [x] **Phase 5** — Unit 8 (6 lessons + boss: traverse/Bowditch, Weisbach & gyro, Bond comminution, settling/flotation/washability, restricted-neutral earthing & FLP/IS, Koepe winding & safety devices), Unit 9 (4 lessons + boss: DCF with royalty/DMF/NMET, grade–tonnage/Lane/Gy, Lerchs–Grossmann 2-D DP pit optimiser, slope-radar inverse velocity & telemetry triage), Unit 10 (5 lessons + boss: statutory architecture & duties, gassiness & air standards, SMP/HIRA/WRAC risk matrix, fault trees, rescue BA planning & first aid; boss = sealed-fire recovery). 15 new sims. validate ✓ (373 stages / 11 units) · tsc ✓ · lint ✓ · build ✓ (85 static pages) · Playwright walkthrough of every lesson ✓ (0 runtime errors).

- [x] **Phase 6 — Mega-upgrade**
  - **6 new SimLabs** (`src/content/sims/phase6.tsx`), inserted as stage 3 of their lessons and linked to Codex sheets via `CodexEntry.sims`: three-point dip & strike (u1-l3), plane/wedge/circular(Bishop)/toppling slope modes (u3-l6), longwall DERD/AFC/shield face cycle (u6-l2), BG vs LTCC thick-seam (u6-l1), froth flotation circuit with grade–recovery curve (u8-l4), FLP/IS zoning troubleshooter with event injection (u8-l5).
  - **Store v2 migration** (`migrateState` in `src/lib/store.ts`): SRS and formula keys in the six lessons are re-indexed (+1 at/after index 2). Adds exam history.
  - **Statutory audit** (`src/content/statutes.ts`): 19 rules, each with citation and status (verified / standard / unconfirmed). Verified against CMR 2017 text: Reg. 153 (O₂ ≥ 19 %, CO₂ ≤ 0.5 %, CH₄ 0.75 % return / 1.25 % anywhere), Reg. 166 (gas "detected" at 0.1/0.5/1.25 % by degree → withdraw & fence), Reg. 169 (power cut-off > 1.25 %), Reg. 111/112 (galleries ≤ 4.8 m × 3 m), Reg. 2 degree definitions, Reg. 178 lighting (+ DGMS Cir. Legis. 02/2017 opencast lux). Removed the legacy "withdraw at 2 %" rule everywhere. Flagged as unconfirmed: wet-bulb 30.5/33.5 °C, CO 50 ppm, 6 m³/min & 2.5 m³/min/t air quantity, pillar-size table, 750 mA restricted-neutral clause, underground lux values. Codex has a new **Statutes** tab.
  - **DGMS Exam Simulator** (`/exam`, `src/lib/exam.ts`): 374-question bank from predict/crisis/swipe/numeric stages + statute register; 25-question, 30-minute papers with weighted sampling (numericals ×3, crises ×2.5, boss ×1.5), quotas (≥ 7 numericals, ≥ 8 statutory), ≤ 4 per unit, shuffled options; step-by-step derivation review; per-unit and historical weak-unit analytics; optional weak-unit focus.
  - **Field Calculators** (`/tools`): Atkinson, Pillar FoS (SM + CMRI + Reg. 111 check), Kuz-Ram, PPV/DGMS limit, BESR, three-point dip & strike, pump head/NPSH.
  - **Sim Lab** (`/lab?sim=<id>`): free-play of all 61 simulations; Codex thumbnails deep-link here.
  - Verified: validate ✓ (379 stages, exam bank, tools, statutes) · tsc ✓ · lint ✓ · build ✓ (88 pages) · Playwright: 6 new sims (every option/slider), host lessons, full exam flow, all 7 calculators, Codex statutes — 0 console/runtime errors.

- [x] **Phase 7 — Statutory verification, GitHub Pages, offline PWA**
  - `src/content/statutes.ts`: all 7 previously unconfirmed rules replaced with owner-verified values and citations (`verifiedBy: "owner"`): wet bulb 33.5 °C / ≥ 1.0 m/s above 30.5 °C (CMR 2017 Reg. 153(2)(d)); CO 50 ppm, withdraw at ≥ 50 ppm; air quantity max(6 m³/min per person in largest shift, 2.5 m³/min per t/day) (Reg. 153(2)(a)); pillar centres table (Reg. 111(4), exported as `PILLAR_TABLE` / `minPillarCentres`, used by the Pillar FoS calculator); earth fault 750 mA (250–1100 V UG) / 50 A (1.1–11 kV OC) (CEA Safety Regulations 2023, Reg. 102); illumination UG face 10 / roads 5 / pit bottom 20 lux (Cir. 18/1975), OC 15H/25V, haul roads 10H, dumps 15H/15V (Cir. 02/2017; CMR 2017 Reg. 178(2)(b)); Degree III (Reg. 2(1)(zc)). 0 unconfirmed entries remain. Lesson, Codex and exam text updated; 5 new statute exam questions (bank 379).
  - Static export: `next.config.ts` (`output: "export"`, `trailingSlash`, unoptimised images, `basePath`/`assetPrefix` from `NEXT_PUBLIC_BASE_PATH`), `public/.nojekyll`, `.github/workflows/deploy.yml` (validate → tsc → lint → build → Pages on push to `main`). `npm start` now serves `out/` via `scripts/serve-out.mjs`.
  - PWA: `public/manifest.json`, icons (`scripts/make-icons.mjs` renders `icon.svg` → 192/512/maskable/apple-touch), `public/sw.js` (precaches every exported file listed in `out/precache.json` generated by `scripts/build-sw.mjs`; network-first pages, cache-first assets; versioned caches), registered by `src/components/shell/PwaRegister.tsx`.
  - Mobile: ≥ 44 px tap targets on coarse pointers (global CSS + header/back links, enlarged invisible hotspot hit areas r = 28), 44 px slider tracks with 28 px thumbs, `touch-action` on diagrams/sliders/swipe cards, safe-area viewport.
  - Sync: `src/lib/sync.ts` + `SyncCard` (Profile, header ⇄ icon): export JSON; import with validation, schema migration, and Replace or Merge (union of unlocks, best lesson records, max counters).
  - Verified: validate ✓ · tsc ✓ · lint ✓ · build ✓ (208 files, 3.2 MB precache). Playwright (Pixel 7 / iPhone 13) on the `/Mining-2024` base-path build: assets/manifest resolve, SW controls page with 208 cached entries, 5 never-visited pages load offline, export → reset → import(replace) → merge round-trip correct, malformed file rejected, no undersized tap targets, no horizontal overflow, 0 console errors.

- [x] **Phase 7.1** — Citations corrected: lighting → CMR 2017 Reg. 178(2)(b); earth-fault limit → CEA Safety Regulations 2023, Reg. 102. Discrepancy notes removed.

- [x] **Phase 8 — "Tactile Engineering Studio" redesign**
  - **Audit findings:** flat list home with no sense of journey; uniform white boxes on a navy grid; raw browser sliders and flat buttons with no press feedback; wireframe-flat diagrams that could only be driven from sliders below them; 7-item top nav out of thumb reach on phones; no sound, spring or reward feedback in lessons.
  - **Design system:** warm alabaster `#F7F7F5` (Crisp Daylight) / obsidian `#0B0F19` (Underground Shift Mode) with a token-remapped slate ramp, multi-layer card shadows, Plus Jakarta Sans + JetBrains Mono for telemetry, chunky 3D buttons (`.btn-3d` tones) and answer tiles (`.tile-3d`), Brilliant-style slider with gradient fill, 3D thumb and floating value pill (native range input kept on top for keyboard/a11y/touch). Theme toggle (device / light / dark, no-flash boot script) and mute toggle in the header; Profile has an Appearance & sound card.
  - **Sound & haptics:** Web Audio-synthesised tap clicks, slider detent ticks, correct triad chime, wrong thud, unlock arpeggio, completion fanfare, heart-loss blip; `navigator.vibrate` on phones; all silenced by the mute toggle. Works offline (no audio files).
  - **Expedition map (home):** each unit is a geological stratum band (surface daylight → topsoil → sandstone → shale → … → granite basement → DGMS Command Level at −1200 m) with texture, depth label and progress ring; every lesson/boss sits on a winding S-curve trail with 3D nodes (done/current/open/locked, perfect-hearts star, boss crown), a bobbing START callout and pulsing halo on the current node. Hero "Continue your expedition" card, rank/streak-week/warmup/codex/exam bento sidebar. Unit pages reuse the path beside shift-briefing cards with stage icons.
  - **Shell:** glass header with sliding nav pill; phones get a 6-tab bottom bar in the thumb zone (Path, Warmup, Exam, Lab, Tools, Codex) and a rank avatar → Profile.
  - **Dioramas:** global `SvgDefs` material library; diorama plate with blueprint grid, LIVE badge on animated sims; dark instrument-cluster telemetry strip; `Cracks`, `Stream`, `HudBadge`, `heatColor` primitives. Upgraded sims: overburden column (textured strata, lamp glow, σv HUD, drag the gallery to change depth), Kirsch (full σθ(r,θ) stress heatmap + spalling/roof cracks at failure), pillar (coal texture, drag pillar width, animated pillar cracks and shaking core pillar when FoS < 1), plane-failure slope (rock texture, drag the crest to change face angle, tension cracks and shaking block when FoS < 1), roof bolting (drag span, roof cracks when beam tension ≥ strength), ventilation network (roadway walls, animated airflow streamlines scaled by Q, spinning fan), PPV (drag distance along the attenuation curve).
  - **Immersive lesson player:** no outer nav; X exit, chunky segmented progress bar per stage colour, pulsing hearts that shake and burst on loss; spring slide transitions between stages; stage cards with a coloured stage chip; every card footer lifted into a bottom action drawer (lifted above the tab bar on Warmup); +XP burst particles; codex/formula toasts; red stand-down drawer; completion screen with confetti, medallion and XP / accuracy / hearts tiles.
  - **Cards:** 3D answer tiles with A–D keys and green/red states, dark swipe cards with drag tilt and TRUE/FALSE stamps, violet equation blocks, always-dark scratch calculator, amber workbench panel, dark hotspot explanations.
  - **Pages:** Codex (stat tiles, sliding tab control, unit chip rail, statute cards with citation pills), Exam (hero, dark timer bar, question rail, answer tiles, scorecard), Tools (icon tile picker + dark live-output panel), Sim Lab (sim first on phones, searchable list), Profile (rank hero, stat bento, 28-day heatmap, ladder, appearance), Warmup (Leitner boxes, segmented progress, slide transitions).
  - **Fix:** the theme boot script moved from `<head>` to the start of `<body>` (with `suppressHydrationWarning`) after the head placement produced intermittent React #418 hydration errors in production; Kirsch ring coordinates rounded to avoid float-precision hydration mismatch.
  - Verified: validate ✓ (379 stages, 379-question bank) · tsc ✓ · lint ✓ · build ✓ (root and `NEXT_PUBLIC_BASE_PATH=/Mining-2024`; 87 pages; precache 221 files, 5.5 MB). Playwright on the base-path build: SW controls page with 221 cached entries, 5 never-visited pages load offline, export → reset → import (replace) → merge round-trip, malformed file rejected, 0 lesson tap targets < 44 px; 12 pages × desktop 1366 + Pixel 7 × light + dark → no horizontal overflow, 0 console/page errors (7 consecutive sweeps); full lesson walkthrough (all 7 engines + completion) in both themes; drag grips change parameters (depth 300 → 650 m) and pillar failure draws 9 cracks; exam paper start → answer 25 → submit → review; theme cycle + persistence; mute persistence.

- [x] **Phase 9 — Mobile UI fixes + upgrade of the remaining 54 simulations** (checkpoints pushed every two units)
  - Part 1 (done): every simulation canvas now uses a padded `viewBox="-24 -24 448 288"` (24-unit margin round the 400 × 240 drawing) and bleeds to the card edge on phones; dark-mode neutral ramp raised so secondary text is ≥ `#94A3B8` and active text `#F1F5F9`; light `slate-400` darkened to `#7B8799`; causal-chain steps use colour instead of 25 % opacity; dimmed answer tiles keep full-opacity text; compact mobile lesson chrome (56 px header, 20 px titles, story copy clamped to three lines with "Read more"); telemetry strip is a single swipeable row on phones; live numeric readouts spring between values (`AnimatedNumber`, exact value at rest, reduced-motion aware); card labels in sentence case. `Dim` callouts sit on a paper pill and can be placed in a left gutter (`side="left"`); the overburden column moved right to give its depth callout a gutter, and its redundant σv badge (rounded to 0.1) was removed so the diagram shows one value.
  - `npm run audit:svg` (`scripts/audit-svg.tsx` + `scripts/audit-measure.js`): renders every sim in 843 contexts (defaults, each parameter at min/max, every lesson stage's parameters and theory hotspots), measures real text boxes with the app fonts in headless Chromium and reports clipped labels, overlapping labels and hotspot pins covering text/arrowheads/thick strokes. Needs Playwright (`NODE_PATH=$(npm root -g)` in this environment).
  - Part 2 progress: Units 0–3 upgraded — coal-rank column (strata overlay, glowing rank band, drag the burial depth), supergene profile (soil/ore/rock textures, animated percolation and water table, drag cap and blanket thickness), apparent dip (textured plan and section, drag the section line), faults (textured walls, glowing fault plane, drag the throw), RQD core tray (timber tray, shaded core cylinders), UNFC (raised chips, glass result card), access selection (textures, headframe, drag the seam depth), shaft sinking (rock walls, hatched lining, metal stage decks, animated kibble), freezing (ice wall, glowing freeze pipes), burn cut (rock face, glowing fired holes), roadheader/CM/TBM (spinning cutter drum, moving TBM cutters, tracked chassis, drag the rock UCS), failure criteria (stable/failed envelope shading, drag σ3), RMR (glossy rating stack), subsidence (strata, houses riding the trough, goaf panel, drag panel width). Units 4–5 upgraded — drilling (textured strata, rotating drill string and tricone, flying cuttings, drag hole depth), explosives (rock-hosted borehole, glowing detonation front with shock arcs, rising fume plume), Kuz-Ram (textured bench, stemming and glowing charges, toe fragments, drag bench height), delay timing (expanding blast rings per hole), PPV (curve fill; label flips side near the edge), pit section (strata, coal seam, animated haul truck on the ramp), dragline (textures, steel boom, swinging bucket; rehandle warning moved clear of the cut label), truck–shovel (haul-road loop with centre line, steel shovel, spoil dump), haul road (textured ramp, moving road markings and spinning wheels scaled by speed, drag the ramp grade), dump stability (loose-spoil texture, slump shake and cracks below FoS 1, animated phreatic line). Units 6–7 upgraded — depillaring goaf (shale/sandstone/goaf textures, dark open goaf, main-roof cracks + shake and animated air blast at the main fall, drag the goaf span), longwall (stress-abutment fill, rubble goaf, steel shield legs, spinning shearer drum with picks, moving AFC chain), stope dilution (rock and ore textures, hatched slough, drag ore width), block caving (ore texture, waste cap, ore particles drawing into each drawpoint, drag height of draw), Coward triangle (glow when explosive, crosshair guides, drag CH₄ on the x-axis and O₂ on the y-axis), fan curve (hatched stall zone, spinning impeller that slows in stall, operating-point halo), psychrometry (glass thermometers with scales, wet wick, flowing air streams, drag dry-bulb and air velocity), spontaneous combustion (glossy bars, labels inside long bars so they never clip, smouldering heap with rising smoke when heating), stone dusting (roadway arch, steel sets, lamp glow, drifting airborne dust), pumping (rock backdrop, rippling sump, steel suction pipe, spinning impeller, animated rising-main flow, rising cavitation bubbles, drag suction lift). Units 8–9 upgraded — Bowditch traverse (contoured survey plan, station pegs), Weisbach triangle (rock plan, hatched shaft lining, dark shaft, animated laser sight lines, glowing plumb wires, drag the instrument distance), Bond comminution (steel ball-mill shell with lifters, tumbling charge, drag F80 and P80 on the log scale), washability (target-ash zone, yield area, point halo), restricted-neutral earthing (transformer coils, animated fault-current loop that stops when the ELR trips, glossy motor frame), Koepe winding (steel headframe, spinning wheel that races when the rope slips, counter-moving skips and tail rope), DCF/NPV (glossy bars, payback-year marker), grade–tonnage (ore-above-cut-off area, drag the cut-off grade; break-even label moved clear of the axis title), Lerchs–Grossmann (rock-textured waste blocks, shaded pit shell), slope radar (scanning radar mast, pulsing latest reading, drag the failure time; label flips side near the edge). Unit 10 and the Phase-6 sims upgraded — statutory hierarchy (glossy law pyramid, accented duty card), gassiness (glossy degree scale, live gas-body fill, rising gas bubbles in the degree panel, drag emission rate and general-body %), HIRA risk matrix (glossy cells, animated control arrow from inherent to residual, drag consequence and likelihood), fault tree (steel gates, leaves tinted by probability, glowing top event when above tolerance), SCBA (steel cylinder and valve, rising bubbles, rescuer walking the mission timeline, drag travel time), three-point problem (contoured plan, borehole halos, textured section with seam; contour labels kept inside the map and clear of boreholes), slope modes (sky, rock, dump and shale textures, crest cracks when FoS < 1), longwall cycle (coal, goaf, roof and floor textures), thick seam (shale/coal/sand/goaf textures; roof-shale label kept below the title), flotation (slurry-tinted cell), FLP/IS zones (rock backdrop, steel cable tray).
  - Layout fixes from the audit: label clips and overlaps in fault, subsidence, PPV, dragline, goaf, sponcom, grade–tonnage, radar, three-point, thick-seam, slope-modes and drilling sims fixed in the renderers; 47 hotspot pins moved to the nearest collision-free spot by the audit's pin solver (`AUDIT_SUGGEST=1 npm run audit:svg` writes `.audit/pin-suggestions.json`; coordinates applied to the unit files). Audit result: 843 renders · clip 0 · overlap 0 · pin 0. Later an occlusion check was added (a small opaque shape painted over > 30 % of a label); it found and fixed the pump impeller over the stage label, the solid residual marker hiding risk-matrix scores (now a ring), the dragline spoil over the CUT label (label painted last) and the ignition flash over equipment labels (translucent with a rim). Final: 843 renders · clip 0 · overlap 0 · occlude 0 · pin 0.
- [x] **Phase 10 — Final visual QA & interactive polish**
  - 390 × 844 headless sweep (`isMobile`, touch) of all 61 Sim Lab simulations and the first stage of all 66 lessons, in light and dark, on the `/Mining-2024` export: runtime errors, horizontal overflow, WCAG-AA contrast of every visible HTML text node (colours resolved through a canvas so `oklch()`/`color-mix()` tokens are measured exactly) and whether the lesson diagram ends above the action bar. First run: 0 errors, 0 overflow, 0 fold problems, and real contrast failures that were fixed — light secondary grey darkened (`slate-500` → `#536074`, `slate-400` → `#657083`), slider value read-outs and stage chips now use AA text shades per theme instead of raw accent colours, 3D button faces darkened (safe `#047857`, crit `#DC2626`, tech `#2563EB`, violet `#7C3AED`; amber buttons use dark text), Sim Lab selection darkened, inactive causal-chain numbers use theme greys. Final run: 0 errors · 0 overflow · 0 contrast failures · 0 fold problems in both themes.
  - Field Codex as a visual encyclopedia: unlocked sheets keep their live diagram thumbnails; locked sheets now show a greyed, static preview of their diagram under a lock in a two-column grid. Animated dioramas pause while off-screen (IntersectionObserver), so long Codex pages stay light on CPU/battery.
  - Re-verified: validate ✓ (379 stages) · tsc ✓ · lint ✓ · build ✓ (root and `/Mining-2024`; precache 222 files, 6.1 MB) · PWA regression ✓ (service worker caches every file, 5 unvisited pages offline, export → reset → import → merge round-trip, malformed file rejected, 0 console errors).

- [x] **Phase 11 — Deep UX, content flow & tactile polish (no new features)**
  - Storytelling: every one of the 55 Field Theory briefings now opens with a concrete hook — a physical puzzle or shift consequence (e.g. "every square metre of roof is holding up a stack of rock heavier than 500 cars"; "move the blast twice as far from the village and you can fire roughly four times the charge per delay") — ahead of the existing explanation, which is kept intact. On phones the three-line preview leads with the hook.
  - Wrong-answer feedback: all 66 Predict-the-Outcome stages carry a field-specific explanation for every wrong option (`optionWhy`, 198 explanations), shown as "Why “…” fails" followed by "What actually happens"; the validator now fails any predict stage whose wrong options are not all explained. The DGMS exam review shows the same "Why that fails" line for predict and shift-crisis questions. Equation Forge diagnoses each attempt: which block does not belong, how many are missing, or — when every block is right — which position is wrong. Shift Crisis options and Statutory Swipe cards already carried a specific reason per choice/card. Verdicts scroll themselves into view above the action drawer.
  - Canvas-first objectives: every lesson Intuition-lab goal (61) now sits inside the diagram frame as an objective bar; the whole frame and bar light up emerald (with a check pop) the moment the goal is met. The Sim Lab turns those same goals into chained challenges for whichever simulation is open ("Challenge 1/2", chime on success, "Next challenge"), so free play has a target.
  - Drag grips: a floating value pill ("Depth of working: 610 m") follows the grip while dragging; the pulsing halo stays until first use.
  - Micro-delight: XP in the header counts up with a spring, the streak flame pops when the streak grows, the Codex/formula unlock toast bursts sparks, verdict icons spring in.
  - Mobile header: the theme toggle moved off the phone top bar (it lives in Profile → Appearance), leaving logo, streak, XP, mute and avatar — 5 items, none overlapping, all inside 378 px of a 390 px screen. Streak/XP numbers use AA text shades.
  - Verified: audit:svg 843 renders · 0 clip/overlap/occlude/pin · validate ✓ (incl. per-option explanations) · tsc ✓ · lint ✓ · build ✓ (root and `/Mining-2024`) · 390×844 sweep of all 61 sims and 66 lessons in light and dark: 0 runtime errors, 0 horizontal overflow, 0 WCAG-AA contrast failures, every lesson diagram above the action drawer · interaction checks (both themes): challenge bar met → frame/bar emerald, drag tooltip shows live value, wrong predict answer shows its specific reason and scrolls into view · PWA regression ✓ (222 cached files, offline pages, export/import/merge).

- [x] **Phase 12 — Inspector Mode, studio audio, UI craft** (shipped section by section)
  - Architecture notes (read first): progress lives in one zustand store (`strata-progress-v1`, version 2, `migrateState`); device-local UI prefs live in a separate persisted store (`strata-prefs`: theme, muted) that `sync.ts` never exports; unlock logic is `lessonUnlocked`/`bossUnlocked` (`src/lib/progress.ts`) used by the Campaign, expedition path and unit map; `LessonPlayer` is the only writer of progress during a lesson (cards report through `onMistake`/`onDone`); audio is `src/lib/sfx.ts` (`sfx.*` API + one global listener for taps/slider ticks); the service worker precaches `out/precache.json`, whose version is a hash of the exported files, so every build gets a new cache name.
  - **§1 Inspector Mode (shipped).** `masterUnlock` is a device-local pref in `strata-prefs` (no change to the progress store or its version; export/import untouched — verified a fresh export has no `masterUnlock`). Toggle in Profile ("Inspector Mode" switch), with `Shift+M` (ignored in inputs, textareas, selects and contenteditable), and with the key icon in the header (always on desktop; on phones it only appears while the mode is on, to keep the bar uncluttered); each toggle confirms with a sonner toast. When on: every unit, lesson and Boss Exam on the expedition map and unit map is playable, Inspector-only nodes are slate with an amber `MASTER` badge (distinct from completed nodes); the Field Codex shows all 55 sheets and every formula in full (view only); the lesson player gets a Stage Jumper pill bar (one pill per actual stage, current highlighted; every jump remounts the card, so re-jumping to the current stage restarts it) and, in sandbox runs, a "Refill" hearts button. Sandbox rule: a run is a sandbox when the lesson is open only because of Inspector Mode, or once the Stage Jumper has been used (decision: skipping stages must never earn real progress); sandbox runs show an "INSPECTOR · progress not saved" chip and write nothing — no XP, hearts lost, streak, completion, attempts, review queue, Codex or formula unlocks. Genuinely unlocked lessons behave normally with Inspector on; their attempt counter is now recorded on the first real answer instead of on open, so opening a lesson never touches saved data. Field Calculators and the Exam Simulator ignore Inspector Mode.
    - Acceptance (headless, 390×844 and 1366×900): seeded progress snapshot → Inspector on (Profile switch, then Shift+M off/on; Shift+M ignored while typing in the Codex search) → 3 locked lessons played through the Stage Jumper (u3-l2, u5-l2, u7-l3), a locked Boss Exam won (u1-boss) and a locked Boss Exam lost to zero hearts (u2-boss) → Inspector off → progress string byte-identical; MASTER badges 54 → 0; Stage Jumper reached all 7 card types across one lesson per unit plus a boss (theory, sim lab, predict, equation, workbench, shift crisis, statutory swipe); 0 console errors.
  - **§2 Studio audio (shipped).** `src/lib/sfx.ts` rebuilt as layered Web Audio synthesis with the same public API (`sfx.tap/tick/correct/wrong/heart/unlock/fanfare`, `installGlobalSfx`), so no call site changed. Decision: synthesis only — no samples, so no third-party audio licences or extra precache entries are needed and sounds work offline by construction. Signal path: every layer has its own ADSR gain; each sound's layers share a low-pass filter; all sounds go through one bus → gentle compressor (−20 dB, 3:1) → dry 88 % + convolution reverb from a generated, darkened 0.9 s impulse response at 12 % wet → master. One AudioContext is created lazily on the first gesture and resumed on later gestures. Palette: tick = band-passed noise burst + tiny resonant triangle click (≈ 13 ms dry, throttled to ≤ 25/s, ±8 % pitch and ±15 % level jitter; now also fired by on-canvas drag grips); tap = low pitch-dropping switch thud (≈ 35 ms, quiet); correct = two marimba bars a rising fifth apart (fundamental + inharmonic 3.93× and 9.2× modes with faster decay + felt-mallet transient); wrong / heart lost = low muted wooden thump (pitch-dropping body + dark knock; heart quieter); unlock = marimba grace figure; fanfare = three-note marimba arpeggio (≈ 0.7 s with tail). Global persistent mute (`strata-prefs.muted`) silences all sound and haptics. Dev-only audition page at `/sound-test` (production builds show a notice). Verified by rendering each sound through an OfflineAudioContext in headless Chromium: peaks tick 0.038, tap 0.071, wrong 0.12, correct 0.37, fanfare 0.37 — no clipping, 0 console errors.
  - **§3 UI craft (shipped).**
    - Libraries: `sonner` (all transient feedback — Codex/formula unlock toasts in the lesson player, import/export results, progress reset, Inspector toggles — via one themed `<AppToaster>`; inline lesson verdicts stay inline because they are explanations, not alerts), `canvas-confetti` (lesson finish: a small emerald + amber burst; Boss Exam victory = unit cleared: two-sided burst for ~1.5 s; `disableForReducedMotion`), `vaul` (Sim Lab on phones: "Browse all 61 simulations" opens a drag-to-dismiss bottom sheet instead of a long list under the canvas), Radix Dialog (destructive "Erase all progress?" confirmation in Profile, replacing an inline confirm), Radix Tooltip (header icon buttons). Decision: no Radix Toggle — the existing switches are native buttons with `role="switch"`/`aria-pressed` and a Radix dependency would add nothing. Framer springs on drawers and stage/card transitions are `stiffness 420, damping 32`; a global `MotionConfig reducedMotion="user"` turns transform springs into fades for users who prefer reduced motion.
    - Surface system: new tokens `--hairline`, `--hairline-strong`, `--sticky-bg` (light/dark) and Tailwind utilities `hairline`, `hairline-b`, `hairline-t`, `surface-sticky` (translucent + saturate/blur). Answer tiles and ghost buttons now use 1 px hairlines instead of 2 px borders (selected state keeps a 2 px look via an inset ring, so nothing shifts); dark-mode cards carry `inset 0 1px 0 rgba(255,255,255,0.08)`; the top bar, phone tab bar, lesson header and action drawer all use `surface-sticky`. Form inputs keep a visible 1 px `slate-400` border (WCAG 1.4.11 non-text contrast).
    - Mobile Workbench & Crisis: the bottom action drawer is now safe-area aware and its spacer tracks the drawer's real height (ResizeObserver). Quantitative Workbench: the step indicator ("Step 1/3" + prompt), the answer field with its unit and the Check / Next step button live in the sticky drawer, so all three are always on screen; the card keeps the givens, calculator, completed steps and the step's feedback. Shift Crisis: the drawer shows "Decision k/n", the live clock and the primary action ("Choose an action above" until an option is picked, then Next decision / Stand down); the scenario is clamped to three lines on phones and each new decision scrolls its prompt to the top.
    - Verified: fold test at 390×844 in light and dark across workbench and crisis stages in Units 0, 3, 5, 7, 8 and 10 (reached with the Stage Jumper) — step indicator, active input/first option and primary action all inside the viewport, 0 failures (screenshots saved); audit:svg 843 renders · 0 clip/overlap/occlude/pin; 390×844 sweep of all 61 sims and 66 lessons in both themes — 0 runtime errors, 0 overflow, 0 WCAG-AA contrast failures, every lesson diagram above the drawer; Inspector acceptance re-run at 390×844 and 1366×900 (progress byte-identical); a progress file exported by the §1 build imports unchanged (14/14 fields identical, no `masterUnlock`); service-worker cache version changed with the build (`strata-7cf3a55c604a`, 232 files), five unvisited pages load offline, export → reset → import → merge round-trip and malformed-file rejection all work (toasts), 0 lesson tap targets < 44 px, 0 console errors. Sounds are synthesized at runtime, so they need no network or cache entries.
  - Deferred: real-device 60 fps profiling (only headless checks were possible here); `/sound-test` stays development-only as requested, so it cannot be auditioned on the live site.

- [x] **Phase 13 — ConceptFlow: Brilliant-style, sourced theory** (13.1 engine → 13.2 polish → 13.3 three sourced lessons)
  - **Content rule followed:** STRATA writes the wording, never the knowledge. Every flow screen carries `src` ids from `src/content/references.ts`, and every claim traces to `research/<lessonId>.md` (claim → ref → URL → < 15-word excerpt → location, plus disagreements and dropped claims). Network setup: the default environment blocked every source host, so a personal `Mining-2024` cloud environment was created that allows only the source hosts (CDC Stacks/cdc.gov, DGMS, Rocscience incl. `static.rocscience.cloud`, MVS, NPTEL, India Code, OSHA). `www.mvsengineering.com` did not resolve and `dgms.gov.in` PDFs timed out (connection opened, no data in 400 s), so McPherson and the DGMS circulars were **not** used.
  - **13.1 ConceptFlow engine (shipped).**
    - `TheoryStage.flow?: FlowScreen[]` (+ optional `flowSummary`). Screen kinds: predict, explain, reveal, check, misconception, nudge. `TheoryBriefingCard` renders `ConceptFlow` when a flow exists; otherwise the old briefing stays as it was (52 stages unchanged).
    - One idea per screen, with AnimatePresence slides and one ActionBar CTA. Predict/check use select → Check. A wrong pick shows that option's own reason and allows a retry; `onMistake(concept, { heart: false })` fires once per screen, so the miss reaches spaced repetition but no heart is lost.
    - A Source chip opens a Radix sheet (title, author, publisher, location, link). An auto summary ends the flow, with "File to Codex" calling `onDone`.
    - `onSubProgress(f)` fills the active lesson segment (visual only; it was a static 40 %).
    - `SimCanvas.focus` gives a feathered, fading dim except around the listed pins. The Codex sheet gains a "Sources" list built from the flow's refs.
    - Validator: fails on screens without `src`, unknown ref ids, `why`/options mismatch, out-of-range answers, blank reasons, explain screens over 45 words, flows that don't open with predict, flows without a misconception or with fewer than 2 checks, unreachable nudges, and out-of-bounds reveal pins.
    - Flows stay out of the exam pool (`buildPool` never reads `flow`), and stage `hotspots` are kept, so audit:svg is unchanged. Stage order and count, statutes, store version, sync schema, SW and basePath are untouched; progress writes stay in `LessonPlayer`.
  - **13.2 Brilliant feedback & type (shipped).**
    - Feedback is now a tinted verdict strip inside the bottom ActionBar: verdict, reason, "Why?" only when the reason is long, and the bar's own action. It is portalled from `Feedback`, so all 7 card types got it with no per-card changes, and `scrollIntoView` is gone.
    - Predict stages: select → Check. The first wrong pick shows the option's reason with a heart-free retry; the second miss costs the heart and reveals the outcome.
    - Type and spacing: `.btn-3d` is sentence case, 700, 15 px, letter-spacing 0. Titles 24/30 px at 700; body 17 px/1.55; cards p-5/sm:p-8 with space-y-5/6. The hook clamp is removed.
    - Lesson player: duplicate meta row removed. The causal chain autoplays when 50 % visible (instant under reduced motion), with timers and the observer cleared on unmount, and no Play button.
    - Sim lab: Reset is an icon in the canvas corner, and the CTA reads "Continue" once the goal is met.
  - **13.3 Sourced flows (shipped, 3 lessons):**
    | lesson | screens | sources (fetched) | fact-check |
    |---|---|---|---|
    | u7-l1 Mine gases & Coward's triangle | 13 + summary | NIOSH IC 9486 ch. 1 & ch. 10; Zlochower & Green 2009; Zipf et al. 2013; CMR 2017 Reg. 153(2)(c) value from `statutes.ts` (5 refs) | 0 unsupported; PARTLY items fixed (UEL mechanism reframed as the fuel/oxygen ratio; cell-size data attributed correctly; nose 10.7–12 % for N₂; 2 copy-close lines rephrased) |
    | u0-l1 σv = ρgH, k, redistribution, tributary area | 12 + summary | Hoek *Practical Rock Engineering* ch. 6; Zipf ch. 59; Esterhuizen 2008; Mark (4 refs) | 0 unsupported; PARTLY items fixed (circular-tunnel scope for "three radii", C1×C2, nudge mechanism corrected, Hoek wording de-paraphrased) |
    | u10-l3 Hierarchy of controls | 9 + summary | NIOSH "Hierarchy of Controls" (1 ref; DGMS SMP circulars unreachable, so no SMP claims) | 0 unsupported; 5 PARTLY items reworded |
  - **Reviewer summaries.**
    - DESIGN REVIEWER: 14 ranked fixes, all of the top 10 applied.
      1. Every correct answer was B: options are now shuffled deterministically per screen.
      2. Explanation came before prediction: a predict now comes before the stoichiometry screens, and the nudge comes before the "rich gas is safe" trap.
      3. The summary listed untaught codex bullets: replaced by 3-bullet `flowSummary`s.
      4. Label and footer switched before the body: both are now inside keyed transitions with an 0.18 s slide.
      5. Reveal had a competing ghost CTA and a pre-lit target: the CTA is disabled until found, the hit radius is 30, and the answer scrolls into view.
      6. The focus mask was hard-edged with no fade: it is now feathered and fades to 0.35.
      7. Retry text gave the answer away: rewritten. Only the reason shows; the hint appears from the second miss.
      8. Over-long title: the title collapses after screen 1.
      9. White-on-emerald option keys were 2.47:1: now #047857 / #B91C1C / #1D4ED8, with a selected state.
      10. Verdict titles were near the AA limit (4.59 / 4.97): now emerald/amber-800, with a stronger dark-mode verdict tint.

      Not done (next checkpoint): sim label font floor of 11 units (sim geometry is frozen this phase), two-line readouts on narrow screens, coupling O₂ to CH₄ in the Coward nudge, and the u0 predict diagram showing the rule of thumb before the reveal.
    - FACT-CHECKERS (one per lesson, independent): 76 claims checked in total.
      - 0 UNSUPPORTED. Every PARTLY verdict was reworded with the checker's replacement text before its lesson was committed.
      - The only statutory number used (1.25 %) is in `statutes.ts`.
      - Flagged for later: in the `u10-risk` sim, elimination scores Medium (residual 1×5); the model should zero the hazard.
  - **Verified:**
    - validate (382 stages, 3 flows, 0 errors), tsc, lint (0), root build, and `NEXT_PUBLIC_BASE_PATH=/Mining-2024` build.
    - audit:svg: 843 renders, 0 clip/overlap/occlude/pin.
    - Headless 390×844 light + dark end-to-end walk of u7-l1 on the base-path build: 14 screens, 8 wrong-then-retry picks, 0 hearts lost, misses recorded to spaced repetition, Source sheet opens, progress segment fills 12 % → 94 %, CTA always on screen, 0 horizontal overflow, Codex filed, 0 console errors.
    - Inspector acceptance: locked u10-l3 flow played with retries plus a Stage Jumper jump, progress string byte-identical, 0 errors.
    - SW cache version changed with the build (`e7909d44712b`).
  - **What's left:** 52 theory stages still use the old briefing (see the plan below); DGMS circulars and McPherson are still unfetched; the design-review items listed above.

- [x] **Phase 14 — Trust, pacing & situations** (plan and owner decisions in `ROADMAP.md`; standing rules in `CLAUDE.md`)
  - **14.0 Scaffolding.**
    - `CLAUDE.md`: the content rule, statute gate, copyright, do-not-touch list and push gates.
    - `ROADMAP.md`: owner decisions 1–7, Phases 14–20 and a run log.
    - `.claude/agents/fact-checker.md` (opus, high) and `.claude/agents/design-reviewer.md` (sonnet, high).
    - `.claude/skills/sourced-flow/SKILL.md`: the 7-step pipeline.
  - **14.1 Trust.**
    - Audit finding: the correct answer sat at index 1 in 57/66 legacy predicts and first in 92/92 crisis phases.
    - Fix (`src/lib/shuffle.ts`): every multiple-choice item is displayed in a deterministic order keyed `lesson#stage`, `lesson#stage#phase` or `lesson#stage@screen`. Within each unit the correct option goes to the least-used slot, so balance holds by construction. Content files keep their authored order, and the reasons follow their options.
    - Validator: prints per-unit A/B/C/D balance (max 33 % now) and fails above 40 %.
    - Warmup: ConceptFlow misses are queued per screen (`SrsItem.screen`, additive, no version bump). Warmup renders that single screen with a Done button. Older whole-stage entries for a flow stage open its first check.
  - **14.2 Situation screens.**
    - New `situation` FlowScreen: role badge with an icon per role, optional focused sim, scene, the claim in a speech bubble, and "What do you do?". Options are balanced; the first miss shows that option's reason, allows a retry with no heart lost, and is reviewed per screen.
    - Validator: ≥ 1 situation per flow, scene ≤ 40 words, `why`/options aligned, and the correct option may be the longest in at most 40 % of a unit's situation and check screens. Current worst: 1/5.
    - Content: one sourced situation each.
      - u7-l1: Ventilation Officer vs the Sirdar's "under 5 %, carry on". The answer turns on CMR 1.25 %, already in `statutes.ts`.
      - u0-l1: Manager vs "same depth, same margin" (tributary area, FOS).
      - u10-l3: Safety Officer. The section manager's claim is correct here, so "always disagree" doesn't win.
    - Check options were rebalanced so length gives nothing away.
    - Fact-checks: 0 unsupported; 9 partly-supported items reworded.
  - **14.3 Pacing.**
    - Theory-first preference (device-local, on by default, Profile "Lesson pace").
    - Equation/Numeric stages show as collapsed "Bonus maths · optional" with "Skip for now". A lesson completes once the non-bonus stages are done; bonus stages still earn XP, still file formulas and still feed the exam pool.
    - Resume: a separate `strata-resume` store (never in progress, export or sync) offers "Continue from stage N" or "Start over instead". Jumper and sandbox runs never write it.
  - **14.4 Phone kit and data safety.**
    - Inspector Mode adds a floating Report button. It saves {lessonId, stageIndex, screenIndex, route, note, viewport, userAgent, build} to `strata-reports`, exported as JSON from Profile.
    - FPS meter toggle.
    - Build stamp (git short hash + date, via `next.config.ts` env) shown in Profile.
    - The Sound test is now available in production, linked from Profile in Inspector Mode.
    - `navigator.storage.persist()` runs once after the first saved progress, and a weekly "Back up your progress" toast opens the export.
  - **14.5 Deferred sim fixes.**
    - `u10-risk`: elimination now takes residual risk to the floor (1, Low).
    - Coward nudge: O₂ coupled to CH₄ along the air-dilution line (new `couple()` on nudges, also used by the validator).
    - u0 predict: the σv working and rule of thumb stay hidden until the reveal (`__predicting`).
    - Readouts wrap to two lines on phones, with AA tints for warn/crit text.
    - **Not done:** the 11-unit label floor. It produced 277 clipped labels (60 even at 9), so it moves to Phase 19.
  - **Design review** (steps 1–3, independent agent): 14 ranked findings. Fixed:
    - dark-mode AA on role and Bonus badges, and ≥ 3:1 role icon discs;
    - compact situation header, so options stay above the fold;
    - the u7 situation now comes after the screen that teaches the 1.25 % limit;
    - claim-is-always-wrong pattern broken (the u10 speaker is right) and stance punctuation made consistent;
    - no-break spaces before %/units;
    - leading "Right." removed;
    - resume prompt reworked (single action-bar CTA, keyed transition).

    Deferred to Phase 19: a stricter word cap on whole situation screens and `why` text (≤ 25 words), a compact wrong-answer strip without the Try again tap, a switch-track visual for Profile toggles, and 44 px Stage Jumper pills.
  - **Verified (FINISH):**
    - Gates: validate (393 stages, 3 flows, 0 errors, balance printed), tsc, lint, base-path build (232 files, 7.0 MB), audit:svg (843 renders, 0 findings).
    - Headless 390×844 walk, light + dark, on the base-path build:
      - u7-l1 end to end in theory-first mode: situation badge and bubble shown; wrong-then-retry worked on the situation and 11 other picks; 2 Bonus maths stages collapsed and skipped; lesson completed and saved.
      - Predict and crisis correct answers landed in varied slots.
      - Resume prompt offered stage 2 and continued there; the resume store is separate from progress.
      - Warmup showed a single flow screen ("Review", 4 choices).
      - 0 overflow, CTA always visible, 0 console errors.
    - Inspector acceptance: progress byte-identical.
  - **Owner to-do:** verify 5 claims per sourced lesson and mark them "Verified by Bink" in `research/*.md` (owner decision 2). Put the Phase 15 source files in `sources/`.

- [x] **Phase 14.5 hotfix — real-phone bugs (owner, Android Chrome PWA)**. Each bug was reproduced first with real CDP touch input at 390×844 (`Input.dispatchTouchEvent`, so the browser's own touch-action and scroll arbitration apply) and now has a regression test in `scripts/touch-tests.cjs` + `scripts/touch-tests-more.cjs` (`npm run test:touch -- <url>`).
  1. **Slider / grip scroll-steal.**
     - Repro: a ~52° thumb drag dropped every slider and scrolled the page by 80 px. Vertical-axis grips scrolled the page by 36–47 px, because Chrome ignores `touch-action` on SVG children.
     - Fix: sliders get a 48 px thumb grab zone (`touch-action: none`, pointer capture, value from the pointer x), and the track keeps `pan-y`, so vertical swipes over a slider still scroll.
     - Grips claim the gesture with a non-passive `touchstart`, and their hit circle grows to r 28.
     - Tests: diagonal drags on every slider and grip in 4 sims, plus page scroll over a track.
  2. **Sim Lab picker stuck.**
     - Repro: with the service worker on, after a deploy every drawer pick fell back to the default sim (0/5). Picks went through `router.replace`, which fetched an RSC payload that the SW serves cache-first from the old build; the sim state also ignored URL changes.
     - Fix: picks update local state plus a shallow `history.replaceState` (no navigation, no RSC fetch), and the lab follows `?sim` when the URL changes. Re-run of the same repro: 5/5.
     - Added **Repair app** (Profile → Troubleshooting, and the new route error boundary). It unregisters the SW and deletes only `strata-*` caches, never localStorage.
     - Home shows **Restore from backup** while progress is empty.
     - **Service worker (owner-approved 2026-11-26):** RSC `*.txt` payloads are now network-first, with the cache as the offline fallback.
       - Verified with two builds that both carry the new worker: client navigation after a "deploy" shows the new build; picker 3/3.
       - Offline: client navigation to a visited page and an offline reload both render from cache. 0 errors.
     - Tests: 5 drawer switches by touch, `?sim` deep links via Codex thumbnails, Repair keeps progress byte-identical, restore-link visibility.
  3. **Sim stage declutter** (owner screenshot: u7-l1 Coward intuition lab).
     - On phones the diagram is sticky under the header, carrying key status chips, while the controls scroll beneath.
     - Grips are the primary control. At most 2 sliders are open; the rest, plus grip fine-tuning, sit in one collapsed row.
     - The grip hint shows once, above the objective bar, and fades after the first drag.
     - Readouts sit in a wrapping 2-column grid: no truncation, long verdicts span both columns, and `fmt` never prints -0.0.
     - `Plot` moves axis text off grip tracks. Coward's O₂ axis is cropped to 10–22 % (lower readings pin to the edge with their value), with its hotspots re-mapped. audit:svg: 0 findings.
     - The sim success strip is a one-line verdict with "Why?" plus Continue (130 px).
     - Inspector: Report is a header flag (nothing floats over content), and the stage jumper + refill moved into a header Inspector menu with 44 px pills. The pills were Inspector-only already.
     - Design review on every sim stage type: the top 7 fixes applied (hint z-order, slim progress segments, max-2-open sliders, status chips in the sticky block, long-readout spanning, a sticky surface with soft shadow, 13 px Sim Lab text).
     - Deferred: SVG label size (geometry, Phase 19), predict-with-sim first-viewport layout.
  4. **Back navigation.**
     - ConceptFlow has a Back button and swipe-right. Answered screens reopen in a review state: answer shown, no re-scoring, no hearts.
     - Completed progress segments open that stage read-only (`StageRecap`, every stage kind).
     - A lesson-header **Notes** sheet lists every explanation, reveal, trap and briefing seen this run (session-only).
     - Tests: back, review state, hearts unchanged, swipe back, Notes, recap.
  5. **Verification.**
     - `scripts/verify-quotes.ts` runs in `npm run validate`: 46/46 research excerpts FOUND in their source text.
       - Public-domain texts: `research/cache/`.
       - Copyrighted texts: gitignored `research/cache/private/`, filled by `npm run fetch:sources`.
     - Source sheets show each reference's verified excerpt + location (one quote per copyrighted source per lesson).
     - Owner decision 2 is now automated verification; owner checks are optional.
  6. **Sources policy.**
     - The OSH (Central) Rules 2026 supersede the Mines Rules 1955, Mines Rescue Rules 1985 and MVTR 1966 (historical only).
     - The owner's private library is Tier 2, kept outside this repo (`sources/private/` gitignored).
     - Recorded in CLAUDE.md, the sourced-flow skill and ROADMAP.
  - **Housekeeping.**
    - The owner's `sources/` upload commit is on main.
    - `sources/650059fbb8f1a9.98699174.pdf` was renamed to `sources/OSH Code 2020.pdf`.
    - The Code Underground app is stored at `sources/code-underground/` as Phase 17 input (not processed).

## Totals
55 lessons + 11 boss exams · 379 stages (3 theory stages now run sourced ConceptFlows)  · 61 textured simulations (29 with on-canvas drag grips, 33 grips in all) · 55 Field Codex cheat sheets · 19 cited statutes (0 unconfirmed) · 379-question exam bank · 7 field calculators · light + dark themes · synthesised sound & haptics.

## Next checkpoint
**Convert the remaining 52 theory stages with the Phase 13 pipeline**, in batches of 3–4 lessons per session, one commit per lesson:
1. Read the stage and its sim, then list the concepts the stage must teach.
2. Fetch sources (tier 1 statutory → tier 2 open academic), write `research/<lessonId>.md` (claim → ref → URL → excerpt → location, disagreements, dropped claims), and add the refs to `references.ts`.
3. Write the flow in `src/content/flows/<lessonId>.ts` (predict first, mechanism, misconception, ≥ 2 checks, nudge where a sim fits, ≤ 45 words per explain) and a 3-bullet `flowSummary`.
4. `npm run validate`, then an independent fact-checker subagent. Fix every PARTLY/UNSUPPORTED before committing.
5. Every few lessons: design-reviewer pass and the 390×844 walk script.

Suggested order, by learner value (weak-theory topics first): U3 rock mechanics (Kirsch, failure criteria, RMR, bolting, pillars, slopes, subsidence) → U7 ventilation (Atkinson, fans, natural ventilation, heat, dust) → U4 blasting → U6 methods → U5 opencast/HEMM → U8 → U9 → U2 → U1 → remaining U10.

Source prerequisites:
- `dgms.gov.in` downloads must work (they timed out this session). The DGMS circular compilation, CMR 2017, MMR 1961 and the Mines Rescue Rules are needed for U10 and statutory screens. Retry, or ask the user for local copies.
- `www.mvsengineering.com` did not resolve. Find the current host of McPherson's web edition.
- NPTEL course PDFs (123106002, 113105001, 123105006) for U6/U7.

Also carried over: sim label font floor (11 units) with an audit:svg re-run; two-line readouts on phones; O₂ coupled to CH₄ in the Coward nudge; elimination → zero residual in `u10-risk`; hide the u0 predict "rule of thumb" annotation until reveal.

**Coverage-gap map: done in Phase 15** (see `coverage/MAP.md` and the Phase 15 entry below). The syllabus table that stood here is replaced by that map.

Run `npm run audit:svg` after any diagram change.

## Phase 15 — Sources & coverage map (2026-11-26)
- **Text extraction.** Tesseract 5.3 was installed with apt (tooling only, no project dependency). `pdftotext -layout` handles native pages and OCR (200 dpi, `--psm 6`) handles any page that returns under 40 characters. Only `DGMScircularsfrom20182024_06122024.pdf` was scanned (135 of 155 pages). `.txt` files sit next to the PDFs; `sources/README.md` lists scanned files and the OCR caveat.
- **NITR.** `www.nitrkl.ac.in` was added to the environment allowlist. `sources/nitr/` holds `curriculum-id18.txt` and 64 MN syllabus pages. 29 MN subject links return "Course Syllabus Not Found" on the site (listed in `sources/README.md`).
- **DGMS syllabus: missing** at the time. G.S.R. 910(E) (14-09-2018) was not obtainable, so the map used CMR 2017 regulation headings as proxy lines. **Superseded 2026-11-27:** the owner added the gazette and the DGMS side now parses its Annexure I (324 lines, 3 papers); see ROADMAP Phase 15.
- **Map.** `coverage/build_map.py` reads `coverage/inventory.json` (lesson and stage ids dumped from `src/content`; 66 lessons, 379 stages), a CMR-heading list (since deleted) and `sources/nitr/`, then writes `coverage/MAP.md` and `coverage/map.json`. Rules are regex topics; the script asserts that every `lesson#stage` id exists. 252 CMR regulations and 198 unique NITR theory lines are mapped, with 25 ranked gaps.
- **`.gitignore`.** The `/coverage` line was removed, because `coverage/` is now a tracked deliverable.
- **Docs.** `ROADMAP.md` records the Phase 16 order (U7 → U4 → U8 → U2 → U6 → U10 → U5 → U3 → U1 → U9), the Phase 18 exam facts (only what the documents state) and the syllabus-source-missing flag.
- **No app code changed.** Gates are recorded in the ROADMAP run log.

## Phase 15.5b — Global switch to design system v2 (2026-11-26)
- **Tokens.** `globals.css` now declares DESIGN.md §2 on `:root` / `:root.dark`, replacing the old warm-white / navy palette and the slate blue cast. Tailwind ramps resolve to tokens: `slate` → `--n-*`, `emerald` → success, `red` → danger, `amber` → energy, `blue` → action, `violet` → action (retired); each ramp's `-500` is the tone's face. New utilities: `border-line`, `text-fg(-2|-3)`, `bg-action`, `bg-*-tint`, `text-*-tint-text`. Old names (`--hairline`, `--sticky-bg`, `--shadow-card`, `--shadow-pop`, `--edge-neutral`, `--bg-deep`) point at v2 tokens; `--shadow-card` is `none`.
- **Base components.** `.card`, `.btn-3d` (56 px pill, 18/700, `.btn-sm` 44 px), `.tile-3d` (borders, ledge, radius, `data-state` states; size stays per component until 15.5c) and `.t-*` type are global. `.ds2` remains as an alias so `/design-system` renders; `.ds2-light`/`.ds2-dark` force a theme on a sub-tree.
- **Removed.** `.studio-bg` (lattice and glow), the blur in `surface-sticky` (solid `--bg`), card shadows, the lesson card's gradient top bar and coloured stage pill (now a neutral §5.12 eyebrow with the kind's icon), the Profile dialog blur.
- **Plate.** 2 px `--line` inner ring drawn by `::after` (so the plate's inner size and all sim geometry are unchanged), radius 16, no outer shadow; met = 2 px `success` ring. audit:svg 843 renders, 0 findings.
- **Type.** `.flow-body` and `.flow-q` are §3 `body` (18/29, 400). `eyebrow` raised to 14/18 to meet the 14 px floor (DESIGN.md updated). Shared components (StageRecap, Inspector menu/kit, Repair button, option letters) no longer set text under 14 px; the Notes count badge (10 px) becomes a dot in 15.5c.
- **Tab bar.** §5.8: `ds-tabbar`/`ds-tab`, solid `--bg`, 1 px `--line` top border, 64 px + safe area, 24 px icons, one active style (56×32 `--surface-2` pill, `--text`), 12 px labels, no per-tab colours. The action-bar lift above it is 64 px.
- **Shell.** TopBar: tokens for streak/XP, avatar, tooltip, desktop nav, logo; 44 px icon targets. Sheets use `.sheet-face`; the toaster uses `--surface-2`. Verdict strips use success / danger tints. Theme-color meta: `#FFFFFF` / `#121212`.
- **Fixes found by the sweeps.** Path current-node opacity pulse kept running under reduced motion (stopped); the crisis alarm strip had no base colour, so under reduced motion its white text sat on white (base `#7F1D1D` added); `dark:text-*-300` overrides in StageRecap and Situation became dark-on-dark with the v2 ramps (removed: the `-700/-800` steps are already light in dark); the Bonus maths pill used violet-300 in dark (now the neutral eyebrow).
- **Sandbox.** Filled `Play` on the current node, `#2A1E00` star on the perfect badge. Profile shows the sandbox link to everyone until 15.5e.
- **Tooling.** `scripts/contrast-sweep.mjs` reports every visible text element under 4.5:1 (and text under 14 px) on every exported route in both themes.

## Phase 15.5c — Lesson player redesign (2026-11-26)
- **Top bar** (`src/components/shell/LessonTopBar.tsx`): X (`--text-2`), one 10 px green progress bar with 2 px notches (fill = (stage + in-stage fraction) / stages, `stageSlide`), a 44 px invisible button over each finished section that opens the existing read-only recap, the hearts pill (filled `danger` heart + count, shake on loss, no perpetual pulse), and a ⋯ button. The ⋯ sheet lists Notes, Sources (published per flow screen through the session-only `src/lib/lessonSources.ts`) and, in Inspector Mode, the Inspector sheet (stage jumper + refill + report, logic untouched). Notes count → 8 px `action` dot on ⋯. Inspector chip → `energy`-tint strip under the bar.
- **Canvas** (`cards/ui.tsx` `CardFrame`): no card; eyebrow (stage-kind icon + label, `--text-3`), `t-display` title, content `space-y-8`; side padding 20/24, 640 px column, 32 px under the bar. Briefing hotspot detail, misconception, reveal and Bonus screens follow; drawers and the causal chain are tiles/cards (§5 objects).
- **Footer / feedback sheet** (`ActionBar`): solid `--bg`, 16/12/16 + safe-area padding, 56 px pills. Verdicts register with `CardFrame` (`Feedback` portals from content, `VerdictBar` renders in the footer); the footer then shows a success/danger tint rising from below (`feedbackSheet`, radius 24 top), the verdict word (`title` 800, tint text; correct scales 0.9 → 1), a "Why?" ghost pill opening the existing explanation, and the full-width button. The spacer below the content only grows, so the question never moves (measured: Δy = 0). Tones: ink Continue, disabled Check, action Check/Start, success Continue after a correct answer, ink Try again.
- **Tiles** (`optionClass`, `.answer-tile`): §5.2 borders/ledges/tints, 20 px 600 text; the wrong pick shows `danger` while the sheet is up, then is struck through after Try again (same retry rules as before). Equation forge: chips in a `ds-well`, a dashed tray as the blank, shared `layoutId` fly-in with `tactilePress`.
- **Motion:** every hard-coded spring in the lesson player replaced by `src/lib/motion.ts` presets; stage and flow-screen changes x ±24 + fade (`stageSlide`); reduced motion → `fadeQuick`.
- **Instrument panels follow the theme** in lessons (§5.13): the workbench scratch calculator and crisis telemetry are cards with tint-text values.
- **Unchanged:** every progress write, XP, hearts, SRS, resume, scoring, stage order, the Inspector sandbox.
- **Tests:** `scripts/contrast-sweep.mjs` gained a `states` mode; `scripts/shots.mjs` adds `lesson-question-right` and `lesson-more-menu`; the touch suite opens Notes and the Inspector through ⋯ (assertions unchanged).

## Phase 15.5d — Campaign, unit pages and the path (2026-11-27)
- New: `src/content/unitIcons.ts` (unit → lucide icon), `src/lib/questions.ts` (answerable screens: flow predict/check/situation, predict and equation stages, numeric steps, crisis phases, swipe cards; sim goals, nudges and read-only screens excluded; boss included, lessons count excludes the boss), `src/components/pages/course.tsx` (UnitIconTile, CourseCard, UnitHeader, LevelHeader, ProgressBar).
- `Campaign.tsx`: canvas hero + course cards on the spine; desktop aside on tokens (no gradients, no hex). `UnitMap.tsx`: §5.10 header, level card, briefing list on tokens. `ExpeditionPath.tsx`: pedestal nodes + Radix popover; history entry pushed on open so Back closes it, replaced (not stacked) when Start navigates. `strata.ts` keeps name + depth only. `STAGE_META` lost its colour fields. CSS: `.unit-tile`, `.course-card`, `.course-badge`, `.level-card`, `.path-node`, `.path-label`, `.brief-chip`, `.node-pop[data-state=closed]`; `.stratum` and `.bob` removed.
- Counts: u0 1/18, u1 6/58, u2 5/45, u3 7/61, u4 5/49, u5 5/46, u6 4/37, u7 7/65, u8 6/55, u9 4/41, u10 5/54 (lessons/questions).
- `scripts/contrast-sweep.mjs` gained two node-popover states. Checks and gates: see the ROADMAP run log.
- Note: after Back, the popover's exit spring finishes ~0.8 s later (Next restores the route on popstate); a closing popover ignores taps.

## Phase 15.5e — Sim stages, remaining pages, whole-app sweep (2026-11-27)
- `SimView.tsx`: `ObjectiveLine` (Target + `label`, success-tint text when met) above the plate; `Readouts` = §5.9 rows (`.ds-readout-row`), first 2 by `SimDef.primary` else output order, rest in a ghost "All readouts (n)" `<details>`; `KeyReadouts` chips removed; word-valued readouts reserve their longest value (`longestFormat`, probed at each param's min/default/max) so rows never grow mid-drag; controls on the canvas, "More controls"/"Fine-tune" as ghost pills; plate chips `.plate-chip`, reset `.plate-btn`; only the plate is sticky on phones. `PARAM_COLORS`/`PARAM_TEXT` and the `Slider` `color` prop are gone.
- `SimDef.primary?: string[]` (types.ts), set on 31 sims (list in ROADMAP 15.5e); validator checks keys and length 2.
- `Slider.tsx` + CSS: flat `--surface-2` track, `.slider-fill` `action`, `.slider-tick`, 28 px ledged thumb centred on the unchanged 30 px geometry, `.slider-pill`. Springs from `motion.ts`.
- Pages: `Tools.tsx` (neutral picker tiles, `.field-input`, output card with readout rows via `src/components/ui/tone.ts`), `Exam.tsx` (card hero, card timer strip, tile question numbers with flags as an `energy` ring, results on tint tokens), `Warmup.tsx`, `CodexLibrary.tsx` (tile chips replace the segmented control; single-column grid uses `minmax(0,1fr)` so long formulas wrap), `Profile.tsx` (neutral rank tile, `Toggle` rows, `.ds-pop` dialog, no sandbox link), `SimLab.tsx` (lesson view on the canvas), `SyncCard.tsx`, `SoundTest.tsx`. `svg.tsx` `HudBadge` and SimView's tooltip/focus dim lost their navy fills (colour only).
- Scripts: `scripts/sweep.mjs`, `scripts/list-sim-stages.ts`, `scripts/lib/contrast-scan.mjs` (shared scan), `scripts/lib/sweep-states.mjs` (states; now 25, used by both sweeps).
- Checks and gates: see the ROADMAP run log.

## Phase 15.5f — v2.1 rules, sandbox preview, Restore placement, plate pilot (2026-11-27)
- DESIGN.md v2.1 (depth tokens + `--ledge`, stratum colours §2.4, plate tokens §2.3b, long titles, thin space, no chrome text links). Sandbox-only CSS scope `.ds21-light` / `.ds21-dark` in `globals.css`; demo in `src/components/ds/V21.tsx`.
- `src/components/shell/ProfileMenu.tsx`: the top-bar rank button opens Profile + Backup & restore (Export, Restore, Repair app). `src/lib/restore.ts` is the one restore path (also used by `SyncCard`). Hero restore link removed from `Campaign.tsx`; touch suite updated.
- Dark sim-plate pilot: `src/components/ds/PlatePilot.tsx` re-colours a sandbox copy of 3 sims with the §2.3b rules (incl. Bink's 3 extra rules) and measures text contrast and size live. No production sim changed.



## Phase 15.5-v3a — design system v3 sandbox (2026-11-28)
- **DESIGN.md is now v3** (the Brilliant system), merged from `DESIGN_v3.md`, with Bink's 2026-11-28 contrast fixes (§2.2b) and Appendix A for the superseded v2.1 values.
- **Sandbox:** `/design-system` renders `src/components/ds/v3/DesignSystemV3.tsx` first (scope `.ds3`, tokens in `v3.css` and `tokens.ts`), then the v2 components folded away.
- **Pieces in `src/components/ds/v3/`:**
  - `Mocks.tsx`: stat bar, Home §5.2, Path §5.3. Reads content titles only, never progress.
  - `TokensDemo.tsx`: neutrals, families, buttons and surfaces, with measured contrast.
  - `PilotStage.tsx` and `pilots.tsx`: 3 pilot sims (production SimDefs spread, new render and grips).
  - `Tex.tsx`: KaTeX, plus a `foreignObject` variant for maths labels inside SVG.
- **Illustrations:** `src/assets/illustrations/` (iso helpers, U4 and U7 drafts, exported `.svg`).
- **Scripts:** `scripts/export-illustrations.tsx`, `scripts/katex-css.mjs`.
- **New dependencies:** `@fontsource-variable/figtree`, `@fontsource-variable/onest`, `katex`.
- **Production screens, sims, stores, service worker and lesson content:** unchanged.

## Phase 15.5-v3d — unit illustrations (2026-11-28)
- **Art:** `src/assets/illustrations/u0.svg … u10.svg`, one per unit, to DESIGN §5.5 (160 grid, three tones per hue, unit family + one accent, greys for metal and rock, no text, outlines, gradients or people). U4 and U7 are the 15.5-v3a drafts renamed (`u4-blasting.svg` → `u4.svg`, `u7-ventilation.svg` → `u7.svg`).
- **Source of truth:** the `.svg` files. `index.tsx` imports them as static images (`UNIT_ILLUSTRATIONS`, `UnitIllustration`); the sandbox `UnitArt` uses them. The old `.tsx` components and `iso.ts` moved to `scripts/illustrations/` as drawing sources; `scripts/export-illustrations.tsx` is replaced by `scripts/draw-illustrations.ts` (`npm run draw:illus`, never overwrites a file without its draft marker).
- **Audit:** `scripts/audit-illustrations.ts` (`npm run audit:illus`).
- **Gallery:** `/design-system` → Illustrations: every unit at 200 and 56 px, light and dark panels.
- **Production screens, sims, content, stores, service worker:** unchanged. No new dependencies.

## Phase 15.5-v3c — Home and Path (2026-11-28)
- **Home (`/`, `src/components/pages/Home.tsx`, replaces `Campaign.tsx`):** §5.2. The unit title, LEVEL n in the unit ink, a carousel of all 11 illustrations (one strip, drag or tap a neighbour/dot, stageSlide snap, none under reduced motion), and the level card: pedestal rows for the current lesson and the next one, then Start in the unit face. The screen takes the shown unit's family. It opens on the unit of the recommended lesson (first unit with an unfinished lesson or boss), so Start opens the same lesson as before; after a swipe, Start opens that unit's current lesson (Review lesson 1 for a finished unit; "Open exam hall" when everything is done, as before). An "All lessons" ghost pill opens the unit's Path. Wide screens keep the old side panel (rank, streak, warmup, codex, exam); the phone bento and the expedition list are gone.
- **Path (`/unit/[id]`, `UnitMap.tsx`):** §5.3. Unit tabs (140 × 96 course tabs with the 56 px art, `replace` navigation, selected tab scrolled into view), a header (eyebrow, hero title, lesson and question counts, unit progress, 120 px art), then each level: LEVEL n in the unit ink and its lesson cards on the 24 px spine. Cards: the §5.5 lesson-number tile (crown for the boss, lock when locked), "N STAGES · ~M MIN", the title, a full progress bar and tick when done, "Next" on the current lesson, "Master" in Inspector Mode (locked lessons then open as sandboxes, as before).
- **Derived data (`src/lib/levels.ts`):** `levelSizes`, `unitLevels`, `levelOf`, `currentLessonId` (the rule the unit page and Home already used), `lessonScreens`, `lessonMinutes`. No new store, no change to progress keys, lesson or stage order.
- **Removed:** `Campaign.tsx`, `ExpeditionPath.tsx` and the unused v2 course card/header helpers in `course.tsx` (only `ProgressBar` is left). `strata.ts` is now unused.
- **CSS:** `.t-hero`, `.t-card-title`, `.press-card`, `.v3-spine`, `.lesson-tile`, `.pedestal`, `.status-dot`, `.v3-bar`, `.unit-scroller` in `globals.css`.
- **Unchanged:** progress logic and keys, lesson/stage order, sims, content, the service worker.

## Phase 15.5-v3c.1 — no layout shift on Home/Path, neutral chrome (2026-11-28)
- **Rules:** DESIGN.md §5.2 "rules: no layout shift" and §5.1b (top bar contents, chrome never takes the unit hue); §6 carousel line updated.
- **Short titles:** `Unit.shortTitle` (types.ts + every `units/u*.ts`, metadata only): Field Orientation · Mining Geology · Mine Development · Rock Mechanics · Drilling & Blasting · Opencast & HEMM · Underground Methods · Mine Ventilation · Survey & Electricals · Mine Economics · Mining Law & Safety. Path header: hero = shortTitle, subtitle = full title.
- **Home (`Home.tsx`):** `Layers` crossfade stack (every layer in one grid cell, its own `data-family`, inert when hidden; ±1 neighbours and the outgoing unit mounted; `@starting-style` fades fresh layers in). Glow = the first stack, absolutely placed, 240 ms. Carousel = `.home-track` native scroll-snap with container-query pitch (50cqw + 40 px), settle on `scrollend` (120 ms debounce fallback); dots and peeking neighbours `scrollTo` (instant under reduced motion). Dots keyed by slot. Level card always shows 2 rows (clamped to the unit's last two). Illustrations `loading="eager"` (`UnitIllustration`/`UnitArt` `eager` prop).
- **CSS:** `.home`, `--home-art` (clamp 140–200 px from `100dvh`), `.xfade-stack`, `.home-glow`, `.home-title` (72 px), `.home-track`, `.home-slot`, `.home-row` (64 px), `.home-row-title` (2-line clamp), `.chrome` (neutral hue tokens on the top bar and tab bar), `.status-dot` greys.
- **Top bar / avatar menu:** phone bar = streak, XP, sound, avatar (logo + nav from md). `ProfileMenu` gained the Inspector key row (hidden on phones while off, as before), "Report this screen" (Inspector Mode only) and the theme switch (sm+); the avatar is neutral and shows an `energy` dot while Inspector Mode is on.
- **Typography:** `nbh()` / `NBHY` in `src/lib/typo.ts` (U+2011), applied to unit and lesson titles on Home and Path.
- **Unchanged:** progress logic and keys, lesson/stage order, sims, content other than `shortTitle`, the service worker. No new dependencies.

## Phase 15.5-v3f — unit gameboard (2026-11-28)
- **Spec:** DESIGN.md §5.8 (new); the old §5.8–5.14 are now §5.9–5.15. Never List allows the two board glows.
- **Route:** `src/app/unit/[unitId]/board/page.tsx` → `UnitBoard` (`src/components/pages/UnitBoard.tsx`). `TopBar` hides on the board (`isBoardPath`); `StreakPill` and `XpPill` were split out of `TopBar` and are shared.
- **Pedestal:** `src/components/pages/Pedestal.tsx`, a 120×84 SVG (locked greys #9A/#5E/#3A, open, current with a 6 px face ring, done with a text-on check).
- **Board:** one section per derived level (`unitLevels`), each with a sticky `.board-head` card and an `<ol>` of 150 px rows. Offsets −96/−32/+96/+32 cycle across the board; the warmup node follows each level and the boss is always last (trophy token). Node states use Path's rules (`currentLessonId`, `lessonUnlocked`, `bossUnlocked`, Inspector "inspect"). The node sheet is a Radix Dialog with framer `feedbackSheet`. The scroll-to-current button uses an IntersectionObserver. The current node is centred once on load. Back goes one step back in history, or to Path when the board was the first page loaded.
- **Entry points:** the Home title and LEVEL n (one block link, same geometry); the Path hero title and illustration; tapping the selected unit tab again.
- **CSS:** `.board-*` block at the end of `globals.css` (bob keyframes off under reduced motion; dark-only fixed `.board-glow`).
- **Unchanged:** progress logic and keys, lesson/stage order, sims, content, the service worker. No new dependencies or stores.

## Phase 17B1a — law store + law player (2026-11-29)
- **Store:** `src/lib/lawStore.ts`, `strata-law-v1` v1 (stops, attempts, srs, drill, lastBook, exams). `bookOfStop()` maps id prefixes (`osh-`, `cmr-`, `rules-`, `mg-`). The main store (`strata-progress-v1` v2), prefs and sync schema 2 are unchanged; a law run's only main-store write is `addXp` (owner Q6).
- **Flow:** `src/lib/lawFlow.ts` `lawFlow(book, stop)` → a synthetic one-stage `Lesson` (theory stage with `flow`): situation, one explain screen per sentence piece (`law` meta: cite on every screen, heading + numbers strip on a card's first piece, example on its last), checks; `flowSummary` = first 3 card headings. Options pre-arranged with `lawArrange` (wording, answer and explanation unchanged; ConceptFlow skips its own shuffle when `law` is present). `keys[]` maps screens to SRS keys. Also `roleIcon`, `secsLabel`, `lawStopOpen` (chapter-first open, in-chapter sequential, free roam), `nextStop`.
- **Types:** `LawScreenMeta` and optional `law` on explain / check / situation screens (`src/lib/types.ts`).
- **Loading:** `src/lib/lawLoad.ts`, one explicit `import()` per book and per Gazette text file (webpack chunks under `/_next/static/chunks/`, precached by `build-sw.mjs` with the rest of `out/`).
- **Player:** `LessonPlayer` gained a `law?: LawRun` prop (no fork): attempts, misses and completion go to the law store; no hearts (owner Q7; HeartsPill hidden); no Codex unlock; finish screen "Stop complete!" with XP / Accuracy (over MC screens) / Checks and "<book>" / "Next stop". `src/components/law/LawPlayer.tsx` loads the book and wraps the player in `LawProvider` (`src/components/law/LawContext.tsx`: book eyebrow, `CiteChip`, `NumbersStrip`, the "Read the law" sheet with verbatim Gazette text). `CardFrame` takes an optional `eyebrow`. `SituationHeader` takes `roleText` (the role as written; no "What do you do?" line since law scenes end in their own question).
- **Routes:** `/law/[book]/[stop]/` (osh, cmr, rules; 226 stops) and `/law/[book]/` (`LawBookIndex`, a plain chapter list until 17B1b). `isPlayerPath()` hides the top and tab bars on law stops; `/law/…` uses the teal family (`familyOfPath`, `FAMILY_BOOT`).
- **Warmup:** `buildQueue()` is async and merges due items from both stores; a law item rebuilds its stop's flow and replays the screen for its key inside `LawProvider`; the result goes to `useLaw.reviewResult`.
- **Backup:** `src/lib/lawSync.ts` (`app: "strata-law"`, schema 1; replace/merge) with "Law books" export/import buttons on the Profile sync card. "Erase all progress" also resets the law store.
- **Validator:** `scripts/lib/law-checks.ts` runs `lawFlow()` over every sourced stop (screen count, cite on every screen, option set / answer / explanation unchanged, SRS keys, shown text = card text).
- **Unchanged:** `strata-progress-v1`, `strata-prefs`, sync schema 2, `public/sw.js`, `build-sw.mjs`, basePath handling, sims, units, statutes. No new dependencies.

## Phase 17B1b — law map (2026-11-29)
- **Law tab:** `UnitTabs` (now exported from `UnitMap.tsx`) ends with a "Law" course tab (`teal`, `data-testid="tab-law"`) that opens `/law/`. New illustration `src/assets/illustrations/law.svg` (open Gazette + pick; teal, yellow accent, greys; `audit:illus` now checks it with the unit art). The U10 Path header gains a "Law books" ghost pill. The Path and Law Path back control is now a 44 px arrow icon button (Never List: no text links in chrome).
- **Law Path** (`src/app/law/page.tsx`, `src/components/law/LawPath.tsx`): §5.3 header and one course card per book with stop and chapter counts, progress and chapter chips. Reads `LAW_BOOK_META`, a new export of the generated `src/content/law/index.ts` (titles + sourced stop ids by chapter, written by `scripts/extract-law.mjs`), so the page loads no book JSON. A book shows only once it has a sourced stop (Management stays hidden).
- **Law boards** (`/law/<book>/`, `src/components/law/LawBoard.tsx`, replaces 17B1a's `LawBookIndex`): the §5.8 board with levels = chapters (OSH XI per Part; `src/lib/lawMap.ts` `lawLevels`), node states from `lawStopOpen` (same rule as the player), a warmup node per chapter (law SRS due), scroll-to-current, its own top bar (`isBoardPath` covers `/law/<book>/`). Done stops carry a lucide `Stamp`; a stop finished since the last visit in the session presses in (`tactilePress`, `stampDelay`). The current stop floats its `fx` glyph (`src/components/law/LawGlyph.tsx`, 15 loops on `glyphLoop`, static under reduced motion) or the bobbing law art, and its `tags` as chips (`LawTags.tsx`) that rise in with `stageSlide`. Node sheet: cite · screens · minutes, title, labels, first numbers strip, Start / Review / Inspect / locked pill, ghost "Read the law" (exact Gazette sheet).
- **Home:** a "Law · <book> n/N" ghost pill under Board / All lessons once a law stop is done (opens `lastBook`); a "Law books" row in the wide side panel.
- **Family:** `/law/mgmt/…` would use `orange` (`familyOfPath`, `FAMILY_BOOT`), ready for 17D.
- **CSS:** `.law-tag`, `.law-tag-row`, `.law-tag-btn`, `.law-ch-chip`, `.law-stamp`; node-sheet link buttons kept at 56 px on touch screens.
- **Unchanged:** stores (law store only read), `strata-progress-v1`, `strata-prefs`, sync schema 2, `public/sw.js`, `build-sw.mjs`, basePath handling, sims, units, statutes. No new dependencies.

## Phase 17B2 — Law Library (2026-12-02)
- **Where:** Codex → new **Law** tab (`src/components/law/LawLibrary.tsx`, wired in `CodexLibrary.tsx`). Tab, book and section live in the URL (`/codex/?tab=law&book=cmr&sec=111`); `src/app/codex/page.tsx` wraps the page in `Suspense` for `useSearchParams`. In-page moves use `history.pushState`/`replaceState` (no router navigation, no RSC fetch), so Back steps through sections and it all works offline.
- **Index:** source line per book (OSH Code: Act No. 37 of 2020, Gazette 29-09-2020; CMR: G.S.R. 1449(E), 27-11-2017; Rules: G.S.R. 345(E), 08-05-2026; all from the Gazette text in `sources/`), then every section/regulation/rule as a number tile grouped by chapter. A section's chapter is the `ch` of the first sourced stop listing it in `secs` (every Gazette section is in some stop except the Rules' 55 `skip` rules, which sit under "Outside the mines scope" with the book's `skipWhy`). Note: the book places OSH ss. 73 and 143 in Chapter I, and the index follows the book. Glossary chips at the end.
- **Reader:** the exact Gazette paragraphs, verbatim; the first use of each glossary term per section is a tap-to-define popover (Radix Popover, already approved); covering law stops as "Learn it in the law tour" links; previous/next.
- **Reformatted paragraphs:** `npm run validate` now also writes `src/content/lawVerbatim.gen.json` (generated; listed in CLAUDE.md). A paragraph is flagged when its normalised text is not in `sources/*.txt` **and** its letters do not all follow in order after its start in the PDF text (that second test forgives PDF layout such as margin notes and running heads). Flagged: osh 12 paragraphs in 9 sections, cmr 17 in 5 (reg 27 table, 47, 111 pillar table, 160, Schedule), rules 7 in 2 (rules 107, 108). `docs/law-check/<book>.md` keeps its wider "not verbatim" list (178 / 37 / 33) unchanged.
- **Search:** the Codex search box searches all three books' Gazette text and glossaries (case-insensitive phrase), with "Go to …" for "reg 111", "s. 25", "rule 107" or a bare number; ≤ 40 hits shown per book. It loads the three `<book>.text.json` chunks on first use.
- **Mine lens:** keeps only sections cited by a card flagged `m` (osh 101 of 146 entries incl. schedules; cmr and rules nearly all).
- **Deep links:** the law board's "Read the law" sheet shows a "Library" link per section (`libraryHref` in `src/lib/lawMap.ts`; `LawProvider.open(cite, secs, library)`). Not shown in the in-flow cite sheet or the stop summary, because leaving there would drop the unfinished stop (completion is written by "Finish stop").
- **Unchanged:** stores (the Library reads no progress), `strata-progress-v1`, `strata-prefs`, sync schema 2, `public/sw.js`, `build-sw.mjs`, basePath handling, sims, units, statutes, generated law JSON. No new dependencies.
- **Design-review fixes:** the reader scrolls its heading under the stat bar on open; book chips + Mine lens form a 2×2 grid on phones; one "Reformatted" label per run of flagged paragraphs; a legend line for the index dot; inline glossary terms are exempt from the global coarse-pointer `min-height: 44px` on buttons (it opened gaps in the paragraph).

## Phase 16 run 3 — U7 legacy backfill + three gap lessons (2026-12-02)
- **Legacy text (rule 4.A):** u7-l1…u7-l5 stage text outside the flows (lines, hotspot bodies, drawers, codex, sim/predict/numeric/crisis copy) reconciled with each lesson's research file; each file gained a "Legacy text reconciled" section. New public-domain sources cached in `research/cache/`: NIOSH Pocket Guide (CO, CO₂, H₂S), NIOSH RI 9689 (fan stall range), USBM RI 9553 (Graham's index), USBM RI 8625 (JT ratio). u7-l5 subtitle drops Young's ratio. Flagged, not fixed: u7-l4 Bonus-maths psychrometer constants and the `u7-sponcom` sim's JT coefficients have no fetched source.
- **Fan stall search:** u7-l3 flow reveal now says stall sets in at too little airflow (RI 9689); "left of the pressure peak" stays dropped (figure-only in the source).
- **Sim-less theory stages:** `TheoryStage.sim` optional (`src/lib/types.ts`); `TheoryBriefingCard` routes a sim-less stage to `ConceptFlow`; `ConceptFlow` asserts a sim only where the validator guarantees one; `src/content/index.ts` codex sims skip a missing stage sim. Validator: a sim-less theory stage needs a flow, no hotspots, no reveal/visual without its own sim, and `codex.sims` (the Codex page reads the first sim; CodexLibrary code untouched).
- **New lessons (appended to U7, stage index 0 each):** u7-l8 Inrush & Inundation (CMR 2017 Regs 149–151, NIOSH GPR 2005, USBM IC 9391), u7-l9 Methane Drainage & Coal Mine Methane (NIOSH IC 9486 ch. 6, CMR 2017 Ch. XVI), u7-l10 Safety Lamps, Lighting & Gas Detectors (CMR 2017 Ch. XIII, IC 9486 ch. 2, `statutes.ts` lighting). Codex ids `u7-inrush`, `u7-drainage`, `u7-lamps`.
- **Tooling:** `verify-quotes.ts` maps `niosh-ic9486-ch2`/`-ch6` to the cached handbook; `Reference.accessed` accepts 2026-12-02.
- **Unchanged:** stage order/count of existing lessons, hotspot x/y, sims, stores, sync schema 2, `public/sw.js`, `build-sw.mjs`, basePath, `statutes.ts`, u10. No new dependencies.

## Phase 17B3 — law practice (2026-12-03)
- **Numbers drill** (`src/lib/lawDrill.ts`, `src/components/law/LawDrill.tsx`, route `/law/<book>/drill/`): one 4-option question per entry of a card's numbers strip (`n`), owner Q10 (law strips only until 17D). An entry is drilled only if its card's cite resolves and every number the card states is in the cited Gazette text (the same check as `docs/law-check/`; the number functions moved to `src/lib/lawNumbers.ts`, shared with the validator). Wrong options are other strip values of the same book, as written, from other stops, with the same shape ("# days", "≥# m"), never a value whose numbers the card itself states. Correct option dealt to the least-used slot per book. Drilled: osh 46 / 126 entries, cmr 226 / 400, rules 60 / 120 (332 in all); slots A/B/C/D 11/11/12/12, 56/57/56/57, 15/15/15/15.
- **SRS:** a drill miss enters the law store's `drill` bag (key `drill:<stop>#<card>.<k>`, box 1, due tomorrow; new action `recordDrillMiss`); a clean answer to a bagged item moves it up a box. Warmup now merges due items from main SRS, law SRS and the drill bag and replays a drill item as its question. The drill page itself writes only the law store (no XP: main-store writes stay in LessonPlayer, Warmup and Exam).
- **Legislation paper** (`src/lib/lawExam.ts`, `src/components/law/LawExam.tsx`, route `/exam/law/`): 25 questions from the sourced books' situations and checks, per book in proportion to its items (osh 6, cmr 13, rules 6), at most one per stop, verbatim wording in the books' balanced option order; 30 minutes; marked against the DGMS pass mark of 50 % per subject (G.S.R. 555(E), cl. 2.6, in `sources/`). Results: per book, per question with the book's explanation and a link to the stop. Attempts go to `useLaw.exams` (new action `recordExam`, last 30), missed items into law SRS, XP via `addXp` (score × 8, as the simulator). The existing simulator's paper and analytics are unchanged; the exam hall links to the new paper.
- **Tools:** the Pillar FoS calculator links to reg 111 in the Law Library. The "Reg 30" assistant-manager calculator stays out (G.S.R. 640(E) is in `sources/` since 2026-12-22, see `sources/README.md`); the reg 121(2) barrier line waits for L1 in 17C (wording verified this run, see ROADMAP statute gate).
- **Validator:** every drill item (value and label equal to the card strip, 4 distinct same-shape options from this book's strips and other stops, card not on the numbers-check list, screen cited with no numbers strip), slot share ≤ 40 % per book, and 20 seeded Legislation papers (25 questions, no repeated stop, wording and answer unchanged). `docs/law-check/<book>.md` gains a "Numbers drill" line.
- **Unchanged:** `strata-progress-v1`, `strata-prefs`, `strata-law-v1` shape and version (the `drill` and `exams` fields were already there from 17B1a), sync schema 2, law backup file, `public/sw.js`, `build-sw.mjs`, basePath, sims, units, `statutes.ts`, generated law JSON, existing exam modes. No new dependencies.
## Phase 16 run 6 — u6-l7 Stowing & Backfill; U5 theory stages u5-l1…u5-l3 (2026-12-03)
- **New lesson appended to U6:** `u6-l7` Stowing & Backfill (`src/content/flows/u6-l7.ts`, Codex `u6-stowing`, thumbnail `u6-stope`). One sim-less theory stage. Sources: USBM IC 9359 and IC 9433 (public domain, committed caches), NPTEL lectures 44–45 (`nptel-backfill`, private cache), CMR 2017 Regs 112, 124, 2(1)(zv). Roles: Sirdar, Engineer.
- **Sourced flows (stage 0; stage order/count unchanged):**
  - **u5-l1 Pit Geometry & Stripping Ratio** (`u5-l1.ts`). NPTEL *Surface Mining Technology* (123105007) lectures 3–5; CMR 2017 Regs 106, 129. Role: Sirdar.
  - **u5-l2 Dragline Cut-and-Cast & Excavator Envelopes** (`u5-l2.ts`). NPTEL lectures 24–26, 31, 36–38, 42; CMR 2017 Reg. 62. Role: Overman.
  - **u5-l3 Truck–Shovel Match Factor** (`u5-l3.ts`). NPTEL lectures 26, 29, 30; CMR 2017 Reg. 63; DGMS Circular No. 22 of 2024. Role: Manager. The match factor is derived arithmetic (the match-factor papers were blocked).
- **Legacy text (rule 4.A):** lines, hotspot bodies (x/y frozen), drawers, codex, swipe, crisis and numeric copy reconciled in all three U5 lessons; each research file has a "Legacy text reconciled" section. u5-l3's numeric stage now rounds bucket passes down (4, not 5), as the source does; the `u5-match` sim still rounds up (sim code frozen; owner decision in ROADMAP).
- **Types/UI:** `SituationRole` gains `"Engineer"` (Wrench icon in `Situation.tsx`).
- **Sources and tooling:** refs `nptel-backfill`, `usbm-ic9359`, `usbm-ic9433`, `nptel-smt`. `fetch-sources.mjs` builds `nptel-backfill.txt` and `nptel-smt.txt` (private) from NPTEL WebVTT transcripts.
- Statute gate G28–G33 proposed (ROADMAP). Queue 21/75; U6 complete.

## Phase 16 run 5 — U6 gap items (2026-12-03)
- New lessons appended to U6: `u6-l5` Thick & Multi-seam Working (`src/content/flows/u6-l5.ts`, Codex `u6-thickmulti`), `u6-l6` Placer, Marine & Solution Mining (`u6-l6.ts`, Codex `u6-specialmining`). Each is one sim-less theory stage.
- u6-l1 appended stages 7 (`u6-l1-s7.ts`, Codex `u6-workingrules`) and 8 (`u6-l1-s8.ts`, Codex `u6-facehaulage`); stages 0–6 untouched.
- Research: `research/u6-l5.md`, `research/u6-l6.md`, `research/u6-l1.md` (Stage 7, Stage 8 sections). Caches: usbm-ic8792, niosh-ic9495-mark, usbm-ic8462, usbm-ic8777, usbm-ic9282, usbm-ic8506 (public domain, committed); zipf-hwm-2005 private (`fetch-sources.mjs`).
- Statute gate G25–G27 proposed (ROADMAP). Queue 17/75.

## Phase 16 run 4 — U6 theory stages u6-l1…u6-l4 (2026-12-03)
- **Sourced flows (stage 0 of each lesson; stage order/count unchanged):**
  - **u6-l1 Depillaring & goaf behaviour.** Sources: CMR 2017 Regs 112–115, 123–125; DGMS circulars (surface cracks); NIOSH/USBM ARMPS papers (Chase & Mark 1997, Mark & McCall 1997, Mark & Karabin 2002). Roles: Sirdar, Manager.
  - **u6-l2 Longwall abutments & powered supports.** Sources: Barczak (NIOSH) shield guidelines; CMR 2017 Regs 113, 124–125; DGMS Technical Circular Feb 2020. Roles: Overman, Ventilation Officer.
  - **u6-l3 Metalliferous stoping & dilution.** Source: NPTEL 123105006 lectures 10, 39, 41, 42, 49, 52, 57. Roles: Surveyor, Safety Officer.
  - **u6-l4 Block caving & draw control.** Sources: USBM caving support report 1984 (Engineers International), USBM IC 8679, NPTEL lectures 56–58. Roles: Shotfirer, DGMS Inspector.
- **Legacy text (rule 4.A):** each lesson's lines, hotspot bodies (x/y frozen), drawers, codex, crisis and rapid-fire copy were reconciled; each research file has a "Legacy text reconciled" section.
  - Removed for want of a reachable source:
    - u6-l1 codex formulas and the thick-seam drawer;
    - the ELOS term and formula (u6-l3);
    - the draw-ellipsoid geometry (u6-l4);
    - air gap/air blast in block caving;
    - "shut-off grade".
  - Bonus-maths sim/predict/equation/numeric stages that rest on unsourced formulas are left unchanged and flagged for the owner: u6-l1 beam span and bulking, u6-l2 caving height and shield load, u6-l3 ELOS, u6-l4 ellipsoid.
- **Sources and tooling:**
  - `references.ts`: eight new refs (accessed 2026-12-03).
  - `Reference.accessed` now accepts 2026-12-03.
  - `verify-quotes.ts` maps `dgms-circulars` to `sources/`.
  - `fetch-sources.mjs`: three new private CDC Stacks PDFs, plus a WebVTT section that builds `research/cache/private/nptel-ugmetal.txt` from NPTEL transcripts.
  - Public-domain caches committed: `chase-mark-1997`, `mark-mccall-1997`, `usbm-ic8679`.
- **Statute gate:** G19–G24 proposed (CMR 2017 Regs 112, 113, 115, 124, 125); nothing applied.
- **Unchanged:** `statutes.ts`, u10, sims, hotspot x/y, stores, sync schema 2, `public/sw.js`, `build-sw.mjs`, basePath. No new dependencies.

## Phase 17C — statutes + U10 overview (2026-12-03)
- **Statute gate applied (owner approvals of 2026-11-29):**
  - `statutes.ts`: `act-17-18` → OSH Code ss. 67, 7 (M1); `act-22-23` → ss. 38(1)(B), 10 + Rules r. 7 (M2); `act-hours` → ss. 25(1), 70 + Rules r. 64(1), with "9 h/day above ground" dropped (M3) and the question rewritten to r. 64(1), 48 h (M4).
  - New `rescue-room` entry: Rules r. 125(1) (L2).
  - Ids kept, so SRS keys `statute:<id>` are unchanged. All of these are now `verified · text`, re-checked against `sources/`.
  - L1 and L3 are not applied.
- **U10 text:**
  - M5–M9 and M12 applied in u10-l1 and u10-l5 (theory line, hotspot, drawers, codex bullets and tags).
  - Under M3, the "9 h above ground" figure also left u10-l1's equation stage; the roster numeric now cites the 8 h daily limit (s. 25) and the 48 h weekly limit (r. 64).
  - Disclaimers updated in `RapidStatutorySwipeCard.tsx` (M10) and `Profile.tsx` (M11).
- **U10 is the overview:**
  - New optional `Lesson.lawLinks` in `src/lib/types.ts`: book, stop and the stop's title as written.
  - 17 links across u10-l1 (6), l2 (4), l3 (1), l5 (4) and the boss (2). u10-l4 (fault trees) has none.
  - When a lesson ends, the player shows them under "Go deeper in the law books" (teal family, 52 px `tile-3d` rows; not shown in law mode).
  - The U10 Path header has a one-line overview note under the "Law books" pill.
  - New `npm run validate` rule: each link's stop exists, is sourced, and its title matches.
  - Stage order and count are unchanged.
- **Reconciliation:**
  - New `scripts/reconcile-statutes.ts` (`npm run reconcile:statutes`) writes `docs/law-check/statutes.md`.
  - Result: 14 entries have every number found in the cited Gazette text. 5 entries cite instruments outside the three books. `lighting` is partial (its lux values come from DGMS circulars). Report only.
- **Unchanged:**
  - Stores, sync schema 2, `public/sw.js`, `build-sw.mjs`, basePath, sims and hotspot x/y.
  - Phase 16 files (`src/content/flows/`, u1–u9, research).
  - No new dependencies.

## Phase 17D.1 — Management book: first four sourced stops (2026-12-03)
- **Plumbing:** `src/content/mgmtFlows.ts` + `scripts/law/mgmt-sourced.json` decide which Management stops are visible; `lawFlow()` plays hand-written flows for them; `/law/mgmt/` board and stop pages are exported; validator keeps registry, extractor list and research files in step.
- **Stops:** mg-dust-control, mg-accident-causes, mg-occupational-health, mg-rescue-apparatus (research files `research/mg-*.md`; refs niosh-ic9465, usbm-sanders-1988, niosh-cwhsp, osh-rules-2026).
- **Unchanged:** stores, sync schema 2, `public/sw.js`, `build-sw.mjs`, basePath, sims, Phase 16 files, dependencies.

## Phase 17D.2 — Management book: four more sourced stops (2026-12-03)
- **Stops:** mg-light-heat-sanitation, mg-first-aid, mg-accident-statistics, mg-risk-assessment-sms (OSH Rules 2026 rr. 7, 44, 46, 47, 54, 75, 179; CMR 2017 reg. 104). Management board now shows 8 of 31.
- **Dropped for lack of a source:** heat (r. 25 is factory-only), clinical first-aid technique, accident frequency/severity formulas, risk-matrix methods.
- **Unchanged:** stores, sync schema 2, `public/sw.js`, basePath, sims, Phase 16 files, statutes.ts, dependencies.

## Phase 17D.3 — Management book: nine stops from OpenStax (2026-12-03)
- `scripts/fetch-sources.mjs` builds `research/cache/private/openstax-pom-ch*.txt` (gitignored); refs `openstax-pom-ch1…17`.
- Stops: what-management-is, organisation, planning-decisions, personnel, motivation, leadership-groups, wages-welfare, work-study, csr-economic. 17 of 31 visible.
- `extract-law.mjs` reads optional `titles` in `mgmt-sourced.json` so narrowed stops carry honest titles.
- 14 stops remain hidden (no source or link-only); see ROADMAP 17D.

## Phase 16 run 7 — 29 sourced flows across U5, U4, U3, U2, U1 (2026-12-06)
- Content only. No component, store, sim or service-worker code changed; no stage reordered; hotspot x/y untouched.
- New flow files: `src/content/flows/u5-l4…l8`, `u4-l1…l5`, `u3-l1…l9`, `u3-l4-s6`, `u2-l1…l5`, `u1-l1`, `u1-l3`, `u1-l4`, `u1-l5`. New sim-less theory stages appended: u5-l6, u5-l7, u5-l8 (end of U5), u3-l8, u3-l9 (end of U3), u3-l4 stage 6 (end of u3-l4).
- Research files `research/<id>.md` for each, with "Legacy text reconciled" and "Independent fact-check (fact-checker agent, run 7)" sections.
- Shared files: per-worker blocks appended to `src/content/references.ts` and `scripts/fetch-sources.mjs` (NPTEL SMT lectures for U4/U5, NPTEL vehicle module, NPTEL UG development and D&B transcripts, Hoek ch. 3/5/12/19, NIOSH/USBM papers). `src/lib/types.ts`: `Reference.accessed` accepts 2026-12-04.
- Process: six worker agents in git worktrees, merged by hand (only the shared-file append blocks conflicted); fact-checker agent per unit, fixes applied by a separate agent; one design review. Details and gate results in the ROADMAP run log.

## Phase 16 run 14 — u8-l2, u1-l2 (2026-12-14): Phase 16 queue complete
- Content only, plus one sim output-label string in `src/content/sims/u8.tsx` (u8-weisbach: "Error in far-wire angle β"; no geometry, no compute). No component, store or service-worker code changed; no stage reordered; hotspot x/y untouched.
- **u8-l2** (unblocked after minesurveyors.com.au was allowed): new `src/content/flows/u8-l2.ts` on stage 0, plus `research/u8-l2.md` and ref `ism-grobler-2016` (Grobler, ISM 2016; copyright, private cache via a "p16 run 14" block in `scripts/fetch-sources.mjs`). The crisis is rescaled to 30′ at 4 km ≈ 35 m.
- **u1-l2** (unblocked after pubs.usgs.gov was allowed): new `src/content/flows/u1-l2.ts`, plus `research/u1-l2.md` and refs `usgs-sir2010-5070b` and `usgs-b1693`. Both are public domain, with committed cache extracts. The legacy "four genetic families with Indian examples" is replaced by the USGS host-rock-setting classification.
- Details and gate results are in the ROADMAP run log.

## Phase 16 run 13 — u9-l3 (2026-12-14)
- Content only, plus the `u9-pit` sim title and caption strings in `src/content/sims/u9.tsx` (no geometry, no compute) and today's date added to the `Reference.accessed` union in `src/lib/types.ts`. No component, store or service-worker code changed; no stage reordered; hotspot x/y untouched.
- u9-l3 was unblocked: the Leeds PhD thesis (Khalokakaie 1999, White Rose eTheses) now downloads. New `src/content/flows/u9-l3.ts` attached to stage 0 with a `flowSummary`; `research/u9-l3.md` with legacy reconciliation and a fact-check section; ref `leeds-pit-thesis` (copyright, private cache via a "p16 run 13" block in `scripts/fetch-sources.mjs`).
- Legacy fix: the "Mining cost doubles" predict ran at price 1.0, where the sim pit does not shrink; moved to 0.8 (9 → 5 benches).
- u1 ore genesis and u8-l2 stay blocked (hosts refused by the network policy). Details and gate results in the ROADMAP run log.

## Phase 16 run 12 — u8-l6, new u8-l7, u8-l8, u8-l9, u8-l6 stage 6 (2026-12-08)
- Content only, plus caption and option-label strings in `src/content/sims/u8.tsx` (koepe; no geometry, no compute). No component, store or service-worker code changed; existing stages untouched in order and count; hotspot x/y untouched.
- u8-l6 stage 0 gets `src/content/flows/u8-l6.ts`; legacy lines, hotspot bodies, drawers, codex, numeric stage, crisis, boss and swipe text reconciled (rule 4.A). New appended theory stage "The winding rulebook" (u8-l6 stage 6, `flows/u8-l6-s6.ts`, codex `u8-winding-law`).
- New lessons appended to U8: u8-l7 Mine Machinery (codex `u8-machinery`), u8-l8 Levelling & Tacheometry (`u8-levelling`), u8-l9 Mine Plans & Sections (`u8-mine-plans`); no sims (codex thumbnails reuse `u8-koepe` / `u8-bowditch`).
- Research: `research/u8-l6.md`, `u8-l6-winding-law.md`, `u8-l7.md`, `u8-l8.md`, `u8-l9.md`, each with a fact-check section.
- New sources: USBM OFR 7-76 and OFR 71-9 (public domain, committed caches), NPTEL 105107122 levelling and tacheometry (private cache via a "p16 run 12" block in `scripts/fetch-sources.mjs`); USBM IC 8506 and CMR 2017 extended. Statute gate G63–G74 proposed. Details and gate results in the ROADMAP run log.

## Phase 16 run 11 — u8-l1, u8-l3, u8-l4, u8-l5 (2026-12-08)
- Content only, plus caption and output-label strings in `src/content/sims/u8.tsx` (bond, wash, earth; no geometry, no compute). No component, store or service-worker code changed; no stage reordered; hotspot x/y untouched.
- New flow files `src/content/flows/u8-l1.ts`, `u8-l3.ts`, `u8-l4.ts`, `u8-l5.ts`, attached to stage 0 of each lesson with a `flowSummary`; legacy lines, hotspot bodies, drawers, codex, sim insights, predict/swipe/crisis text reconciled (rule 4.A).
- Research: new `research/u8-l1.md`, `u8-l3.md`, `u8-l4.md`, `u8-l5.md`, each with "Legacy text reconciled" and a fact-check section.
- New sources: NPTEL 105107122 surveying (traverse), NPTEL 103104043 fluid mechanics (settling), NPTEL 103105110 fuels m2l9 (coal washing), five MDPI open-access papers (Bond index, comminution editorial, fine-particle flotation, Cu activation of sphalerite, dense-medium separation of coal discards), OpenStax University Physics §6.4 (private caches via a "p16 run 11" block in `scripts/fetch-sources.mjs`); USBM IC 9258 *Mine Power Systems* (public domain, committed extract `research/cache/usbm-ic9258.txt`). New refs include `cea-2023` (value as held in statutes.ts).
- u8-l2 blocked (no reachable shaft-plumbing / Weisbach / gyro source). Statute gate G60–G62 proposed. Details and gate results in the ROADMAP run log.

## Phase 16 run 10 — new u9-l7, u9-l8, u9-l9, u9-l10 (2026-12-08)
- Content only. No component, store, sim or service-worker code changed; no stage reordered; hotspot x/y untouched. `src/lib/types.ts`: `Reference.accessed` accepts 2026-12-08.
- New lessons appended to U9 (sim-less theory stage + ConceptFlow each): u9-l7 "Mine Planning: From Prospect to Closure Plan" (g-mine-planning), u9-l8 "Sustainable Mining & CSR" (g-sustainability), u9-l9 "Mine Data Analytics" (g-data-analytics), u9-l10 "Geostatistics & Orebody Modelling" (g-geostatistics). Flow files `src/content/flows/u9-l7.ts` … `u9-l10.ts`.
- Research: new `research/u9-l7.md` … `u9-l10.md`, each with an independent fact-check section.
- New sources: NPTEL 123105442 statistics/ML/big-data lectures (`nptel-mada-stats`) and orebody-modelling lectures (`nptel-mada-geo`), private caches via a "p16 run 10" block in `scripts/fetch-sources.mjs`. Reused: NPTEL 123105637 L9–10, NPTEL 123105007 L6–8, OpenStax POM 5.6.
- Statute gate G55–G59 proposed (MCDR 2017 values, secondary source only). Details and gate results in the ROADMAP run log.

## Phase 16 run 9 — u9-l4, new u9-l5, new u9-l6, u9-l1 stage 6 (2026-12-07)
- Content only. No component, store, sim or service-worker code changed; no stage reordered; hotspot x/y untouched.
- New flow files: `src/content/flows/u9-l4.ts`, `u9-l5.ts`, `u9-l6.ts`, `u9-l1-s6.ts`. New lessons u9-l5 "Conflict at the Mine" and u9-l6 "Production & Materials Management" appended to U9; sim-less theory stage 6 "What a tonne costs, and when it pays" appended to u9-l1.
- Research: new `research/u9-l4.md`, `u9-l5.md`, `u9-l6.md`; `research/u9-l1.md` gains a Stage 6 section (claims 24–54). Each has "Legacy text reconciled" and an independent fact-check section.
- New sources: NPTEL 123105442 *Mine Automation and Data Analytics* (`nptel-mada`), NPTEL 123105637 cost/finance lectures (`nptel-meb-cost`), OpenStax *Organizational Behavior* ch. 14 and *Introduction to Business* ch. 10 (private caches), NIOSH IC 9509 ergonomics (public domain, `research/cache/niosh-ic9509.txt`). `scripts/fetch-sources.mjs` has a "p16 run 9" block.
- u9-l3 blocked (Lerchs–Grossmann sources unreachable). Details and gate results in the ROADMAP run log.

## Phase 16 run 8 — u1-l6, u1-l1 stages 6–7, u9-l1, u9-l2 (2026-12-07)
- Content only, plus one sim caption string (`u9-cutoff` in `src/content/sims/u9.tsx`; no geometry). No component, store or service-worker code changed; no stage reordered; hotspot x/y untouched.
- New flow files: `src/content/flows/u1-l6.ts`, `u1-l1-s6.ts`, `u1-l1-s7.ts`, `u9-l1.ts`, `u9-l2.ts`. Two sim-less theory stages appended to u1-l1 (stage 6 coalfields & geological maps, stage 7 coal quality).
- Research: new `research/u1-l6.md`, `u9-l1.md`, `u9-l2.md`; `research/u1-l1.md` gains Stage 6 and Stage 7 sections (claims 41–88). Each has "Legacy text reconciled" and "Independent fact-check (fact-checker agent, run 8)".
- New sources: NPTEL 123105637 *Mineral Economics and Business* (Swayam VTT transcripts, 20 lectures, private cache `nptel-meb`), NPTEL 103105110 fuels m1l3/m1l6, NIOSH Van Dyke et al. 2020 (CDC Stacks 93299). `src/lib/types.ts`: `Reference.accessed` accepts 2026-12-07.
- u9-l2 renamed "Grade–Tonnage & Cut-off Grade" (Gy sampling theory dropped: no source). Details and gate results in the ROADMAP run log.

## Phase 18.3 — DGMS paper simulator (2026-12-15)
- `src/content/examFormat.ts`: format facts (3 h, 150, pass 75, first-hour lock, papers per route) with G.S.R. 555(E)/910(E) clause cites; assumption choices and defaults.
- `src/lib/dgmsPaper.ts`: `topicQuotas` (largest remainder by syllabus lines, optional Legislation share), `drawPaper` (scarce topics first, share passing, one topic per item, ≥ 70 % word-overlap near repeats excluded, recent items last, MCQ options shuffled), `scorePaper`, `clock`.
- `src/lib/examStore.ts`: `strata-exam-v1` v1 (route, settings, active paper snapshot, last finished paper, history ≤ 30 with `[id, response, correct, seconds]` items for 18.4). `src/lib/useExamPool.ts`: pool built once after the four law books load.
- UI: `src/components/exam/{DgmsHome,DgmsPaper,ExamSheets}.tsx`, route `src/app/exam/paper/[p]/page.tsx`; `Exam.tsx` gains the DGMS section (Quick exam logic untouched). DESIGN.md §5.8e.
- Validator: each paper draws the default 75 with no repeats, valid answers and own-paper topics.
- QA hook: with `strata-qa` = "1", `strata-qa-paper-seconds` shortens the clock (lock = a third).

## Phase 19.7 — Final sweep (2026-12-16)
- Whole-app design review (390×844 + 1440×900, light + dark). Fixes: `LawDrill.tsx` back link → `tone-ghost` pill; `CodexLibrary.tsx` source links → 44 px rows with an external icon; `cards/ui.tsx` `nb()` joins a number and its unit symbol (m, mm, cm, km, m², m³, m/s, kg, kV, kW, mg, kPa, MPa, ppm, °C, lux, dB, %) with a no-break space at render; `Home.tsx` dots 44 × 44; `globals.css` desktop Home glow side fade; `LawPath.tsx` eyebrow "Paper A · Legislation".
- `docs/PHONE_CHECKLIST.md`: 20-step owner phone check (install, lesson, sim, law stop, drill, exam, offline, backup/restore, Repair app, themes, reports).
- Open: KaTeX subscripts 12.6 px (R7), Inspector banner copy (R10), rare #418 (T2). Precache unchanged (17.31 MB stored / 5.01 MB gzipped, 868 files).

## Phase 19.6 — Performance + sound (2026-12-16)
- Precache (plain build): 885 files, 26.57 MB stored, 6.35 MB gzipped → **868 files, 17.31 MB stored, 5.01 MB gzipped**. Base-path build: 17.56 MB / 5.02 MB. Owner budget = download size (≤ 10 MB): met.
- `src/components/shell/AppShell.tsx`: one client boundary for the app frame (providers, SVG defs, top bar, `<main>`, bottom nav, PWA, effects, Inspector, toaster). `layout.tsx` keeps only the boot scripts. A law stop page went from 33.9 + 19.6 KB (html + txt) to 20.5 + 8.4 KB.
- `/design-system/` is dev-only: `src/app/design-system/page.sandbox.tsx` + `pageExtensions` in `next.config.ts` (`next dev` or `STRATA_SANDBOX=1`).
- `src/app/fonts/jetbrains-mono.css`: latin, latin-ext, greek only (cyrillic, cyrillic-ext, vietnamese dropped).
- `scripts/precache-size.mjs`: read-only size report (stored + gzipped, groups, largest files).
- Sound: synth kept (owner decision). No store, schema, page-address, service-worker or content change.
