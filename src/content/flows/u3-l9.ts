import type { FlowScreen } from "@/lib/types";

/** Concept flow for u3-l9 stage 0 (sim-less gap lesson). Every claim traces to research/u3-l9.md. */
export const U3L9_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: "Three closely spaced chambers sit in rock cut by a fault and a dyke. Can the textbook circular-hole stress solution give their design stresses?",
    options: ["Yes, if each opening is analysed alone", "Only as a check: model it numerically", "Yes, with a safety factor of two", "No: stress near faults can't be found"],
    answer: 1,
    why: [
      "Grouped openings interact, and the fault and dyke make the rock non-uniform; a single-hole solution ignores both.",
      "Closed-form solutions cover only simple shapes and uniform material. They still help understanding and to test a model, but the design needs a numerical method.",
      "A factor cannot fix a method that leaves out the geometry and the geology.",
      "Numerical methods give approximate answers to exactly these problems.",
    ],
    concept: "Closed form for insight, numerical for design",
    src: ["hoek-pre-ch6"],
  },
  {
    kind: "explain",
    text: "Real openings are irregular, grouped and in rock made uneven by faults and dykes, so closed-form solutions fall short. Numerical methods give approximate answers. Closed-form results remain useful for understanding and for testing and calibrating a model.",
    src: ["hoek-pre-ch6"],
  },
  {
    kind: "explain",
    text: "Two families. Boundary methods divide only the excavation surface into elements and treat the rock beyond as an infinite, usually elastic, continuum. Domain methods divide the rock itself: finite elements and finite differences treat it as a continuum; distinct elements treat each block separately.",
    src: ["hoek-pre-ch6"],
  },
  {
    kind: "explain",
    text: "Boundary methods need fewer elements and only far-field stresses, with no outer boundary, but struggle with varied rock and many joints. Domain methods handle varied and non-linear rock, but their outer boundary must sit far enough away. Hybrids join the two.",
    src: ["hoek-pre-ch6"],
  },
  {
    kind: "check",
    q: "You need pillar stresses across a whole coal panel in a thin, flat seam. Which approach fits best?",
    options: ["Displacement-discontinuity boundary elements", "A distinct element model of each block", "One closed-form solution for every pillar", "A 2D finite element section along the panel length"],
    answer: 0,
    why: [
      "The seam is treated as a thin slit; mining is modelled by removing its stiffness. Boundary-element codes that model the seam as a thin layer are the ones used for pillar stress across a panel.",
      "Distinct elements suit blocky jointed rock around an opening, not stress across a thin seam.",
      "Single-pillar formulas miss how load shifts across an irregular panel.",
      "A 2D section suits an opening much longer than it is wide; pillar stress varies across the panel in both directions.",
    ],
    concept: "Displacement discontinuity models tabular seams",
    src: ["hoek-pre-ch6", "zipf-ch59"],
  },
  {
    kind: "explain",
    text: "Finite elements suit varied and non-linear rock but not infinite boundaries. Implicit, matrix solvers are faster for linear or mildly non-linear problems; strongly non-linear ones are better solved explicitly.",
    src: ["hoek-pre-ch6"],
  },
  {
    kind: "explain",
    text: "In blocky ground, with joints spaced about as widely as the opening, blocks rotate and slide. Distinct element codes treat each block as a free body, allow large movements at contacts, and use explicit solvers. A hybrid can wrap this near field in boundary elements.",
    src: ["hoek-pre-ch6"],
  },
  {
    kind: "check",
    q: "A drive passes through rock with three joint sets spaced about as widely as the drive is wide. Which model can show wedges falling out?",
    options: ["A 2D elastic boundary element model", "A distinct element model of the blocks", "A homogeneous continuum finite element mesh", "A tributary-area pillar calculation"],
    answer: 1,
    why: [
      "Boundary methods treat rock as an elastic continuum and handle many joints poorly.",
      "Each block is a free body that can rotate and slide, with large displacements at contacts: the blocky case.",
      "A homogeneous continuum leaves out the joints that control the failure.",
      "Tributary area estimates pillar load; it says nothing about wedges in a drive.",
    ],
    concept: "Distinct elements for blocky ground",
    src: ["hoek-pre-ch6", "niosh-larson-2000"],
  },
  {
    kind: "explain",
    text: "A long tunnel or shaft can be modelled as a 2D section; a squat chamber needs 3D because its end walls matter. Start with an elastic 3D boundary element run to decide whether 2D sections will do. Advanced 3D finite element work is for specialists.",
    src: ["hoek-pre-ch6"],
  },
  {
    kind: "explain",
    text: "In coal, models changed pillar design, building on Wilson's idea of a pillar with a high-stress core. Seam codes estimate panel and barrier pillar loads where tributary area fails: irregular pillars, limited mining or varying cover. Empirical formulas hold only for conditions like their own.",
    src: ["mark-pillar-sota", "esterhuizen-2008", "zipf-ch59"],
  },
  {
    kind: "check",
    q: "A Bureau of Mines bump study modelled destressing part of a longwall face. What did the 3D model show?",
    options: ["Stress fell evenly along the face", "Stress moved to the coal beside it", "The face abutment vanished altogether", "Only the roof stress changed at all"],
    answer: 1,
    why: [
      "The relief was local; the load did not vanish but moved.",
      "Stress left the destressed zones and piled onto the coal beside them, leaving high peaks next to the relieved areas.",
      "Destressing shifts the abutment; it does not remove the load of the overburden.",
      "The peaks appeared on the face itself, in the coal next to the destressed zones.",
    ],
    concept: "Models show where relieved stress goes",
    src: ["usbm-ri9225"],
  },
  {
    kind: "misconception",
    claim: "A computer model's output is the answer; field checks are optional.",
    truth: "Wrong assumptions or inputs give poor answers, and a homogeneous continuum may miss joints that drive roof falls. Verify and tune the model with instruments placed on the modelled section, a step often forgotten in the rush for an answer.",
    src: ["niosh-larson-2000", "niosh-minoski-2024"],
  },
  {
    kind: "situation",
    role: "Engineer",
    scene: "Your 2D elastic model of a new roadway, rock treated as uniform, shows low stress and a comfortable margin. The roof is shale with closely spaced joints, and the old district nearby had falls. Development starts Monday.",
    claimBy: "The consultant",
    claim: "The model shows it's stable, so no roof instruments are needed.",
    options: ["Accept the model and skip instruments", "Instrument the modelled section; recheck", "Halve the support density to save cost", "Rerun the same model with a much finer mesh"],
    answer: 1,
    why: [
      "A uniform continuum may miss the joints that drove the falls next door; an untested model is only an assumption.",
      "Put instruments along the modelled section to verify and tune it, and add the jointing the uniform model left out.",
      "Cutting support on an unverified model removes the margin you have not yet proved.",
      "A finer mesh refines the same wrong assumption; the joints are still missing.",
    ],
    concept: "Verify models with field data",
    src: ["niosh-larson-2000", "hoek-pre-ch6"],
  },
];
