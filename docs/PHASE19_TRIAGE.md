# Phase 19 triage (19.0, 2026-12-15)

Measured on `main` at `ab032ae` (Phase 18.4 done). No app code changed in this run. Screenshots are in `.audit/p19/` (local, not committed).

Severity: **S1** data loss or crash · **S2** blocks learning or shows wrong content · **S3** looks broken · **S4** polish.

## 1. Measurements

| What | Result |
|---|---|
| Precache (`out/precache.json`, plain build) | **26.55 MB, 884 files** (budget ≤ 10 MB); **6.37 MB gzipped** (what a phone downloads from a server that compresses, as GitHub Pages does); the phone stores the unzipped 26.5 MB |
| Where it goes | **375 pre-rendered pages = 19.8 MB**: every page is ~33 KB of HTML + ~19.5 KB of RSC payload, almost all of it the same app shell (inline React payload, chunk lists, 5.5 KB inline SVG defs), whatever the page shows. By route: law 12.8 MB (~250 stops + boards), lessons 4.3 MB (86), units 1.5 MB, exam 0.4 MB; JS/CSS/fonts `_next` 6.7 MB |
| Largest precache groups | `law/cmr` 6.11, `law/osh` 3.31, `law/rules` 2.39, `law/mgmt` 0.92 MB; `_next/static` 6.67 MB (128 files); `/design-system/` 0.29 MB; KaTeX fonts 0.68 MB |
| Largest single files | chunk `5995` 1.20 MB, `6293` 0.64 MB, `1728` 0.46 MB, `913` 0.32 MB, `2414` 0.28 MB, `/design-system/` page 0.28 MB |
| Sim labels under 11 viewBox units | **0 of 446** (61/61 sims redrawn to v3; every label is 18 units, about 14 px at 390 px). `audit:sim`: text 0, 61/61 done, v3.2 60/61 (u8-bowditch `unsure`) |
| Situation screens over the caps (scene ≤ 25, screen ≤ 65, `why` ≤ 25) | lessons: **98 of 107** (scene 69, screen 88, why 45); Management stops: **25 of 25** (17 stops). Median scene 27 words, median screen 75 |
| `why` over 25 words, all predict/check/situation screens | 126 of 2,031, in 63 lessons |
| Lessons a full word-cap pass touches | **71 lessons + 17 Management stops** |
| With looser caps (lessons only) | scene ≤ 30 / screen ≤ 80 / why ≤ 30: 44 screens · 35 / 90 / 35: 10 screens |
| React #418 (hydration) at 390×844 | **0 in 66 fresh-profile sessions** (`/` → `/lesson/u7-l2/` → `/` → `/lesson/u7-l2/` → `/profile/`; service worker on and off, Inspector on, reduced motion, touch emulation), and **0 console errors in all 374 routes** of the `sweep.mjs` route pass (390 light, Inspector on, reduced motion, touch) |
| Owner reports in `reports/inbox/` | **none** (the folder is empty) |
| Stage Jumper pills / Refill button | 44 px / 54 px tall (already meet 44 px) |
| Role variety per unit | every unit with ≥ 2 situations has ≥ 5 roles and no role above 33 % |

How measured: `npm run build` (no base path) and `out/precache.json`; a throwaway render script over `ALL_SIMS` at defaults (every `<text>` font-size); a word counter over every lesson flow and `MGMT_FLOWS`; Playwright 1.x headless Chromium against `scripts/serve-out.mjs` on :4310.

## 2. Items

| # | Item | Sev | Status on main | Likely cause | Fix in |
|---|---|---|---|---|---|
| T1 | **[fixed 19.1]** Offline, a dynamic page that was never opened online fails** ("Something went wrong"): `/law/osh/`, `/exam/paper/b/`, law stops; any page whose code chunk sits under a `[param]` folder (law, exam paper, lesson, unit) is at risk the first time it is opened offline | **S2** | reproduced (2026-12-15): offline, the request for `chunks/app/law/%5Bbook%5D/page-….js` gets 504 while the cache holds `…/law/[book]/page-….js` | `build-sw.mjs` writes chunk paths with literal `[ ]`; the browser asks for `%5B %5D`, so `cache.match` misses. Raised in 18.3 (decision 5) | 19.1, **only with your OK for a service-worker change** (one line: encode the paths in `build-sw.mjs`, or match the decoded URL in `sw.js`) |
| T2 | **[narrowed 19.1, logged on device]** React #418 hydration error (carried from 15.5) | S3 | **not reproduced** in 66 sessions + 374 sweep routes. Earlier runs saw it in about 1 in 8 production sessions (never in `next dev`, rarer with the service worker blocked) | Not found yet. Static check: the usual suspects are already gated (`masterUnlock` readers use `useHydrated`; the `Date` reads in Home sit behind `hydrated`). Left: framer-motion `useReducedMotion` branches that change markup, and store writes from `ClientEffects` that land while lower boundaries are still hydrating (timing-dependent, which would explain "intermittent") | 19.1: audit every render-time branch on `useReducedMotion` and on store values, one longer stress walk; if still not reproduced, capture the error into Inspector reports so your phone records route + build when it happens |
| T3 | Owner reports | — | none in `reports/inbox/` | — | 19.2 runs only when reports arrive |
| T4 | Sim label floor ≥ 11 units (carried from 14.5) | S4 | **already met**: 446/446 labels at 18 units (v3e redraw, 2026-11-28); `audit:sim` enforces ≥ 17.8 units | — | 19.3 shrinks to u8-bowditch only |
| T5 | u8-bowditch `unsure`: the traverse is under 60 % of the stage width because lesson pins A (57,218) and C (244,153) fix the scale | S4 | open (owner decision since 2026-11-28) | pins are content | 19.3, if you approve moving pins A and C |
| T6 | **[fixed 19.4]** Wrong answer needs a "Try again" tap before another option can be picked | S4 | open (`ConceptFlow.tsx:239`, `PredictOutcomeCard.tsx:60`; see `wrong-answer-sheet.png`) | design | 19.4 |
| T7 | **[fixed 19.4]** Profile toggles show "On/Off" text, no switch track | S4 | open (`Profile.tsx` `Toggle`, 4 toggles; `profile-toggles-*.png`) | design | 19.4 |
| T8 | 44 px Stage Jumper / Refill pills | S4 | **already met** (44 / 54 px) | — | 19.4: verify only |
| T9 | **[fixed 19.4]** Validator rule for role variety | S4 | open (rule missing; every unit already passes) | — | 19.4 |
| T10 | Word caps (scene ≤ 25, screen ≤ 65, `why` ≤ 25) | S4 | open: 98/107 lesson situations, 25/25 Management situations, 126 whys | screens were written to the older 40-word scene cap | 19.5, size depends on your answer (below) |
| T11 | **[fixed 19.6]** Precache 26.5 MB (6.4 MB gzipped) vs 10 MB budget | S3 | budget = download size (owner, 19.0 decision 3): met before and after. 19.6: **17.3 MB stored, 5.0 MB gzipped, 868 files** (plain build) | the shell, as diagnosed: the layout placed 8 client components + the 5.4 KB SVG defs directly, so every page repeated 8 reference rows and the defs 3× (HTML, inline payload, index.txt). One `AppShell` client boundary: a law stop 33.9 + 19.6 KB → 20.5 + 8.4 KB. Plus `/design-system/` out of production and the mono font's unused cyrillic/vietnamese files dropped | 19.6 |
| T12 | **[closed 19.6]** Sound: keep the synth or a CC0 pack | — | owner: keep the synth (19.0 decision 4); nothing to download, nothing changed | — | 19.6 |
| T13 | Exam paper: pinned Next footer (design review, 17B3/18.3) | S4 | open | exam pages are Phase 18 territory | **for Phase 18** (or say Phase 19 may touch the exam pages now that 18 is complete) |
| T14 | Exam: correct option visibly the longest in a sampled paper (18.3 decision 6) | S2 (exam trust) | open | content balance across the pool | **for Phase 18** (pool-wide audit); 19.5 keeps balance on every trimmed screen |
| T16 | **[fixed 19.4]** Law drill start screens (`/law/{cmr,osh,rules}/drill/`): "Stops I’ve finished (0 numbers)" text at 3.48:1 (16 px/600) when there is nothing to drill; `/design-system/` has 38 small-text and 1 contrast finding (sandbox, noindex) | S4 | found by the 19.0 sweep | dimmed empty option (may be meant as disabled) | 19.4 (contrast or a proper disabled state); sandbox leaves production in 19.6 |
| T15 | Owner reviews still open from 15.5 (unit icons, stratum colours, DESIGN §5.14 text inputs) | — | open | — | not Phase 19 work; listed so they are not lost |

## 3. Decisions for the owner

1. **T1 service-worker fix**: may 19.1 change one line in `scripts/build-sw.mjs` (write encoded chunk paths) so dynamic pages open offline the first time? This is a do-not-touch file, so it needs your yes.
2. **T10 word caps**: (a) caps as written: 71 lessons + 17 Management stops, about 10 runs (19.5a–j), fact-checker on each; (b) looser 30 / 80 / 30: 44 screens, about 4 runs; (c) 35 / 90 / 35: 10 screens, 1 run. Also: do the Management stops count as "law flows" (keep their current length) or as lessons (trim)?
3. **T11 precache**: which number is the budget? (a) **download size**: already met (6.4 MB gzipped); 19.6 then only trims (drop `/design-system/` from production, shrink the shared shell) and reports both numbers. (b) **storage on the phone (26.5 MB)**: reaching 10 MB means fewer pre-rendered pages: one law-stop page and one lesson page that read the stop/lesson from the address (`/law/stop/?id=…`), which removes ~330 pages (≈ −17 MB) but changes those addresses (old bookmarks would need a redirect); or a service-worker change that precaches the app and caches law stops on first open (needs your yes, and T1 first). Recommended: (a).
4. **T12 sound**: keep the synth, or a CC0 pack (credited, counted in the budget)?
5. **T5 u8-bowditch**: move pins A and C so the traverse fills ≥ 60 % of the stage?
6. **T13/T14**: hand to Phase 18, or allow Phase 19 to edit exam pages now that Phase 18 is complete?

## 4. 19.1 results (2026-12-15)

- **T1 fixed** (`scripts/build-sw.mjs`, owner-approved): precache paths now spell `[param]` folders as `%5B…%5D`, the way the browser asks for them; the precache version hash includes the list, so installed apps re-cache on the next visit. The bug was wider than 19.0 said: **every lesson and unit page** failed when first opened offline (their code sits under `[lessonId]`/`[unitId]`), not only law and exam pages. Proof (`scripts/trust-checks.cjs`, offline group): with `main`'s precache list 7/7 cold opens fail (504 on the `%5B…%5D` chunk); with the fix 7/7 open, each with its own page title.
- **T2 React #418: cause narrowed, not removed.**
  - Rate: production build, 360 rapid loads of `/` and `/warmup/` → 6 hits (1.7 %), each 70–110 ms after the load started, on both routes, with the service worker on or off.
  - The same walk with React's **development** build swapped into the export (local only, reverted): **0 in 720 loads**. Dev React reports every server/client difference, so no STRATA component renders differently on the server and the phone; the error is a timing race inside production React 19.2 (canary in Next 15.5) during the first frames. React recovers by client-rendering the page; no data is touched.
  - A trap on the error (fiber keys at the moment React threw) showed hydration stopping right after the header, at the page's `<main>` Suspense boundary, before the page chunk had always arrived.
  - One real server/phone difference was found and fixed on the way: **Home's desktop streak row** worked out "today" during render, so the exported page (built on another day) kept the build day's ring (`Home.tsx`, now only after hydration). Proof: weekday check fails on `main` (rings Tuesday on a Thursday), passes now.
  - So the phone can catch it: hydration errors are now saved as **auto reports** (note `auto: Minified React error #418…`, with route and build) in the device-local reports store. The listener is in `src/lib/reports.ts` (loaded before React hydrates; no bytes added per page) and `ClientEffects` saves them. Export them from Profile in Inspector Mode as usual.
  - 3 fresh-profile walks of `/` and `/lesson/u7-l2/` (Inspector on, clock +3 days, SW off/on/off): 0 occurrences each.
- New S4 (for 19.4): the desktop top-nav tabs (Path, Warmup, Exam, Lab, Tools, Codex) are 37 px tall at 1440 px (< 44 px).

## 6. Phase 19.6 (2026-12-16): performance + sound

| | before (main 5de00ac) | after (p19-6) |
|---|---|---|
| Precache, plain build | 885 files, 26.57 MB stored, 6.35 MB gzipped | 868 files, **17.31 MB stored, 5.01 MB gzipped** |
| Precache, base-path build | 26.6 MB | 868 files, 17.56 MB stored, 5.02 MB gzipped |
| One law stop (`index.html` + `index.txt`) | 33.9 KB + 19.6 KB | 20.5 KB + 8.4 KB |
| Lesson pages (172 files) | 4.50 MB | 2.28 MB |
| Law, all books | 13.35 MB | 6.90 MB |

Measured with the new read-only `node scripts/precache-size.mjs` (MiB, the same unit as build-sw).

What changed (no page address, store, service-worker or content change):
1. **One client boundary for the app frame.** `src/components/shell/AppShell.tsx` holds what `layout.tsx` placed one by one (providers, SVG defs, top bar, `<main>`, bottom nav, PWA register, effects, Inspector, toaster). Each client component in a server layout costs a ~0.6 KB reference row (its whole chunk list) in every page's inline payload and again in its `index.txt`; the server-rendered `<defs>` (5.4 KB) sat in the HTML, the inline payload and the `.txt`. Now one reference per page and the defs ship once, in a cached script. The HTML tree, and so the first paint, is the same (the defs are still server-rendered into every page).
2. **`/design-system/` out of production.** Route file renamed `page.sandbox.tsx`; `next.config.ts` adds the `sandbox.tsx` page extension only in `next dev` or with `STRATA_SANDBOX=1`. Removes the page (285 KB), its chunks and the Onest / Plus Jakarta font files from the precache.
3. **JetBrains Mono subsets.** `src/app/fonts/jetbrains-mono.css` (copied from the fontsource CSS) keeps latin, latin-ext and greek; cyrillic, cyrillic-ext and vietnamese are gone (no STRATA text uses those ranges; checked over `src/`).

Looked at, not changed: KaTeX fonts (0.25 MB, 20 woff2; Fraktur/Script/Caligraphic/Typewriter ~90 KB could go only with a hand-kept KaTeX CSS); the big content chunks (lesson and law data, 1.2 MB and 0.6 MB, shared by every page and needed offline).

## 7. Phase 19.7 (2026-12-16): final sweep

Design-reviewer over the whole app at 390×844 and 1440×900, light and dark (production build, service worker blocked). Clean: no horizontal overflow, no AA contrast failure, lesson CTA on screen, wrong-answer strip per §5.9, rank menu Backup & restore. One #418 in the sweep (`/lab/`, 1440 dark; not in 24 reloads): the known T2 race.

| # | Finding | DESIGN | Done |
|---|---|---|---|
| R1 | Law drill start card: text-style back link | §8, §2.4 | **fixed**: `tone-ghost` pill (`LawDrill.tsx`) |
| R2 | Codex sources: underlined links 17–37 px tall | §2.4, §4 | **fixed**: 44 px rows, external-link icon (`CodexLibrary.tsx`) |
| R3 | Law option "3 m." wraps, leaving "m." alone | §3 units | **fixed**: `nb()` in `cards/ui.tsx` joins number + unit symbol with a no-break space at render (content unchanged) |
| R4 | Home dots 28 × 44 hit area | §4, §7 | **fixed**: 44 × 44 |
| R5 | Rare #418 on `/lab/` | §7 | known T2 (production React race), logged as auto report on the device |
| R6 | Desktop Home glow has hard left/right edges | §4, §5.2 | **fixed**: side fade mask at ≥ 768 px (`globals.css`) |
| R7 | KaTeX sub/superscripts in sims and Codex render 12.6 px | §3, §5.6 | open: a sim-render change (needs audit:svg and screenshots) or a DESIGN exemption for subscripts; owner choice |
| R8 | Footer button moves ~9 px between screens | §5.9 | not reproduced: once the bar's spring settles the button bottom is 828 px (390) / 884 px (1440) on every state; the reviewer measured mid-animation |
| R9 | Law Path eyebrow wraps with an orphan "· Legislation" | §5.8b | **fixed**: "Paper A · Legislation" |
| R10 | Inspector banner takes two lines | §5.7 | open, Inspector only (low) |

Exam pages (for Phase 18): no Never List breach, overflow, console error or contrast failure on `/exam/` and `/exam/paper/a/`; a paper in progress was not reviewed.

Owner phone check: `docs/PHONE_CHECKLIST.md` (20 steps).
