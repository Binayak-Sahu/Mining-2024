import { Suspense } from "react";
import { CodexLibrary } from "@/components/pages/CodexLibrary";

export const metadata = { title: "Field Codex — STRATA" };

export default function CodexPage() {
  return (
    <Suspense fallback={null}>
      <CodexLibrary />
    </Suspense>
  );
}
