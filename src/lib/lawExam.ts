/**
 * Legislation paper (Phase 17B3): a mock paper drawn only from the law books' situations and checks. It is a separate
 * mode; the existing exam simulator (`exam.ts`) and its papers are not changed.
 *
 * Questions per book are proportional to the book's sourced items (largest remainder), at most one per stop.
 * Wording is verbatim; options keep the books' balanced display order (`lawArrange`). Timing follows the existing
 * simulator (72 s a question). Pure: no store, no React.
 */
import { lawArrange, lawItems, type LawBook, type LawBookId, type LawSlot } from "./law";
import { secsLabel } from "./lawFlow";

export interface LawExamQ {
  /** The law SRS key: `law:<stopId>@sit` / `@q<k>`. */
  key: string;
  book: LawBookId;
  stopId: string;
  stopTitle: string;
  /** The stop's sections in the book's cite word ("reg 111", "ss. 25, 26"). */
  cite: string;
  slot: LawSlot;
  role: string;
  prompt: string;
  options: string[];
  answer: number;
  /** The book's explanation of the correct answer. */
  why: string;
}

export interface LawPaper {
  questions: LawExamQ[];
  seconds: number;
}

/** G.S.R. 555(E) (2021), cl. 2.6: at least 50 % of the maximum marks in each subject. */
export const LAW_PASS = 0.5;

function quotas(sizes: number[], n: number): number[] {
  const total = sizes.reduce((a, b) => a + b, 0);
  if (!total) return sizes.map(() => 0);
  const raw = sizes.map((s) => (n * s) / total);
  const q = raw.map(Math.floor);
  const order = raw.map((r, k) => [r - Math.floor(r), k] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; q.reduce((a, b) => a + b, 0) < n && k < order.length; k++) q[order[k][1]]++;
  return q;
}

function shuffle<T>(a: T[], rnd: () => number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export function makeLawPaper(books: LawBook[], n = 25, rnd: () => number = Math.random): LawPaper {
  const live = books.filter((b) => b.sourced);
  const per = live.map((b) => lawItems(b));
  const q = quotas(
    per.map((p) => p.length),
    n,
  );
  const chosen: LawExamQ[] = [];
  live.forEach((book, bi) => {
    const byStop = new Map<string, typeof per[number]>();
    for (const it of per[bi]) byStop.set(it.stopId, [...(byStop.get(it.stopId) ?? []), it]);
    const stops = shuffle([...byStop.keys()], rnd).slice(0, q[bi]);
    for (const sid of stops) {
      const list = byStop.get(sid)!;
      const it = list[Math.floor(rnd() * list.length)];
      const stop = book.stops.find((s) => s.id === sid)!;
      const perm = lawArrange(book, it.key, it.item);
      chosen.push({
        key: it.key,
        book: book.id,
        stopId: sid,
        stopTitle: stop.t,
        cite: secsLabel(book, stop.secs),
        slot: it.slot,
        role: it.item.role,
        prompt: it.item.q,
        options: perm.map((k) => it.item.o[k]),
        answer: perm.indexOf(it.item.a),
        why: it.item.w,
      });
    }
  });
  const questions = shuffle(chosen, rnd);
  return { questions, seconds: questions.length * 72 };
}
