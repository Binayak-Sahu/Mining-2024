"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Landmark, Scale } from "lucide-react";
import { libraryHref } from "@/lib/lawMap";
import type { LawScreenMeta } from "@/lib/types";
import { citeKeys, type LawBookId, type LawText } from "@/lib/law";
import { useLawText } from "@/lib/lawLoad";
import { Sheet } from "@/components/shell/LessonSheets";

/**
 * Law mode for ConceptFlow (Phase 17B1a): which book is playing and a "Read the law" sheet that shows the exact Gazette
 * text behind a screen's cite. Session UI only; nothing here reads or writes progress.
 */
interface LawCtx {
  book: LawBookId;
  /** `library`: also offer a link into the Law Library (the board's node sheet; not mid-flow, which would leave the stop). */
  open: (cite: string, secs?: string[], library?: boolean) => void;
}

const Ctx = createContext<LawCtx | null>(null);
export const useLawCtx = () => useContext(Ctx);

const WORD: Record<LawBookId, string> = { osh: "Section", cmr: "Regulation", rules: "Rule", mgmt: "Topic" };

export function LawProvider({ book, children }: { book: LawBookId; children: ReactNode }) {
  const [req, setReq] = useState<{ cite: string; secs?: string[]; library?: boolean } | null>(null);
  const open = useCallback((cite: string, secs?: string[], library?: boolean) => setReq({ cite, secs, library }), []);
  const value = useMemo(() => ({ book, open }), [book, open]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <Sheet open={!!req} onOpenChange={(v) => !v && setReq(null)} title="Read the law">
        {req && <LawTextBody book={book} cite={req.cite} secs={req.secs} library={req.library} />}
      </Sheet>
    </Ctx.Provider>
  );
}

function keysFor(text: LawText, cite: string, secs?: string[]): string[] {
  const keys = secs?.length ? secs : citeKeys(cite, text);
  return keys.filter((k) => text.sections[k] || text.extra[k]);
}

function LawTextBody({ book, cite, secs, library }: { book: LawBookId; cite: string; secs?: string[]; library?: boolean }) {
  const t = useLawText(book);
  if (t.state === "loading") return <p className="t-secondary">Loading the Gazette text…</p>;
  if (t.state === "error" || !t.data) return <p className="t-secondary">The Gazette text for this book is not available.</p>;
  const keys = keysFor(t.data, cite, secs);
  return (
    <div className="space-y-6" data-family="teal">
      <p className="t-secondary">
        Exact Gazette text for <span className="font-bold text-fg">{cite}</span>. The lesson screens summarise it in plain words.
      </p>
      {keys.length === 0 && <p className="flow-body text-fg">This cite does not point to a section of the book’s text.</p>}
      {keys.map((k) => {
        const paras = t.data!.sections[k] ?? t.data!.extra[k] ?? [];
        return (
          <section key={k} className="rounded-[18px] hairline p-4">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="flex-1 t-label !font-bold text-action-tint-text">{t.data!.extra[k] ? k : `${WORD[book]} ${k}`}</h3>
              {library && book !== "mgmt" && (
                <Link href={libraryHref(book, k)} className="ds-focus inline-flex items-center gap-1.5 min-h-[44px] -my-2 px-3 rounded-full t-label !font-bold text-action-tint-text hover:bg-action-tint" data-testid="law-open-library" aria-label={`Open ${t.data!.extra[k] ? k : `${WORD[book]} ${k}`} in the Law Library`}>
                  <Landmark size={16} aria-hidden /> Library
                </Link>
              )}
            </div>
            <div className="space-y-3">
              {paras.map((p, j) => (
                <p key={j} className="t-secondary !text-fg">
                  {p}
                </p>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** The cite chip on every law screen: a 44 px pill that opens the Read-the-law sheet. */
export function CiteChip({ meta }: { meta: LawScreenMeta }) {
  const ctx = useLawCtx();
  if (!ctx) return <span className="t-label !font-bold text-action-tint-text">{meta.cite}</span>;
  return (
    <button
      type="button"
      onClick={() => ctx.open(meta.cite, meta.secs)}
      aria-label={`Read the law: ${meta.cite}`}
      className="ds-focus inline-flex items-center gap-1.5 min-h-[44px] max-w-[60%] -my-2 rounded-full bg-action-tint px-3 py-1 t-label !font-bold text-action-tint-text text-left"
    >
      <Scale size={16} className="shrink-0" aria-hidden />
      <span className="line-clamp-2 break-words">{meta.cite}</span>
    </button>
  );
}

/** Numbers strip (a card's `n`): value + label tiles, copied as written. */
export function NumbersStrip({ nums }: { nums: [string, string][] }) {
  return (
    <ul className="grid grid-cols-2 gap-3" aria-label="Key numbers">
      {nums.map(([v, l], k) => (
        <li key={k} className="rounded-[18px] border-2 border-line border-b-4 bg-surface px-5 py-3">
          <div className="t-card-title !font-extrabold text-fg tabular-nums">{v}</div>
          <div className="t-label text-fg-2 mt-0.5">{l}</div>
        </li>
      ))}
    </ul>
  );
}
