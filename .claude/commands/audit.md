---
description: Course audit — finish the unchecked runs of the "Course audit" checklist in waves (reports only, changes no lesson), or audit one unit, fix approved findings, or write the summary
argument-hint: "[empty = all unchecked runs | u10 | fix A1 | summary]"
---

# /audit

Arguments for this run (may be empty): $ARGUMENTS

Usage:
- `/audit`: do every unchecked run in the checklist, in waves (Superfast mode below), then the summary, then stop
- `/audit u10`: audit that unit now
- `/audit fix A1`: fix the findings the owner has approved from that run
- `/audit summary`: combine all finished runs into one page

**Model:** Opus, for the lead and for every audit agent. If the session is not on Opus, say so and stop.

**An audit run changes no lesson, sim, statute or app code.** It only writes its report and ticks the checklist.

## Superfast mode
The general rules are in CLAUDE.md. For audits:

**The lead** (this session) plans the waves, checks the findings, ticks `ROADMAP.md`, commits and merges. It never hands these off.

**Audit agents**
- Up to 5 Opus subagents per wave, one whole unit (or one whole law book) each. Never split a unit: one reader must see every lesson in it, to catch contradictions.
- An agent follows this file from "Your role" to "Report", and writes only its own `docs/audit/<run>.md`. It does not run git, does not run commands that write into the repo (`npm run validate`, `build`, `extract:law`), and starts no agents of its own.
- It saves its report as it goes. It returns its Dangerous and Wrong findings, verdicts, Part 4 score, and what it could not verify.

**After each wave, the lead**
1. Opens the source itself for every Dangerous and Wrong finding. If the source does not support a finding, drop it, or lower its severity. Keep the id, and record the reason under "Lead check" in that report.
2. Looks for contradictions between units (and with earlier runs) and records them in `docs/audit/cross-unit.md`.
3. Ticks the rows, adds a run-log row and commits.

**Always**
- If `strata-library` is not attached, list what could not be checked.
- Accuracy beats speed. If usage is running out: save, commit, and say what is left.

## Your role
Be a strict DGMS examiner, an experienced Indian mine manager, and a good teacher. Your job is to find what is wrong or weak, not to confirm that the work is good. Do not invent findings to look thorough: "no problems found" is a valid result for a lesson.

## The owner
Bink wants a mining graduate's knowledge from this app, without reading textbooks. He is strong in numericals and weak in theory. He sits only paper (a) of the DGMS First Class exam (management, legislation, general safety). He has no coding background. He approved `u6-l8` as the standard, at about 15 minutes per lesson.

## Checklist
The ticks are kept in `ROADMAP.md` under "Course audit". This is the list of runs:
- A1: Unit 0 beginner lessons (`u0-l2` to `u0-l9`) and `u6-l8`
- A2: Unit 10 (safety and DGMS)
- A3: Management stops that are live (the whole Management law book as shown in the app)
- A4: Unit 7 (whole; A5 was its second half and is now part of A4)
- A6: Unit 6 (except `u6-l8`)
- A7: Unit 5
- A8: Unit 3
- A9a: Unit 1
- A9b: Unit 2
- A10: Unit 4 and `u0-l1`
- A11: Unit 8
- A12: Unit 9
- A13: Law books, one agent per book: A13a CMR 2017, A13b OSH Code 2020, A13c OSH (Central) Rules 2026. The Management book is A3
- A14: Whole-course summary

Never split a unit. If one is too long to finish, save the report, say which lessons are left, and carry on later rather than reading faster.

## Before judging
Read CLAUDE.md, the `sourced-flow` skill, `u6-l8` in full, and `docs/audit/` from earlier runs. Then read **every** lesson in the run completely, including quiz reasons, "Go deeper", viva, sims, tasks, boss exam and Codex, before writing the first finding.

## Part 1: Is it correct?
Look for what the fact-checker does not test:
1. Fictional mines, stories and pictures that break CMR 2017, the OSH Code 2020 or the OSH (Central) Rules 2026
2. Work steps in an unsafe or wrong order
3. Simple wording that changes a rule or hides an important exception
4. Law that has been replaced or amended. Check against `sources/`, including G.S.R. 640(E)
5. US, metal-mine or old practice presented as current Indian coal practice
6. Lessons that disagree with each other, with `statutes.ts` or with a law book
7. Questions where another option could also be right, or the reason does not match the answer
8. Formulas, sums, units, sim outputs and picture labels. Recalculate every worked number
9. Claims with no source, or a source that does not say it. Open the source for every safety-critical claim, and for at least five others in each lesson

Severity:
- **Dangerous:** following it could hurt someone
- **Wrong:** a fact, rule, number or answer is incorrect
- **Unclear:** could mislead a beginner

## Part 2: Does it teach well?
Compare each lesson with `u6-l8`. Mark each point Yes, Partly or No, with one line of evidence:
1. Starts from what a beginner knows; no unexplained mining word
2. Explains why before what
3. One idea per screen
4. The picture carries the idea, and is understandable by itself
5. Theory has real depth, not only a formula and a task
6. Practice tests understanding, not only calculation or memory
7. Uses a believable mine situation
8. Has tap-a-word, "Go deeper", "Explain it back" and "See it on shift"
9. Leads to the next lesson, and does not repeat another one
10. After it, a learner could explain the topic aloud

Then give one verdict:
- **Keep:** good as it is
- **Upgrade:** right content; add the missing pieces
- **Rebuild:** too thin, too fast or badly organised
- **Merge:** repeats another lesson (name it)

A lesson is not bad just because it is older or has maths. Judge what a learner would understand after it. Do not recommend work that would not change that.

## Part 3: What is missing?
For the unit as a whole, list the topics a mining graduate should know that it does not teach, or only mentions. Use `coverage/MAP.md` and the NITR syllabus in `sources/nitr/`. Mark which ones paper (a) needs.

## Part 4: After this unit, could I answer anything about it?
Part 3 finds missing topics. This part tests whether the topics that ARE there go deep enough.

1. **Write 20 oral-exam questions first,** before looking at the lessons again. Take them from the NITR syllabus, the DGMS syllabus (G.S.R. 910(E)) and the standard books' chapter lists, not from the lessons. Mix: 5 "what is it", 5 "why", 5 "how is it done, in order", 5 "what would you do if". For a beginner unit, pitch them at a first-week trainee; for the others, at a final-year mining graduate.
2. **Answer each using only what the unit teaches.** Do not use your own knowledge. Quote the lesson and screen that gives the answer.
3. Mark each: **Full** (a complete, confident answer), **Partial** (say what is missing), or **None**.
4. Check other units before marking None. If another unit teaches it, name the lesson and mark it "taught elsewhere".
5. Give a score, for example "Full 9, Partial 6, None 3, elsewhere 2", and one plain verdict:
   - **Enough:** a learner can explain the subject
   - **Enough to start:** knows the basics, but would struggle with follow-up questions
   - **Not enough**
6. For each Partial or None, say what fixes it: a "Go deeper" sheet, extra screens, or a new lesson.

Keep the 20 questions in the audit file. They become the unit's final viva later.

## Report
Save as you go to `docs/audit/<run>.md`, so nothing is lost if the session stops. Give every finding an id (A2-01, A2-02…) with: lesson and screen, what it says, what is right, source with regulation or page, severity, and suggested fix. List separately what you could not verify, and why.

This repo is public: do not paste long passages from the private books.

An agent stops here and returns its result to the lead. When all runs are done, the lead runs `/audit summary` and tells the owner, in plain English and short:
1. Every **dangerous** and **wrong** finding, with the live link and screen number
2. One table: lesson, verdict, main reason (point to the summary if it is long)
3. The Part 4 score and verdict of each unit
4. The most valuable improvements
5. What you could not verify
6. The ids you want approved for fixing, as one question

Then stop. Do not fix anything.

## /audit fix <run>
- Fix only ids the owner approved in chat. "Fix all wrong ones" counts for that severity in that run only.
- Follow CLAUDE.md and the `sourced-flow` skill. Source every changed claim. New or changed statute wording goes through the statute gate, even when approved here.
- Never change stage order, stage count, lesson ids or existing hotspot positions to make a fix. If a fix needs that, stop and explain.
- Superfast mode applies: up to 4 Sonnet subagents, one lesson each, in separate worktrees; only the lead edits shared files and merges, one merge at a time.
- Send every changed claim to the `fact-checker` agent, and send its fixes back to it. Then run all gates and merge as CLAUDE.md says.
- Mark each id Fixed, or Not fixed with the reason, in the audit file.
- **Upgrade** and **Rebuild** verdicts are not done here. They become a separate phase.

## /audit summary (A14)
One page: total findings by severity and how many are still open; every lesson with its verdict; the Part 4 score of every unit; topics missing across the course; and a build order for upgrades and rebuilds, with paper (a) topics first, and the reason for the order. Answer plainly: **if the owner finished this course today, what would a mining graduate know that he would not?**
