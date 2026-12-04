import type { FlowScreen } from "@/lib/types";

/** Concept flow for u3-l4 stage 6 (gap g-mine-geomech-design, appended stage). Every claim traces to research/u3-l4.md, "Stage 6". No sim: no reveal, nudge or visual screens. */
export const U3L4_S6_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: "A NIOSH study compared roof falls at 37 coal mines. After the roof geology itself, which factor best predicted a high fall rate?",
    options: ["Depth of cover", "Installed bolt tension", "Gallery height", "Hardness of the coal"],
    answer: 0,
    why: [
      "Deeper mines fell more often, all else equal; depth stands in for stress, which is rarely measured.",
      "The study could not show that tension, length, capacity or pattern mattered more than one another.",
      "Gallery height was not the factor the study singled out.",
      "The study's leading variables were roof geology and depth, not coal hardness.",
    ],
    concept: "Geology first, then stress",
    src: ["mark-2000-bolts"],
  },
  {
    kind: "explain",
    text: "Roadway design starts with geology: rate the roof, mark zones of different quality, and treat faults and major transition zones on their own. No reliable formula designs the bolting; it still rests on experience, trial and regulation.",
    src: ["mark-2000-bolts"],
  },
  {
    kind: "explain",
    text: "Then the stress. Depth gives a rough guide. Horizontal stress grows under stream valleys and in headings driven the wrong way, and retreat mining or seams worked above and below add more; those areas usually need supplementary support.",
    src: ["mark-2000-bolts"],
  },
  {
    kind: "check",
    q: "Which of these is most likely to call for extra roadway support?",
    options: ["Roadway beside a retreating goaf", "A switch to a new conveyor belt", "A fall in the coal's ash content", "A change in the shift timings"],
    answer: 0,
    why: [
      "Retreat mining intensifies the stresses on nearby roadways, which are likely to need supplementary support.",
      "A conveyor change does not alter the strata or the stress.",
      "Coal quality does not change the roof's loading.",
      "Shift timings do not change the ground.",
    ],
    concept: "Mining-induced stress",
    src: ["mark-2000-bolts"],
  },
  {
    kind: "explain",
    text: "Then the layout. Drive headings along the major horizontal stress, not across it. Keep intersection spans tight: shaving pillar corners can be disastrous in weak roof. In deep or poor rock a horseshoe concentrates stress at its floor corners, so reshape it.",
    src: ["mark-mucho-1994", "usbm-ic9387", "hoek-pre-ch6"],
  },
  {
    kind: "misconception",
    claim: "Run a good numerical model and it will hand you the right support design.",
    truth: "Rock engineers cannot specify their material's properties or its loading well enough, so models rarely give a quantitative design. They work best as controlled experiments on what changes what, checked against measurement.",
    src: ["mark-2000-bolts"],
  },
  {
    kind: "check",
    q: "A roadway rates on the boundary between fair and good rock, and large stress changes from nearby extraction are coming. Which support should you install?",
    options: ["The heavier support for fair rock", "The lighter support for good rock", "None until the roof starts to move", "Whichever goes in fastest"],
    answer: 0,
    why: [
      "With large mining-induced stress changes ahead, the more substantial support for the lower class is the one to use.",
      "Lighter support suits ground that has proved itself and will not see big stress changes.",
      "Roof left unsupported degrades, and the coming stress change makes it worse.",
      "Speed is not the criterion; the coming stress change is.",
    ],
    concept: "Boundary rating: lean heavier",
    src: ["hoek-pre-ch12"],
  },
  {
    kind: "explain",
    text: "In Indian coal mines the design is written down: a Strata Control and Monitoring Plan, based on a scientific study of geotechnical data and the mining method, with a support plan giving the type, specification and interval of supports for each working place.",
    src: ["cmr-2017"],
  },
  {
    kind: "situation",
    role: "DGMS Inspector",
    scene: "You inspect a district where new headings, turned across the major horizontal stress, show roof guttering. The support plan on file was framed for the old headings, which were stable.",
    claimBy: "The manager",
    claim: "That plan was submitted long ago. It stands as it is.",
    options: ["Agree: a submitted plan stays valid", "Require the plan revised for this ground", "Ask only for more frequent roof tests", "Accept it if the bolts are resin-grouted"],
    answer: 1,
    why: [
      "Submission does not freeze a plan: it is subject to revision when conditions change, and the Regional Inspector can order changes.",
      "Headings across the major horizontal stress suffer far more damage; the plan must be revised for the changed condition, and the Inspector can require it.",
      "Testing more often finds the damage but does not change the support the new conditions need.",
      "Bolt type removes neither the orientation problem nor the duty to revise the plan.",
    ],
    concept: "Support plans follow the ground",
    src: ["cmr-2017", "mark-mucho-1994"],
  },
  {
    kind: "explain",
    text: "Design closes the loop with measurement: bolt loads and extensometers show how high the roof is failing, then bolts are lengthened or added where needed. The results hold only for similar ground, so new geology or stress means monitoring again.",
    src: ["mark-2000-bolts"],
  },
  {
    kind: "check",
    q: "Extensometers show the roof failing up to 2.4 m above a roadway bolted with 1.8 m bolts. What should change?",
    options: ["Lengthen bolts to anchor above 2.4 m", "Add more 1.8 m bolts to each row", "Raise the 1.8 m bolts' tension", "Nothing: all the bolts are still intact"],
    answer: 0,
    why: [
      "Anchorage has to sit above the highest level where the roof is failing, so the bolts must reach past 2.4 m.",
      "More bolts of the same length still end inside the failing zone.",
      "Tension does not move the anchorage above the failing zone.",
      "Intact bolts that are too short still let the roof fail above them.",
    ],
    concept: "Anchor above the failure",
    src: ["mark-2000-bolts"],
  },
];
