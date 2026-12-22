import type { Lesson } from "@/lib/types";
import { U0L6_FLOW, U0L6_VIVA } from "../../flows/u0-l6";

/** u0-l6 "The Way In" (Phase 21, "Mining from Zero"). */
export const U0L6: Lesson = {
  id: "u0-l6",
  unitId: "u0",
  title: "The Way In",
  subtitle: "Adit, incline, shaft, and two ways out",
  nextUp: "u0-l7",
  fromZero: true,
  shiftTask: {
    look: "Ask to see your mine's plan in the office. Find every way in, and trace with a finger how your working area reaches two of them.",
    why: "On a bad day there is no time to learn the way. People who already know both ways out lose no time.",
    safety: "trace it on the plan. Below, go only where you are authorised. Never ride on a tub or haulage rope, or on a belt not permitted for carrying people.",
  },
  stages: [
    {
      kind: "theory",
      title: "Three ways in, two ways out",
      lines: [
        "Coal is reached by an adit (level, from a hillside), an incline (sloping) or a shaft (straight down).",
        "Depth and the shape of the land decide first; then the cost.",
        "Every working needs at least two ways out to the surface, joined below. Air uses them too: in by one, out by the other.",
      ],
      sim: "u0-wayin",
      simParams: { way: 3, block: 0 },
      hotspots: [
        { x: 125, y: 112, title: "Cage", body: "The lift that hangs on a rope and carries people or tubs." },
        { x: 285, y: 36, title: "Headgear", body: "The tower with the wheels that carry the rope." },
        { x: 302, y: 150, title: "Lining", body: "A wall that keeps the sides of the shaft from falling in." },
        { x: 125, y: 76, title: "Shaft top", body: "Kept fenced, so nobody can fall in." },
      ],
      drawers: [],
      codex: {
        id: "u0-way-in",
        title: "The way in, and the two ways out",
        bullets: [
          "Adit: level or almost level, from a hillside; it works where the coal is not below it. US books call it a drift",
          "Drift in the Coal Mines Regulations: mostly a tunnel through stone",
          "Incline: sloping; people walk or use an approved man-riding system; coal on a belt or in tubs",
          "Shaft: vertical; the main way in for deep coal; people ride in a cage",
          "Winding: raising and lowering the cage by rope; headgear: the tower over the shaft",
          "At least two outlets to the surface, not in the same building, joined by a walkable road (CMR 2017, Reg. 71)",
          "Outlets are checked at least every seven days; an unsafe one is used only as an airway until made safe (CMR 2017)",
          "Air comes in by one way and leaves by another",
          "Nobody rides on a tub or haulage rope (CMR 2017)",
        ],
        formulas: [],
        tags: ["adit", "drift", "incline", "shaft", "cage", "headgear", "outlets"],
        sims: ["u0-wayin"],
      },
      flow: U0L6_FLOW,
      flowSummary: [
        "Level from a hillside is an adit, sloping is an incline, straight down is a shaft. Lesson 2.1, Access Selection & Shaft Pillars, goes deeper.",
        "Every mine needs two ways out, joined by a road below. One accident must not close both.",
        "The same two ways let air flow in and out. The next lesson is about air, gas and water.",
      ],
      viva: U0L6_VIVA,
    },
    {
      kind: "sim",
      title: "Block a way and find the way out",
      brief: "Choose a kind of way in and what is blocked. The arrows show how the crew can get out.",
      sim: "u0-wayin",
      start: { way: 2, block: 0 },
      goal: {
        text: "Both ways in stay open at the top, but the crew can reach only one of them",
        test: (_p, o) => o.open === 2 && o.reach === 1,
      },
      insight: "Two holes at the top are not enough. The road between them below must be open too. If it is blocked or dangerous, only the people needed to clear or repair it, or to make another way out, may work below.",
      concept: "Two ways out must be joined below",
    },
    {
      kind: "swipe",
      title: "True or false: ways in and out",
      seconds: 80,
      cards: [
        { text: "An adit is a level way in from a hillside.", truth: true, why: "It may slope very gently, so that water runs out by itself." },
        { text: "An incline goes straight down like a well.", truth: false, why: "That is a shaft. An incline slopes like a ramp." },
        { text: "Deep coal under flat land is best reached by an adit.", truth: false, why: "An adit needs a hillside. Deep coal needs a shaft." },
        { text: "The cage in a shaft hangs on a rope.", truth: true, why: "The rope runs over the headgear to an engine that winds it." },
        { text: "In every book and mine, drift means the same thing.", truth: false, why: "In American books it is the level way in. In the Indian regulations it is mostly a tunnel through stone." },
        { text: "Both ways out may open inside the same building.", truth: false, why: "Then one fire could close both. The law does not allow it." },
        { text: "A miner may ride up on the coal tubs if he is careful.", truth: false, why: "Nobody may ride on a tub or on the rope that pulls it." },
        { text: "Air can come in by one way and leave by the other.", truth: true, why: "That is a second reason why a mine needs two." },
      ],
      concept: "Ways in and ways out",
    },
  ],
};
