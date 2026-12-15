/**
 * DGMS First Class Manager's paper format (Phase 18.3). Only what the notifications in `sources/` state; everything
 * else is an owner-editable assumption (see `ASSUMPTION_DEFAULTS`), labelled as such on screen.
 *
 * - G.S.R. 555(E), 11-08-2021 (`sources/AMENDMENTS IN EARLIER BYE-LAWS NOTIFIED UNDER CMR, 2017.txt`), substituting
 *   clauses of G.S.R. 910(E): 2.1 one CBT of three hours per subject; 2.4 maximum 150 marks per subject; 2.6 pass with
 *   not less than 50 % in each subject (at least 75 of 150).
 * - G.S.R. 910(E), 14-09-2018 (`sources/Gazette_Notification_of_Exam_Bye_Laws_Under_CMR_2017.txt`): 9.6 no candidate
 *   leaves the hall within one hour of the start; 11.1 First Class papers (a), (b), (c); a mining degree holder sits (a)
 *   only, a diploma holder or other candidate sits all three.
 */
import type { Paper } from "@/lib/examPool";

export const DGMS_FORMAT = {
  seconds: 3 * 60 * 60,
  maxMarks: 150,
  passMarks: 75,
  lockSeconds: 60 * 60,
} as const;

export const FORMAT_CITES = {
  duration: "G.S.R. 555(E) (2021), cl. 2.1",
  marks: "G.S.R. 555(E) (2021), cl. 2.4",
  pass: "G.S.R. 555(E) (2021), cl. 2.6",
  lock: "G.S.R. 910(E) (2018), cl. 9.6",
  papers: "G.S.R. 910(E) (2018), cl. 11.1",
} as const;

export type ExamRoute = "degree" | "diploma";

export const ROUTE_PAPERS: Record<ExamRoute, Paper[]> = {
  degree: ["a"],
  diploma: ["a", "b", "c"],
};

export const ROUTE_LABEL: Record<ExamRoute, { title: string; sub: string }> = {
  degree: { title: "Degree in mining", sub: "Paper (a) only" },
  diploma: { title: "Diploma in mining or other qualification", sub: "Papers (a), (b) and (c)" },
};

/** Not stated in any DGMS notification in `sources/`: owner-editable, always shown with the assumption label. */
export const ASSUMPTION_LABEL = "Assumption — not stated in the DGMS notifications";

export const QUESTION_CHOICES = [50, 75, 100, 150] as const;
/** Fraction of one question's marks taken off for a wrong answer. */
export const NEGATIVE_CHOICES = [
  { v: 0, label: "Off" },
  { v: 0.25, label: "¼ of the question's marks" },
  { v: 1 / 3, label: "⅓ of the question's marks" },
] as const;

/** Share of paper (a) given to Legislation; 0 = by syllabus lines like every other topic (3 of 99 lines). */
export const LEGIS_CHOICES = [
  { v: 0, label: "By syllabus lines" },
  { v: 0.25, label: "25 %" },
  { v: 1 / 3, label: "33 %" },
  { v: 0.5, label: "50 %" },
] as const;

/** Defaults from the Phase 18.2 pool audit (`docs/EXAM_POOL.md`): 75 questions (2 marks each), no negative marking. */
export const ASSUMPTION_DEFAULTS = { questions: 75, negative: 0, legisShare: 0 };
