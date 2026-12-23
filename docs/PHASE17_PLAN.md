# Phase 17 plan: Code Underground merge

> **Correction, 2026-12-23:** G.S.R. 640(E) is in `sources/` (`sources/GSR_640E_2025_Assistant_Manager_Scale.pdf`, formerly `266204.pdf`). Lines below that call it missing (L3, Q9, the two assistant-manager cards) are out of date.

Written 2026-11-29 (17.0 audit, Opus). Nothing in `src/` was changed in this run. **Status: approved by the owner 2026-11-29** (answers to §10 recorded in ROADMAP.md, "Phase 17 owner answers"). 17A done 2026-11-29. Changes from this plan made in 17A: the shuffle key is `law:<stop>@sit|q<k>` (not a screen index); law flows have no hearts (Q7); wrong options may be rewritten (Q3).

All counts below come from scripts run on the extracted `BOOKS` literal, not from reading the file (`JSON.parse` of the text between `const BOOKS = ` and `const BOOK_ORDER`, 1,932,405 bytes).

---

## 1. Verified data map

The brief's §1 counts are confirmed. Five corrections:
- `CALC` has **19** generators, not 21.
- All 19 belong to the **Management** book.
- The "Reg 30 / Reg 111 calculators" exist under other names (`amcalc`, `pillarcalc`).
- Cards and stops carry four fields the brief did not list: `m`, `fx`, `extra` and `part`.
- Stop-level `secs` for Management point at topic numbers, not sections.

### 1.1 Books
`BOOK_ORDER = ["osh","cmr","rules","mgmt"]`. Book fields: `id, title, short, unit, unitName, total, extra, note, chapters, glossary, stops, texts`. `rules` and `mgmt` also carry `headWord` and `cite`. `rules` has `skip[]` and `skipWhy`, and `mgmt` has `notes: true`.

| Book | Title | Stops | Cards | Situations | Checks (qs) | Sections in `texts` | `texts.extra` | Chapters | Glossary |
|---|---|---|---|---|---|---|---|---|---|
| osh | OSH Code, 2020 | 63 | 207 | 63 | 97 | 143 (all of ss. 1–143) | Sch I, Sch II, Sch III | 14 | 18 |
| cmr | Coal Mines Regulations, 2017 | 118 | 352 | 118 | 242 | 260 | Schedule (reg 64 plan conventions) | 17 | 19 |
| rules | OSH (Central) Rules, 2026 · mines parts | 45 | 104 | 45 | 123 | 186 (55 listed in `skip` as outside the mines scope) | Notification (preamble) | 14 | 10 |
| mgmt | Mine Management & General Safety | 31 | 91 | 31 | 135 | **none** | none | 13 | 20 |
| **Total** | | **257** | **754** | **257** | **597** | 589 | | 58 | 67 |

### 1.2 Stops
Every stop has an `id`: 257 ids, unique, prefixed `osh-`, `cmr-`, `rules-` and `mg-`.

Stop fields:
- `ch`: chapter key.
- `t`: title.
- `cam`: `[x,y,zoom]`, a camera position on the old app's map.
- `tags`: map labels, `[dx, dy, text, style?]`.
- `secs`: the sections this stop covers.
- `cards`.
- `role, q, o[3], a, w`: one situation per stop.
- `qs[{role,q,o[3],a,w}]`: the checks.
- `fx`: an animation effect name, one of `mineLine, register, hierarchy, accident, gas, gascloud, welfare, clock, tape, prohibit, action, fan, leak, spray, rooffall`.
- Optional:
  - `extra: "amcalc" | "pillarcalc" | true` (true on one OSH stop);
  - `part`: a sub-heading such as "Part I · Contract labour", used only in OSH Chapter XI.

Every situation and check has **3 options**: 160 + 360 + 168 + 166 = 854 multiple-choice items.

### 1.3 Cards
Card fields:
- `s`: the cite;
- `h`: the heading;
- `p`: the body;
- `n`: the numbers strip, `[[value,label]]`;
- `ex`: an example;
- `m: 1`: the "mine lens" flag, meaning the card is mine-specific (used in osh, cmr and rules).

| Book | Cards > 60 words | Longest card | Explain screens after a sentence split (≤ 60 words, estimate) | Single sentences > 60 words (kept whole, listed) |
|---|---|---|---|---|
| osh | 87 | 236 w | ~298 | 23 |
| cmr | 285 | 175 w | ~760 | 54 |
| rules | 93 | 207 w | ~234 | 34 |
| mgmt | 90 | 152 w | ~209 | 8 |
| **Total** | **555 of 754** (confirms the brief) | | **~1,501** (1,292 without mgmt) | **119** |

The screen and long-sentence counts come from a prototype splitter. 17A's real splitter will move them slightly: abbreviations such as "No. 37" and "s. 25" must not split.

### 1.4 Cites
- osh:
  - 200 cards cite `s.…`, 6 cite `Sch …`;
  - 1 card cites "Elsewhere in the Code" (`osh-building-sites`), which does not resolve.
- cmr:
  - 349 cards cite `reg …`;
  - 1 cites "Status today" (`cmr-scope-and-status`);
  - 2 cite **G.S.R. 640(E), 16 Sep 2025** (`cmr-assistant-managers`). That notification is **not in `sources/`**.
- rules: 103 cite `rule …`, 1 cites "Notification".
- mgmt: the cites are topic words ("Taylor", "NPV"), not law.
- Stop `secs` all resolve to `texts` in osh, cmr and rules. The 3 OSH Schedule stops resolve to `texts.extra`.

### 1.5 Gazette text in `texts`
The paragraphs were normalised (Unicode, dashes, quotes, whitespace) and searched in `sources/*.txt`:

| Book | Paragraphs | Found verbatim | First 60 characters found | Not found |
|---|---|---|---|---|
| osh vs `OSH Code 2020.txt` | 1,170 | 985 | 182 | 3 (ss. 2, 51, 136) |
| cmr vs `CMR 2017.txt` | 2,259 | 2,166 | 63 | 30 (e.g. regs 27, 47, 80, 84, 92, 111, 160) |
| rules vs `Occupational_Safety_Rules, 2026.txt` | 1,271 | 1,214 | 49 | 8 (e.g. rules 107, 108) |

The misses look like tables the old app rewrote as prose (reg 111's pillar table is one) and paragraphs that cross page breaks. 17A turns this into a validator warning list. The Library labels any paragraph that is not verbatim "reformatted table" or similar. Nothing is auto-fixed.

### 1.6 Practice
- **`CALC` (19 generators), all Management topics:** OMS, availability, standard time, PERT expected time, PERT variance, M/M/1 queue, payback, NPV, break-even, quick ratio, EOQ, reorder level, frequency rate, severity rate, dust concentration, Halsey, Rowan, CSR spend, labour turnover. Each has `sid` = an `mg-*` stop.
  - **Consequence:** the numbers drill is unsourced Management content. It stays hidden with the Management book until 17D sources each formula (see Q10).
- **"Reg 30 calculator"** = `amcalc` on `cmr-assistant-managers`: the number of assistant managers by underground monthly output. 0 up to 7,000 t; 1 up to 10,000 t; then +1 per 5,000 t or part of it; above 20,000 t at least one must hold a First Class certificate.
  - Its rule comes from **G.S.R. 640(E) (16-09-2025)**, which is not in `sources/`. Reg 30 itself says only "on the scale as may be specified by the Board". Blocked until the owner supplies the Gazette (Q9).
- **"Reg 111 calculator"** = `pillarcalc` on `cmr-pillar-and-gallery-sizes`: pillar centres by depth and gallery width, reg 111(4).
  - Its table is identical to `PILLAR_TABLE` in `statutes.ts`, and **Tools already has this calculator** (`pillar`, via `minPillarCentres`).
  - Its two extra lines are:
    - the boundary barrier (reg 121(2): half the 4.8 m column for the depth);
    - the gallery limit (reg 111(2): 3 m high, 4.8 m wide; already the `gallery-size` statute).
  - The barrier value is not in `statutes.ts`, so it needs gate entry **L1** (§7.2) before Tools can show it.

### 1.7 Old storage
- `cu-v3` (progress), `cu-practice` (drill), `osh-tour-v2` (legacy).
- **Nothing in STRATA reads them.** `grep -rn "cu-v3\|cu-practice\|osh-tour" src/ scripts/` finds nothing.

---

## 2. Target shape

### 2.1 Generated files
`scripts/extract-law.mjs` (17A) reads the HTML and writes one file per book:
- `src/content/law/osh.json`, `cmr.json`, `rules.json`, `mgmt.json`.
- Stable key order, 2-space JSON, a trailing newline.
- A header field: `"_generated": "scripts/extract-law.mjs from sources/code-underground/code-underground.html, sha1 <hash>; do not hand-edit"`.
- Re-running produces byte-identical files (`npm run extract:law -- --check` fails on any diff).
- CLAUDE.md's generated-files note gains `src/content/law/*.json`.

Estimated sizes: ~1.9 MB raw over four files (cmr is the largest, ~0.9 MB), of which `texts` is ~70 %.

To keep the first play fast, each book splits into two files:
- `<book>.json`: stops, chapters, glossary and meta. Used by the map and the player.
- `<book>.text.json`: `texts`. Used only by the Law Library and the "Read the law" sheet.

### 2.2 Loading
- **At build time:** `generateStaticParams` for `/law/[book]/[stop]/` imports only the stop ids, from `src/content/law/index.ts`, a tiny generated id list.
- **At run time:**
  - client code loads a book with `import(\`@/content/law/${book}.json\`)`;
  - webpack emits one chunk per JSON file under `/_next/static/chunks/`, so the base path is handled by Next exactly like every other chunk;
  - no `fetch` and no hand-built URLs.
- **Offline:** `scripts/build-sw.mjs` walks all of `out/`, so the chunks are in `precache.json` automatically. This was confirmed by reading the script: `walk(OUT)` lists every file except `sw.js`, `precache.json` and `.nojekyll`. `public/sw.js` and `build-sw.mjs` are not edited.
- **Gate 8** (17B1 onward): after one online load, set the browser offline and open `/law/`, a law stop and `/codex/?tab=law`.

### 2.3 Types (`src/lib/law.ts`, 17A)
```ts
type LawBookId = "osh" | "cmr" | "rules" | "mgmt";
interface LawCard { s: string; h: string; p: string; pieces: string[]; n?: [string, string][]; ex?: string; m?: 1 }
interface LawItem { role: string; q: string; o: string[]; a: number; w: string }
interface LawStop {
  id: string; ch: string; t: string; secs: (number | string)[]; tags: [number, number, string, string?][];
  fx?: string; part?: string; extra?: "amcalc" | "pillarcalc" | true; cam: [number, number, number];
  cards: LawCard[]; sit: LawItem; qs: LawItem[]; sourced: boolean;
}
interface LawBook {
  _generated: string; id: LawBookId; title: string; short: string; unit: string; unitName: string;
  headWord?: string; cite?: string; total: number; note: string; sourced: boolean;
  chapters: Record<string, string>; glossary: Record<string, string>; skip?: number[]; skipWhy?: string; stops: LawStop[];
}
```
- `pieces` is the sentence split of `p`. The extractor asserts `pieces.join("") === p` (byte-identical).
- `sourced` is `true` for osh, cmr and rules, and `false` for mgmt and every mgmt stop. 17D flips it per stop.

### 2.4 Stop → law flow (built at run time by `lawFlow(stop)`, not stored)
A law flow is a `FlowScreen[]`, so the existing ConceptFlow plays it. Screen order:

1. **Situation** (`kind: "situation"`) from `role, q, o, a, w`:
   - `scene` = `q`;
   - `role` = `role` with "You are " stripped, shown as written (see Q4);
   - `why` = [`w`];
   - `concept` = stop title.
   - It goes first, as in the old app: the stop opens on the problem.
2. **For each card, its explain screen(s)** (`kind: "explain"`):
   - one screen per piece of `pieces`;
   - the card heading `h` on the first piece;
   - the cite `s` on **every** screen, as a cite chip;
   - the `n` numbers as a numbers strip on the card's first screen;
   - `ex` as an "Example" line on the card's last screen.
   - The text is never reworded. A card that fits in 60 words is one screen.
3. **For each item in `qs`, a check** (`kind: "check"`): `q, o, a`, `why` = [`w`].
4. **The summary:** each card heading as a bullet, at most 3, plus a "Read the law" button to the Library anchor for the stop's first section.

Rules and exemptions for law flows (validator branch `isLaw`):
- **Exempt** from the misconception-screen rule (owner decision).
- Explain screens capped at **60** words, not 45. A single sentence over 60 stays whole and is listed (119 today), not failed.
- **Shuffle:**
  - wording and the stored option order are never changed;
  - render-time order uses the existing `src/lib/shuffle.ts` with key `law:${stopId}@${screen}`, grouped per book as the "unit";
  - the ≤ 40 %-per-slot rule then passes by construction.
  - The authored answers are heavily slot B (osh 140/160, cmr 316/360, rules 143/168), so the shuffle is essential.
- **Longest-option rule:** the correct option is also the **longest** in 85 % of law items (osh 143/160, cmr 275/360, rules 143/168). This fails STRATA's "longest-correct ≤ 40 %" rule, and only rewording could fix it, which is not allowed. See **Q3**.
- **Situation scenes over 40 words:** 2 OSH stops. See **Q5**.
- **Hearts:** wrong answers in law flows cost a heart and add an SRS item to the **law** store, the same as lessons (see §4).

---

## 3. Map design (described only; built in 17B1)

**Where it sits.** A new course tab, "Law", at the end of the UnitMap unit scroller (§5.3), using the U10 family (`teal`), with its own illustration (§5.5: an open Gazette with a pick laid across it).
- Selecting it shows a **Law Path**: the §5.3 header (eyebrow "DGMS 1ST CLASS · PAPER A · LEGISLATION", title "The law books") and then **three book cards**: OSH Code 2020, CMR 2017, OSH (Central) Rules 2026.
- Each card shows its stop count, a progress bar, and chips for its chapters.
- The Management book is absent until its first stop is sourced in 17D. It then appears as a fourth card in the U9 family (`orange`), showing only its sourced stops.

**The law board** (`/law/<book>/`), built on the §5.8 unit gameboard:
- **Levels = chapters.** The sticky header card reads "CHAPTER V · Mine workings" in place of "LEVEL n".
- **Nodes = stops**, as Pedestals in the same zigzag and with the same states:
  - locked / open / current / done;
  - free roam opens all of them;
  - unlocking runs in book order inside a chapter, and every chapter's first stop is open from the start, so a learner can jump straight to a chapter (owner decision: start at the first stop; nothing imported).
- A **Warmup node** after each chapter (law SRS due count).

**"Highly interactive and animated" (owner decision 4)** comes from the old app's own data, redrawn in STRATA's flat style:
- **`tags` become map labels.** 1–3 short labels float beside each pedestal (`card-title` at 14 px, `--text-2`, offset by the tag's `dx, dy`). A `solid` tag is drawn as a chip.
  - On scroll-in they fade and rise 8 px with `stageSlide`.
  - Tapping a label opens the node sheet scrolled to that card.
- **`fx` becomes the node's motion glyph.** Each of the 15 effects is a small original SVG loop on the current node in place of the bobbing illustration:
  - `gas`/`gascloud`: drifting puffs;
  - `fan`: a turning rotor;
  - `clock`: a sweeping hand;
  - `prohibit`: a stamp that presses down with `tactilePress`;
  - `rooffall`: three pebbles dropping;
  - `register`: a page flip;
  - `hierarchy`: three boxes linking;
  - `accident`: a warning triangle pulse;
  - `welfare`: a cup steaming;
  - `tape`: a measuring tape running out;
  - `spray`: a nozzle arc;
  - `leak`: a drip;
  - `mineLine`: a headframe outline drawing itself;
  - `action`: a tick drawing.

  Each glyph:
  - uses at most two tones of the family (§8);
  - runs for 1.2 s, then waits for 4 s;
  - stops under reduced motion, falling back to a static frame.
- **Done stops "stamp".** On return from a completed stop, the pedestal flips to Done with a `tactilePress` scale of 0.9 → 1, and a seal mark (lucide `Stamp`) lands on it. Under reduced motion it changes with `fadeQuick` only.
- **The node sheet** (§5.9) shows:
  - the eyebrow "REG 111–112 · 7 SCREENS · ~5 MIN";
  - the title;
  - the first card's cite chips;
  - a numbers strip preview (the first card's `n`);
  - one button (Start / Review / locked pill);
  - a ghost "Read the law" row.
- **The `cam` field is not used.** STRATA's board is a vertical scroll, not a camera map, and §5.8 governs.

**What stays the same:** the §5.8 top bar, the dark bottom glow, scroll-to-current, the 44 px targets and the 640 px column on desktop. No new colours: teal and orange tokens already exist. No new dependencies (framer-motion and SVG only; no Rive).

---

## 4. Storage

**A new store, `strata-law-v1`, version 1** (`src/lib/lawStore.ts`, zustand `persist`, the same pattern as `strata-reports`):
```ts
{ stops: Record<stopId, LessonRecord>; attempts: Record<stopId, number>;
  srs: Record<key, SrsItem>;            // key `law:${stopId}@${screen}`, lessonId = stopId, stageIndex = 0
  drill: Record<key, SrsItem>;          // numbers-drill items (17B3), key `drill:${stopId}#${card}.${k}`
  lastBook: LawBookId | null; exams: LawExamAttempt[] }
```
- `strata-progress-v1` (v2) and `strata-prefs` (v1) are not changed, and neither are the sync schema 2 or `KEYS`.
- **Warmup** builds its queue from both stores:
  - the main `srs` due items, as now;
  - `useLaw.srs` and `useLaw.drill` due items, tagged `source: "law"`.

  A law item replays its check screen through ConceptFlow from `lawFlow(stop)`. A result goes to `useLaw.reviewResult` and a miss to `useLaw.recordMiss`.
- **Home** shows a "Law" row on the current-unit card only when the law store has stops in progress. It reads `useLaw`, never writes.
- **Writes stay inside `LessonPlayer`** (CLAUDE.md "Do not touch"). `LessonPlayer` gains a `law` mode: `lessonId = stopId` plus `flow = lawFlow(stop)`, and its progress calls go to `useLaw` in that mode. There is no second player and no fork.
- **Inspector:** in a sandbox law run `LessonPlayer` writes nothing, the same rule as now. Gate 7 is extended to compare `strata-law-v1` too.

**Things that would touch the main store** (all need an answer, **Q6–Q8**):
1. **XP and streak.** Finishing a law stop would call the existing `addXp` (→ `touchStreak`), which writes `xp`, `xpByDay`, `streak` and `lastActiveDay` in `strata-progress-v1`. No field or shape changes, only values. Without it, law study never counts toward the streak.
2. **Hearts.** `loseHeart` increments `heartsLost` in the main store.
3. **Legislation exam attempts.** `recordExam` appends to the main `exams[]`, with `byUnit` keys like `law-cmr`. The proposal keeps them in `useLaw.exams` instead, which needs no main-store write.
4. **Backup/restore.** The export (schema 2) covers only the main store, so law progress would not be backed up. Options:
   - (a) a separate "Law progress" export and import in the Backup sheet (a new file type, `app: "strata-law"`, schema 1), with schema 2 untouched;
   - (b) wait for an owner-approved schema 3.

---

## 5. No importer (owner decision, 2026-11-29)
Code Underground only ran as a Claude artifact and a local HTML file, never on a website, so its `localStorage` (`cu-v3`, `cu-practice`, `osh-tour-v2`) is on a different origin and cannot be read by STRATA. The owner starts the law books from the first stop. The importer is dropped from the ROADMAP's Phase 17 B list (done in this run). Nothing in STRATA reads the `cu-*` keys (§1.7).

---

## 6. Trust: the cards are the owner's paraphrases

Three scripted checks run in `npm run validate` from 17A, as **warnings with a full list**. Structure stays a hard error:

1. **Cite resolution:**
   - every card's `s` parses to one or more section, reg or rule numbers, or a `texts.extra` key;
   - each must exist in `texts`;
   - today 4 cards don't resolve: "Elsewhere in the Code", "Status today", and 2 × "G.S.R. 640(E)".
   - Unresolved cites are listed; the screen shows the cite as written and has no "Read the law" link.
2. **Numbers check:**
   - extract every number from the card's `p` and from each `n` value and label;
   - normalise (Indian digit grouping, "forty-eight" → 48, "half" → 0.5, "lakh");
   - each must appear in the cited section's text, or in the cite itself (e.g. "28" in "rule 28").
   - Prototype result: **56 cards** have at least one number not found: osh 29, cmr 20, rules 7. Examples:
     - `osh-safety-committees…` s.22(2) "250";
     - `cmr-mine-boundaries` reg 121 "4.8, 9.75, 60";
     - `rules-mine-medicals-and-housing` rule 60 "109, 121".
   - Many are derived values: 9.75 = half of 19.5, and "10,001" restates "exceeding 10,000". Some may be real errors.
   - The list goes to `docs/law-check/<book>.md` (generated, committed). Nothing is auto-fixed. The owner decides per card: keep, or drop the card (rewording is not an option).
   - The same check runs on `w` (the explanations) as a second list.
3. **Gazette verbatim check:** the §1.5 search, listing non-verbatim `texts` paragraphs.

**Fact-checker sample (17A, after extraction):**
- 10 stops per sourced book (30 in all), stratified by chapter;
- the agent compares each card, situation and check against the cited section text in `sources/*.txt`;
- verdicts CORRECT / PARTLY / WRONG; findings in `docs/law-check/<book>.md`.
- Any WRONG card is listed for the owner, not edited. If the WRONG rate in a book exceeds 5 %, 17B1 waits for owner direction on that book.

**References:** `src/content/references.ts` gains three Tier 1 refs (`gazette-osh-2020`, `gazette-cmr-2017`, `gazette-osh-rules-2026`), each with its Gazette number and date from `sources/`. Every law screen's `src` is its book's ref.
- Law flows do **not** get `research/<stop>.md` files. That would be 226 files written from the same Gazette. `docs/law-check/` is their trust record instead (Q12).
- `research/` stays Phase 16 territory.

---

## 7. Mines Act and superseded-law citations (for the statute gate; nothing applied)

`grep -rn "Mines Act" src/` finds **11 lines**. None are in `src/content/flows/`. Three more lines name the superseded Mines Rules 1955 and the Mines Rescue Rules 1985 (marked †).

| # | file:line | Now says | Proposed replacement | Source |
|---|---|---|---|---|
| M1 | `src/content/statutes.ts:191` (`act-17-18`, citation) | "Mines Act 1952, Secs. 17 & 18 (now consolidated in the OSH&WC Code 2020)" | "OSH Code 2020, s. 67 (sole manager; manager responsible for overall management, control, supervision and direction) and s. 7 (owner and agent jointly and severally responsible)". Rule text: "Every mine is under a sole qualified manager appointed by the owner or agent (s. 67(1)); the manager is responsible for overall management, control, supervision and direction (s. 67(2)); owner and agent are jointly and severally responsible for compliance provisions (s. 7(1))." | OSH Code 2020 ss. 7, 67 (`sources/OSH Code 2020.txt`) |
| M2 | `statutes.ts:198` (`act-22-23`) | "Mines Act 1952, Secs. 22 & 23" | "OSH Code 2020, s. 38(1)(B) (Inspector-cum-Facilitator may prohibit work where there is urgent and immediate danger to life or safety in a mine) and s. 10 (notice of accidents causing death or ≥ 48 h disability), with OSH (Central) Rules 2026, rule 7 (notice of accidents and dangerous occurrences)". | OSH Code ss. 10, 38; Rules 2026 r. 7 |
| M3 | `statutes.ts:205` (`act-hours`, citation) | "Mines Act 1952, Secs. 28, 30, 31, 40" | "OSH Code 2020, ss. 25(1) and 70; OSH (Central) Rules 2026, rule 64(1)". New rule text: "≤ 8 h in a day (Code s. 25(1)(a)); below-ground hours as notified by the Central Government (s. 25(1) proviso); ≤ 48 h in a week (Rules r. 64(1)); no person below 18 works in a mine; apprentices/trainees ≥ 16 under supervision (s. 70)." **Open point:** the Mines Act's "9 h/day above ground" has no OSH-regime equivalent in `sources/` (the Code sets 8 h for every worker), and the below-ground daily limit is "as notified", with no notification in `sources/`. Proposed: drop "9 h above ground"; say "below ground: as notified by the Central Government". | as above |
| M4 | `statutes.ts:207` (`act-hours`, q) | "…below ground under the Mines Act 1952" / "Sec. 31: 8 hours…" | Rewrite the question around what the sources state: "Under the OSH (Central) Rules 2026, the weekly limit on working hours is: 40 / 44 / 48 / 54 h" → 48 h, rule 64(1). | Rules 2026 r. 64(1) |
| M5 | `src/content/units/u10.ts:25` | "The Mines Act 1952 sets principles; the Mines Rules 1955† cover health, welfare and hours; CMR 2017 and MMR 1961 carry the technical safety regulations…" | "The OSH Code 2020 (Act 37 of 2020, which repealed the Mines Act 1952) sets principles; the OSH (Central) Rules 2026 cover registration, notices, health, welfare, hours and rescue; CMR 2017 and MMR 1961 carry the technical safety regulations and continue under the Code (s. 143); DGMS circulars add guidance." | OSH Code s. 143; Rules 2026 (G.S.R. 345(E)) |
| M6 | `u10.ts:30` (hotspot "Acts / Code") | "Mines Act 1952 and the OSH&WC Code 2020: …" | "OSH Code 2020: definitions, duties, inspection powers (an Inspector-cum-Facilitator may prohibit work in urgent and immediate danger), notices of accidents, hours and age limits." | ss. 10, 25, 38, 70 |
| M7 | `u10.ts:38` (drawer "Hours and age (Mines Act)?") | "48/week; 9 h above, 8 h below; no one under 18…" | q: "Hours and age (OSH Code)?"; a: "At most 8 hours a day (s. 25) and 48 a week (Rules r. 64); below-ground hours as notified by the Centre; no one under 18 in any mine, apprentices/trainees of 16+ under supervision excepted (s. 70)." | as M3 |
| M8 | `u10.ts:43` (codex bullets, 3 lines) | "Mines Act 1952 → OSH&WC Code 2020", "Mines Rules 1955†: health, welfare, hours", "Mines Rescue Rules 1985†; Vocational Training Rules†", "Hours: 48/week; 9 h/day above…" | "Mines Act 1952 → OSH Code 2020 (repealed by s. 143)", "OSH (Central) Rules 2026: registration, notices, health, welfare, hours, rescue, training", "Rescue and vocational training now in the 2026 Rules (Part IV Mines: rescue; vocational training)", "Hours: ≤ 8 h/day, ≤ 48 h/week; below ground as notified; no one under 18" | Code s. 143; Rules 2026 |
| M9 | `u10.ts:45` (tags) | `"Mines Act"` | `"OSH Code"` | — |
| M10 | `src/components/cards/RapidStatutorySwipeCard.tsx:94` (disclaimer) | "…provisions of the Mines Act 1952, CMR 2017, MMR 1961 and allied rules…" | "…provisions of the OSH Code 2020, the OSH (Central) Rules 2026, CMR 2017, MMR 1961 and allied rules…" | — |
| M11 | `src/components/pages/Profile.tsx:197` (about text) | "…Mines Act 1952, Mines Rules 1955†, CMR 2017, MMR 1961, Mines Rescue Rules 1985†, CEA…, and the transition to the OSH&WC Code 2020" | "…the OSH Code 2020 and OSH (Central) Rules 2026 (which replaced the Mines Act 1952, Mines Rules 1955, Mines Rescue Rules 1985 and MVTR 1966), CMR 2017, MMR 1961, CEA safety regulations and DGMS circulars…" | Sources policy (CLAUDE.md) |
| M12† | `u10.ts:475` (drawer "Rescue organisation?") | "The Mines Rescue Rules 1985 provide for rescue stations and rescue rooms…" | "The OSH (Central) Rules 2026 provide for rescue stations and rescue rooms (e.g. rule 125: a rescue room at every below-ground mine with > 100 persons below ground and no rescue station within 35 km)…" (this number needs gate entry L2) | Rules 2026 r. 125 |

### 7.1 Not edited, by design
`u10.ts` stage text is also rewritten in 17C, when U10 becomes the overview (stage order and count unchanged). M5–M9 and M12 are applied then, as approved.

### 7.2 New statute-gate entries needed by the law-book tools
| # | old | new | source |
|---|---|---|---|
| L1 | — | Boundary barrier: no working within a distance of the mine boundary equal to half the pillar-centre distance for the depth (4.8 m gallery column) without permission | CMR 2017 reg 121(2). The wording must be checked against `sources/CMR 2017.txt` in 17B3 before approval. |
| L2 | — | Rescue room at every below-ground mine with > 100 persons ordinarily employed below ground and no rescue station within 35 km | Rules 2026 r. 125(1) |
| L3 | — | Assistant managers (underground): 1 above 7,000 t/month up to 10,000 t, +1 per 5,000 t or part above 10,000; > 20,000 t, at least one First Class | G.S.R. 640(E), 16-09-2025: **not in `sources/`**. Cannot be proposed until the Gazette is supplied (Q9). |

**A bigger question (Q2):** CLAUDE.md says flows "may only state statutory numbers that already appear in `statutes.ts`". The law books state hundreds of statutory numbers (every `n` strip). Gating each one would mean hundreds of `statutes.ts` entries. Proposed: law flows are exempt from that one rule, because the numbers check (§6) verifies every number against the Gazette text itself, and any mismatch is listed for the owner. All other flows keep the rule. `statutes.ts` stays the register for STRATA's own lessons and for Tools.

---

## 8. Management book plan for 17D (decided: hidden until sourced)

**Network finding (this run):** no open management textbook is reachable from the session:
- `openstax.org`, `biz.libretexts.org` and `egyankosh.ac.in` do not resolve;
- `ignou.ac.in`, `ocw.mit.edu` and `archive.org` are blocked;
- `nptel.ac.in` answers, but course pages are a JavaScript app, and the storage2 lecture paths return 404.

What is reachable:
- `stacks.cdc.gov` and `www.cdc.gov` (NIOSH and USBM);
- `indiacode.nic.in`;
- `archive.nptel.ac.in` PDFs at known paths (3 are already in `references.ts`);
- everything in `sources/`: OSH Code, Rules 2026, CMR 2017, DGMS circulars 2018–24, G.S.R. 910(E) and the Gazette compilation.

So 17D can source the **General Safety** half now. The **Management theory** half needs either a host allowlisted (Q11) or the owner's private library (Tier 2, `Binayak-Sahu/strata-library`, title + page).

| # | Stop | G.S.R. 910(E) paper (a) lines (`coverage/MAP.md`) | Phase 16 overlap | Proposed source (status today) |
|---|---|---|---|---|
| 1 | mg-what-management-is | FC.a01.1–4 | g-mgmt-org (queued) | Open textbook such as OpenStax *Principles of Management* ch. 2 (**blocked**) or private library |
| 2 | mg-organisation | FC.a01.6–7 | g-mgmt-org | same (**blocked**) |
| 3 | mg-planning-decisions | FC.a01.5, FC.a02.12, FC.a08.8 | g-mgmt-org | same (**blocked**) |
| 4 | mg-personnel | FC.a02.1 | g-mgmt-org | same (**blocked**); training duties: Rules 2026 training chapter (reachable) |
| 5 | mg-motivation | FC.a02.11, FC.a08.7 | g-mgmt-org | open textbook (**blocked**) |
| 6 | mg-leadership-groups | FC.a02.2–4 | g-mgmt-org | open textbook (**blocked**) |
| 7 | mg-industrial-relations | FC.a02.5–10, FC.a08.1–6 (conflict), FC.a14.3 (bipartite/tripartite) | g-mgmt-org | open textbook (**blocked**); tripartite safety conferences: DGMS circulars (reachable, partial) |
| 8 | mg-wages-welfare | — (welfare: FC.a30.1 in part) | — | welfare: OSH Code Ch. VI + Rules 2026 Ch. VI (reachable); incentive plans (Halsey/Rowan): **blocked** |
| 9 | mg-production-planning | FC.a03.2–5 | g-production-mgmt, g-mine-planning | open textbook (**blocked**); NPTEL PDF if a path is found |
| 10 | mg-work-study | FC.a03.1, FC.a03.6 (ergonomics) | g-production-mgmt | **blocked**; ergonomics: NIOSH mining ergonomics publications on stacks.cdc.gov (reachable) |
| 11 | mg-network-analysis | — (no exact line; under planning) | — | **blocked** |
| 12 | mg-operations-research | — | — | **blocked**. Not a paper (a) line: candidate to leave out |
| 13 | mg-capital-budgeting | FC.a04.1–3 | **u9-l1** (exists: capital budgeting, payback, IRR) | link to u9-l1 rather than duplicate |
| 14 | mg-costing-breakeven | FC.a04.4–5 | g-mine-finance (screens in u9-l1) | **blocked** |
| 15 | mg-working-capital-ratios | FC.a04.6–7 | g-mine-finance | **blocked** |
| 16 | mg-materials | FC.a07.1 | g-production-mgmt | **blocked** |
| 17 | mg-eia-emp | FC.a05.1 | g-environment | **blocked** (MoEF/Parivesh hosts blocked); EIA notification not in `sources/` |
| 18 | mg-closure-rr | FC.a05.2–3 | u5-l5 (R&R lines), g-environment, g-tailings-closure | link u5-l5 where it covers; closure: Rules 2026 (1 hit, reachable) |
| 19 | mg-csr-economic | FC.a06.1–2 | g-sustainability | **no source**: CSR is under the Companies Act, not in `sources/`; DMF: MMDR (indiacode.nic.in, reachable) |
| 20 | mg-accident-causes | FC.a09.1–2, FC.a11.1, FC.a11.4, FC.a11.6 | g-accidents-safety (U10, waiting for Phase 17) | NIOSH human-factors / accident-causation publications (stacks.cdc.gov, reachable) |
| 21 | mg-accident-statistics | FC.a11.2–3, FC.a11.5, FC.a11.8, FC.a12.1 | g-accidents-safety | accident reporting: OSH Code s. 10, Rules r. 7–8 (reachable); frequency and severity rate formulas: **no source found** in `sources/` (0 hits) or yet online |
| 22 | mg-risk-assessment-sms | FC.a11.9–10, FC.a13.1, FC.a14.1, FC.a15.1, FC.a16.1 | **u10-l3** (exists: SMP, risk) | link u10-l3; DGMS circulars on SMP and risk assessment (10–11 hits, reachable); CMR SMP regs |
| 23 | mg-mine-gases | FC.a24.1, FC.a26.4 | **u7-l1** (sourced flow) | link u7-l1 |
| 24 | mg-explosions | FC.a25.1 | **u7-l6** (sourced flow) | link u7-l6 |
| 25 | mg-fires-heating | FC.a18.1–4 | **u7-l5** (sourced flow) | link u7-l5 |
| 26 | mg-inundation | FC.a19.1 | g-inrush-water (Phase 16 queue, next in U7) | Phase 16 does it: link when done |
| 27 | mg-rescue-apparatus | FC.a26.1–3, FC.a26.5–7 | u10-l5 (rescue) | Rules 2026 rescue chapter (reachable); NIOSH self-rescuer publications (reachable) |
| 28 | mg-first-aid | FC.a27.1 | u10-l5 (part), g-occupational-health | Rules 2026 r. 54 + annexures (reachable); first-aid technique: **no clinical source reachable yet** |
| 29 | mg-occupational-health | FC.a21.1, FC.a22.1, FC.a28.1, FC.a28.4–5 | g-occupational-health (U10, waiting for Phase 17) | NIOSH (reachable); medical exams: Rules 2026 (reachable); OSH Code Third Schedule (notifiable diseases, in `texts.extra`) |
| 30 | mg-dust-control | FC.a17.1–3, FC.a28.2–3 | **u7-l6** (part), g-occupational-health | NIOSH dust-control handbooks (reachable); CMR respirable dust regs (reachable) |
| 31 | mg-light-heat-sanitation | FC.a29.1–2, FC.a20.1, FC.a30.1 | g-lamps-lighting (Phase 16 queue), u7-l4 (heat, sourced) | lighting: DGMS circulars (reachable); heat: link u7-l4; sanitation: Rules 2026 (reachable) |

**Summary:**
- Link instead of rebuild: 13, 18 (part), 22, 23, 24, 25, 26.
- Sourceable now: 20, 27, 29, 30, 31, and parts of 4, 8, 10, 21, 28.
- **Blocked on a source:** 1–3, 5–7, 9, 11, 12, 14–17, 19, plus the parts of 8, 10 and 21 listed above. That is 14 stops, nearly all of chapters I–VIII.
- Not in the paper (a) syllabus: 12 (operations research) and 11 (network analysis). They stay hidden unless the owner wants them.
- The 19 `CALC` drill generators follow their stops: each formula appears only when its stop is sourced and the formula itself is in the fetched source.

Proposed 17D order: sourceable stops first (20, 21, 22 link, 27, 29, 30, 31, 28), then the links, then the management-theory stops once Q11 is answered. 4–5 stops per run: **17D.1–17D.7**.

---

## 9. Run estimate

| Sub-phase | Model | Fits one window? | Notes |
|---|---|---|---|
| 17A Data | Opus | yes | extractor + split + validator branch + the 3 trust checks + `docs/law-check/` + fact-checker sample (30 stops) |
| **17B1a** Law store + law player | Opus | yes, split | `lawStore.ts`, `lawFlow()`, LessonPlayer law mode, `/law/[book]/[stop]` route, cite chip, numbers strip, Warmup reads law SRS; walk one book end to end |
| **17B1b** Law map | Opus | yes, split | Law tab, Law Path, book boards (§5.8 extension), tags, the 15 `fx` glyphs, stamp, node sheet, offline gate 8 |
| 17B2 Law Library | Sonnet | yes | Codex "Law" tab, chapter index, search over 3 books (prebuilt index at build), glossary tap-to-define, mine-lens filter (`m`), deep links, source line per book |
| 17B3 Practice | Sonnet | yes | numbers-strip drill → law SRS; Tools additions (pillar barrier after L1; AM calculator only once G.S.R. 640(E) is supplied); Legislation paper (law qs only, own store, existing modes untouched) |
| 17C Statutes + U10 | Opus | yes | apply the approved M1–M12/L-entries; U10 overview with links (stages kept) |
| 17D.1–17D.7 Management | Sonnet | 4–5 stops each | ~7 runs; 3–4 of them blocked until Q11 |

---

## 10. Questions for the owner (answer before 17A)

1. **Approve this plan**, including splitting 17B1 into 17B1a (store + player) and 17B1b (map).
2. **Statutory numbers in law flows.** Should law flows be exempt from "flows may only state numbers already in `statutes.ts`"? Each number would be checked against the Gazette text by script, with mismatches listed for you (recommended). The alternative is to gate every number, which means hundreds of entries.
3. **Longest-option rule.** In 85 % of law questions the correct option is the longest one, and rewording is not allowed. Should law flows be exempt from the "longest-correct ≤ 40 %" check (slot shuffling still applies)? Or would you rather mark the worst items to drop?
4. **Roles.** The law books use about 60 roles ("the contractor", "the welfare officer", "the banksman"…), while STRATA's situation roles are a fixed list of 9. May law situations show the role as written, adding a free-text role to the type for law flows only?
5. **Two OSH situations are over 40 words.** Allow up to 60 words for law situations, or drop those two stops' situations?
6. **XP and streak.** Finishing a law stop would add XP and keep your streak, using the existing `addXp` (values change in `strata-progress-v1`; no field or version change). Allow this? If not, law study earns no XP or streak.
7. **Hearts.** May law flows use the normal heart rule (`heartsLost` counts up in the main store)? The alternative is no hearts in law flows.
8. **Backup.** Law progress lives in a new store, which your current backup (schema 2) does not include. Should 17B1a add a separate "Law progress" backup file (recommended; schema 2 untouched), or leave law progress out of backups for now?
9. **Assistant-manager calculator (the "Reg 30" one).** It needs G.S.R. 640(E) of 16-09-2025, which is not in `sources/`. Can you add that Gazette to `sources/`? Until then the calculator and the 2 cards citing it stay out.
10. **Numbers drill.** All 19 old drill generators are Management formulas, so they stay hidden until 17D sources them. Is it OK that, until then, 17B3's drill uses only the number strips from the law cards?
11. **Management sources.** No open management textbook is reachable here (OpenStax, LibreTexts and eGyanKosh are blocked; NPTEL lecture pages don't load). Options:
    - (a) allow `openstax.org` in the environment (CC BY *Principles of Management*), and confirm it counts as Tier 2 "open academic";
    - (b) supply book pages from your private library;
    - (c) leave the 14 management-theory stops hidden.
12. **Research files.** Law flows would get a generated `docs/law-check/<book>.md` (cite, numbers and verbatim checks plus fact-checker findings) instead of 226 `research/<stop>.md` files. OK?
13. **Statute gate M1–M12 and L1–L2** (§7): approve, change or reject each one. They are applied only in 17C. Specifically for M3: drop the Mines Act's "9 h/day above ground", which has no OSH-regime equivalent in `sources/`?
14. **The mine lens.** Keep the old app's "mine lens" (cards flagged mine-specific) as a filter in the Law Library?
