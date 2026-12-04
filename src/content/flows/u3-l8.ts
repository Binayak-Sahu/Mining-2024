import type { FlowScreen } from "@/lib/types";

/** Concept flow for u3-l8 stage 0 (sim-less gap lesson). Every claim traces to research/u3-l8.md. */
export const U3L8_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: "Pillars and entries are now designed only a little above the point of failure. What is the first job of ground-control instruments there?",
    options: ["Replace part of the support", "Warn of failure before it happens", "Record output for production reports", "Prove the mine passed its inspection"],
    answer: 1,
    why: [
      "Instruments measure the ground and the support; they carry no load themselves.",
      "With so little margin, readings of movement, stress and load can warn the crew of an impending fall and show whether the design is working.",
      "They measure the rock and the support, not the coal won.",
      "Their value is in the warning and the design check, not in paperwork.",
    ],
    concept: "Instruments warn of impending ground failure",
    src: ["niosh-larson-2000"],
  },
  {
    kind: "explain",
    text: "Instruments measure deformation, strain, stress and load. The data do two jobs: they show how the ground and support are behaving, guiding support design and the order of extraction, and they let engineers verify and tune numerical models.",
    src: ["niosh-larson-2000"],
  },
  {
    kind: "explain",
    text: "Plan before drilling. Understand the geology and site, name the mechanism to watch, set an objective for every reading, estimate its likely range, choose suitable instruments and trained people. Install nothing until collection, analysis and reporting of the data are arranged.",
    src: ["niosh-larson-2000"],
  },
  {
    kind: "check",
    q: "A mine has bought forty instruments. What must be settled before the first one goes in?",
    options: ["The colour code for every cable run", "Who will collect and report the data", "How to fit every one in a single week", "Which vendor will supply the spares"],
    answer: 1,
    why: [
      "Labelling helps, but it is not what decides whether the program succeeds.",
      "Instruments should not go in until collecting, analysing and reporting the data is provided for. A program ends with decisions taken from the data.",
      "Speed is not the test; each instrument needs a clear objective and a sound location.",
      "Spares matter later; the plan for using the data comes first.",
    ],
    concept: "Arrange data handling before installing",
    src: ["niosh-larson-2000"],
  },
  {
    kind: "explain",
    text: "Displacement first. A roof-to-floor extensometer on a standing support measures convergence. A multipoint roof extensometer, anchors at bolted or bedding horizons, shows which layers separate. A borehole extensometer in a pillar or rib tracks its dilation. Geophones record mining-induced seismicity.",
    src: ["niosh-minoski-2024"],
  },
  {
    kind: "explain",
    text: "Stress: a vibrating-wire biaxial stressmeter reads strain change and gives the change in principal stresses; the HI cell measures stress in three dimensions; a grouted borehole pressure cell senses stress change. Load: cells on roof and rib bolts, and under or over standing supports.",
    src: ["niosh-minoski-2024"],
  },
  {
    kind: "check",
    q: "You need to know whether the roof is separating above or below the bolt anchorage. Which instrument answers that?",
    options: ["Roof-to-floor convergence extensometer", "Multipoint roof extensometer", "Load cell under a standing support", "Surface geophone in an old gas well"],
    answer: 1,
    why: [
      "It gives the total closure of the opening, not where in the roof the movement happens.",
      "Its anchors sit at chosen depths, such as the bolted horizon, so it shows which layers move apart.",
      "It shows how hard the support is loaded, not where the roof separates.",
      "Geophones record seismic events, not slow bed separation.",
    ],
    concept: "Multipoint extensometers locate roof separation",
    src: ["niosh-minoski-2024"],
  },
  {
    kind: "explain",
    text: "Cluster instruments: a stressmeter beside a borehole extensometer in a pillar lets each reading check the other, and gives backup if one cable is cut. Place them where change is expected; with a two-dimensional model, along the modelled section.",
    src: ["niosh-larson-2000"],
  },
  {
    kind: "misconception",
    claim: "A weekly round with a hand readout is as good as a datalogger.",
    truth: "Manual readings are usually too infrequent to judge data quality and carry human error. Log automatically, so trends can be tied to mining events, and take manual readings now and then to verify the logger.",
    src: ["niosh-larson-2000", "niosh-minoski-2024"],
  },
  {
    kind: "explain",
    text: "On a pit slope, prisms on the moving ground are surveyed from control points on stable ground. Cracks are painted or staked. A wireline extensometer runs from the slide to a station behind the last crack and can sound an alarm at a set movement.",
    src: ["niosh-girard-highwall"],
  },
  {
    kind: "check",
    q: "An inclinometer casing in a pit slope stops a few metres short of stable rock. What is the risk?",
    options: ["The probe reads high but stays usable", "It floats in the slide and misleads", "Only the deepest reading is lost", "None, if it is read every day"],
    answer: 1,
    why: [
      "The readings assume the bottom of the casing is fixed. If it moves, every value is wrong, not just high.",
      "The bottom of the casing is taken as fixed. If it sits in the failure zone, the whole casing moves and the readings mislead.",
      "Every reading is computed from the fixed bottom, so all of them are affected.",
      "Reading it more often only repeats the same error.",
    ],
    concept: "Inclinometers must reach stable ground",
    src: ["niosh-girard-highwall"],
  },
  {
    kind: "explain",
    text: "Indian coal mines must run a Strata Control and Monitoring Plan from a scientific study; its support plan covers support performance and strata behaviour. In opencast mines a study sets Warning and Withdrawal Levels for the TARP; signed readings go to the slope monitoring officer.",
    src: ["cmr-2017", "dgms-circulars"],
  },
  {
    kind: "situation",
    role: "Safety Officer",
    scene: "A wireline extensometer across the crest of a cracked bench has alarmed three nights running. Each morning the surveyor finds birds on the wire. Haul trucks still use the ramp below.",
    claimBy: "The shift in-charge",
    claim: "It's only birds. Switch the alarm off so the night shift can work.",
    options: ["Switch it off until the day shift returns", "Keep it on, check, and deter the birds", "Lengthen the wire so it moves less", "Raise the alarm threshold tenfold"],
    answer: 1,
    why: [
      "Birds are a known cause of false alarms, but a silenced alarm cannot warn of real movement on a cracked bench.",
      "Birds do cause false alarms, so keep wildlife off the wire, correct for temperature, and confirm movement by survey prisms before trusting or dismissing an alarm.",
      "Longer wires sag and add error; about 60 m is the practical limit.",
      "A threshold is set from the study's warning levels, not raised to hide nuisance alarms.",
    ],
    concept: "Fix false alarms, never silence the monitor",
    src: ["niosh-girard-highwall", "dgms-circulars"],
  },
];
