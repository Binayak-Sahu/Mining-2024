import type { FlowScreen, Viva } from "@/lib/types";
import { MINE, PIT } from "../mine";

/**
 * Concept flow for u0-l9 stage 0, "The Life of One Tonne of Coal". Every claim traces to research/u0-l9.md.
 * Scenes are set in the fictional Kanheri Colliery and Belkhari Opencast Mine (src/content/mine.ts).
 * Pins are for the journey view (`view: 1`) of the u0-tonne picture.
 */
const { name } = MINE;

/** Invented for this lesson, not in mine.ts: what Kanheri brings up in one day, tonnes. A 4,000 t train is a sourced size. */
const KANHERI_DAY = "2,000";
const TRAIN = "4,000";

const JOURNEY = { view: 1 };

export const U0L9_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: `At ${name}, coal rides to the surface on long moving belts. They are already full all day. Now a new machine digs coal twice as fast. How much more coal reaches the surface?`,
    options: ["Twice as much as before", "About half as much again", "No more than before"],
    answer: 2,
    why: [
      "Digging has doubled. But follow the coal: what must it travel on next?",
      "That would need some spare room on the belts. Read again how full they are.",
      "The belts were full, so the extra coal has to wait. A chain moves only as much as its slowest link.",
    ],
    concept: "The slowest link sets the pace",
    src: ["sccl-seminar-2010"],
  },
  {
    kind: "reveal",
    visual: { params: JOURNEY },
    prompt: "One tonne is 1,000 kg, as heavy as twenty 50 kg sacks. Follow one tonne of coal from the face to the siding. The picture is not to scale. Tap each pin.",
    hotspot: { x: 61, y: 234, title: "Face", body: "The end of the tunnel, where coal is broken out of the coal layer. The journey starts here." },
    more: [
      { x: 178, y: 192, title: "Conveyor", body: "A long moving belt. It carries the coal up the incline, the sloping way out." },
      { x: 244, y: 100, title: "Crusher", body: "A machine that breaks big lumps into smaller ones." },
      { x: 330, y: 68, title: "Store", body: "Coal waits here until a train comes. This tall closed store is called a silo." },
      { x: 288, y: 113, title: "Siding", body: "A railway track where trains are loaded with the mine's coal." },
    ],
    src: ["niosh-minefires-ch2", "sccl-seminar-2010", "nptel-smt", "sccl-chp-jvr", "dgms-circulars", "cmr-2017"],
  },
  {
    kind: "explain",
    text: "At the face (1), explosives break the coal loose, or a machine cuts it. Then it is loaded and carried a short way, sometimes by a shuttle car, an electric truck. The car unloads it where the belt begins (2).",
    visual: { params: JOURNEY, bigPins: true, focus: [0, 1] },
    terms: ["face"],
    deeper: [
      {
        title: "Tubs, loaders and shuttle cars",
        text: "Indian mines have carried coal from the face in several ways. In the oldest, people load it by hand into tubs, small wagons on rails, and ropes pull the tubs out. Loading machines have replaced hand loading in many mines. In 2010, Singareni, a large coal company in the south, still used hand loading in some mines, along with loading machines, coal cutting machines and other methods. At one of its mines, a remote-controlled machine cut the coal and loaded a shuttle car, which held 9 tonnes. The car took it to a feeder breaker, a machine that breaks the lumps and feeds them on to the belt. Belts did the rest.",
        src: ["sccl-seminar-2010"],
      },
    ],
    src: ["nptel-fuels-m2l8", "niosh-minefires-ch2", "sccl-seminar-2010"],
  },
  {
    kind: "explain",
    text: "The belt is one long loop, turned by a motor at big rollers. The coal simply rides on top. Usually there are several belts in a row. Each belt drops its coal on to the next, until the last one brings it up the incline.",
    visual: { params: JOURNEY, bigPins: true, focus: [1] },
    terms: ["incline"],
    src: ["usbm-ic8506", "niosh-minefires-ch2", "sccl-seminar-2010"],
  },
  {
    kind: "check",
    q: "Three belts carry coal one after another: A feeds B, and B feeds C. Suddenly C stops. What should A and B do?",
    options: ["Stop as well, at once", "Run on, so that no time is lost", "Run on at half speed until C is repaired"],
    answer: 0,
    why: [
      "C cannot take the coal away. If A and B run on, coal piles up where B drops on to C. So the belts are linked to stop together.",
      "Think of the spot where B drops its coal on to C. Where would that coal go now?",
      "Half as much coal per minute would still arrive at C. And C is standing still.",
    ],
    concept: "Belts in a line stop together",
    src: ["usbm-ic8506", "cmr-2017"],
  },
  {
    kind: "explain",
    text: `At ${PIT.short}, our opencast mine, there is no tunnel. A shovel loads broken coal into a dumper, a big tipping truck. It drives out of the pit and tips into the crusher (1), or on to a stockpile, a heap for later.`,
    visual: { params: JOURNEY, bigPins: true, focus: [2] },
    terms: ["opencast", "crusher"],
    src: ["nptel-smt"],
  },
  {
    kind: "explain",
    text: "Why crush? Blasted coal comes in all sizes. Big lumps can fall off a belt or block the next machine. So a crusher breaks them. Screens, which work like kitchen sieves, sort the pieces by size. Both jobs make dust, so water is often sprayed.",
    visual: { params: JOURNEY, bigPins: true, focus: [2] },
    terms: ["conveyor"],
    src: ["nptel-smt", "u4-ic8925", "nptel-fuels-m2l9", "cmr-2017"],
  },
  {
    kind: "explain",
    text: "A mine sends up coal bit by bit, all day. A train arrives and wants a whole load at once. The store (1) sits between them, like a water tank on a roof. If one side stops for a while, the other can go on.",
    visual: { params: JOURNEY, bigPins: true, focus: [3] },
    deeper: [
      {
        title: "How big is a store?",
        text: "Plans from Singareni give an idea. A tender asked for trains of 3,600 to 4,000 tonnes to be filled in under two hours each. For a large opencast mine, the company planned a store of 21,000 tonnes, about five full trains. Coal would slide down its sloping sides to openings, where feeders move it on to belts below. Tall or long, the idea is the same. A store cannot make a slow mine fast: over a long time, no more coal can leave than comes in. It stops a short delay on one side from becoming a delay on the other.",
        src: ["sccl-prewt-loading", "sccl-chp-jvr", "u5-nptel-smt2"],
      },
    ],
    src: ["u5-nptel-smt2", "sccl-prewt-loading"],
  },
  {
    kind: "check",
    q: `${name} brings up ${KANHERI_DAY} t of coal a day. A train takes ${TRAIN} t and must be full in two hours. How much coal should be waiting in the store?`,
    options: ["None, the belt can fill the train directly", "Nearly a full train load, about two days of coal", "About a quarter of a load, half a day of coal"],
    answer: 1,
    why: [
      "In two hours the belt brings up only a small part of a day's coal. Compare that with what the train takes.",
      `${TRAIN} ÷ ${KANHERI_DAY} = 2 days. In the two hours of loading, the mine adds only a little.`,
      "Then the belt would have to bring the other three quarters in two hours. That is a day and a half of work.",
    ],
    concept: "The store fills slowly and empties fast",
    src: ["sccl-prewt-loading", "u5-nptel-smt2"],
  },
  {
    kind: "misconception",
    claim: "Coal in a heap is safe. It just sits there until somebody sets fire to it.",
    truth: "Coal slowly takes up oxygen from the air, and that makes heat. Deep in a heap the heat may not escape, and the coal can catch fire by itself. So Indian law wants heaps sprayed regularly, with water or a material that resists or stops fire.",
    src: ["doe-tid28879", "cmr-2017"],
  },
  {
    kind: "explain",
    text: "The last stop is the siding (1). In one Singareni plan, samples taken from the belt show the quality, and each load is weighed before it drops into a wagon. In India, trains mostly carry coal far, trucks short distances.",
    visual: { params: JOURNEY, bigPins: true, focus: [4] },
    terms: ["siding"],
    deeper: [
      {
        title: "Stone, ash and the buyer",
        text: "Our tonne is never pure coal. Some stone comes along, and minerals are mixed into the coal itself. They do not burn. What stays behind in the fire is ash. A buyer pays for heat, so more ash means a lower price. Some coal is therefore washed: coal is lighter than stone, so in a suitable liquid the two can be separated. And where does the tonne go? About three quarters of India's coal goes to the power sector, to make electricity. That figure is from a course that used numbers from around 2012. Steel, cement and fertiliser plants use coal too.",
        src: ["nptel-fuels-m2l9", "u1-nptel-fuels-l4", "nptel-meb", "u1-nptel-fuels-l3"],
      },
    ],
    src: ["sccl-chp-jvr", "dgms-circulars", "u5-nptel-smt2"],
  },
  {
    kind: "check",
    q: "At a mine, loading can move 200 t an hour, the belt 300 t and the crusher 150 t. The manager can improve only one of them. Which one brings more coal to the train?",
    options: ["The belt", "The loading at the face", "The crusher"],
    answer: 2,
    why: [
      "The belt can already carry more than it is given. More room on it would stay empty.",
      "More coal from the face would only wait in front of another link. Which link is that?",
      "Only 150 t an hour gets through now. A faster crusher lets up to 200 t pass. Then loading becomes the slowest link.",
    ],
    concept: "Improve the slowest link first",
    src: ["sccl-seminar-2010"],
  },
  {
    kind: "explain",
    text: "Belts can kill. In US coal mines from 1956 to 1966, most people killed by belts were pulled into the ends while cleaning them. So keep guards (covers) on. Never clean a moving belt. Cross only by a proper crossing. Pull cords stop it.",
    visual: { params: JOURNEY, bigPins: true, focus: [1] },
    terms: ["conveyor"],
    src: ["usbm-ic8506", "cmr-2017"],
  },
  {
    kind: "situation",
    role: "Overman",
    scene: "You are the overman. Spilled coal is packed around the roller at the end of a running belt. The shift is behind its target.",
    claimBy: "A worker",
    claim: "I can scrape it out while it runs. Stopping costs us tonnes.",
    options: [
      "Let him scrape it, with another man ready at the pull cord",
      "Have the belt stopped and locked so nobody can start it, then cleaned",
      "Let him do it quickly, standing back and using a long-handled shovel",
    ],
    answer: 1,
    why: [
      "The cord is for emergencies. By the time it is pulled, the roller may already have caught him.",
      "The law bars cleaning a moving machine where it could hurt. Locking its switch, as a national safety conference advised, stops others restarting it during the work.",
      "A roller can grab the shovel, and the man holding it. The danger is the moving belt, not the time spent near it.",
    ],
    concept: "Stop, lock, then clean",
    terms: ["overman"],
    src: ["cmr-2017", "usbm-ic8506", "dgms-circulars"],
  },
];

export const U0L9_VIVA: Viva = {
  q: "A friend turns on a light and asks: how did the coal for this get out of the mine? Tell the journey of one tonne.",
  points: [
    { text: "Face: coal is broken loose, loaded and carried to the belt.", screen: 2 },
    { text: "Belts carry it up and out. In an opencast mine, dumpers do this.", screen: 3 },
    { text: "The crusher breaks lumps, and screens sort the pieces by size.", screen: 6 },
    { text: "The store lets the mine and the train each work at their own time.", screen: 7 },
    { text: "At the siding, coal is weighed and loaded into wagons.", screen: 10 },
  ],
  src: ["sccl-seminar-2010", "nptel-smt", "u5-nptel-smt2", "sccl-chp-jvr"],
};
