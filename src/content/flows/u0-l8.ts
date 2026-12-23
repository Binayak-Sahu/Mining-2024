import type { FlowScreen, Viva } from "@/lib/types";
import { MINE } from "../mine";

/**
 * Concept flow for u0-l8 stage 0, "Who Does What". Every claim traces to research/u0-l8.md (law only from sources/).
 * One shift at the fictional Kanheri Colliery (src/content/mine.ts). Pins are for the u0-who picture; its hidden
 * parameters n / side / out name the people one by one as the lesson meets them.
 * Left out on purpose: the hours and days in Reg. 43(1) and 129(5) CMR 2017, which are not in statutes.ts.
 */
const { name } = MINE;

/** The ladder with the lowest `n` rungs named, nobody else yet. */
const ladder = (n: number, who = 0) => ({ who, n, side: 0, out: 0 });

export const U0L8_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: `First shift of the day at ${name}. Nobody worked here last night. The miners wait at a board marked STATION and may not walk past it. What are they waiting for?`,
    options: ["The manager, to give the order to start", "Someone to check that the place is safe", "An empty train to carry the coal away"],
    answer: 1,
    why: [
      "The manager runs the whole mine. But miners wait at the station until their part of the mine has been examined.",
      "Miners may not go in until every road and working place they need has been examined, and found safe and well aired.",
      "The coal can wait. Think first of what could hurt the miners.",
    ],
    concept: "Check first, then work",
    src: ["cmr-2017"],
  },
  {
    kind: "explain",
    text: "Think of a hospital ward. A nurse checks the patients. Someone looks after the whole ward, and someone runs the hospital. Each knows their own job, and whom to tell. A mine works the same way. If this is unclear, a danger can be missed.",
    visual: { params: ladder(1) },
    src: ["cmr-2017"],
  },
  {
    kind: "explain",
    text: "The one who checks is the sirdar. The mine is divided into districts, and he looks after one. Before the shift he inspects every place in it where people will work or pass: the air, gas, the roof and the walls.",
    visual: { params: ladder(2, 1) },
    terms: ["roof"],
    deeper: [
      {
        title: "From the check to the report",
        text: "The sirdar tests for gas with a safety lamp or another approved instrument. Unless shifts at the mine follow one another without a break, he then goes to the station. There he tells each person where to work and what special care to take. Suppose he finds gas that can burn or poison. People are taken out and the place is fenced off. He does not clear the gas until an official above him has told him how. After the shift he writes what he found in a book, with the date, the time and his signature. The law says \"sirdar or other competent person\". So if someone else is appointed to do this job, the same duties apply.",
        src: ["cmr-2017"],
      },
    ],
    src: ["cmr-2017"],
  },
  {
    kind: "check",
    q: "The sirdar checked a road before the shift and found it safe. Miners have now been using it for hours. What about that road?",
    options: ["He has done his part until the next shift", "The miners on it should now inspect it for him", "He must inspect it again during the shift"],
    answer: 2,
    why: [
      "One check tells him about one moment. People are still using the road.",
      "Miners must watch out for danger too. But this inspection is the sirdar's own duty.",
      "While the shift goes on, he must inspect again, on every road and at every place that people need to reach.",
    ],
    concept: "The sirdar inspects before and during the shift",
    src: ["cmr-2017"],
  },
  {
    kind: "explain",
    text: "One rung up is the overman. He too is in charge of a district, but he ranks above the sirdar. He sees that the sirdar does his duty, that enough air reaches every working place, and that roof supports are at hand.",
    visual: { params: ladder(3, 2) },
    terms: ["district", "sirdar"],
    src: ["cmr-2017"],
  },
  {
    kind: "explain",
    text: "Next comes the assistant manager, just below the manager. He looks after the part of the mine that the manager gives him, and goes there every working day. When the manager is away, he must do the manager's duties.",
    visual: { params: ladder(4, 3) },
    deeper: [
      {
        title: "Certificates: who may be appointed",
        text: "The posts below need a certificate from the Board of Mining Examination, normally given after an exam. An assistant manager must hold a Manager's Certificate. An overman must hold an Overman's or a Manager's Certificate. The sirdar's inspections need at least a Sirdar's Certificate, and below ground a gas testing certificate as well. A surveyor needs a Surveyor's Certificate. So a higher certificate can fill a lower post: a person with a Manager's Certificate may be appointed as an overman. The certificate shows which posts a person may hold. The written appointment shows which post he really has in this mine. That is why you ask \"what are you appointed as?\", not only \"what did you pass?\"",
        src: ["cmr-2017"],
      },
      {
        title: "When the manager is away",
        text: "The assistant manager takes over the duties and responsibility, but the manager is not freed of his own. If the manager is away, or can't supervise every day or do his duties for any other reason, a competent person must be named in writing to act as manager. The owner, agent or manager does this. The person must hold a Manager's Certificate, normally of the grade this mine needs. A lower grade is allowed only for illness or another cause beyond control, or with the Chief Inspector's written permission. The Regional Inspector gets a written notice at once, with the reason and dates. The arrangement is for a limited time, unless the Chief Inspector agrees to more in writing first.",
        src: ["cmr-2017"],
      },
    ],
    src: ["cmr-2017"],
  },
  {
    kind: "check",
    q: "Three people describe their jobs. Which one is the overman?",
    options: [
      "\"I run a part of the mine, and stand in for the manager.\"",
      "\"I am in charge of a district, and the sirdar works under me.\"",
      "\"I inspect a district before the shift, and again during it.\"",
    ],
    answer: 1,
    why: [
      "Standing in for the manager is the assistant manager's job. He ranks just below the manager.",
      "The overman and the sirdar can both have a district. The overman ranks above, and sees that the sirdar does his duty.",
      "That is the sirdar. Look for the one who stands a rung higher.",
    ],
    concept: "Overman, sirdar, assistant manager",
    src: ["cmr-2017"],
  },
  {
    kind: "explain",
    text: "One manager is responsible for running the whole mine, and supervises it every day. Above him is the owner. An agent is anyone who helps to run the mine on the owner's behalf. Owner and agent must provide the money needed to follow the law.",
    visual: { params: ladder(6, 4) },
    deeper: [
      {
        title: "Why orders go through the manager",
        text: "The owner or agent may give instructions to the manager, and must confirm them in writing at once. But they may not go around him. Except in an emergency, an instruction that affects a person's legal duties must go through the manager. This helps to avoid two bosses giving two different orders about one danger. The owner cannot hide behind the manager either. If a rule is broken, \"but I appointed a manager\" is not a defence. And money must not stop safety. If the mine needs something for safety that the manager has no power to order, he asks the owner or agent in writing. They must promptly arrange to supply it.",
        src: ["osh-code-2020", "cmr-2017"],
      },
    ],
    src: ["osh-code-2020", "cmr-2017"],
  },
  {
    kind: "reveal",
    prompt: "Some people have one special job. Three of them help the manager with the whole mine. Tap each pin.",
    visual: { params: { who: 0, out: 0 } },
    hotspot: { x: 356, y: 86, title: "Surveyor", body: "He measures the mine and draws its plans. He signs each plan, and answers for it being right." },
    more: [
      { x: 356, y: 137, title: "Safety officer", body: "He talks with workers about safety, shows new people around, and studies accidents to find the cause. Larger mines must have one." },
      { x: 358, y: 207, title: "Ventilation officer", body: "Ventilation means moving fresh air through the mine. He advises the manager on air, gas, dust and fire. Larger underground mines must have one." },
      { x: 356, y: 254, title: "Shotfirer", body: "He is in charge of loading explosives into drilled holes, and fires them himself. He may be given no other duty." },
    ],
    src: ["cmr-2017", "osh-rules-2026"],
  },
  {
    kind: "explain",
    text: "Miners have duties too. Each examines his own place before starting, and again during the shift. If he sees danger, he stops work there. He removes it at once only if he can do so safely. Otherwise he tells an official, such as the sirdar.",
    visual: { params: { who: 0, out: 0 } },
    terms: ["sirdar"],
    src: ["cmr-2017"],
  },
  {
    kind: "check",
    q: "You are a miner. A new crack has opened in the roof above your place, and you cannot make it safe. What do you do?",
    options: ["Stop work, keep clear and tell the sirdar now", "Load the coal that is already cut, then tell him", "Finish the shift, and report it on the way out"],
    answer: 0,
    why: [
      "He is in charge of this district. If he can't remove the danger at once, he must take everyone out.",
      "Loading keeps you under the crack. Work at that place stops as soon as you see danger.",
      "Someone could be hurt before then. A danger is reported at once.",
    ],
    concept: "Stop, then tell the nearest official",
    terms: ["roof"],
    src: ["cmr-2017"],
  },
  {
    kind: "explain",
    text: "Who checks the company? Government inspectors from DGMS, the mines safety office. The Chief Inspector heads it, and a Regional Inspector covers the mines of one area. They may enter a mine, examine it, and look into accidents. They must have no stake in it.",
    visual: { params: { who: 10 } },
    terms: ["regional-inspector"],
    deeper: [
      {
        title: "When an inspector can stop work",
        text: "Suppose the Chief Inspector, or an inspector he has authorised in writing, believes there is urgent and immediate danger to life or safety. He can then forbid work in the mine, or in that part of it, by a written order. It lasts until he is satisfied that the danger is gone. Only the people needed to remove the danger may be kept at work there. Those sent away still get their full wages, or other work at the same wages. In newer law you will meet a longer name for an inspector: Inspector-cum-Facilitator. The Coal Mines Regulations still say Chief Inspector and Regional Inspector.",
        src: ["osh-code-2020", "cmr-2017"],
      },
    ],
    src: ["osh-code-2020", "cmr-2017", "dgms-circulars"],
  },
  {
    kind: "misconception",
    claim: "If a senior person says so, I must work in a dangerous place.",
    truth: "You must follow orders given for people's safety or convenience, when they fit the law. In a place with a danger, the law itself tells you to stop work. Nobody may threaten a person to keep him from his legal duty. And if you have good reason to fear serious danger, you may tell your employer and the inspector at the same time.",
    src: ["cmr-2017", "osh-code-2020"],
  },
  {
    kind: "situation",
    role: "Sirdar",
    scene: "Middle of the shift. You find loose roof above six miners. It cannot be made safe right away.",
    claimBy: "A senior official",
    claim: "We are behind with the coal. Let them go on. I will take the blame.",
    options: [
      "Let them go on, and stand there to watch the roof",
      "Take everyone out, and stay until it is safe or fenced off",
      "Hurry to find the overman, and leave them working until he comes",
    ],
    answer: 1,
    why: [
      "Watching does not hold up a roof. If the danger can't be removed at once, everyone must come out.",
      "The regulation gives this duty to the sirdar himself. It makes no exception for a coal target, or for someone else's promise.",
      "The overman should be told. But the six men are in danger now, and the duty to take them out is yours.",
    ],
    concept: "The sirdar withdraws people from danger",
    terms: ["roof"],
    src: ["cmr-2017"],
  },
];

export const U0L8_VIVA: Viva = {
  q: "A new miner asks: who looks after us here, and whom do I tell if something is wrong?",
  points: [
    { text: "The sirdar inspects a district before and during the shift, and takes people out of danger.", screen: 2 },
    { text: "The overman, one rung up, is in charge of a district and sees that the sirdar does his duty.", screen: 4 },
    { text: "Next up, the assistant manager runs a part of the mine and stands in for the manager.", screen: 5 },
    { text: "If you see danger: stop work there. If you can't deal with it, tell an official at once.", screen: 9 },
    { text: "Government inspectors stand outside the company and check the mine.", screen: 11 },
  ],
  src: ["cmr-2017", "osh-code-2020"],
};
