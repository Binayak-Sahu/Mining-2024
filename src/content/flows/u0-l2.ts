import type { FlowScreen, Viva } from "@/lib/types";
import { MINE } from "../mine";

/**
 * Concept flow for u0-l2 stage 0, "What Is a Mine?". Every claim traces to research/u0-l2.md.
 * Scenes are set around the fictional Kanheri Colliery (src/content/mine.ts). Pins are for the u0-minelife picture.
 */
const { name, depth } = MINE;

export const U0L2_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: `Years ago, people heard there might be coal under some fields. Today ${name}, a mine we made up, stands there. What should the company have done first?`,
    options: [
      "Bought the big machines, so digging could start early",
      "Spent a little money to find out what is below",
      "Built the offices and houses for the workers",
    ],
    answer: 1,
    why: [
      "Machines cost a fortune. If the coal turns out thin or poor, that money is gone.",
      "Early spending is kept small. Each good result earns the next, bigger spend.",
      "Nobody knows yet whether there will be any work here for those people.",
    ],
    concept: "Look cheaply before you dig",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Think of building a house. You check the land, draw the plan, lay the foundation, live in it, and one day leave it safely. A mine's life is similar: find, plan, open, work, close. This lesson walks through those five steps.",
    visual: { params: { s: 4 } },
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "What counts as a mine? In Indian law it is any digging done to search for minerals or to get them out. Coal is a mineral. The mine's own drill holes, coal-carrying belts and workshops count too. So a mine is more than the hole.",
    visual: { params: { s: 4 } },
    src: ["osh-code-2020"],
  },
  {
    kind: "explain",
    text: "Step 1 is to find. Cheap tests from the surface hint at what lies below. If the hints are good, a drilling machine makes a borehole (1). It brings up lengths of rock, called core. Here it has met the coal (2).",
    visual: { params: { s: 1 }, bigPins: true, focus: [0, 1] },
    terms: ["borehole"],
    deeper: [
      {
        title: "Reading a core",
        text: "The pieces of core are laid in a box in the order they came up. Then the geologist draws them as a tall strip, with the surface at zero. Each kind of rock gets its own band, at its true depth. This drawing is called a litholog. It shows how deep the coal is, how thick it is and what rock lies above it. Pieces of the coal also go to a laboratory, which tells you what the coal is made of. One hole gives one strip. Put the strips from many holes side by side and you begin to see the whole layer.",
        src: ["u5-nptel-smt2"],
      },
    ],
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "check",
    q: "Two boreholes, 1 km apart, both hit good coal. What is the sensible next step?",
    options: ["Start digging between the two holes", "Stop drilling, because two holes agree", "Drill more boreholes, closer together"],
    answer: 2,
    why: [
      "Two holes show two points. Between them the coal could be thin, cut away or missing.",
      "They agree about two points only. Nobody has looked at the ground in between.",
      "The first holes are far apart to save money. Good results justify closer ones, which fill the gaps.",
    ],
    concept: "Boreholes start far apart, then close in",
    terms: ["borehole"],
    src: ["u5-nptel-smt2", "u1-usbm-ic9370"],
  },
  {
    kind: "explain",
    text: "Step 2 is to plan. One report asks: will this mine earn more than it costs? If yes, a second report says how to do it: which method, which machines, how many people, and what happens in each year. The tunnels exist only on paper.",
    visual: { params: { s: 2 } },
    deeper: [
      {
        title: "The names of the two reports",
        text: "The first is the feasibility report. It compares the likely ways of mining, works out the money for each, and shows whether the mine can pay back what it borrows. The second is the detailed project report, or DPR. It is the working plan, with a calendar that says which part is mined in which year. The order matters because of the money. In one Indian lecture on surface mines, the first tests cost a few lakh rupees, drilling a few crore, and the mine itself a few thousand crore. A wrong guess found on paper is cheap. The same wrong guess found after buying the machines is not.",
        src: ["u5-nptel-smt2"],
      },
    ],
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "misconception",
    claim: "Where there is coal, there will be a mine.",
    truth: "Finding coal is only step 1. If the plan shows that mining it would cost more than it earns, the coal stays in the ground. The answer can change later, when prices or machines change.",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: `Step 3 is to open: make a way in. That can be a shaft, straight down, or an incline, a sloping tunnel. ${name} has two inclines (1), to coal ${depth} m deep. An opencast mine starts with a big cut from the surface.`,
    visual: { params: { s: 3 }, bigPins: true, focus: [2] },
    terms: ["shaft", "incline", "opencast"],
    deeper: [
      {
        title: "What the law wants before work starts",
        text: "A mine cannot open, run or restart without an appointed, qualified manager. A notice must also go to the government's Chief Inspector of Mines. A plan, which is a map, goes with it. It shows the mine's boundary, its shafts or other openings, and the main things on the surface. A written Safety Management Plan goes too. As soon as the mine has opened, the owner, agent or manager reports the actual date. So the inspectors know about a mine from its start.",
        src: ["cmr-2017"],
      },
    ],
    src: ["niosh-minefires-ch2", "cmr-2017", "u5-nptel-smt2", "nptel-smt"],
  },
  {
    kind: "explain",
    text: "Step 4 is to work: coal comes out. A mine may be planned to run for 20 or 30 years, so its costly machines are well used. In our picture, tunnels now run through the coal (1). Buildings and a coal heap stand above (2).",
    visual: { params: { s: 4 }, bigPins: true, focus: [3, 4] },
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "check",
    q: "Water collects at the lowest point of a working mine. The pump crew cuts no coal. What if they stopped work for good?",
    options: ["Little would change, as they produce nothing", "Water would build up until mining had to stop", "Coal output would rise, with more people free to cut"],
    answer: 1,
    why: [
      "They produce no coal, but the people who do depend on them. Think about where the water would go.",
      "Pumping, keeping roads in repair and similar jobs bring out no coal. Without them the mine cannot run.",
      "More people cannot cut coal that is under water.",
    ],
    concept: "Support jobs keep a mine alive",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Step 5 is to close. Machines and unsafe buildings are taken away. Every way in is closed off for good (1), so nobody can fall or walk in. The land gets a new use, such as trees (2). It must stay safe.",
    visual: { params: { s: 5 }, bigPins: true, focus: [5, 6] },
    deeper: [
      {
        title: "Closing is also about people",
        text: "A mine brings more than coal. Families move in, shops open, and a whole town may live on it. When the mine goes, that income goes too. So good closing looks after people as well as land. Workers and shopkeepers need other ways to earn. Sound houses need not be pulled down. The local authorities can take them over. The land should end up useful, and able to look after itself without the mine. Closing is done in phases, and the thinking starts while the mine is still working.",
        src: ["u5-nptel-smt2"],
      },
    ],
    src: ["u5-nptel-smt2", "cmr-2017"],
  },
  {
    kind: "check",
    q: "Before a mine closes, the law wants its plans, such as the map of its tunnels, brought up to date. Who could be hurt if that map were wrong?",
    options: ["Miners who later dig near the old tunnels", "Nobody, because the mine is empty and shut", "Only the company, which may have to pay a fine"],
    answer: 0,
    why: [
      "Old tunnels can fill with water. Miners who break into them by surprise can be flooded.",
      "Empty of people, yes. But old tunnels can hold water, and other mines may come close to them.",
      "A fine is not the main danger. Think about what an old, forgotten tunnel can hold.",
    ],
    concept: "Why the last plan matters",
    src: ["cmr-2017", "niosh-gpr-2005"],
  },
  {
    kind: "situation",
    role: "Safety Officer",
    scene: `Near ${name}, an old incline has been out of use for years. Its fence is broken, and children play close by.`,
    claimBy: "A contractor",
    claim: "Nobody works there now, so it is not our problem.",
    options: [
      "Put up a warning board, and come back to check on it next month",
      "Keep people away now, and get the opening closed for good",
      "Leave it, since no coal has come out of it for years",
    ],
    answer: 1,
    why: [
      "A board cannot stop a child from falling in. The opening itself has to be made safe.",
      "The law wants a way in that people can walk through, and that is no longer used, closed permanently. The danger did not stop when the work did.",
      "The way in is still open. Producing no coal does not make it safe.",
    ],
    concept: "Old openings stay dangerous",
    terms: ["incline"],
    src: ["cmr-2017"],
  },
];

export const U0L2_VIVA: Viva = {
  q: "Your cousin asks: how does a mine begin, and how does it end? Tell the whole story in one minute.",
  points: [
    { text: "Find: cheap tests first, then boreholes that bring up rock.", screen: 3 },
    { text: "Plan: check that it pays, then decide how to mine.", screen: 5 },
    { text: "Open: make a way in, by shaft, incline or a first big cut.", screen: 7 },
    { text: "Work: take out coal for years, with support jobs like pumping.", screen: 8 },
    { text: "Close: shut every opening, update the plan, give the land a new use.", screen: 10 },
  ],
  src: ["u5-nptel-smt2", "cmr-2017"],
};
