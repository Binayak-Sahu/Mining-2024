import { LawBookIndex } from "@/components/law/LawBookIndex";

export function generateStaticParams() {
  return [{ book: "osh" }, { book: "cmr" }, { book: "rules" }];
}

export default async function LawBookPage({ params }: { params: Promise<{ book: string }> }) {
  const { book } = await params;
  return <LawBookIndex bookId={book} />;
}
