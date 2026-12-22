import type { FlowScreen, Viva } from "@/lib/types";
import { MINE, PIT } from "../mine";
import { COAL_DENSITY } from "../sims/u0-l4";

/**
 * Concept flow for u0-l4 stage 0, "Opencast or Underground?". Every claim traces to research/u0-l4.md.
 * Two made-up neighbours (src/content/mine.ts): Belkhari is dug from the top, Kanheri is worked by tunnels.
 * Pins are for the u0-strip picture; the reveal screen brings its own pins for u0-minelife.
 */
const { depth, seamThickness: thin } = MINE;
const { short: pit, overburden, seamThickness: thick } = PIT;
const ug = "Kanheri";

/** Tonnes of coal under one square metre, and m³ of rock per tonne, at each mine. */
const tonnes = Math.round(thick * COAL_DENSITY);
const srPit = (overburden / (thick * COAL_DENSITY)).toFixed(1);
const srUg = Math.round(depth / (thin * COAL_DENSITY));

/** The pit without the heap of rock boxes, until the stripping ratio has been taught. */
const BARE = { H: overburden, t: thick, bare: 1 };

export const U0L4_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: `Two made-up places hide coal. At ${pit}, ${overburden} m of soil and rock lie over ${thick} m of coal. At ${ug}, ${depth} m lie over ${thin} m of coal. Where would you dig all the rock off the top?`,
    options: [`At ${ug}`, `At ${pit}`, "At both places"],
    answer: 1,
    why: [
      "You would move over three times as much rock, for less than a third of the coal.",
      "Less rock to move, and much more coal under it. Digging from the top makes sense here.",
      `Coal is coal, but the rock above it costs money to move. At ${ug} there is far more rock, for far less coal.`,
    ],
    concept: "Little rock, much coal: dig from the top",
    src: ["nptel-smt", "nptel-fuels-m2l8"],
  },
  {
    kind: "explain",
    text: `Think of a cake under a few blankets. You lift them all off, then take the cake. That is opencast mining: all the overburden, the soil and rock above, comes off first. Then the coal is dug. ${pit} works this way.`,
    visual: { params: BARE },
    terms: ["overburden", "opencast"],
    src: ["nptel-smt", "nptel-fuels-m2l8"],
  },
  {
    kind: "reveal",
    prompt: `${ug} is a thin cake under a huge pile of blankets. Nobody lifts the pile. People go in underneath. Tap each pin.`,
    visual: { sim: "u0-minelife", params: { s: 4 } },
    hotspot: { x: 103, y: 153, title: "Way in", body: "A sloping tunnel from the surface to the coal. Far less rock is dug for it than for a pit." },
    more: [
      { x: 280, y: 140, title: "Overburden", body: `Nearly all of these ${depth} m of rock stay where they are.` },
      { x: 243, y: 203, title: "Tunnel in the coal", body: "People work here. The roof must be held up, and fresh air and light must be brought in." },
      { x: 341, y: 203, title: "Pillar", body: "A block of coal left standing on purpose, to help hold up the rock above." },
    ],
    terms: ["roof"],
    src: ["nptel-smt", "niosh-minefires-ch2"],
  },
  {
    kind: "check",
    q: `${ug} takes its coal out from below. What happens to the ${depth} m of rock above the tunnels?`,
    options: ["It is dug away later, once all the coal is out", "It is dug away bit by bit, as the tunnels grow", "Nearly all of it stays, and pillars help to hold it"],
    answer: 2,
    why: [
      "Then nothing would be saved. The whole point of going underneath is to leave that rock alone.",
      "The tunnels grow through the coal, not up through the rock above it.",
      "Only the ways in are dug through it. That is the big saving of an underground mine.",
    ],
    concept: "Underground leaves the overburden",
    src: ["nptel-smt", "niosh-minefires-ch2"],
  },
  {
    kind: "explain",
    text: "How much rock must move for one tonne of coal? That is the stripping ratio. Rock is counted in cubic metres, or m³ (a box 1 m on every side), because it needs space somewhere. Coal is sold by weight, in tonnes, or t.",
    visual: { params: { H: overburden, t: thick } },
    src: ["nptel-smt"],
  },
  {
    kind: "explain",
    text: `Try it at ${pit}. Mark one square metre of ground and go straight down: ${overburden} m³ of rock, then ${thick} m³ of coal. Say 1 m³ of coal weighs ${COAL_DENSITY} tonnes. That makes ${tonnes} tonnes. ${overburden} ÷ ${tonnes} is about ${srPit} m³ per tonne.`,
    visual: { params: { H: overburden, t: thick } },
    src: ["nptel-smt", "u5-nptel-smt2"],
  },
  {
    kind: "nudge",
    sim: "u0-strip",
    start: { H: overburden, t: thick },
    ask: `Keep ${overburden} m of overburden. Make the seam thinner, until each tonne of coal needs at least 5 m³ of rock.`,
    goal: (_p, o) => o.sr >= 5,
    // Only the seam may change here.
    couple: (p) => ({ ...p, H: overburden }),
    after: `Halve the coal, and each tonne carries twice the rock. ${ug} has a thin seam and thick overburden. Dug from the top, it would need about ${srUg} m³ for each tonne.`,
    src: ["nptel-smt", "u5-nptel-smt2"],
  },
  {
    kind: "check",
    q: "Which place has the lowest stripping ratio?",
    options: ["20 m of rock over 2 m of coal", "60 m of rock over 15 m of coal", "40 m of rock over 8 m of coal"],
    answer: 1,
    why: [
      "The least rock, but so little coal! That is 10 m of rock for each metre of coal, the highest of the three.",
      "The deepest coal, yet only 4 m of rock for each metre of it. Rock and coal must be compared together.",
      "That is 5 m of rock for each metre of coal. One of the others does better.",
    ],
    hint: "For each place, ask how many metres of rock lie over one metre of coal.",
    concept: "Compare rock with coal, not depth alone",
    terms: ["stripping-ratio"],
    src: ["nptel-smt"],
  },
  {
    kind: "explain",
    text: "Our sum went straight down. A real pit cannot. Its sides could fall in, so they lean back, in steps. That means extra rock to move. How steep may they be? For pits worked by machines, Indian law wants a scientific study to decide.",
    visual: { params: BARE },
    src: ["nptel-smt", "cmr-2017"],
  },
  {
    kind: "explain",
    text: "Each tonne of coal brings in money. Digging it costs some. What is left must pay for moving the rock. As the rock grows thicker, a point comes where nothing is left. That limit is the break-even stripping ratio. Beyond it, opencast loses money.",
    visual: { params: { H: 90, t: thick } },
    terms: ["stripping-ratio", "opencast"],
    deeper: [
      {
        title: "When the limit is reached",
        text: "The limit can move. If coal sells for more, or machines move rock more cheaply, a pit can go deeper and still pay. Past the limit, tunnels may be the answer. Indian law itself speaks of mines that have both opencast and underground workings. Abroad, some opencast metal mines have changed to underground mining. In some Indian coalfields it went the other way: opencast mines now dig out the pillars that old underground mines left behind. That is dangerous work. The rock between the pit floor and the old tunnels can collapse, and people and machines can fall in.",
        src: ["nptel-smt", "cmr-2017", "nptel-ugmetal", "kaku-2021"],
      },
    ],
    src: ["nptel-smt"],
  },
  {
    kind: "misconception",
    claim: "There is a fixed depth. Shallower than that, you mine opencast. Deeper than that, you must go underground.",
    truth: "No such line exists. One opencast copper mine is about 1.2 km deep. It is a money decision: how much rock, how much coal, and what each costs. So the answer can differ from place to place.",
    terms: ["opencast"],
    src: ["nptel-smt"],
  },
  {
    kind: "explain",
    text: "Opencast has daylight and space. Big machines fit, and danger is easier to see. No pillars are needed, so nearly all the coal comes out, usually at lower cost. But it needs much land, makes dust and noise, and disturbs the water in the ground.",
    visual: { params: BARE },
    terms: ["pillar"],
    deeper: [
      {
        title: "Easier to control is not the same as safe",
        text: "An opencast mine has no roof that can fall on people. Its dangers are different. The sides can slide down. And big machines share the same roads with people and smaller vehicles. India's mine safety office studied the fatal accidents in opencast coal mines in 2023. More than a third were caused by dumpers, trucks and similar vehicles. A dumper is a big truck that tips out its own load. In nearly half of those accidents, someone was run over.",
        src: ["nptel-smt", "dgms-circulars"],
      },
      {
        title: "What happens to the land",
        text: "Indian law says land dug up by opencast mining must be suitably reclaimed, by filling it back or in another way. The top soil is kept in its own heap, so it can later cover the reclaimed land. In layered deposits such as coal, the rock is mostly put back into the space left behind. Underground mining needs only a little land. But it can touch the surface too. When pillars are taken out later, the ground above may sink. At one mine in the United States it sank by almost a metre.",
        src: ["cmr-2017", "nptel-smt", "usbm-ic9347"],
      },
    ],
    src: ["nptel-smt", "nptel-fuels-m2l8"],
  },
  {
    kind: "check",
    q: `${pit} gets nearly all the coal of its seam. ${ug} has to leave a good part of it standing. Why?`,
    options: [`${ug} needs pillars, and ${pit} has no roof to hold up`, `${pit} has bigger machines, which can find coal that ${ug} misses`, `The coal at ${ug} is older, so it is too hard to cut`],
    answer: 0,
    why: [
      "Pillars are coal that must stay, to help hold up the rock. In a pit that rock is already gone.",
      "Big machines dig faster. But at both places people know where the coal is.",
      "Tunnels are cut through that coal every day. It is left standing on purpose.",
    ],
    concept: "Pillars cost coal",
    terms: ["seam"],
    src: ["nptel-smt", "niosh-minefires-ch2"],
  },
  {
    kind: "situation",
    role: "Engineer",
    scene: `You plan the work at ${pit}. A study has fixed how steep the sides of the pit may be. Moving rock is costing too much.`,
    claimBy: "A contractor",
    claim: "Cut the sides steeper. Less rock to move, same coal!",
    options: [
      "Agree, since the stripping ratio would really go down",
      "Refuse, and keep the sides as the study says",
      "Try it in one corner, and watch that side for cracks",
    ],
    answer: 1,
    why: [
      "He is right about the rock. But sides that are too steep can fall on the people and machines below.",
      "The mine must follow its study. If you want steeper sides, the study comes first, not the digging.",
      "People still work below that corner. A trial cannot replace the study, and a side may fall without waiting for you.",
    ],
    concept: "Never save rock by making sides too steep",
    src: ["cmr-2017", "nptel-smt"],
  },
];

export const U0L4_VIVA: Viva = {
  q: "Your cousin asks: why do they dig one coal mine from the top, and tunnel into another?",
  points: [
    { text: "Opencast: all the overburden comes off first, then the coal is dug.", screen: 1 },
    { text: "Underground: nearly all the rock stays, but coal must be left as pillars.", screen: 2 },
    { text: "Stripping ratio: cubic metres of rock moved for one tonne of coal.", screen: 4 },
    { text: "When moving the rock costs more than the coal can pay, opencast loses money.", screen: 9 },
    { text: "No fixed depth decides. Rock, coal and cost decide together.", screen: 10 },
  ],
  src: ["nptel-smt", "niosh-minefires-ch2"],
};
