/**
 * DGMS exam pool (Phase 18.2): every examinable multiple-choice / true-false / numeric item, tagged with the First Class
 * paper(s) and G.S.R. 910(E) syllabus lines it belongs to. Pure: no store, no React.
 *
 * Sources, with stable ids:
 *  - `buildPool()` items (unit stages + statute register), ids and fields unchanged;
 *  - ConceptFlow check and situation screens of sourced lessons: `${lessonId}#${stage}@${screen}` (the SRS key form);
 *  - law-book situations and checks (OSH Code, CMR 2017, Rules 2026): `law:<stop>@sit` / `@q<k>` (the law SRS keys);
 *  - Management book stops (17D, sourced only): `mgmt:<stop>@<screen>`.
 * The law books are lazy-loaded JSON, so they are passed in.
 *
 * Tags: `lines` = syllabus line ids; `paper` = the papers of those lines. An item with no line is `nitrOnly` (NITR
 * B.Tech syllabus only) or, for a non-mining part of the OSH Code, `offSyllabus`; neither goes into a DGMS paper.
 * `usable` = fit for a DGMS paper: has a paper, is answerable out of context, is not a duplicate of an earlier item.
 */
import { savedNumbers } from "@/lib/flowKeys";
import { UNITS } from "@/content";
import { STATUTES } from "@/content/statutes";
import { MGMT_FLOWS } from "@/content/mgmtFlows";
import { REFS } from "@/content/references";
import SYLLABUS from "@/content/syllabus.gen.json";
import { CONTEXT_OK, LAW_BASE_LINES, LAW_CHAPTER_BASE, LAW_STOP_LINES, LESSON_LINES, MGMT_LINES, OUT_OF_CONTEXT, statuteLines } from "@/content/examTags";
import { buildPool, type ExamQuestion } from "./exam";
import type { LawBook } from "./law";
import type { Lesson } from "./types";

export type Paper = "a" | "b" | "c";
export const PAPERS: Paper[] = ["a", "b", "c"];

export interface SyllabusLine {
  id: string;
  paper: Paper;
  section: string;
  topic: string;
  text: string;
}

export const SYLLABUS_LINES = SYLLABUS.lines as SyllabusLine[];
export const PAPER_NAMES = SYLLABUS.papers as Record<Paper, string>;
const LINE = new Map(SYLLABUS_LINES.map((l) => [l.id, l]));
const MAP_LESSON_LINES = SYLLABUS.lessonLines as Record<string, string[]>;

/** Topic heading of a line: "<section> · <topic>" (a paper can repeat a topic name under two sections). */
export const topicOf = (lineId: string): string => {
  const l = LINE.get(lineId);
  return l ? `${l.paper}:${l.section} · ${l.topic}` : "";
};

/** Topic headings of one paper with their line counts, in syllabus order. */
export function paperTopics(p: Paper): { topic: string; lines: string[] }[] {
  const out = new Map<string, string[]>();
  for (const l of SYLLABUS_LINES) if (l.paper === p) out.set(topicOf(l.id), [...(out.get(topicOf(l.id)) ?? []), l.id]);
  return [...out].map(([topic, lines]) => ({ topic, lines }));
}

/** Topic headings of a paper that an item touches (via its lines). */
export function itemTopics(item: Pick<ExamPoolItem, "lines">, p: Paper): string[] {
  return [...new Set(item.lines.filter((id) => LINE.get(id)?.paper === p).map(topicOf))];
}

export type PoolOrigin = "stage" | "statute" | "flow" | "law" | "mgmt";

export interface ExamPoolItem extends ExamQuestion {
  origin: PoolOrigin;
  paper: Paper[];
  lines: string[];
  nitrOnly: boolean;
  offSyllabus: boolean;
  usable: boolean;
  /** Why the item is not usable in a DGMS paper. */
  drop?: "no-line" | "off-syllabus" | "out-of-context" | "duplicate";
  /** For duplicates: the id of the earlier item it repeats. */
  dupOf?: string;
  /** Audit note on how the lines were found (e.g. a boss item matched to a lesson). */
  via?: string;
}

function linesForStage(lessonId: string, stage: number): string[] {
  const own = LESSON_LINES[`${lessonId}#${stage}`];
  if (own) return own;
  return [...new Set([...(MAP_LESSON_LINES[lessonId] ?? []), ...(LESSON_LINES[lessonId] ?? [])])];
}

const STOP = new Set(["which", "their", "there", "where", "about", "would", "should", "these", "those", "under", "after", "before", "while", "being", "other", "every", "first", "through"]);
const words = (s: string) => new Set((s.toLowerCase().match(/[a-z]{5,}/g) ?? []).filter((w) => !STOP.has(w)));

/** All words a lesson's stages show (titles, prompts, options, explanations); functions are skipped by JSON. */
function lessonText(l: Lesson): string {
  return `${l.title} ${l.subtitle} ${JSON.stringify(l.stages)}`;
}

/** A boss item tests a whole unit: give it the lines of the unit lesson whose text it shares most words with. */
function bossMatch(unitLessons: Lesson[], text: string): Lesson | undefined {
  const w = words(text);
  let best: Lesson | undefined;
  let score = 1;
  for (const l of unitLessons) {
    const lw = words(lessonText(l));
    let s = 0;
    for (const x of w) if (lw.has(x)) s++;
    if (s > score) {
      score = s;
      best = l;
    }
  }
  return best;
}

function refCite(src: string[]): string {
  return src
    .map((id) => REFS[id])
    .filter(Boolean)
    .map((r) => r.title + (r.where ? `, ${r.where}` : ""))
    .slice(0, 2)
    .join("; ");
}

const papersOf = (lines: string[]): Paper[] => PAPERS.filter((p) => lines.some((id) => LINE.get(id)?.paper === p));

type Draft = Omit<ExamPoolItem, "paper" | "nitrOnly" | "offSyllabus" | "usable"> & { off?: boolean };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Every pool item, tagged. `books` = the loaded law books (any of osh, cmr, rules; mgmt comes from MGMT_FLOWS). */
export function buildExamPool(books: LawBook[]): ExamPoolItem[] {
  const drafts: Draft[] = [];

  // 1. Existing pool, ids unchanged.
  const lessonById = new Map<string, Lesson>();
  for (const u of UNITS) for (const l of [...u.lessons, u.boss]) lessonById.set(l.id, l);
  for (const q of buildPool()) {
    if (q.id.startsWith("statute:")) {
      const st = STATUTES.find((s) => `statute:${s.id}` === q.id)!;
      drafts.push({ ...q, origin: "statute", lines: statuteLines(st.citation, st.topic) });
      continue;
    }
    const lesson = lessonById.get(q.lessonId!)!;
    const stage = Number(q.id.split("#")[1].split(".")[0]);
    if (lesson.boss) {
      const unit = UNITS.find((u) => u.id === lesson.unitId)!;
      const m = bossMatch(unit.lessons, `${q.context ?? ""} ${q.prompt}`);
      drafts.push({ ...q, origin: "stage", lines: m ? linesForStage(m.id, 0) : [], via: m ? `boss → ${m.id}` : "boss: no lesson match" });
    } else {
      drafts.push({ ...q, origin: "stage", lines: linesForStage(lesson.id, stage) });
    }
  }

  // 2. ConceptFlow check and situation screens (every flow in a unit lesson is a sourced flow; unit 0 is orientation).
  for (const u of UNITS) {
    if (u.n === 0) continue;
    for (const l of u.lessons) {
      l.stages.forEach((s, i) => {
        if (s.kind !== "theory" || !s.flow) return;
        const nums = savedNumbers(s.flow);
        s.flow.forEach((f, k) => {
          if (f.kind !== "check" && f.kind !== "situation") return;
          const sit = f.kind === "situation";
          drafts.push({
            id: `${l.id}#${i}@${nums[k]}`,
            unitId: u.id,
            unitN: u.n,
            kind: "mcq",
            family: "concept",
            weight: sit ? 2.5 : 2,
            prompt: sit ? `${f.scene}${f.claim ? ` ${f.claimBy ?? "Someone"} says: “${f.claim}”` : ""}` : f.q,
            context: sit ? `You are the ${f.role}.` : undefined,
            options: f.options,
            answer: f.answer,
            derivation: [f.why[f.answer] ?? ""].filter(Boolean),
            optionWhy: f.why.map((w, j) => (j === f.answer ? "" : w)),
            source: `${l.title}${refCite(f.src) ? ` · ${refCite(f.src)}` : ""}`,
            lessonId: l.id,
            origin: "flow",
            lines: linesForStage(l.id, i),
          });
        });
      });
    }
  }

  // 3. Law books (sourced stops only; Management is handled below).
  for (const book of books) {
    if (book.id === "mgmt" || !book.sourced) continue;
    for (const st of book.stops) {
      if (!st.sourced) continue;
      const extra = LAW_STOP_LINES[st.id];
      const base = LAW_CHAPTER_BASE[`${book.id}:${st.ch}`] ?? LAW_BASE_LINES[book.id];
      const lines = extra === null ? [] : [...new Set([...base, ...(extra ?? [])])];
      const items = [{ key: `law:${st.id}@sit`, it: st.sit, sit: true }, ...st.qs.map((q, k) => ({ key: `law:${st.id}@q${k}`, it: q, sit: false }))];
      for (const { key, it, sit } of items) {
        drafts.push({
          id: key,
          unitId: `law-${book.id}`,
          unitN: 10,
          kind: "mcq",
          family: "statutory",
          weight: sit ? 2.5 : 2,
          prompt: it.q,
          context: it.role,
          options: it.o,
          answer: it.a,
          derivation: [it.w],
          source: `${book.short} · ${st.t}`,
          lessonId: st.id,
          origin: "law",
          lines,
          off: extra === null,
        });
      }
    }
  }

  // 4. Management book: hand-written sourced flows (17D). Stops without a flow stay hidden and out of the pool.
  for (const [stopId, m] of Object.entries(MGMT_FLOWS)) {
    m.flow.forEach((f, k) => {
      if (f.kind !== "check" && f.kind !== "situation") return;
      const sit = f.kind === "situation";
      drafts.push({
        id: `mgmt:${stopId}@${k}`,
        unitId: "law-mgmt",
        unitN: 10,
        kind: "mcq",
        family: "concept",
        weight: sit ? 2.5 : 2,
        prompt: sit ? `${f.scene}${f.claim ? ` ${f.claimBy ?? "Someone"} says: “${f.claim}”` : ""}` : f.q,
        context: sit ? `You are the ${f.role}.` : undefined,
        options: f.options,
        answer: f.answer,
        derivation: [f.why[f.answer] ?? ""].filter(Boolean),
        optionWhy: f.why.map((w, j) => (j === f.answer ? "" : w)),
        source: `Management · ${m.topic}${refCite(f.src) ? ` · ${refCite(f.src)}` : ""}`,
        lessonId: stopId,
        origin: "mgmt",
        lines: MGMT_LINES[stopId] ?? [],
      });
    });
  }

  // 5. Tags, quality filter, duplicates (the first item in pool order keeps the text).
  const seen = new Map<string, string>();
  return drafts.map(({ off, ...d }) => {
    const paper = papersOf(d.lines);
    const correct = d.kind === "num" ? "" : (d.options?.[d.answer] ?? "");
    const text = `${d.context ?? ""} ${d.prompt} ${correct}`;
    let drop: ExamPoolItem["drop"];
    let dupOf: string | undefined;
    if (off) drop = "off-syllabus";
    else if (!paper.length) drop = "no-line";
    else if (OUT_OF_CONTEXT.test(text) && !CONTEXT_OK.includes(d.id)) drop = "out-of-context";
    const key = norm(`${d.prompt} ${correct}`);
    const prev = seen.get(key);
    if (prev) {
      dupOf = prev;
      drop ??= "duplicate";
    } else seen.set(key, d.id);
    return { ...d, paper, nitrOnly: !off && !paper.length, offSyllabus: !!off, usable: !drop, ...(drop ? { drop } : {}), ...(dupOf ? { dupOf } : {}) };
  });
}
