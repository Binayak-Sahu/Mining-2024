import { LAW_STOP_IDS } from "@/content/law";
import { LawPlayer } from "@/components/law/LawPlayer";

/** The three sourced law books. The Management book (mgmt) stays hidden until 17D re-sources its stops. */
const LIVE = ["osh", "cmr", "rules"] as const;

export function generateStaticParams() {
  return LIVE.flatMap((book) => LAW_STOP_IDS[book].map((stop) => ({ book, stop })));
}

export default async function LawStopPage({ params }: { params: Promise<{ book: string; stop: string }> }) {
  const { book, stop } = await params;
  return <LawPlayer bookId={book} stopId={stop} />;
}
