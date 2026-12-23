import type { ReactNode } from "react";

/** Semantic tone used for readouts, badges and alarms. */
export type Tone = "ok" | "warn" | "crit" | "info";

/** A map of numeric values (simulation parameters or computed outputs). */
export type Vals = Record<string, number>;

/* ------------------------------------------------------------------ */
/* Simulation definitions                                               */
/* ------------------------------------------------------------------ */

export interface SimParam {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  default: number;
  /** Optional discrete labels: value -> caption (renders as a segmented picker). */
  options?: { value: number; label: string }[];
}

export interface SimOutput {
  key: string;
  label: string;
  unit?: string;
  digits?: number;
  tone?: (v: number, o: Vals, p: Vals) => Tone;
  /** Map numeric output to a text label (e.g. classification). */
  format?: (v: number, o: Vals, p: Vals) => string;
}

export interface SimDef {
  id: string;
  title: string;
  params: SimParam[];
  compute: (p: Vals) => Vals;
  outputs: SimOutput[];
  /** Render SVG content inside a 400 x 240 viewBox. `t` is elapsed seconds (animated sims). */
  render: (p: Vals, o: Vals, t: number) => ReactNode;
  animated?: boolean;
  /** Optional extra plotted caption below the canvas. */
  caption?: string;
  /** Direct-manipulation grips drawn on the canvas: drag them to change a parameter. */
  handles?: SimHandle[];
  /**
   * Output keys shown first in the readout rows (DESIGN.md §5.9: 2 rows show, the rest sit under "All readouts").
   * Set only where the first 2 outputs in `outputs` order are not the stage objective's variables. Display order only.
   */
  primary?: string[];
  /**
   * Set on sims redrawn to DESIGN.md §5.6 (Phase 15.5-v3e). The sim then draws in `0 0 400 viewH` on the §5.6 stage card
   * (origin and the 400 × 240 box unchanged, so lesson hotspots stay put) with §5.6 grips; its family comes from its id.
   */
  v3?: {
    viewH: number;
    /** KaTeX working line(s) shown centred under the stage (§5.6 Formula); return null to hide (e.g. while predicting). */
    formula?: (p: Vals, o: Vals) => string | null;
  };
}

/** A draggable grip on a simulation canvas bound to one parameter along one axis. */
export interface SimHandle {
  key: string;
  axis: "x" | "y";
  /** Where to draw the grip (viewBox coordinates) for the current state. */
  at: (p: Vals, o: Vals) => [number, number];
  /** Convert the pointer coordinate along `axis` (viewBox units) to a parameter value (clamped + snapped by the runtime). */
  toValue: (coord: number, p: Vals) => number;
  color?: string;
}

/* ------------------------------------------------------------------ */
/* Codex                                                                */
/* ------------------------------------------------------------------ */

export interface Formula {
  expr: string;
  meaning: string;
  vars?: string;
}

export interface CodexEntry {
  id: string;
  title: string;
  bullets: string[];
  formulas?: Formula[];
  tags?: string[];
  /** Extra simulation schematics linked to this cheat sheet (shown as thumbnails in the Codex). */
  sims?: string[];
}

/* ------------------------------------------------------------------ */
/* Stages (the 7 card engines)                                          */
/* ------------------------------------------------------------------ */

export interface Hotspot {
  x: number;
  y: number;
  title: string;
  body: string;
}

export interface Drawer {
  q: string;
  a: string;
}

export interface TheoryStage {
  kind: "theory";
  title: string;
  /** 2–3 crisp sentences. */
  lines: string[];
  /** The stage's sim. Optional (Phase 16): a gap lesson with no fitting sim has none, and then its flow may use no reveal, nudge or visual screens. */
  sim?: string;
  simParams?: Vals;
  hotspots: Hotspot[];
  /** Causal chain, animated step by step. */
  chain?: string[];
  drawers: Drawer[];
  codex: CodexEntry;
  /** Optional Brilliant-style concept flow (one idea per screen). When present it replaces the briefing layout. */
  flow?: FlowScreen[];
  /** ≤ 3 short bullets for the flow's closing summary (only what the flow taught). */
  flowSummary?: string[];
  /** §5.17: "Explain it back", an oral-exam question after the flow summary. Skippable, never scored or saved. */
  viva?: Viva;
}

/** §5.17: one oral-exam question with 3–5 key points; `screen` is the flow screen that teaches the point. */
export interface Viva {
  q: string;
  points: { text: string; screen: number }[];
  src: string[];
}

/** §5.17: an optional "Go deeper" entry on an explain screen (≤ 120 words; the main flow never depends on it). */
export interface Deeper {
  title: string;
  text: string;
  src: string[];
}

/** §5.17: one thing to notice on the next underground visit. `safety` is required. */
export interface ShiftTask {
  look: string;
  why: string;
  safety: string;
}

/** A visual shown on a flow screen: a sim render with optional parameters and focused hotspot pins (indexes into the stage's hotspots). */
export interface FlowVisual {
  sim?: string;
  params?: Vals;
  focus?: number[];
  /** §5.17: pins with 14 px numbers, for screens whose text refers to them as (1), (2), (3). */
  bigPins?: boolean;
}

/**
 * Law flows only (Phase 17, built at run time by `lawFlow()` from `src/content/law/`): the cite shown on the screen, and
 * on explain screens the card's heading, numbers strip and example. When present, the options are already in their
 * deterministic display order (`lawArrange`), so ConceptFlow does not shuffle them again. Text is copied, never reworded.
 */
export interface LawScreenMeta {
  /** Cite chip text, as written (e.g. "reg 39(2)(c)" or "s. 6"). */
  cite: string;
  /** Section keys to show in the Read-the-law sheet; when absent they are parsed from `cite`. */
  secs?: string[];
  heading?: string;
  nums?: [string, string][];
  example?: string;
  /** The role as written ("You are the banksman"), shown in place of the fixed role badge text (owner Q4). */
  role?: string;
}

/** One screen of a concept flow. `terms` (§5.17) lists glossary ids (src/content/glossary.ts) made tappable at their first match. Every screen cites reference ids from src/content/references.ts (law flows: `law.cite`). */
/** `savedAs`: only on a screen added to an already published flow; see src/lib/flowKeys.ts. */
export type FlowScreen = { terms?: string[]; savedAs?: number } & (
  | { kind: "predict"; q: string; options: string[]; answer: number; why: string[]; concept: string; visual?: FlowVisual; src: string[] }
  | { kind: "explain"; text: string; visual?: FlowVisual; src: string[]; law?: LawScreenMeta; deeper?: Deeper[] }
  /** `more` (§5.17): further pins on the same picture, met one at a time after `hotspot`. */
  | { kind: "reveal"; prompt: string; hotspot: Hotspot; more?: Hotspot[]; visual?: FlowVisual; src: string[] }
  | { kind: "check"; q: string; options: string[]; answer: number; why: string[]; hint?: string; concept: string; src: string[]; law?: LawScreenMeta }
  | { kind: "misconception"; claim: string; truth: string; visual?: { sim: string; params?: Vals }; src: string[] }
  /** `couple` maps every change to a constrained state (e.g. O₂ tied to CH₄ along the air-dilution line). */
  | { kind: "nudge"; sim: string; start?: Vals; ask: string; goal: (p: Vals, o: Vals) => boolean; couple?: (p: Vals) => Vals; after: string; src: string[] }
  /**
   * Role-based situation: you are someone on the job, a scene (≤ 40 words, framing may be invented) and
   * optionally someone's claim (often the wrong belief). The fact that decides the answer must be sourced.
   */
  | { kind: "situation"; role: SituationRole; scene: string; claim?: string; claimBy?: string; options: string[]; answer: number; why: string[]; concept: string; visual?: FlowVisual; src: string[]; law?: LawScreenMeta }
);

export type SituationRole = "Manager" | "Overman" | "Sirdar" | "Shotfirer" | "Ventilation Officer" | "Surveyor" | "Safety Officer" | "DGMS Inspector" | "Engineer" | "Exam candidate";

export type FlowKind = FlowScreen["kind"];

export interface Reference {
  title: string;
  author: string;
  publisher: string;
  url: string;
  accessed: "2026-11-25" | "2026-11-28" | "2026-11-29" | "2026-12-02" | "2026-12-03" | "2026-12-04" | "2026-12-07" | "2026-12-08" | "2026-12-14" | "2026-12-22" | "2026-12-23";
  tier: 1 | 2 | 3;
  licence: "public-domain" | "govt-India" | "free-personal-use" | "copyright";
  /** Where in the source the cited material sits. */
  where?: string;
}

export interface SimStage {
  kind: "sim";
  title: string;
  brief: string;
  sim: string;
  start?: Vals;
  goal: { text: string; test: (p: Vals, o: Vals) => boolean };
  insight: string;
  concept: string;
}

export interface PredictStage {
  kind: "predict";
  title: string;
  scenario: string;
  sim?: string;
  /** Parameters shown before the reveal. */
  before?: Vals;
  /** Parameters shown after the reveal. */
  after?: Vals;
  question: string;
  options: string[];
  answer: number;
  explain: string;
  /** Why each wrong option fails in the field (same order as options; the correct entry is ""). */
  optionWhy?: string[];
  concept: string;
}

export interface EquationStage {
  kind: "equation";
  title: string;
  /** Proportionality statements shown before assembly. */
  intuition: string[];
  /** Ordered tokens of the equation. */
  target: string[];
  distractors: string[];
  /** Alternative accepted orderings (e.g. commuted factors). */
  accept?: string[][];
  formula: Formula;
  concept: string;
}

export interface NumericStep {
  prompt: string;
  answer: number;
  unit: string;
  /** Relative tolerance, default 0.02 (2 %). */
  tol?: number;
  hint: string;
  explain: string;
}

export interface NumericStage {
  kind: "numeric";
  title: string;
  problem: string;
  givens: { sym: string; label: string; value: number; unit: string }[];
  steps: NumericStep[];
  sim?: string;
  params?: Vals;
  concept: string;
}

export interface CrisisOption {
  text: string;
  correct?: boolean;
  why: string;
}

export interface CrisisStage {
  kind: "crisis";
  title: string;
  alarm: string;
  scenario: string;
  /** Absent = "You decide" (DESIGN §5.17b): a linked story with no clock, no alarm look and no hearts lost. */
  seconds?: number;
  telemetry?: { label: string; value: string; tone: Tone }[];
  /** `scene`: what has happened since the last decision, shown above the prompt ("You decide" stories). */
  phases: { label: string; scene?: string; prompt: string; options: CrisisOption[] }[];
  debrief: string;
  concept: string;
}

export interface SwipeCardItem {
  text: string;
  truth: boolean;
  why: string;
  /** Tests a "Go deeper" sheet of the same lesson: the card is marked "Deeper". */
  deeper?: boolean;
}

export interface SwipeStage {
  kind: "swipe";
  title: string;
  /** Omit for the calm drill (DESIGN §5.17b): no clock, no hearts, and a missed card returns at the end until it is answered right. */
  seconds?: number;
  cards: SwipeCardItem[];
  concept: string;
}

/** "Put it in order" (DESIGN §5.17b): `steps` are authored in the right order and shown shuffled. */
export interface OrderStage {
  kind: "order";
  title: string;
  brief: string;
  /** `wait`: why this step cannot come any earlier. Shown when it was placed too early. */
  steps: { text: string; wait: string }[];
  debrief: string;
  concept: string;
}

export type Stage =
  | TheoryStage
  | SimStage
  | PredictStage
  | EquationStage
  | NumericStage
  | CrisisStage
  | SwipeStage
  | OrderStage;

export type StageKind = Stage["kind"];

/* ------------------------------------------------------------------ */
/* Curriculum                                                           */
/* ------------------------------------------------------------------ */

/**
 * Phase 17C: a link from a STRATA lesson to the law-book stop that holds the full law (U10 overview, owner decision 6).
 * `title` is the stop's title as written in `src/content/law/<book>.json`; `npm run validate` checks both resolve.
 */
export interface LawLink {
  book: "osh" | "cmr" | "rules";
  stop: string;
  title: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  title: string;
  subtitle: string;
  boss?: boolean;
  stages: Stage[];
  /** Phase 17C: law-book stops shown as "Go deeper in the law books" links when the lesson ends. Never changes stages. */
  lawLinks?: LawLink[];
  /** §5.17: "See it on shift" panel on the final screen. */
  shiftTask?: ShiftTask;
  /** §5.17: lesson id the final screen's "Next lesson" opens instead of the next one in the unit. */
  nextUp?: string;
  /** "From-zero" lesson (approved format, §5.17): the validator then requires a viva, a shift task with its safety line and a "Go deeper". */
  fromZero?: boolean;
}

export interface Unit {
  id: string;
  n: number;
  title: string;
  short: string;
  /** §5.2 hero title on Home and the Path header: ≤ 20 characters, ≤ 2 lines at `hero`. The full `title` is the Path subtitle. */
  shortTitle: string;
  blurb: string;
  lessons: Lesson[];
  boss: Lesson;
}
