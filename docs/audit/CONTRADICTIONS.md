# Contradictions across the course (lead check, 2026-12-23)

Covers runs A2, A3, A4, A6 and A7 (Units 10, 7, 6, 5 and the live Management stops), compared with each other and with Units 0, 1, 3, 4, 9, `statutes.ts` and the law books. Report only: nothing in the app was changed.

**Update 2026-12-23:** X1 to X11 are all fixed (owner's approval), and so are the two "Needs Bink" points: Fayol's own five are Khanna's list, and the 50 ppm CO rule stays with the DGMS documents as its source. Still for the owner: those documents say "more than 50 ppm", the app's rule says "50 ppm or more".

## Real contradictions between units
| No. | Subject | One place says | Another place says | Right | Finding |
|---|---|---|---|---|---|
| X1 | Permitted explosives | `u10-l2`: they start at Degree II | `u4` (`units/u4.ts:149`), `statutes.ts` `g38`: needed below ground at every degree | Unit 4 (CMR Reg. 198) | A2-01 |
| X2 | Factor of safety of slopes | `u5-l5`: a dump passes at 1.2, and US rules ask 1.3 | `statutes.ts` `g43`: 1.50 permanent, 1.30 otherwise; `u3-l6`: goal 1.3 for a bench | `g43` (DGMS 2020, para 3.2) | A7-05 |
| X3 | Abandoned | `u5-l8`: a temporary stop | CMR law book: no intention of working again; `u9-l7` and `u7-l8` also use it for good | CMR Reg. 2(1)(a) | A7-06 |
| X4 | Hanging wall and footwall | `u6-l3` picture: footwall drawn above the vein | `u1-l4`: the block above is the hanging wall | `u1-l4` | A6-03 |
| X5 | Water breaking in | `mg-accident-statistics` screen 7: "Report it", people not mentioned | `u7-l7` emergency: warn and withdraw people, then report | `u7-l7` | A3-02 (Unclear) |
| X6 | CO rising from a caved panel | `u6-boss`: only asks why stowing helps; people not mentioned | `u7-l5` last theory screen: at smoke, everyone not needed is withdrawn | A gap, not a false statement: add people first | New, Unclear |

## Contradictions inside one unit
| No. | Subject | The clash | Right | Finding |
|---|---|---|---|---|
| X7 | Belt fire | `u7-boss`: withdraw those downwind; `u7-l5`: everyone not needed | `u7-l5` (CMR Reg. 138(1)) | A4-01 |
| X8 | Stone dust 85 % | `u7-l6` sim: when gas is present; `u7-l6` screen 11: when volatile matter is over 30 % | Screen 11 (CMR Reg. 144(3)) | A4-02 |
| X9 | Hanging goaf | `u6-l1` part 1 screen 8: extract fully; its own emergency calls going faster wrong and withdraws people first | The emergency | A6-01 |
| X10 | Haul road slope | `u5-l4` screens and stage 3 use 8 %; its sim shows 8 % in red; the boss says 1 in 16 | 1 in 16 (G.S.R. 976(E)) | A7-02 |
| X11 | Number of trucks | `u5-l3` screen 5 rule gives seven; stage 2 says six; the boss calls eight balanced | Seven | A7-09 |

## Needs Bink
- **CO limit.** `u7-l1`, `u10-l2` and `statutes.ts` (`co-limit`, which the owner verified) say people leave at 50 ppm **or more**. The DGMS order for blasting in hot strata says **more than** 50 ppm (`sources/GAZETTE_NOTIFICATIONS_03072024.txt:5163-5165`), and the diesel standards give 50 ppm as the highest allowed (`sources/DGMScircularsfrom20182024_06122024.txt:7125`). The app is the stricter one, so it is safe. But it cites CMR Reg. 153, and Reg. 153 gives no CO figure. Statute gate: keep the rule, correct the citation?
- **Fayol's five functions.** See A3-01.

## Looked at and cleared
- **Methane under 5 %:** `u7-l1` says such a mixture cannot ignite "by itself"; `u0-l7` adds that it can with coal dust. They agree. `u7-l1` would be safer with the coal-dust line added.
- **Order of controls:** `u10-l3` gives the NIOSH five steps; `mg-risk-assessment-sms` gives the CMR Reg. 104(2) order. Different lists, no clash.
- **Emergency light:** `u7-l10` (CMR, escape routes below ground) and `mg-light-heat-sanitation` (Rules 2026, any workplace) are two separate duties.
- **Ground vibration:** `u4-l5`, `u5-l7` and `u10-boss` all give 5 mm/s for kuccha houses below 8 Hz.
- **Oxygen limit for methane:** about 12 % everywhere.
- **Dilution:** one formula everywhere in Unit 6.
- **Graham's ratio:** the Unit 7 sim and `mg-fires-heating` use different bands, but that Management stop is hidden. Fix it before the stop goes live.
- **Rescue room:** `rules.json` glossary says "100+"; the rule and the lessons say "more than 100". Small; correct it when the Rules book is audited (A13c).
