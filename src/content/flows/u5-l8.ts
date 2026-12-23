import type { FlowScreen } from "@/lib/types";

/** Concept flow for u5-l8 stage 0 (new lesson, no sim). Every claim traces to research/u5-l8.md. */
export const U5L8_FLOW: FlowScreen[] = [
  {
    kind: "predict",
    q: "A tailings dam is raised each year by building the new embankment on the settled tailings just behind the old crest. What is this method's main weakness?",
    options: ["It stores less tailings per hectare", "Its seepage line cannot be controlled", "Each raise needs more fill than the last", "Its sand face is exposed to wind"],
    answer: 1,
    why: [
      "The reverse: this (upstream) method gives the most storage for the area it covers.",
      "Building upstream leaves the seepage (phreatic) line uncontrolled, so much of the dam stays saturated. That is its major drawback.",
      "Needing more fill with every lift is the drawback of building outward, downstream.",
      "An exposed sand face eroded by wind and water is named as a drawback of the downstream method.",
    ],
    concept: "Upstream raising: uncontrolled seepage",
    src: ["usbm-ofr50-75"],
  },
  {
    kind: "explain",
    text: "Tailings are usually placed hydraulically, settling behind a starter dam that is raised as the pond fills. Upstream raises step inward over settled tailings; centerline raises go up on both sides of the starter dam's axis; downstream raises build outward over the outer face.",
    src: ["usbm-ic8857", "usbm-ofr50-75"],
  },
  {
    kind: "explain",
    text: "Upstream raising stores the most for the area, but each lift sits on loose fine sands and slimes. Dried pond surfaces become planes of weakness and seepage paths, and with the seepage line uncontrolled, much of the dam stays saturated.",
    src: ["usbm-ofr50-75"],
  },
  {
    kind: "explain",
    text: "Centerline raising uses cyclones: coarse underflow builds the dam downstream, fines go upstream with the water, and the downstream half stays unsaturated. Downstream raising keeps slimes out of the embankment, but each lift needs more material; it is the least used.",
    src: ["usbm-ofr50-75"],
  },
  {
    kind: "check",
    q: "A US Bureau of Mines study of tailings dams compared the three ways of raising them. How did it rank their stability?",
    options: ["Upstream most stable, downstream most critical", "All three alike, if well compacted", "Downstream most stable, upstream most critical", "Centerline the most critical of the three"],
    answer: 2,
    why: [
      "That reverses the finding: building over settled slimes made the upstream method the weak one.",
      "The study found clear differences: how a dam is raised mattered.",
      "The upstream method appeared the most critical and the downstream method the most stable.",
      "Centerline cyclones keep the downstream half from saturating; another method was named the most critical.",
    ],
    concept: "Raising method decides stability",
    src: ["usbm-ofr50-75"],
  },
  {
    kind: "misconception",
    claim: "A tailings dam that has stood safely for years under its own weight will go on standing.",
    truth: "Loose, saturated tailings can liquefy: a very minor disturbance can cost them nearly all their strength, and they flow. One copper-tailings dam failed by seepage and erosion and its tailings flowed about 24 km.",
    src: ["usbm-ic8857", "usbm-ofr50-75"],
  },
  {
    kind: "explain",
    text: "In 1972 a coal-refuse embankment at Buffalo Creek, West Virginia, failed: over 100 people died and 1,500 houses were destroyed. Many such impoundments had received no engineering design, and laws then required waste impoundments to be properly designed.",
    src: ["usbm-ic8857"],
  },
  {
    kind: "explain",
    text: "In Indian law, abandoned workings will not be worked again; disused ones are stopped for now but accessible; discontinued ones are inaccessible but likely to be worked again. Mine closure is permanent: machinery withdrawn, entries sealed, the land left stable for a planned end use.",
    src: ["cmr-2017", "u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Closure is planned from the feasibility study. Its money is secured early: by closure, earnings have turned negative. Indian practice asks for a progressive and a final mine closure plan, with closure funds paid into an escrow account from the start.",
    src: ["u5-nptel-smt2"],
  },
  {
    kind: "explain",
    text: "Coal Mines Regulations 2017: opencast excavations are reclaimed by backfilling or other means, under topsoil stacked separately for that purpose. A mine to be abandoned or closed gives 30 days' notice, with reasons and persons affected, and fences every opening permanently.",
    src: ["cmr-2017"],
  },
  {
    kind: "situation",
    role: "DGMS Inspector",
    scene: "An opencast coal mine stopped work suddenly three months ago when its lease lapsed. No notice has reached your office. The pit stands open and unfenced beside a village footpath.",
    claimBy: "The mine manager",
    claim: "We hope to reopen next year, so this is only a pause. No notice or fencing is needed.",
    options: ["Accept it: a pause needs no paperwork", "Wait and see if it reopens", "Notice now, and fence the openings", "Backfill the whole pit first"],
    answer: 2,
    why: [
      "Hoping to reopen does not excuse a long stop from notice, and an open pit beside a path is a hazard today.",
      "Waiting adds nothing: an unplanned stop calls for notice at once, and the open pit stays dangerous meanwhile.",
      "The top of every opencast working must be kept securely fenced, and when an unforeseen stop runs long, the notice is due forthwith.",
      "Backfilling is part of reclaiming the land; it does not replace the notice, and people need protecting from the pit now.",
    ],
    concept: "A stop needs notice and fencing",
    src: ["cmr-2017"],
  },
  {
    kind: "check",
    q: "Which closure aim lets a closed mine be left with little need for long-term monitoring?",
    options: ["Physical and chemical stability of the land", "All plant and machinery kept on site for reuse", "Accesses kept open for regular inspection", "A paid guard at the pit gate for good"],
    answer: 0,
    why: [
      "Closure aims for physical and chemical stability, which reduces the need for long-term monitoring and maintenance.",
      "Closure withdraws the machinery; only sound buildings may pass to the local administration.",
      "Open accesses belong to a disused working, stopped only for now; on closure every entry is closed permanently.",
      "A permanent guard is lifelong upkeep, the very thing closure is meant to avoid.",
    ],
    concept: "Closure means stable, not watched",
    src: ["u5-nptel-smt2", "cmr-2017"],
  },
];
