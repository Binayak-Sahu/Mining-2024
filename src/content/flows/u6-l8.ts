import type { FlowScreen, Viva } from "@/lib/types";
import { MINE } from "../mine";

/**
 * Concept flow for u6-l8 stage 0, "Bord & Pillar from Zero". Every claim traces to research/u6-l8.md.
 * Scenes are set in the fictional Seam 4 of Kanheri Colliery (src/content/mine.ts).
 * Pins are for the u6-bord picture at 120 m deep with 4.2 m galleries.
 */
const { name, seam, depth, galleryWidth, seamThickness } = MINE;

/** The picture without its "Dip" arrow, until the dip and rise screen teaches the word. */
const NO_DIP = { H: depth, B: galleryWidth, dip: 0 };

export const U6L8_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: `Picture ${name}, a coal mine we made up. Its coal is a layer called ${seam}, under ${depth} m of rock. Why not dig out the whole layer at once?`,
    options: [
      "Trucks could not carry that much coal away in time",
      "Nothing would be left to hold up the rock above",
      "Too much fresh air would rush in from the surface",
    ],
    answer: 1,
    why: [
      "Transport decides how fast coal leaves the mine. It does not decide whether an empty space that wide can stand.",
      "The coal is holding up the rock. Take away that support and the ground caves in.",
      "Fresh air is something every working place needs, and a mine uses fans to bring it in.",
    ],
    concept: "Why the whole seam is not taken at once",
    src: ["mark-mccall-1997", "niosh-minefires-ch2"],
  },
  {
    kind: "explain",
    text: "Miners cut tunnels (purple) through the coal and leave big blocks (grey) between them. The blocks help hold up the rock, like columns in a car park. A tunnel is a bord, a block is a pillar. The method is called bord and pillar.",
    visual: { params: NO_DIP },
    src: ["niosh-minefires-ch2", "sccl-seminar-2010", "galvin-1999"],
  },
  {
    kind: "reveal",
    visual: { params: NO_DIP },
    prompt: `The top picture shows ${seam} from above. The lower one shows it cut from the side. Tap each blue pin to meet seven words.`,
    hotspot: { x: 182, y: 238, title: "Seam", body: `The layer of coal. Ours is ${seamThickness} m thick.` },
    more: [
      { x: 157.5, y: 220, title: "Roof", body: "The rock right above your head when you stand in a tunnel." },
      { x: 306, y: 254, title: "Floor", body: "The rock under your feet." },
      { x: 231.75, y: 110, title: "Gallery", body: "A tunnel cut through the seam. Bord and gallery mean the same thing here." },
      { x: 231.75, y: 85, title: "Pillar", body: "A block of coal left standing, with galleries on all sides." },
      { x: 256.5, y: 110, title: "Junction", body: "Where two galleries cross. The gap under the roof is widest here, so the roof needs extra care." },
      { x: 322, y: 110, title: "Face", body: "The far end of a gallery, where coal is cut. It moves forward as work goes on." },
    ],
    src: ["niosh-minefires-ch2", "cmr-2017", "mark-karabin-2002", "galvin-1999"],
  },
  {
    kind: "reveal",
    prompt: `${seam} slopes gently, like a tilted table. Miners give directions by that slope and by the face. Tap each pin.`,
    hotspot: { x: 361, y: 118, title: "Dip", body: "Downhill along the seam. Water in the mine runs this way. Dip also means the angle: how steep the seam is." },
    more: [
      { x: 361, y: 50, title: "Rise", body: "Uphill along the seam, the opposite of dip." },
      { x: 231.75, y: 60.5, title: "Level", body: "A gallery driven straight across the slope, towards neither dip nor rise. It stays flat, like a path round a hillside." },
      { x: 322, y: 159.5, title: "Inbye", body: "Towards the face. You walk inbye to reach your work." },
      { x: 62, y: 159.5, title: "Outbye", body: "Away from the face, back towards the way out." },
    ],
    terms: ["face", "dip", "rise"],
    src: ["u1-usbm-ic9370", "doe-tid28879", "niosh-minefires-ch2", "cmr-2017", "kaku-2021"],
  },
  {
    kind: "check",
    q: `Your shift in ${seam} is over. You leave the face and walk back towards the way out. Which way are you going?`,
    options: ["Inbye", "Outbye", "To the dip", "To the rise"],
    answer: 1,
    why: [
      "Inbye is the way you came when you started the shift, going to the face.",
      "Outbye means away from the face. It stays outbye whether the road goes up, down or level.",
      "Dip is about slope. Nothing here says the road runs downhill.",
      "Rise is about slope. Nothing here says the road climbs.",
    ],
    concept: "Inbye and outbye",
    terms: ["face"],
    src: ["niosh-minefires-ch2", "u1-usbm-ic9370"],
  },
  {
    kind: "explain",
    text: "Main tunnels, called main roadways (1), lead into the seam. Galleries turn off them into a panel (2), a large group of pillars. A wide band of coal, the barrier (3), surrounds the panel. If pillars fail, it is meant to keep the failure inside.",
    visual: { bigPins: true, focus: [0, 1, 2] },
    terms: ["seam", "gallery"],
    deeper: [
      {
        title: "Why a barrier is so wide",
        text: "Imagine one panel pillar crushing. Its load moves to its neighbours. They may crush too, and the failure can run through the panel. A barrier is there to stop that run. It is made much wider than it is high, because a wide, low block of coal keeps its strength better than a narrow, tall one. A careful designer sizes it as if every pillar inside the panel had already failed. A barrier also takes some of the load while the panel is standing, so the pillars inside carry less than the full load.",
        src: ["zipf-ch59"],
      },
    ],
    src: ["zipf-ch59", "usbm-ic9403", "niosh-minefires-ch2"],
  },
  {
    kind: "explain",
    text: "Firing safely at a blasted face (1) means keeping this order. Drill the holes. Others take shelter. Test for gas. If there is none, put in explosive and plug the holes. Test again. The shotfirer takes shelter too, then fires.",
    visual: { bigPins: true, focus: [3] },
    terms: ["face"],
    deeper: [
      {
        title: "Why shelter first, and why test twice?",
        text: "The shotfirer fires the blast. Before he puts any explosive in, he sees that everyone nearby, except his helpers, has taken proper shelter, and that nobody can walk up. Then he tests all around for firedamp, which can explode: immediately before the explosive goes in, and again before he fires. If there is gas, nothing is loaded or fired there, or farther along the used air's path, until the gas is cleared and the place declared safe. A hole that gives off gas, or has a break in it, gets no explosive. He takes shelter himself before firing. Afterwards, nobody else goes in until he has examined the place and it is declared safe.",
        src: ["cmr-2017"],
      },
      {
        title: "Cutting without blasting",
        text: "Some mines use a continuous miner instead of drilling and blasting. It is a machine on crawler tracks with a turning drum full of cutting bits. The drum cuts coal straight from the face, and arms sweep it onto a short conveyor that carries it to the back. Shuttle cars, which are electric vehicles on rubber tyres, take turns to carry it to the belt. The machine cuts and loads in one go. The roof over the last cut still has to be supported before that place is cut again, often with steel bolts that bind the rock layers into a beam. Some Indian mines use these machines too.",
        src: ["niosh-minefires-ch2", "sccl-seminar-2010"],
      },
    ],
    src: ["cmr-2017", "u4-ic8925", "sccl-seminar-2010", "nptel-fuels-m2l8", "niosh-minefires-ch2"],
  },
  {
    kind: "explain",
    // Added 2026-12-23 when the blasting screen was split; 14 is the first unused number, so saved reviews keep theirs.
    savedAs: 14,
    text: "Going back in safely has an order too. Let the fumes clear. Before others enter, examine the roof, dress it and support it where needed. Then load the coal. The roof also needs permanent supports.",
    visual: { bigPins: true, focus: [3] },
    terms: ["roof", "dressing"],
    src: ["cmr-2017", "u4-ic8925", "sccl-seminar-2010", "nptel-fuels-m2l8"],
  },
  {
    kind: "explain",
    text: "Fresh air comes in by one roadway, the intake (1). It sweeps the face (2) and carries off dust and methane. It leaves by the return (3). Walls called stoppings, the dark bars, keep them apart. Where they cross, an air bridge carries one over.",
    visual: { params: { air: 1 }, bigPins: true, focus: [4, 3, 5] },
    terms: ["face", "stopping"],
    src: ["niosh-minefires-ch2"],
  },
  {
    kind: "explain",
    text: "The work has two phases. Development cuts galleries and leaves pillars. Later, depillaring takes the pillars too, starting at the inbye end (1) and working back outbye (2). The roof behind can then cave in. That emptied area is the goaf.",
    visual: { bigPins: true, focus: [6, 7] },
    terms: ["gallery", "pillar", "inbye", "outbye", "roof"],
    src: ["niosh-minefires-ch2", "nptel-fuels-m2l8", "cmr-2017"],
  },
  {
    kind: "explain",
    text: `Deeper coal has more rock on top, so each pillar carries more weight. The law sets a least distance between pillar centres, measured middle to middle. It grows with depth. In ${seam}, at ${depth} m with ${galleryWidth} m galleries, it is 22.5 m.`,
    visual: {},
    terms: ["pillar", "gallery"],
    deeper: [
      {
        title: "How the law's table works",
        text: "Regulation 111(4) of the Coal Mines Regulations 2017 gives a table. Pick the row for your depth and the column for your gallery width, then read the least distance between the centres of two neighbouring pillars. For galleries over 3.6 m and up to 4.2 m wide it reads: 18 m down to 60 m deep, 19.5 m down to 90 m, 22.5 m down to 150 m, 30.5 m down to 240 m, 39.5 m down to 360 m, and 45 m below that. Wider galleries need bigger distances. These are least values. A mine may choose more, and the Chief Inspector of Mines can allow a different size in writing.",
        src: ["cmr-2017"],
      },
    ],
    src: ["cmr-2017", "usbm-ic9403"],
  },
  {
    kind: "explain",
    text: "Look at the outlined square, 22.5 m wide. Its pillar is 22.5 − 4.2 = 18.3 m wide. The purple strip is the coal taken: about 34 % of the square. The square grid is a simplification: Regulation 111(3) only says pillars are normally rectangular.",
    visual: {},
    terms: ["pillar"],
    src: ["cmr-2017"],
  },
  {
    kind: "check",
    q: `An engineer makes the pillars in ${seam} bigger and keeps the galleries ${galleryWidth} m wide. What changes during development?`,
    options: [
      "More coal is taken, because each block is now larger",
      "Less coal is taken, but the roof is held up better",
      "The same coal is taken, because the galleries have not changed",
    ],
    answer: 1,
    why: [
      "The block is the part that stays behind. Ask what a larger block does to the share that leaves.",
      "Bigger pillars are safer but keep more coal in the ground for now. Pillars that are too small can fail.",
      "Each gallery is as wide as before. Look again at how many galleries now fit into the same area.",
    ],
    concept: "Pillar size: safety against coal taken",
    terms: ["pillar", "gallery", "development"],
    src: ["zipf-ch59", "nptel-ugmetal-l35"],
  },
  {
    kind: "misconception",
    claim: "The coal left in pillars is wasted.",
    truth: "The pillars are doing a job: they hold up the roof while the panel is opened. Where conditions allow, depillaring takes them later and leaves goaf. It needs written permission from the Regional Inspector. Some coal does stay behind, for example in barriers.",
    terms: ["panel", "depillaring", "goaf", "regional-inspector", "barrier"],
    src: ["niosh-minefires-ch2", "cmr-2017", "usbm-ic9403", "sccl-seminar-2010"],
  },
  {
    kind: "situation",
    role: "Overman",
    scene: `You are the overman of this part of ${seam}. Loading is behind. A loader points at the pillar next to you.`,
    claimBy: "The loader",
    claim: "Good coal! Let us shave one metre off its side.",
    options: [
      "Allow it, but only one metre and only from one side",
      "Allow it, once extra supports are standing beside the pillar",
      "Refuse, and keep the pillar at its full size",
    ],
    answer: 2,
    why: [
      "A metre still changes the pillar. Its size was set for this depth, not for today's loading.",
      "Extra supports help at the working place. They cannot stand in for a pillar that carries the rock above.",
      "No pillar may be reduced without the Regional Inspector's written permission. In your district, you enforce that.",
    ],
    concept: "No reducing pillars without permission",
    terms: ["overman", "pillar"],
    src: ["cmr-2017", "mark-karabin-2002"],
  },
];

export const U6L8_VIVA: Viva = {
  q: "Your friend has never seen a mine. Explain bord and pillar in one minute.",
  points: [
    { text: "Tunnels called bords or galleries are cut through the coal seam.", screen: 1 },
    { text: "Blocks of coal called pillars are left to hold up the roof.", screen: 1 },
    { text: "Deeper coal needs bigger pillars, so less is taken at first.", screen: 10 },
    { text: "Air comes in one way, sweeps the face and leaves another way.", screen: 8 },
    { text: "Later the pillars are taken too, and the empty area is the goaf.", screen: 9 },
  ],
  src: ["niosh-minefires-ch2", "cmr-2017"],
};
