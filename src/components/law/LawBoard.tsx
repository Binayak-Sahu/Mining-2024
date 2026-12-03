"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowDown, ArrowLeft, ArrowUp, Scale, Stamp } from "lucide-react";
import { isLawBook, useLawBook } from "@/lib/lawLoad";
import { lawFlow, secsLabel, sourcedStops } from "@/lib/lawFlow";
import { currentStopId, lawFamily, lawLevels, lawStopState, type LawLevel, type LawNodeState } from "@/lib/lawMap";
import type { LawBook, LawStop } from "@/lib/law";
import { useLaw } from "@/lib/lawStore";
import { useStrata } from "@/lib/store";
import { usePrefs } from "@/lib/prefs";
import { useHydrated } from "@/lib/useHydrated";
import { lessonMinutes } from "@/lib/levels";
import { todayKey } from "@/lib/date";
import { fadeQuick, feedbackSheet, stageSlide, stampDelay, tactilePress } from "@/lib/motion";
import { nbh } from "@/lib/typo";
import { StreakPill, XpPill } from "@/components/shell/TopBar";
import { Pedestal, type PedestalState } from "@/components/pages/Pedestal";
import { UnitArt } from "@/components/pages/UnitArt";
import { LawProvider, NumbersStrip, useLawCtx } from "./LawContext";
import { LawGlyph, isLawFx } from "./LawGlyph";
import { LawTags } from "./LawTags";

const NNBSP = " ";
/** §5.8 zigzag, kept identical to the unit board. */
const OFFSETS = [-96, -32, 96, 32];
const PITCH = 150;

type BoardNode =
  | { kind: "stop"; stop: LawStop; state: LawNodeState; slot: number; prev: LawStop | null; n: number }
  | { kind: "warmup"; level: LawLevel; state: LawNodeState; slot: number; due: number };

const pedestalOf = (s: LawNodeState): PedestalState => (s === "inspect" ? "locked" : s);

/**
 * Done stops seen on each book's board earlier in this session (module memory, not storage). A stop that is done now
 * but was not done at the last visit "stamps" once (plan §3). The first visit in a session stamps nothing.
 */
const seenDone = new Map<string, Set<string>>();

/** §5.8 node, law edition: the pedestal, the stop title on the open side, a stamp on done stops, a glyph on the current one. */
function Node({ node, fresh, onOpen, nodeRef }: { node: BoardNode; fresh: boolean; onOpen: (n: BoardNode) => void; nodeRef?: React.Ref<HTMLButtonElement> }) {
  const reduce = useReducedMotion();
  const off = OFFSETS[node.slot % OFFSETS.length];
  const left = off < 0;
  const state = node.state;
  const isStop = node.kind === "stop";
  const title = isStop ? node.stop.t : "Warmup";
  const note = state === "done" ? (isStop ? "done" : "done today") : state === "locked" ? "locked" : state === "current" ? "next" : state === "inspect" ? "Master: Inspector sandbox" : "";
  const name = isStop ? `Stop ${node.n}: ${node.stop.t}` : "Warmup";
  const stamped = isStop && state === "done";
  const fx = isStop ? node.stop.fx : undefined;
  return (
    <li className="board-row" style={{ height: PITCH }} data-slot={node.slot}>
      <button
        ref={nodeRef}
        type="button"
        className="board-node"
        data-side={left ? "left" : "right"}
        style={left ? { left: `calc(50% + ${off - 60}px)`, right: 0 } : { right: `calc(50% - ${off + 60}px)`, left: 0 }}
        onClick={() => onOpen(node)}
        aria-haspopup="dialog"
        aria-label={`${name}${note ? ` (${note})` : ""}`}
        data-stop={isStop ? node.stop.id : undefined}
        data-warmup={isStop ? undefined : node.level.key}
        data-lesson-state={state}
      >
        <motion.span
          className="board-ped"
          initial={fresh ? (reduce ? { opacity: 0 } : { scale: 0.9 }) : false}
          animate={reduce ? { opacity: 1 } : { scale: 1 }}
          transition={reduce ? fadeQuick : { ...tactilePress, delay: stampDelay.pedestal }}
        >
          <Pedestal state={pedestalOf(state)} mark={!isStop ? "warmup" : stamped ? "none" : undefined} />
          {stamped && (
            <motion.span
              className="law-stamp"
              aria-hidden
              data-fresh={fresh || undefined}
              initial={fresh ? (reduce ? { opacity: 0 } : { y: -28, scale: 1.4, opacity: 0 }) : false}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              transition={reduce ? fadeQuick : { ...tactilePress, delay: stampDelay.seal }}
            >
              <Stamp size={28} strokeWidth={2.6} />
            </motion.span>
          )}
          {state === "current" && (
            <span className="board-float" data-bob={isLawFx(fx) ? undefined : true} aria-hidden>
              <span className="board-float-glow" />
              <span className="board-float-art">{isLawFx(fx) ? <LawGlyph fx={fx} /> : <UnitArt unitId="law" size={56} eager />}</span>
            </span>
          )}
        </motion.span>
        <span className={`board-label t-card-title ${state === "locked" || state === "inspect" ? "text-fg-2" : "text-fg"}`} lang="en">
          {nbh(title)}
        </span>
      </button>
    </li>
  );
}

/** §5.8 node sheet, law edition (plan §3): cite + screens + minutes, title, first card's cite and numbers, the map labels, one button, "Read the law". */
function NodeSheet({ book, node, open, onClose }: { book: LawBook; node: BoardNode | null; open: boolean; onClose: () => void }) {
  const reduce = useReducedMotion();
  const law = useLawCtx();
  const flow = useMemo(() => (node?.kind === "stop" ? lawFlow(book, node.stop) : null), [book, node]);
  if (!node) return null;
  let eyebrow: string;
  let title: string;
  let body: React.ReactNode = null;
  let action: React.ReactNode;
  let read: (() => void) | null = null;
  if (node.kind === "warmup") {
    eyebrow = `Spaced review · ${node.due}${NNBSP}law item${node.due === 1 ? "" : "s"} due`;
    title = "Daily warmup";
    action =
      node.state === "locked" ? (
        <button type="button" disabled className="btn-3d w-full">
          Finish {node.level.label} first
        </button>
      ) : (
        <Link href="/warmup" className={`btn-3d w-full ${node.state === "done" ? "tone-ink" : "tone-tech"}`}>
          {node.state === "done" ? "Review" : "Start"}
        </Link>
      );
  } else {
    const { stop } = node;
    const screens = flow ? flow.stage.flow!.length + 1 : 0;
    const isMgmt = book.id === "mgmt";
    const cite = isMgmt ? book.short : secsLabel(book, stop.secs);
    eyebrow = `${cite} · ${screens}${NNBSP}screens · ~${flow ? lessonMinutes(flow.lesson) : 1}${NNBSP}min`;
    title = stop.t;
    const first = stop.cards[0];
    body = (
      <div className="mt-4 space-y-4">
        {stop.tags.length > 0 && <LawTags tags={stop.tags} />}
        {book.id !== "mgmt" && first?.n?.length ? <NumbersStrip nums={first.n.slice(0, 2)} /> : null}
      </div>
    );
    const href = `/law/${book.id}/${stop.id}/`;
    action =
      node.state === "locked" ? (
        <button type="button" disabled className="btn-3d w-full">
          Finish “{node.prev?.t ?? "the previous stop"}” first
        </button>
      ) : node.state === "inspect" ? (
        <Link href={href} className="btn-3d tone-ink w-full">
          Inspect (not saved)
        </Link>
      ) : node.state === "done" ? (
        <Link href={href} className="btn-3d tone-ink w-full">
          Review
        </Link>
      ) : (
        <Link href={href} className="btn-3d tone-tech w-full" data-testid="board-start">
          Start
        </Link>
      );
    if (law && !isMgmt) read = () => law.open(cite, stop.secs.map(String), true);
  }
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-50 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fadeQuick} />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                data-family={lawFamily(book.id)}
                className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[640px] max-h-[88dvh] overflow-y-auto sheet-face px-6 pt-6 pb-[calc(24px+env(safe-area-inset-bottom))] focus:outline-none"
                initial={reduce ? { opacity: 0 } : { y: "100%" }}
                animate={reduce ? { opacity: 1 } : { y: 0 }}
                exit={reduce ? { opacity: 0 } : { y: "100%" }}
                transition={reduce ? fadeQuick : feedbackSheet}
                data-testid="board-sheet"
              >
                <div className="t-eyebrow tnum">{eyebrow}</div>
                <Dialog.Title className="t-title text-fg mt-2" lang="en">
                  {nbh(title)}
                </Dialog.Title>
                {body}
                <div className="mt-6">{action}</div>
                {read && (
                  <button
                    type="button"
                    className="btn-3d tone-ghost w-full mt-3 inline-flex items-center justify-center gap-2"
                    data-testid="board-read-law"
                    onClick={() => {
                      onClose();
                      read!();
                    }}
                  >
                    <Scale size={18} aria-hidden /> Read the law
                  </button>
                )}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/** Back: one step in the app's history, or the Law Path when the board was the first page loaded. */
function BackButton() {
  const router = useRouter();
  const onClick = (e: React.MouseEvent) => {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const landed = !nav || /\/law\/[^/]+\/?$/.test(new URL(nav.name).pathname);
    if (landed || window.history.length < 2) return;
    e.preventDefault();
    router.back();
  };
  return (
    <Link href="/law/" onClick={onClick} className="w-11 h-11 -ml-1 rounded-full inline-flex items-center justify-center text-fg-2 hover:text-fg" aria-label="Back">
      <ArrowLeft size={24} aria-hidden />
    </Link>
  );
}

function Board({ book }: { book: LawBook }) {
  const hydrated = useHydrated();
  const done = useLaw((s) => s.stops);
  const lawSrs = useLaw((s) => s.srs);
  const lawDrill = useLaw((s) => s.drill);
  const freeRoam = useStrata((s) => s.freeRoam);
  const warmupDay = useStrata((s) => s.warmupDoneDay);
  const masterPref = usePrefs((p) => p.masterUnlock);
  const reduce = useReducedMotion();
  const [sel, setSel] = useState<BoardNode | null>(null);
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState<"up" | "down" | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(() => new Set());
  const curRef = useRef<HTMLButtonElement>(null);

  const free = hydrated && freeRoam;
  const master = hydrated && masterPref;
  const doneNow = useMemo(() => (hydrated ? done : {}), [hydrated, done]);
  const today = todayKey();
  const due = hydrated ? [...Object.values(lawSrs), ...Object.values(lawDrill)].filter((i) => i.due <= today).length : 0;
  const warmDone = hydrated && warmupDay === today;

  // Stamp the stops finished since this board was last shown (once per session visit).
  useEffect(() => {
    if (!hydrated) return;
    const ids = new Set(Object.keys(done).filter((id) => sourcedStops(book).some((s) => s.id === id)));
    const before = seenDone.get(book.id);
    seenDone.set(book.id, ids);
    if (before) setFresh(new Set([...ids].filter((id) => !before.has(id))));
    // Only on arrival: later changes in this visit come from elsewhere and need no stamp.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, book]);

  const sections = useMemo(() => {
    const levels = lawLevels(book);
    const all = sourcedStops(book);
    const current = currentStopId(book, doneNow, free);
    let slot = 0;
    return levels.map((lv) => {
      const nodes: BoardNode[] = lv.stops.map((stop) => {
        const i = all.indexOf(stop);
        return { kind: "stop", stop, slot: slot++, n: i + 1, prev: i > 0 ? all[i - 1] : null, state: lawStopState(book, stop.id, doneNow, free, master, current) };
      });
      if (lv.lastOfChapter && book.id !== "mgmt") { // no review items for Management stops yet
        const chDone = all.filter((s) => s.ch === lv.ch).every((s) => !!doneNow[s.id]);
        nodes.push({ kind: "warmup", level: lv, slot: slot++, due, state: !chDone && !free ? "locked" : warmDone ? "done" : "open" });
      }
      return { level: lv, nodes };
    });
  }, [book, doneNow, free, master, due, warmDone]);

  const cur = sections.flatMap((x) => x.nodes).find((n) => n.state === "current");

  const centred = useRef(false);
  useEffect(() => {
    if (!hydrated || centred.current || !curRef.current) return;
    centred.current = true;
    curRef.current.scrollIntoView({ block: "center", behavior: "auto" });
  }, [hydrated, sections]);

  useEffect(() => {
    const el = curRef.current;
    if (!el) {
      setAway(null);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setAway(null);
      else setAway(e.boundingClientRect.top < 0 ? "up" : "down");
    });
    io.observe(el);
    return () => io.disconnect();
  }, [hydrated, sections]);

  const fam = lawFamily(book.id);
  const total = sourcedStops(book).length;
  const nDone = sourcedStops(book).filter((s) => doneNow[s.id]).length;

  return (
    <div className="board relative isolate" data-family={fam}>
      <div className="board-glow" aria-hidden />
      <header className="board-bar chrome" data-testid="board-bar">
        <div className="max-w-[640px] mx-auto h-14 px-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="flex items-center gap-1 min-w-0">
            <BackButton />
            <StreakPill />
          </div>
          <span data-family={fam} className="inline-flex">
            <UnitArt unitId="law" size={48} title={`${book.title}: law board`} eager />
          </span>
          <div className="flex items-center justify-end">
            <XpPill />
          </div>
        </div>
      </header>

      <h1 className="sr-only">
        {book.title}, law board. {nDone} of {total} stops done.
      </h1>
      <div className="max-w-[640px] mx-auto px-6 pt-4 pb-24" style={{ visibility: hydrated ? "visible" : "hidden" }}>
        {sections.map(({ level, nodes }) => (
          <section key={level.key} className="board-level" aria-labelledby={`board-level-${level.key}`} data-level={level.key} id={`ch-${level.key}`}>
            <div className="board-head card" id={`board-level-${level.key}`}>
              <div className="t-eyebrow" style={{ color: "var(--u-ink)" }}>
                {level.eyebrow}
              </div>
              <div className="t-card-title text-fg mt-1" lang="en">
                {nbh(level.title)}
              </div>
            </div>
            <ol className="board-nodes">
              {nodes.map((n) => (
                <NodeWithTags
                  key={n.kind === "stop" ? n.stop.id : `warm-${level.key}`}
                  node={n}
                  fresh={n.kind === "stop" && fresh.has(n.stop.id)}
                  nodeRef={n === cur ? curRef : undefined}
                  reduce={!!reduce}
                  onOpen={(x) => {
                    setSel(x);
                    setOpen(true);
                  }}
                />
              ))}
            </ol>
          </section>
        ))}
      </div>

      {cur && away && (
        <button
          type="button"
          className="btn-3d tone-ghost board-jump"
          aria-label="Scroll to your current stop"
          data-testid="board-jump"
          onClick={() => curRef.current?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" })}
        >
          {away === "up" ? <ArrowUp size={24} aria-hidden /> : <ArrowDown size={24} aria-hidden />}
        </button>
      )}

      <NodeSheet book={book} node={sel} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

/** A node, plus (current stop only) its map labels under it: they fade and rise in with `stageSlide`; tapping one opens the node sheet. */
function NodeWithTags({ node, fresh, nodeRef, reduce, onOpen }: { node: BoardNode; fresh: boolean; nodeRef?: React.Ref<HTMLButtonElement>; reduce: boolean; onOpen: (n: BoardNode) => void }) {
  const tags = node.kind === "stop" && node.state === "current" ? node.stop.tags : [];
  return (
    <>
      <Node node={node} fresh={fresh} onOpen={onOpen} nodeRef={nodeRef} />
      {tags.length > 0 && (
        <li className="law-tag-row" data-testid="board-tags">
          <motion.div initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }} whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={reduce ? fadeQuick : stageSlide}>
            <LawTags tags={tags} onTap={() => onOpen(node)} />
          </motion.div>
        </li>
      )}
    </>
  );
}

/**
 * A law book's board (`/law/<book>/`, plan §3): the §5.8 unit gameboard with chapters as levels and stops as pedestals.
 * Reads the law store and the main store's free-roam / warmup flags only; never writes progress.
 */
export function LawBoard({ bookId }: { bookId: string }) {
  const id = isLawBook(bookId) ? bookId : null;
  const book = useLawBook(id);
  if (!id || book.state === "error" || (book.state === "ready" && !sourcedStops(book.data).length)) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center space-y-4">
        <p className="t-secondary">{id && book.state === "error" ? "This law book could not be loaded. Check your connection and try again." : "Law book not found."}</p>
        <Link href="/law/" className="btn-3d tone-ghost">
          Back to the law books
        </Link>
      </div>
    );
  }
  if (book.state !== "ready") return <div className="max-w-2xl mx-auto p-6 t-secondary">Opening the law book…</div>;
  return (
    <LawProvider book={id}>
      <Board book={book.data} />
    </LawProvider>
  );
}

