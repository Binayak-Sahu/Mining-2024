import type { FlowScreen, Viva } from "@/lib/types";
import { MINE } from "../mine";

/**
 * Concept flow for u0-l7 stage 0, "Air, Gas and Water". Every claim traces to research/u0-l7.md.
 * Scenes are set in the fictional Seam 4 of Kanheri Colliery (src/content/mine.ts).
 * Pins are for the u0-airflow picture; `w: 1` is its second scene (where water comes from).
 */
const { name, seam, depth, seamThickness } = MINE;

const GOOD = { fan: 1, pipe: 1 };
const STILL = { fan: 0, pipe: 1 };
const WATER = { w: 1 };

export const U0L7_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: `At ${name}, a mine we made up, the coal lies ${depth} m down. Its tunnels are ${seamThickness} m high, so people can stand. Why can't they walk in and work if nothing keeps the air moving?`,
    options: [
      "Air can't get down there at all, so the tunnels are empty",
      "The air in the tunnels would go bad",
      "The rock would squeeze the tunnels shut without moving air",
    ],
    answer: 1,
    why: [
      "Air does fill the tunnels. The question is what happens to it if it just stays there.",
      "Below ground, oxygen gets used up and harmful gases gather. Fresh air must keep coming in, all the time.",
      "Pillars of coal and supports hold up the rock. Moving air has a different job.",
    ],
    concept: "Why a mine needs moving air",
    src: ["cmr-2017", "niosh-ic9486-ch5", "niosh-minefires-ch2"],
  },
  {
    kind: "explain",
    text: "Moving air has four jobs. It brings oxygen to breathe. It thins out harmful gases until they are harmless. It clears smoke and dust. It stops the place getting too hot and damp. Supplying it is called ventilation. The law demands it.",
    src: ["cmr-2017"],
  },
  {
    kind: "explain",
    text: "Think of a crowded room with every window shut. Breathing uses up oxygen. A mine is worse. The coal takes up oxygen too. Gas seeps out of the coal. Blasting adds smoke and fumes. In still air, all this builds up.",
    deeper: [
      {
        title: "Blackdamp: too little oxygen",
        text: "Fresh air is about 20.9 % oxygen. Indian law asks for at least 19 % wherever people work or pass, and at most 0.5 % carbon dioxide. In badly aired places, oxygen can fall lower while carbon dioxide and nitrogen take its place. Miners call such air blackdamp. It is found in low places like downhill tunnels, old shafts and water pits, in closed-off workings, and in dead-end tunnels. Don't trust your senses: carbon dioxide has no colour and no smell. So a roadway without enough moving air must be fenced off. A fence like that means the air behind it may not keep you alive.",
        src: ["cmr-2017", "niosh-heat-2016", "kaku-2021-gases", "niosh-npg", "niosh-ic9486-ch5"],
      },
    ],
    src: ["niosh-heat-2016", "niosh-ic9486-ch5", "niosh-ic9486-ch6", "cmr-2017"],
  },
  {
    kind: "check",
    q: "One tunnel has stood unused for months, with no air moving through it. Nobody has breathed in there. What is its air like?",
    options: [
      "Still fresh, because nobody used it up",
      "Dusty, but there is enough oxygen",
      "It may be short of oxygen, or full of gas",
    ],
    answer: 2,
    why: [
      "People are not the only ones using oxygen down there. Think of the coal in the walls.",
      "Dust settles when the air is still. What you can't see is the bigger worry.",
      "Coal takes up oxygen and gives off gas with no people around. That is why such a tunnel is fenced off, and why you never step past the fence.",
    ],
    concept: "Still air goes bad without people",
    src: ["niosh-ic9486-ch5", "niosh-ic9486-ch6", "cmr-2017"],
  },
  {
    kind: "explain",
    text: `So ${name} has a big fan on the surface that keeps the air moving. Fresh air flows in along one way, the intake. It passes the places where people work. Then the used air leaves by another way, the return.`,
    src: ["niosh-minefires-ch2", "cmr-2017"],
  },
  {
    kind: "explain",
    text: "A new tunnel is like a pocket: open at one end only. Here the main airflow turns off before it. So a small fan (1), standing in fresh air, blows air through a pipe (2) to the face (3), where coal is cut.",
    visual: { params: GOOD, bigPins: true, focus: [0, 1, 2] },
    deeper: [
      {
        title: "Why the pipe must end near the face",
        text: "Hold your hand close to your mouth and blow. Now stretch your arm out and blow again. Air from a pipe behaves the same way: it fades with distance. An American safety handbook gives an example. A wide pipe ended about 6 m from the face. Only 4 parts in 10 of its air reached the face, so the gas there was two and a half times as strong as in the used air flowing away. Farther back, it gets worse. So the pipe must be made longer as the tunnel moves forward. Indian law requires the pipe to deliver enough air much closer to the face than in this example.",
        src: ["niosh-ic9486-ch14", "cmr-2017"],
      },
    ],
    src: ["cmr-2017", "niosh-ic9486-ch14"],
  },
  {
    kind: "explain",
    text: "Mining lets gas out of the coal and nearby rock. Miners call it firedamp. It is mostly methane, with no colour and no smell. It is about half as heavy as air, so in slow air it can gather under the roof.",
    visual: { params: STILL },
    terms: ["roof"],
    src: ["niosh-ic9486-ch6", "niosh-ic9486-ch1", "kaku-2021-gases"],
  },
  {
    kind: "explain",
    text: "Mixed with air, firedamp can explode. A flame or spark can set off about 5 % to 15 % gas. Less will not explode alone, but with coal dust in the air it can. Richer gas becomes explosive when more air mixes in.",
    terms: ["firedamp"],
    deeper: [
      {
        title: "The law acts long before 5 %",
        text: "Indian law keeps a wide gap below the explosive range. In the used air leaving a district, one part of the mine, firedamp must not go above 0.75 %. Nowhere in the mine may it go above 1.25 %. If a test finds more than 1.25 %, electric power in that district is cut off at once. The law also says when gas counts as found, and people must leave. Coal seams are graded by how much gas they give off. In the least gassy mines, degree one, a detector reading of 0.1 % is enough. In degree two it is 0.5 %. In degree three it is 1.25 %, or the sign of a lowered safety-lamp flame.",
        src: ["cmr-2017", "niosh-ic9486-ch1"],
      },
    ],
    src: ["niosh-ic9486-ch1", "niosh-ic9486-ch6", "niosh-ic9486-ch12", "cmr-2017"],
  },
  {
    kind: "check",
    q: `Before anyone goes down at ${name}, a person appointed for it searches them, every time. A new worker says: "My phone is switched off." May he take it down?`,
    options: ["No, the phone stays on the surface", "Yes, a phone that is off can't make a spark", "Yes, if he promises to use it only near the fan"],
    answer: 0,
    why: [
      "Phones, matches, biris, cigarettes: anything that can make a flame or spark is banned, and carrying one is an offence. Only approved mine lamps are allowed.",
      "It can be switched on again, by habit or by accident. The rule is about having it with you, not about using it.",
      "Moving air makes gas less likely there. It does not make a banned thing legal.",
    ],
    concept: "Nothing that can make a flame or spark",
    src: ["cmr-2017", "niosh-minefires-ch2"],
  },
  {
    kind: "explain",
    text: "Since nobody can see or smell firedamp, it must be measured. The sirdar, the official in charge of one part of the mine, checks every working place before the shift and again during it. He uses an approved gas detector or a special safety lamp.",
    terms: ["firedamp"],
    src: ["cmr-2017", "niosh-ic9486-ch6"],
  },
  {
    kind: "misconception",
    claim: "It's only a little gas under the roof. Wave it away with your shirt.",
    truth: "Never. The law forbids it, and waving can mix the gas with air into an explosive mixture. Leave at once and tell your superior. Everyone leaves and the place is fenced off. The competent person in charge has it cleared with better airflow. A sirdar does not start clearing it until his superior gives instructions. Nobody returns until a competent person reports it free of gas.",
    src: ["cmr-2017", "niosh-ic9486-ch1"],
  },
  {
    kind: "reveal",
    prompt: "Now water. This is the ground cut from the side: water is light blue, today's tunnel is on the right. Tap each pin.",
    visual: { params: WATER },
    hotspot: { x: 66, y: 79, title: "River", body: "In heavy rain a river can rise and spill into a mine. So the openings are built above the highest flood level, and people are brought out before the water gets near." },
    more: [
      { x: 182, y: 86, title: "Rain", body: "In shallow mines, rainwater can get in through cracks in the ground above the workings." },
      { x: 260, y: 126, title: "Wet rock", body: "Some rock, often sandstone, holds water like a sponge. Water can flow from it into the tunnels." },
      { x: 90, y: 196, title: "Old tunnels", body: "Tunnels left long ago may be full of water. Break into them and the water can burst out: an inrush." },
      { x: 312, y: 236, title: "Sump and pump", body: "Water runs to the lowest place. There it collects in a pit, the sump, and a pump lifts it to the surface." },
    ],
    src: ["cmr-2017", "dgms-circulars", "u1-usbm-ic9370", "usbm-ic8506"],
  },
  {
    kind: "check",
    q: "You cut coal at a face that was always dry. Today water trickles out of it. Old tunnels lie somewhere ahead. What is right?",
    options: [
      "Cut on quickly, to get past the wet patch",
      "Stop cutting, get away and report it at once",
      "Dig a small drain first, then report it after the shift",
    ],
    answer: 1,
    why: [
      "Every cut makes the wall of coal thinner. Think of what may be standing behind it.",
      "Unusual water can be a sign of flooded tunnels ahead. The law says work there stops at once, and the mines inspectors must be told.",
      "A drain deals with the trickle, not with what may be behind it. And the report can't wait.",
    ],
    concept: "Unusual water: stop, get away, report",
    terms: ["face"],
    src: ["cmr-2017", "u1-usbm-ic9370"],
  },
  {
    kind: "situation",
    role: "Sirdar",
    scene: `You are the sirdar in ${seam}. The small fan at one tunnel stops, and its air pipe goes limp. One last heap of coal lies at the face.`,
    claimBy: "A loader",
    claim: "Ten more minutes and we are done!",
    options: [
      "Bring everyone out, let nobody in, and report it",
      "Let two people finish the heap and send the rest out",
      "Wait inside with them, and go on when the fan restarts",
    ],
    answer: 0,
    why: [
      "Nobody may stay in a place that depends on a stopped fan. Except to restore the air, people return only after an appointed, competent person declares it safe.",
      "Two people need fresh air just as much as ten. Gas may be gathering while they load.",
      "The air is going bad while you wait. And a restarted fan does not prove the place is safe: it must be checked first.",
    ],
    concept: "No airflow: everyone out",
    terms: ["seam", "face"],
    src: ["cmr-2017", "niosh-ic9486-ch14"],
  },
];

export const U0L7_VIVA: Viva = {
  q: "Your friend asks: why does a coal mine need such a big fan, and what are the dangers of gas and water?",
  points: [
    { text: "Air brings oxygen, thins out gas, clears smoke and dust, and keeps the place cool enough.", screen: 1 },
    { text: "Fresh air comes in by the intake, and used air leaves by the return.", screen: 4 },
    { text: "Firedamp is mostly methane: no colour, no smell, and it can gather under the roof.", screen: 6 },
    { text: "If gas is found, leave at once, tell your superior and never wave it away.", screen: 10 },
    { text: "Water comes from rivers, rain, wet rock and old tunnels. It is pumped out from a sump.", screen: 11 },
  ],
  src: ["cmr-2017", "niosh-minefires-ch2", "niosh-ic9486-ch6", "u1-usbm-ic9370"],
};
