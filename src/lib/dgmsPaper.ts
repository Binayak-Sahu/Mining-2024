/**
 * DGMS paper simulator (Phase 18.3): pure sampling and marking. No store, no React.
 *
 * A paper draws objective items (multiple choice, true/false) from the tagged pool (`buildExamPool`). Each topic heading
 * of the paper gets a quota proportional to its number of syllabus lines (the sources weight lines equally); a topic
 * that runs short passes its unfilled share to the others. An item fills one topic only, never two near repeats in one
 * paper, and items seen in recent attempts come last.
 */
import { DGMS_FORMAT } from "@/content/examFormat";
import { itemTopics, paperTopics, type ExamPoolItem, type Paper } from "./examPool";

/** One question as frozen into an attempt (so a paper resumes and reviews even if content changes later). */
export interface PaperQ {
  id: string;
  kind: "mcq" | "tf";
  origin: ExamPoolItem["origin"];
  prompt: string;
  context?: string;
  options: string[];
  answer: number;
  optionWhy?: string[];
  derivation: string[];
  source: string;
  href?: string;
  /** The topic heading this item fills (`<paper>:<section> · <topic>`). */
  topic: string;
  lines: string[];
  /** Law items: the law SRS slot this item maps to (`law:<stop>@sit|q<k>`) and its stop id. */
  lawStop?: string;
}

export interface TopicQuota {
  topic: string;
  lines: number;
  quota: number;
  available: number;
}

/** Display name of a topic id: drop the paper prefix. */
export const topicName = (t: string) => t.replace(/^[abc]:/, "");

/** Objective, usable pool items of one paper. */
export function paperCandidates(pool: ExamPoolItem[], p: Paper): ExamPoolItem[] {
  return pool.filter((q) => q.usable && q.kind !== "num" && q.paper.includes(p) && q.options && q.options.length >= 2);
}

/** The Legislation topic heading(s) of paper (a). */
export const isLegislation = (topic: string) => topic.startsWith("a:Legislation");

/**
 * Largest-remainder quotas: n questions shared over the topics by line count. `legisShare` (an assumption, paper (a)
 * only; 0 = by lines) fixes the Legislation share of the paper and shares the rest by line count.
 */
export function topicQuotas(pool: ExamPoolItem[], p: Paper, n: number, legisShare = 0): TopicQuota[] {
  const topics = paperTopics(p);
  const cands = paperCandidates(pool, p);
  const fixed = p === "a" && legisShare > 0 && topics.some((t) => isLegislation(t.topic));
  const restLines = topics.filter((t) => !(fixed && isLegislation(t.topic))).reduce((s, t) => s + t.lines.length, 0);
  const legisN = fixed ? n * legisShare : 0;
  const nLegis = topics.filter((t) => isLegislation(t.topic)).length;
  const raw = topics.map((t) => (fixed && isLegislation(t.topic) ? legisN / nLegis : ((n - legisN) * t.lines.length) / restLines));
  const base = raw.map(Math.floor);
  let left = n - base.reduce((s, x) => s + x, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (left <= 0) break;
    base[i]++;
    left--;
  }
  return topics.map((t, i) => ({
    topic: t.topic,
    lines: t.lines.length,
    quota: base[i],
    available: cands.filter((q) => itemTopics(q, p).includes(t.topic)).length,
  }));
}

const toks = (q: { prompt: string; options?: string[]; answer: number }) => new Set(`${q.prompt} ${q.options?.[q.answer] ?? ""}`.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []);

/** Word overlap ≥ 70 % (the 18.2 audit's near-repeat rule). */
function nearRepeat(a: Set<string>, b: Set<string>): boolean {
  if (a.size < 4 || b.size < 4) return false;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter) >= 0.7;
}

function shuffle<T>(a: T[], rnd: () => number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export function hrefOf(q: ExamPoolItem): string | undefined {
  if (q.origin === "law" || q.origin === "mgmt") {
    const book = q.unitId.replace(/^law-/, "");
    return q.lessonId ? `/law/${book}/${q.lessonId}/` : undefined;
  }
  return q.lessonId ? `/lesson/${q.lessonId}` : undefined;
}

/**
 * Draw one paper. `recent` = item ids from recent attempts (they are used only once unseen items run out).
 * Returns the questions in a shuffled order with multiple-choice options shuffled (true/false keeps its order).
 */
export function drawPaper(pool: ExamPoolItem[], p: Paper, n: number, rnd: () => number = Math.random, recent: Set<string> = new Set(), legisShare = 0): PaperQ[] {
  const cands = paperCandidates(pool, p);
  const key = new Map(cands.map((q) => [q.id, rnd() + (recent.has(q.id) ? 1 : 0)]));
  const quotas = topicQuotas(pool, p, n, legisShare);
  const weight = (tq: TopicQuota) => Math.max(tq.quota, tq.lines > 0 ? 0.01 : 0);
  const byTopic = new Map<string, ExamPoolItem[]>();
  for (const q of cands) for (const t of itemTopics(q, p)) byTopic.set(t, [...(byTopic.get(t) ?? []), q]);
  for (const list of byTopic.values()) list.sort((a, b) => key.get(a.id)! - key.get(b.id)!);

  const chosen = new Map<string, { q: ExamPoolItem; topic: string; t: Set<string> }>();
  const fill = new Map<string, number>();
  const tryTake = (topic: string): boolean => {
    for (const q of byTopic.get(topic) ?? []) {
      if (chosen.has(q.id)) continue;
      const t = toks(q);
      let clash = false;
      for (const c of chosen.values()) if (nearRepeat(t, c.t)) clash = true;
      if (clash) continue;
      chosen.set(q.id, { q, topic, t });
      fill.set(topic, (fill.get(topic) ?? 0) + 1);
      return true;
    }
    return false;
  };

  // Pass 1: each topic up to its quota, scarcest topics first so shared items go where they are needed.
  for (const tq of [...quotas].sort((a, b) => a.available - b.available)) {
    for (let k = 0; k < tq.quota; k++) if (!tryTake(tq.topic)) break;
  }
  // Pass 2: pass unfilled shares on, one at a time to the topic furthest below its line share.
  const dry = new Set<string>();
  while (chosen.size < n) {
    const open = quotas.filter((tq) => !dry.has(tq.topic) && tq.lines > 0);
    if (!open.length) break;
    open.sort((a, b) => (fill.get(a.topic) ?? 0) / weight(a) - (fill.get(b.topic) ?? 0) / weight(b));
    if (!tryTake(open[0].topic)) dry.add(open[0].topic);
  }

  return shuffle([...chosen.values()], rnd).map(({ q, topic }) => toPaperQ(q, topic, p, rnd));
}

/** Freeze one pool item as a question: multiple-choice options shuffled (true/false keeps its order). */
export function toPaperQ(q: ExamPoolItem, topic: string, p: Paper, rnd: () => number = Math.random): PaperQ {
  const order = q.kind === "mcq" ? shuffle(q.options!.map((_, i) => i), rnd) : q.options!.map((_, i) => i);
  const lawStop = q.origin === "law" ? q.lessonId : undefined;
  return {
    id: q.id,
    kind: q.kind as "mcq" | "tf",
    origin: q.origin,
    prompt: q.prompt,
    ...(q.context ? { context: q.context } : {}),
    options: order.map((i) => q.options![i]),
    answer: order.indexOf(q.answer),
    ...(q.optionWhy ? { optionWhy: order.map((i) => q.optionWhy![i] ?? "") } : {}),
    derivation: q.derivation.filter(Boolean),
    source: q.source,
    ...(hrefOf(q) ? { href: hrefOf(q) } : {}),
    topic,
    lines: q.lines.filter((l) => l.startsWith(`FC.${p}`)),
    ...(lawStop ? { lawStop } : {}),
  };
}

export interface PaperScore {
  correct: number;
  wrong: number;
  skipped: number;
  marks: number;
  pass: boolean;
}

/** Marks per question = 150 ÷ questions (assumption); a wrong answer loses `negative` × that (assumption, default 0). */
export function scorePaper(questions: PaperQ[], resp: (number | null)[], marksPer: number, negative: number): PaperScore {
  let correct = 0;
  let wrong = 0;
  questions.forEach((q, k) => {
    const r = resp[k];
    if (r === null || r === undefined) return;
    if (r === q.answer) correct++;
    else wrong++;
  });
  const skipped = questions.length - correct - wrong;
  const marks = Math.max(0, Math.round((correct * marksPer - wrong * marksPer * negative) * 100) / 100);
  return { correct, wrong, skipped, marks, pass: marks >= DGMS_FORMAT.passMarks };
}

/** "2:59:07" or "4:05". */
export function clock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

/** Marks shown to at most two decimals ("2", "1.5", "0.67"). */
export const fmtMarks = (m: number) => String(Math.round(m * 100) / 100);
