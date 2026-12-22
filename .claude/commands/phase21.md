---
description: Phase 21 "Mining from Zero" — run the next unchecked run of the Phase 21 checklist (one run, report, stop)
argument-hint: "[owner notes for this run, e.g. an answer to an open decision]"
---

PHASE 21 — MINING FROM ZERO. One invocation = the next unchecked run of the "Phase 21 checklist" in ROADMAP.md. Do that one run, report, then **stop**.

Owner notes for this run (may be empty): $ARGUMENTS

**Goal (Bink):** a mining graduate's knowledge from this app, without reading textbooks. He is strong in numericals and weak in theory.
**Format:** approved by Bink on 2026-12-22 after he used the whole of `u6-l8` (no word was unclear; he used "Go deeper"). It is the standard for every new lesson: `.claude/skills/sourced-flow/SKILL.md` "From-zero lesson", DESIGN.md §5.17.
**Length:** about 15 minutes per from-zero lesson (approved by Bink, 2026-12-22).

## 0. Start
- Run `date`. `git fetch origin`, then branch from the latest `main` (the session's own branch, else `p21-<run>`).
- Read: CLAUDE.md, DESIGN.md, ROADMAP.md (Phase 21, its open decisions, Run log), the `sourced-flow` skill, `src/content/flows/u6-l8.ts`, `src/content/mine.ts`, `src/content/glossary.ts`.
- The private repo `Binayak-Sahu/strata-library` is a **read-only** source. Never copy its files into this repo.
- Run `npm run fetch:sources` in a fresh container, so private quotes can be checked.
- If this file conflicts with CLAUDE.md, tell Bink.

## 1. The checklist (tick it in ROADMAP.md)
- [ ] **21.0 Foundation** (no new lessons)
- [ ] **21.1 Lessons 1 and 2**
- [ ] **21.2 Lessons 3 and 4**
- [ ] **21.3 Lessons 5 and 6**
- [ ] **21.4 Lessons 7 and 8**
- [ ] **21.5 Unit check**

## 2. The runs

### 21.0 Foundation
- **A. Source quotes on the live site.** The deploy runs `npm run validate` without the private source texts, so their quotes vanished from the live app. `scripts/verify-quotes.ts`: when a source text is missing, keep a quote only if the committed `excerpts.gen.ts` has the identical excerpt for the same lesson, reference and location; count it as "kept from the last verified run", apart from FOUND. A new or changed quote stays skipped and is listed. Prove both on a clean clone.
- **B. Make the format a rule:** the skill section, DESIGN.md §5.17 "approved 2026-12-22, standard for new lessons", and the validator (a `fromZero` lesson needs a viva, a shift task with its safety line, and at least one "Go deeper").
- **C. Beginners start at the beginning:** `u6-l8` first in Unit 6, the new Unit 0 lessons before `u0-l1`. Check whether progress, spaced repetition, sync, exam tags and coverage depend on a lesson's position or only on its id and stage index. Only ids: move them, and show with a seeded progress file that nothing is lost or re-locked. Anything on position: stop and give the options.
- **D. Clutter, report only:** what `.agents/skills/design-taste-frontend` holds, what is used, what could go. Update the outdated numbers in the README. Delete nothing.

### 21.1 to 21.4 — Unit 0, "Mining from Zero"
Two lessons per run, ids `u0-l2` to `u0-l9`, in this order. Drop or change any point that can't be sourced, and say so.

| # | Id | Lesson | After it, Bink can explain |
|---|---|---|---|
| 1 | `u0-l2` | What is a mine? | The life of a mine: finding, planning, opening, working, closing |
| 2 | `u0-l3` | Coal, seams and rock layers | How coal formed, why it lies in layers, what dip, faults and overburden are |
| 3 | `u0-l4` | Opencast or underground? | How depth, seam thickness and overburden decide the method; what stripping ratio means |
| 4 | `u0-l5` | An opencast mine from zero | Benches, haul roads, dumpers, shovels, dumps, and the order of work |
| 5 | `u0-l6` | The way in | Shafts, inclines and drifts; why two ways out are needed |
| 6 | `u0-l7` | Air, gas and water | Why people can't work below without airflow; what firedamp is; where water comes from |
| 7 | `u0-l8` | Who does what | Mining sirdar, overman, surveyor, assistant manager, manager, and the inspectorate |
| 8 | `u0-l9` | The life of one tonne of coal | From the face to the siding: cut, load, haul, crush, store, despatch |

Rules for these lessons:
- **Placement** (Bink, 2026-12-22): before `u0-l1`, in the order above, each with `fromZero: true`, so they never lock `u0-l1` or the boss.
- **Same mine.** Kanheri Colliery is underground only, so invent a neighbouring fictional opencast mine for lessons 3, 4 and 8. Check that its name is not a real mine, and add its facts to `src/content/mine.ts`.
- Reuse existing sims where they fit. At most one new simple picture or sim per lesson, under DESIGN.md §5.6.
- Teach the idea, not the calculation: at most one small sum per lesson.
- Do not repeat what later lessons teach. End each lesson by pointing to the lesson that goes deeper.
- Reuse glossary words. Never redefine a word that exists.
- Never simplify safety content until it becomes wrong. If plain wording changes a rule's meaning, keep the longer wording.
- **Law:** only from `sources/` and `statutes.ts`. New statutory numbers go through the statute gate. **Kaku is never a source for law.** Duties of officials come from CMR 2017.
- **Other sources:** NPTEL, NIOSH, US Bureau of Mines, Ministry of Coal, Coal Controller, Geological Survey of India, DGMS. Where a US practice differs from an Indian one, say so or leave it out.
- **Deshmukh and R.D. Singh are not in the library yet.** Do not cite them or write from memory of them. Mark such claims "upgrade when Deshmukh is added".
- **Each run:** two lessons, both reviewer agents (`fact-checker` per lesson, `design-reviewer` once), all gates, merge as CLAUDE.md says, stop. After any fix made from a fact-check, send the changed claims back to the fact-checker before merging.
- **Stop and ask** if fewer than about 80 % of a lesson's points can be sourced.

### 21.5 Unit check
- Read the eight lessons in order as a beginner. List any word used before it is taught, any repeated idea, and any contradiction between lessons.
- Unit title, blurb and boss exam: **a proposal only**. Wait for Bink's yes.
- Update the coverage map and the README counts.

## 3. Must not, in this phase
- Edit other lessons, or change stage order, stores, sync schema, the service worker or statute wordings.
- Add dependencies.
- Build the hidden Management stops or rebuild Unit 10. Those come next.
- Generated files: regenerate, never hand-edit; if one shrinks versus `main`, stop and diff.

## 4. Gates
All of CLAUDE.md's gates. Also: `excerpts.gen.ts` must not lose quotes versus `main`, and `npm run validate` must list no "NOT VERIFIED" quote before a merge.

## 5. Report format, every run
Short, in plain English. Bink has no coding background.
1. The exact live links to open on his phone, with the screen numbers that are new or changed.
2. **3 to 5 plain checks he can do on his phone in 5 minutes.** For each: what he should see if it is right, and what he would see if it is wrong.
3. What could not be sourced, or was left out.
4. Anything changed from this prompt, and why.
5. Gate results in one line, or the failures in detail.

Tick the checklist, add a Run log row, then stop.
