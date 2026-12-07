import type { FlowScreen } from "@/lib/types";

/** Concept flow for u1-l1 stage 6 (gap g-coalfields-maps). Every claim traces to research/u1-l1.md, claims 41–63. */
export const U1L1_S6_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: "Your seam sits in a syncline. Where will water gather in the workings?",
    options: ["High on the limbs of the fold", "Evenly across the whole seam", "In the low hingeline of the fold", "Only near the shaft bottom"],
    answer: 2,
    why: [
      "Water does not stay high on the limbs; it runs down dip along them.",
      "Water does not spread evenly in a dipping seam; it runs down dip.",
      "A syncline's hingeline is the low spot. Water flows down dip along the limbs and pools there, so it has to be pumped.",
      "Where water gathers is set by the fold's low spot, not by where the shaft happens to be.",
    ],
    concept: "Folds steer mine water",
    src: ["u1-usbm-ic9370"],
  },
  {
    kind: "explain",
    text: "Indian coal comes from two formations, Gondwana and Tertiary. A 1 April 2012 estimate, from surveys to 1200 m depth, put almost all of the resource in Gondwana. About three-quarters goes to the power sector; only some Coal India subsidiaries mine coking coal.",
    src: ["u1-nptel-fuels-l3", "nptel-meb"],
  },
  {
    kind: "explain",
    text: "Ground failures can often be linked to local geology. So mines turn their geological data into a database, then into hazard maps, and finally into support decisions, made in time to act before the face reaches the problem.",
    src: ["u1-vandyke-2020"],
  },
  {
    kind: "explain",
    text: "Large folds show up in surface mapping: outcrops give the strike and dip. Read the fold, then plan: water collects in a syncline's hingeline, an anticline's hinge may hide pressurised gas, and driving up-dip lets water drain away from the face.",
    src: ["u1-usbm-ic9370"],
  },
  {
    kind: "check",
    q: "A district must be driven across a gently dipping, wet seam. Which direction keeps water off the face?",
    options: ["Driving down-dip", "Driving up-dip", "Driving at random headings", "Direction makes no difference"],
    answer: 1,
    why: [
      "Advancing down-dip sends the water towards the face, which can need extensive pumping and piping.",
      "Mining up-dip lets the water flow away from the face, back down the dip.",
      "Random headings leave some faces advancing down dip, where water runs towards them.",
      "Water follows the dip, so the direction of advance decides whether it runs to the face or away from it.",
    ],
    concept: "Drive up-dip to drain the face",
    src: ["u1-usbm-ic9370"],
  },
  {
    kind: "explain",
    text: "Isopach maps and fence diagrams, built from drill logs and underground mapping, help project old channels into unmined ground; seam maps can reveal floor rolls. In one mine the roof-fall rate was over 5.5 times higher where the mapped limestone roof was under 12 in.",
    src: ["u1-usbm-ic9370", "u1-niosh-ic9466"],
  },
  {
    kind: "misconception",
    claim: "The exploration boreholes already tell us everything the map needs.",
    truth: "Core gives the best data, but core holes may sit 915 m or more apart. Between them the map has to be filled from in-mine observations, made at every intersection.",
    src: ["u1-vandyke-2020"],
  },
  {
    kind: "check",
    q: "Roof falls in a district are plotted on one large-scale map. What does that show that single fall reports do not?",
    options: ["The exact load on each roof bolt", "The age of the coal seam", "Who was at fault for each fall", "Trends linking falls to geology"],
    answer: 3,
    why: [
      "A fall map shows where and why roofs failed, not the load on any bolt.",
      "A fall map shows where the roof failed, not how old the seam is.",
      "Fall mapping is used to find geological trends, not to assign fault.",
      "Accurate fall mapping reveals trends, such as falls lined up along faults, that can only be seen at a large map scale.",
    ],
    concept: "Map falls to find their geological cause",
    src: ["u1-niosh-ic9466"],
  },
  {
    kind: "situation",
    role: "Overman",
    scene: "Your district is short of hands. To save time, the shift's roof and rib notes are being written by a new driller who cannot yet tell sandstone from shale. The notes feed the mine's hazard map.",
    claimBy: "The shift in-charge",
    claim: "Any notes are better than none; the geologist can sort them out later.",
    options: ["Let the driller carry on as before", "Have a trained person log at each junction", "Log only after a roof fall has happened", "Stop logging and rely on the boreholes"],
    answer: 1,
    why: [
      "Wrongly described rock goes straight onto the hazard map, and a false 'favourable' entry can hide a danger.",
      "Observations belong at every intersection, by someone able to describe the rock; logs by people not qualified for that weaken the map.",
      "Waiting for falls loses the point of mapping: to see hazards coming and support ahead of them.",
      "Boreholes can be 915 m or more apart, so the map needs the in-mine observations in between.",
    ],
    concept: "Hazard maps need trained, regular observations",
    src: ["u1-vandyke-2020"],
  },
];
