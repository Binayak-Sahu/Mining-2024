import type { FlowScreen } from "@/lib/types";
import { MG_DUST_CONTROL } from "./flows/mg-dust-control";

/**
 * Management book (Phase 17D): one hand-written, sourced ConceptFlow per stop. A stop appears in the app only when it is
 * listed here and in `scripts/law/mgmt-sourced.json`. The old Code Underground card text is a guide, never shown.
 * Each flow's claims trace to `research/<stop id>.md`.
 */
export interface MgmtFlow {
  flow: FlowScreen[];
  /** ≤ 3 bullets for the closing summary. */
  summary: string[];
  /** Short topic line for the lesson subtitle. */
  topic: string;
}

export const MGMT_FLOWS: Record<string, MgmtFlow> = {
  "mg-dust-control": MG_DUST_CONTROL,
};
