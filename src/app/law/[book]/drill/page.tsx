import { LawDrill } from "@/components/law/LawDrill";

export function generateStaticParams() {
  return [{ book: "osh" }, { book: "cmr" }, { book: "rules" }];
}

export default async function LawDrillPage({ params }: { params: Promise<{ book: string }> }) {
  const { book } = await params;
  return <LawDrill bookId={book} />;
}
