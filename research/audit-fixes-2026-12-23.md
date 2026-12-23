# Research — audit fixes of 2026-12-23 in stages without their own research file

Covers `u10-l1`, `u10-l2`, `u10-l5`, the Unit 6 and Unit 7 boss exams, and the statute entry `co-limit`. Fixes in sourced lessons are in each lesson's own file. All texts are in `sources/` or `research/cache/`.

| # | claim (paraphrase) | ref | excerpt (< 15 words) | location |
|---|---|---|---|---|
| 1 | Below ground, no shot is fired with anything but a permitted explosive (stone drift without dry coal dust and shaft sinking excepted) | cmr-2017 | "belowground working if the explosive used is not a permitted explosive" | Reg. 198(1) |
| 2 | In Degree II and III seams the explosive is permitted sheathed, or equally safe | cmr-2017 | "no explosive other than the permitted sheathed explosives or other explosives equally safe" | Reg. 198(2) |
| 3 | The owner's or agent's instructions to the manager are confirmed in writing at once | osh-code-2020 | "shall be confirmed in writing forthwith" | s. 67(2) |
| 4 | Except in an emergency, they instruct the manager's staff on statutory duties only through the manager | osh-code-2020 | "otherwise than through the manager, instructions affecting the" | s. 67(3) |
| 5 | Time at work in breathing apparatus is limited, unless another period is specified (number held: statute gate) | osh-rules-2026 | "such other period as may be specified" | r. 151(7) |
| 6 | A resting body gives off about 105 W | niosh-heat-2016 | "at rest, if M = 105W" | NIOSH 2016-106 |
| 7 | A litre of oxygen used gives about 4.8 kcal | niosh-heat-2016 | "Each liter of oxygen consumed results in the production of approximately 4.8 kcal" | NIOSH 2016-106, ch. 4 |
| 8 | Smoke or signs of fire: everyone not needed to deal with it leaves the mine at once | cmr-2017 | "shall be immediately withdrawn from the mine" | Reg. 138(1) |
| 9 | Blasting in fire areas, opencast coal: above 50 ppm CO everyone leaves the area | gsr-976-2018 | "If CO is more than 50 ppm, all persons from the area shall be withdrawn" | G.S.R. 986(E) of 01-10-2018, condition 11 (same Gazette compilation) |
| 10 | Diesel equipment below ground is not run where a noxious gas in the roadway passes its tabled limit (CO 0.005 %, 50 ppm) | dgms-circulars | "concentration of any noxious gas at any point in the roadway exceeds the" | DGMS (S&T)/(Tech.) Circular No. 1 of 2018, Annexure para 7.1(iv) |
| 11 | A suggested measure for Degree II and III mines: a sensor in a panel's immediate return cuts the power when noxious gases exceed 50 ppm | dgms-circulars | "cut off power in case the percentage of CH4 exceeds 0.75% and noxious gases" | DGMS (Tech.) Circular No. 4 of 2020, para 3.4 |
| 12 | CMR 2017 gives no CO figure, only a general bar | cmr-2017 | "any noxious gas in quantity likely to affect the health of any person" | Reg. 153(2)(b) |

## Derived
- **Oxygen at rest.** 105 W = 90.3 kcal/h; ÷ 4.8 = 18.8 L/h = 0.31 L/min (claims 6–7). The `u10-scba` rest rate is now 0.3 L/min, plus the sim's 0.2 L/min allowance.
- **Taller face (Unit 6 boss).** Caving height m/(k − 1) at k = 1.3: 3 m → 10 m, 4.5 m → 15 m.

## Notes
- The 50 ppm rule is unchanged (owner's instruction). Only its source changed. The three DGMS documents each cover one case; none is a general limit for all mine air, and the statute note says what each covers.
- No source was found for the sim's moderate and heavy oxygen rates (2 and 3 L/min); they stay as planning figures. A set at rest therefore shows a very long time, which the legal limit would cut short.
