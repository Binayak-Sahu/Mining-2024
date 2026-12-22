import type { Lesson, Unit } from "./types";
import type { LessonRecord } from "./store";

/**
 * The lesson that must be finished before `unit.lessons[index]` opens, or null when it is open from the start.
 * From-zero lessons (`fromZero`, Phase 21) and the other lessons are two separate chains, so a beginner lesson placed
 * first in a unit never locks an older lesson.
 */
export function prerequisite(unit: Unit, index: number): Lesson | null {
  const zero = !!unit.lessons[index].fromZero;
  for (let i = index - 1; i >= 0; i--) if (!!unit.lessons[i].fromZero === zero) return unit.lessons[i];
  return null;
}

/** A finished lesson always stays open. */
export function lessonUnlocked(unit: Unit, index: number, done: Record<string, LessonRecord>, freeRoam: boolean): boolean {
  if (freeRoam || done[unit.lessons[index].id]) return true;
  const need = prerequisite(unit, index);
  return !need || !!done[need.id];
}

/** The lessons a boss exam or a level's warmup waits for: from-zero lessons never count, unless there is nothing else. */
export function requiredLessons(lessons: Lesson[]): Lesson[] {
  const main = lessons.filter((l) => !l.fromZero);
  return main.length ? main : lessons;
}

export function bossUnlocked(unit: Unit, done: Record<string, LessonRecord>, freeRoam: boolean): boolean {
  if (freeRoam || done[unit.boss.id]) return true;
  return requiredLessons(unit.lessons).every((l) => !!done[l.id]);
}

export function unitProgress(unit: Unit, done: Record<string, LessonRecord>): number {
  const all = [...unit.lessons, unit.boss];
  return all.filter((l) => !!done[l.id]).length / all.length;
}

/** The next lesson after `lesson` in its unit (boss after last lesson), or null. */
export function nextLesson(unit: Unit, lesson: Lesson): Lesson | null {
  if (lesson.boss) return null;
  const i = unit.lessons.findIndex((l) => l.id === lesson.id);
  if (i < 0) return null;
  return unit.lessons[i + 1] ?? unit.boss;
}

/** Whether a lesson or boss is open through real progress (or free-roam) — Inspector Mode never counts. */
export function genuinelyOpen(units: Unit[], lessonId: string, done: Record<string, LessonRecord>, freeRoam: boolean): boolean {
  for (const u of units) {
    if (u.boss.id === lessonId) return bossUnlocked(u, done, freeRoam);
    const i = u.lessons.findIndex((l) => l.id === lessonId);
    if (i >= 0) return lessonUnlocked(u, i, done, freeRoam);
  }
  return false;
}
