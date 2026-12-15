/**
 * Syllabus analytics and weak-spot practice (Phase 18.4). Pure: no store, no React.
 *
 * Everything is worked out from the answers in `strata-exam-v1` (paper attempts and weak-spot practice sets) and the
 * tags of the pool items (`buildExamPool`): accuracy per paper → topic heading → syllabus line. A skipped question
 * counts as asked and not correct. Lines are unweighted in the sources, so every line counts the same here.
 */
import { itemTopics, paperTopics, SYLLABUS_LINES, topicOf, type ExamPoolItem, type Paper } from "./examPool";
import { hrefOf, paperCandidates, toPaperQ, type PaperQ } from "./dgmsPaper";
import type { AttemptItem, PaperAttempt, PracticeRun } from "./examStore";
import { DGMS_FORMAT } from "@/content/examFormat";

export interface Tally {
  /** Times asked (skipped included). */
  n: number;
  correct: number;
  skipped: number;
  secs: number;
}

const blank = (): Tally => ({ n: 0, correct: 0, skipped: 0, secs: 0 });

function add(t: Tally, it: AttemptItem) {
  t.n++;
  if (it[2]) t.correct++;
  if (it[1] < 0) t.skipped++;
  t.secs += it[3] || 0;
}

/** Share right, with one right and one wrong added as a prior so a single answer does not read as 0 % or 100 %. */
export const strength = (t: Tally) => (t.correct + 1) / (t.n + 2);

export interface Sitting {
  papers: Paper[];
  items: AttemptItem[];
}

/** Every answered set that counts for line statistics: each paper attempt for its paper, each practice set for its papers. */
export function sittings(history: PaperAttempt[], practice: PracticeRun[]): Sitting[] {
  return [...history.map((h) => ({ papers: [h.paper], items: h.items })), ...practice.map((r) => ({ papers: r.papers, items: r.items }))];
}

export interface LineRow extends Tally {
  id: string;
  text: string;
  /** Up to two places to study this line (most items first). */
  study: { href: string; label: string }[];
}

export interface TopicRow extends Tally {
  topic: string;
  lines: LineRow[];
  tested: number;
}

export interface PaperStats extends Tally {
  paper: Paper;
  topics: TopicRow[];
  tested: number;
  total: number;
}

/** Where a line can be studied: lessons / stops of the usable items tagged to it, the most frequent first. */
function studyLinks(pool: ExamPoolItem[]): Map<string, { href: string; label: string }[]> {
  const count = new Map<string, Map<string, { n: number; label: string }>>();
  for (const q of pool) {
    if (!q.usable) continue;
    const href = hrefOf(q);
    if (!href) continue;
    const label = q.source.split(" · ")[0] === "Management" || q.origin === "law" ? q.source.split(" · ").slice(0, 2).join(" · ") : q.source.split(" · ")[0];
    for (const id of q.lines) {
      const m = count.get(id) ?? new Map();
      const e = m.get(href) ?? { n: 0, label };
      e.n++;
      m.set(href, e);
      count.set(id, m);
    }
  }
  const out = new Map<string, { href: string; label: string }[]>();
  for (const [id, m] of count) out.set(id, [...m].sort((a, b) => b[1].n - a[1].n).slice(0, 2).map(([href, e]) => ({ href, label: e.label })));
  return out;
}

/** Accuracy per paper → topic heading → syllabus line, for the papers asked for. */
export function paperStats(pool: ExamPoolItem[], sits: Sitting[], papers: Paper[]): PaperStats[] {
  const byId = new Map(pool.map((q) => [q.id, q]));
  const study = studyLinks(pool);
  return papers.map((p) => {
    const lineT = new Map<string, Tally>();
    const topicT = new Map<string, Tally>();
    const paperT = blank();
    for (const s of sits) {
      if (!s.papers.includes(p)) continue;
      for (const it of s.items) {
        const q = byId.get(it[0]);
        if (!q) continue;
        const ids = q.lines.filter((l) => l.startsWith(`FC.${p}`));
        if (!ids.length) continue;
        add(paperT, it);
        for (const id of ids) add(lineT.get(id) ?? lineT.set(id, blank()).get(id)!, it);
        for (const t of itemTopics(q, p)) add(topicT.get(t) ?? topicT.set(t, blank()).get(t)!, it);
      }
    }
    const topics: TopicRow[] = paperTopics(p).map(({ topic, lines }) => {
      const rows: LineRow[] = lines.map((id) => ({ ...(lineT.get(id) ?? blank()), id, text: SYLLABUS_LINES.find((l) => l.id === id)?.text ?? id, study: study.get(id) ?? [] }));
      rows.sort(weakestFirst);
      return { ...(topicT.get(topic) ?? blank()), topic, lines: rows, tested: rows.filter((r) => r.n > 0).length };
    });
    topics.sort(weakestFirst);
    return { ...paperT, paper: p, topics, tested: topics.reduce((s, t) => s + t.tested, 0), total: topics.reduce((s, t) => s + t.lines.length, 0) };
  });
}

/** Tested rows weakest first; rows never asked ("not yet tested") last. */
function weakestFirst(a: Tally, b: Tally): number {
  if (!a.n !== !b.n) return a.n ? -1 : 1;
  if (!a.n) return 0;
  return strength(a) - strength(b) || b.n - a.n;
}

export interface Trend {
  paper: Paper;
  attempts: PaperAttempt[];
  /** Mean marks of the last three attempts (or fewer). */
  recentMean: number | null;
}

export function trends(history: PaperAttempt[], papers: Paper[]): Trend[] {
  return papers.map((p) => {
    const attempts = history.filter((h) => h.paper === p).slice(-8);
    const last3 = attempts.slice(-3);
    return { paper: p, attempts, recentMean: last3.length ? last3.reduce((s, a) => s + a.marks, 0) / last3.length : null };
  });
}

/** Seconds per question of one attempt (all questions, answered or not, over the time used). */
export const secsPerQuestion = (a: Pick<PaperAttempt, "used" | "n">) => (a.n ? a.used / a.n : 0);

export type Readiness = "none" | "below" | "near" | "above";

/**
 * Plain reading of the last three attempts of a paper against the pass line, and how much of the syllabus has been
 * tested. It describes this app's questions only.
 */
export function readiness(tr: Trend, st: PaperStats): { level: Readiness; text: string } {
  if (!tr.attempts.length || tr.recentMean === null) return { level: "none", text: "No attempt yet, so nothing to read." };
  const mean = Math.round(tr.recentMean);
  const cover = Math.round((100 * st.tested) / Math.max(1, st.total));
  const pass = DGMS_FORMAT.passMarks;
  const head = `Your last ${Math.min(3, tr.attempts.length)} attempt${tr.attempts.length === 1 ? "" : "s"} average ${mean} of ${DGMS_FORMAT.maxMarks} against the pass line of ${pass}; ${st.tested} of ${st.total} syllabus lines (${cover} %) have been tested.`;
  if (mean < pass) return { level: "below", text: `${head} You are below the pass line on this app's questions.` };
  if (cover < 50) return { level: "near", text: `${head} You pass on this app's questions, but less than half the syllabus lines have been tested, so the mark may not hold.` };
  if (mean < pass + 10) return { level: "near", text: `${head} You are just above the line; a harder paper could take you under.` };
  return { level: "above", text: `${head} You are comfortably above the line on this app's questions.` };
}

/** Last result per item id over all sittings (oldest first): 1 right, 0 wrong or skipped. */
function lastResults(sits: Sitting[]): Map<string, 0 | 1> {
  const m = new Map<string, 0 | 1>();
  for (const s of sits) for (const it of s.items) m.set(it[0], it[2]);
  return m;
}

export interface WeakSet {
  questions: PaperQ[];
  /** Weakest lines the set was drawn from, with a reason line. */
  lines: { id: string; text: string; paper: Paper; correct: number; n: number }[];
}

/**
 * A short focused set drawn from the weakest tested lines of the route's papers: items of those lines in turn
 * (round robin, weakest line first); items last missed or never asked come before items last answered right.
 * Returns null when nothing has been tested yet.
 */
export function drawWeakSet(pool: ExamPoolItem[], sits: Sitting[], papers: Paper[], n = 20, rnd: () => number = Math.random): WeakSet | null {
  const stats = paperStats(pool, sits, papers);
  const weak = stats.flatMap((ps) => ps.topics.flatMap((t) => t.lines.filter((l) => l.n > 0).map((l) => ({ ...l, paper: ps.paper, topic: t.topic })))).sort((a, b) => strength(a) - strength(b) || b.n - a.n);
  if (!weak.length) return null;
  const last = lastResults(sits);
  const rank = (q: ExamPoolItem) => (last.get(q.id) === undefined ? 1 : last.get(q.id) === 0 ? 0 : 2) + rnd() * 0.9;
  const lists = weak.slice(0, 12).map((l) => ({
    l,
    items: paperCandidates(pool, l.paper)
      .filter((q) => q.lines.includes(l.id))
      .sort((a, b) => rank(a) - rank(b)),
  }));
  const chosen: { q: ExamPoolItem; paper: Paper; topic: string }[] = [];
  const have = new Set<string>();
  const used = new Set<string>();
  for (let round = 0; chosen.length < n && round < 30; round++) {
    let any = false;
    for (const { l, items } of lists) {
      if (chosen.length >= n) break;
      const q = items.find((x) => !have.has(x.id));
      if (!q) continue;
      any = true;
      have.add(q.id);
      used.add(l.id);
      chosen.push({ q, paper: l.paper, topic: topicOf(l.id) });
    }
    if (!any) break;
  }
  for (let i = chosen.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
  }
  return {
    questions: chosen.map(({ q, paper, topic }) => toPaperQ(q, topic, paper, rnd)),
    lines: weak.filter((l) => used.has(l.id)).map((l) => ({ id: l.id, text: l.text, paper: l.paper, correct: l.correct, n: l.n })),
  };
}
