import type { FlowScreen, Viva } from "@/lib/types";
import { MINE } from "../mine";

/**
 * Concept flow for u0-l6 stage 0, "The Way In". Every claim traces to research/u0-l6.md.
 * Scenes are set around the fictional Kanheri Colliery (src/content/mine.ts). Pins are for the u0-wayin picture.
 * Hidden picture parameters: `plain` = no crew, `one` = only one way in, `air` = arrows show the air.
 */
const { name, depth } = MINE;

const ADIT = { way: 1, block: 0, plain: 1 };
const INCLINE = { way: 2, block: 0, plain: 1 };
const SHAFT = { way: 3, block: 0, plain: 1 };

export const U0L6_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: `${name}, our made-up mine, has two sloping ways in. When it was planned, someone asked: "One is enough. Why pay for a second?" What is the best answer?`,
    options: ["It lets us show visitors around in comfort", "It lets twice as many people work below", "If one is blocked, people can still get out"],
    answer: 2,
    why: [
      "Comfort is not the point. Think of the worst day the mine could have.",
      "That is not the reason. Think of the worst day the mine could have.",
      "A cinema has more than one exit for the same reason. This lesson starts with the ways in, then comes back to the ways out.",
    ],
    concept: "Two ways in are also two ways out",
    src: ["cmr-2017", "msha-hsa-1999"],
  },
  {
    kind: "explain",
    text: "You can enter a building through a door, down a ramp or in a lift. A mine is similar. The way in can be level, sloping or straight down. Two things decide first: how deep the coal is, and the shape of the land.",
    visual: { params: INCLINE },
    src: ["niosh-minefires-ch2", "u2-nptel-ugdev"],
  },
  {
    kind: "explain",
    text: "Sometimes coal shows on the side of a hill. Then people dig straight in, almost level. This way in is an adit. People walk in. If its floor slopes gently towards the outside, water runs out by itself. No pump is needed for it.",
    visual: { params: ADIT },
    deeper: [
      {
        title: "Adit or drift? One word, two meanings",
        text: "American coal books call this level way in a drift. In India, be careful with that word. The Coal Mines Regulations speak of an adit mouth when they mean a level way in. They use drift mostly for a tunnel cut through stone, not coal. Such a stone drift can lie deep inside the mine, for example from one seam to another. A fan drift is different again: it is a passage at the mine's fan. One Indian mining paper writes \"inclines/drifts\" together when it speaks of new ways to move coal out. So when someone says drift, ask two things: where does it start, and where does it go?",
        src: ["niosh-minefires-ch2", "cmr-2017", "sccl-seminar-2010"],
      },
    ],
    src: ["niosh-minefires-ch2", "u2-nptel-ugdev"],
  },
  {
    kind: "check",
    q: "Coal lies 50 m below a flat rice field. There is no hill for miles. Could an adit reach it?",
    options: ["No, there is no hillside to start from", "Yes, if the level tunnel is dug long enough", "Yes, because 50 m is not very deep"],
    answer: 0,
    why: [
      "An adit goes in level. It works only where the land rises and the coal is not below the way in.",
      "A level tunnel never gets any deeper, however long it is.",
      "Even 10 m is too deep for a level tunnel under flat land. It would have to go down.",
    ],
    concept: "An adit needs a hillside",
    terms: ["adit"],
    src: ["u2-nptel-ugdev"],
  },
  {
    kind: "explain",
    text: `Under flat land, the way in can slope down like a ramp. That is an incline. ${name} uses two, to coal ${depth} m deep. People can walk. Coal comes up on a belt, or in tubs: small wagons on rails, pulled by a rope.`,
    visual: { params: INCLINE },
    deeper: [
      {
        title: "A long walk before the work begins",
        text: "Walking down is easy. Walking back up after a shift is not. So where an incline is long, or the walk is very tiring, Indian law wants a proper system to carry people, approved by the Chief Inspector of Mines. One kind is the chair lift: single seats hang on a moving rope, much like a small ropeway. Another is the chair car, which runs on rails. Singareni, a coal company in southern India, began using such systems in 1990. It expects people to reach their work fresher. One of its mines, VK 7 Incline, has five openings in all: two inclines and three shafts. So a mine can mix the kinds.",
        src: ["cmr-2017", "sccl-seminar-2010"],
      },
    ],
    terms: ["incline"],
    src: ["niosh-minefires-ch2", "u2-nptel-ugdev", "cmr-2017"],
  },
  {
    kind: "explain",
    text: "The deeper the coal, the longer the ramp. At some depth a ramp stops making sense. Then the mine digs straight down, like a well, but wide enough for people and machines. That is a shaft. It is the shortest way to deep coal.",
    visual: { params: SHAFT },
    terms: ["shaft"],
    src: ["niosh-minefires-ch2", "u2-nptel-ugdev"],
  },
  {
    kind: "reveal",
    prompt: "You cannot walk down this shaft. Tap each pin to see how people travel in it.",
    visual: { params: SHAFT },
    hotspot: { x: 125, y: 112, title: "Cage", body: "The lift. It hangs on a rope and carries people, or tubs of coal. In some shafts, coal travels in a large container called a skip." },
    more: [
      { x: 285, y: 36, title: "Headgear", body: "The tower over the shaft. The rope runs over its wheels to a strong engine. The engine pulls the cage up and lets it down. That job is called winding." },
      { x: 302, y: 150, title: "Lining", body: "A wall of concrete, brick or metal around the shaft. It keeps the sides from falling in." },
      { x: 125, y: 76, title: "Shaft top", body: "It is kept fenced, so nobody can fall in. Nobody gets on a cage once it is signalled to move, or off before its stopping place." },
    ],
    terms: ["shaft"],
    src: ["cmr-2017", "u2-nptel-ugdev", "usbm-ofr7-76"],
  },
  {
    kind: "check",
    q: "Another mine is planned. Its coal lies 400 m below flat land. Which main way in fits best?",
    options: ["An adit, because it is the easiest to walk", "A shaft, because it is the shortest way down", "An incline, because it needs no lift"],
    answer: 1,
    why: [
      "It is easy to walk, but it needs a hillside. Here the land is flat.",
      "For deep coal, lifting straight up costs the least, so the main way in is a shaft.",
      "At a slope of 30° it would be 800 m long, twice the depth. Every extra metre must be dug, looked after and travelled.",
    ],
    concept: "Deep coal needs a shaft",
    src: ["u2-nptel-ugdev"],
  },
  {
    kind: "explain",
    text: "In 1869 the Avondale mine in America had one shaft, lined with wood. The wood caught fire. Flames, then wreckage, blocked the only way out. More than 100 people died. Its state, Pennsylvania, then required two ways out of every coal mine.",
    visual: { params: { way: 3, block: 1, one: 1 } },
    terms: ["shaft"],
    src: ["msha-hsa-1999"],
  },
  {
    kind: "explain",
    text: "Indian law says the same. Apart from special cases, such as while the ways in are still being made, nobody may work below without at least two ways out to the surface. And a road below must join them. Why? So everyone can reach both.",
    visual: { params: { way: 2, block: 0 } },
    deeper: [
      {
        title: "What the rule asks for",
        text: "This is Regulation 71 of the Coal Mines Regulations 2017. The two ways must be at least 13.5 m apart at every point, and may not open inside the same building. The road that joins them must be at least 1.8 m high and 1.5 m wide, so a person can walk through. If a shaft is deeper than 30 m, machines must carry the people. They must always be ready. Glowing signs mark the escape route. An entrance you can walk through has a gate, kept locked when nobody is below. The Chief Inspector can, by written order, let a limited number of people work even where some working places do not have two ways of escape.",
        src: ["cmr-2017"],
      },
    ],
    src: ["cmr-2017"],
  },
  {
    kind: "check",
    q: "To keep rain out, someone wants one big shed over the tops of both inclines. What is wrong with the idea?",
    options: ["The shed would keep daylight out of both ways in", "Rain would still find its way down both slopes", "One fire there could close both"],
    answer: 2,
    why: [
      "Lamps can solve that. Think about what the two ways are for.",
      "Water is a nuisance, but there is a bigger danger. What if something goes wrong in the shed?",
      "Two ways help only if one accident cannot close both. So the law does not let them open in the same building.",
    ],
    concept: "One accident must not close both ways",
    terms: ["incline"],
    src: ["cmr-2017"],
  },
  {
    kind: "explain",
    text: "Two ways also help on normal days. People below need fresh air. With one hole, air has no easy path through, as in a bottle. With two, a fan keeps it moving: fresh air comes in by one, used air leaves by the other.",
    visual: { params: { way: 2, block: 0, air: 1 } },
    src: ["u2-nptel-ugdev", "niosh-minefires-ch2"],
  },
  {
    kind: "misconception",
    claim: "The second way out is only for emergencies. If it gets blocked, we can clear it when we need it.",
    truth: "In a fire it is too late to start clearing. Both ways must be kept safe all the time, and checked at least every seven days. An unsafe way is used for nothing, except to let air through, until it is made safe.",
    src: ["cmr-2017"],
  },
  {
    kind: "situation",
    role: "Overman",
    scene: `End of shift at ${name}. You are the overman. The rope is about to pull a row of coal tubs up the incline. A tired miner climbs on.`,
    claimBy: "The miner",
    claim: "They are going up anyway. I will hold on tight.",
    options: [
      "Let him ride up this once, if he sits low and holds on tight",
      "Stop the haul, get him off, and send him by the walking road",
      "Tell the engine driver to pull slowly this time",
    ],
    answer: 1,
    why: [
      "Holding on does not make it safe. Tubs can jump the rails, and a rope can break.",
      "Nobody may ride on a tub or on the rope. Miners travel by the separate walking road, or by a system approved for carrying people.",
      "Slow is not safe either. The rule has no exception for a slow pull.",
    ],
    concept: "Never ride what is not meant for people",
    terms: ["overman", "incline"],
    src: ["cmr-2017", "usbm-ic8506"],
  },
];

export const U0L6_VIVA: Viva = {
  q: "A friend asks: how do people get down to the coal, and why does a mine need two ways out?",
  points: [
    { text: "Adit: level, from a hillside where the coal shows.", screen: 2 },
    { text: "Incline: sloping. People walk or use an approved system; coal comes up on a belt or in tubs.", screen: 4 },
    { text: "Shaft: straight down, for deep coal. A cage hangs on a rope.", screen: 6 },
    { text: "Fire or a blockage can close one way, so there must be a second, joined by a road below.", screen: 9 },
    { text: "Air needs two as well: in by one, out by the other.", screen: 11 },
  ],
  src: ["u2-nptel-ugdev", "cmr-2017", "msha-hsa-1999"],
};
