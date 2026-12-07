import type { FlowScreen } from "@/lib/types";

/** Concept flow for u1-l1 stage 7 (gap g-coal-quality). Every claim traces to research/u1-l1.md, claims 64–88. */
export const U1L1_S7_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: "A coal is burnt in the lab. How does its ash compare with the mineral matter it held?",
    options: ["Ash is the same as the mineral matter", "Ash is always less than the mineral matter", "Ash is always more than the mineral matter", "Ash bears no relation to the mineral matter"],
    answer: 1,
    why: [
      "Burning changes the minerals: they lose water and gases, so ash cannot equal them.",
      "Ash comes from the mineral matter, but on burning, shales and hydrated minerals lose their water and give off gases such as CO₂. Weight is lost, so ash is always less.",
      "Nothing is gained in the ash; the minerals lose water and gases as they burn.",
      "Ash is the burnt remains of the mineral matter, so the two are closely linked.",
    ],
    concept: "Ash is less than mineral matter",
    src: ["u1-nptel-fuels-l4"],
  },
  {
    kind: "explain",
    text: "Proximate analysis, the most used test, splits coal by weight into moisture, volatile matter, ash and fixed carbon; fixed carbon is what remains when the other three are subtracted from 100. Ultimate analysis instead measures the elements: carbon, hydrogen, oxygen, nitrogen and sulphur.",
    src: ["u1-nptel-fuels-l4", "u1-nptel-fuels-l6"],
  },
  {
    kind: "check",
    q: "Fixed carbon in a bituminous coal is 55 %. What does that say about its total carbon?",
    options: ["Total carbon is also 55 %", "Total carbon is lower than 55 %", "Total carbon is more than 55 %", "Total carbon cannot be above 55 %"],
    answer: 2,
    why: [
      "Fixed carbon is only the non-volatile part; it must not be confused with total carbon.",
      "Total carbon includes fixed carbon, so it cannot be less than it.",
      "Fixed carbon is the non-volatile part only; carbon also leaves in the volatile matter. Only in anthracite are the two nearly equal.",
      "Fixed carbon is only part of the carbon, so total carbon is higher.",
    ],
    hint: "Some carbon leaves with the volatile matter.",
    concept: "Fixed carbon is not total carbon",
    src: ["u1-nptel-fuels-l4"],
  },
  {
    kind: "explain",
    text: "Moisture has two kinds. Extraneous moisture dries off in air; inherent moisture stays until the coal is heated. Volatile matter falls as coal matures.",
    src: ["u1-nptel-fuels-l4"],
  },
  {
    kind: "explain",
    text: "Calorific value is measured by burning a sample in a bomb calorimeter. Gross calorific value counts the heat released when the water formed condenses to liquid; net value leaves that water as vapour, so it is lower.",
    src: ["u1-nptel-fuels-l4", "u1-nptel-fuels-l6"],
  },
  {
    kind: "misconception",
    claim: "Any coal can be turned into coke for a blast furnace.",
    truth: "Only some bituminous coals cake into lumps; non-coking coal cannot form coke and goes mainly to power stations. Coke must be strong and hard, and it serves the furnace as both heat source and reducing agent.",
    src: ["u1-nptel-fuels-l4", "nptel-meb"],
  },
  {
    kind: "explain",
    text: "India grades each coal type on a different basis. Non-coking coal is graded on gross calorific value, G1 being the highest band. Coking coal is graded on ash content, and semi- or weakly coking coal on ash plus moisture.",
    src: ["nptel-meb"],
  },
  {
    kind: "check",
    q: "Two coals give the same heat, but one carries far more ash. Why does it fetch a lower price?",
    options: ["Ash raises the volatile matter reading", "Ash lowers the moisture content", "Ash makes the coal cake in the boiler", "Ash cuts efficiency, adds waste cost"],
    answer: 3,
    why: [
      "Volatile matter is a separate part of the analysis; more ash does not create more volatiles.",
      "Moisture is measured separately; ash does not lower the price by changing it.",
      "Caking is a property of some bituminous coals, not something ash causes.",
      "Higher ash lowers combustion efficiency and adds waste-disposal cost, so the buyer pays less.",
    ],
    concept: "Ash lowers coal value",
    src: ["nptel-meb"],
  },
  {
    kind: "situation",
    role: "Manager",
    scene: "Your mine sells coking coal to a steel plant and non-coking coal to a power station. A new buyer's contract asks you to declare the coking coal's grade by its gross calorific value band.",
    claimBy: "The buyer's agent",
    claim: "All Indian coal is graded by GCV, so declare the band.",
    options: ["Declare a GCV band as asked", "Grade it on ash content instead", "Grade it on sulphur content instead", "Grade it on ash plus moisture instead"],
    answer: 1,
    why: [
      "GCV bands grade non-coking coal; coking coal is graded on a different basis.",
      "Indian coking coal is graded on its ash content; GCV is the basis only for non-coking coal.",
      "Sulphur affects price through emission rules, but it is not the basis of the coking grades.",
      "Ash plus moisture is the basis for semi- and weakly coking coal, not for true coking coal.",
    ],
    concept: "Each coal type has its own grading basis",
    src: ["nptel-meb"],
  },
];
