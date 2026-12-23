import type { FlowScreen, Viva } from "@/lib/types";
import { PIT } from "../mine";

/**
 * Concept flow for u0-l5 stage 0, "An Opencast Mine from Zero". Every claim traces to research/u0-l5.md.
 * Scenes are set in the fictional Belkhari Opencast Mine (src/content/mine.ts). Pins are for the u0-opencast picture:
 * s = 0 draws it without machines, `view` 1 is the pit being refilled, s = 7 a dumper seen from above.
 */
const { name, short, overburden, softGround, rockBench } = PIT;
const ROCK = overburden - softGround;
const BENCHES = ROCK / rockBench;

export const U0L5_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: `At ${name}, the coal lies under ${overburden} m of soil and rock. The sides of the pit are cut like big stairs. Why not one straight wall?`,
    options: [
      "Stairs mean less digging than one straight wall",
      "Stairs are safer, and machines can work on them",
      "Stairs let the rain run out of the pit by itself",
    ],
    answer: 1,
    why: [
      "It is the other way round. Stairs make the pit wider at the top, so more has to be dug.",
      "A tall straight wall could come down into the pit. On each step, falling stones can stop and machines can stand.",
      "Rain runs down the stairs and collects at the bottom. Pumps have to lift it out.",
    ],
    concept: "Why a pit has steps",
    terms: ["opencast"],
    src: ["nptel-smt", "niosh-girard-highwall", "u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: `Each step is a bench: a flat top (1) for machines and a steep front (2). At ${short}, the top ${softGround} m is soft ground like soil, cut as one low bench. Below it, ${ROCK} m of hard rock makes ${BENCHES} benches of ${rockBench} m.`,
    visual: { params: { s: 0 }, bigPins: true, focus: [0, 1] },
    deeper: [
      {
        title: "How high and how wide is a bench?",
        text: "For coal mines worked by machines, Indian law has two rules. Soft ground, such as soil, clay or gravel, can slide. Its benches must be kept low, and much wider than they are high. In coal and hard rock, a bench may be as high as the digging machine can dig or reach, but no higher. Otherwise the machine could not reach loose rock near the top. The flat part must be wider than the widest machine working on it. The size of the mine's trucks and the bench height count too. A scientific study decides the method and how steep the sides may be. The Chief Inspector can order or allow other sizes in writing.",
        src: ["cmr-2017", "u5-nptel-smt3"],
      },
    ],
    src: ["nptel-smt", "cmr-2017"],
  },
  {
    kind: "explain",
    text: "Before a new piece of ground is dug, its topsoil comes off. This is the layer plants grow in. Indian law wants it stacked in a separate place, so that it can cover the land again later. Mixed with broken rock, it would be lost.",
    visual: { params: { s: 1 } },
    src: ["cmr-2017", "u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Soft ground can be dug without blasting. Here it has been cut back already. The hard rock below must be broken first. So a drill makes holes down into the rock bench. They carry explosive deep into the rock.",
    visual: { params: { s: 2 } },
    terms: ["bench"],
    src: ["nptel-smt", "u4-nptel-smt-db", "u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "A warning is given. Everyone within 500 m takes proper shelter, except the shotfirer, who fires the blast, and his helpers. Explosive goes in. They shelter too, then fire. The blast leaves a loose heap. Others wait until he has checked and declared it safe.",
    visual: { params: { s: 3 } },
    src: ["u4-nptel-smt-db", "cmr-2017"],
  },
  {
    kind: "check",
    q: "The holes are drilled in hard rock. The shovel, a big digging machine, is waiting. What has to come next?",
    options: ["Send people to shelter, then load explosive and fire", "Start digging in the solid rock between the holes", "Spread the topsoil back over the holes and level it"],
    answer: 0,
    why: [
      "Warning and shelter come before any explosive goes in. After the blast, the shovel finds a loose heap it can pick up.",
      "The rock is still solid. The holes only make room for the explosive that will break it.",
      "Topsoil goes back at the very end, on land that has been refilled.",
    ],
    concept: "Drill, blast, then load",
    terms: ["shovel"],
    src: ["nptel-smt", "u4-nptel-smt-db", "cmr-2017"],
  },
  {
    kind: "explain",
    text: "Now the shovel (1) moves in. It is a big digging machine, also called an excavator. It fills its bucket from the heap, turns, and empties it into a dumper (2). A dumper is a big truck that tips out its own load.",
    visual: { params: { s: 4 }, bigPins: true, focus: [2, 3] },
    src: ["nptel-smt"],
  },
  {
    kind: "explain",
    text: "The full dumper drives out on the haul road (1), the road built for these machines. Along the edge of a drop stands a berm (2), a strong bank. If a dumper loses control, the berm should hold it back from the bench below.",
    visual: { params: { s: 5 }, bigPins: true, focus: [4, 5] },
    terms: ["haul-road", "berm", "dumper", "bench"],
    deeper: [
      {
        title: "Who may use the haul road, and what keeps it safe",
        text: "Indian rules for haul roads in coal mines do not allow people on foot, or on two wheels, to travel on them. Light vehicles are to have a separate road. Where that can't be done, set places are marked for turning out, crossing and waiting. Where a road stands higher than the ground around it, it must have a strong wall or bank along it. A line of loose mud or overburden tipped there does not count as one. Each road also needs a drain along one side, because water washes sand out of the road and spoils it. Roads are also sprinkled with water, because wheels and wind raise dust. The Regional Inspector may permit differences in special conditions.",
        src: ["gsr-976-2018", "nptel-smt", "u5-nptel-smt2"],
      },
    ],
    src: ["nptel-smt"],
  },
  {
    kind: "explain",
    text: "The dumper tips its rock at the dump and goes back for more. Uncovered coal is dug too, but goes to a crusher or a stockyard. Never go to the foot of a dump in use: rock can slide or roll down.",
    visual: { params: { s: 6 } },
    terms: ["dump", "crusher"],
    src: ["nptel-smt", "cmr-2017"],
  },
  {
    kind: "misconception",
    claim: "A dumper driver sits high up, so he can see everyone around him.",
    truth: "He cannot. On a big dumper studied in the USA, the main areas hidden from the driver were in front, on the right side and behind. Such hidden places are called blind spots. A person standing there may not be seen at all.",
    visual: { sim: "u0-opencast", params: { s: 7 } },
    terms: ["dumper"],
    src: ["niosh-ri9672"],
  },
  {
    kind: "check",
    q: "You need to speak to a dumper driver. His machine is about to reverse. What do you do?",
    options: ["Walk up behind it and knock on the body", "Stand close on the right side and wave until he sees you", "Stay well clear until he has stopped and signals you"],
    answer: 2,
    why: [
      "In a US study of blind-spot deaths, about two in three involved the hidden area behind a reversing machine.",
      "The right side can be hidden too. On the truck studied, it was a main blind spot. He may not see your hand.",
      "He must have a clear view behind and sound a warning before he reverses. You help by never being there.",
    ],
    concept: "Keep out of blind spots",
    terms: ["dumper"],
    src: ["niosh-ri9672", "cmr-2017"],
  },
  {
    kind: "check",
    q: `It rains all night at ${short}. In the morning, where is most of the water, and what gets it out?`,
    options: ["Spread over the benches, and the sun dries it", "At the lowest place, and pumps lift it out", "Deep below the coal, and it drains away by itself"],
    answer: 1,
    why: [
      "Some may stay there. But water keeps running down to the lowest place it can find.",
      "A pit called a sump collects it, and pumps lift it out. In the rains, many mines prefer to work the upper benches.",
      "You cannot count on that. Without pumping, a mine can be flooded.",
    ],
    concept: "A pit collects water",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Coal lies in layers, so digging moves sideways. Behind it, overburden can go back into the emptied part. The saved topsoil then covers it, ready for plants. The law says every opencast digging must be made good, by filling it or another way.",
    visual: { params: { view: 1 } },
    terms: ["overburden", "topsoil"],
    deeper: [
      {
        title: "Dump inside or dump outside?",
        text: "When a pit is new, no part of it is empty yet, so the first overburden has to go to a dump on the ground outside. That takes up land. Later, the rock can be tipped into the part where the coal has already been taken out. This is called backfilling, or internal dumping. It works well for coal, because coal lies in wide layers and the digging moves sideways. Where a mineral goes steeply down, the pit keeps getting deeper in the same place. Rock tipped inside would only roll down onto the work, so it all has to go outside. Either way, the loose rock must be placed so that it cannot slide.",
        src: ["nptel-smt", "cmr-2017"],
      },
      {
        title: "How the coal itself is dug",
        text: "Once the rock above is gone, the seam lies open. It can be dug in more than one way. Here are two. In the first, it is broken by blasting, with the same rules for warning and shelter, and a shovel loads it into dumpers. In the second, there is no blasting. A surface miner, a big machine on crawler tracks, drives over the coal. A turning drum with picks slices off a layer. The machine then loads it into a truck or leaves it in a row on the ground. Either way, the coal does not go to the dump. It goes to the crusher, which breaks big lumps, or to a stockyard, which is a storage place.",
        src: ["nptel-smt", "u5-nptel-smt2", "cmr-2017"],
      },
    ],
    src: ["nptel-smt", "cmr-2017", "u5-nptel-smt2"],
  },
  {
    kind: "situation",
    role: "Overman",
    scene: "You are the overman here. After heavy rain, a helper sits in the shade, right under a bench front. A few fresh stones lie near his feet.",
    claimBy: "The helper",
    claim: "This rock has stood for weeks. It will not fall now.",
    options: [
      "Let him rest there, but make sure that he wears his helmet and boots",
      "Ask him to keep watching the rock",
      "Move him away, and have the front made safe",
    ],
    answer: 2,
    why: [
      "A helmet may not save him from a falling rock. The danger is the place, so he has to leave it.",
      "When a stone falls, there may be no time to move. Watching does not make the place safe.",
      "Fresh stones and rain are both warnings. Keep others out too. An overman sees that bench sides are cleared of loose rock.",
    ],
    concept: "Never stay under a bench front",
    terms: ["overman", "bench"],
    src: ["niosh-girard-highwall", "cmr-2017"],
  },
];

export const U0L5_VIVA: Viva = {
  q: "A friend looks down into an opencast mine and asks: what is going on here? Explain the pit and the order of work.",
  points: [
    { text: "The sides are cut in benches: safer than one wall, and machines can stand on them. In soft ground they are low.", screen: 1 },
    { text: "Topsoil comes off first and is kept separately.", screen: 2 },
    { text: "Hard rock is drilled. After warning and shelter, explosive goes in and the blast makes a loose heap.", screen: 4 },
    { text: "A shovel loads dumpers. They drive along the haul road and tip the rock at the dump. Uncovered coal goes to a crusher or stockyard.", screen: 8 },
    { text: "The emptied part is filled again, and the topsoil goes back on top.", screen: 12 },
  ],
  src: ["nptel-smt", "u5-nptel-smt2", "u4-nptel-smt-db", "cmr-2017"],
};
