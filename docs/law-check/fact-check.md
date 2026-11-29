# Law books: fact-checker findings (Phase 17A, 2026-11-29)

Hand-written record of the independent fact-checker runs (`.claude/agents/fact-checker.md`, briefed per book). The generated per-book lists are in `docs/law-check/<book>.md`.

Two checks per sourced book:
1. **Sample**: 10 stops per book, one from each tenth of the book (stratified by chapter order). Every card, situation and check is compared with the cited Gazette text in `sources/`. Verdicts: CORRECT / PARTLY / WRONG.
2. **Distractor rewrites** (owner decision Q3): each rewritten wrong option must still be wrong under the cited section. Verdicts: STILL-WRONG / AMBIGUOUS / PROBLEM.

## Results

| Book | Sample items | CORRECT | PARTLY | WRONG | Rewrites checked | Still wrong (first pass) | Fixed after review |
|---|---|---|---|---|---|---|---|
| OSH Code 2020 | 49 (10 stops) | 42 | 7 | 0 (0 %) | 61 | 59 | 2 |
| CMR 2017 | 59 (10 stops) | 59 | 0 | 0 (0 %) | 65 | 60 | 5 (+2 on the second pass) |
| OSH (Central) Rules 2026 | 58 (10 stops) | 57 | 1 | 0 (0 %) | 66 | 59 | 7 (+1 on the second pass) |

The WRONG rate is 0 % in every book, well under the 5 % threshold set in the plan, so 17B1 is not held for any book.

Sample stops:
- osh: the-people-the-code-talks-about, owner-agent-and-manager-of-a-mine, standards-research-surveys-statistics, annual-leave-with-wages, women-at-work, film-tv-and-web-sets, building-sites, records-and-false-documents, age-burden-and-licences, mine-bye-laws.
- cmr: opening-returns-closing, engineers-overmen-surveyors, abandonment-plans-and-checks, haulage-roads-and-runaways, depillaring, classifying-gassy-seams, danger-from-surface-water, contraband-and-relighting, end-of-shift-and-explosive-rules, personal-protective-equipment.
- rules: mine-notices-and-appointment-letters, safety-committee-in-mines, washing-bathing-lockers, ambulance-room-and-shelters, registers-and-returns, manager-qualifications, exempt-from-hours, rescue-readiness-at-the-mine, training-scheme, penalty-enquiry.

### PARTLY cards (owner decides: keep or drop; rewording is not allowed)
| Stop | Item | Finding |
|---|---|---|
| `osh-the-people-the-code-talks-about` | card 3 | "Adolescent is 14 to 18": s.2(1)(a) only points to the Child and Adolescent Labour Act; the ages are not in the Code text. |
| `osh-the-people-the-code-talks-about` | card 5 | The ₹18,000 wage cap is applied to both limbs of s.2(1)(zf); the text puts it only on limb (ii). |
| `osh-standards-research-surveys-statistics` | card 1 | Drops "to the extent feasible on the basis of the best available evidence"; the text says "material impairment", not "lasting harm". |
| `osh-standards-research-surveys-statistics` | card 4 | "Another authorised officer" applies only to establishments other than factories and mines (s.20(1)(e)). |
| `osh-building-sites` | card 1 | The own-house exclusion also needs "employing more than such number of workers as may be notified"; the card gives only the ₹50 lakh limit. |
| `osh-building-sites` | card 3 | s.24(2)(i), (v), (vi) are matters the Centre "may prescribe", and s.62(b) is a scheme the Government "shall make"; the card states them as present duties. |
| `osh-age-burden-and-licences` | card 2 | Omits "as far as practicable" (common form) and "where the authority is satisfied" (45-day deemed issue). |
| `rules-washing-bathing-lockers` | situation | Gives "common towels are prohibited" as a bath-block failure; that bar is rule 49(ii) (washing facilities), not rule 50 (bathing places). The answer still stands on rule 50. |

### Correct-option doubt (owner)
- `osh-other-words-the-code-defines` situation: the correct option "The person named as manager of the factory" is accurate, but s.2(1)(zz)(ii) also names the owner or occupier as principal employer, so the item reads as if only the manager is. The wrong option was rewritten so it no longer competes ("The State factory inspector…"); the correct option is unchanged (not allowed to reword).

### Rewrites changed after review
First pass (all in `scripts/law/distractor-rewrites.json`):
- Duplicated another option's values (my copying error): `cmr-engineers-overmen-surveyors@q0`, `cmr-roof-collapse-and-the-inspectors-register@q1`.
- Invented detail: "P5 class" (`cmr-explosives-supply-and-magazine@q0`), "as with surveys" (`cmr-rules-for-every-plan@q0`), "yearly" (`osh-journalists-and-sales-staff@q1`), manager certifying "fitness" (`rules-becoming-rescue-trained@sit`).
- Partly defensible: "for later gas drainage" (`cmr-methane-exploration@q1`), "the owner of the factory" (`osh-other-words-the-code-defines@sit`), FORM-VI after the event (`rules-mine-notices-and-appointment-letters@q0`).
- Logically compatible with the rule ("at the least / at the most / at the latest"): `rules-accident-inquiry@q0`, `rules-becoming-rescue-trained@q0`, `rules-creche-and-mock-drills@q0`, `rules-first-aid@q0`, `rules-rescue-readiness-at-the-mine@q0`, `rules-penalty-enquiry@q0`, `cmr-examining-winding-equipment@q1`, `cmr-methane-pipelines-and-ventilation@q1`.

Second pass (17 revised items re-checked): 13 still wrong; 4 fixed again:
- `cmr-roof-collapse-and-the-inspectors-register@q1`: five years would satisfy "at least three", so it is now "Six months after the date of the last entry".
- `cmr-examining-winding-equipment@q1`: three-monthly and six-monthly examination both satisfy "at least every twelve months", so both wrong options are now longer intervals ("Twenty-four months", "Eighteen months"). The six-month option was the authored original; the owner's Q3 allows wrong-option rewrites.
- `cmr-methane-pipelines-and-ventilation@q1`: monthly would satisfy quarterly, so it is now "Half-yearly".
- `rules-becoming-rescue-trained@q0`: "as fixed by the manager" invented a discretion, so it is now "Every three years".

**Pre-existing pattern, not swept:** some authored (unrewritten) wrong options state a stricter value than the rule (e.g. a shorter interval where the rule says "at least once in…"). Only the items above were reviewed; a full sweep would be a separate owner decision.
