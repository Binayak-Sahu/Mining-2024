/**
 * Builds `src/content/syllabus.gen.json` from `coverage/map.json` (Phase 18.2): the 324 G.S.R. 910(E) First Class syllabus
 * lines and the map's lesson → line links. Used by `scripts/exam-pool.ts --write` and checked by `npm run validate`.
 */
import fs from "node:fs";
import path from "node:path";

interface MapLine {
  id: string;
  paper: "a" | "b" | "c";
  section: string;
  topic: string;
  line: string;
  lessons: string[];
}

export const SYLLABUS_GEN = path.join(process.cwd(), "src/content/syllabus.gen.json");

export function buildSyllabus(): string {
  const m = JSON.parse(fs.readFileSync(path.join(process.cwd(), "coverage/map.json"), "utf8"));
  const lines = (m.dgms as MapLine[]).map((d) => ({ id: d.id, paper: d.paper, section: d.section, topic: d.topic, text: d.line }));
  const lessonLines: Record<string, string[]> = {};
  for (const d of m.dgms as MapLine[]) for (const l of d.lessons) (lessonLines[l] ??= []).push(d.id);
  const out = {
    _generated: `scripts/exam-pool.ts --write from coverage/map.json (${m.generated}); do not hand-edit`,
    source: m.dgms_syllabus_source,
    papers: m.dgms_papers,
    lines,
    lessonLines: Object.fromEntries(Object.keys(lessonLines).sort().map((k) => [k, lessonLines[k]])),
  };
  return JSON.stringify(out, null, 1) + "\n";
}
