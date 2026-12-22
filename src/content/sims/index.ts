import type { SimDef } from "@/lib/types";
import { U0_SIMS } from "./u0";
import { U0_ZERO_SIMS } from "./u0-zero";
import { U1_SIMS } from "./u1";
import { U2_SIMS } from "./u2";
import { U3_SIMS } from "./u3";
import { U4_SIMS } from "./u4";
import { U5_SIMS } from "./u5";
import { U6_SIMS } from "./u6";
import { bordSim } from "./u6-bord";
import { U7_SIMS } from "./u7";
import { U8_SIMS } from "./u8";
import { U9_SIMS } from "./u9";
import { U10_SIMS } from "./u10";
import { PHASE6_SIMS } from "./phase6";

export const ALL_SIMS: SimDef[] = [...U0_SIMS, ...U0_ZERO_SIMS, ...U1_SIMS, ...U2_SIMS, ...U3_SIMS, ...U4_SIMS, ...U5_SIMS, ...U6_SIMS, bordSim, ...U7_SIMS, ...U8_SIMS, ...U9_SIMS, ...U10_SIMS, ...PHASE6_SIMS];
