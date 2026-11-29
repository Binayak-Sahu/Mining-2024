---
description: Phase 16 deep theory — run the next 4–5 items of the Phase 16 queue through the sourced-flow pipeline
argument-hint: "[owner notes for this run, e.g. approved G1–G8]"
---

PHASE 16 — DEEP THEORY. One run = the next 4–5 items from the Phase 16 queue.

Owner notes for this run (may be empty): $ARGUMENTS

## 0. Start
- Run `date`. Then: `git fetch origin && git checkout main && git pull`. Work on a new branch `p16-run-<N>` from latest main (N = next number after the last Phase 16 row in the ROADMAP run log). If main does not contain coverage/MAP.md, STOP and tell me.
- Read, in this order: CLAUDE.md, DESIGN.md, ROADMAP.md (Owner decisions, Statute gate, Sources policy, Phase 16, Phase 16 queue, Run log), coverage/MAP.md (Lines per unit + Ranked gap list), .claude/skills/sourced-flow/SKILL.md, and one finished example end to end: research/u7-l2.md + src/content/flows/u7-l2.ts.

## 1. Statute approvals (only if the owner notes above approve something)
- If the owner notes approve statute-gate entries (e.g. "approved G1–G8"), apply exactly those entries to src/content/statutes.ts, one commit each ("statute gate: apply G1"), before any lesson work, and move them from "Statute gate: pending" to an "Applied" list in ROADMAP with the date. Entries the notes hold back stay pending.
- Without an explicit approval in the owner notes, never edit statutes.ts.

## 2. One-time carry-overs (check each; skip once done)
- **Legacy backfill:** if any of research/u7-l1.md … research/u7-l5.md lacks a "Legacy text reconciled" section, apply rule 4.A below to those lessons first (no new flows for them). This counts as one queue item for the run.
- **Fan stall claim:** if research/u7-l3.md has no "Stall source search" note, search public-domain US Bureau of Mines / NIOSH documents on stacks.cdc.gov for the claim that the fan stall zone lies left of the pressure peak on the fan characteristic. If found and verified (quote FOUND), add it back to u7-l3's flow and hotspot; either way, record the outcome in a "Stall source search" note.

## 3. The queue
- ROADMAP.md holds the "Phase 16 queue" checklist (built in run 1). Take the next 4–5 unchecked items, in order (fewer if the carry-overs above took time). Never skip ahead unless an item is blocked; then mark it [blocked: reason] and take the next.
- Unit order (all three papers, owner default): U7 → U6 → U5 → U4 → U3 → U2 → U1 → U9 → U8. U10 is EXCLUDED: Phase 17 turns it into an overview. Never touch u10.ts or U10 gap rows.
- Gap items: "screens in <lesson>" = new screens/stage appended at the end of that lesson's stage list; "new lesson" = appended at the end of the unit. Nothing existing moves.

## 4. Each item: run the sourced-flow skill exactly, steps 1–7
Non-negotiables on top of the skill:
- CONTENT RULE: every fact from a source fetched this session or in sources/. No source → drop the claim. Never fill from memory. Precedence: statute > academic > rest.
- Use the Tier 1 files already in sources/ first (CMR 2017, OSH Code 2020, OSH (Central) Rules 2026, DGMS circulars 2018–2024, Gazette notifications, CBT notification). Mines Rules 1955, Mines Rescue Rules 1985, MVTR 1966 = historical only.
- Theory and depth over maths: explain mechanisms (WHY), field consequences and failure modes. Maths only as optional Bonus.
- Situation screens: ≥ 1 per flow; vary the role across the unit (Manager, Overman, Ventilation Officer, Safety Officer, Surveyor, Engineer, Mining Sirdar…). Scene may be invented; the deciding fact must be sourced. Correct option not predictable by position or length.
- STATUTE GATE: flows may state only statutory numbers/citations already in statutes.ts. Anything new or different → add to "Statute gate: pending" in ROADMAP (old → new, source, location) and write the screen without that number. Never edit statutes.ts (except approved entries, section 1).
- Gap "new lesson": a theory stage with a ConceptFlow. Reuse an existing sim only if it truly fits; otherwise no sim. Do NOT create new sims in Phase 16. List "would benefit from a sim" in the report.
- COPYRIGHT: paraphrase; ≤ 1 quote under 15 words per copyrighted source per lesson; copy no figures; never commit copyrighted text (use research/cache/private/ + fetch-sources.mjs).
- **4.A Legacy text (standing rule).** For every item you convert, also reconcile that stage's older text with the new flow: drawer/briefing body, Codex card, hotspot `body` text (x/y stay frozen), and checks outside the flow. Each claim there must be (1) backed by a ref in the lesson's research file, (2) reworded to match the sourced flow, or (3) removed. Statutory numbers stay only if already in statutes.ts. Record it in the research file under "Legacy text reconciled" (kept / reworded / removed, one line each).

## 5. Must not touch
- src/content/statutes.ts (except section 1), src/content/units/u10.ts, sources/code-underground/, Tools, CodexLibrary component code, src/lib/exam.ts (Phase 17 territory).
- Stage order/count of existing stages (append only), hotspot x/y, sim geometry, progress/prefs store names and versions, sync schema 2, public/sw.js, scripts/build-sw.mjs, basePath handling, Inspector logic. Add no dependencies.
- src/content/excerpts.gen.ts: never hand-edit; it regenerates via `npm run validate`. If it SHRINKS versus main, stop and diff it before committing.
- This file (.claude/commands/phase16.md): don't edit it.

## 6. Gates (per lesson commit, full set before push)
1. `npm run validate` — 0 errors, every excerpt FOUND
2. `npx tsc --noEmit`
3. `npm run lint`
4. `NEXT_PUBLIC_BASE_PATH=/Mining-2024 npm run build`
5. `audit:svg` only if a sim render changed (should not happen this phase)
6. Playwright 390×844 light + dark, walking each new flow start to finish: 0 console errors, no horizontal overflow, CTA visible; then the touch suite (`npm run test:touch -- http://localhost:4310`)
7. Inspector: saved progress byte-identical after sandbox play
Fact-checker agent per lesson (fix or drop every PARTLY/UNSUPPORTED). Design-reviewer agent once at the end of the run; apply its top fixes.
Commit per lesson: "sourced flow <id>". Tick its queue box. If main moved during the run, merge it in and re-run every gate on the merged tree. If all gates pass, merge the run branch into main and push. If any gate fails, push only the branch and record what's broken in ROADMAP.

## 7. Stop and ask me when
- A source host is blocked by the network allowlist or times out twice (name the exact URL; I'll download it from my browser).
- Sources disagree in a way the precedence rule doesn't settle.
- An item seems to need a new sim, a stage reorder, or a statute value change to make sense.
- Fewer than 3 sourced claims can be found for an item (don't pad it; mark it blocked).

## 8. Final report (plain English, for a non-coder)
- Run date/time; items converted (ids + one-line "what it now teaches").
- Per item: claims kept / dropped, fact-check result, sources used (tier), legacy text kept / reworded / removed.
- Gates: each one pass/fail; what was NOT verified and why.
- Statute gate: entries applied this run; new entries added — what I need to approve.
- Blocked items and what I must fetch or decide.
- What I should phone-check (exact lesson + screen).
- Queue progress: X of Y done; the next 4–5 items.
Add a Run log row in ROADMAP. Then stop — I'll /clear before the next run.
