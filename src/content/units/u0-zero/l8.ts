import type { Lesson } from "@/lib/types";
import { U0L8_FLOW, U0L8_VIVA } from "../../flows/u0-l8";

/** u0-l8 "Who Does What" (Phase 21, from zero). Claims: research/u0-l8.md. */
export const U0L8: Lesson = {
  id: "u0-l8",
  unitId: "u0",
  title: "Who Does What",
  subtitle: "One shift, from miner to inspector",
  nextUp: "u0-l9",
  fromZero: true,
  shiftTask: {
    look: "Ask in the mine office who the sirdar, the overman and the assistant manager are for the place you work in or visit, on your shift.",
    why: "When something is wrong there is no time to look up a name. You should already know whom to tell.",
    safety: "do this before the shift, on the surface. If you see danger, do not wait to find the right person: stop work there and tell the nearest official at once.",
  },
  stages: [
    {
      kind: "theory",
      title: "The people of one shift",
      lines: [
        "The sirdar inspects a district before and during the shift. The overman, one rung up, is in charge of a district too.",
        "The assistant manager runs a part of the mine, the manager runs all of it, and the owner and agent provide the money.",
        "If you see danger, stop work there. If you can't deal with it, tell an official at once. Government inspectors check from outside.",
      ],
      sim: "u0-who",
      simParams: { who: 0 },
      hotspots: [
        { x: 354, y: 32, title: "Government inspector", body: "Checks the mine from outside the company." },
        { x: 186, y: 128, title: "Manager", body: "Responsible for running the whole mine." },
        { x: 186, y: 212, title: "Overman", body: "In charge of a district, above the sirdar." },
        { x: 186, y: 254, title: "Sirdar", body: "Inspects a district before and during the shift." },
        { x: 356, y: 86, title: "Surveyor", body: "Measures the mine and draws its plans." },
        { x: 356, y: 254, title: "Shotfirer", body: "In charge of loading explosives into drilled holes, and fires them himself." },
      ],
      drawers: [],
      codex: {
        id: "u0-who-does-what",
        title: "Who does what in a mine",
        bullets: [
          "Sirdar (CMR 2017, Reg. 48, 129): inspects his district before and during the shift; withdraws people from a danger that can't be removed at once",
          "Overman: in charge of a district or part of the mine; superior to the sirdar",
          "Assistant manager: just below the manager; does the manager's duties when the manager is away",
          "Manager (OSH Code 2020): overall management, control, supervision and direction of the mine",
          "Owner and agent: provide money and whatever else is needed to follow the law",
          "Surveyor (Reg. 53): answers for the plans he signs. Safety officer: spreads safe practice. Ventilation officer (Reg. 46): air, gas, dust, fire. Shotfirer: fires the shots himself",
          "Everyone: examine your place; at danger stop work there, then remove it safely or tell an official",
          "Chief Inspector and Regional Inspector: government, outside the company",
        ],
        formulas: [],
        tags: ["sirdar", "overman", "assistant manager", "manager", "surveyor", "shotfirer", "inspector", "DGMS"],
        sims: ["u0-who"],
      },
      flow: U0L8_FLOW,
      flowSummary: [
        "The sirdar inspects a district and clears people from danger. The overman is above him, then the assistant manager, then the manager.",
        "If you see danger, stop work there. If you can't deal with it, tell an official at once.",
        "Inspectors check from outside. Lesson 10.1, Statutory Architecture & Duties, and the CMR 2017 law book go deeper.",
      ],
      viva: U0L8_VIVA,
    },
    {
      kind: "sim",
      title: "Find the right person",
      brief: "Choose a name from the buttons to see that person's job and who is one step above.",
      sim: "u0-who",
      start: { who: 1 },
      goal: { text: "The manager is ill today. Pick the person who must do the manager's duties", test: (p) => Math.round(p.who) === 3 },
      insight: "The assistant manager steps in, with the same duties and the same responsibility. The overman ranks lower and has a district to look after. The law adds that the manager is still not free of his own responsibility.",
      concept: "The assistant manager stands in for the manager",
    },
    {
      kind: "swipe",
      title: "True or false: who does what",
      seconds: 80,
      cards: [
        { text: "The sirdar ranks above the overman.", truth: false, why: "It is the other way round. The overman ranks above the sirdar." },
        { text: "The sirdar inspects his district before the shift and again during it.", truth: true, why: "One check is not enough. He looks at the air, gas, the roof and the walls." },
        { text: "The assistant manager ranks just below the manager.", truth: true, why: "He is above the overman and the sirdar, and does the manager's duties when he is away." },
        { text: "The surveyor answers for the plans he signs.", truth: true, why: "He measures the mine, draws the plans and is responsible for them being right." },
        { text: "The mine has a safety officer, so miners need not look for danger.", truth: false, why: "Everyone must take reasonable care. Each miner examines his own place too." },
        { text: "A Regional Inspector is hired by the mine's owner.", truth: false, why: "He is a government inspector. He must have no personal stake in the mine." },
        { text: "If a danger can't be removed at once, the sirdar must take everyone out of that place.", truth: true, why: "He stays until the danger is removed or every way in is fenced off." },
        { text: "A shotfirer may hand over the firing to a helper.", truth: false, why: "Helpers may work under him, but he must fire the shots himself." },
      ],
      concept: "Who does what in a mine",
    },
  ],
};
