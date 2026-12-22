import type { Lesson } from "@/lib/types";
import { U0L4_FLOW, U0L4_VIVA } from "../../flows/u0-l4";
import { MINE, PIT } from "../../mine";

/** Phase 21, "Mining from Zero", lesson 3 of 8. Sources: research/u0-l4.md. */
export const U0L4: Lesson = {
  id: "u0-l4",
  unitId: "u0",
  title: "Opencast or Underground?",
  subtitle: "Rock above, coal below, and what it costs",
  nextUp: "u0-l5",
  fromZero: true,
  shiftTask: {
    look: "Ask in the office how thick the overburden and the seam are at your mine, or at an opencast mine nearby. If it is opencast, ask for its stripping ratio too.",
    why: "Those numbers show why the mine is worked the way it is.",
    safety: "ask in the office. Never go near the edge or the foot of a pit side to judge it yourself.",
  },
  stages: [
    {
      kind: "theory",
      title: "From the top, or from below",
      lines: [
        "Opencast mining takes off all the overburden first, then the coal. Underground mining leaves nearly all of that rock in place.",
        "Stripping ratio: cubic metres of overburden moved for each tonne of coal. Thick overburden raises it, a thick seam lowers it.",
        "No fixed depth decides the method. Opencast pays until moving the rock costs more than the coal can pay for.",
      ],
      sim: "u0-strip",
      simParams: { H: PIT.overburden, t: PIT.seamThickness },
      hotspots: [
        { x: 92, y: 88, title: "Rock for one tonne", body: "Each box is one cubic metre of overburden. Together they show the stripping ratio." },
        { x: 80, y: 160, title: "Seam", body: "The thicker it is, the more tonnes share the rock above." },
        { x: 250, y: 125, title: "Overburden removed", body: "All the soil and rock above the coal has to come off first." },
        { x: 370, y: 158, title: "Coal taken out", body: "Dug only after the rock above it is gone." },
      ],
      drawers: [],
      codex: {
        id: "u0-opencast-underground",
        title: "Opencast or underground",
        bullets: [
          "Opencast: all the overburden is removed first, then the coal",
          "Underground: nearly all the overburden stays; roof support, fresh air and light must be provided",
          "Stripping ratio = volume of overburden (m³) ÷ coal won (tonnes)",
          "Thick overburden raises the stripping ratio; a thick seam lowers it",
          "Break-even stripping ratio: the limit beyond which opencast no longer pays",
          "No fixed depth separates the two methods; it is an economic decision",
          "Opencast: lower cost, big machines, nearly all the coal comes out; but much land, dust, noise and disturbed groundwater",
          "Underground: little land needed; but coal stays behind as pillars",
          "Pit sides lean back in steps; in mechanised opencast mines a scientific study fixes the slope (CMR 2017)",
        ],
        formulas: [
          {
            expr: "SR = V / W",
            meaning: "Stripping ratio: rock moved for each tonne of coal",
            vars: "V overburden removed (m³) · W coal won (t)",
          },
        ],
        tags: ["opencast", "underground", "overburden", "stripping ratio", "break-even", "pillar"],
        sims: ["u0-strip"],
      },
      flow: U0L4_FLOW,
      flowSummary: [
        "Opencast removes all the overburden first. Underground leaves nearly all of it, but needs pillars, support and air.",
        "Stripping ratio is cubic metres of overburden for each tonne of coal. Lesson 5.1, Pit Geometry & Stripping Ratio, goes deeper.",
        "No fixed depth decides. Rock, coal and cost decide together.",
      ],
      viva: U0L4_VIVA,
    },
    {
      kind: "sim",
      title: "Deep, but still worth digging?",
      brief: "This ground is like Kanheri. Suppose the coal pays for at most 6 m³ of rock per tonne. We made up that limit.",
      sim: "u0-strip",
      start: { H: MINE.depth, t: MINE.seamThickness },
      goal: {
        text: "Keep at least 90 m of overburden, and bring the rock down to 6 m³ or less for each tonne of coal",
        test: (p, o) => p.H >= 90 && o.sr <= 6,
      },
      insight: "Deep coal can still have a low stripping ratio, if the seam is thick enough. That is why depth alone cannot choose the method.",
      concept: "Depth alone does not decide",
    },
    {
      kind: "swipe",
      title: "True or false: opencast or underground",
      seconds: 80,
      cards: [
        { text: "In an opencast mine, the overburden is removed before the coal.", truth: true, why: "The coal cannot be dug from the top while rock still covers it." },
        { text: "An underground mine moves all the rock above its seam.", truth: false, why: "Nearly all of it stays. Only the ways in are dug through it." },
        { text: "Stripping ratio is the depth of the pit divided by its width.", truth: false, why: "It is the cubic metres of overburden moved for each tonne of coal." },
        { text: "With the same overburden, a thicker seam means a lower stripping ratio.", truth: true, why: "More tonnes of coal share the same rock." },
        { text: "Coal deeper than 100 m must always be mined underground.", truth: false, why: "No fixed depth decides. It depends on rock, coal and cost." },
        { text: "Opencast mining usually takes out more of the coal in a seam.", truth: true, why: "No coal has to stay behind as pillars." },
        { text: "The sides of a pit may be cut steeper to save money, without a study.", truth: false, why: "Sides that are too steep can fall. In pits worked by machines, a scientific study fixes the slope." },
        { text: "Opencast mining needs more land than underground mining.", truth: true, why: "The whole area above the coal is opened, and the rock needs space too." },
      ],
      concept: "Opencast or underground",
    },
  ],
};
