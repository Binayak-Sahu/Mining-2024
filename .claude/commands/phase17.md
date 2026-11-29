---
description: Phase 17 Code Underground merge — run the next sub-phase of the Phase 17 checklist
argument-hint: "[owner notes for this run, e.g. plan approved / hosting answer / statute approvals]"
---

PHASE 17 — CODE UNDERGROUND MERGE. One run = the next unchecked sub-phase of the "Phase 17 checklist" in ROADMAP.md.

Owner notes for this run (may be empty): $ARGUMENTS

## 0. Start
- Run `date`. Then: `git fetch origin && git checkout main && git pull`. Work on a new branch `p17-<subphase>` from latest main.
- Read: CLAUDE.md, DESIGN.md, ROADMAP.md (Owner decisions, Statute gate, Phase 17, Phase 17 checklist, Run log), docs/PHASE17_PLAN.md if it exists, src/content/statutes.ts, src/content/units/u10.ts, src/lib/types.ts, src/lib/store.ts, src/lib/progress.ts, src/lib/exam.ts, src/components/pages/{UnitMap,CodexLibrary,Tools,Exam,Warmup}.tsx.
- **Phase 16 runs in parallel** on other branches (`p16-run-*`, command /phase16). They own `research/`, `src/content/flows/`, units u1–u9 and may append approved entries to statutes.ts. Phase 17 must not edit those. Before pushing, always merge latest main and re-run every gate on the merged tree.

## 1. What the source really is (measured 2026-11-29 — re-verify in 17.0, don't trust blindly)
`sources/code-underground/code-underground.html` is ~2 MB, almost all of it one JSON literal `const BOOKS = {…}` (~1.93 MB) inside the single `<script>`. NEVER read the file whole; inspect it only with scripts (node/python one-offs, `JSON.parse` of the extracted literal).
- `BOOK_ORDER = ["osh","cmr","rules","mgmt"]`.
- Each book: `id, title, short, unit, unitName, total, chapters{}, glossary{}, note, stops[]`, and `texts.sections{}` + `texts.extra{}` (exact Gazette text, an array of paragraphs per section). `rules` also has `skip[]/skipWhy`.
- Each stop: `ch, t (title), cam, tags (map labels), secs [section numbers], cards[{s cite, h heading, p body, n [[value,label]] numbers, ex example}], role, q, o[], a, w` (one situation per stop) and `qs[{role,q,o,a,w}]` (checks).
- Measured counts: osh 63 stops / 207 cards / 97 qs / 143 sections; cmr 118 / 352 / 242 / 260 regs; rules 45 / 104 / 123 / 186 rules; mgmt 31 / 91 / 135 / **no texts** (the Management book has no source text: owner decision 5 says re-source it). 555 of 754 cards exceed the 60-word law cap and must be split.
- Practice: `CALC` = 21 generated numeric problems (OMS, availability, standard time…), the "numbers drill". The strings "Reg 111" / "Reg 30" do NOT appear: find what the ROADMAP's "Reg 111 / Reg 30 calculators" actually are, or report that they don't exist.
- Storage in the old app: `localStorage` keys `cu-v3`, `cu-practice` (legacy `osh-tour-v2`).

**Owner decisions for Phase 17 (2026-11-29):**
- **No progress importer.** Code Underground only ever ran as a Claude artifact and a local HTML file, never on a website, so its progress can't be read. The owner starts the law books from the first stop. Drop the importer from the ROADMAP's Phase 17 B list and say why.
- **Management book: Claude decides and does it.** Keep it hidden from learners until its stops are re-sourced in 17D; each stop appears once it is sourced.

## 2. The checklist (create in 17.0, reuse after)
If ROADMAP.md has no "Phase 17 checklist", 17.0 creates it with these sub-phases (17.0 may split any that won't fit one context window, e.g. 17B1a/17B1b):
- [ ] **17.0 Audit + plan** — no app changes.
- [ ] **17A Data** — extractor, generated law JSON, validator rules.
- [ ] **17B1 Law track + law player** — the books on the map, stops playing as flows.
- [ ] **17B2 Law Library** — Codex: exact Gazette text, search, tap-to-define glossary.
- [ ] **17B3 Practice** — numbers drill → SRS, calculators into Tools, Legislation paper in the exam.
- [ ] **17C Statutes + U10** — reconcile statutes.ts, re-point Mines Act citations, U10 becomes an overview.
- [ ] **17D Management book** — re-source through the sourced-flow pipeline.
Each run: do the next unchecked sub-phase only. Tick it when merged.
Intended model per sub-phase (the owner picks it when opening the session; mention in the report if the next one should differ): 17.0 Opus · 17A Opus · 17B1 Opus · 17B2 Sonnet · 17B3 Sonnet · 17C Opus · 17D Sonnet.

## 3. Sub-phase details

### 17.0 Audit + plan (no edits to src/; Opus)
Write `docs/PHASE17_PLAN.md` and the checklist, then STOP for owner approval. The plan contains:
1. Verified data map: every entity and count per book (confirm or correct section 1).
2. Target shape: `src/content/law/<book>.json` (generated, lazy-loaded with dynamic import or fetch under the base path; precached automatically by build-sw.mjs since it lists all of out/ — confirm, don't edit it), TypeScript types, and how a stop maps to a law flow: situation → situation screen; each card → explain screen(s) split at sentence boundaries, never reworded, ≤ 60 words, cite `s` kept on every screen, `n` numbers as a numbers strip, `ex` as an example line; qs → check screens. Law flows are exempt from the misconception rule. Answer order must still pass the ≤ 40 %-per-slot shuffle rule (shuffle deterministically; never change wording).
3. Map design: how the Law track sits on UnitMap in STRATA's map language (DESIGN.md), with animated, interactive stops (motion springs from DESIGN.md, reduced-motion fallback). Describe it; build nothing.
4. Storage: a NEW separate store (e.g. `strata-law-v1`, version 1) for law progress and law SRS. Do not change `strata-progress-v1` or `strata-prefs`. Explain how Warmup/Home read both. If anything forces a write into the main progress store, list it as a question.
5. No importer (owner decision). Confirm nothing in STRATA reads the old `cu-*` keys.
6. Trust: the cards are the owner's earlier paraphrases, not Gazette text. Plan a scripted check: every card's `s` cite resolves to a section in `texts`; every number in a card (`p` and `n`) appears in its cited section's text (normalised); mismatches listed, not auto-fixed. Plan a fact-checker sample per book.
7. The Mines Act citation inventory (ROADMAP says 10; grep shows ~11 lines in src/): every one with file:line and the proposed OSH Code 2020 / OSH (Central) Rules 2026 replacement, for the statute gate. Apply nothing.
8. Management book plan for 17D (decided: hidden until sourced): map each of the 31 mgmt stops to G.S.R. 910(E) paper (a) Mine Management syllabus lines in coverage/MAP.md, and to any Phase 16 queue items on the same lines (`g-mgmt-org`, `g-production-mgmt` in u9). Propose which open Tier 2 sources can carry each stop (e.g. NPTEL management courses, open textbooks, DGMS circulars for safety management), so 17D has a source per stop. Stops with no reachable source are listed, not padded.
9. Run estimate per sub-phase; split any that won't fit one context window.
End with the questions the owner must answer before 17A.

### 17A Data (only after owner notes say the plan is approved)
- `scripts/extract-law.mjs`: parse the BOOKS literal, write `src/content/law/<book>.json` deterministically (stable key order). Mark generated files in a header field and in CLAUDE.md's generated-files note. Re-running must produce byte-identical output.
- Splitting: sentence-boundary split only; a single sentence over 60 words stays whole and is listed. Text must be byte-identical to the source after joining the pieces (assert it).
- Extend `scripts/validate-content.ts` (via `npm run validate`): counts match the source; every cite resolves; the numbers check from plan item 6 (report as warnings with a list; 0 errors required for structure); shuffle rule passes; no empty screens.
- Management book: extract but flag `sourced: false`; nothing user-facing yet.
- No UI in 17A.

### 17B1 Law track + law player
- The Law track on the map (per the approved plan), one book at a time if needed; each stop opens a law flow built from 17A data and played by the existing ConceptFlow player (extend it, don't fork it). Section cite on every screen; a "Read the law" link to the Law Library section.
- Progress only through the new law store.
- Visual: both themes, 390×844 and 1440×900; reduced motion respected.

### 17B2 Law Library (Codex)
- Exact Gazette text per section/regulation/rule from `texts`, chapter index, search across all three sourced books, tap-to-define glossary (the books' `glossary`), "mine lens" filter if the plan keeps it, deep links from law flows. Source line per book (Gazette number + date) from sources/.

### 17B3 Practice
- Numbers drill (`CALC` generators, plus the `n` numbers in cards) → SRS items in the law store, surfaced in Warmup.
- Calculators into Tools (whatever 17.0 found the "Reg 111 / Reg 30" calculators to be).
- A "Legislation" paper mode in the exam simulator using law qs (don't change existing paper modes' behaviour).

### 17C Statutes + U10
- Apply only statute-gate entries the owner notes approve. Re-point the Mines Act citations as approved. Merge latest main first: Phase 16 may have appended entries to statutes.ts.
- U10 becomes an overview that links into the law books (owner decision 6). Its existing stages keep their order and count (SRS keys depend on it): change their content and add links, never delete or reorder stages.

### 17D Management book
- Re-source each of the 31 mgmt stops through `.claude/skills/sourced-flow/SKILL.md`, using the source plan from 17.0 item 8 (4–5 stops per run; add "17D.1, 17D.2 …" rows to the checklist). The old card text is a guide to what to teach, never a source: every claim needs a fetched source, and unsourced claims are dropped. This is general management theory, not statute, so the normal content rules apply (misconception screen included).
- A stop becomes visible only once sourced; the rest stay hidden.
- If a Phase 16 u9 gap lesson already teaches the same syllabus line, link to it instead of duplicating; if it is still in the Phase 16 queue, do the stop here and mark that queue item "covered by 17D <stop id>" in ROADMAP (only that line).

## 4. Must not touch (all sub-phases)
- Phase 16 territory: `src/content/flows/` and research files of Phase 16 lessons, units u1–u9, the Phase 16 queue (except 17D's "covered by" note). 17D adds its own `research/mgmt-*.md` files.
- Progress/prefs store names and versions (`strata-progress-v1` v2, `strata-prefs` v1), sync/export schema 2, `public/sw.js`, `scripts/build-sw.mjs`, basePath handling, sim geometry/hotspot x/y, Inspector logic, existing exam paper modes. Add no dependencies without asking.
- statutes.ts until 17C, and then only approved entries.
- Never rewrite law wording: Gazette text and card text are copied, only split.
- `sources/code-underground/code-underground.html` itself, and this file.
- Generated files (`excerpts.gen.ts`, `src/content/law/*.json`): regenerate, never hand-edit; if one shrinks unexpectedly versus main, stop and diff.

## 5. Gates (before every commit that touches src/, full set before push)
1. `npm run validate` — 0 errors
2. `npx tsc --noEmit`
3. `npm run lint`
4. `NEXT_PUBLIC_BASE_PATH=/Mining-2024 npm run build` (law JSON must load under the base path)
5. `audit:svg` if any sim render changed
6. Playwright 390×844 and 1440×900, light + dark, walking every screen this sub-phase added: 0 console errors (except the known logged React #418, which must not increase), no horizontal overflow, CTA visible, ≥ 44 px touch targets; plus the touch suite (`npm run test:touch -- http://localhost:4310`)
7. Inspector: saved progress byte-identical after sandbox play
8. Offline check: after one online load, the law track and Law Library open with the network off.
Design-reviewer agent once per UI sub-phase; apply its top fixes. Commit per logical step. Merge latest main, re-run all gates, then merge into main and push. If any gate fails, push only the branch and record what's broken in ROADMAP.

## 6. Stop and ask me when
- 17.0 is done (always stop for plan approval).
- The data doesn't match section 1 in a way that changes the plan.
- Something needs a write to the main progress store, a new dependency, a service-worker change, or a stage reorder.
- A law text would need rewording to fit a rule (list it; don't reword).
- A sub-phase won't fit one context window (split it and stop at a clean point).

## 7. Final report (plain English, for a non-coder)
- Run date/time; sub-phase done; what I can now see or do in the app.
- Counts (stops, screens, checks, sections) vs the source.
- Gates: each pass/fail; what was NOT verified and why.
- Numbers-check mismatches and fact-check findings (if any).
- Statute gate: applied / newly proposed; what I must approve.
- Questions I must answer before the next sub-phase.
- What I should phone-check (exact screen).
- Checklist progress and the next sub-phase.
Add a Run log row in ROADMAP. Then stop — I'll /clear before the next run.
