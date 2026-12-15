import { DgmsPaper } from "@/components/exam/DgmsPaper";
import type { Paper } from "@/lib/examPool";

export const metadata = { title: "DGMS paper — STRATA" };

export function generateStaticParams() {
  return [{ p: "a" }, { p: "b" }, { p: "c" }];
}

export default async function DgmsPaperPage({ params }: { params: Promise<{ p: string }> }) {
  const { p } = await params;
  return <DgmsPaper p={p as Paper} />;
}
