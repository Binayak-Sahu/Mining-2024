import type { FlowScreen } from "@/lib/types";

/** Concept flow for u5-l6 stage 0 (new lesson, no sim). Every claim traces to research/u5-l6.md. */
export const U5L6_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: "A bucket wheel excavator feeds a conveyor directly; the conveyor's drive trips. What happens at the face?",
    options: ["The excavator keeps digging into a stockpile", "Digging stops too: the two run as one line", "Dumpers come in to take over the haul", "Nothing changes for at least a shift"],
    answer: 1,
    why: [
      "There is no buffer in a continuous line: material has nowhere to go but the belt.",
      "In a continuous system, excavation and transport are one flow. In a continuous system, if the excavation stops, transport stops too; the same holds for a stopped belt, because the machines work as one line. That is its main drawback.",
      "Switching to dumpers would make it a different, semi-continuous system; it does not happen on its own.",
      "The stop is immediate, because the excavator discharges straight onto the conveyor.",
    ],
    concept: "Continuous means linked",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Surface mining systems fall into three groups. Continuous: excavation and transport both continuous, as a bucket wheel on conveyors. Discrete: drilling, blasting, loading and hauling as separate unit operations. Semi-continuous: one side continuous, the other discrete.",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Continuous systems give high output with few people and low operating cost, but need large capital and stop as a whole. Discrete systems produce less and need more people, but a stoppage in one operation does not halt the others. Semi-continuous is the compromise.",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "check",
    q: "Blasted rock is loaded by excavator into a mobile crusher that feeds a conveyor. Why must the crusher be there?",
    options: ["To lower the dust at the face", "To mix grades before they leave the pit", "Conveyors only carry sized material", "To slow the flow to the belt's speed"],
    answer: 2,
    why: [
      "Dust is not why the crusher sits in the line.",
      "Blending is not the reason given; the crusher's job is size.",
      "Conveyor and slurry transport both demand small, sized material, so blasted rock is crushed first. That makes this a semi-continuous system.",
      "The crusher sizes the rock; it is not a speed regulator.",
    ],
    concept: "Belts need sized rock",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Rippability is how easily a rock can be ripped at an economic rate. It depends on rock mass and machine: one chart gives a 300 hp ripper rock to about 1900 m/s seismic velocity, a 700 hp one about 2700 m/s.",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "misconception",
    claim: "A rock-mass index alone decides whether a ground can be ripped.",
    truth: "Rippability is an interaction between rock mass and machine. An index that rates only the rock is silent about the machine: ground that is hard to rip for a 300 hp ripper may be easy for a 700 hp one.",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "A ripper is a dozer with shanks behind. It suits soft rock, highly jointed rock, and zones where blasting is prohibited. Ripper and scraper work well together: the scraper is wheel-mounted and grips poorly, so the dozer pushes it while it loads.",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "A surface miner cuts the bench with a pick-studded drum, with no blasting. Behind the drum a scraper plate forms a crushing chamber, so the cut is sized and conveyable, and the floor left behind is smooth, which spares tyres.",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "check",
    q: "A surface miner works a limestone bench whose grade varies across the pit. Which cutting sequence fits?",
    options: ["Wide face, the whole width at once", "Block mining, one block after another", "Windrowing the full bench in one pass", "Turn-back cutting along the full length"],
    answer: 1,
    why: [
      "Wide face suits homogeneous material, where it does not matter which part is cut.",
      "Block mining takes block after block, so grades can be cut and kept separately.",
      "Windrowing is a way of placing the cut, not of separating grades.",
      "Turn-back is the commonest turning pattern, but it says nothing about keeping grades apart.",
    ],
    concept: "Blocks for variable grade",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Loading straight into trucks needs room for trucks to manoeuvre and loses time at each truck change. Windrowing leaves the cut on the floor, where it can soak up rain and groundwater. A covered conveyor keeps the dust down.",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Bucket wheel excavators suit soft and semi-hard ground; in very strong rock their output falls sharply. In India they work in lignite. They cut forward (terrace cut) or downward (drop cut) and can discharge straight onto a shiftable conveyor.",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "situation",
    role: "Shotfirer",
    scene: "A coal bench lies beside a village, and the mine has been told no blasting may be done there. The coal is moderately hard and bedded; the next bench away is blasted as usual.",
    claimBy: "A contractor",
    claim: "Use small charges, close-spaced. Without blasting that coal stays in the ground.",
    options: ["Small charges, close-spaced, at night", "Cut it with a surface miner, no blasting", "Leave the coal in place for good", "Blast it in the rainy season only"],
    answer: 1,
    why: [
      "Small charges are still blasting, and blasting is what the zone forbids.",
      "A surface miner excavates without blasting, cutting the bedded coal and leaving it sized; rippers likewise suit zones where blasting is prohibited.",
      "Blast-free machines exist for exactly this case; the coal need not be abandoned.",
      "The season does not change a no-blasting zone.",
    ],
    concept: "Blast-free excavation",
    src: ["u5-nptel-smt2"],
  },
];
