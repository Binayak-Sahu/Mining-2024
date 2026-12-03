import type { FlowScreen } from "@/lib/types";
import { MG_ACCIDENT_CAUSES } from "./flows/mg-accident-causes";
import { MG_OCCUPATIONAL_HEALTH } from "./flows/mg-occupational-health";
import { MG_RESCUE_APPARATUS } from "./flows/mg-rescue-apparatus";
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
  "mg-accident-causes": MG_ACCIDENT_CAUSES,
  "mg-dust-control": MG_DUST_CONTROL,
  "mg-occupational-health": MG_OCCUPATIONAL_HEALTH,
  "mg-rescue-apparatus": MG_RESCUE_APPARATUS,
};
