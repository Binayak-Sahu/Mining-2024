/**
 * Exam paper tagging (Phase 18.2): hand-made links from content to G.S.R. 910(E) Annexure I syllabus lines
 * (`FC.<paper><paragraph>.<item>`, see `coverage/MAP.md`). The base links come from `coverage/map.json` (lesson → line,
 * topical) via `src/content/syllabus.gen.json`; this file adds what the map does not know:
 *  - lessons and stages built after the map (Phase 16 gap lessons), from the ROADMAP Phase 16 queue, minus the lines each
 *    research file says were NOT taught;
 *  - the Management book stops (17D), from `docs/PHASE17_PLAN.md` §8;
 *  - the three law books, per stop (the book's base legislation line plus the technical lines the stop's subject names);
 *  - the statute register, by citation and topic.
 * Mapping is topical: a line link says what an item is about, not that the line is fully taught.
 * No statutory value lives here; nothing reads or writes a store.
 */

/** Lines for a whole lesson (added to the map's lines) or, for `lesson#stage`, for that stage only (replaces them). */
export const LESSON_LINES: Record<string, string[]> = {
  // U1
  "u1-l1#6": ["FC.b01.3", "FC.b01.8"], // coalfields & maps; individual coalfields dropped (FC.b01.2 not taught)
  "u1-l1#7": ["FC.b01.1"], // coal quality: nature of coal seams (no exact syllabus line)
  // U3
  "u3-l4#6": ["FC.b14.6"], // roadway design half of g-mine-geomech-design
  "u3-l8": ["FC.b14.2", "FC.b14.7", "FC.b14.10", "FC.b14.12", "FC.b14.14"],
  "u3-l9": ["FC.b17.1"],
  // U5
  "u5-l6": ["FC.b09.5", "FC.b09.6", "FC.b09.7", "FC.b10.12", "FC.b10.15", "FC.b10.16", "FC.b10.18", "FC.b10.19", "FC.b10.20", "FC.b10.21"], // research: b09.20, b10.13–14 not taught
  "u5-l7": ["FC.a17.1", "FC.b12.1", "FC.b09.17", "FC.c14.1"], // dust, water, vibration; research: EIA/EMP (a05.1) not taught
  "u5-l8": ["FC.a05.2", "FC.a05.3"],
  // U6
  "u6-l1#7": ["FC.a10.2", "FC.b02.1", "FC.b04.2", "FC.b05.3", "FC.b05.4"], // CMR rulebook for underground working
  "u6-l1#8": ["FC.b04.1"], // research: pit-top/pit-bottom layouts (b03.1) not taught
  "u6-l5": ["FC.b05.14", "FC.b07.1", "FC.b07.6", "FC.b07.7", "FC.b10.23", "FC.b10.24"], // research: b07.2–5, .8–.10, b08.1–2, b10.22 uncovered
  "u6-l7": ["FC.b05.5"],
  "u6-l8": ["FC.b05.1", "FC.b05.2"], // sample lesson: development layout; pillar size and share taken
  // u6-l6 placer/marine/solution: hydraulicking and UCG dropped, so no DGMS line (NITR-only)
  // U7
  "u7-l8": ["FC.a19.1", "FC.b05.12", "FC.b15.1", "FC.b15.2", "FC.b15.3", "FC.c11.1", "FC.c11.2", "FC.c11.3", "FC.c11.4", "FC.c11.5", "FC.c11.6", "FC.c11.7", "FC.c12.5"],
  "u7-l9": ["FC.b08.3", "FC.b13.1", "FC.b13.2", "FC.b13.3", "FC.b13.5", "FC.b13.6", "FC.b13.7", "FC.c01.4", "FC.c01.11"],
  "u7-l10": ["FC.a24.1", "FC.a29.1", "FC.a29.2", "FC.c01.5", "FC.c01.6", "FC.c13.1", "FC.c13.2", "FC.c13.3"],
  // U8
  "u8-l6#6": ["FC.a10.2"], // CMR winding rulebook (winding has no line of its own)
  "u8-l7": ["FC.a31.1", "FC.b03.1", "FC.b10.17", "FC.b10.18", "FC.b10.19"],
  "u8-l9": ["FC.a10.2", "FC.c11.7"], // CMR plans; water-danger plan
  // U9
  "u9-l1#6": ["FC.a04.4", "FC.a04.5", "FC.a04.6"],
  "u9-l5": ["FC.a02.5", "FC.a02.6", "FC.a02.7", "FC.a02.8", "FC.a02.9", "FC.a02.10", "FC.a08.1", "FC.a08.2", "FC.a08.3", "FC.a08.4", "FC.a08.5", "FC.a08.6"],
  "u9-l6": ["FC.a03.1", "FC.a03.2", "FC.a03.3", "FC.a03.4", "FC.a03.5", "FC.a03.6", "FC.a04.7", "FC.a07.1"],
  "u9-l7": ["FC.a03.2", "FC.a05.2", "FC.b09.1"],
  "u9-l8": ["FC.a06.1", "FC.a06.2"],
};

/** Management book stops (17D), from docs/PHASE17_PLAN.md §8. */
export const MGMT_LINES: Record<string, string[]> = {
  "mg-what-management-is": ["FC.a01.1", "FC.a01.2", "FC.a01.3", "FC.a01.4"],
  "mg-organisation": ["FC.a01.6", "FC.a01.7"],
  "mg-planning-decisions": ["FC.a01.5", "FC.a02.12", "FC.a08.8"],
  "mg-personnel": ["FC.a02.1"],
  "mg-motivation": ["FC.a02.11", "FC.a08.7"],
  "mg-leadership-groups": ["FC.a02.2", "FC.a02.3", "FC.a02.4"],
  "mg-wages-welfare": ["FC.a30.1"],
  "mg-work-study": ["FC.a03.1", "FC.a03.6"],
  "mg-csr-economic": ["FC.a06.1", "FC.a06.2"],
  "mg-accident-causes": ["FC.a09.1", "FC.a09.2", "FC.a11.1", "FC.a11.4", "FC.a11.6"],
  "mg-accident-statistics": ["FC.a11.2", "FC.a11.3", "FC.a11.5", "FC.a11.8", "FC.a12.1"],
  "mg-risk-assessment-sms": ["FC.a11.9", "FC.a11.10", "FC.a13.1", "FC.a14.1", "FC.a15.1", "FC.a16.1"],
  "mg-rescue-apparatus": ["FC.a26.1", "FC.a26.2", "FC.a26.3", "FC.a26.5", "FC.a26.6", "FC.a26.7"],
  "mg-first-aid": ["FC.a27.1"],
  "mg-occupational-health": ["FC.a21.1", "FC.a22.1", "FC.a28.1", "FC.a28.4", "FC.a28.5"],
  "mg-dust-control": ["FC.a17.1", "FC.a17.2", "FC.a17.3", "FC.a28.2", "FC.a28.3"],
  "mg-light-heat-sanitation": ["FC.a29.1", "FC.a29.2", "FC.a20.1", "FC.a30.1"],
};

/**
 * Law books: every item of a book gets its base line (the 2018 syllabus names the superseded Acts; mapped as written,
 * teaching follows current law). Rules 2026 Part IV training replaces the MVTR 1966, so it takes FC.a10.3.
 */
export const LAW_BASE_LINES: Record<"osh" | "cmr" | "rules", string[]> = {
  osh: ["FC.a10.1"],
  cmr: ["FC.a10.2"],
  rules: ["FC.a10.2"],
};

/** Law stops: extra lines (added to the base) or `null` = outside both syllabi (a non-mining sector of the OSH Code). */
export const LAW_STOP_LINES: Record<string, string[] | null> = {
  // OSH Code
  "osh-what-every-employer-owes": ["FC.a11.1"],
  "osh-accidents-dangerous-occurrences-diseases": ["FC.a12.1"],
  "osh-workers-duties-and-rights": ["FC.a13.1"],
  "osh-safety-committees-and-safety-officers": ["FC.a13.1", "FC.a14.3"],
  "osh-health-and-working-conditions": ["FC.a21.1"],
  "osh-welfare-facilities-and-headcount": ["FC.a30.1"],
  "osh-inquiries-and-surveys": ["FC.a12.1"],
  "osh-third-schedule": ["FC.a28.4"],
  "osh-journalists-and-sales-staff": null,
  "osh-film-tv-and-web-sets": null,
  "osh-beedi-and-cigar-premises": null,
  "osh-building-sites": null,
  "osh-setting-up-a-factory": null,
  "osh-hazardous-processes": null,
  "osh-inquiries-limits-and-the-right-to-warn": null,
  "osh-life-on-a-tea-estate": null,
  "osh-pesticides-on-the-estate": null,
  "osh-first-schedule": null,
  // CMR 2017
  "cmr-accidents-and-occurrences": ["FC.a12.1"],
  "cmr-two-outlets": ["FC.b02.1"],
  "cmr-shafts-fences-weekly-check": ["FC.b02.1"],
  "cmr-haulage-roads-and-runaways": ["FC.b03.1"],
  "cmr-haulage-signals-and-manholes": ["FC.b03.1"],
  "cmr-travelling-roadways": ["FC.b03.1"],
  "cmr-tubs-and-their-movement": ["FC.b03.1"],
  "cmr-haulage-ropes-and-conveyors": ["FC.b03.1", "FC.b10.17", "FC.a31.1"],
  "cmr-haulage-checks-and-locomotives": ["FC.b03.1"],
  "cmr-wagons-haul-roads-and-gates": ["FC.b11.1"],
  "cmr-safety-management-plan": ["FC.a11.9", "FC.a11.10"],
  "cmr-opencast-benches": ["FC.b14.14"],
  "cmr-reclamation-and-dumps": ["FC.b14.16"],
  "cmr-transport-rules-and-codes": ["FC.b04.2"],
  "cmr-pillar-and-gallery-sizes": ["FC.b04.2", "FC.b05.2", "FC.b05.3"],
  "cmr-depillaring": ["FC.b04.2", "FC.b05.4"],
  "cmr-roof-collapse-and-the-inspectors-register": ["FC.b04.2", "FC.b05.8"],
  "cmr-multi-seam-railways-closure": ["FC.b04.2", "FC.b05.13"],
  "cmr-mine-boundaries": ["FC.b04.2"],
  "cmr-strata-control-and-support-plan": ["FC.b04.2", "FC.b05.8", "FC.b14.7"],
  "cmr-setting-supports": ["FC.b04.2", "FC.b05.8"],
  "cmr-withdrawal-canopies-steep": ["FC.b04.2", "FC.b05.8"],
  "cmr-fencing-dangerous-places": ["FC.b04.2"],
  "cmr-sirdars-examination": ["FC.b04.2"],
  "cmr-avoidance-of-danger": ["FC.b04.2"],
  "cmr-working-at-height-and-general-precautions": ["FC.a23.1"],
  "cmr-classifying-gassy-seams": ["FC.c01.3"],
  "cmr-fire-precautions-on-surface": ["FC.a18.4", "FC.c08.11"],
  "cmr-fire-precautions-underground": ["FC.a18.1", "FC.c08.1"],
  "cmr-spontaneous-heating": ["FC.a18.1", "FC.c08.1"],
  "cmr-when-fire-breaks-out": ["FC.a18.1", "FC.c08.2"],
  "cmr-firefighting-equipment": ["FC.a18.2", "FC.c08.6"],
  "cmr-fires-nearby-and-stoppings": ["FC.c08.3"],
  "cmr-respirable-dust-limits": ["FC.a17.3", "FC.a28.2"],
  "cmr-keeping-dust-down": ["FC.a17.2"],
  "cmr-coal-dust-treatment": ["FC.c07.2", "FC.c07.3"],
  "cmr-dust-sampling-and-barriers": ["FC.c07.4", "FC.c09.3"],
  "cmr-gas-eruption-and-recovery": ["FC.c08.9"],
  "cmr-danger-from-surface-water": ["FC.a19.1", "FC.b15.1"],
  "cmr-underground-inundation": ["FC.c11.2", "FC.c11.3", "FC.c11.4"],
  "cmr-flooding-and-water-dams": ["FC.c11.5"],
  "cmr-standard-of-ventilation": ["FC.c05.9", "FC.c03.6"],
  "cmr-main-fan-and-boosters": ["FC.c05.3", "FC.c05.7"],
  "cmr-fan-stoppages-and-measurements": ["FC.c06.9"],
  "cmr-splits-doors-and-stoppings": ["FC.c03.5"],
  "cmr-air-velocity-and-auxiliary-fans": ["FC.c03.6", "FC.c05.7"],
  "cmr-ventilation-fire-and-obstructions": ["FC.c05.9"],
  "cmr-when-gas-is-found": ["FC.c01.9"],
  "cmr-measuring-firedamp": ["FC.c01.6"],
  "cmr-gassy-mine-precautions": ["FC.c05.9"],
  "cmr-whitewash-and-general-lighting": ["FC.c13.2"],
  "cmr-electric-lighting-and-personal-lamps": ["FC.c13.1"],
  "cmr-safety-lamp-care": ["FC.c01.5", "FC.c13.1"],
  "cmr-explosives-supply-and-magazine": ["FC.b16.4"],
  "cmr-carrying-explosives": ["FC.b16.4"],
  "cmr-shot-firers-and-tools": ["FC.b16.4"],
  "cmr-drilling-charging-stemming": ["FC.b16.4"],
  "cmr-electric-shot-firing": ["FC.b16.4"],
  "cmr-shelter-and-danger-zone": ["FC.b16.4"],
  "cmr-permitted-explosives-and-gas": ["FC.b16.2", "FC.b16.4"],
  "cmr-after-firing-and-misfires": ["FC.b16.4"],
  "cmr-end-of-shift-and-explosive-rules": ["FC.b16.4"],
  "cmr-methane-exploration": ["FC.b13.1", "FC.b13.3"],
  "cmr-methane-extraction-notices": ["FC.b13.1"],
  "cmr-methane-drilling": ["FC.b13.3", "FC.b13.6"],
  "cmr-methane-pipelines-and-ventilation": ["FC.b13.5", "FC.b13.7"],
  "cmr-personal-protective-equipment": ["FC.a21.1"],
  "cmr-place-of-accident": ["FC.a12.1"],
  "cmr-emergency-response-plan": ["FC.a26.1", "FC.c12.3"],
  // OSH (Central) Rules 2026
  "rules-accident-notices": ["FC.a12.1"],
  "rules-dangerous-occurrences": ["FC.a12.1"],
  "rules-disease-and-worker-reports": ["FC.a28.4"],
  "rules-safety-committee-in-mines": ["FC.a13.1", "FC.a14.3"],
  "rules-mine-hygiene-and-climate": ["FC.a30.1", "FC.c02.4"],
  "rules-water-space-and-light": ["FC.a30.1", "FC.a29.2"],
  "rules-latrines-and-waste": ["FC.a30.1"],
  "rules-washing-bathing-lockers": ["FC.a30.1"],
  "rules-first-aid": ["FC.a27.1"],
  "rules-first-aid-stations-in-mines": ["FC.a27.1"],
  "rules-ambulance-room-and-shelters": ["FC.a27.1"],
  "rules-creche-and-mock-drills": ["FC.a26.1"],
  "rules-mine-medicals-and-housing": ["FC.a28.5"],
  "rules-medical-exams-notices": ["FC.a28.5"],
  "rules-medical-certificates": ["FC.a28.5"],
  "rules-rescue-stations-and-rooms": ["FC.a26.1", "FC.c12.2"],
  "rules-rescue-staff-qualifications": ["FC.a26.7"],
  "rules-rescue-equipment-and-duties": ["FC.a26.5", "FC.c12.1"],
  "rules-rescue-readiness-at-the-mine": ["FC.a26.1", "FC.c12.4"],
  "rules-becoming-rescue-trained": ["FC.a26.7"],
  "rules-managing-an-emergency": ["FC.a26.2", "FC.c12.4"],
  "rules-fresh-air-base-and-the-team": ["FC.c12.2"],
  "rules-accident-inquiry": ["FC.a12.1"],
};

/** Rules 2026 chapters whose items take FC.a10.3 (MVTR 1966 successor) in place of the book base line. */
export const LAW_CHAPTER_BASE: Record<string, string[]> = {
  "rules:Training": ["FC.a10.3"],
};

/** Statute register questions: legislation line by citation, plus a line for the register topic. */
export function statuteLines(citation: string, topic: string): string[] {
  const out = new Set<string>();
  if (/OSH Code/.test(citation)) out.add("FC.a10.1");
  if (/CMR|Coal Mines Regulations|OSH \(Central\) Rules/.test(citation)) out.add("FC.a10.2");
  if (/DGMS|G\.S\.R\.|MMDR|Circular/.test(citation)) out.add("FC.a10.3");
  const t: Record<string, string> = {
    "Gases & ventilation": "FC.c05.9",
    "Workings & support": "FC.b04.2",
    Blasting: "FC.b16.4",
    "Heat & lighting": "FC.c13.2",
  };
  if (t[topic]) out.add(t[topic]);
  return [...out];
}

/**
 * Exam-use quality filter: an item is dropped from DGMS papers when its prompt or correct option needs the lesson around
 * it (a sim, a slider, a picture, "above"). Exact item ids listed here were read and kept despite a pattern hit.
 */
export const OUT_OF_CONTEXT = /\b(?:the|this|that) (?:sim|simulation|slider|chart|graph|plot|diagram|figure|picture|animation|pin|hotspot|dial)\b|\bsliders?\b|\b(?:shown|as|the|see|from) above\b|\babove (?:screen|figure|chart|graph|sim)\b|\b(?:previous|last|next) screen\b|\bon (?:the )?screen\b|\byou (?:just )?(?:saw|set|dragged|moved)\b|\b(?:drag|tap)\b/i;

export const CONTEXT_OK: string[] = [
  "u5-l1#0@3", // "that figure" = the stripping ratio stated in the prompt
  "u9-l6#0@3", // "the chart" = the Gantt chart named in the prompt
  "law:osh-confidentiality-and-good-faith@sit", // "you saw during an inspection"
  "law:cmr-working-at-height-and-general-precautions@sit", // "on the screen-plant roof"
  "mgmt:mg-light-heat-sanitation@6", // "tap" = a water tap
];
