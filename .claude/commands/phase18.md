---
description: Phase 18 exam realism — run the next sub-phase of the Phase 18 checklist (statute review first)
argument-hint: "[owner notes for this run, e.g. approved batch A / route answer / assumption values]"
---

PHASE 18 — EXAM REALISM. One run = the next unchecked sub-phase of the "Phase 18 checklist" in ROADMAP.md.

Owner notes for this run (may be empty): $ARGUMENTS

## 0. Start
- Run `date`. `git fetch origin && git checkout main && git pull`. New branch `p18-<subphase>` from latest main.
- Read: CLAUDE.md, DESIGN.md, ROADMAP.md (Owner decisions, Statute gate: pending, Phase 18, Run log), coverage/MAP.md + coverage/map.json, src/lib/exam.ts, src/components/pages/Exam.tsx, src/app/exam/law/page.tsx, src/lib/law.ts, src/lib/store.ts, src/content/statutes.ts, and the Phase 18 notes in ROADMAP ("What the documents state").
- If ROADMAP has no "Phase 18 checklist", create it from section 2 and commit it alone. Also fix the stale phase table at the top of "## Phases" (16 and 17 are done; 18 in progress) in that same commit.

## 1. Facts this phase builds on (from sources/, already verified in ROADMAP Phase 18)
- Papers for the First Class Manager's Certificate (G.S.R. 910(E) §11.1): (a) Mine Management, Legislation and General Safety; (b) Winning and Working; (c) Mine Ventilation. Mining **degree** holders sit (a) only; diploma/other candidates sit (a), (b) and (c).
- Format (G.S.R. 555(E), 11-08-2021, supersedes 910(E) §2): each subject is one CBT of **3 hours**, **150 marks**, pass **≥ 50 % in each subject (75/150)**, objective MCQs, no oral.
- No candidate may leave the hall within one hour of the start (910(E) §9.6).
- **NOT in any source:** questions per paper, marks per question, negative marking. These become owner-editable settings, labelled on screen "Assumption — not stated in the DGMS notifications". Never present them as official.

## 2. The checklist
- [ ] **18.0 Statute review pack** (Opus) — no app changes; stop for owner approval.
- [ ] **18.1 Apply approved statutes + put the numbers back into lessons** (Sonnet)
- [ ] **18.2 Question pool audit + paper tagging** (Opus) — no UI.
- [ ] **18.3 DGMS paper simulator** (Opus)
- [ ] **18.4 Syllabus analytics + weak-spot practice** (Sonnet)
Each run: the next unchecked row only. Split a row (18.1a, 18.1b…) if it won't fit one context window, and stop at a clean point.

## 3. Sub-phase details

### 18.0 Statute review pack (no edits to src/)
Goal: the owner can approve 74+ pending entries in a few batches instead of one by one.
- For every pending entry (G1–G74, L1, L3, the `air-quantity` wording change, and any other row under "Statute gate: pending"), script-check the proposed rule against its cited source text in `sources/*.txt`: locate the cited reg/rule/section, and confirm every number in the proposed rule appears there.
- Write `docs/STATUTE_REVIEW.md`, grouped:
  - **Batch A — Gazette-backed, numbers verified** (source is CMR 2017, OSH Code 2020, OSH (Central) Rules 2026, a DGMS circular or another Gazette in sources/, and every number was found). Recommend approve.
  - **Batch B — Gazette-backed, needs a human look** (a number not found verbatim, a derived value, OCR text, or wording that goes beyond the source). Show the source sentence next to the proposed rule.
  - **Batch C — secondary source only** (NPTEL, textbook, paper; e.g. G54 coal grades, G56 mining-plan review). Recommend hold until the primary notification is in sources/, and name that notification.
  - **Blocked** — source not in sources/ (L3 is no longer blocked: G.S.R. 640(E) is in `sources/`).
  - Per entry: id, one-line rule, source + location, check result, lessons that currently teach it "without numbers" (from the research files / ROADMAP "used in" column).
- Also check: do any pending entries conflict with each other or with existing statutes.ts entries? List conflicts.
- Report the batch sizes and STOP. The owner answers in the next run's notes, e.g. "approved batch A; B: approve G9, G12, hold the rest; C: hold".

### 18.1 Apply approved statutes + numbers back into lessons
- Apply exactly the entries the owner notes approve to `src/content/statutes.ts` (new ids; never change existing ids, SRS keys depend on them), one commit per batch. Move them to an "Applied (date)" list in ROADMAP.
- For each lesson that taught an approved rule "without numbers", add the statutory number back into its flow screens/checks now that statutes.ts holds it. Wording only around the number; no new claims. Re-run validate (quote check) and the fact-checker agent on each touched lesson.
- Held/blocked entries stay pending, untouched.

### 18.2 Question pool audit + paper tagging (no UI)
Today `buildPool()` in src/lib/exam.ts only reads unit stages (predict, crisis, swipe, numeric, …). It ignores the 75+ sourced ConceptFlow checks and situations from Phase 16, the law-book qs (except /exam/law), and the sourced Management stops.
- Extend the pool (keep `buildPool()`'s existing items and ids unchanged; add new sources with new, stable ids):
  - ConceptFlow check and situation screens (sourced lessons only);
  - law-book questions and law situations (3 law books; their verified distractors);
  - sourced Management stops (17D) only; hidden stops stay out.
- Tag every item with: `paper` ("a" | "b" | "c", possibly several) and `lines` (syllabus line ids from coverage/map.json, via the lesson/stage/screen mapping). Items with no syllabus line are tagged "NITR-only" and excluded from DGMS papers.
- Quality filter for exam use: drop items whose correct option is unanswerable out of context (refers to "the sim", "this slider", "above"); list them.
- Write `docs/EXAM_POOL.md`: items per paper, per topic heading, per syllabus line; lines with 0 items; duplicates; the share of each paper's syllabus lines covered. Recommend the default questions per paper the pool can support **without** repeats within a paper, and how many distinct papers before repeats start.
- Add validator rules: every pool item has a paper tag, a stable id, and a valid answer index.
- Report and STOP if any paper has fewer than 100 usable items (owner decides: smaller papers or more content).

### 18.3 DGMS paper simulator
- Exam home: choose the route once (Degree: paper (a) only; Diploma/other: (a), (b), (c)) — saved in prefs via a NEW separate store `strata-exam-v1` (version 1), not strata-prefs. Keep the existing Quick exam and `/exam/law` working exactly as today.
- Paper mode per G.S.R. 555(E): one paper at a time, 3:00:00 timer, 150 marks, pass line 75 shown. Questions sampled across that paper's syllabus topics proportional to the number of syllabus lines per topic (lines are unweighted in the sources; say so in an info sheet).
- Settings sheet "Exam assumptions" with defaults from 18.2 (questions per paper, marks per question = 150 ÷ questions, negative marking default OFF), each labelled "Assumption — not stated in the DGMS notifications". Changing them only affects new attempts.
- Hall realism: submit is locked for the first 60 minutes (§9.6) with an "early finish (practice)" override; navigator grid (answered / marked for review / not visited), mark-for-review, resume after the app is closed (state in strata-exam-v1), auto-submit at 0:00.
- Result: score per paper, pass/fail against 75, time used, every question reviewable with its `why`/derivation and source cite; misses go to SRS through the existing Exam store action (no new writes into strata-progress-v1 beyond what that action already does).
- Mobile first: 390×844, ≥ 44 px targets, timer tabular-nums, no layout shift when an option is chosen.

### 18.4 Syllabus analytics + weak-spot practice
- Per attempt and across attempts: accuracy by paper → topic heading → syllabus line (from tags), shown as a heat list sorted weakest first; lines never seen marked "not yet tested".
- Trend per paper (last attempts vs pass line), time per question.
- "Practise my weak lines": a short focused set (e.g. 20 items) drawn from the weakest lines; and "Open the lesson" links per line.
- A readiness note per paper with an honest caveat (based on this app's pool, not DGMS's).
- Export/backup: include strata-exam-v1 in a separate "Exam history" backup file (schema 2 untouched), like the Law backup.

## 4. Must not touch
- `strata-progress-v1` / `strata-prefs` names, versions and shapes; sync/export schema 2; `strata-law-v1` shape (read only).
- Existing statutes.ts ids and values (only add approved entries); stage order/count; hotspot x/y and sim geometry; `public/sw.js`, `scripts/build-sw.mjs`; basePath; Inspector logic; existing exam ids and the Quick exam + `/exam/law` behaviour. No new dependencies without asking.
- Never present an assumption as a DGMS fact. Never add a statutory number that isn't in statutes.ts.
- Generated files (`excerpts.gen.ts`, `src/content/law/*`, law-check docs): regenerate only; if one shrinks versus main, stop and diff (an empty private cache in a fresh container shrinks excerpts.gen.ts: run `npm run fetch:sources` first).

## 5. Gates (CLAUDE.md, plus)
1. `npm run validate` 0 errors · 2. `npx tsc --noEmit` · 3. `npm run lint` · 4. `NEXT_PUBLIC_BASE_PATH=/Mining-2024 npm run build` · 5. audit:svg if a sim changed · 6. Playwright 390×844 and 1440×900, light + dark, walking every new screen (a full paper with a short test timer override, resume after reload, auto-submit, result, review): 0 console errors (the known React #418 must not increase), no overflow, CTA visible; touch suite · 7. Inspector byte-identical · 8. Offline: a paper starts and finishes with the network off.
Design-reviewer once per UI sub-phase (18.3, 18.4). Merge latest main, re-run gates, merge to main, push (CLAUDE.md "Always merge to main").

## 6. Stop and ask when
- 18.0 is done (always). 18.2 finds a paper under 100 usable items.
- A fact the paper needs is not in sources/ (do not guess; make it a labelled setting or ask).
- Anything needs a write into strata-progress-v1 beyond existing store actions, a service-worker change, or a new dependency.

## 7. Final report (plain English, for a non-coder)
Run date/time; sub-phase done; what I can now see or do; counts (entries per batch / pool items per paper / questions per paper); gates pass/fail and what was NOT verified; assumptions in force; decisions I must make; what to phone-check (exact screen); checklist progress and the next sub-phase + its model. Add a Run log row. Then stop — I'll /clear before the next run.
