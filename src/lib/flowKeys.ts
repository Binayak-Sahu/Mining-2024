import type { FlowScreen } from "@/lib/types";

/**
 * Saved screen numbers. Review items and option order are keyed `${lessonId}#${stage}@${number}`, where the number
 * used to be the screen's position. A screen added to a published flow carries `savedAs`, an unused number, so every
 * other screen keeps the number it was first saved under. A flow without `savedAs` uses plain positions.
 */
export function savedNumbers(flow: FlowScreen[]): number[] {
  let n = 0;
  return flow.map((f) => f.savedAs ?? n++);
}

/** Position of the screen saved under `num`, or -1. */
export function screenAt(flow: FlowScreen[], num: number): number {
  return savedNumbers(flow).indexOf(num);
}
