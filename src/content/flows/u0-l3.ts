import type { FlowScreen, Viva } from "@/lib/types";
import { MINE } from "../mine";

/**
 * Concept flow for u0-l3 stage 0, "Coal, Seams and Rock Layers". Every claim traces to research/u0-l3.md.
 * Scenes are set in the fictional Seam 4 of Kanheri Colliery (src/content/mine.ts).
 * Pins are for the u0-layers picture. `form` 1 and 2 are its two early scenes (swamp, buried peat).
 */
const { name, seam, depth, seamThickness } = MINE;

const FLAT = { T: 0, F: 0 };
const TILTED = { T: 6, F: 0 };
const BROKEN = { T: 0, F: 20 };

export const U0L3_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: `A drill goes down at ${name}. For ${depth} m it brings up only soil and rock. Then it brings up coal. What was that coal, long ago?`,
    options: ["Melted rock that cooled and turned black", "Plants that died in a swamp", "Ash left by huge forest fires"],
    answer: 1,
    why: [
      "Some rocks do form that way. But coal can burn, and what burns in it came from living plants.",
      "Coal began as dead plants. They piled up in wet ground and were buried.",
      "Ash is what remains after the part that burns is gone. Coal still has that part.",
    ],
    concept: "Coal began as plants",
    src: ["usgs-c1143", "u1-nptel-fuels-l1", "usgs-geotime"],
  },
  {
    kind: "explain",
    text: "Imagine a swamp. Plants grow, die and fall into the water. On dry ground they would rot away. Here the water covers them and keeps most of the air out, so they rot very slowly. They pile up as peat: soft, wet and spongy.",
    visual: { params: { form: 1 } },
    src: ["usgs-c1143", "u1-nptel-fuels-l1"],
  },
  {
    kind: "check",
    q: "Dead leaves in a garden soon rot away. Why did the swamp plants not disappear?",
    options: ["Swamp plants were too hard to rot", "The swamp was too cold for rotting", "Water kept most of the air away"],
    answer: 2,
    why: [
      "Some parts, like bark, do last longer. But the main reason is where the plants fell.",
      "Swamps form in warm places too. Look at what covered the plants.",
      "On land, plants rot with the help of oxygen from the air. Under standing water that slows almost to a stop, so plants can pile up.",
    ],
    concept: "Water slows rotting",
    src: ["usgs-c1143"],
  },
  {
    kind: "explain",
    text: "Then a river floods the swamp and drops mud and sand on the peat. More follows, layer on layer. The load squeezes the peat, and deeper down it is hotter. Over millions of years, this turns soft peat into harder, denser coal.",
    visual: { params: { form: 2 } },
    terms: ["peat"],
    src: ["usgs-c1143", "u1-niosh-ic9466", "u1-nptel-fuels-l1"],
  },
  {
    kind: "explain",
    text: "The mud and sand became rock too: shale from mud, sandstone from sand. So coal lies between rock layers, like a sandwich filling. If the swamp returns, another coal layer can form above. A layer of coal is called a seam.",
    visual: { params: FLAT, bigPins: true, focus: [1] },
    deeper: [
      {
        title: "Why the land had to stay steady",
        text: "A thick layer of peat needs luck. The swamp must stay wet for thousands of years. If the land rises, the swamp dries out and the plants rot. If the sea or a river drowns it too soon, the plants stop growing. The best place is land that is stable or sinks slowly. There, new plants can keep piling up on old ones. When a flood finally wins, mud covers everything and that layer is finished. Later a new swamp can start on top. That is one way to get several seams, with rock between them. For Indian coal, moving water is thought to have carried the dead plants into the swamp from elsewhere. Lesson 1.1 explains both ideas.",
        src: ["usgs-c1143", "u1-niosh-ic9466", "u1-nptel-fuels-l1"],
      },
    ],
    src: ["u1-niosh-ic9466", "u1-usbm-ic9370", "u1-nptel-fuels-l1", "niosh-minefires-ch2"],
  },
  {
    kind: "check",
    q: `Suppose another seam lies 30 m below ${seam}. Nothing has turned the layers over. Which seam is older?`,
    options: ["The lower one", `${seam}, the upper one`, "Both are the same age"],
    answer: 0,
    why: [
      "Layers are laid down one on top of another, like newspapers in a pile. The bottom one was there first.",
      "For a layer to rest on something, that something must already be there.",
      "Each swamp grew at its own time. The rock between the seams was laid down in the gap.",
    ],
    concept: "Lower layers are older",
    terms: ["seam"],
    src: ["usgs-geotime"],
  },
  {
    kind: "reveal",
    prompt: `This is the ground at ${name}, cut from the side. Holes A and B were drilled down to ${seam}. Tap each pin.`,
    visual: { params: FLAT },
    hotspot: { x: 200, y: 110, title: "Overburden", body: `All the soil and rock above the coal. Here it is ${depth} m thick. An easy way to remember it: it is the burden lying over the coal.` },
    more: [
      { x: 270, y: 184, title: "Seam", body: `${seam}, the layer of coal. It is ${seamThickness} m thick. The picture draws it thicker.` },
      { x: 130, y: 164, title: "Roof rock", body: "The layer just above the seam. When coal is taken from under it, this rock becomes the roof over your head." },
      { x: 130, y: 205, title: "Floor rock", body: "The layer just below the seam. You will stand on it." },
    ],
    src: ["nptel-smt", "nptel-fuels-m2l8", "niosh-minefires-ch2", "u1-niosh-ic9466"],
  },
  {
    kind: "explain",
    text: "The layers were laid flat. Later, huge forces can tilt them, like lifting one end of a table. The angle between a tilted seam and a level line is its dip. Now the coal at B is deeper, with more overburden above it.",
    visual: { params: TILTED },
    terms: ["seam", "overburden"],
    deeper: [
      {
        title: "Dip has two meanings, and strike goes with it",
        text: "Miners use the word dip in two ways. It is the angle of the slope: \"the dip is 5°\". It is also the downhill direction: \"water runs to the dip\". Uphill is called the rise. There is a third direction. Hold a book at a slant and draw a level line across it, neither up nor down. On a seam, that level line is called the strike. The dip runs straight down the slope, at a right angle to the strike. So a tunnel driven along the strike stays level, and a tunnel driven to the dip goes downhill.",
        src: ["u1-usbm-ic9370", "doe-tid28879"],
      },
    ],
    src: ["u1-usbm-ic9370"],
  },
  {
    kind: "nudge",
    sim: "u0-layers",
    start: { T: 0, F: 0 },
    ask: "Tilt the layers until the coal at hole B is at least 25 m deeper than at hole A.",
    goal: (_p, o) => o.b - o.a >= 25,
    // Only the tilt may change here: the break has not been taught yet.
    couple: (p) => ({ ...p, F: 0 }),
    after: "About 5° is enough. Over 300 m, even a gentle dip makes a big change in depth. Water runs this way too: down the dip.",
    src: ["u1-usbm-ic9370"],
  },
  {
    kind: "explain",
    text: "Sometimes the rock does not just tilt. It breaks, and one side slips past the other. That break is a fault (1). Follow the seam from A and it ends at a wall of rock. It goes on beyond, usually higher or lower.",
    visual: { params: BROKEN, bigPins: true, focus: [4] },
    terms: ["seam"],
    deeper: [
      {
        title: "Finding faults before you meet them",
        text: "From the surface, nobody can see a fault 100 m down. But boreholes give hints. Say the coal gets deeper by about the same amount from hole to hole. That looks like dip. If the depth suddenly jumps between two holes, there may be a fault between them. At one Singareni mine, boreholes and tunnels showed 15 faults. In one part of it, miners ran into two faults they had not expected. Small faults slip easily between holes. So a mine's plan of the ground gets better as the mine goes on, and the people underground help to improve it.",
        src: ["sccl-seminar-2010", "u1-usbm-ic9370", "u1-niosh-ic9466"],
      },
    ],
    src: ["u1-usbm-ic9370"],
  },
  {
    kind: "check",
    q: "Four holes stand in a line on level ground, 100 m apart. They meet the same seam at 120 m, 125 m, 130 m and 160 m. What is the best guess?",
    options: ["A steady dip through all four holes", "A gentle dip, then a fault before the last hole", "A flat seam, with one hole measured wrongly"],
    answer: 1,
    why: [
      "A steady dip would put the last hole near 135 m. Compare that with 160 m.",
      "The first three drop 5 m each time: dip. Then comes a jump of 30 m, as if one side had slipped down.",
      "A flat seam would sit at one depth. These depths change even between the first holes.",
    ],
    concept: "Steady change is dip, a jump hints at a fault",
    terms: ["seam"],
    src: ["u1-usbm-ic9370"],
  },
  {
    kind: "misconception",
    claim: "A seam is like a sheet of paper: flat, whole and equally thick everywhere.",
    truth: "It may dip or be cut by a fault. In places, an ancient river cut into the coal and left sand, so there is sandstone where coal should be. That gap is called a washout.",
    terms: ["fault"],
    src: ["u1-usbm-ic9370", "u1-niosh-ic9466"],
  },
  {
    kind: "situation",
    role: "Overman",
    scene: `You are the overman of this part of ${seam}. The coal suddenly ends at a wall of broken rock. No fault is marked on the plan.`,
    claimBy: "A miner",
    claim: "Let us dig into that rock right now and find the coal.",
    options: [
      "Agree, and let the crew dig on into the rock until they find the coal",
      "Say the seam ends here, stop all work and close the place for good",
      "Fence it off, report it, make the roof safe, and get the break onto the plan",
    ],
    answer: 2,
    why: [
      "Rock around a fault is often cracked, and blocks can fall. Make the roof safe first, and watch for gas and water.",
      "A fault usually moves the seam rather than ending it. How far it moved must be worked out before anyone gives up on it.",
      "The roof near a fault is often weak. Your seniors must know, and the plan must show each fault, with how far and which way it moved.",
    ],
    concept: "At a fault: safety first, then the plan",
    terms: ["overman", "fault"],
    src: ["u1-usbm-ic9370", "cmr-2017"],
  },
];

export const U0L3_VIVA: Viva = {
  q: "Someone hands you a piece of coal and asks: where did this come from, and why was it in a layer?",
  points: [
    { text: "Plants died in a swamp, and water slowed their rotting. They became peat.", screen: 1 },
    { text: "Mud and sand buried the peat. Pressure, heat and time made coal.", screen: 3 },
    { text: "The mud and sand became rock, so coal lies in a layer, called a seam.", screen: 4 },
    { text: "The rock and soil above the seam is the overburden.", screen: 6 },
    { text: "Later the layers tilted, which is dip, or broke and slipped, which is a fault.", screen: 9 },
  ],
  src: ["usgs-c1143", "u1-usbm-ic9370", "nptel-smt"],
};
