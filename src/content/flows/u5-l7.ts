import type { FlowScreen } from "@/lib/types";

/** Concept flow for u5-l7 stage 0 (new lesson, no sim). Every claim traces to research/u5-l7.md. */
export const U5L7_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: "In an opencast mine, which operation produces most of the fine, breathable (respirable) dust that reaches workers?",
    options: ["Blasting the overburden", "Drilling the overburden", "Dumpers tipping on the dump", "Spreading topsoil on reclaimed land"],
    answer: 1,
    why: [
      "A blast throws up a visible cloud, but the respirable dust workers breathe comes mostly from elsewhere.",
      "Overburden drilling generates most of the respirable dust at surface mines. Wet drilling, or a dry collector with a well-kept drill-deck shroud, controls it.",
      "Tipping is dusty in dry, windy weather, but drilling is the main source of the fine dust.",
      "Topsoil work is not named as a main source; drilling is.",
    ],
    concept: "Drills make the fine dust",
    src: ["niosh-ic9465"],
  },
  {
    kind: "explain",
    text: "Wet drilling pumps water into the air that flushes cuttings, so droplets trap the dust; it controls well but can freeze. Dozers, loaders and dumpers raise dust too in dry, windy weather, and tightly closed cabs with filtered air protect their operators.",
    src: ["niosh-ic9465"],
  },
  {
    kind: "explain",
    text: "Haul roads are the biggest source of visible dust: wheels grind the surface and wind lifts the fines. Water sprinklers or chemical suppressants (salts that draw moisture from the air, binders, sealing films) keep it down.",
    src: ["u5-nptel-smt2", "niosh-ic9465"],
  },
  {
    kind: "check",
    q: "Spillage from loaded dumpers keeps landing on a haul road. Which dust control works better there?",
    options: ["One chemical treatment, renewed monthly", "A bitumen seal over the whole road", "Frequent plain watering", "Letting the spillage pack down first"],
    answer: 2,
    why: [
      "Fresh spillage on top of a chemical layer stays dry for long periods and is blown up again.",
      "A seal does not deal with spillage that keeps landing on top of it; where spillage cannot be controlled, watering alone does better.",
      "Frequent watering wets each new spill soon after it falls. Where spillage cannot be stopped, watering alone does better than chemicals.",
      "Spillage does not pack into a dust-free surface; dumpers grind it and wind lifts it.",
    ],
    concept: "Spillage favours watering",
    src: ["niosh-ic9465"],
  },
  {
    kind: "misconception",
    claim: "Any haul road can be made dust-free if you water it often enough.",
    truth: "Watering once an hour cut dust by about 40 %, and doubling the rate only to about 55 %. On a road with too much silt, no suppression programme works: the road has to be rebuilt.",
    src: ["niosh-ic9465"],
  },
  {
    kind: "explain",
    text: "Indian coal law treats surface workplaces like underground ones: dust is minimised and suppressed, respirable dust is sampled at least monthly near the most-exposed worker, an exceedance brings immediate action and a report to the Regional Inspector, and repeated excess stops the operation.",
    src: ["cmr-2017"],
  },
  {
    kind: "situation",
    role: "Safety Officer",
    scene: "This month's sample beside a drill operator shows respirable dust above the permissible limit. The drill's water system has been off for a week.",
    claimBy: "The drill supervisor",
    claim: "Give the operator a better mask and carry on drilling. That solves it.",
    options: ["Better masks, and carry on drilling", "Fix the dust control and inform the Inspector", "Sample again next month and compare", "Move the operator downwind of the drill"],
    answer: 1,
    why: [
      "A mask does not meet the duty to minimise and suppress the dust where it is made.",
      "An exceedance calls for immediate steps to cut the emission and notice to the Regional Inspector; here that means restoring wet drilling.",
      "Waiting a month ignores the duty to act immediately once the limit is exceeded.",
      "Moving the operator changes where he stands, not the dust at its source; the duty is to suppress it there.",
    ],
    concept: "Exceedance: act at the source and report",
    src: ["cmr-2017", "niosh-ic9465"],
  },
  {
    kind: "explain",
    text: "Mine water collects in sump pits and is pumped out. Whether it goes to fields, rivers, the sea or a sewer, it is discharged as per the Ministry of Environment's guidelines. Garland drains around the pit lead the catchment's rainwater away.",
    src: ["u5-nptel-smt2", "dgms-circulars"],
  },
  {
    kind: "explain",
    text: "Blasting is felt next door. Plaster (mud-cap) shooting of boulders uses under half of the shock energy; the rest goes off as noise and air overpressure that frighten neighbours, so drilled pop shooting is preferred. Ground vibration at nearby houses is held under DGMS limits.",
    src: ["u5-nptel-smt2", "u5-dgms-tc7-1997"],
  },
  {
    kind: "check",
    q: "Under DGMS limits, what peak particle velocity may blasting cause at a structure not belonging to the mine owner, e.g. a kuccha house, when the vibration's dominant frequency is below 8 Hz?",
    options: ["2 mm/s", "5 mm/s", "10 mm/s", "15 mm/s"],
    answer: 1,
    why: [
      "2 mm/s is the low-frequency limit for historical or sensitive structures.",
      "The DGMS limit for domestic (kuccha) houses is 5 mm/s below 8 Hz, rising to 10 and 15 at higher frequencies.",
      "10 mm/s applies to kuccha houses only between 8 and 25 Hz.",
      "15 mm/s applies to kuccha houses only above 25 Hz.",
    ],
    concept: "Vibration limits protect neighbours",
    src: ["u5-dgms-tc7-1997"],
  },
];
