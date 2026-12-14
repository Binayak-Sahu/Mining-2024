---
description: Phase 19 real-phone polish — run the next sub-phase of the Phase 19 checklist (triage first)
argument-hint: "[owner notes for this run, e.g. new reports uploaded / sound decision / skip an item]"
---

PHASE 19 — REAL-PHONE POLISH. One run = the next unchecked sub-phase of the "Phase 19 checklist" in ROADMAP.md.

Owner notes for this run (may be empty): $ARGUMENTS

## 0. Start
- Run `date`. `git fetch origin && git checkout main && git pull`. New branch `p19-<subphase>` from latest main.
- Read: CLAUDE.md, DESIGN.md, ROADMAP.md (Phase 19, carried items from 14/14.5/15.5, the React #418 note, Run log), docs/sim-redraw.md, src/lib/reports.ts.
- **Owner reports:** Report exports from the app (Profile → reports → export, file `strata-reports-<date>.json`) are uploaded by the owner to `reports/inbox/`. Read every file there. Each report has route, lessonId, stageIndex, screenIndex, viewport, userAgent, build and the owner's note.
- If ROADMAP has no "Phase 19 checklist", 19.0 creates it.
- Phase 18 may be running in parallel (`p18-*` branches, /phase18). It owns the exam pages, src/lib/exam.ts, statutes.ts and `strata-exam-v1`. Phase 19 does not edit those; report exam bugs into the triage list as "for Phase 18". Always merge latest main and re-run every gate before pushing.

## 1. The checklist (19.0 writes it; split rows that won't fit one context window)
- [ ] **19.0 Triage** (Opus) — no app changes; stop for owner approval.
- [ ] **19.1 Crash and trust fixes** (Opus): React #418 hydration mismatch traced and fixed; any report that loses progress, blocks a lesson, or shows wrong content.
- [ ] **19.2 Owner-report fixes** (Sonnet): the remaining reports, in triage order (19.2a, 19.2b… as needed).
- [ ] **19.3 Sim label floor** (Sonnet): per-sim layout so every sim label renders ≥ 11 viewBox units (DESIGN §5.6d) — about 10 sims per run (19.3a…); u8-bowditch (last unsure sim) included.
- [ ] **19.4 Interaction polish** (Sonnet): compact wrong-answer strip (tap another option directly, no "Try again" tap); switch-track visual for Profile toggles; 44 px Stage Jumper/Refill pills; validator rule for role variety once a unit has ≥ 2 situations.
- [ ] **19.5 Word caps** (Sonnet): situation scene ≤ 25 words, whole situation screen ≤ 65, `why` ≤ 25 — trims only; validator rules; fact-checker on every touched lesson. Law flows keep their owner-approved 60-word situations.
- [ ] **19.6 Performance + sound** (Opus): precache ≤ 10 MB; sound decision applied.
- [ ] **19.7 Final sweep** (Opus): design-reviewer across the whole app; owner phone checklist.

## 2. Sub-phase details

### 19.0 Triage (no edits to src/)
- Measure first: current precache size and file count (build, then read out/precache.json), the largest precached files, the count of sim labels under 11 units (audit script), situation screens over the word caps, and how often React #418 appears in a 390×844 walk.
- Reproduce each report at its viewport on its route/lesson/stage/screen (Playwright). Note: reproduced / not reproduced / already fixed on main.
- Write `docs/PHASE19_TRIAGE.md`: every item (reports + carried items) with severity — **S1** data loss or crash, **S2** blocks learning or wrong content, **S3** looks broken, **S4** polish — the likely cause, which sub-phase fixes it, and screenshots under `.audit/p19/` (local).
- Update the checklist with the real sub-phase sizes. STOP and report.

### 19.1 Crash and trust fixes
- React #418: find the exact component that renders differently on the server export and the client (dates, `localStorage`, `Math.random`, `masterUnlock`, family/theme boot script are the usual suspects). Fix the cause; don't silence the warning. Prove it: 3 fresh-profile walks of `/` and `/lesson/u7-l2/` with 0 occurrences.
- S1/S2 reports: fix each with a regression test in the touch suite or a Playwright check.

### 19.2 Owner-report fixes
- In triage order. One commit per report, message names the report id. Mark each report "fixed in <commit>" in docs/PHASE19_TRIAGE.md; move fixed report files to `reports/done/`.

### 19.3 Sim label floor
- Per sim: move or resize labels, widen the viewBox height if needed (per-sim viewBox is allowed by DESIGN v3), never change params, maths, readouts or the lesson objective. Hotspot x/y: only if a roadmap step allows — this one does, for label-collision moves only; update the lesson hotspot to the same point on the drawing and say so.
- Gates for every sim touched: `audit:svg` 0/0/0/0, `audit:sim` 0 findings, `test:golden` identical values, screenshot at 390 px light + dark. Update docs/sim-redraw.md.

### 19.4 Interaction polish
- Follow DESIGN.md exactly (springs, 44 px targets, no layout shift on feedback). Show each change in the `/design-system` sandbox first, then production, in the same run.
- The compact wrong-answer strip must keep the `why` for the tapped wrong option readable and must not change hearts/XP rules.

### 19.5 Word caps
- Trim wording only; never drop the sourced fact that decides the answer; keep option length balance and the shuffle rule. Quote check + fact-checker on every touched lesson. Record trims in each lesson's research file.

### 19.6 Performance + sound
- Precache ≤ 10 MB without touching `public/sw.js` or `scripts/build-sw.mjs`: remove what out/ doesn't need (e.g. sandbox-only fonts Onest/Plus Jakarta from production, unused JetBrains Mono if sims no longer name it, oversized images), and lazy-load big data only if it stays available offline after first use. If the budget can't be met without a service-worker change, STOP and propose it (the owner approves SW changes).
- Sound: apply the owner's decision from the notes (keep the synth, or a CC0 pack — CC0 only, credited, size counted in the budget). If no decision is in the notes, ask in the report and skip.

### 19.7 Final sweep
- design-reviewer agent over the whole app at 390×844 and 1440×900, light + dark; apply its top fixes.
- Write `docs/PHONE_CHECKLIST.md`: 15–20 exact taps for the owner to do on his phone (install, offline, one lesson, one law stop, one exam paper, backup/restore, Repair app), each with what "pass" looks like.

## 3. Must not touch
- Store names/versions/shapes (`strata-progress-v1` v2, `strata-prefs` v1, `strata-law-v1`, `strata-exam-v1`), sync/export schema 2; `public/sw.js`, `scripts/build-sw.mjs`; basePath; Inspector logic; statutes.ts; stage order/count; sim params, maths and readouts; Phase 18 territory (above). No new dependencies without asking.
- Never add or change knowledge while polishing: trims and layout only. Generated files: regenerate, never hand-edit; if one shrinks versus main, stop and diff (run `npm run fetch:sources` first in a fresh container).

## 4. Gates (CLAUDE.md, plus)
1. `npm run validate` 0 errors · 2. `npx tsc --noEmit` · 3. `npm run lint` · 4. `NEXT_PUBLIC_BASE_PATH=/Mining-2024 npm run build` · 5. `audit:svg` 0/0/0/0 + `audit:sim` + `test:golden` if any sim changed · 6. Playwright 390×844 and 1440×900, light + dark, on every screen touched: 0 console errors, no overflow, CTA visible, ≥ 44 px targets; touch suite · 7. Inspector byte-identical · 8. Offline check after one online load · 9. Precache size reported every run (must not grow by more than 100 KB without saying why).
Design-reviewer once per UI sub-phase. Merge latest main, re-run gates, merge to main, push.

## 5. Stop and ask when
- 19.0 is done (always).
- A fix needs a service-worker change, a store change, a new dependency, or a content (knowledge) change.
- A report can't be reproduced after two tries (ask the owner for a screen recording or a fresh report).

## 6. Final report (plain English, for a non-coder)
Run date/time; sub-phase done; what changed that I will notice on my phone; reports fixed / not reproduced / still open; precache size; gates pass/fail and what was NOT verified; decisions I must make; exact screens to phone-check; checklist progress and the next sub-phase + its model. Add a Run log row. Then stop — I'll /clear before the next run.
