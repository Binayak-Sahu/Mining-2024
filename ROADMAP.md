# STRATA Roadmap

The owner's decisions, the phase plan and a run log. `BUILD_PROGRESS.md` holds the detailed engineering log; `CLAUDE.md` holds the rules every run follows.

## Owner decisions (Bink)
1. **Theory-first mode is on by default.** A lesson counts as complete without its Equation/Numeric stages. Those stages become optional "Bonus maths".
2. **Automated quote verification** (replaces the earlier "owner verifies 5 claims" decision, 2026-11-26).
   - `scripts/verify-quotes.ts` (in `npm run validate`) checks every research excerpt against its source text. NOT FOUND claims are fixed or dropped.
   - Each screen's Source sheet shows its excerpt and location.
   - Owner verification is optional, and only for field or statutory practice he knows.
3. **Phase 16 lesson order** follows the DGMS/NITR coverage map from Phase 15 (order set below).
4. **Code Underground law books** use STRATA's map language, but every stop must be highly interactive and animated, not static cards.
5. **The Management book** is re-sourced through the sourced-flow pipeline.
6. **After the merge, Unit 10 becomes an overview** that links into the law books.
7. **Every concept flow includes role-based situation screens.** Roles vary across a unit. The correct option must not be predictable by position or length.

## Statute gate: pending
_Proposed statutory changes are listed here as old → new, source, location, and are applied only after owner approval._

**Phase 16 run 1 (2026-11-28): proposed NEW entries for `src/content/statutes.ts`** (none exist today, so "old" is "—"). All text is in `sources/CMR 2017.txt` (G.S.R. 1449(E), 27-11-2017). The flows already teach these rules **without** regulation numbers or values; approving them lets later flows cite the number and value.

| # | old | new (proposed rule) | source / location | used in |
|---|---|---|---|---|
| G1 | — | Every connection between a main intake and a main return airway has at least two doors, spaced so one is always closed (or the connection is sealed). | CMR 2017 Reg. 158(4), Gazette p. 248 | u7-l2 situation |
| G2 | — | Ventilation doors are self-closing and never propped or fixed open; a door kept open frequently needs a door attendant every shift; the door frame is built up in masonry/concrete not less than 25 cm thick. | CMR 2017 Reg. 159(3)–(5), Gazette p. 248 | u7-l2 situation (no value used) |
| G3 | — | Stoppings between main intake and main return: masonry/brick or unreinforced concrete ≥ 25 cm (reinforced ≥ 15 cm), plastered to prevent leakage. | CMR 2017 Reg. 159(7), Gazette p. 248 | not used yet |
| G4 | — | Main mechanical ventilator on the surface, ≥ 10 m from the shaft/incline opening; separate electric circuit; two power sources; a recording instrument continuously registering pressure; air current reversible. | CMR 2017 Reg. 154(1)–(5), Gazette pp. 245–246 | u7-l3 (recorder, reversal; no value used) |
| G5 | — | Ventilation officer checks main fan speed, motor current and fan-drift water gauge at least once a day and investigates any unusual water-gauge change; determines fan efficiency at least once in three months. | CMR 2017 Reg. 46(1)(f)–(g) | u7-l3 situation (no value used) |
| G6 | — | On stoppage of a main fan or booster fan, the power to any auxiliary fan is disconnected immediately (sequence control); stoppages are recorded and the manager decides on disconnecting the mine's supply. | CMR 2017 Reg. 156(6)–(7), Gazette pp. 246–247 | not used yet |
| G7 | — | Spontaneous heating: panels with independent ventilation; panel size allows full extraction within the seam's incubation period; no coal/shale left or stacked belowground; panel isolated as soon as goaved out; return air of every depillaring district and un-isolated goaf tested for CO at least once in 7 days (approved automatic detector) and fully analysed at least once in 30 days for the CO-formed/O₂-absorbed ratio; a steady rise → locate and deal with the heating. | CMR 2017 Reg. 137(1)–(4), (9), (12), Gazette p. 232 | u7-l5 (no reg. number, no 7/30-day values used) |
| G8 | — | On smoke or other signs of fire or spontaneous heating, all persons not needed to deal with it are withdrawn from the mine. | CMR 2017 Reg. 138(1), Gazette p. 233 | not used yet |

Note for the owner: `statutes.ts` cites the quantity rule as Reg. 153(2)(a) but its wording omits that the quantity must pass "along the last ventilation connection in the district" (the in-bye-most gallery). Proposed wording change for entry **air-quantity**: old "Air quantity at least the greater of 6 m³/min per person employed in the largest shift and 2.5 m³/min per tonne of daily output." → new "… whichever is larger, passing along the last ventilation connection (in-bye-most gallery) of every ventilating district." Source: CMR 2017 Reg. 153(2)(a), Gazette p. 245. u7-l2 teaches the "last ventilation connection" point without the numbers.


**Phase 16 run 2 (2026-11-29): proposed NEW entries for `src/content/statutes.ts`** (none exist today). All text is in `sources/CMR 2017.txt`. G9–G10 back the u7-l6 flow (taught there without numbers); G11–G14 are what the next lesson, g-inrush-water, needs before it can state any distance or height.

| # | old | new (proposed rule) | source / location | used in |
|---|---|---|---|---|
| G9 | — | Every part of a mine not naturally wet throughout and not isolated by explosion-proof stoppings is treated so that the dust on floor, roof, sides and any support or structure always holds ≥ 75 % incombustible matter (seams < 30 % volatile matter, dry ash-free) or ≥ 85 % (seams > 30 % VM); or it is kept with ≥ 30 % water by weight in intimate mixture. Coal dust is cleaned off first; cleaning and spreading run in the direction of the airflow; the incombustible dust has ≤ 5 % free silica and must not cake. | CMR 2017 Reg. 144(3), (4), (6), Gazette pp. 239–240 | u7-l6 (no reg. number, no values) |
| G10 | — | In gassy seams of the second and third degree (and development in a first-degree seam where gas is likely in dangerous quantities), stone dust barriers of a Chief Inspector-approved type prevent an ignition or explosion from extending from one part of the mine to another. | CMR 2017 Reg. 146(1)–(2), Gazette pp. 241–242 | research only (u7-l6 claim 27) |
| G11 | — | Every mine entrance's lowest point is ≥ 1.5 m above the highest flood level (HFL); danger levels ≥ 1.2 m below HFL are marked on the surface, and when water rises toward the danger level all persons are withdrawn in advance. | CMR 2017 Reg. 149(2), (5), Gazette p. 242 | g-inrush-water (next run) |
| G12 | — | No working vertically below a river, canal, lake, tank or surface reservoir, or within 15 m horizontally of its bank or boundary, without the Chief Inspector's written permission. | CMR 2017 Reg. 149(6), Gazette pp. 242–243 | g-inrush-water |
| G13 | — | A working that has come within 60 m (any direction) of another working not proved free of water is not extended without the Chief Inspector's written permission; abnormal seepage stops the working at once and the Chief Inspector and Regional Inspector are informed. | CMR 2017 Reg. 150(3), (6), Gazette pp. 243–244 | g-inrush-water |
| G14 | — | Such a working is ≤ 2.4 m high and wide, with a centre borehole and flank boreholes (above and below where needed) at intervals ≤ 5 m, kept ≥ 3 m in advance of the face, under an official holding a Manager's or Overman's certificate specially authorised. | CMR 2017 Reg. 150(7)–(9), Gazette p. 244 | g-inrush-water |

Finding for the owner (not a statute change): the `u7-dust` sim ties the higher incombustible target to "firedamp in the general body", which is the US rule (30 CFR 75.403). CMR 2017 Reg. 144(3) ties it to the seam's volatile matter. The sim's toggle label and the u7-l6 sim/predict stage text would need a sim change, which only a roadmap step may allow. Proposed: relabel the toggle "Seam volatile matter: < 30 % / > 30 %" once G9 is approved. The sim's "≥ 50 g/m³" readout tone and the stage hotspot that quotes it have no fetched source (Cashdollar 1996 measures ~80 g/m³ for standard Pittsburgh coal in the 20-litre chamber).

**Phase 17.0 (2026-11-29): proposed re-pointing of Mines Act and superseded-law citations, plus new entries** (full old → new table with file:line and sources in `docs/PHASE17_PLAN.md` §7). M1–M4: `statutes.ts` `act-17-18`, `act-22-23`, `act-hours` → OSH Code 2020 ss. 7, 10, 25, 38, 67, 70 and OSH (Central) Rules 2026 rr. 7, 64. M5–M9, M12: `u10.ts` text (applied in 17C with the U10 overview). M10–M11: the disclaimers in `RapidStatutorySwipeCard.tsx` and `Profile.tsx`. L1: CMR reg 121(2) boundary barrier (wording to be checked). L2: Rules 2026 r. 125 rescue room. L3: G.S.R. 640(E) 2025 assistant-manager scale: blocked, Gazette not in `sources/`. Open point: the Mines Act's "9 h/day above ground" has no OSH-regime equivalent in `sources/`. Nothing applied.
**Owner answer (Q13, 2026-11-29):** approved M1, M2, M4–M12 and L2; M3 approved with "9 h/day above ground" dropped; L1 approved only after 17B3 verifies its wording against `sources/CMR 2017.txt`; L3 waits for the Gazette. All are applied in 17C (17B3 for L1), not before.

## Service-worker change (do-not-touch exception): APPROVED by the owner 2026-11-26, applied in the 14.5 hotfix
- **Found (Phase 14.5 hotfix, real repro):** `public/sw.js` serves RSC payloads (`*.txt`) cache-first with `ignoreSearch`. After a deploy, the new app can be fed payloads from the old build.
  - The Sim Lab symptom is fixed without touching the SW: the picker no longer navigates.
  - Other client navigations stay exposed until the SW changes.
- **Proposed one-line change:** treat `url.pathname.endsWith(".txt")` like navigations (network-first, cache as offline fallback).
- **Status:** approved and applied: `.txt` RSC payloads are now network-first, with the cache as the offline fallback. Verified with the stale-deploy repro and the offline check. Profile → Troubleshooting → **Repair app** remains for devices that are already stuck.

## Sources policy (2026-11-26)
- The OSH (Central) Rules 2026 (G.S.R. 345(E), 08-05-2026) supersede the Mines Rules 1955, the Mines Rescue Rules 1985 and the MVTR 1966. Those three are historical only.
- A new Tier 2 source, the owner's private library: books stay in the private repo `Binayak-Sahu/strata-library` or outside this repo, never here. `sources/private/` is gitignored.
  - Cite title + page; paraphrase only.
  - At most one quote under 15 words per book per lesson.

## Phases

| # | Phase | Status |
|---|---|---|
| 2026-11-27 | Phase 15.5f: DESIGN.md v2.1, sandbox preview, Restore → profile menu, dark-plate pilot | Shipped (see Phase 15.5f). Pilot built after Bink chose the three extra plate rules; re-ran validate, base-path build, audit:svg (0/0/0/0), touch suite 50/50, sandbox + Path shots. Inspector acceptance before merge: u7-l2 in Inspector Mode, 5 stage-jumper jumps with taps, Check and slider moves, progress byte-identical at 390×844 and 1366×900, 0 page errors. Merged to `main` at Bink's request. Gates: validate 0 errors (404 stages; quotes 25 found, 0 not found; `excerpts.gen.ts` restored), tsc, lint, build, base-path build, audit:svg 843 renders 0/0/0/0 (no sim changed), touch suite 50/50 (new check: profile menu rows; hero has no restore link). Restore end to end: export from a seeded device via the menu, restore on a fresh device via the menu → 40 XP and u0-l1 back, keys unchanged. /design-system and Path at 390×844 light+dark: 0 console errors, 0 overflow; shots in `.audit/15.5f/`. Design review not run this time. |
| 1–13 | Platform, content, design system, ConceptFlow, first 3 sourced flows | done (see BUILD_PROGRESS.md) |
| 14 | Trust, pacing & situations | done (14.5 partial, see below) |
| 15 | Sources & coverage map | done 2026-11-26; DGMS side rebuilt on the G.S.R. 910(E) syllabus 2026-11-27 |
| 15.5 | Design overhaul (DESIGN.md v2) | **done 2026-11-28** (15.5-setup, 15.5a–f, v3a–v3f, v3e sim redraw, final polish) |
| 15.5-v3 | Design system v3 (the Brilliant system) | 15.5-v3a sandbox done 2026-11-28; font pick, illustration refine and rollout next |
| 16 | Deep theory for the 52 remaining theory stages | **next** |
| 17 | Code Underground merge | planned |
| 18 | Exam realism | planned |
| 19 | Real-phone polish | planned (+ carried-over items from 14) |
| 20 | Maintenance | planned |

### 14 — Trust, pacing & situations
- [x] 14.0 CLAUDE.md, ROADMAP, reviewer agents, sourced-flow skill.
- [x] 14.1 Answer shuffling. Predict stages, every crisis phase and every flow screen use a balanced, deterministic order. The validator rule allows at most 40 % of correct answers in one slot per unit; current max is 33 %. Warmup reviews ConceptFlow misses one screen at a time.
- [x] 14.2 Situation screens with validator rules; one situation each in u7-l1 (Ventilation Officer), u0-l1 (Manager) and u10-l3 (Safety Officer). Fact-checked: 0 unsupported, 5 partly-supported whys rewritten.
- [x] 14.3 Theory-first mode (Bonus maths) and lesson resume.
- [x] 14.4 Phone-testing kit (Report button, FPS meter, build version, Sound test in production), `navigator.storage.persist()` and a weekly backup nudge.
- [~] 14.5 Deferred sim fixes.
  - Done: two-line readouts, O₂ coupled to CH₄ in the Coward nudge, elimination → floor residual in `u10-risk`, u0 predict working hidden until reveal.
  - **Not done:** the 11-unit label font floor. Tried and reverted: 277 clipped labels, and still 60 at a 9-unit floor. It needs per-sim layout work, so it moves to Phase 19.

### 15 — Sources & coverage map (done 2026-11-26)
Delivered:
- `sources/*.txt` next to every PDF. Only `DGMScircularsfrom20182024_06122024.pdf` was scanned: 135 of its 155 pages had no text layer (the owner's 137 of 156 was a near miss) and were OCRed with Tesseract. Listed in `sources/README.md`, which also warns that OCR numbers need checking against the PDF.
- `sources/nitr/`: the curriculum page and 64 MN-coded syllabus pages. 29 of the 93 MN subject links say "Course Syllabus Not Found" on the NITR site; they are listed in `sources/README.md`. `nitrkl.ac.in` was added to the environment allowlist (owner-authorised in the brief).
- `coverage/MAP.md` + `coverage/map.json` (built by `coverage/build_map.py` from the real lesson/stage ids in `coverage/inventory.json`). Since 2026-11-27 the DGMS side is the official syllabus (324 lines, below); the NITR side is unchanged (198 unique theory lines). Every screen id was checked against the content tree by the script. The ranked gap list is at the top of `MAP.md`.
- Mapping is by topic rules, so "covered" means a lesson's subject matches, not that its depth is enough. Only u0-l1, u7-l1 (stage 0) and u10-l3 (stage 0) are sourced flows.

**DGMS syllabus source: G.S.R. 910(E) (rebuilt 2026-11-27).**
- `sources/Gazette_Notification_of_Exam_Bye_Laws_Under_CMR_2017.pdf` (+ `.txt`, native text layer on all 105 pages, no OCR). The notification is dated **Dhanbad, 14 September 2018** and was published in the **Gazette of India Extraordinary No. 672, Monday 24 September 2018**. Both dates are printed, so the 14-09 vs 24-09 disagreement is notification date vs publication date. §12: the bye-laws commence on publication.
- Annexure I (gazette pp. 41–45) is the First Class Manager's syllabus: (a) Mine Management, Legislation and General Safety; (b) Winning and Working; (c) Mine Ventilation. The map takes each `;`-separated item as one line: 324 lines under 62 topic headings (99 / 137 / 88).
- §11.1: a mining **degree** holder sits only paper (a); a mining **diploma** holder or other candidate sits (a), (b) and (c).
- No conflict with the 2021 amendment: G.S.R. 555(E) substitutes §1.3, 1.6, 1.8, 2.0–2.6, 4.2, 8.0 and 10.0–10.2 only. §11 and Annexure I are unchanged.
- The Legislation item names the Mines Act 1952, Mines Rules 1955, CMR 2017, Mines Rescue Rules 1985, CEA Regulations 2010 and MVTR 1966. Three of those are now historical (CLAUDE.md, OSH Rules 2026). The map keeps the line as printed; lessons teach current law.
- Limits: Legislation is one paragraph (3 lines), so line counts understate the law syllabus (Phase 17 law books cover it). No source gives marks per topic, so lines are unweighted. The old CMR-heading stand-in file was deleted in Phase 15.5 polish (2026-11-28).

**Top gaps (full list in `coverage/MAP.md`).** Rank = syllabus lines, then NITR lines:
1. Mine management: organisation, leadership, conflict, motivation (27 lines, paper a): new lesson in u9.
2. Accidents, investigation, safety audit and training (21 lines; 10 NITR): new lesson in u10.
3. Thick-seam, multi-seam and special methods (16 lines; 6 NITR): new lesson in u6.
4. Inrush and inundation (13 lines): new lesson in u7.
5. Occupational health and hazards: diseases, dust sampling, heights, weather (13 lines, paper a): new lesson in u10.
6. Rippers, surface miners, BWE, in-pit crushing, dispatch (13 lines, paper b): new lesson in u5.
7. Methane drainage / CBM (10 lines; 5 NITR): new lesson in u7.
8. Safety lamps, cap lamps, illumination, gas detectors (8 lines): new lesson in u7.
9. Mining machinery and haulage (7 lines; 13 NITR): new lesson in u8.
10. Production and materials management (7 lines, paper a): new lesson in u9.
- Fell out of the top: officials and duties (was #1 on 85 CMR regs; 1 syllabus line), winding statutory (0 lines) and mine plans (0 lines). The First Class syllabus has no surveying or machinery paper (those are Second Class subjects, §11.2), so these now rank on NITR only.

### 15.5 — Design overhaul (DESIGN.md v2)
`DESIGN.md` (root) is the app-wide design system; this phase brings existing screens up to it. Violations found before the work: `docs/design-audit-15.5.md`. Phase 16 waits until 15.5 is done. The owner checks the deployed app on a phone after each slice.
- [x] 15.5-setup: DESIGN.md wired into PROJECT_CONTEXT §6.5 and the design-reviewer agent; slice plan; "before" audit (2026-11-26).
- [x] 15.5a tokens + /design-system sandbox (production screens untouched): done 2026-11-26. DESIGN.md §2 tokens and §3/§5 styles live under `.ds2` in globals.css; `src/lib/motion.ts` presets; sandbox at `/design-system` (components in `src/components/ds/`), linked from Profile only when `localStorage["strata-qa"]="1"`. `scripts/shots.mjs` takes the fixed before/after screenshot set and pixel-diffs folders; every later slice reuses it.
  - Questions for Bink (15.5a): **answered** in DESIGN.md (`3686974`), applied to the sandbox in 15.5b. (1) Perfect-lesson badge: dark Star `#2A1E00` (8.9:1) on the `energy` badge. (2) Current node: filled lucide `Play`, 26 px white. (3) Hearts pill: `--surface-2` (as in the sandbox).
- [x] 15.5b global switch: palette, buttons, tiles, cards, tab bar, remove studio-bg: done 2026-11-26. §2 tokens on `:root`/`:root.dark` (`.ds2` kept as a sandbox alias); global v2 `.card`, `.btn-3d`, `.tile-3d`, `.t-*`; `.studio-bg`, `surface-sticky` blur and card shadows removed; `.plate` per §2.3; `.flow-body`/`.flow-q` → §3 `body`; §5.8 tab bar; TopBar, `cards/ui.tsx`, sheets (`.sheet-face`) and toaster on tokens; `tone-violet` and the `violet-*` ramp → action. Sandbox: filled Play on the current node, dark star on the perfect badge.
  - DESIGN.md change: `eyebrow` is 14/18 (was 13/16), so no shared class sets text under 14 px except tab labels.
  - Text still under 4.5:1 after the switch (`scripts/contrast-sweep.mjs`, every route, 390×844, light+dark; 180 → 82 instances, none in shared components). Ratios for gradient backgrounds are worst-stop estimates.
    - 15.5d: Campaign stratum labels on the path cards ("COAL SEAM" etc., 10.5 px, 1.3–3.0); unit header eyebrow and depth ("UNIT 7 · FIRECLAY…", "−720 m", 11 px, 1.1–2.0 worst stop) and description (13.5 px, 2.9–4.2 dark); Campaign dark path-card description (12.5 px, 4.45).
    - 15.5e: Warmup SRS interval chips "1d/2d/4d" (11 px, 2.5–4.3, opacity-faded); Codex "0/55"/"19" stat numerals (inline colours, 2.8–4.2); Profile rank badge "T" on a blue→violet gradient (24 px, 2.6).
  - **Remove in 15.5e:** the Profile "Design system sandbox" link, shown to everyone during Phase 15.5 (`QaDesignLink` in `Profile.tsx`).
- [x] 15.5c lesson player: top bar, prose on canvas, footer CTA, feedback sheet, word bank: done 2026-11-26. Stages on the canvas with the §5.12 eyebrow; top bar = X, one notched progress bar (finished sections still open the recap), hearts pill, ⋯ menu (Notes, Sources, Inspector; notes dot), `energy`-tint Inspector strip; footer = §5.7 feedback sheet with "Why?" and tone per state; §5.2 tiles; Equation forge as word bank + dashed tray with `layoutId` fly-in; all lesson-player springs from `src/lib/motion.ts`. What is saved, scoring, hearts, SRS and the Inspector sandbox are unchanged (Inspector acceptance on a played fixture: byte-identical).
  - Looks or works differently, by design: the explanation after Check sits behind "Why?" (it used to show two lines at once); Sources moved from the inline chip to the ⋯ menu; the Notes count became a dot; hearts show as one pill with a number; the Situation role badge is neutral (no role colours); an equation block placed in the tray leaves an empty gap in the bank instead of a faded copy; some button labels lost their dashes ("Debrief complete: continue"); Shift crisis reasons moved from inside the tiles into the sheet ("Correct!" / "Not the right call", Why?); the crisis alarm is a static `danger`-tint strip (no flashing); Statutory swipe TRUE/FALSE are ghost pills (one filled button per screen); finished-lesson stats show XP and accuracy in neutral text.
  - Design review (once): applied 1–6, 9–11 (swipe buttons, crisis reasons in the sheet, alarm strip, left-aligned swipe card, 232 px reserved bottom space, 44 px equation chips at 20 px, Bonus eyebrow names its stage kind, neutral stats, "Choose an action"). Not applied: 7 (recap hit areas are 32 px wide at 6 stages; §5.6 only needs 44 px tall), 8 (verdict wording "That's it" / "Good prediction" kept: content copy, not a §5.7 rule), 12 (`STAGE_META` hex colours still feed the unit page until 15.5d). Later slices: sim objective pill, readouts and slider panel (15.5e).
- [x] 15.5d Campaign, unit pages, path nodes, start popover: done 2026-11-27.
  - Campaign: the continue section sits on the canvas (eyebrow, display title, one `action` button, overall progress bar); the 11 units are §5.3 course cards (icon tile, "Unit n · depth" eyebrow, title, rock layer, progress bar once started) on the §5.4 spine; "Next" badge on the unit holding the recommended lesson (today's logic). No unit gets "New": nothing in today's logic marks one. The path itself now lives only on unit pages; the Campaign no longer repeats every unit's nodes.
  - Unit page: §5.10 header (112 px tile, display title, description, computed "N lessons · N questions"), §5.3 level card ("Level −720 m" / rock layer), path, shift-briefing list on tokens (§5.12 neutral stage icons, Next badge).
  - Path: §5.5/§5.5b pedestals (done, current with pulse ring, open, locked, boss, locked boss, perfect star, Master pill). Positions unchanged (same S-curve, ROW 112, % of width). Labels sit 20 px beside the node on the roomier side (`heading` 600). Trail: `--line-strong` dashes, `success` after finished nodes. Stratum colours/textures removed (§8).
  - Tapping: every node opens the Radix start popover (Start / Review / Fight boss; Master nodes say "Inspector sandbox, progress not saved"; locked: "Finish the previous lesson first", boss: "Finish every lesson in this unit first", no button). Start goes to the same `/lesson/<id>` as the old tap, with the same single history entry. Escape, tap-outside and the phone Back button close it. The START callout is gone. Unlock and resume logic untouched.
  - Question counts: `src/lib/questions.ts` (`unitCounts`), checked for determinism in `npm run validate`.
  - **Unit icons, pending Bink's review** (`src/content/unitIcons.ts`, one line each): u0 Orientation → `Signpost`; u1 Geology → `Gem`; u2 Development → `Shovel`; u3 Rock mechanics → `Mountain`; u4 Drilling & blasting → `Bomb`; u5 Opencast & HEMM → `Truck`; u6 UG methods → `Pickaxe`; u7 Ventilation → `Wind`; u8 Survey, processing & electricals → `Compass` (survey only; the unit has three subjects); u9 Economics & planning → `TrendingUp`; u10 Legislation & rescue → `Scale`.
- [x] 15.5e sim stages, remaining pages, whole-app sweep: done 2026-11-27. Phase 15.5 is closed.
  - Sim stage (§5.9): the objective is one line above the plate (lucide `Target` + `label`, green when met; the plate keeps its 2 px met ring). Readouts are plain rows (label left, mono value right, 1 px dividers, value coloured only by its ok/warn/crit tone); 2 show, the rest sit under a ghost "All readouts (n)" (n = all outputs). The duplicate status chips under the plate are gone. On phones only the plate stays pinned (as before); the objective line, readout rows and controls scroll under it. Pinning the 2 rows as well made the pinned block 343–487 px tall and left 200–345 px for the controls, and the touch suite caught a slider landing under it. **Behaviour change:** the status chips that used to ride along under the pinned plate are gone (§5.9 duplicates), so values scroll with the controls; the plate's green met ring and the footer still show success. A word-valued readout reserves the height of its longest value, so a class name changing mid-drag never makes the page jump (§1.5). Controls sit on the canvas (no grey panel); "More controls" is a ghost pill. Plate chips ("Drag the grips", "Live") are sentence case, 14 px, on the fixed-light plate colours. Sim render changes are colour only: the drag tooltip, the focus dim and `HudBadge` lost their navy (`#0E1424`/`#0B0F19` → `#141414`); no geometry or hotspot moved.
  - **`primary` lists (content data, display order only; `npm run validate` checks every key is an output and that there are exactly 2).** 31 sims: u2-access [best, shaft], u2-sinking [perMonth, cycle], u2-freeze [e, pr], u3-kirsch [p, roof], u3-failure [diff, mc], u3-pillar [fos, sp] (u3-l5 needs FOS; the u0-l1 try-it needs σp), u3-slope [fos, daylight], u4-drill [th, pr], u4-kuzram [K, over], u5-dragline [reh, Rreq], u5-match [mf, prod], u5-haul [v, gr], u5-dump [Ht, fos], u6-goaf [state, Lm], u6-longwall [util, req], u6-lwcycle [prod, shears], u7-network [Q1, Q2], u7-fan [Q, stall], u7-psychro [status, rh], u7-sponcom [gr, jtr], u7-pump [margin, npsha], u8-bowditch [prec, angMis], u8-weisbach [err, beta], u8-earth [If, tripped], u8-koepe [margin, ratio], u9-cutoff [gbe, profit], u9-pit [maxDepth, value], u9-radar [errPct, lead], u10-risk [res, br] (u10-l3 stage needs residual; its try-it needs the band), u10-fta [gas, top], u10-scba [workTime, dur]. The other 30 already led with their objective's outputs.
  - Instrument panels follow the theme (§5.13): sim readouts, the Tools output card (eyebrow, formula, readout rows) and the Exam hero and timer strip (card, no gradient; Submit is a ghost pill so Next stays the one filled button).
  - Warmup, Exam, Tools, Codex, Profile, Sim Lab (and Sync card, Sound test): §3 type (nothing under 14 px but tab labels), tokens instead of hex, no gradients or shadows, §5.3 cards, §5.1 buttons (Start = `action`), tile-3d selectable chips with `aria-pressed`. Codex section switch and unit filter are tile chips (the sliding segmented control is gone). Sim Lab's lesson view sits on the canvas; the browser's selected sim is `action` tint (was violet). Text inputs use `.field-input` (2 px `--line-strong`, radius 12, `action` border on focus).
  - Sliders: flat `--surface-2` track, `action` fill, 28 px `--surface` thumb with a 2 px `--line-strong` border and a 3 px ledge, value pill on `action` at 14 px with no shadow. The 30 px native-thumb geometry, the 48 px grab zone and every handler are unchanged (touch suite green). Parameter colours (`PARAM_COLORS`, incl. violet) are gone from controls.
  - 15.5b contrast leftovers fixed: Warmup interval chips (14 px, `--text-2` on `--surface-2`, no opacity fade), Codex stat numbers (neutral `--text`), Profile rank badge (neutral §5.11 tile, no gradient).
  - Springs: the last inline one (`AnimatedNumber`) uses `stageSlide`; every page transition uses `src/lib/motion.ts`.
  - The Profile "Design system sandbox" link is removed; `/design-system` stays (noindex).
  - Leftover search: no navy hex, `shadow-card`, backdrop blur, gradients, emoji icons or violet left in app UI. Kept on purpose: the sim art palette in `src/components/sim/svg.tsx` / `defs.tsx` and `src/content/sims/*` still uses Tailwind slate hexes (`#0F172A`, `#64748B`, …) because it is drawing on the fixed-light plate (§2.3); recolouring 61 diagrams belongs with a future plate phase. The Inspector-only FPS meter stays a dark HUD (`#34D399`/`#FBBF24`/`#F87171` on black). `tone-violet` and the `violet-*` aliases still exist in CSS as mappings to `action` (no screen uses violet colour). `.plate`'s grid lines are a CSS `linear-gradient` pattern (the plate exception).
  - New checks: `scripts/sweep.mjs` (every route, every sim stage and try-it screen before and after a slider move + "All readouts", 23 interaction states incl. exam results, boss rounds, seeded Warmup and the reset dialog, at 390×844 and 1440×900, light and dark, reduced motion; end-of-lesson confetti off under reduced motion and on without it; node pulse stopped). `scripts/list-sim-stages.ts` feeds it. The contrast scan moved to `scripts/lib/contrast-scan.mjs`, the states to `scripts/lib/sweep-states.mjs`.
  - Design review (once, whole app, 390×844 light+dark). Applied:
    - (1) Readout rows align on the baseline, and a number keeps its unit on the same line.
    - (2) Word values (classes, verdicts) use the UI font, not mono (§3). Values longer than ~18 characters sit under their label. Every value reserves the space of its longest state, so rows never rewrap mid-drag.
    - (3) Plate chips no longer cover the diagram: "Live" is gone, and the one-time grip hint sits under the plate.
    - (4) The pinned plate now sits under the real header height, including the Inspector strip.
    - (6) Warmup counters are neutral; "due" turns red only when something is due. No centred paragraphs over 2 lines.
    - (7) Exam: Start moved up into the hero card, and the explanatory bullets moved onto the canvas.
    - (8) No divider under the last readout row.
  - Not applied:
    - (5) The footer covering "All readouts": the lesson's bottom spacer already lets it scroll clear, and `sweep.mjs` finds the CTA on screen everywhere.
    - (9) "Two filled buttons" on Profile: Import is already a ghost pill.
    - (10–12) Observations, no rule broken.
    - Taste notes (one combined disclosure, a smaller Sim Lab title, Warmup copy length).
  - The touch suite caught two regressions in this round, both fixed: a hint that appeared after mount re-parented the plate and dropped the grips' touch claim; and number widths rewrapped the labels mid-drag.
  - Proposed for DESIGN.md (not applied, needs Bink): §5.14 "Text inputs" to record the `.field-input` style the Tools, Exam and search fields now use (§2.1 already names `--line-strong` for inputs, so no new tokens).

### 15.5 polish (final): done 2026-11-28
- [x] Sticky-stage rule (DESIGN §5.6): a sim stage pins only if the stage plus its open controls fit in the viewport (390×844 minus the sticky top chrome and the tab bar or lesson action bar). `SimView` measures this at runtime (`data-sticky`). u10-roles in its lesson stage does not fit (stage 422 px), so it scrolls normally; in Sim Lab every sim fits (2 open controls) and pins.
- [x] The 8 `unsure` sims: 7 → `done-v2`, `u8-bowditch` stays `unsure` (legend overlap fixed; 60 % width needs lesson pins A and C to move, an owner decision). Per-sim notes in `docs/sim-redraw.md`.
- [x] 62 lint warnings → 0 (unused imports, plus three dead consts: `LAWS`, `panelH`, `state`).
- [x] `coverage/_cmr_regs.json` deleted; Phase 16 order fixed to all three papers.
- **Owner decision open:** move u8-bowditch pins A (57,218) and C (244,153) so the traverse can be drawn at ≥ 60 % width?

### 16 — Deep theory (52 remaining theory stages): in progress (4/75 queue items done)
- **Order (rebuilt 2026-11-27 on the G.S.R. 910(E) syllabus; syllabus lines with a covered lesson first, NITR lines as tie-break):** U7 → U6 → U5 → U10 → U4 → U3 → U2 → U1 → U9 → U8. Lines per unit (syllabus / NITR): U7 85/16, U6 30/17, U5 28/27, U10 21/11, U4 17/17, U3 15/38, U2 13/12, U1 7/11, U9 6/16, U8 1/10. Per-paper split in `coverage/MAP.md`.
- Old order (CMR-regulation proxy, 2026-11-26): U7 → U4 → U8 → U2 → U6 → U10 → U5 → U3 → U1 → U9.
- **Decided (Bink, 2026-11-28): all three papers.** Phase 16 follows the order above (U7 → U6 → U5 → U10 → U4 → U3 → U2 → U1 → U9 → U8), which counts papers (a), (b) and (c): the diploma route and the whole syllabus. For reference only, paper (a) alone (the degree route) would give U10 → U7 → U9 → U5 → U8 → U6 → U4 → U3 → U2 → U1.
- Convert 4–5 lessons per run through `.claude/skills/sourced-flow/SKILL.md`.
- Gap lessons from the ranked list are appended at the end of their units (each unit keeps its separate boss; stage indexes untouched). "Screens in an existing lesson" gaps become new stages appended at the end of that lesson's stage list.

#### Phase 16 queue
Built 2026-11-28 (run 1). Unit order (all three papers, owner default): U7 → U6 → U5 → U4 → U3 → U2 → U1 → U9 → U8. **U10 is excluded** (Phase 17 makes it an overview; its gap rows g-accidents-safety, g-occupational-health and g-statute-admin wait for Phase 17). Inside each unit: theory stages without a `flow:` in lesson order, then that unit's gaps from `coverage/MAP.md` in rank order. "screens in <lesson>" = a new stage appended at the end of that lesson; "new lesson" = appended at the end of the unit. Each run takes the next 4–5 unchecked items.

**U7**
- [x] u7-l2 Airflow: Atkinson's Law & Networks
- [x] u7-l3 Fans, Stall & NVP
- [x] u7-l4 Psychrometry & Heat Stress
- [x] u7-l5 Spontaneous Combustion & Fire Gas Ratios
- [x] u7-l6 Coal dust (theory stage)
- [x] u7-l7 Mine pumping (theory stage)
- [ ] g-inrush-water (#4, new lesson in u7). **Notes for the next run:** the lesson can be written now without numbers, but it is mostly CMR distances and heights, so an owner call on statute gate G11–G14 makes it far stronger. Phase 16 creates no sims, and no existing sim fits, so the lesson goes without one. `TheoryStage.sim` is a required field today, so that run must make it optional (type + theory renderer) first. Would benefit from a sim: flood-level section with danger level, and advance/flank boreholes ahead of a face.
- [ ] g-methane-drainage-cbm (#7, new lesson in u7)
- [ ] g-lamps-lighting (#8, new lesson in u7)

**U6**
- [ ] u6-l1 Bord & Pillar Depillaring & Goaf Behaviour
- [ ] u6-l2 Longwall: Abutments & Powered Supports
- [ ] u6-l3 Metalliferous Stoping & Dilution
- [ ] u6-l4 Block Caving & Draw Control
- [ ] g-thick-multi-seam (#3, new lesson in u6)
- [ ] g-mine-working-statutory (#14, screens in u6-l1)
- [ ] g-special-mining (#18, new lesson in u6)
- [ ] g-coal-seam-development (#21, screens in u6-l1)
- [ ] g-stowing-filling (#23, new lesson in u6)

**U5**
- [ ] u5-l1 Pit Geometry & Stripping Ratio
- [ ] u5-l2 Dragline Cut-and-Cast & Excavator Envelopes
- [ ] u5-l3 Truck–Shovel Match Factor
- [ ] u5-l4 Haul Road Physics & Design
- [ ] u5-l5 Waste Dump Stability & Reclamation
- [ ] g-continuous-opencast (#6, new lesson in u5)
- [ ] g-environment (#11, new lesson in u5)
- [ ] g-tailings-closure (#17, new lesson in u5)

**U4**
- [ ] u4-l1 Rock Drilling Mechanics
- [ ] u4-l2 Explosive Thermochemistry & Detonation Physics
- [ ] u4-l3 Fragmentation: Kuz-Ram
- [ ] u4-l4 Delay Timing, NONEL Sequencing & Misfires
- [ ] u4-l5 Ground Vibration, Airblast & Flyrock

**U3**
- [ ] u3-l1 In-situ Stress & the Kirsch Solution
- [ ] u3-l2 Failure Criteria
- [ ] u3-l3 Rock Mass Classification
- [ ] u3-l4 Roof Bolting
- [ ] u3-l5 Pillar Design
- [ ] u3-l6 Opencast Slope Stability
- [ ] u3-l7 Subsidence, Rockbursts & Coal Bumps
- [ ] g-ground-instrumentation (#12, new lesson in u3)
- [ ] g-mine-geomech-design (#19, screens in u3-l4)
- [ ] g-numerical-geomech (#22, new lesson in u3)

**U2**
- [ ] u2-l1 Access Selection & Shaft Pillars
- [ ] u2-l2 Shaft Sinking Cycle & the Galloway Stage
- [ ] u2-l3 Special Sinking: Freezing & Cementation
- [ ] u2-l4 Drift Drill-and-Blast: the Burn Cut
- [ ] u2-l5 Mechanical Excavation

**U1**
- [ ] u1-l1 Coal Genesis, Rank & Macerals
- [ ] u1-l2 Ore Genesis & Supergene Enrichment
- [ ] u1-l3 True vs Apparent Dip
- [ ] u1-l4 Faults
- [ ] u1-l5 Diamond Core Drilling & RQD
- [ ] u1-l6 UNFC Classification & Reserve Estimation
- [ ] g-coalfields-maps (#16, screens in u1-l1)
- [ ] g-coal-quality (#27, screens in u1-l1)

**U9**
- [ ] u9-l1 Discounted Cash Flow & Indian Mineral Levies
- [ ] u9-l2 Grade–Tonnage, Cut-off & Sampling Theory
- [ ] u9-l3 Ultimate Pit Limits: Lerchs–Grossmann
- [ ] u9-l4 Digital Mining
- [ ] g-mgmt-org (#1, new lesson in u9)
- [ ] g-production-mgmt (#10, new lesson in u9)
- [ ] g-mine-finance (#13, screens in u9-l1)
- [ ] g-mine-planning (#15, new lesson in u9)
- [ ] g-sustainability (#20, new lesson in u9)
- [ ] g-data-analytics (#26, new lesson in u9)
- [ ] g-geostatistics (#29, new lesson in u9)

**U8**
- [ ] u8-l1 Traverse Closure & Bowditch Adjustment
- [ ] u8-l2 Shaft Plumbing, Weisbach & Gyro-theodolites
- [ ] u8-l3 Comminution
- [ ] u8-l4 Settling, Flotation & Coal Washability
- [ ] u8-l5 Mine Electricals: Earthing, FLP & IS
- [ ] u8-l6 Koepe Winding & Haulage Safety Devices
- [ ] g-machinery (#9, new lesson in u8)
- [ ] g-survey-instruments (#25, new lesson in u8)
- [ ] g-mine-plans (#28, new lesson in u8)
- [ ] g-winding-statutory (#30, screens in u8-l6)

Total: 75 items.

### 17 — Code Underground merge
Input: the owner's app, `sources/code-underground/code-underground.html` (uploaded 2026-11-26; single-file app; progress key `osh-tour-v2`). Not processed yet.
- **A. Data.** The 4 books become lazy-loaded JSON:
  - situation → situation screen;
  - cards → explain screens, split at sentence boundaries without rewording (law cap 60 words);
  - qs → checks.

  Law flows are exempt from the misconception rule.
- **B. UX.**
  - A Law track on the map, with animated, interactive stops.
  - A Codex Law Library: exact Gazette text, search, tap-to-define glossary.
  - Reg 111 / Reg 30 calculators merged into Tools.
  - The numbers drill feeds SRS.
  - A Legislation paper mode in the exam simulator.
  - ~~An importer for `osh-tour-v2` progress.~~ **Dropped (owner decision, 2026-11-29):** Code Underground only ever ran as a Claude artifact and a local HTML file, never on a website, so its `localStorage` (`cu-v3`, `cu-practice`, `osh-tour-v2`) sits on another origin and cannot be read. The law books start from the first stop.
- **C. Statutes.**
  - Reconcile `statutes.ts`.
  - Re-point the 10 Mines Act citations to the OSH Code 2020 (in force since 21-11-2025) and the OSH (Central) Rules 2026, via the statute gate.
  - Unit 10 becomes an overview.

#### Phase 17 owner answers (2026-11-29, plan §10)
- Q1: plan approved, including the 17B1a/17B1b split.
- Q2: law flows are exempt from "flows may only state numbers in `statutes.ts`"; the scripted numbers check (`docs/law-check/`) is their gate.
- Q3: law text and the correct option stay verbatim; **wrong options only** are rewritten so the correct option is not the longest in > 40 % of a book's items (match length and tone; the fact-checker confirms each is still wrong; every rewrite listed in `docs/law-check/`). Shuffle as planned.
- Q4: law situations show their role as written (free-text role, law flows only).
- Q5: law situations may run to 60 words.
- Q6: finishing a law stop adds XP and keeps the streak (existing `addXp`; values only, no shape change in `strata-progress-v1`).
- Q7: **no hearts** in law flows.
- Q8: a separate "Law progress" backup file (schema 2 untouched).
- Q9: the owner will add G.S.R. 640(E) to `sources/`; the assistant-manager calculator and its 2 cards stay out until then.
- Q10: until 17D, the numbers drill uses only the law cards' number strips.
- Q11 (a): `openstax.org` and `nptel.ac.in` allowed; OpenStax *Principles of Management* (CC BY) counts as Tier 2 open academic; the owner's library pages may follow.
- Q12: `docs/law-check/<book>.md` replaces per-stop research files for law flows.
- Q13: see "Statute gate: pending", Phase 17.0 paragraph.
- Q14: keep the mine lens as a Law Library filter.

#### Phase 17 checklist
Plan: `docs/PHASE17_PLAN.md` (17.0, 2026-11-29). One run = the next unchecked row. Intended model in brackets.
- [x] **17.0 Audit + plan** (Opus): plan written; approved by the owner 2026-11-29 with answers to Q1–Q14 (below).
- [x] **17A Data** (Opus, 2026-11-29): `scripts/extract-law.mjs` → `src/content/law/` (4 books + 3 Gazette text files + `index.ts`), `src/lib/law.ts`, law checks in `npm run validate`, `docs/law-check/`, 193 owner-approved distractor rewrites (192 items), fact-checker sample 0 % WRONG.
- [x] **17B1a Law store + law player** (Opus, 2026-11-29): `strata-law-v1`, `lawFlow()`, LessonPlayer law mode, `/law/<book>/<stop>/` (226 stops) + a plain `/law/<book>/` list, cite chip + "Read the law" Gazette sheet, Warmup reads law SRS, law backup file. Carried to 17B1b: the Home "Law" row (plan §4) and entry points from the map.
- [ ] **17B1b Law map** (Opus): Law tab, Law Path, book boards, animated stops.
- [ ] **17B2 Law Library** (Sonnet): Codex: exact Gazette text, search, tap-to-define glossary.
- [ ] **17B3 Practice** (Sonnet): numbers drill → SRS, calculators into Tools, Legislation paper in the exam.
- [ ] **17C Statutes + U10** (Opus): reconcile statutes.ts, re-point Mines Act citations, U10 becomes an overview.
- [ ] **17D Management book** (Sonnet): re-source through the sourced-flow pipeline (rows 17D.1–17D.7 added when it starts; 14 stops blocked on a source, plan §8).

### 18 — Exam realism
Restructure the exam simulator to the DGMS First Class paper layout from `sources/`, with per-syllabus analytics.

**What the documents state (and nothing more):**
- `FinalNotificationCBT_02022025.pdf` (notified 02-02-2025): DGMS holds Computer Based Examinations for Manager's, Overman's, Foreman's, Surveyor's, Sirdar's, Mate's, Blaster's and Gas Testing certificates, 03–07 June 2025, with an online-only application (last date 02-04-2025). First Class Manager's fees: ₹100 (MMR), ₹1200 (CMR). Certificates: First/Second Class Manager's, Unrestricted or Restricted, under the CMR 2017 or the MMR 1961. **It names no papers, subjects, marks or durations.**
- `AMENDMENTS…CMR, 2017.pdf`, G.S.R. 555(E) (11-08-2021), amending the Manager's bye-laws G.S.R. 910(E):
  - each subject is one Computer Based Test of **three hours**;
  - every subject carries a maximum of **150 marks**;
  - the pass mark is **at least 50 % in each subject (75 of 150)**;
  - question banks are objective multiple-choice questions;
  - the amended clause 4.2 is omitted, and the original does not say what it held.
- `Gazette_Notification_of_Exam_Bye_Laws_Under_CMR_2017.pdf`, G.S.R. 910(E) (14-09-2018, published 24-09-2018), the Manager's bye-laws themselves:
  - **Papers (§11.1, First Class Manager's Certificate):** (a) Mine Management, Legislation and General Safety; (b) Winning and Working; (c) Mine Ventilation. Degree in mining: (a) only. Diploma in mining, or other qualifications: all three. Syllabus per paper: Annexure I.
  - Restricted to opencast workings (§11.3): (a) and (b), syllabus Annexure III.
  - **Marks as first notified (§2.1, 2.4–2.6):** per subject a 2-hour CBT (80 marks) plus an oral test (20 marks), 100 in all; pass = 40/80 CBT, 6/20 oral and 50/100 overall. **Superseded** by G.S.R. 555(E) above (3 hours, 150 marks, 75 to pass, no oral). The exam simulator uses the 2021 figures.
  - Other unchanged clauses: no candidate may leave the CBT hall within one hour of the start (§9.6); at most seven attempts for a certificate from the notification of CMR 2017 (§3.2; 555(E) does not amend §3). The fee of ₹1200 (§11.5) matches the 2025 CBT notice.
- **Still not in any source here:** question counts per paper, marks per topic, negative marking. A search snippet mentioned subject codes such as FCR-W and FCU-L from a DGMS 2021 notice, but that page was never fetched, so it is only a lead and must not be built on.

### 19 — Real-phone polish
- Fixes from the owner's Report exports.
- Sim label font floor (11 viewBox units) via per-sim layout work, carried over from 14.5; audit:svg must stay at 0.
- From the Phase 14 design review:
  - word caps on whole situation screens (scene ≤ 25 words, screen ≤ 65) and `why` ≤ 25 words, with trims;
  - a compact wrong-answer strip so the learner taps another option directly, with no Try again tap;
  - a switch-track visual for Profile toggles;
  - 44 px Stage Jumper/Refill pills;
  - a validator rule for role variety once a unit has ≥ 2 situations.
- Performance budget: precache ≤ 10 MB.
- Sound decision: keep the synth or move to a CC0 pack.
- Final reviewer sweep.

### 20 — Maintenance
- A reference link checker.
- Re-verify all CMR content when the OSH (Coal Mines) Regulations 2026 are notified.
- Optional: Logic Lab as a "Mine Automation" unit.

- [x] 15.5f depth, stratum colours, Restore placement, dark-plate pilot (sandbox): done 2026-11-27.
  - DESIGN.md → v2.1: dark `--surface #1E1E1E` / `--surface-2 #282828` / `--line #333333`, new `--ledge` (`#D4D4D4` / `#3A3A3A`), dark card top highlight, cards and nodes press like buttons (3 px, ledge 5 → 2, `tactilePress`); §2.4 stratum colours; §2.3b sim plate in both themes (`--plate-*`, `--mat-*`, SVG text ≥ 12 px rendered); long titles use `title`; thin space before units; Never List: no text links in chrome. v2.1 values live only in the sandbox (`.ds21-light` / `.ds21-dark`); production still runs v2.
  - Stratum colours (icon on tint, light / dark): u0 `#3C87AC` 3.49/3.53 · u1 `#977C44` 3.47/3.54 · u2 `#8A812E` 3.49/3.52 · u3 `#8678A8` 3.49/3.51 · u4 `#748544` 3.53/3.49 · u5 `#BC6A2C` 3.48/3.53 · u6 `#9174A2` 3.51/3.51 · u7 `#368C80` 3.49/3.54 · u8 `#5F8A4A` 3.51/3.51 · u9 `#BD5E91` 3.52/3.51 · u10 `#AC65AA` 3.52/3.50. **Pending Bink's review on his phone.**
  - Sandbox `/design-system`: §12 stratum tiles (11 × light/dark, contrast measured live), §13 card depth (pressable card, pressing nodes, unit header band; secondary text on the band 5.58–5.84:1).
  - Production: "Restore from backup" text link removed from the Path hero. The rank button (T) in the top bar opens a menu: Profile and settings, then "Backup & restore" (Export progress, Restore from backup = merge, Repair app). Restore uses the same `importProgress` as Profile › Move progress (shared `src/lib/restore.ts`); same storage keys, schema 2 unchanged. The desktop-only export/import icon in the top bar is folded into the menu.
  - Sim colours: the 61 sims use 72 distinct hard-coded colours in `src/content/sims/*` (115 counting the shared `C` palette in `svg.tsx` and the patterns in `defs.tsx`, plus `"white"` 70×). Three groups did not map to the first §2.3b rules (near-black coal, text on materials, semantic markers); Bink chose three extra rules (now in DESIGN §2.3b): dark-material lightness floor + outline, `--mat-ink`, markers on the accent faces.
  - Dark-plate pilot (`src/components/ds/PlatePilot.tsx`, sandbox §14): Coalification (`u1-coalrank`), Virgin vertical stress (`u0-overburden`), Ore genesis (`u1-supergene`) in light and dark. Production sim files untouched; the sandbox re-colours its own copy. Measured live at 390 px: lowest text contrast light / dark: coal 5.98 / 6.30, overburden 6.18 / 6.91, supergene 4.57 / **4.49** (one label on a mid-tone material just under 4.5). Smallest SVG text 5.6–6.4 px rendered (rule ≥ 12 px): every converted sim needs a label re-layout, a geometry change for its own roadmap step. Seen in the shots: faded (inactive) anthracite ranks are still very dark on the dark plate; the `Dim` label box stays light ("paper" in `svg.tsx` not mapped in the pilot).

### 15.5-v3 — Design system v3 (DESIGN.md v3, the Brilliant system)
- [x] 15.5-v3a sandbox only: done 2026-11-28.
  - **Docs.** `DESIGN_v3.md` merged into `DESIGN.md` (v3 won every conflict; v2 sections it doesn't mention kept), then deleted. Changelog at the top; 15.5f/v2.1 values listed as superseded in Appendix A.
  - **Contrast fixes** Bink approved (DESIGN §2.2b):
    - new per-family `ink` tone for unit-hue text and rings;
    - blue and purple button faces `#4568F5` / `#8E49FF`;
    - `#141414` text on the success and danger faces;
    - light progress fill `#15803D`;
    - light `--text-3` `#6F6F6F`.
  - **Other spec changes**, recorded in DESIGN:
    - eyebrow stays 14 / 18 (the draft's 13 broke its own 14 px floor);
    - sim stage padding 12 (not 24), so 14 px labels fit at 390 px;
    - per-sim viewBox for redrawn sims;
    - number–unit space U+202F.
  - **Packages** (approved in the request): `@fontsource-variable/figtree`, `@fontsource-variable/onest`, `katex`.
    - KaTeX uses a woff2-only copy of its CSS (`src/components/ds/v3/katex-woff2.css`; regenerate with `node scripts/katex-css.mjs` after a katex update).
    - Service-worker precache: 239 → 270 files, 7.2 → 8.0 MB. All fonts are precached even though only the sandbox uses them. `public/sw.js` and `build-sw.mjs` are untouched.
  - **Sandbox** (`/design-system`, `.ds3` scope; code in `src/components/ds/v3/`). Theme and font switches change the page only and are not saved.
    - font bake-off (the same U4 Home in Figtree, Onest and Plus Jakarta Sans);
    - neutrals and the 5 families with measured contrast;
    - buttons with ledges, cards, stat pills, course tabs;
    - Home mock (U4) with a swipeable unit carousel;
    - Path mock (U7);
    - KaTeX formulas.
    - The v2 sections are folded under "v2 components (production today)". The v2.1 previews (`V21.tsx`, `PlatePilot.tsx`) were removed; the dead `.ds21` CSS is still in `globals.css` for the rollout slice to delete.
  - **Illustrations** (drafts for Figma): `src/assets/illustrations/` U4 cartridge + detonator, U7 axial fan. Each is a `.tsx` component plus an `.svg` exported by `scripts/export-illustrations.tsx`.
  - **Pilot sims** (`src/components/ds/v3/pilots.tsx`): Coalification, Virgin vertical stress, Dip and strike.
    - They spread the production SimDefs, so params, maths, readouts and the lesson objective are the production ones. Drawing and grip positions are new.
    - Teaching check: dragging each grip meets its lesson objective (D 2 → 4.8 km, H 300 → 800 m, β 80 → 25°), and readouts update.
    - Production sim files are unchanged (audit:svg 843 renders 0/0/0/0). audit:svg does not cover the pilot copies; they were checked by the sandbox text-size scan (0 text under 14 px except the 13 px tabs) and by screenshots.
  - **Open for Bink:**
    1. Pick the font after the phone check (recommendation: Figtree, the roundest and closest to Brilliant at 800).
    2. Refine the two illustrations in Figma.
    3. Judge the pilot sims in dark. Their fills keep light values (light greys and orange on `#1E1E1E`).
- **Known bug (pre-existing, found during the 15.5-v3a merge check):** intermittent React #418 hydration mismatch on a fresh profile with `masterUnlock` on, seen on `/lesson/u7-l2/` and `/`. Not yet traced.
- [x] 15.5-v3b chrome rollout: done 2026-11-28.
  - Figtree app-wide; v3 neutrals, state colours (§2.2b), 6 px card ledges, 28/18 radii, 5 px button ledge, stat pills, course-tab style, 64×40 tab-bar pill, selection in unit ink.
  - `--action*` now follow the unit family; `data-family` set on `<html>` from the route (inline boot script plus `FamilyScope`), on unit pages (with dark page glow) and on each Campaign course card. `src/lib/family.ts` mirrors DESIGN §2.2.
  - No monospace in chrome (`.readout` is tabular Figtree). JetBrains Mono stays loaded only because sim SVG text still names it.
  - Number typography (`src/lib/typo.ts`): U+202F before units and U+2212 minus at display sites (readouts, Tools, workbench, recap, XP).
  - `Formula` component (KaTeX, strict, plain-text fallback). `scripts/formula-report.ts` lists what falls back: 11 of 109 strings, all containing the √ sign (`.audit/v3b/formulas-not-tex.md`). Multi-letter names (tan, NPSHa) render as italic letters because the content is plain text, not TeX.
  - "Backup & restore" rows were already in the avatar menu.
  - KaTeX CSS moved to `src/components/ui/katex-woff2.css`.
  - Dead `.ds21` CSS removed. Not done: course tabs are styled but unused until v3c; the dark glow is on unit pages only; Onest/Jakarta packages kept for the sandbox.
- [x] 15.5-v3d (2026-11-28): the 11 unit illustrations drawn to §5.5 as `src/assets/illustrations/u0.svg … u10.svg` (SVG files are the source of truth; Figma round trip in DESIGN §5.5), gallery in `/design-system` at 200 and 56 px on light and dark, `npm run audit:illus`. Production screens, sims, content and storage unchanged. Least sure at 56 px: U5 dragline bucket, U3 roof bolts, U6 shearer drum (simpler subjects proposed in the run report: U5 dragline boom + bucket silhouette or a dumper; U3 one big bolt + plate; U6 drum alone).
- [x] 15.5-v3c (2026-11-28): Home rebuilt to §5.2 (unit title, LEVEL n, swipeable illustration carousel, level card with the next 2 lessons, Start) and the unit page to §5.3 Path (unit tabs, header, lessons grouped into derived levels on the spine). Levels from `src/lib/levels.ts` (no store). Split: U0 1 · U1 6 · U2 5 · U3 4+3 · U4 5 · U5 5 · U6 4 · U7 4+3 · U8 6 · U9 4 · U10 5 (boss closes the last level). Old Campaign list and the S-curve node path (`Campaign.tsx`, `ExpeditionPath.tsx`) removed; `scripts/sweep.mjs` still looks for path nodes on `/unit/u0/` and needs updating before its next run.
- [x] 15.5-v3c.1 (2026-11-28): Home/Path layout shift removed and chrome made neutral (DESIGN §5.2 rules, §5.1b). `shortTitle` on every unit (Home hero and Path hero; full title is the Path subtitle). Fixed geometry (2-line title box, 2-row level card, 140–200 px art from the viewport height). Native scroll-snap carousel; title/LEVEL/card crossfade 160 ms on settle, glow layers 240 ms; ±1 neighbours mounted ahead. Top bar = streak, XP, sound, avatar; key, flag and theme moved into the avatar menu. Status dots #D0D0D0 / #4A4A4A. Titles drawn with U+2011.
- [x] 15.5-v3f (2026-11-28): unit gameboard, DESIGN §5.8 (old §5.8–5.14 renumbered §5.9–5.15). Route `/unit/<id>/board/`; opens from the Path title or illustration, from tapping the already-selected unit tab, and from the Home title / LEVEL n. Own top bar (back, streak, 48 px art, XP), sticky level header cards (pure CSS sticky), −96/−32/+96/+32 zigzag of `Pedestal` SVGs (locked/open/current/done), warmup node after each level (opens `/warmup`), boss as a trophy token last, node sheet (Radix Dialog + `feedbackSheet`), 56 px scroll-to-current button, dark fixed bottom glow. Reads progress only, same state rules as Path; no store, content, sim or SW change. Deviations from the brief, all in §5.8: LEVEL eyebrow uses `ink` (face fails contrast as text); done check uses the family text-on (white < 3:1 on yellow/orange/teal); floating art 56 px with its centre 56 px above the top face (64 px collided with neighbour labels); level title is "Lessons n.a–n.b" (levels have no title field); the open (free-roam) state was added.
- [x] 15.5-v3e: all 61 sims redrawn to DESIGN §5.6 / §5.6d (v3.2); done 2026-11-28. **53 done-v2, 8 unsure, 0 todo.** Tracker: `docs/sim-redraw.md` (unsure reasons listed there). Inset rule changed (DESIGN §5.6d(a)): the 24 px inset is for TEXT only; handles and pins may reach the stage edge. All 12 earlier audit:svg pin findings fixed (audit:svg 843 renders, 0/0/0/0). Golden: u10-fta now has a real objective-met state (p4 = 0.005, p5 = p6 = 0: P(explosion) = 0.00115); only that placeholder state changed, min and default are untouched.
  - **Batch 1:** the 3 v3a pilots promoted (u0-overburden, u1-coalrank, u1-dip) + U7 ×7 (coward, network, fan, psychro, sponcom, dust, pump) + U6 ×6 (goaf, longwall, stope, cave, lwcycle, thick) + u5-pit, u5-dragline.
  - **Golden values** for all 61 sims recorded before any edit (`tests/sims.golden.json`: params/limits, handle keys and axes, every readout's raw value, text and tone at min, default and objective-met). `npm run test:golden` 61/61 after the redraw: every value identical. Known: u10-fta has no recorded state that meets its objective (the search found none); fix the search or record a state by hand before redrawing it.
  - **Runtime:** `SimDef.v3 { viewH, formula? }` → `SimStage` (§5.6 card, 28 px grips with 44 px hit and value pill, `data-family` from the sim's unit, corner controls under the stage, KaTeX formula line). Frame `0 0 400 viewH` keeps the legacy origin so lesson hotspots stay valid. Codex thumbnails hide labels (`data-thumb`). Sim stage titles fall back to `title` size past 2 lines. Rules in DESIGN §5.6c.
  - **New scripts:** `audit:sim`, `golden:record`, `test:golden`, `scripts/shots-sims.mjs` (screenshots + live checks), `scripts/preview-sim.tsx` (dev preview). `audit:svg` reads each sim's viewBox and Figtree.
  - **Changes worth knowing:** u0-overburden's rule-of-thumb note moved from the drawing to the sim caption, and its working line to the formula line under the stage; the dragline sim's ground line and boom are paths so the lesson's dragline pin may sit on them; u6-cave ellipsoids are clipped to the ore column (the legacy drawing overflowed at long draw heights).

## Run log
| date (UTC) | run | outcome |
|---|---|---|
| 2026-11-29 | Phase 17B1a: law store + law player | New store `strata-law-v1` v1 (`src/lib/lawStore.ts`); `lawFlow()` (`src/lib/lawFlow.ts`) turns a stop into situation → explain screens (one per sentence piece; cite on every screen; heading + numbers strip on a card's first screen, example on its last) → checks → summary, options pre-arranged by `lawArrange`, wording verbatim. `LessonPlayer` gained a `law` prop (no fork): attempts, misses and completion go to the law store; XP via `addXp` (Q6); no hearts (Q7). Routes `/law/<book>/<stop>/` for osh 63, cmr 118, rules 45 stops (458 / 1,118 / 402 flow screens + summaries) and a plain `/law/<book>/` chapter list (replaced by the board in 17B1b; not yet linked from the app). "Read the law" sheet shows the exact Gazette text (`<book>.text.json`) for the screen's cite. Warmup merges due items from both stores and replays law screens; results go to the law store only. Profile → Move progress → Law books: separate backup file (`app: "strata-law"`, schema 1; Q8); "Erase all progress" also clears law progress. Validator runs `lawFlow()` over all 226 sourced stops (wording, answers, explanations, cites, SRS keys). Design review (390×844 + 1440×900, light + dark): fixes applied (teal law items in Warmup, token radii/type, index back button and locked style without opacity, sync-card hierarchy, wrapping cite chip, Target icon); not applied: one situation whose correct option is the longest (law wording; each book already passes the ≤ 40 % longest-correct check). **Found and fixed (app-wide, pre-existing):** the phone tab bar also showed on desktop (an unlayered `.ds-tabbar { display: grid }` beat Tailwind's `md:hidden`) and covered bottom buttons such as Warmup's Check at 1440×900; one `@media (min-width: 768px)` rule in `globals.css`. Gates: validate 0 errors (quotes 184 found, 0 not found; private cache filled), tsc, lint, build, base-path build, touch suite 50/50 (one earlier run reported 50/51, not reproduced in three re-runs), Playwright walks with 0 hearts lost, 0 overflow, CTA always visible: full Rules book 45/45 stops (447 screens) at 390×844 light, CMR 12 + 6 stops (390 dark / light), OSH 8 + 4 stops at 1440×900 light / dark, OSH 6 at 390 dark, Rules 4 at 1440 dark; Read-the-law sheet, Warmup law item, Inspector sandbox (both `strata-progress-v1` and `strata-law-v1` byte-identical after sandbox play of a locked stop) and offline (law list, a law stop and its Gazette sheet with the network off) at 390×844 light and 1440×900 dark. React #418: intermittent and app-wide (40 warm loads each: `/warmup/` 3, `/unit/u7/board/` 1, `/profile/` 1, `/law/rules/` 2, `/law/cmr/` 0), not reproducible in dev; law pages do not raise the rate. audit:svg not run (no sim changed). Not verified: real phone. Merged to `main`. |
| 2026-11-29 | Phase 17A: law data (extractor, generated JSON, validator, trust checks) | `scripts/extract-law.mjs` (`npm run extract:law`, `--check` mode) writes `src/content/law/{osh,cmr,rules,mgmt}.json`, `{osh,cmr,rules}.text.json`, `index.ts` and `extract-report.json`, byte-identical on re-run; header carries the source sha1. Counts equal the source: 257 stops, 754 cards, 257 situations, 597 checks, 589 Gazette sections; mgmt extracted with `sourced: false` (hidden). Cards split at sentence boundaries (DP: fewest pieces, then balanced; `pieces.join("") === p` asserted): 1,290 explain screens in the three sourced books (osh 298, cmr 758, rules 234), 113 single sentences > 60 words kept whole and listed. `src/lib/law.ts`: types, per-book balanced shuffle (key `law:<stop>@sit` / `@q<k>`, not a screen index, so it survives flow-layout changes), cite parser. `npm run validate` now runs `scripts/lib/law-checks.ts`: errors for structure (counts, rejoin, empty screens, answers, numeric cites and stop secs present in the Gazette text, situations ≤ 60 words, slots ≤ 40 %, correct-is-longest ≤ 40 %); warnings written to `docs/law-check/<book>.md`: 4 unresolved cites, card numbers not in the cited text (osh 17 / cmr 14 / rules 4 cards), answer/explanation numbers (16 / 32 / 14 items), Gazette paragraphs not verbatim in `sources/` (178 / 37 / 33, mostly start-found reformatted text). Distractor rewrites (owner Q3): 193 wrong options in 192 items (`scripts/law/distractor-rewrites.json`, applied by the extractor, which fails if a source option changes); correct-is-longest now osh 60/160, cmr 139/360, rules 65/168; slots 53/54/53, 120/120/120, 56/56/56. Fact-checker (7 runs): sample of 10 stops per book, 166 items: 158 CORRECT, 8 PARTLY, **0 WRONG**; rewrites: 178/192 still wrong on the first pass, 14 fixed (2 were my copy errors duplicating another option, 4 had invented details, 8 were logically compatible with the rule), second pass on the 17 revised: 13 clear, 4 fixed again. Findings, PARTLY cards and one correct-option doubt in `docs/law-check/fact-check.md` for the owner. No UI, no store, no `statutes.ts` change. Merged to `main`. Gates: validate 0 errors (quotes 135 found, 0 not found; `excerpts.gen.ts` restored), tsc, lint 0 problems, build, base-path build, touch suite 50/50, Playwright smoke at 390×844 light + dark on `/`, `/codex/`, `/tools/`, `/exam/`, `/lesson/u7-l6/` (0 console errors, 0 overflow). Not run: full walk, Inspector acceptance and offline check (no screen, route, store or progress code changed; law JSON is not yet imported by the app, so no page loads it yet), design review (no UI). |
| 2026-11-29 | Phase 17.0: Code Underground audit + plan (no app changes) | `docs/PHASE17_PLAN.md` written and the Phase 17 checklist added (17B1 split into 17B1a store + player and 17B1b map). Data verified by script: 4 books, 257 stops, 754 cards (555 > 60 words → ~1,501 explain screens, 119 single sentences > 60 words), 257 situations, 597 checks, 589 Gazette sections. Corrections to the brief: `CALC` has 19 generators, all Management (the drill stays hidden until 17D); the "Reg 30 / Reg 111 calculators" are `amcalc` (needs G.S.R. 640(E) 2025, not in `sources/`) and `pillarcalc` (= the existing Tools pillar calculator, plus a reg 121(2) barrier line). Trust prototypes: 4 unresolved cites; 56 cards with a number not in the cited text (osh 29 / cmr 20 / rules 7, many derived values); Gazette text 93–96 % verbatim against `sources/`. Answer bias: the correct option is authored in slot B ~85 % and is the longest ~85 % (the shuffle fixes slots; the longest-option rule needs an owner call). Importer dropped from Phase 17 B (old app never hosted). Statute gate: M1–M12, L1–L3 proposed. Management sources: OpenStax, LibreTexts and eGyanKosh unreachable from the session; 14 management-theory stops blocked on a source. 14 owner questions (plan §10). Gates: docs-only run (no `src/` change): validate, tsc and lint run; build, Playwright, touch, Inspector and offline gates not applicable. |
| 2026-11-29 | Phase 16 run 2: u7-l6, u7-l7 sourced flows | u7-l6 coal dust explosions & stone dusting (NIOSH IC 9530, Cashdollar 1996, Sapko 2006 + CMR 2017 Regs 144–146), role DGMS Inspector; u7-l7 mine pumping: NPSH, cavitation, pumps in series, operating point (NPTEL 112104117, 103104043, 112104118), role Manager. That finishes the U7 theory stages. The run stopped at two items. The `/phase16` command file landed on `main` mid-run; this run then applied its rule 4.A (legacy text reconciled) to u7-l6 and u7-l7, recorded in each research file. **Carry-overs not done this run:** the legacy backfill for u7-l1…u7-l5 and the fan-stall source search; both come first next run. Next items: g-inrush-water, g-methane-drainage-cbm, g-lamps-lighting (new lessons without a sim; see the queue note on `TheoryStage.sim`). Fact-checker per lesson: 0 wrong claims; u7-l6's damp-roadway check contradicted CMR's "naturally wet throughout" exemption and was reframed; u7-l7's multistage-equals-series link had no source, so the screens now teach pumps in series; all PARTLY/UNSUPPORTED reworded or dropped (summaries in each research file). Design review: no Never List issues; applied the nudge-ask wording, the u7-l6 reveal pin moved onto the dust bar (flow hotspot, not stage geometry) and correct-option length fixes. Statute gate: G9–G14 proposed (dust treatment, barriers, surface-water and underground-inundation rules); no `statutes.ts` edit. Owner finding: the `u7-dust` sim ties the higher incombustible target to firedamp (US rule), whereas CMR ties it to volatile matter. Tooling: `fetch-sources.mjs` now also fetches HTML lecture pages; `Reference.accessed` accepts 2026-11-29. Blocked hosts: webbook.nist.gov, www.energy.gov, www.usbr.gov (403); the vapour-pressure values were dropped (only the direction is taught). Gates: validate 0 errors (quotes 180 found, 0 not found), tsc, lint 0, build, base-path build, audit:svg 843 renders 0/0/0/0, 390×844 light + dark walk of both flows start to summary (0 console errors, 0 overflow, CTA on every screen), touch suite 50/50, Inspector acceptance byte-identical (232-byte seed, u7-l6 + u7-l7 sandbox walks) at 390×844 and 1366×900. Not run: real-device check, design review at 1440×900. Merged to `main`. |
| 2026-11-28 | Phase 16 run 1: queue built; u7-l2, u7-l3, u7-l4, u7-l5 sourced flows | Queue: 75 items (U7 → U6 → U5 → U4 → U3 → U2 → U1 → U9 → U8; U10 excluded for Phase 17), committed on its own. Four theory stages now carry sourced ConceptFlows: u7-l2 Atkinson/splits/regulators/leakage (USBM Bull. 589 + CMR 2017), u7-l3 fan curves/fan laws/stall/NVP (USBM Bull. 589, 385, Reddy & Wang 1992 + CMR 2017), u7-l4 heat stress (NIOSH 2016-106, USBM Bull. 385 + CMR wet-bulb values from `statutes.ts`), u7-l5 spontaneous combustion (USBM RI 9346, RI 8474 + CMR 2017). Situation roles: Overman, Manager, Sirdar, Safety Officer. Fact-checker per lesson: 0 wrong claims; every PARTLY/UNSUPPORTED reworded or dropped (summaries in each research file). Design review: no component issues; content fixes applied (option-length balance, shorter scenes and nudge texts, misconception visual). Statute gate: 8 new-entry proposals (G1–G8) + 1 wording change (air-quantity) added; no `statutes.ts` edit. Blocked hosts: www.mvsengineering.com (502, down), www.osti.gov, core.ac.uk, ro.uow.edu.au (403, not allowlisted): the "stall zone sits left of the pressure peak" claim was dropped for want of a reachable source. Gates: validate 0 errors (quotes 130 found, 0 not found; `excerpts.gen.ts` grew 109 → 300+ lines, private cache filled with `fetch:sources`), tsc, lint 0 problems (after merging the 15.5 polish that landed on `main` mid-run; ROADMAP conflict resolved, all gates re-run on the merged tree), build, base-path build, audit:svg not run (no sim render changed by this run), 390×844 light + dark walk of all four flows start to finish (0 console errors, 0 overflow, CTA on screen every screen, summary reached), touch suite 50/50, Inspector acceptance byte-identical (599-byte seed, u7-l2..l5 sandbox walks) at 390×844 and 1366×900; the pre-existing intermittent React #418 on `/` appeared once in three Inspector runs. Not run: real-device check. Merged to `main`. |
| 2026-11-28 | Phase 15.5 polish (final): sticky-stage rule, 8 unsure sims, lint, cleanup | Sticky rule in DESIGN §5.6 + `SimView`. Sims: u7-psychro, u5-match, u2-access, u1-coalrank, u1-dip, u9-radar, u8-koepe → done-v2; u8-bowditch unsure (pins A/C fix the scale). Lint 62 → 0 warnings. `_cmr_regs.json` deleted; Phase 16 order = all three papers. Gates: validate 0 errors (404 stages; quotes 25 found, 0 not found), tsc, lint 0, build, base-path build, audit:svg 843 renders 0/0/0/0, audit:sim 0 findings (v3.2 60/61), test:golden 61/61, touch suite 50/50, Inspector acceptance byte-identical (u10-l1 + u7-l4, 10 stage jumps with slider/chip/Check, 390×844 and 1366×900, 0 page errors). 390×844 light+dark walk with 160 px wheel steps: u10-roles lesson stage unpinned, 0 controls covered, CTA always on screen, 0 overflow; all 61 sims in Sim Lab: 0 overflow. Console: the walk logs React #418 (10 on this branch, 12 on `main` in the same walk; 0 in 3 plain sweeps of 366 loads on either build), the known pre-existing hydration error logged for Phase 19. Dark shots `.audit/polish/walk/` (local). Not run: design review, real-device check. Merged to `main`. |
| 2026-11-28 | 15.5-v3e complete: 61/61 sims redrawn (53 done-v2, 8 unsure) | Step A: DESIGN §5.6d(a) inset rule = text only; audit-measure pin check follows (pin must be inside the stage, not 10 units from its edge); fixed the 12 pin findings (surface/slope/NPSHr/gassy lines 2 px or labels moved; u4-drill, u4-explosive, u7-fan labels moved); 15 unsure sims promoted to done-v2 after a visual check (u7-sponcom, u7-dust, u6-goaf, u6-longwall, u5-pit, u5-haul, u5-dump, u10-roles, u10-risk, u10-fta, u10-scba, u4-drill, u4-explosive, u4-kuzram, u3-kirsch); u4-kuzram Stemming label moved off the plot axis; u10-fta objective-met golden state defined from the lesson goal (`scripts/lib/golden.ts` MANUAL entry; recorded with `golden:record -- --force u10-fta`, only the old not-met placeholder changed). Step B: 31 todo sims redrawn one agent per sim, golden test per sim exact. Unsure (8): u7-psychro (pin 3 ~40 units above the wet-bulb lines), u5-match (pin 4 over empty stage), u1-coalrank (pin 4 only on the Ro pointer at some depths), u1-dip (pin 1 ~11 below strike line), u2-access (at D=max the incline is drawn over the Incline label and capex bars), u9-radar (pin 1 over empty stage), u8-bowditch (traverse ~49% of stage width; lines run under the legend at error maxima), u8-koepe (pin 2 ~22 from the rope). Gates: validate 0 errors (quotes 25 found, 0 not found), tsc, lint 0 errors (62 warnings, mostly unused imports left by redraws), build, base-path build, audit:svg 843 renders 0/0/0/0, audit:sim 61 sims 0 findings (v3.2 checks on 53), test:golden 61/61, touch suite 50/50, Inspector acceptance byte-identical (u7-l2, u7-l4, u3-l5 × 390×844, 1366×900; 6 stage jumps each; 0 page errors), `shots-sims.mjs` 61 sims × 2 themes 1224/1230 (6 intermittent React #418 on lab pages, 128/128 on rerun), 390×844 walk of every sim in its lesson stage with real wheel scrolling only (no scrollTo): every slider/chip reachable, uncovered, with the stage on screen, slider drags move the value without scrolling the page, chip targets ≥ 40 px, 122/122 (u10-roles has a narrow reachable window, ~80 px of scroll: its 10 role chips sit behind the sticky stage outside it; passes at a 40 px scroll step, fails at 160). Not run: design review, real-device check. Merged to `main`. |
| 2026-11-28 | 15.5-v3e partial: 30/61 redrawn, merged for review | v3e partial: 30/61 redrawn (11 done-v2, 19 unsure), 31 todo; merged for review. Gates on the branch: validate 0 errors (quotes 25 found, 0 not found; `excerpts.gen.ts` untouched), tsc, lint (0 errors, 20 warnings), build, base-path build, `test:golden` 61/61, touch suite 50/50. **audit:svg FAILED: 843 renders, clip 0, overlap 0, occlude 0, pin 12 (list under 15.5-v3e); merged anyway at Bink's request.** audit:sim (counts only, not a gate this merge): 30 sims, grid/gradient/text/hue/golden/inset/state/control/echo/tracker/render 0, v3.2 11/30; note: u10-fta golden objective-met state not found (pre-existing). Touch-test fix (test scripts only, no sim or app change): v3.2 renamed the lesson sim slider `.slider` to `.sim-slider`, so the slider-drag checks silently skipped (34 checks instead of 50). `touch-tests.cjs` and `touch-tests-more.cjs` now accept both names and scroll a slider clear of the sticky stage before dragging; 4 sliders on u7-l1 (light + dark) now drag correctly. Not run: Inspector acceptance, design review, 390×844 Playwright walk, real-device check. 19 unsure sims are listed in `docs/sim-redraw.md`. |
| 2026-11-28 | 15.5-v3e batch 1: 18 sims redrawn to §5.6 | 3 pilots promoted + U7 ×7 + U6 ×6 + u5-pit, u5-dragline (see Phase 15.5-v3). Golden values recorded for all 61 sims before editing; after the redraw `test:golden` 61/61, every readout identical (no stop needed). Gates: validate 0 errors (`excerpts.gen.ts` restored), tsc, lint, build, base-path build, audit:svg 843 renders 0/0/0/0, audit:sim 18 sims 0 findings, touch suite 50/50, Inspector acceptance byte-identical (590-byte seed; u7-l2 and u7-l4, 5 stage jumps with grip drags, slider, tile and Check) at 390×844 and 1366×900, 0 page errors. `scripts/shots-sims.mjs` at 390×844 light and dark: 368/368 (each sim in the Sim Lab and its lesson sim stage: 0 console errors, 0 overflow, smallest label ≥ 14 px, grip disc 28 px / hit 44 px, value pill 14 px, lesson CTA on screen, sim title size rule; Codex thumbnails show 0 labels). Shots `.audit/v3e-1/` (local). Not run: design review, real-device check. Merged to `main`. |
| 2026-11-28 | 15.5-v3f.1: visible Board entry; carousel text follows the swipe | Bink on his phone: "nothing changed" (the deploy had run; the board was only behind hidden taps) and the title/card lagged behind horizontal swipes. Fix (DESIGN §5.2 rule 3, §5.8, §6 first): ghost "Board" pill on Home (beside "All lessons") and in the Path header; the Home carousel now reads the nearest slot every scroll frame and crossfades the text (120 ms, glow 200 ms) as soon as the track passes halfway, instead of after scrollend + 160 ms. Measured with a real CDP touch drag at 390×844, CPU 4×, light and dark: text changes 54–58 ms after the track crosses halfway; the snap itself settles ~470 ms after, which is what the old code waited for. CLS 0, 0 errors. Gates: validate 0 errors (`excerpts.gen.ts` restored), tsc, lint, build, base-path build, touch suite 50/50, Inspector acceptance byte-identical at 390×844 and 1366×900, board QA all pass (one run hit the known intermittent React #418 on a 1440 page; two reruns clean). Note: on Home at 390×844 the pill row is just below the fold (as "All lessons" was). Merged to `main`. |
| 2026-11-28 | 15.5-v3f: unit gameboard | Gates: validate 0 errors (404 stages; `excerpts.gen.ts` restored), tsc, lint, build, base-path build, touch suite 50/50, Inspector acceptance byte-identical (482-byte seed, u7-l7 opened as Inspect from the board sheet, 5 stage jumps with taps/Check) at 390×844 and 1366×900, 0 page errors. audit:svg not run (no sim render changed). Board QA from a saved mid-progress state (U1 4/6 done, U7 5/7 done) at 390×844 and 1440×900, light and dark: every node's done/current/locked state equals the Path card for the same lesson (U1 l1–4 done, l5 current, l6 + boss locked; U7 l1–5 done, l6 current, l7 + boss locked), boss last, current node centred on load, level header pinned at 56 px, sheets give Start / Review / disabled "Finish Lesson n.m first", all four entry points open the board, back returns Home, 0 console errors, 0 horizontal overflow. Scroll-to-current shows only while the current node is off screen and brings it back. Perf at CPU 4× (390×844 dark, 240 wheel-scrolled frames): max frame 16.8 ms with and without sticky + glow + bob; they add ≈ 0.5 ms main-thread work per frame. All 11 boards: 5 long titles clamp to 4 lines with an ellipsis at the narrow ±32 positions (u3 failure criteria, u4 thermochemistry, u8 ×2, u9 grade–tonnage); headless Chromium has no hyphenation dictionary, so `hyphens: auto` is unverified. Pre-existing, not from v3f: the bottom tab bar also shows at ≥ 768 px (`.ds-tabbar` overrides `md:hidden`). Screenshots `.audit/v3f/` (local). Not run: design review, real-device check. Merged to `main` at Bink's request (with 15.5-v3c.1). |
| 2026-11-28 | 15.5-v3c.1: no layout shift on Home/Path; neutral chrome | Gates: validate 0 errors (`excerpts.gen.ts` restored), tsc, lint, build, base-path build, audit:svg 843 renders 0/0/0/0, touch suite 50/50. Swipe trace at 390×844 (real CDP touch, U0 → U4, light and dark): CLS 0, no layout-shift entries, 0 per-frame moves of title, LEVEL, card, Start, dots, carousel box, top bar or tab bar; 94 non-track elements identical before and after. Start bottom 724 px vs tab bar top 780 px at 390×844 (art 200 px). Requests during the swipes: only Next route prefetches (lesson + unit RSC) for the new +1 neighbour; no images. Screenshots `.audit/v3c1/` (local): Home U0, U2, U9 and Path U4, light and dark; trace `.audit/v3c1/swipe-u0-u4-trace.zip`. Not run: Inspector acceptance (no progress code touched), design review, real-device iOS Safari swipe. Pushed to the working branch only. |
| 2026-11-28 | 15.5-v3c: Home and Path rebuilt | Stopped once: U0 has 1 lesson (level < 3) and U3/U7 have 7. Bink chose one short level for U0 and 4+3. Gates: validate 0 errors (`excerpts.gen.ts` restored), tsc, lint, build, base-path build, audit:svg 843 renders 0/0/0/0, touch suite 50/50. Saved progress written before this run (12 completed lessons in U0, U1, U4, U7) shows the same completed lessons on every unit page after it, and Home Start opens the same lesson (`u1-l4`). Swipe test: the carousel reaches U4 and U7 by drag, and Start opens `u4-l3` / `u7-l6` (each unit's current lesson). Screenshots: `.audit/v3c/` (local), Home and Path for U4 and U7 at 390×844 and 1440×900, light and dark: 0 overflow, Start on the first screen. **Console:** the pre-existing intermittent React #418 hydration error still appears in about 1 in 8 production sessions (pre-v3c build 8/40, v3c build 5/40, same navigation; 1/40 with the service worker blocked; never in `next dev`). One screenshot run was clean, a second hit it once on `/`. Not caused by v3c; still open for Phase 19. Before merge: Inspector acceptance byte-identical (590 bytes, u7-l2, 5 stage jumps) at 390×844 and 1366×900, 0 page errors. Design review not run. Merged to `main` at Bink's request with the pre-existing #418 still open. |
| 2026-11-28 | 15.5-v3d: 11 unit illustrations | All 11 drawn (blue/orange/purple/yellow/teal per §2.2, one accent each, greys for metal and rock). New `audit:illus` (5 bad test files all caught: viewBox, text, gradient, outlines, 3 hues). Gates: tsc, lint, base-path build, audit:svg 843 renders 0/0/0/0, audit:illus 11/11, validate 0 errors (`excerpts.gen.ts` restored). `/design-system` at 390×844 light and dark: 44/44 images load, 0 console errors, 0 horizontal overflow. Before merge: touch suite 50/50; Inspector acceptance byte-identical (590-byte seeded progress, u7-l2 in Inspector Mode, 5 stage jumps with slider, tile and Check input) at 390×844 and 1366×900, 0 page errors. Design review not run. Merged to `main` at Bink's request. |
| 2026-11-28 | 15.5-v3b: DESIGN v3 chrome app-wide | See Phase 15.5-v3. Gates: validate 0 errors (`excerpts.gen.ts` restored), tsc, lint, build, base-path build, audit:svg 843 renders 0/0/0/0, touch suite 50/50. Every route (87) at 390×844 and 1440×900, light and dark: 348 shots in `.audit/v3b/` (local), 0 console errors, 0 horizontal overflow (one 7 px overflow in the 390 top bar found and fixed). Inspector acceptance and design review not run (no store, LessonPlayer logic or sim change). |
| 2026-11-28 | 15.5-v3a fix: placeholder art, carousel, lesson tiles (Bink's phone check) | Bink saw uneven icon sizes, broken icon fills, an uneven swipe and the same icon on every lesson card. Fixes: units without an illustration get a same-footprint placeholder (72 % tile in the family `light` tone, outline lucide icon in `deep`, stroke scaled with size); the Home carousel is one strip moved as a whole (8 drags: every stop at the same −140 / 95 / 330 px slots at 390 wide); Path lesson cards show the lesson number tile instead of repeating the unit art; the selected unit tab scrolls into view smoothly. DESIGN §5.5 updated. Gates: validate 0 errors (`excerpts.gen.ts` restored), tsc, lint, build, base-path build, touch suite 50/50; sandbox 390×844 light+dark 0 console errors, 0 overflow; pilot grips 6/6; Inspector acceptance byte-identical (653 bytes) at 390×844 and 1366×900. audit:svg not re-run (no sim changed). Merged to `main`. |
| 2026-11-28 | Phase 15.5-v3a: design system v3, sandbox only | Shipped on the working branch (see Phase 15.5-v3). Stopped once to ask about 8 failing v3 contrast pairs; Bink chose the 4 recommended fixes. Gates: validate 0 errors (404 stages; quotes 25 found, 0 not found; `excerpts.gen.ts` restored), tsc, lint, build, base-path build, audit:svg 843 renders 0/0/0/0 (no production sim changed), touch suite 50/50. Sandbox at 390×844 light and dark: 0 console errors, 0 horizontal overflow, no text under 14 px except 13 px tabs. Pilot grips meet their objectives (mouse and touch contexts). Shots in `.audit/v3a/` (local). Inspector acceptance before merge: seeded progress (653 bytes: 2 lessons done, XP, codex, an SRS item), u7-l2 in Inspector Mode, 5 stage-jumper jumps with slider, tile and Check taps → progress byte-identical at 390×844 and 1366×900. Design review not run. Merged to `main` at Bink's request. **Known, pre-existing:** an intermittent React #418 hydration error on a fresh profile with Inspector unlocked (`/lesson/u7-l2/`, sometimes `/`): 2 of 5 runs on the `main` build before this merge, so it is not caused by v3a; logged for Phase 19. |
| 2026-11-27 | Phase 15 rebuild: coverage map on the G.S.R. 910(E) syllabus | DGMS side of `coverage/build_map.py` now parses Annexure I of G.S.R. 910(E) (3 papers, 62 topics, 324 lines; native text, no OCR) instead of CMR regulation headings; NITR rows byte-identical to before; id-existence asserts pass. Dates: notified 14-09-2018, gazetted 24-09-2018 (both printed). No conflict with G.S.R. 555(E). Gaps re-ranked (management, accidents, thick-seam on top); Phase 16 order U7 → U6 → U5 → U10 → U4 → U3 → U2 → U1 → U9 → U8 (was U7 → U4 → U8 → U2 → U6 → U10 → U5 → U3 → U1 → U9); paper-(a)-only order left for the owner. Phase 18 paper names and original/2021 marks recorded. No `src/` change. Gates: validate 0 errors (404 stages; quotes 25 found, 0 not found; `excerpts.gen.ts` restored), tsc, lint. Build, audit:svg, touch suite and Inspector check not run: no `src/` change. |
| 2026-11-27 | Phase 15.5e: sim stages, remaining pages, whole-app sweep (closes 15.5) | Shipped (see Phase 15.5). `scripts/sweep.mjs` on the final build: every route (86), every sim stage (61) and try-it screen (3) before and after a slider move + "All readouts", 25 interaction states (node popovers, feedback sheets, menus, Sources/Inspector sheets, predict/crisis, exam question/results/analytics, Profile reset dialog, Codex tabs, Tools, Sim Lab sheet, boss rounds, seeded Warmup) at 390×844 and 1440×900, light and dark, reduced motion: 968 checks, 0 failures (0 console errors, 0 overflow, CTA on screen, 0 text under 4.5:1). End-of-lesson confetti: 0 canvases under reduced motion, 1 without (control); path-node pulse animation none under reduced motion. Text < 14 px: only the 12 px tab labels (and the sandbox). Gates: validate 0 errors (excerpts.gen.ts restored after each run), tsc, lint, base-path build, audit:svg 843 renders 0/0/0/0, touch suite 49/49, Inspector acceptance byte-identical at 390×844 and 1366×900 (Master popover start, 5 jumper stages with slider, wrong-answer and crisis input). Before/after shots: `.audit/15.5e-before/`, `.audit/15.5e-after/` (diff: only Exam, Profile, Tools and the sim stage changed; the lesson flow screen differs by ≤ 4/255 from the neutral focus dim; Campaign, unit page and question screens identical). |
| 2026-11-27 | Phase 15.5d: Campaign, unit pages, path, start popover | Shipped (see Phase 15.5). Contrast sweep Campaign + 11 unit pages light+dark: 71 → 0 sub-4.5:1 (rock-layer labels, unit eyebrow/depth, header description all fixed); node popover states 0; text < 14 px on these pages: only the 12 px tab labels. Popover check at 390×844 light+dark, fresh and mid-progress profiles (146/146): every node, centred and at the bottom edge, popover fully on screen (x 105–285 node centres); Escape, Back and tap-outside close it; Start opens the right lesson; Back from the lesson returns to the unit page and a second Back leaves it (no stray entry). Gates: validate 0 errors, tsc, lint, base-path build, touch suite 49/49, Inspector acceptance (lesson started from a Master popover, 6/6 jumper stages, hearts lost, progress byte-identical at 390×844 and 1366×900). audit:svg not run: no sim render changed. Lesson screenshots pixel-identical to before. Design review: applied popover side by node position, 4-line labels, Next badge instead of a second action-border card, badge padding; not applied: focus ring solid (DESIGN §2.2 says 60 %), text-3 contrast worry (measured 0 failures). |
| 2026-11-25 | Phase 13: ConceptFlow + 3 sourced flows | shipped to main (`d1c3d51`) |
| 2026-11-26 | Phase 14.5 hotfix: real-phone bugs (slider scroll-steal, stuck Sim Lab picker, sim-stage declutter, back navigation + Notes, quote verification, sources policy) | see BUILD_PROGRESS; SW change approved and applied; touch regression suite added; deferred: SVG label size (19), predict-with-sim layout |
| 2026-11-26 | Dependencies approved | Bink approved `@radix-ui/react-popover` (path-node start card, 15.5d) and `@rive-app/react-canvas` (original unit art/mascot, later art phase). Installed only; no code uses them yet. Rules in DESIGN.md §7b (Rive wasm must be self-hosted for offline). Gates: validate 0 errors, tsc, lint, base-path build (precache unchanged, 233 files). Touch suite/Playwright/Inspector not run: no src/ change. |
| 2026-11-26 | Phase 15.5-setup: DESIGN.md wired in, slice plan, before-audit | Docs only: PROJECT_CONTEXT §6.5 pointer, design-reviewer reviews against DESIGN.md, Phase 15.5 slices in ROADMAP, `docs/design-audit-15.5.md` (9 questions for the owner, incl. 3 failing DESIGN.md contrast pairs). Screenshots in `.audit/15.5-before/` (local, not committed). G.S.R. 910(E): not in sources/. Gates: validate, tsc, lint. audit:svg, touch suite and Inspector check skipped (no src/ change). |
| 2026-11-26 | Phase 15.5c: lesson player redesign | Shipped (see Phase 15.5). Realistic fixture by playing (u0-l1 with misses, u0-boss, u1-l1 finished; u1-l2 left at stage 3), exported from Profile and imported for the Inspector check: 16/16 Stage Jumper taps landed, progress byte-identical. Stage-kind walk at 390×844 light+dark (flow, briefing, sim, predict, equation, numeric, crisis, swipe): sheet never covers the question, question y unchanged when the sheet opens, CTA always visible, Try again retries, recap opens from a finished section. Contrast: 0 failures in 16 interaction states (`contrast-sweep.mjs … states`); route sweep unchanged at 82 (all 15.5d/e); lesson sub-14 px text 372 → 44 (sim "LIVE" chip, 15.5e). Reduced motion: fades only, no confetti. Gates: validate 0 errors, tsc, lint, base-path build, audit:svg 0, touch suite (selectors moved to the ⋯ menu), Inspector acceptance. |
| 2026-11-26 | Phase 15.5b: global switch to design system v2 | Palette, base components, tab bar, plate, removals (see Phase 15.5). Contrast sweep of all 86 routes × 2 themes: 180 → 82 sub-4.5:1 text instances, 0 in shared components (rest listed under 15.5b for 15.5d/e); 0 console errors, 0 overflow. Reduced motion (app + /design-system): fades only after stopping the path-node opacity pulse. Gates: validate 0 errors (excerpts.gen.ts restored), tsc, lint, base-path build, audit:svg 843 renders 0 findings, touch suite 49/49, Inspector acceptance byte-identical. Design review: 3 fixes applied (44 px top-bar targets, Situation caption, toast size). |
| 2026-11-26 | Phase 15.5a: design tokens v2 + /design-system sandbox | `.ds2`-scoped tokens/styles, motion presets, 11-section sandbox, QA-only Profile link, `scripts/shots.mjs`. Pixel-diff vs `.audit/15.5a-before/`: all production shots identical except known path-node animation noise (same boxes, ≤ 4/255 per channel; the before build alone shows ≤ 3/255 there between two runs) and Profile full-page +63 px for the QA link (rows above it identical). Sandbox: 0 console errors, no overflow at 390/1440 light+dark, lowest text contrast 4.57:1. Gates: validate 0 errors, tsc, lint, base-path build, touch suite 49/49. audit:svg and Inspector acceptance not needed (no sim, store or LessonPlayer change). |
| 2026-11-26 | Phase 15: sources & coverage map | OCR + text for all `sources/` PDFs; NITR curriculum (64 syllabi, 29 "not found" on site); `coverage/MAP.md` + `map.json`; gap list; Phase 16 order and Phase 18 paper facts recorded. DGMS First Class syllabus source missing (G.S.R. 910(E) not obtainable). Task 1 (reviewer agents: sonnet, medium, design review once per run) was already committed in `5b1d3e2`. Gates: validate 0 errors, tsc, lint, base-path build, touch suite 49/49, 390×844 light+dark smoke (5 routes: 0 console errors, no overflow) all passed. audit:svg and Inspector acceptance not re-run: no `src/` code changed. Caution: `npm run validate` regenerates `src/content/excerpts.gen.ts` and drops the private-source excerpts when `research/cache/private/` is empty. Run `npm run fetch:sources` first, or `git checkout` that file before committing. |
| 2026-11-25 | Phase 14: trust, pacing, situations | shipped. All gates passed (validate, tsc, lint, base-path build, audit:svg 0 findings, 390×844 light/dark walk, Inspector byte-identical). Skipped: 11-unit label floor (→ 19), stricter situation word caps, compact wrong-answer strip, switch-track toggles, 44 px jumper pills (→ 19). Note: `sources/` was absent then; the owner added it for Phase 15. |
