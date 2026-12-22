---
name: sourced-flow
description: Convert a STRATA theory stage into a sourced, fact-checked ConceptFlow (research file, references, flow file, situation screens, validation, reviewers, commit). Use for every Phase 16+ lesson conversion and for every new "from-zero" lesson (Phase 21).
---

# Sourced-flow pipeline

Follow CLAUDE.md's CONTENT RULE, STATUTE GATE and COPYRIGHT sections throughout.

1. **Read the stage and its sim.** Open the theory stage in `src/content/units/<unit>.ts`, its sim in `src/content/sims/`, and the lesson's other stages. List the concepts the stage must teach, the hotspots (x/y are frozen) and the sim parameters and outputs usable for nudges.
2. **Fetch sources by tier.**
   - Tier 1 (Indian statutory): dgms.gov.in, indiacode.nic.in, cea.nic.in, labour.gov.in, and files in `sources/`.
     - The OSH (Central) Rules 2026 (G.S.R. 345(E), 08-05-2026) supersede the Mines Rules 1955, the Mines Rescue Rules 1985 and the MVTR 1966. Cite those three as historical only.
   - Tier 2 (owner's private library): books in the private repo `Binayak-Sahu/strata-library` or outside this repo, never committed here (`sources/private/` is gitignored).
     - Cite title + page; paraphrase only; at most one quote under 15 words per book per lesson.
   - Tier 2 (open academic): NIOSH/CDC (stacks.cdc.gov), Hoek's Corner (rocscience), NPTEL, open-access papers.
   - Tier 3: textbooks, listed only as "Further reading" and never cited for a claim.
   - Never use Scribd, SlideShare, blogs or coaching sites.
   - If a host is unreachable, drop those claims. If the host is blocked by the environment, propose adding it.
3. **Write `research/<lessonId>.md`.**
   - A sources table (id, document, URL, tier, licence).
   - A claims table (claim → ref → URL → verbatim excerpt < 15 words → page/section).
   - Derived arithmetic.
   - Disagreements and how they were resolved (statute beats academic, and academic beats everything else).
   - Dropped claims, and further reading.
   - Add every ref to `src/content/references.ts` (accessed date, tier, licence, where).
4. **Write the flow in `src/content/flows/<lessonId>.ts`** and attach it via `flow:` and `flowSummary:` on the stage, without reordering stages.
   - Open with a predict screen.
   - Explain the mechanism (WHY), ≤ 45 words per explain screen.
   - Include one misconception screen.
   - Include ≥ 1 situation screen. Vary the role across the unit. The scene (≤ 30 words; scene + options ≤ 80, the validator's caps) is framing; someone's `claim` is the wrong belief, and the deciding fact is sourced. Distractors match the correct option's length and tone.
   - Include ≥ 2 check screens, each option with its own `why`. Wrong-option `why`s must not reveal the right answer.
   - Add a nudge where a sim fits.
   - Add a 3-bullet `flowSummary` covering only what the flow taught.
   - Every screen carries `src` ids.
5. **Validate, then fact-check.**
   - Cache the source text:
     - public domain → `research/cache/<id>.txt`, committed;
     - copyrighted → `research/cache/private/<id>.txt`, gitignored; add the URL to `scripts/fetch-sources.mjs`.
   - Run `npm run validate`. It includes `verify-quotes`: every excerpt must be FOUND, and the run needs 0 errors. Then run the `fact-checker` agent on the lesson. Fix every PARTLY/UNSUPPORTED claim with sourced wording, or drop it. Append a fact-check summary to the research file.
6. **Once per run (not per lesson), run the `design-reviewer` agent** over all of that run's changes, and apply its top fixes.
7. **Commit** "sourced flow <lessonId>" with the session attribution lines. Add a row to the ROADMAP run log.

# From-zero lesson

The standard for every **new** lesson (approved by Bink, 2026-12-22). Follow the pipeline above, plus this section. Reference example: `u6-l8` "Bord & Pillar from Zero" (`src/content/flows/u6-l8.ts`, its entry in `src/content/units/u6.ts`, `research/u6-l8.md`). Read it before writing. The look of each piece is in DESIGN.md §5.17.

**Writing**
- The reader has never seen a mine. Use no mining word before it is explained on a screen or tappable on that screen. This includes titles, options and `why` texts, where words can't be tapped: explain them first.
- One idea per screen. Say why before what. Compare with everyday things ("like columns in a car park").
- 12 to 16 flow screens, about 15 minutes for the whole lesson (approved by Bink, 2026-12-22).
- Safety content is never simplified until it becomes wrong. If plain wording changes a rule's meaning, keep the longer wording.

**Pieces** (set `fromZero: true` on the lesson; the validator then requires those marked *)
- **Tap a word:** `terms` on a screen, entries in `src/content/glossary.ts` (≤ 20 words, sourced). Reuse an existing entry; never redefine a word.
- **Go deeper\*:** `deeper` on 2 or 3 explain screens (≤ 120 words each, sourced). No check may depend on it.
- **Explain it back\*:** `viva` on the theory stage, 3 to 5 key points, each linked to the screen that teaches it.
- **See it on shift\*:** `shiftTask` on the lesson: something to look at, why, and the safety line. It must never ask him to enter a place he is not authorised to be in, or to slow the work.

**Placement:** from-zero lessons come first in their unit, before the older lessons. `fromZero` keeps them from locking an older lesson or the boss (`src/lib/progress.ts`). Never change an existing lesson id, stage order or stage count.

**The fictional mine**
- Scenes are set in the mine in `src/content/mine.ts`. Its facts live only there: import them, never retype a number in a lesson.
- A new mine or place needs a name checked against real mines. Its numbers must sit inside the legal limits in `statutes.ts`.

**Sourcing**
- **For any work procedure, source the ORDER of the steps, not only the steps.** If the order can't be sourced, do not imply one: no "then", no numbered list, no "after that". (Learned on the face cycle of `u6-l8`.)
- A preprint is never the only source for a claim.
- After any fix made from a fact-check, send the changed claims back to the `fact-checker` before merging.
