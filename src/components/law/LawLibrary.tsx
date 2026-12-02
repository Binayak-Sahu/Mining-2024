"use client";

import { Fragment, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, Pickaxe, Play, Scale, ScrollText } from "lucide-react";
import { citeKeys, type LawBook, type LawText } from "@/lib/law";
import { useLawBook, useLawText } from "@/lib/lawLoad";
import { chapterLabel } from "@/lib/lawMap";
import { feedbackSheet, fadeQuick } from "@/lib/motion";
import VERBATIM from "@/content/lawVerbatim.gen.json";

/**
 * Law Library (Phase 17B2, plan §2.2 / §10 Q14): the exact Gazette text of the three sourced law books, read-only.
 * Chapter index → section reader, search across all three books, tap-to-define glossary, the mine lens, and deep links
 * (`/codex/?tab=law&book=<id>&sec=<key>`). Nothing here reads or writes progress.
 */

export const LIBRARY_BOOKS = ["osh", "cmr", "rules"] as const;
export type LibraryBookId = (typeof LIBRARY_BOOKS)[number];
export const isLibraryBook = (id: string | null): id is LibraryBookId => !!id && (LIBRARY_BOOKS as readonly string[]).includes(id);

/** Source line per book: the Gazette publication of the text in `sources/`. */
const SOURCE: Record<LibraryBookId, { name: string; line: string }> = {
  osh: {
    name: "OSH Code, 2020",
    line: "Act No. 37 of 2020 · Gazette of India (Extraordinary), 29 September 2020",
  },
  cmr: {
    name: "Coal Mines Regulations, 2017",
    line: "G.S.R. 1449(E) · Gazette of India (Extraordinary), 27 November 2017",
  },
  rules: {
    name: "OSH (Central) Rules, 2026",
    line: "G.S.R. 345(E) · Gazette of India (Extraordinary), 8 May 2026",
  },
};
const SHORT: Record<LibraryBookId, string> = {
  osh: "OSH Code",
  cmr: "CMR 2017",
  rules: "Rules 2026",
};
const WORD: Record<LibraryBookId, string> = {
  osh: "Section",
  cmr: "Regulation",
  rules: "Rule",
};
const ABBR: Record<LibraryBookId, string> = {
  osh: "s.",
  cmr: "reg",
  rules: "rule",
};

type Flags = Record<string, Record<string, "start" | "none">>;
const flagsOf = (id: LibraryBookId): Flags => (VERBATIM as unknown as Record<string, Flags>)[id] ?? {};

const secTitle = (book: LibraryBookId, key: string, text: LawText) => (text.extra[key] ? key : `${WORD[book]} ${key}`);

/** Section key → chapter, covering stops and mine lens, from the book's stops (every Gazette section is listed in some stop's `secs`, except the Rules' `skip`). */
interface SecInfo {
  ch: string | null;
  stops: { id: string; t: string }[];
  mine: boolean;
}
function sectionInfo(book: LawBook, text: LawText): Map<string, SecInfo> {
  const m = new Map<string, SecInfo>();
  const get = (k: string) => {
    let v = m.get(k);
    if (!v) m.set(k, (v = { ch: null, stops: [], mine: false }));
    return v;
  };
  for (const st of book.stops) {
    if (!st.sourced) continue;
    for (const s of st.secs) {
      const v = get(String(s));
      v.ch ??= st.ch;
      if (!v.stops.some((x) => x.id === st.id)) v.stops.push({ id: st.id, t: st.t });
    }
    for (const c of st.cards) if (c.m) for (const k of citeKeys(c.s, text)) get(k).mine = true;
  }
  return m;
}

/* ---------- glossary: tap to define ---------- */

function Term({ term, def, children }: { term: string; def: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button type="button" className="law-term ds-focus" aria-label={`${term}: show meaning`}>
          {children}
        </button>
      </Popover.Trigger>
      <AnimatePresence>
        {open && (
          <Popover.Portal forceMount>
            <Popover.Content forceMount side="bottom" align="center" sideOffset={8} collisionPadding={16} asChild>
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
                transition={reduce ? fadeQuick : feedbackSheet}
                className="ds-pop z-50 w-[320px] max-w-[calc(100vw-32px)] p-5 focus:outline-none"
                data-testid="law-term-pop"
              >
                <div className="t-card-title text-fg">{term}</div>
                <p className="t-secondary !text-fg mt-2">{def}</p>
                <p className="t-label text-fg-2 mt-3">Plain-words note from the law book, not Gazette text.</p>
              </motion.div>
            </Popover.Content>
          </Popover.Portal>
        )}
      </AnimatePresence>
    </Popover.Root>
  );
}

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Marks the first use of each glossary term in a section (longest term first, whole words, case as written). */
function useGlossify(glossary: Record<string, string>) {
  return useMemo(() => {
    const keys = Object.keys(glossary).sort((a, b) => b.length - a.length);
    // No lookbehind (older iOS Safari): the leading boundary is captured as group 1.
    const re = keys.length ? new RegExp(`(^|[^A-Za-z])(${keys.map(escRe).join("|")})(?![A-Za-z])`, "g") : null;
    return (paras: string[]) => {
      const seen = new Set<string>();
      return paras.map((p) => {
        if (!re) return [p] as ReactNode[];
        const out: ReactNode[] = [];
        let last = 0;
        for (const m of p.matchAll(re)) {
          const t = m[2];
          if (seen.has(t)) continue;
          seen.add(t);
          const at = (m.index ?? 0) + m[1].length;
          out.push(p.slice(last, at));
          out.push(
            <Term key={`${at}-${t}`} term={t} def={glossary[t]}>
              {t}
            </Term>,
          );
          last = at + t.length;
        }
        out.push(p.slice(last));
        return out;
      });
    };
  }, [glossary]);
}

/* ---------- the library ---------- */

export function LawLibrary({
  book,
  sec,
  query,
  lens,
  onLens,
  go,
}: {
  book: LibraryBookId;
  sec: string | null;
  query: string;
  lens: boolean;
  onLens: (v: boolean) => void;
  go: (book: LibraryBookId, sec: string | null) => void;
}) {
  const q = useDeferredValue(query.trim());
  return (
    <div data-family="teal" className="mt-6">
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2" role="group" aria-label="Law book">
        {LIBRARY_BOOKS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => go(id, null)}
            data-on={book === id && !q}
            aria-pressed={book === id}
            className="tile-3d shrink-0 min-h-[44px] px-4 t-label text-fg data-[on=true]:text-unit-ink inline-flex items-center gap-2 whitespace-nowrap justify-center"
          >
            {SHORT[id]}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onLens(!lens)}
          data-on={lens}
          aria-pressed={lens}
          data-testid="law-lens"
          className="tile-3d shrink-0 min-h-[44px] px-4 t-label text-fg data-[on=true]:text-unit-ink inline-flex items-center gap-2 whitespace-nowrap justify-center sm:ml-auto"
        >
          <Pickaxe size={16} aria-hidden /> Mine lens
        </button>
      </div>
      {q.length >= 2 ? <SearchResults q={q} lens={lens} go={go} /> : sec ? <Reader key={`${book}:${sec}`} book={book} sec={sec} go={go} /> : <Index book={book} lens={lens} go={go} />}
    </div>
  );
}

function SourceLine({ book }: { book: LibraryBookId }) {
  return (
    <div className="flex items-start gap-3">
      <ScrollText size={20} className="text-unit-ink shrink-0 mt-0.5" aria-hidden />
      <div className="min-w-0">
        <div className="t-label text-fg !font-bold">{SOURCE[book].name}</div>
        <div className="t-label text-fg-2">{SOURCE[book].line}</div>
      </div>
    </div>
  );
}

function Loading({ state }: { state: "loading" | "error" }) {
  return <p className="mt-8 t-secondary">{state === "loading" ? "Loading the Gazette text…" : "The Gazette text could not be loaded. Check your connection and try again."}</p>;
}

function useBookAndText(id: LibraryBookId) {
  const b = useLawBook(id);
  const t = useLawText(id);
  if (b.state !== "ready" || t.state !== "ready" || !t.data)
    return {
      state: b.state === "error" || t.state === "error" ? ("error" as const) : ("loading" as const),
    };
  return { state: "ready" as const, book: b.data, text: t.data };
}

function Index({ book: id, lens, go }: { book: LibraryBookId; lens: boolean; go: (book: LibraryBookId, sec: string | null) => void }) {
  const d = useBookAndText(id);
  const groups = useMemo(() => {
    if (d.state !== "ready") return null;
    const info = sectionInfo(d.book, d.text);
    const skip = new Set((d.book.skip ?? []).map(String));
    const out: {
      key: string;
      eyebrow: string;
      title: string;
      note?: string;
      secs: string[];
    }[] = [];
    const push = (key: string, eyebrow: string, title: string, s: string, note?: string) => {
      const last = out[out.length - 1];
      if (last && last.key === key) last.secs.push(s);
      else out.push({ key, eyebrow, title, note, secs: [s] });
    };
    let total = 0;
    for (const s of [...Object.keys(d.text.sections), ...Object.keys(d.text.extra)]) {
      const i = info.get(s);
      if (lens && !i?.mine) continue;
      total++;
      if (skip.has(s) || !i?.ch) push("skip", "Outside the mines scope", "Not in the law tour", s, d.book.skipWhy);
      else if (d.text.extra[s]) push("extra", "Schedules", d.book.chapters[i.ch] && i.ch !== "Sch" ? "Schedules and notification" : "Schedules", s);
      else push(i.ch, chapterLabel(i.ch), d.book.chapters[i.ch] ?? "", s);
    }
    return {
      out,
      total,
      all: Object.keys(d.text.sections).length + Object.keys(d.text.extra).length,
    };
  }, [d, lens]);
  if (d.state !== "ready" || !groups) return <Loading state={d.state === "error" ? "error" : "loading"} />;
  const flags = flagsOf(id);
  return (
    <div className="mt-6 space-y-8" data-testid="law-index">
      <SourceLine book={id} />
      <p className="t-secondary">
        {lens ? `Mine lens: ${groups.total} of ${groups.all}` : `${groups.all}`} {WORD[id].toLowerCase()}s{lens ? " that law-tour cards mark as mine-specific" : ""}. Tap a number to read its exact
        Gazette text.
        {Object.keys(flagsOf(id)).length > 0 && (
          <span className="block t-label text-fg-2 mt-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-energy align-middle mr-2" aria-hidden />
            Contains reformatted text (not word for word).
          </span>
        )}
      </p>
      {groups.out.map((g, gi) => (
        <section key={`${g.key}-${gi}`} aria-label={`${g.eyebrow}${g.title ? `: ${g.title}` : ""}`}>
          <div className="t-eyebrow text-unit-ink">{g.eyebrow}</div>
          {g.title && <h2 className="t-card-title text-fg mt-1">{g.title}</h2>}
          {g.note && <p className="t-label text-fg-2 mt-1">{g.note}</p>}
          <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-2">
            {g.secs.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => go(id, s)}
                  className="tile-3d w-full min-h-[48px] px-2 t-label !font-bold text-fg tabular-nums relative"
                  aria-label={`${secTitle(id, s, d.text)}${flags[s] ? " (contains reformatted text)" : ""}`}
                  data-sec={s}
                >
                  {s}
                  {flags[s] && <span className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full bg-energy" aria-hidden />}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {groups.total === 0 && <p className="t-secondary">No {WORD[id].toLowerCase()} in this book is marked mine-specific.</p>}
      <Glossary book={d.book} />
    </div>
  );
}

function Glossary({ book }: { book: LawBook }) {
  const terms = Object.keys(book.glossary).sort((a, b) => a.localeCompare(b));
  if (!terms.length) return null;
  return (
    <section aria-label="Terms" className="pt-2">
      <div className="t-eyebrow">Terms · tap for the meaning</div>
      <div className="mt-3 flex flex-wrap gap-2">
        {terms.map((t) => (
          <Term key={t} term={t} def={book.glossary[t]}>
            <span className="law-term-chip">{t}</span>
          </Term>
        ))}
      </div>
    </section>
  );
}

function Reader({ book: id, sec, go }: { book: LibraryBookId; sec: string; go: (book: LibraryBookId, sec: string | null) => void }) {
  const d = useBookAndText(id);
  const glossify = useGlossify(d.state === "ready" ? d.book.glossary : EMPTY);
  const top = useRef<HTMLElement>(null);
  const ready = d.state === "ready";
  // Open on the section, not on the Codex header: the heading lands just under the stat bar.
  useEffect(() => {
    if (ready) top.current?.scrollIntoView({ block: "start" });
  }, [ready]);
  if (d.state !== "ready") return <Loading state={d.state} />;
  const { book, text } = d;
  const paras = text.sections[sec] ?? text.extra[sec];
  const keys = [...Object.keys(text.sections), ...Object.keys(text.extra)];
  const at = keys.indexOf(sec);
  const back = (
    <button
      type="button"
      onClick={() => go(id, null)}
      className="ds-focus w-11 h-11 -ml-2 rounded-full inline-flex items-center justify-center text-fg hover:bg-surface-2"
      aria-label={`Back to the ${SHORT[id]} index`}
      data-testid="law-back"
    >
      <ArrowLeft size={22} aria-hidden />
    </button>
  );
  if (!paras) {
    return (
      <div className="mt-6 space-y-4">
        {back}
        <p className="t-secondary">
          This book has no {WORD[id].toLowerCase()} {sec}.
        </p>
      </div>
    );
  }
  const info = sectionInfo(book, text).get(sec);
  const skipped = (book.skip ?? []).map(String).includes(sec);
  const flags = flagsOf(id)[sec] ?? {};
  const shown = glossify(paras);
  const prev = at > 0 ? keys[at - 1] : null;
  const next = at >= 0 && at + 1 < keys.length ? keys[at + 1] : null;
  return (
    <article ref={top} className="mt-6 scroll-mt-20" data-testid="law-reader" data-sec={sec}>
      {back}
      <div className="t-eyebrow text-unit-ink mt-3">
        {SHORT[id]}
        {info?.ch && !text.extra[sec] ? ` · ${chapterLabel(info.ch)}` : ""}
      </div>
      <h2 className="t-display text-fg mt-1">{secTitle(id, sec, text)}</h2>
      {info?.ch && !text.extra[sec] && book.chapters[info.ch] && <p className="t-secondary mt-1">{book.chapters[info.ch]}</p>}
      {skipped && <p className="t-label text-fg-2 mt-2">Outside the mines scope of the law tour. {book.skipWhy}</p>}

      {Object.keys(flags).length > 0 && (
        <p className="mt-6 max-w-[640px] rounded-[18px] bg-energy-tint text-energy-tint-text px-4 py-3 t-label">
          Marked paragraphs are reformatted (often a table written out as text) and do not match the Gazette PDF word for word. Check the Gazette before quoting them.
        </p>
      )}

      <div className="mt-6 space-y-4 max-w-[640px]">
        {shown.map((nodes, k) => (
          <p key={k} className={`flow-body text-fg ${flags[k] ? "border-l-4 border-energy pl-3" : ""}`} data-para={k}>
            {flags[k] && !flags[k - 1] && <span className="block t-label !font-bold text-energy-tint-text mb-1">Reformatted</span>}
            {nodes.map((n, j) => (
              <Fragment key={j}>{n}</Fragment>
            ))}
          </p>
        ))}
      </div>

      {info && info.stops.length > 0 && (
        <section className="mt-10" aria-label="Learn it in the law tour">
          <div className="t-eyebrow">Learn it in the law tour</div>
          <ul className="mt-3 space-y-2">
            {info.stops.map((s) => (
              <li key={s.id}>
                <Link href={`/law/${id}/${s.id}/`} className="tile-3d w-full flex items-center gap-3 px-4 min-h-[56px] text-left" data-testid="law-stop-link">
                  <Play size={18} className="text-unit-ink shrink-0" aria-hidden />
                  <span className="flex-1 t-label text-fg">{s.t}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="mt-10 grid grid-cols-2 gap-3" aria-label={`Previous and next ${WORD[id].toLowerCase()}`}>
        {prev ? (
          <button type="button" onClick={() => go(id, prev)} className="btn-3d tone-ghost inline-flex items-center justify-center gap-1 min-w-0">
            <ChevronLeft size={18} aria-hidden /> <span className="truncate">{secTitle(id, prev, text).replace(WORD[id], ABBR[id])}</span>
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button type="button" onClick={() => go(id, next)} className="btn-3d tone-ghost inline-flex items-center justify-center gap-1 min-w-0">
            <span className="truncate">{secTitle(id, next, text).replace(WORD[id], ABBR[id])}</span> <ChevronRight size={18} aria-hidden />
          </button>
        ) : (
          <span />
        )}
      </nav>
      <div className="mt-8">
        <SourceLine book={id} />
      </div>
    </article>
  );
}

const EMPTY: Record<string, string> = {};

/* ---------- search ---------- */

interface Hit {
  book: LibraryBookId;
  sec: string;
  para: number;
  before: string;
  match: string;
  after: string;
}

const NUM_Q = /^(s|sec|section|ss|reg|regs|regulation|r|rule)?\.?\s*(\d+)$/i;
const PREFIX_BOOK: Record<string, LibraryBookId> = {
  s: "osh",
  sec: "osh",
  section: "osh",
  ss: "osh",
  reg: "cmr",
  regs: "cmr",
  regulation: "cmr",
  r: "rules",
  rule: "rules",
};
const MAX_HITS = 40;

function snippet(p: string, at: number, len: number) {
  const s = Math.max(0, at - 60);
  const e = Math.min(p.length, at + len + 80);
  return {
    before: (s > 0 ? "…" : "") + p.slice(s, at),
    match: p.slice(at, at + len),
    after: p.slice(at + len, e) + (e < p.length ? "…" : ""),
  };
}

function SearchResults({ q, lens, go }: { q: string; lens: boolean; go: (book: LibraryBookId, sec: string | null) => void }) {
  const t = {
    osh: useLawText("osh"),
    cmr: useLawText("cmr"),
    rules: useLawText("rules"),
  };
  const b = {
    osh: useLawBook("osh"),
    cmr: useLawBook("cmr"),
    rules: useLawBook("rules"),
  };
  const ready = LIBRARY_BOOKS.every((id) => t[id].state === "ready" && b[id].state === "ready");
  const failed = LIBRARY_BOOKS.some((id) => t[id].state === "error" || b[id].state === "error");
  const texts = ready ? LIBRARY_BOOKS.map((id) => [id, (t[id] as { data: LawText }).data, (b[id] as { data: LawBook }).data] as const) : null;

  const res = useMemo(() => {
    if (!texts) return null;
    const needle = q.toLowerCase();
    const num = q.match(NUM_Q);
    const out = texts.map(([id, text, book]) => {
      const info = lens ? sectionInfo(book, text) : null;
      const passes = (s: string) => !info || !!info.get(s)?.mine;
      const jump = num && (!num[1] || PREFIX_BOOK[num[1].toLowerCase()] === id) && text.sections[num[2]] && passes(num[2]) ? num[2] : null;
      const terms = Object.entries(book.glossary).filter(([k, v]) => k.toLowerCase().includes(needle) || v.toLowerCase().includes(needle));
      const hits: Hit[] = [];
      let count = 0;
      if (!num || num[1]) {
        for (const [sec, paras] of [...Object.entries(text.sections), ...Object.entries(text.extra)]) {
          if (!passes(sec)) continue;
          paras.forEach((p, k) => {
            const at = p.toLowerCase().indexOf(needle);
            if (at < 0) return;
            count++;
            if (hits.length < MAX_HITS)
              hits.push({
                book: id,
                sec,
                para: k,
                ...snippet(p, at, needle.length),
              });
          });
        }
      }
      return { id, text, book, jump, terms, hits, count };
    });
    return out;
  }, [texts, q, lens]);

  if (!res) return <Loading state={failed ? "error" : "loading"} />;
  const total = res.reduce((n, r) => n + r.count + r.terms.length + (r.jump ? 1 : 0), 0);
  return (
    <div className="mt-6 space-y-10" data-testid="law-search">
      <p className="t-secondary" aria-live="polite">
        {total === 0
          ? `Nothing in the three law books matches “${q}”${lens ? " with the mine lens on" : ""}.`
          : `${total} match${total === 1 ? "" : "es"} for “${q}” across the law books${lens ? " (mine lens on)" : ""}.`}
      </p>
      {res.map((r) =>
        r.jump || r.terms.length || r.hits.length ? (
          <section key={r.id} aria-label={SOURCE[r.id].name}>
            <div className="t-eyebrow text-unit-ink">
              {SHORT[r.id]} · {r.count + r.terms.length + (r.jump ? 1 : 0)}
            </div>
            <ul className="mt-3 space-y-2">
              {r.jump && (
                <li>
                  <button type="button" onClick={() => go(r.id, r.jump)} className="tile-3d w-full flex items-center gap-3 px-4 min-h-[56px] text-left">
                    <Scale size={18} className="text-unit-ink shrink-0" aria-hidden />
                    <span className="flex-1 t-label text-fg !font-bold">
                      Go to {WORD[r.id].toLowerCase()} {r.jump}
                    </span>
                  </button>
                </li>
              )}
              {r.terms.map(([k, v]) => (
                <li key={`t-${k}`} className="rounded-[18px] hairline px-4 py-3">
                  <div className="t-label text-fg !font-bold">{k}</div>
                  <p className="t-label text-fg-2 mt-1">{v}</p>
                </li>
              ))}
              {r.hits.map((h) => (
                <li key={`${h.sec}-${h.para}`}>
                  <button type="button" onClick={() => go(h.book, h.sec)} className="tile-3d w-full px-4 py-3 text-left min-h-[56px]">
                    <span className="block t-label !font-bold text-unit-ink">{secTitle(h.book, h.sec, r.text)}</span>
                    <span className="block t-label text-fg mt-1" style={{ fontWeight: 400 }}>
                      {h.before}
                      <mark className="law-mark">{h.match}</mark>
                      {h.after}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {r.count > r.hits.length && (
              <p className="t-label text-fg-2 mt-2">
                {r.count - r.hits.length} more in {SHORT[r.id]}. Add a word to narrow the search.
              </p>
            )}
          </section>
        ) : null,
      )}
    </div>
  );
}
