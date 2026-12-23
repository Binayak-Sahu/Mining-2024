/**
 * Content validator: proves every lesson is completable and well-formed.
 *  - every sim id referenced exists; every sim computes finite outputs at defaults
 *  - every SimLab goal is reachable (grid search over slider values)
 *  - hotspots lie inside the 400 x 240 viewBox
 *  - predict answers index a real option and every wrong option explains why it fails; numeric answers are finite
 *  - equation targets can be built from the token bank
 * Run: npm run validate
 */
import { UNITS, getSim } from "../src/content";
import type { SimDef, Vals } from "../src/lib/types";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement, type ReactNode } from "react";
import { buildPool, makePaper, isCorrect } from "../src/lib/exam";
import { TOOLS } from "../src/components/pages/Tools";
import { savedNumbers } from "../src/lib/flowKeys";
import { STATUTES } from "../src/content/statutes";
import { GLOSSARY, findTerm, glossaryEntry } from "../src/content/glossary";
import { REFS } from "../src/content/references";
import type { FlowScreen, Viva } from "../src/lib/types";
import { allMcItems, arrange } from "../src/lib/shuffle";
import { unitCounts, lessonQuestions } from "../src/lib/questions";
import { runLawChecks } from "./lib/law-checks";
import { readFileSync, existsSync } from "node:fs";
import { MGMT_FLOWS } from "../src/content/mgmtFlows";
import { buildSyllabus, SYLLABUS_GEN } from "./lib/syllabus";
import { buildExamPool, SYLLABUS_LINES } from "../src/lib/examPool";
import { drawPaper } from "../src/lib/dgmsPaper";
import { drawWeakSet, paperStats } from "../src/lib/examStats";
import { ASSUMPTION_DEFAULTS } from "../src/content/examFormat";
import { LESSON_LINES, MGMT_LINES, LAW_STOP_LINES, CONTEXT_OK } from "../src/content/examTags";

let errors = 0;
let flows = 0;
const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

const usedTerms = new Set<string>();
const checkSrc = (w: string, src: string[]) => {
  if (!src?.length) fail(`${w}: no src`);
  for (const id of src ?? []) if (!REFS[id]) fail(`${w}: src "${id}" missing from REFS`);
};
/** §5.17 "Explain it back": a question, 3–5 points, each linked to a real screen, sourced. */
function checkViva(at: string, v: Viva, flow: FlowScreen[]) {
  checks++;
  if (!v.q.trim()) fail(`${at}: viva needs a question`);
  if (v.points.length < 3 || v.points.length > 5) fail(`${at}: viva has ${v.points.length} points (needs 3–5)`);
  v.points.forEach((p, k) => {
    if (!p.text.trim()) fail(`${at}: viva point ${k} is empty`);
    if (!flow[p.screen]) fail(`${at}: viva point ${k} links to screen ${p.screen}, which does not exist`);
  });
  checkSrc(`${at}: viva`, v.src);
}

/** Concept-flow rules: sourced screens, aligned reasons, ≤ 45-word explanations, Brilliant shape, reachable nudges. */
function checkFlow(at: string, flow: FlowScreen[], checkSim: (id: string, o?: Vals) => SimDef | null) {
  flows++;
  checks++;
  if (flow[0]?.kind !== "predict") fail(`${at}: flow must open with a predict screen`);
  if (!flow.some((f) => f.kind === "misconception")) fail(`${at}: flow needs a misconception screen`);
  if (flow.filter((f) => f.kind === "check").length < 2) fail(`${at}: flow needs at least 2 check screens`);
  if (!flow.some((f) => f.kind === "situation")) fail(`${at}: flow needs at least 1 situation screen`);
  flow.forEach((f, i) => {
    const w = `${at} flow#${i}(${f.kind})`;
    if (!f.src || f.src.length === 0) fail(`${w}: no src`);
    for (const id of f.src ?? []) if (!REFS[id]) fail(`${w}: src "${id}" missing from REFS`);
    if (f.kind === "situation") {
      // Phase 19.5 caps (decision 2): scene ≤ 30, scene + options ≤ 80. Law-book situations are built elsewhere and keep their 60 words.
      const sceneW = words(f.scene), screenW = sceneW + f.options.reduce((a, x) => a + words(x), 0);
      if (sceneW > 30) fail(`${w}: situation scene is ${sceneW} words (> 30)`);
      if (screenW > 80) fail(`${w}: situation screen (scene + options) is ${screenW} words (> 80)`);
      if (!f.role) fail(`${w}: situation needs a role`);
    }
    if (f.kind === "predict" || f.kind === "check" || f.kind === "situation") {
      if (f.why.length !== f.options.length) fail(`${w}: why.length ${f.why.length} ≠ options ${f.options.length}`);
      if (f.answer < 0 || f.answer >= f.options.length) fail(`${w}: answer out of range`);
      if (f.why.some((x) => !x.trim())) fail(`${w}: every option needs a reason`);
      f.why.forEach((x, k) => { if (words(x) > 30) fail(`${w}: why[${k}] is ${words(x)} words (> 30)`); });
    }
    if (f.kind === "explain" && words(f.text) > 45) fail(`${w}: explain is ${words(f.text)} words (> 45)`);
    if ("visual" in f && f.visual?.sim) checkSim(f.visual.sim, f.visual.params);
    if (f.kind === "nudge") {
      const def = checkSim(f.sim, f.start);
      const couple = f.couple;
      const test = couple ? (p: Vals) => { const q = couple(p); return f.goal(q, def!.compute(q)); } : f.goal;
      if (def && !reachable(def, test, defaults(def, f.start))) fail(`${w}: nudge goal unreachable`);
    }
    // §5.17 pieces: tappable words exist and occur on the screen; "Go deeper" is sourced and short.
    if (f.terms) {
      const text =
        f.kind === "predict" || f.kind === "check" ? f.q : f.kind === "explain" ? f.text : f.kind === "misconception" ? f.truth : f.kind === "situation" ? f.scene : f.kind === "reveal" ? [f.prompt, f.hotspot.body, ...(f.more ?? []).map((h) => h.body)].join(" ") : "";
      if (new Set(f.terms).size !== f.terms.length) fail(`${w}: repeated glossary term`);
      for (const id of f.terms) {
        const g = glossaryEntry(id);
        if (!g) fail(`${w}: term "${id}" missing from the glossary`);
        else if (!findTerm(text, g)) fail(`${w}: term "${id}" does not occur in the screen's tappable text`);
        else usedTerms.add(id);
      }
    }
    if (f.kind === "explain")
      for (const d of f.deeper ?? []) {
        if (!d.title.trim() || !d.text.trim()) fail(`${w}: deeper entry needs a title and text`);
        if (words(d.text) > 120) fail(`${w}: deeper "${d.title}" is ${words(d.text)} words (> 120)`);
        checkSrc(`${w}: deeper "${d.title}"`, d.src);
      }
    if (f.kind === "reveal") for (const h of f.more ?? []) if (h.x < 0 || h.x > 400 || h.y < 0 || h.y > 270) fail(`${w}: reveal pin "${h.title}" out of bounds`);
    if (f.kind === "reveal" && (f.hotspot.x < 0 || f.hotspot.x > 400 || f.hotspot.y < 0 || f.hotspot.y > 270)) fail(`${w}: reveal hotspot out of bounds`);
  });
}
let checks = 0;
const fail = (m: string) => {
  errors++;
  console.error("✗ " + m);
};

function defaults(def: SimDef, o?: Vals): Vals {
  const v: Vals = {};
  for (const p of def.params) v[p.key] = p.default;
  return { ...v, ...(o ?? {}) };
}

function valuesFor(p: SimDef["params"][number], n: number): number[] {
  if (p.options) return p.options.map((o) => o.value);
  const steps = Math.round((p.max - p.min) / p.step);
  const out: number[] = [];
  const stride = Math.max(1, Math.ceil(steps / n));
  for (let i = 0; i <= steps; i += stride) out.push(+(p.min + i * p.step).toFixed(6));
  if (out[out.length - 1] !== p.max) out.push(p.max);
  return out;
}

/** Search subsets of parameters (others held at start) — users usually change 1–3 controls. */
function subsetSearch(def: SimDef, test: (p: Vals, o: Vals) => boolean, start: Vals, size: number, res: number): boolean {
  const k = def.params.length;
  const combos: number[][] = [];
  const rec = (from: number, acc: number[]) => {
    if (acc.length === size) return void combos.push([...acc]);
    for (let i = from; i < k; i++) rec(i + 1, [...acc, i]);
  };
  rec(0, []);
  for (const combo of combos) {
    const grids = combo.map((i) => valuesFor(def.params[i], res));
    const idx = new Array(combo.length).fill(0);
    for (;;) {
      const v: Vals = { ...start };
      combo.forEach((pi, j) => (v[def.params[pi].key] = grids[j][idx[j]]));
      if (test(v, def.compute(v))) return true;
      let j = 0;
      while (j < combo.length) {
        idx[j]++;
        if (idx[j] < grids[j].length) break;
        idx[j] = 0;
        j++;
      }
      if (j === combo.length) break;
    }
  }
  return false;
}

function reachable(def: SimDef, test: (p: Vals, o: Vals) => boolean, start: Vals): boolean {
  if (subsetSearch(def, test, start, 1, 2000)) return true;
  if (def.params.length >= 2 && subsetSearch(def, test, start, 2, 250)) return true;
  if (def.params.length >= 3 && subsetSearch(def, test, start, 3, 40)) return true;
  const budget = 400000;
  const k = def.params.length;
  const per = Math.max(4, Math.floor(Math.pow(budget, 1 / Math.max(k, 1))));
  const grids = def.params.map((p) => valuesFor(p, per));
  const idx = new Array(k).fill(0);
  for (;;) {
    const v: Vals = { ...start };
    def.params.forEach((p, i) => (v[p.key] = grids[i][idx[i]]));
    if (test(v, def.compute(v))) return true;
    let i = 0;
    while (i < k) {
      idx[i]++;
      if (idx[i] < grids[i].length) break;
      idx[i] = 0;
      i++;
    }
    if (i === k) return false;
  }
}

for (const u of UNITS) {
  for (const l of [...u.lessons, u.boss]) {
    const tag = `${l.id}`;
    if (l.unitId !== u.id) fail(`${tag}: unitId mismatch`);
    // Phase 17C: lesson → law-book links resolve to a sourced stop and carry its title as written.
    for (const ln of l.lawLinks ?? []) {
      checks++;
      const book = JSON.parse(readFileSync(`src/content/law/${ln.book}.json`, "utf8")) as { sourced?: boolean; stops: { id: string; t: string; sourced?: boolean }[] };
      const st = book.stops.find((x) => x.id === ln.stop);
      if (!st) fail(`${tag}: lawLinks stop ${ln.book}/${ln.stop} does not exist`);
      else if (st.t !== ln.title) fail(`${tag}: lawLinks ${ln.stop} title "${ln.title}" ≠ stop title "${st.t}"`);
      else if (book.sourced === false || st.sourced === false) fail(`${tag}: lawLinks ${ln.stop} is not a sourced stop`);
    }
    l.stages.forEach((s, i) => {
      checks++;
      const at = `${tag}#${i} (${s.kind})`;
      const checkSim = (id?: string, params?: Vals) => {
        if (!id) return null;
        try {
          const def = getSim(id);
          const v = defaults(def, params);
          for (const key of Object.keys(params ?? {})) if (!def.params.some((p) => p.key === key)) fail(`${at}: unknown param ${key} for ${id}`);
          const o = def.compute(v);
          for (const out of def.outputs) if (o[out.key] === undefined) fail(`${at}: sim ${id} missing output ${out.key}`);
          for (const k of def.primary ?? []) if (!def.outputs.some((out) => out.key === k)) fail(`${at}: sim ${id} primary key ${k} is not an output`);
          if (def.primary && def.primary.length !== 2) fail(`${at}: sim ${id} primary should list exactly 2 outputs (§5.9)`);
          renderToStaticMarkup(createElement("svg", { viewBox: "0 0 400 240" }, def.render(v, o, 0) as ReactNode));
          return def;
        } catch (e) {
          fail(`${at}: sim ${id} failed: ${(e as Error).message}`);
          return null;
        }
      };
      switch (s.kind) {
        case "theory": {
          if (s.sim) checkSim(s.sim, s.simParams);
          else {
            // Sim-less theory stage (Phase 16 gap lessons): needs a flow, and no screen may draw the stage's sim.
            if (!s.flow?.length) fail(`${at}: theory stage without a sim needs a flow`);
            if (s.hotspots.length) fail(`${at}: theory stage without a sim cannot have hotspots`);
            if (!s.codex.sims?.length) fail(`${at}: theory stage without a sim needs codex.sims (Codex thumbnails read the first sim)`);
            for (const [k, f] of (s.flow ?? []).entries()) {
              if (f.kind === "reveal" && !f.visual?.sim) fail(`${at} screen ${k}: reveal needs a sim`);
              if ("visual" in f && f.visual && !f.visual.sim) fail(`${at} screen ${k}: visual needs a sim`);
            }
          }
          if (s.lines.length < 1 || s.lines.length > 3) fail(`${at}: theory should have 1–3 lines`);
          s.hotspots.forEach((h) => {
            if (h.x < 0 || h.x > 400 || h.y < 0 || h.y > 270) fail(`${at}: hotspot out of bounds ${h.title}`);
          });
          if (!s.codex.id) fail(`${at}: codex id missing`);
          for (const sid of s.codex.sims ?? []) checkSim(sid);
          if (s.flow) checkFlow(at, s.flow, checkSim);
          if (s.viva) checkViva(at, s.viva, s.flow ?? []);
          const nums = savedNumbers(s.flow ?? []);
          if (new Set(nums).size !== nums.length) fail(`${at}: two flow screens share a saved number (savedAs)`);
          break;
        }
        case "sim": {
          const def = checkSim(s.sim, s.start);
          if (def) {
            const start = defaults(def, s.start);
            if (s.goal.test(start, def.compute(start))) fail(`${at}: goal already satisfied at start`);
            if (!reachable(def, s.goal.test, start)) fail(`${at}: goal unreachable — ${s.goal.text}`);
          }
          break;
        }
        case "predict":
          checkSim(s.sim, { ...s.before, ...s.after });
          if (s.answer < 0 || s.answer >= s.options.length) fail(`${at}: answer index out of range`);
          if (s.optionWhy) {
            if (s.optionWhy.length !== s.options.length) fail(`${at}: optionWhy has ${s.optionWhy.length} entries for ${s.options.length} options`);
            s.optionWhy.forEach((w, k) => {
              if (k === s.answer && w) fail(`${at}: optionWhy for the correct option should be empty`);
              if (k !== s.answer && !w.trim()) fail(`${at}: wrong option ${k} has no explanation`);
            });
          } else fail(`${at}: predict stage has no per-option explanations (optionWhy)`);
          break;
        case "equation": {
          const bank = [...s.target, ...s.distractors];
          for (const alt of s.accept ?? []) {
            const pool = [...bank];
            for (const t of alt) {
              const j = pool.indexOf(t);
              if (j < 0) fail(`${at}: accept token "${t}" not in bank`);
              else pool.splice(j, 1);
            }
          }
          break;
        }
        case "numeric":
          checkSim(s.sim, s.params);
          s.steps.forEach((st, j) => {
            if (!Number.isFinite(st.answer)) fail(`${at}: step ${j} answer not finite`);
          });
          break;
        case "crisis":
          s.phases.forEach((ph, j) => {
            if (ph.options.filter((o) => o.correct).length !== 1) fail(`${at}: phase ${j} must have exactly one correct option`);
            // "You decide" stories (no clock, DESIGN §5.17b): every choice shows a consequence, and the text stays short.
            if (s.seconds === undefined) {
              if (!ph.scene?.trim()) fail(`${at}: decision ${j} needs a scene`);
              if (words(ph.scene ?? "") > 40) fail(`${at}: decision ${j} scene is ${words(ph.scene ?? "")} words (> 40)`);
              ph.options.forEach((o, k) => {
                if (!o.why.trim()) fail(`${at}: decision ${j} option ${k} has no consequence`);
                if (words(o.why) > 32) fail(`${at}: decision ${j} option ${k} consequence is ${words(o.why)} words (> 32)`);
              });
            }
          });
          break;
        case "swipe":
          if (s.cards.length < 3) fail(`${at}: swipe needs ≥ 3 cards`);
          // The calm drill (no clock) is a trial on u0-l2 only (Bink, 2026-12-23).
          if (s.seconds === undefined && l.id !== "u0-l2") fail(`${at}: swipe needs seconds`);
          if (s.cards.some((c) => c.deeper) && !l.stages.some((x) => x.kind === "theory" && x.flow?.some((f) => f.kind === "explain" && f.deeper?.length))) fail(`${at}: a "Deeper" card needs a "Go deeper" sheet in the lesson`);
          break;
        case "order":
          if (s.steps.length < 4 || s.steps.length > 8) fail(`${at}: ordering has ${s.steps.length} steps (needs 4–8)`);
          if (new Set(s.steps.map((x) => x.text)).size !== s.steps.length) fail(`${at}: two steps have the same text`);
          s.steps.forEach((x, k) => { if (!x.text.trim() || !x.wait.trim()) fail(`${at}: step ${k} needs a text and a reason to wait`); });
          break;
      }
    });
  }
}

// ---- §5.17 pieces: glossary entries, shift tasks, next-lesson pointers ----
{
  const seen = new Set<string>();
  for (const g of GLOSSARY) {
    checks++;
    if (seen.has(g.id)) fail(`glossary: duplicate id ${g.id}`);
    seen.add(g.id);
    if (!g.term.trim() || !g.plain.trim()) fail(`glossary ${g.id}: needs a term and a plain meaning`);
    if (words(g.plain) > 20) fail(`glossary ${g.id}: plain is ${words(g.plain)} words (> 20)`);
    checkSrc(`glossary ${g.id}`, g.src);
    if (!usedTerms.has(g.id)) fail(`glossary ${g.id}: no flow screen uses it`);
  }
  for (const u of UNITS)
    for (const l of [...u.lessons, u.boss]) {
      if (l.shiftTask) {
        checks++;
        for (const k of ["look", "why", "safety"] as const) if (!l.shiftTask[k]?.trim()) fail(`${l.id}: shiftTask needs "${k}"`);
      }
      if (l.fromZero) {
        checks++;
        const theory = l.stages.flatMap((s) => (s.kind === "theory" ? [s] : []));
        if (!theory.some((s) => s.viva)) fail(`${l.id}: from-zero lesson needs a viva ("Explain it back")`);
        if (!l.shiftTask?.safety?.trim()) fail(`${l.id}: from-zero lesson needs a shiftTask with its safety line`);
        if (!theory.some((s) => s.flow?.some((f) => f.kind === "explain" && f.deeper?.length))) fail(`${l.id}: from-zero lesson needs at least one "Go deeper"`);
      }
      if (l.nextUp && (l.nextUp === l.id || !u.lessons.some((x) => x.id === l.nextUp))) fail(`${l.id}: nextUp "${l.nextUp}" is not another lesson of ${u.id}`);
    }
  console.log(`glossary: ${GLOSSARY.length} words`);
}

const ids = new Set<string>();
for (const u of UNITS)
  for (const l of u.lessons)
    for (const s of l.stages)
      if (s.kind === "theory") {
        if (ids.has(s.codex.id)) fail(`duplicate codex id ${s.codex.id}`);
        ids.add(s.codex.id);
      }

// ---- Exam bank: every question answerable, papers satisfy quotas ----
const pool = buildPool();
for (const q of pool) {
  if (q.kind === "num") {
    if (!Number.isFinite(q.answer)) fail(`exam ${q.id}: non-finite answer`);
    if (!isCorrect(q, q.answer)) fail(`exam ${q.id}: own answer not accepted`);
  } else if (!q.options || q.answer < 0 || q.answer >= q.options.length) fail(`exam ${q.id}: bad option index`);
}
for (let t = 0; t < 50; t++) {
  let seed = t * 9973 + 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const paper = makePaper(25, rnd);
  if (paper.questions.length !== 25) fail(`paper ${t}: ${paper.questions.length} questions`);
  if (paper.questions.filter((q) => q.family === "numerical").length < 7) fail(`paper ${t}: < 7 numericals`);
  if (paper.questions.filter((q) => q.family === "statutory").length < 8) fail(`paper ${t}: < 8 statutory`);
  if (new Set(paper.questions.map((q) => q.id)).size !== 25) fail(`paper ${t}: duplicates`);
  for (const q of paper.questions) if (q.kind !== "num" && !isCorrect(q, q.answer)) fail(`paper ${t}: shuffled answer broken for ${q.id}`);
}
// ---- Calculators: defaults produce finite outputs ----
for (const tool of TOOLS) {
  const v = Object.fromEntries(tool.fields.map((f) => [f.key, f.default]));
  for (const o of tool.run(v)) if (typeof o.value === "number" && !Number.isFinite(o.value)) fail(`tool ${tool.id}: ${o.label} not finite`);
}
// ---- Statute register ----
for (const st of STATUTES) {
  if (!st.citation) fail(`statute ${st.id}: missing citation`);
  if (st.q && (st.q.answer < 0 || st.q.answer >= st.q.options.length)) fail(`statute ${st.id}: bad answer`);
}
console.log(`exam bank: ${pool.length} questions · tools: ${TOOLS.length} · statutes: ${STATUTES.length}`);
// ---- Management book (17D): a stop is shown only with a sourced flow + research file; registry and extractor list agree ----
{
  const listed: string[] = JSON.parse(readFileSync("scripts/law/mgmt-sourced.json", "utf8")).stops;
  const book = JSON.parse(readFileSync("src/content/law/mgmt.json", "utf8")) as { stops: { id: string; sourced: boolean }[] };
  const reg = Object.keys(MGMT_FLOWS);
  if ([...listed].sort().join() !== [...reg].sort().join()) fail("mgmt: scripts/law/mgmt-sourced.json and MGMT_FLOWS differ");
  for (const st of book.stops) if (st.sourced !== reg.includes(st.id)) fail(`mgmt ${st.id}: sourced flag (${st.sourced}) disagrees with MGMT_FLOWS (run npm run extract:law)`);
  for (const [id, m] of Object.entries(MGMT_FLOWS)) {
    if (!book.stops.some((x) => x.id === id)) fail(`mgmt ${id}: not a stop of the Management book`);
    if (!existsSync(`research/${id}.md`)) fail(`mgmt ${id}: research/${id}.md missing`);
    if (m.summary.length < 1 || m.summary.length > 3) fail(`mgmt ${id}: summary needs 1-3 bullets`);
    if (m.flow.some((f) => f.kind === "nudge" || f.kind === "reveal" || ("visual" in f && f.visual))) fail(`mgmt ${id}: no sim screens in a Management flow`);
    if (m.flow.some((f) => "law" in f && f.law)) fail(`mgmt ${id}: a Management flow carries no law cite`);
    checkFlow(`mgmt ${id}`, m.flow, () => null);
  }
  console.log(`management stops sourced: ${reg.length} of ${book.stops.length}`);
}
console.log(`concept flows: ${flows}`);

// ---- Answer-slot balance (after render-time shuffling) and correct-option length bias ----
{
  const items = allMcItems();
  const byUnit = new Map<string, { slots: number[]; total: number; longest: number; lenTotal: number }>();
  for (const it of items) {
    const perm = arrange(it.key, it.n, it.answer);
    const slot = perm.indexOf(it.answer);
    const u = byUnit.get(it.unitId) ?? { slots: [0, 0, 0, 0, 0, 0], total: 0, longest: 0, lenTotal: 0 };
    u.slots[slot]++;
    u.total++;
    if (it.kind === "check" || it.kind === "situation") {
      u.lenTotal++;
      const len = (t: string) => t.trim().length;
      const a = len(it.options[it.answer]);
      if (it.options.every((o, k) => k === it.answer || len(o) < a)) u.longest++;
    }
    byUnit.set(it.unitId, u);
  }
  const rows: string[] = [];
  for (const [unit, u] of byUnit) {
    const max = Math.max(...u.slots);
    const share = max / u.total;
    checks++;
    if (u.total >= 5 && share > 0.4) fail(`${unit}: ${Math.round(share * 100)} % of correct answers sit in one slot (> 40 %)`);
    if (u.lenTotal >= 3 && u.longest / u.lenTotal > 0.4) fail(`${unit}: correct option is the longest in ${u.longest}/${u.lenTotal} situation+check screens (> 40 %)`);
    rows.push(`${unit.padEnd(4)} n=${String(u.total).padStart(3)}  A/B/C/D=${u.slots.slice(0, 4).join("/")}  max ${Math.round(share * 100)}%${u.lenTotal ? `  longest-correct ${u.longest}/${u.lenTotal}` : ""}`);
  }
  console.log(`answer-slot balance (${items.length} multiple-choice items):\n  ` + rows.join("\n  "));
}
// Role variety (Phase 19.4): once a unit has 2 or more situation screens, they cannot all be the same job,
// and no single role may carry more than 50 % of them.
{
  for (const u of UNITS) {
    const roles: string[] = [];
    for (const l of u.lessons) for (const st of l.stages) if (st.kind === "theory" && st.flow) for (const f of st.flow) if (f.kind === "situation") roles.push(f.role.trim().toLowerCase());
    if (roles.length < 2) continue;
    checks++;
    const counts = new Map<string, number>();
    for (const r of roles) counts.set(r, (counts.get(r) ?? 0) + 1);
    const [top, n] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    if (counts.size < 2) fail(`${u.id}: all ${roles.length} situation screens use the role "${top}"`);
    else if (n / roles.length > 0.5) fail(`${u.id}: role "${top}" is ${n}/${roles.length} situation screens (> 50 %)`);
  }
}
// Question counts (DESIGN.md §5.10): the one helper must be deterministic and give every unit a non-zero count.
{
  const a = UNITS.map((u) => unitCounts(u));
  const b = [...UNITS].reverse().map((u) => unitCounts(u)).reverse();
  UNITS.forEach((u, i) => {
    checks++;
    if (a[i].lessons !== b[i].lessons || a[i].questions !== b[i].questions) fail(`${u.id}: unitCounts is not deterministic`);
    if (a[i].questions !== [...u.lessons, u.boss].reduce((n, l) => n + lessonQuestions(l), 0)) fail(`${u.id}: unitCounts disagrees with lessonQuestions`);
    if (a[i].questions === 0) fail(`${u.id}: unit has 0 answerable screens`);
  });
  console.log(`question counts: ` + UNITS.map((u, i) => `${u.id} ${a[i].lessons}L/${a[i].questions}Q`).join(" · "));
}
// ---- Law books (Phase 17): generated data, structure errors, trust warnings ----
{
  const law = runLawChecks(fail);
  checks += law.checks;
  console.log(law.summary);
}
// ---- DGMS exam pool (Phase 18.2): tags, stable ids, valid answers; syllabus.gen.json in step with coverage/map.json ----
{
  checks++;
  if (readFileSync(SYLLABUS_GEN, "utf8") !== buildSyllabus()) fail("src/content/syllabus.gen.json is stale: run `npx tsx --tsconfig scripts/tsconfig.json scripts/exam-pool.ts --write`");
  const books = ["osh", "cmr", "rules", "mgmt"].map((b) => JSON.parse(readFileSync(`src/content/law/${b}.json`, "utf8")));
  const pool = buildExamPool(books);
  const lineIds = new Set(SYLLABUS_LINES.map((l) => l.id));
  const ids = new Set<string>();
  for (const q of pool) {
    checks++;
    if (!q.id || ids.has(q.id)) fail(`exam pool: missing or repeated id "${q.id}"`);
    ids.add(q.id);
    if (!Array.isArray(q.paper) || q.paper.some((p) => !["a", "b", "c"].includes(p))) fail(`exam pool ${q.id}: bad paper tag`);
    if (q.usable && !q.paper.length) fail(`exam pool ${q.id}: usable item without a paper`);
    if (!q.usable && !q.drop) fail(`exam pool ${q.id}: unusable item without a reason`);
    if (q.nitrOnly === q.paper.length > 0 && !q.offSyllabus) fail(`exam pool ${q.id}: NITR-only tag disagrees with its papers`);
    for (const id of q.lines) if (!lineIds.has(id)) fail(`exam pool ${q.id}: unknown syllabus line ${id}`);
    if (q.kind === "num") {
      if (!Number.isFinite(q.answer)) fail(`exam pool ${q.id}: numeric answer not finite`);
    } else if (!q.options || !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(`exam pool ${q.id}: answer index ${q.answer} outside its options`);
  }
  // Existing exam ids are kept unchanged.
  for (const q of buildPool()) {
    checks++;
    if (!ids.has(q.id)) fail(`exam pool lost existing id ${q.id}`);
  }
  // Tag tables point at real things.
  const stageKeys = new Set<string>();
  for (const u of UNITS) for (const l of [...u.lessons, u.boss]) {
    stageKeys.add(l.id);
    l.stages.forEach((_, i) => stageKeys.add(`${l.id}#${i}`));
  }
  const stopIds = new Set(books.flatMap((b: { stops: { id: string }[] }) => b.stops.map((s) => s.id)));
  const tagLines = [...Object.values(LESSON_LINES), ...Object.values(MGMT_LINES), ...Object.values(LAW_STOP_LINES).filter((v): v is string[] => !!v)].flat();
  for (const id of tagLines) if (!lineIds.has(id)) fail(`examTags: unknown syllabus line ${id}`);
  for (const k of Object.keys(LESSON_LINES)) if (!stageKeys.has(k)) fail(`examTags LESSON_LINES: no lesson/stage ${k}`);
  for (const k of Object.keys(MGMT_LINES)) if (!MGMT_FLOWS[k]) fail(`examTags MGMT_LINES: ${k} has no Management flow`);
  for (const k of Object.keys(MGMT_FLOWS)) if (!MGMT_LINES[k]) fail(`examTags MGMT_LINES: Management flow ${k} has no lines`);
  for (const k of Object.keys(LAW_STOP_LINES)) if (!stopIds.has(k)) fail(`examTags LAW_STOP_LINES: no law stop ${k}`);
  for (const k of CONTEXT_OK) if (!ids.has(k)) fail(`examTags CONTEXT_OK: no pool item ${k}`);
  checks += 5;
  // DGMS papers (Phase 18.3): each paper draws the default number of questions, no repeats, valid answers, own paper.
  for (const p of ["a", "b", "c"] as const) {
    checks++;
    const qs = drawPaper(pool, p, ASSUMPTION_DEFAULTS.questions);
    if (qs.length !== ASSUMPTION_DEFAULTS.questions) fail(`DGMS paper (${p}): drew ${qs.length} of ${ASSUMPTION_DEFAULTS.questions} questions`);
    if (new Set(qs.map((q) => q.id)).size !== qs.length) fail(`DGMS paper (${p}): repeated item`);
    for (const q of qs) {
      if (q.answer < 0 || q.answer >= q.options.length) fail(`DGMS paper (${p}) ${q.id}: answer outside options after shuffle`);
      if (!q.topic.startsWith(`${p}:`)) fail(`DGMS paper (${p}) ${q.id}: topic ${q.topic} from another paper`);
    }
  }
  // Weak-spot practice and analytics (Phase 18.4): a synthetic attempt with every item wrong gives a set of at most 20
  // distinct items, each with a valid answer; every syllabus line of the paper is listed once in the heat list.
  for (const p of ["a", "b", "c"] as const) {
    checks++;
    const qs = drawPaper(pool, p, 30);
    const sit = [{ papers: [p], items: qs.map((q) => [q.id, -1, 0, 5] as [string, number, 0 | 1, number]) }];
    const w = drawWeakSet(pool, sit, [p], 20);
    if (!w || !w.questions.length || w.questions.length > 20) fail(`weak set (${p}): ${w ? w.questions.length : "none"} questions`);
    else {
      if (new Set(w.questions.map((q) => q.id)).size !== w.questions.length) fail(`weak set (${p}): repeated item`);
      for (const q of w.questions) if (q.answer < 0 || q.answer >= q.options.length) fail(`weak set (${p}) ${q.id}: bad answer index`);
    }
    const st = paperStats(pool, sit, [p])[0];
    const nLines = SYLLABUS_LINES.filter((l) => l.paper === p).length;
    if (st.total !== nLines || st.topics.reduce((a, t) => a + t.lines.length, 0) !== nLines) fail(`paperStats (${p}): lines ${st.total} != syllabus ${nLines}`);
    if (st.tested === 0) fail(`paperStats (${p}): synthetic attempt tested no line`);
  }
  const per = (p: string) => pool.filter((q) => q.usable && q.paper.includes(p as "a")).length;
  console.log(`exam pool: ${pool.length} items, ${pool.filter((q) => q.usable).length} usable · paper a ${per("a")} · b ${per("b")} · c ${per("c")}`);
}
console.log(`${checks} stages checked across ${UNITS.length} units — ${errors} error(s).`);
process.exit(errors ? 1 : 0);
