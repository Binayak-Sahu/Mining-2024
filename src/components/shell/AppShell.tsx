"use client";

import type { ReactNode } from "react";
import { TopBar, BottomNav } from "@/components/shell/TopBar";
import { PwaRegister } from "@/components/shell/PwaRegister";
import { ClientEffects } from "@/components/shell/ClientEffects";
import { AppToaster } from "@/components/shell/AppToaster";
import { InspectorKit } from "@/components/shell/InspectorKit";
import { Providers } from "@/components/shell/Providers";
import { FamilyScope } from "@/components/shell/FamilyScope";
import { SvgDefs } from "@/components/sim/defs";

/**
 * The app frame around every page (Phase 19.6). It is one client boundary on purpose: the root
 * layout used to place eight client components and the SVG material library directly, so every
 * one of the ~375 pre-rendered pages repeated eight client-reference rows and the 5.4 KB <defs>
 * markup in both its inline RSC payload and its index.txt. Here they cost one reference per page
 * and the defs ship once, inside a cached script. The rendered HTML (and so the first paint) is
 * the same tree as before.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <FamilyScope />
      <SvgDefs />
      <TopBar />
      <main>{children}</main>
      <BottomNav />
      <PwaRegister />
      <ClientEffects />
      <InspectorKit />
      <AppToaster />
    </Providers>
  );
}
