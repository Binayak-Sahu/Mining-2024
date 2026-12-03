import { LAW_STOP_IDS } from "@/content/law";
import { MGMT_FLOWS } from "@/content/mgmtFlows";
import { LawPlayer } from "@/components/law/LawPlayer";

/** The three sourced law books, plus the Management stops that 17D has re-sourced (a flow in mgmtFlows.ts); the rest stay hidden. */
const LIVE = ["osh", "cmr", "rules"] as const;

export function generateStaticParams() {
  return [...LIVE.flatMap((book) => LAW_STOP_IDS[book].map((stop) => ({ book, stop }))), ...Object.keys(MGMT_FLOWS).map((stop) => ({ book: "mgmt", stop }))];
}

export default async function LawStopPage({ params }: { params: Promise<{ book: string; stop: string }> }) {
  const { book, stop } = await params;
  return <LawPlayer bookId={book} stopId={stop} />;
}
