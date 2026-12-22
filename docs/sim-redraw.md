# Sim redraw tracker (Phase 15.5-v3e)

Every sim, redrawn to DESIGN.md §5.6 in batches of 15, in unit order U7, U6, U5, U10, U4, U3, U2, U1, U9, U8, U0 (the first batch also promoted the three v3a pilots).

**Per sim:** golden values are recorded before editing (`npm run golden:record`, into `tests/sims.golden.json`): params and limits, handle keys and axes, and every readout (raw value, text, tone) at min, default and objective-met. Then the visuals are redrawn (`SimDef.v3`), and `npm run test:golden` must match exactly. `npm run audit:sim` checks every redrawn sim against §5.6 and checks this table.

**Frame:** a redrawn sim draws in `0 0 400 viewH`, keeping the legacy origin and the 400 × 240 box, so the lesson hotspot pins (lesson content) still land on what they explain.

Status: `todo`, `done` (redrawn to v3, §5.6), `done-v2` (redrawn to v3.2, §5.6d) or `unsure: <reason>` (redrawn, needs a look). Phase 15.5-v3e finished 2026-11-28: every sim is `done-v2` or `unsure` (a pin that cannot land on its feature, or a visual issue). The inset is for text only (DESIGN §5.6d(a)). Golden: the result of `test:golden` after the redraw (`exact` = all 3 states identical).

| Sim | Unit | Status | Golden | Title |
|---|---|---|---|---|
| `u7-coward` | U7 | done-v2 | exact (min, default, objective-met) | Coward's explosibility triangle — methane in air |
| `u7-network` | U7 | done-v2 | exact (min, default, objective-met) | Ventilation network — Atkinson's law, splits and a regulator |
| `u7-fan` | U7 | done-v2 | exact (min, default, objective-met) | Axial fan characteristic, mine curve, stall and NVP |
| `u7-psychro` | U7 | done-v2 | exact (min, default, objective-met) | Psychrometry & heat stress at the face |
| `u7-sponcom` | U7 | done-v2 | exact (min, default, objective-met) | Spontaneous heating early-warning analyser |
| `u7-dust` | U7 | done-v2 | exact (min, default, objective-met) | Roadway dust — incombustible content and stone dusting |
| `u7-pump` | U7 | done-v2 | exact (min, default, objective-met) | Mine dewatering — multistage pump head, power and NPSH |
| `u6-goaf` | U6 | done-v2 | exact (min, default, objective-met) | Depillaring goaf — immediate caving, main fall and air blast |
| `u6-longwall` | U6 | done-v2 | exact (min, default, objective-met) | Longwall face — abutment pressure and shield capacity |
| `u6-stope` | U6 | done-v2 | exact (min, default, objective-met) | Metalliferous stope — overbreak (ELOS) and dilution |
| `u6-cave` | U6 | done-v2 | exact (min, default, objective-met) | Block caving — draw ellipsoids and drawpoint spacing |
| `u6-lwcycle` | U6 | done-v2 | exact (min, default, objective-met) | Longwall face cycle — DERD shearer, AFC snake and shield advance |
| `u6-thick` | U6 | done-v2 | exact (min, default, objective-met) | Thick-seam extraction — Blasting Gallery vs Longwall Top Coal Caving |
| `u0-minelife` | U0 | done-v2 | exact (min, default, objective-met) | The life of a mine, seen from the side |
| `u0-layers` | U0 | done-v2 | exact (min, default, objective-met) | Rock layers, tilted and broken |
| `u0-strip` | U0 | done-v2 | exact (min, default, objective-met) | Rock to move for each tonne of coal |
| `u0-opencast` | U0 | done-v2 | exact (min, default, objective-met) | An opencast mine, cut from the side |
| `u0-wayin` | U0 | done-v2 | exact (min, default, objective-met) | Ways in, and ways out |
| `u0-airflow` | U0 | done-v2 | exact (min, default, objective-met) | The end of a tunnel: fan, air pipe and firedamp |
| `u0-who` | U0 | done-v2 | exact (min, default, objective-met) | Who does what in a mine |
| `u0-tonne` | U0 | done-v2 | exact (min, default, objective-met) | The coal's journey and its slowest link |
| `u6-bord` | U6 | done-v2 | exact (min, default, objective-met) | Bord and pillar panel, from above and from the side |
| `u5-pit` | U5 | done-v2 | exact (min, default, objective-met) | Pit cross-section — stripping ratio vs break-even stripping ratio |
| `u5-dragline` | U5 | done-v2 | exact (min, default, objective-met) | Dragline side-casting — spoil geometry and rehandle |
| `u5-match` | U5 | done-v2 | exact (min, default, objective-met) | Truck–shovel match factor and queueing |
| `u5-haul` | U5 | done-v2 | exact (min, default, objective-met) | Haul road physics — resistance, rimpull, speed and super-elevation |
| `u5-dump` | U5 | done-v2 | exact (min, default, objective-met) | Multi-deck waste dump — overall slope and stability |
| `u10-roles` | U10 | done-v2 | exact (min, default, objective-met) | Statutory architecture & duty explorer |
| `u10-gassy` | U10 | done-v2 | exact (min, default, objective-met) | Degree of gassiness classifier (coal seams) |
| `u10-risk` | U10 | done-v2 | exact (min, default, objective-met) | Risk matrix — hazard rating and hierarchy of controls |
| `u10-fta` | U10 | done-v2 | exact (min, default, objective-met) | Fault tree — firedamp explosion |
| `u10-scba` | U10 | done-v2 | exact (min, default, objective-met) | Rescue mission planner — closed-circuit oxygen breathing apparatus |
| `u4-drill` | U4 | done-v2 | exact (min, default, objective-met) | Rock drilling — percussive, DTH and rotary penetration |
| `u4-explosive` | U4 | done-v2 | exact (min, default, objective-met) | ANFO thermochemistry — oxygen balance, VOD, pressure, impedance |
| `u4-kuzram` | U4 | done-v2 | exact (min, default, objective-met) | Kuz-Ram blast optimiser — bench round fragmentation |
| `u4-delay` | U4 | done-v2 | exact (min, default, objective-met) | NONEL firing-wave visualiser — spot the cut-offs |
| `u4-vibe` | U4 | done-v2 | exact (min, default, objective-met) | Scaled distance — PPV, DGMS limits and airblast |
| `u3-kirsch` | U3 | done-v2 | exact (min, default, objective-met) | Kirsch solution — boundary stress around an opening |
| `u3-failure` | U3 | done-v2 | exact (min, default, objective-met) | Failure envelopes — Mohr–Coulomb vs Hoek–Brown (σ1–σ3 space) |
| `u3-rmr` | U3 | done-v2 | exact (min, default, objective-met) | RMR (Bieniawski 1989) scorer with Q and GSI |
| `u3-bolt` | U3 | done-v2 | exact (min, default, objective-met) | Roof bolting — suspension and beam-building |
| `u3-pillar` | U3 | done-v2 | exact (min, default, objective-met) | Bord & pillar — tributary-area stress vs pillar strength |
| `u3-slope` | U3 | done-v2 | exact (min, default, objective-met) | Plane failure — limit equilibrium of a sliding block |
| `u3-subsidence` | U3 | done-v2 | exact (min, default, objective-met) | Subsidence trough — sub-critical, critical, super-critical |
| `u3-slope-modes` | U3 | done-v2 | exact (min, default, objective-met) | Slope failure modes — plane, wedge, circular (Bishop) and toppling |
| `u2-access` | U2 | done-v2 | exact (min, default, objective-met) | Access trade-off — adit, incline or shaft |
| `u2-sinking` | U2 | done-v2 | exact (min, default, objective-met) | Conventional sinking cycle & Galloway stage |
| `u2-freeze` | U2 | done-v2 | exact (min, default, objective-met) | Freeze-wall design through a running-sand aquifer |
| `u2-burncut` | U2 | done-v2 | exact (min, default, objective-met) | Parallel-hole burn cut — pull and firing sequence |
| `u2-cutting` | U2 | done-v2 | exact (min, default, objective-met) | Rock-cutting machines — specific energy and cutting rate |
| `u1-coalrank` | U1 | done-v2 | exact (min, default, objective-met) | Coalification furnace — burial, heat and time |
| `u1-supergene` | U1 | done-v2 | exact (min, default, objective-met) | Supergene enrichment profile |
| `u1-dip` | U1 | done-v2 | exact (min, default, objective-met) | True vs apparent dip — plan and section |
| `u1-fault` | U1 | done-v2 | exact (min, default, objective-met) | Fault displacement — throw, heave, gap and overlap |
| `u1-rqd` | U1 | done-v2 | exact (min, default, objective-met) | Diamond core tray — RQD logger |
| `u1-unfc` | U1 | done-v2 | exact (min, default, objective-met) | UNFC three-axis classifier (MEMC Rules 2015) |
| `u1-dip3` | U1 | done-v2 | exact (min, default, objective-met) | Three-point problem — seam dip & strike from three boreholes |
| `u9-npv` | U9 | done-v2 | exact (min, default, objective-met) | Project DCF — NPV, IRR and payback with royalty, DMF and NMET |
| `u9-cutoff` | U9 | done-v2 | exact (min, default, objective-met) | Grade–tonnage curve and break-even cut-off grade |
| `u9-pit` | U9 | done-v2 | exact (min, default, objective-met) | Lerchs–Grossmann 2-D ultimate pit (45° slopes) |
| `u9-radar` | U9 | done-v2 | exact (min, default, objective-met) | Slope stability radar — Fukuzono inverse-velocity forecast |
| `u8-bowditch` | U8 | done-v2 | exact (min, default, objective-met) | Closed traverse — misclosure and Bowditch adjustment |
| `u8-weisbach` | U8 | done-v2 | exact (min, default, objective-met) | Shaft plumbing — Weisbach triangle error control |
| `u8-bond` | U8 | done-v2 | exact (min, default, objective-met) | Comminution energy — Bond's third theory |
| `u8-wash` | U8 | done-v2 | exact (min, default, objective-met) | Coal washability — cut-point, yield, ash and near-gravity material |
| `u8-earth` | U8 | done-v2 | exact (min, default, objective-met) | Earth fault on a UG feeder — restricted neutral & earth-leakage relay |
| `u8-koepe` | U8 | done-v2 | exact (min, default, objective-met) | Koepe friction winder — rope slip check |
| `u8-flot` | U8 | done-v2 | exact (min, default, objective-met) | Froth flotation circuit — reagents, aeration, grade–recovery |
| `u8-zones` | U8 | done-v2 | exact (min, default, objective-met) | FLP vs IS — gassy-mine electrical zoning troubleshooter |
| `u0-overburden` | U0 | done-v2 | exact (min, default, objective-met) | Overburden column — vertical stress gauge |

## Phase 15.5 polish (2026-11-28): the 8 `unsure` sims
Visuals only; `test:golden` 61/61 exact, `audit:svg` 0/0/0/0. Lesson pins (content) did not move; the drawing was changed so each pin lands on its target.
- `u7-psychro`: the two wet-bulb limit lines now run right to x 166 and join a vertical bracket whose leader ends just under pin 3 (160,72). The limits are fixed on the scale, so this holds in every input state.
- `u5-match`: a match-factor gauge (MF 0 → 2 across x 100–300 at y 34, bold tick at MF = 1, marker at the current MF, "MF" label) sits under pin 4 (150,24). Pin 4 sits on its track in every state. Not a readout echo (no value text).
- `u2-access`: the depth scale is the legacy one down to 250 m (default and pins unchanged). Deeper seams compress (seam y ≤ 128), so at D = max the incline and seam stay above the capex bars (y 148+). The D handle uses the same mapping.
- `u1-coalrank`: a fixed Ro scale rail at x 164 (with band ticks) beside the rank ladder. The Ro pointer slides on it, and pin 4 (150,178) marks the rail at every depth. Ro label moved to end at x 158.
- `u1-dip`: no drawing change. Pin 1 sits 11 units below the strike line; the pin rule forbids covering a 2.5-unit stroke (minimum 9.25), so its edge is ~1.75 units from the line, the closest allowed. Pins 1 and 2 target fixed lines (strike, true dip). Pin 3 targets the section line, which by definition rotates with β.
- `u9-radar`: a dotted 1/v trend line, 1/v = (tf − t)/A (the law the readings are drawn from), runs to the failure time. At the lesson default it passes 9 units from pin 1. Legend: the 1/v glyph is a dot on that dotted line. The line moves with tf, the input it depicts.
- `u8-koepe`: the T₁ label sits on pin 2's row with a leader to the tight-side rope; pin 2 (153,135) sits on it in every state (the rope spans that height at every tension).
- `u8-bowditch` (done-v2 in Phase 19.3; history): the error exaggeration steps down from ×400 (×300, ×200, ×150, ×100, ×50) only when the drawn lines would run under the legend or off the stage, and the "Errors ×n" label shows the factor used. Lines never run under the legend now; the lesson default draws at ×200. Width: the true traverse's shape plus pins A (57,218) and C (244,153) fix the drawing scale (≈ 0.86), so the traverse spans ~49 % of the width. Reaching 60 % needs pins A and C moved: a content change for the owner.

**Phase 19.3 (u8-bowditch):** scale 0.85 → 1.04, origin (18,244); viewBox height 250 → 266 so the top and bottom corners keep room for the error exaggeration; traverse width 230×1.04 ≈ 239 of 400 (60 %). Legend moved 6 units right (and the Adjusted/Precision pins with it, x 388 → 394) so the D–C edge clears it; the default now draws at ×100 (was ×200). Pins A and C moved with the drawing (A 57,218 → 39,244; C 244,153 → 257,161), same stations. Params, maths and readouts untouched. Station letters sit inside the corners.
