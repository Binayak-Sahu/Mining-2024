import { LawBoard } from "@/components/law/LawBoard";

export function generateStaticParams() {
  return [{ book: "osh" }, { book: "cmr" }, { book: "rules" }, { book: "mgmt" }];
}

export default async function LawBookPage({ params }: { params: Promise<{ book: string }> }) {
  const { book } = await params;
  return <LawBoard bookId={book} />;
}
