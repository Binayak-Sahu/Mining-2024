"use client";

import { useEffect, useState } from "react";
import type { LawBook, LawBookId, LawText } from "./law";

/**
 * Lazy loaders for the generated law JSON (plan §2.2). Each `import()` becomes its own webpack chunk under
 * `/_next/static/chunks/`, so the base path is handled by Next like every other chunk and `build-sw.mjs` precaches it
 * with the rest of `out/`. One explicit import per file keeps unrelated JSON (the extract report) out of the bundle.
 */
const BOOKS: Record<LawBookId, () => Promise<{ default: unknown }>> = {
  osh: () => import("@/content/law/osh.json"),
  cmr: () => import("@/content/law/cmr.json"),
  rules: () => import("@/content/law/rules.json"),
  mgmt: () => import("@/content/law/mgmt.json"),
};
const TEXTS: Partial<Record<LawBookId, () => Promise<{ default: unknown }>>> = {
  osh: () => import("@/content/law/osh.text.json"),
  cmr: () => import("@/content/law/cmr.text.json"),
  rules: () => import("@/content/law/rules.text.json"),
};

const bookCache = new Map<LawBookId, Promise<LawBook>>();
const textCache = new Map<LawBookId, Promise<LawText | null>>();

export const isLawBook = (id: string): id is LawBookId => id in BOOKS;

export function loadLawBook(id: LawBookId): Promise<LawBook> {
  let p = bookCache.get(id);
  if (!p) {
    p = BOOKS[id]().then((m) => m.default as LawBook);
    p.catch(() => bookCache.delete(id));
    bookCache.set(id, p);
  }
  return p;
}

export function loadLawText(id: LawBookId): Promise<LawText | null> {
  let p = textCache.get(id);
  if (!p) {
    const f = TEXTS[id];
    p = f ? f().then((m) => m.default as LawText) : Promise.resolve(null);
    p.catch(() => textCache.delete(id));
    textCache.set(id, p);
  }
  return p;
}

export type Loaded<T> = { state: "loading" } | { state: "ready"; data: T } | { state: "error" };

function useLoad<T>(id: LawBookId | null, load: (id: LawBookId) => Promise<T>): Loaded<T> {
  const [v, setV] = useState<{ id: LawBookId | null; r: Loaded<T> }>({ id, r: { state: "loading" } });
  useEffect(() => {
    if (!id) return;
    let live = true;
    load(id).then(
      (data) => live && setV({ id, r: { state: "ready", data } }),
      () => live && setV({ id, r: { state: "error" } }),
    );
    return () => {
      live = false;
    };
  }, [id, load]);
  return v.id === id ? v.r : { state: "loading" };
}

export const useLawBook = (id: LawBookId | null) => useLoad(id, loadLawBook);
export const useLawText = (id: LawBookId | null) => useLoad(id, loadLawText);
