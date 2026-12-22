import type { Lesson } from "@/lib/types";
import { U0L9_FLOW, U0L9_VIVA } from "../../flows/u0-l9";

/** Phase 21, "Mining from Zero", lesson 8. */
export const U0L9: Lesson = {
  id: "u0-l9",
  unitId: "u0",
  title: "The Life of One Tonne of Coal",
  subtitle: "Face, belt, crusher, store, train",
  nextUp: "u0-l1",
  fromZero: true,
  shiftTask: {
    look: "Ask someone who knows the whole mine which link held the coal back most last week: the face, the belts, the crusher, the store or the trains.",
    why: "Every mine has a slowest link, and it can change from week to week. Once you know it, you see why some machines stand waiting.",
    safety: "ask in the office or on the surface. Never step over, reach across or touch a belt, even one that is standing still: it can start.",
  },
  stages: [
    {
      kind: "theory",
      title: "From the face to the train",
      lines: [
        "Coal is broken at the face, loaded, and carried out by belts or, in an opencast mine, by dumpers.",
        "A crusher breaks the big lumps. A store holds the coal until a train comes to the siding.",
        "The whole chain moves only as much as its slowest link.",
      ],
      sim: "u0-tonne",
      // The pins are for the journey view, which each flow screen asks for with the hidden parameter `view: 1`.
      hotspots: [
        { x: 61, y: 234, title: "Face", body: "Where coal is broken out of the coal layer. The journey starts here." },
        { x: 178, y: 192, title: "Conveyor", body: "A long moving belt that carries coal up the incline." },
        { x: 244, y: 100, title: "Crusher", body: "Breaks big lumps into smaller ones." },
        { x: 330, y: 68, title: "Store", body: "Holds coal until a train comes. A tall closed store is a silo." },
        { x: 288, y: 113, title: "Siding", body: "A railway track where trains are loaded with the mine's coal." },
      ],
      drawers: [],
      codex: {
        id: "u0-tonne-journey",
        title: "The life of one tonne of coal",
        bullets: [
          "One tonne = 1,000 kg",
          "Underground: break or cut → load → shuttle car → belts → surface; or load into tubs, hauled out on rails",
          "Opencast: shovel → dumper → crusher or stockpile",
          "Crusher: breaks big lumps; screens sort by size; both need dust control",
          "Store (silo, bunker or stockpile): lets the mine and the trains work at different times",
          "Stacked coal can heat up and catch fire by itself, so Indian law wants heaps sprayed",
          "Siding: samples for quality, weighing, loading into wagons",
          "The slowest link sets the output of the whole chain",
          "Belts: guards on, never clean one that is moving, cross only by a proper crossing, pull cord to stop",
        ],
        formulas: [],
        tags: ["coal journey", "conveyor", "crusher", "silo", "stockpile", "siding", "bottleneck", "belt safety"],
        sims: ["u0-tonne"],
      },
      flow: U0L9_FLOW,
      flowSummary: [
        "Face, belt or dumper, crusher, store, siding: the slowest link sets the pace. Lesson 8.7, on mine machinery, goes deeper into belts.",
        "Crushing makes lumps easy to carry, and washing takes out stone. Lessons 8.3 and 8.4 go deeper.",
        "Stored coal can heat up by itself (Lesson 7.5). Never clean a moving belt: stop it and lock it first. Cross only by a proper crossing.",
      ],
      viva: U0L9_VIVA,
    },
    {
      kind: "sim",
      title: "Find the slowest link",
      brief: "The three sliders set how much coal each link can move in an hour. The dark band shows how much really gets through.",
      sim: "u0-tonne",
      start: { L: 300, B: 150, C: 250 },
      goal: {
        text: "Get 250 t of coal through every hour by changing only one link",
        test: (p, o) => o.out >= 250 && p.L === 300 && p.C === 250,
      },
      insight: "The belt was holding the coal back. Now the crusher's 250 t an hour is the limit, so a belt faster than 250 brings nothing more.",
      concept: "Improve the slowest link",
    },
    {
      kind: "swipe",
      title: "True or false: the coal's journey",
      seconds: 80,
      cards: [
        { text: "A mine's output is set by its fastest machine.", truth: false, why: "The slowest link sets it. Whatever the others could do beyond that is not used." },
        { text: "A store lets the mine go on when no train is there.", truth: true, why: "Coal goes into the store and waits. When the train comes, it is loaded quickly." },
        { text: "A heap of coal can catch fire by itself.", truth: true, why: "Coal takes up oxygen and makes heat. If the heat cannot escape, the heap gets hotter and hotter." },
        { text: "A short cut over a moving belt is fine if you are quick.", truth: false, why: "Cross only by a proper crossing. A belt can pull you in at its rollers." },
        { text: "Big lumps travel on a belt just as well as small pieces.", truth: false, why: "Big lumps can fall off a belt and block machines, so they are crushed." },
        { text: "In an opencast mine, dumpers can carry coal to the crusher.", truth: true, why: "A shovel loads them in the pit. They drive out and tip at the crusher or on a stockpile." },
        { text: "If the last belt in a line stops, the belts before it should keep running.", truth: false, why: "Coal would pile up where they meet. Belts in a line are linked, so that they stop together." },
        { text: "Coal is weighed when a train is loaded.", truth: true, why: "In a loading system that Singareni planned, each load is weighed before it drops into the wagon." },
      ],
      concept: "The coal's journey",
    },
  ],
};
