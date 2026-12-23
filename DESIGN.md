# STRATA — DESIGN.md (v3)

**Changelog**
- **v3 (2026-11-28, Phase 15.5-v3a):** the Brilliant system. Colour per unit family (5 families), illustrations, thick visible ledges, minimal diagram language, KaTeX maths, no monospace in chrome. Merged from `DESIGN_v3.md`; v3 won every conflict. Bink approved 4 contrast fixes the same day (§2.2b). The 15.5f (v2.1) values are superseded (Appendix A). **Rollout:** 15.5-v3b moved the chrome to `:root` (font, neutrals, edges and 6 px ledges, buttons, cards, tiles, stat pills, course-tab style, tab bar, unit-family plumbing, KaTeX formulas, number typography). Home/Path layout (v3c), sims, illustrations and lesson content still follow the v2 layout.
- v2.1 (2026-11-27, Phase 15.5f): dark depth tokens, `--ledge`, stratum colours, the two-theme sim plate. Superseded by v3 (Appendix A).
- v2 (2026-11-26, Phase 15.5a–e): neutral canvas, ledged controls, feedback sheet, node path.

The design system for the whole app: every screen, every phase, every new feature. Any UI change follows this file; where it and older notes (PROJECT_CONTEXT.md §6.5) disagree, this file wins. To change the system, change this file first, then the code.

Reference: Brilliant (Android, dark and light, Nov 2026), measured from screenshots at 390 pt wide. We copy its **system**: sizes, ledges, colour logic, layout, diagram language. We never copy its **assets**: illustrations, Koji, fonts (CoFo Sans and Roobert are commercial), copy text or Rive files.

**New screens and features** (law track, Law Library, exam layout, anything later) are built from the components in §5. If something needed is missing, add it to §5 (tokens, states, spacing) before building it.

Stack facts: Next.js 15 static export, Tailwind v4 (`@theme inline` in `src/app/globals.css`), `framer-motion` 14 (do NOT add `motion`), `lucide-react` icons. Fonts and maths are bundled from npm (§3, §7b); nothing loads from a CDN.

---

## 1. Principles (read these before every change)

1. **The canvas is the page.** Lesson prose, questions and diagrams sit directly on the canvas. Cards are only for things you tap or that must read as one object (course cards, level card, answer tiles, sentence box, popovers, the sim stage).
2. **One idea per screen.** One heading or sentence, one visual, one primary button. Everything else is hidden behind a tap.
3. **Borders and ledges, not shadows.** Depth comes from a 2 px border and a thicker bottom edge (the "ledge"). No glows, no blur, no drop shadows on cards.
4. **Colour per course, plus colour for meaning (v3).** Each unit belongs to one hue family (§2.2). That hue fills the Start button, the "LEVEL n" eyebrow, the selected course tab, the node ring and a faint glow at the top of the page. Neutrals have zero hue. Right/wrong, done and progress keep `success`/`danger`; hearts and streak keep `energy`.
5. **Nothing jumps.** Feedback slides over a reserved space; content never reflows when a verdict appears.

### 1b. What makes Brilliant feel alive (and what v2 got wrong)
1. **Colour per course, not colour by meaning only.** v2 kept every surface grey, so the app looked flat.
2. **An illustration on every course card.** Chunky, flat, 3-tone isometric objects (§5.5). The illustration carries the life; the chrome stays quiet.
3. **Thick, visible ledges.** In dark mode the card border and ledge are *lighter* than the card face, so cards look like physical keys. v2's ledge (`#2E2E2E` on `#1C1C1C`) was nearly invisible.
4. **Diagrams are minimal.** Thin ink lines, small dots, flat fills, real maths typesetting and lots of air. No grid paper, textures or gradients.
5. **One typeface, no monospace in the chrome.** Numbers use tabular figures of the UI font.

---

## 2. Colour

Implement as CSS variables. Sandbox: `.ds3` / `.ds3[data-theme="dark"]` in `src/components/ds/v3/v3.css`. Production: `:root` / `:root.dark` in `src/app/globals.css` once v3 rolls out.

### 2.1 Neutrals

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FFFFFF` | `#141414` | page canvas |
| `--surface` | `#FFFFFF` | `#1E1E1E` | card face |
| `--surface-2` | `#F4F4F4` | `#262626` | sheets, active tab pill, track, locked node |
| `--edge` | `#E3E3E3` | `#333333` | card/tile/pill border **and** ledge |
| `--edge-strong` | `#D0D0D0` | `#3D3D3D` | inputs, unselected chips |
| `--text` | `#141414` | `#F5F5F5` | primary |
| `--text-2` | `#5C5C5C` | `#A6A6A6` | secondary, locked lesson title |
| `--text-3` | `#6F6F6F` (v3 draft `#737373`, §2.2b) | `#8C8C8C` | eyebrows ("GR 8–9" style), captions |

Contrast (measured 2026-11-28): `--text-3` is ≥ 4.57:1 on `--bg`, `--surface` and `--surface-2` in light, and ≥ 4.50:1 in dark (`#8C8C8C` on `#262626` is 4.50, the tightest pair; do not darken `--surface-2` dark). `--edge`/`--edge-strong` are for borders only, never text.

The v2 neutral ramp (`--n-50 … --n-950`) and the Tailwind aliases stay as they are in production until rollout; v3 only renames `--line` → `--edge` and `--line-strong` → `--edge-strong`, and drops `--ledge` (the ledge is now `--edge`).

### 2.2 Unit hue families (Brilliant-style course colour)

Five families, each with these tones:
- `face` fills buttons.
- `ledge` is the button's bottom edge.
- `ink` (v3, §2.2b) is unit-hue **text and rings on the canvas**: the "LEVEL n" eyebrow, current-node ring, sim handle ring, selected-tab border and indicator bar, active page dot.
- `deep`/`mid`/`light` are the illustration and diagram tones.
- `glow` is the page-top atmosphere (dark only, fades to `--bg` over 280 px).

| Family | face | ledge | text on face | ink light / dark | deep | mid | light | glow (dark) | tab tint (dark / light) |
|---|---|---|---|---|---|---|---|---|---|
| `blue` | `#4568F5` | `#3451C9` | `#FFFFFF` | `#2E46C2` / `#6B87F7` | `#2E46C2` | `#4C6EF5` | `#AAB9FF` | `#0D1A45` | `#0E1636` / `#EEF1FF` |
| `yellow` | `#F6C22C` | `#C7960C` | `#3A2C00` | `#8E6A08` / `#F6C22C` | `#B88A0A` | `#F6C22C` | `#FCE38A` | `#2E2306` | `#2B2205` / `#FFF7DA` |
| `purple` | `#8E49FF` | `#7136D9` | `#FFFFFF` | `#6A3FD0` / `#A770FF` | `#6A3FD0` | `#9A5CFF` | `#CDB6FF` | `#231340` | `#1F1236` / `#F3EDFF` |
| `orange` | `#F28A2E` | `#C2621A` | `#2E1600` | `#AE5410` / `#F28A2E` | `#C25E12` | `#F28A2E` | `#FFC08A` | `#2E1708` | `#2A1508` / `#FFF1E6` |
| `teal` | `#1FB5A3` | `#13877A` | `#002B26` | `#0E7C6F` / `#1FB5A3` | `#0E7C6F` | `#1FB5A3` | `#8FE3D8` | `#06261F` | `#062521` / `#E6F8F5` |

Unit → family (default; change here, never in code; the sandbox mirrors it in `src/components/ds/v3/tokens.ts`):

| Unit | Family | Unit | Family |
|---|---|---|---|
| U0 Orientation | blue | U6 Underground methods | purple |
| U1 Geology | orange | U7 Ventilation | teal |
| U2 Development | purple | U8 Survey & machinery | blue |
| U3 Rock mechanics | blue | U9 Management | orange |
| U4 Blasting | yellow | U10 Law & rescue | teal |
| U5 Opencast | yellow | | |

### 2.2b Contrast fixes to the v3 draft (Bink, 2026-11-28)

The v3 draft failed the text 4.5:1 / icon-and-handle 3:1 rule in these places. Bink chose these fixes:

| Problem in the draft | Fix | Result |
|---|---|---|
| Unit `face` as text/ring on the light canvas: yellow 1.66, orange 2.49, teal 2.56, purple 3.93, blue 4.32. Dark: blue 4.26 on `#141414` | new `ink` tone per family (table above) | light ink ≥ 4.53 on `--bg`, `--surface-2` and the tab tint; dark ink ≥ 4.62 on `--bg`, `--surface`, `--surface-2`, glow and tab tint |
| White text on blue `#4C6EF5` (4.32) and purple `#9A5CFF` (3.93) | button faces darkened: blue `#4568F5`, purple `#8E49FF` (same hue) | 4.61 / 4.62 |
| White text on `success` `#22C55E` (2.28) and `danger` `#EF4444` (3.76) | text on both faces is `#141414` | 8.08 / 4.90 |
| Green progress fill on the light track (2.07) | light-mode progress fill `#15803D` (the success ledge); dark keeps `#22C55E` | 4.56 / 6.64 |
| `--text-3` light `#737373` on `--surface-2` (4.31) | `#6F6F6F` | 4.57 |

The illustration `mid` tones keep the draft values (they are never text).

### 2.3 State colours (unchanged meaning)

| Tone | Face | Ledge | Text on face | Tint bg (light / dark) | Tint text (light / dark) |
|---|---|---|---|---|---|
| `success` | `#22C55E` | `#15803D` | `#141414` | `#DCFCE7` / `#0F2E1A` | `#15803D` / `#4ADE80` |
| `danger` | `#EF4444` | `#B91C1C` | `#141414` | `#FEE2E2` / `#3A1215` | `#B91C1C` / `#F87171` |
| `energy` | `#F5B417` | `#B47F06` (dark `#9C6E05`) | `#2A1E00` | `#FEF6DC` / `#2E2508` | `#92600A` / `#F5C84A` |
| `ink` (neutral CTA) | light `#141414` / dark `#D4D4D4` | `#000000` / `#949494` | `#FFFFFF` / `#141414` | — | — |

- `success` and `danger` are only for right/wrong, done ticks and the progress fill (light `#15803D`, dark `#22C55E`, §2.2b). Never use them as a unit hue.
- `energy` amber is for streak and hearts only.
- Tints and tint text are unchanged from v2.
- Focus ring: 3 px of the current unit's `ink` at 60 % opacity, 3 px offset. Outside a unit, use blue `ink`.

### 2.4 Removed (v2/v2.1)

- The 11 stratum colours (replaced by the 5 families).
- The light "daylight lightbox" sim plate, the v2.1 two-theme plate and its `--plate-*` / `--mat-*` tokens, grid paper, dot-texture rock fills, gradient strata.
- The JetBrains Mono UI numbers.
- The underlined text links in app chrome.
- The v2 `action` blue as the one "selected" colour: selection now uses the unit `ink`.
- The dark 1 px card top highlight.
- Also removed in v2 and still banned: `.studio-bg`, card shadows, `surface-sticky` blur, navy neutrals.

---

## 3. Typography

**UI font:** chosen by a bake-off in `/design-system` among **Figtree**, **Onest** and the current Plus Jakarta Sans. All three are OFL, installed from `@fontsource-variable/*`, bundled and work offline. Pick the one closest to Brilliant at weight 700–800. No commercial fonts.
- **Winner: Figtree** (the v3a recommendation; applied app-wide in 15.5-v3b). It is one token, `--font-sans` in `globals.css`, so changing the pick is a one-line edit. Onest and Plus Jakarta Sans remain only for the sandbox bake-off.

**Maths:** KaTeX (MIT), bundled locally (`katex` npm package and its CSS/fonts, no CDN). All formulas (`σv = ρgH`, `tan α = tan δ · sin β`) render as typeset maths, never as monospace strings.

**Numbers:** `font-variant-numeric: tabular-nums` of the UI font. Monospace only inside code-like content (none today).

**Units:** a thin no-break space (U+202F) between a number and its unit (`85 °C`, `0 XP`, `−40 m`), and a real minus sign `−` (U+2212). (v2.1 used U+2009; v3 wins.)

Sentence case everywhere; uppercase only for eyebrows.

| Style | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| `hero` | 30 / 36 | 800 | −0.015em | Home unit title ("Solving Equations" size), centred |
| `display` | 28 / 34 | 800 | −0.01em | stage/sim titles, max 2 lines, then `title` |
| `title` | 24 / 30 | 700 | −0.005em | question prompt |
| `card-title` | 19 / 25 | 700 | 0 | course-list card title, node-list current lesson |
| `body` | 18 / 28 | 400 | 0 | lesson prose |
| `body-lg` | 20 / 32 | 500 | 0 | sentence-completion text, tile text (kept from v2) |
| `secondary` | 16 / 24 | 400 | 0 | under-titles, locked lesson title (`--text-2`, weight 500) |
| `eyebrow` | 14 / 18 (v3 draft 13 / 16, §3b) | 800 | 0.06em, caps | "LEVEL 1" (unit `ink`), "UNIT 4 · BLASTING" (`--text-3`) |
| `button` | 18 / 24 | 700 | 0 | buttons |
| `stat` | 20 / 24 | 800 | 0 | top stat pills |
| `label` | 14 / 20 | 600 | 0 | chips, readout labels (kept from v2) |
| `tab` | 13 / 16 | 600, active 800 | 0 | bottom tabs, course tabs |
| `readout` | 17 / 24 | 700 tabular | 0 | live sim values (UI font, not mono) |

**Minimum on-screen text:** 14 px. The only exception is `tab` at 13 px. SVG text in sims follows §5.6 (≥ 14 px as rendered at 390 px wide).

**Long titles:** a sim or lesson title that would wrap past 2 lines at 390 px uses `title`, not `display`.

### 3b. Change to the v3 draft
The draft eyebrow was 13 / 16, but the draft's own Never List bans text under 14 px except tabs. The eyebrow stays at **14 / 18**, as v2 raised it in 15.5b.

---

## 4. Shape, spacing, depth

- 4 px grid; steps 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Screen side padding 24 px. Max content width 640 px, centred.
- **Card:** radius 28, border 2 px `--edge`, **bottom ledge 6 px `--edge`** (`border-bottom-width: 6px`), padding 24. No shadow, no inner highlight.
- **Tile / course tab:** radius 18, border 2 px `--edge`, ledge 4 px.
- **Pill (stat, chip):** radius 9999, border 2 px `--edge`, height 48.
- **Button:** pill, height 56, face = unit `face` (or `success`, or `ink` for neutral), `box-shadow: 0 5px 0 <ledge>`. Press: `translateY(5px)`, shadow 0, `tactilePress`.
- **Pressable cards** press the same way: translateY(4px) and ledge 6→2 px (the outer box keeps its height, so nothing below moves).
- **Spine:** 4 px `--edge` vertical line centred between stacked course cards, 24 px gap.
- **Page glow (dark only):** `linear-gradient(to bottom, <glow> 0, var(--bg) 280px)` behind the top of Path and unit pages, in the current unit's family.
- Vertical rhythm (kept from v2): top bar → first heading 32; heading → visual 32; visual → next text 32; paragraph gap 16.
- Footer padding: 16 px sides, 12 px top, 16 px + `env(safe-area-inset-bottom)` bottom.
- Touch targets ≥ 44×44 px on coarse pointers.

---

## 5. Components

### 5.1 Buttons (`.btn-3d`, keep the class, restyle)
- Size and press: §4. Full width in the footer.
- Tone map:

| Tone | Face | Use |
|---|---|---|
| `unit` | current unit `face` | primary actions on Home/Path/unit screens; inside a lesson, "Check" when an answer is ready |
| `success` | `success` | "Continue" after correct |
| `ink` | `ink` | read-only "Continue", "Try again" |
| `ghost` | `--surface`, 2 px `--edge-strong` border, ledge `--edge-strong`, text `--text` | secondary actions ("Why?", "Hint") |

- `tone-tech` maps to `unit`. `tone-safe` maps to `success`, `tone-crit` to `danger`, `tone-hazard` to `energy`.
- Disabled: face `--surface-2`, ledge none, text `--text-3`.
- Which tone when:

| State | Button |
|---|---|
| Read-only screen | `ink` "Continue" |
| Answer pending | disabled "Check" |
| Answer ready | `unit` "Check" |
| After correct | `success` "Continue" |
| After wrong | compact `danger`-tint strip (§5.9): "Not quite" + the reason for the tapped option, no button. Tap another option directly, then Check (the miss still goes to Warmup review; hearts rules unchanged) |
| Start a lesson or level | `unit` "Start" |

- One filled button per screen. Secondary actions are `ghost` pills.

### 5.1b Top stat bar (v3)
- Height 56, no border.
- Left: the streak pill (number + flame icon in `energy`). Right: the XP pill and the hearts pill. Each is a 48 px pill (§4).
- Icons are lucide, 24 px, filled where Brilliant's are solid.
- **v3c.1:** the bar holds exactly four things on phones: streak pill, XP pill, sound, avatar. The Inspector key, the report flag (Inspector Mode only) and the theme switch live in the avatar menu with unchanged behaviour; the avatar shows a small `energy` dot while Inspector Mode is on. Desktop (md+) adds the logo and the section nav.
- **Chrome never takes the unit hue.** Stat pills, the XP icon, the avatar and the tab bar stay neutral (`.chrome` restates the `--u-*` / `--action*` tokens as neutrals). Unit hue appears only below the top bar. The streak flame keeps `energy` (a state colour, not a unit hue).

### 5.2 Home: "current unit" screen (v3, Brilliant Home)
Top to bottom:
1. The stat bar.
2. Unit title (`hero`, centred, 32 px below the bar).
3. `LEVEL n` eyebrow in the unit `ink`, centred, 24 px below. In STRATA a level is a group of 4–6 lessons inside a unit.
   - **Levels are derived, never stored** (`src/lib/levels.ts`, 15.5-v3c): a unit with n lessons gets ceil(n / 6) levels, as even as possible, bigger first (7 → 4 + 3). The boss exam does not count toward the size and closes the last level. **Exception (Bink, 2026-11-28):** U0 had 1 lesson and stayed one short level (since Phase 21 it has 9 lessons and follows the rule: 5 + 4). 4 + 3 for the 7-lesson units (U3, U7) was also Bink's choice.
   - Home's LEVEL n is the level of the unit's current lesson (the last level once the unit is complete).
4. A unit illustration carousel:
   - a 200×200 illustration, with neighbours peeking at ±70 % off-screen;
   - 5 page dots (8 px, active = unit `ink`);
   - swipe between units.
5. A level card (§4 card) with node rows for the next 2 lessons:
   - each row has a 64 px pedestal node (white disc on a grey ring; current: 4 px unit `ink` ring);
   - the title is `card-title` when current, `secondary` when locked;
   - a 32 px grey status dot sits on the right.
6. The full-width Start button in the unit `face`.
7. Under the card, one row of two ghost pills (`btn-sm`, same height, so nothing moves): "Board" (lucide `Map`, opens §5.8) and "All lessons" (opens §5.3).

**No mascot.** The current node shows the unit icon on its pedestal instead of Koji.

#### 5.2 rules: no layout shift (v3c.1, 2026-11-28)
1. **Short titles.** Home and the Path header show `unit.shortTitle` (≤ 20 characters, ≤ 2 lines at `hero`). The full `unit.title` is the Path header subtitle (`secondary`, under the hero). `shortTitle` lives in unit metadata only.
2. **Fixed geometry.**
   - The title box reserves exactly 2 lines (72 px at `hero`), `text-wrap: balance`, no ellipsis.
   - The level card always has 2 rows (at the end of a unit, its last two). Each row is 64 px; row titles clamp to 2 lines.
   - Every image has a fixed width and height. The illustration is a square that flexes 140–200 px with the viewport height (`--home-art`), so at 390×844 the Start button is fully visible above the tab bar without scrolling. It is set by the viewport, never animated.
3. **Carousel.**
   - Native scroll-snap (`x mandatory`, `scroll-snap-stop: always`), so the art tracks the finger. Only the illustration track moves.
   - **Live, not on settle (v3f.1, Bink 2026-11-28: waiting for the snap felt slow on Android):** the shown unit is the slot nearest the track centre, read on every scroll frame (rAF). As soon as the track passes halfway to a neighbour, the title, LEVEL, level card and the button row crossfade: opacity only, 120 ms. `scrollend` (or 120 ms after the last scroll event) only confirms the final slot.
   - The glow is two stacked layers crossfading over 200 ms.
   - Animate only `transform` and `opacity`, never size or position. Page dots are keyed by slot, so no dot moves; only the active colour changes.
   - Reduced motion: dot and neighbour taps jump the track instantly; the text still crossfades.
   - Neighbour units (±1) are mounted ahead of time (opacity 0, inert) and every illustration loads eagerly, so nothing loads after a swipe.
4. **Typography.** Titles are drawn with U+2011 non-breaking hyphens (`nbh()` in `src/lib/typo.ts`); stored content keeps ASCII hyphens.
5. **Status dots.** 32 px, `#D0D0D0` in light and `#4A4A4A` in dark; done = the `success` disc with a check.
6. **Check:** a 390×844 trace swiping U0 → U4 must show CLS 0, and no element other than the illustration track and the faded text may move.

### 5.3 Path: course list (v3, Brilliant Courses)
- **Unit tabs:** a horizontal scroller of 140×96 tiles (§4 tile), each with a 56 px illustration and a `tab` label under it. Selected: 3 px border in the unit `ink`, background = tab tint, and a 4×56 px indicator bar under the label in the unit `ink`.
- **Header:**
  - the selected unit's page glow;
  - an eyebrow (`--text-3`, e.g. "DGMS 1ST CLASS · PAPER B");
  - the unit title (`hero`, left-aligned) and a one-line subtitle (`secondary`);
  - the unit illustration, 120 px, on the right.
- **Lesson cards** (§4 card), joined by the spine:
  - a 96 px illustration on the left;
  - an eyebrow ("LESSON 4.2 · ~6 MIN") and a `card-title`. Time = the lesson's screens × 40 s, rounded to whole minutes (`lessonMinutes`): a concept flow counts its screens + summary, a numeric stage its steps, a crisis its phases, a swipe its cards, any other stage 1;
  - a 6 px progress bar (`success` progress fill, §2.3) when started.

### 5.4 Answer tiles and word-bank chips (`.tile-3d`)
- **Face:** `--surface`, §4 tile shape, padding 12×20.
- **Text:** `body-lg` 600, in `--text`.
- **Selected:** border and ledge in the unit `ink`, background = tab tint.
- **After check:** correct uses `success` face border and ledge on the `success` tint; wrong uses the `danger` equivalents.
- **Word bank:** a `--surface-2` well, radius 28, padding 24. Chips wrap with 16 px gaps, centred.
- **Blank slot** inside a sentence: 2 px dashed `--text-3`, radius 8, min 96×44, inline with the text baseline.

### 5.5 Illustrations (v3; replaces "unit icons")
Every unit, and later every lesson, has an SVG illustration in **one** style:
- Flat isometric-ish (30°), 2–3 objects at most, chunky shapes, corner radius ≥ 6.
- **Three tones per hue:** light = top face, mid = front, deep = side/shadow. The light comes from the top-left.
- One main hue (the unit's family) plus **one** accent hue from another family (Brilliant pairs blue with yellow). Greys `#5E5E5E / #9A9A9A / #D9D9D9` for metal and rock.
- No outlines, no gradients, no text, no faces or people.
- Size: `viewBox 0 0 160 160`, transparent background, reads well at 56 px.
- The same art in both themes.
- Draft subjects:

| Unit | Subject | Unit | Subject |
|---|---|---|---|
| U0 | hard hat + lamp | U6 | longwall shearer drum on a chock |
| U1 | layered rock block with fossil/coal seam | U7 | axial fan with airflow arrows |
| U2 | headframe over a shaft | U8 | total station on a tripod |
| U3 | roof bolts in a rock block | U9 | bar chart on a clipboard |
| U4 | cartridge + detonator | U10 | rescue breathing apparatus + statute book |
| U5 | dragline bucket over a bench | | |

- Claude Code draws a first set to this spec; Bink refines them in Figma. **The `.svg` files are the source of truth** (15.5-v3d): `src/assets/illustrations/u0.svg … u10.svg`, rendered by `UnitIllustration` (`src/assets/illustrations/index.tsx`) as a static image.
  - **Figma round trip:** drag the `.svg` into Figma (or File → Import), edit, then export the 160 × 160 frame as SVG with "Outline text" on and "Include id" off, and save it over the same file name. Keep the frame fill empty (transparent background).
  - `npm run audit:illus` fails on `<text>`, gradients, strokes on filled or closed shapes (outlines), more than 2 hue families (greys excluded) or a viewBox other than `0 0 160 160`; it warns on off-palette colours. `npm run audit:illus -- <folder>` checks a Figma export folder before copying it in.
  - `npm run draw:illus` (scripts/draw-illustrations.ts, drawings in `scripts/illustrations/`) rewrote the first drafts. It only overwrites a file that still carries its draft marker comment, so a Figma-edited file is never replaced unless `--force` is passed.
- Drawn: all 11 units (first drafts, 15.5-v3d; U4 and U7 from 15.5-v3a). The placeholder below stays for future lesson art.
- **Placeholder until a unit has its illustration** (Bink, 2026-11-28: the raw lucide icons looked uneven and their fills broke):
  - it takes the same footprint as a drawn illustration, a rounded tile 72 % of the box in the family `light` tone with a `mid` bottom edge;
  - the unit's lucide icon (`src/content/unitIcons.ts`) sits on it at 40 % of the box, in `deep`, outline only (never filled);
  - the stroke scales with the size, so every unit looks the same weight at 56, 96, 120 and 200 px.
- **Lesson cards until lessons have art:** a 96 px tile with the lesson number ("7.1") in the unit `ink` on the tab tint. The card eyebrow then drops the repeated "LESSON n.m" and shows "6 STAGES". Never repeat the unit illustration on every lesson card.
- **Home carousel:** one strip of every unit's art, moved as a whole. The slot pitch is half the screen width + 40 px, so the centre art is 200 px and each neighbour shows 60 px at the edge. Drag moves the strip with the finger; release snaps one unit with `stageSlide`.

### 5.6 Sim stage (v3, rewritten)
The Brilliant diagram language:
- **Stage:** a §4 card (`--surface`, 2 px edge, 6 px ledge). No separate plate, no grid paper, no textures. Inner padding 12 (v3 draft: the card's 24, see §5.6b). When the objective is met, the border and ledge turn `success` face.
- **Ink:** main lines are 2.5 px `--text` with round caps and joins. Secondary lines are 1.5 px `--text-3`. Axes are thin with small arrowheads.
- **Fills:** the unit family's `light`/`mid`/`deep` plus the three neutral greys.
  - At most **two hue families** per sim, plus `success`/`danger` for state.
  - Rock layers are flat bands of greys and the unit tones.
  - A heat ramp is allowed only when temperature *is* the data.
  - In dark mode, fills keep their light-theme values: flat tones read on `#1E1E1E`, and labels sit outside shapes.
- **Handles:**
  - a 28 px disc with a `--surface` face, a 3 px unit-`ink` ring and a 3 px ledge;
  - the hit area is ≥ 44 px;
  - dragging grows the disc to 32 px (`tactilePress`);
  - while dragging, a value pill (`--text` face, `--bg` text, UI font tabular) shows the parameter.
- **Points:** 8 px dots in `--text`. Highlights get a unit-`ink` ring.
- **Labels:** UI font, ≥ 14 px rendered at 390 px wide, placed outside shapes where possible, `--text-2`.
  - Maths labels use KaTeX (inside `<foreignObject>`).
  - No monospace, and no text below 14 px.
  - Text and lines that must sit on a fill use a fixed `#141414` on `light` tones and `#FFFFFF` on `deep` tones in both themes (≥ 4.5:1). Where a label would hang off a fill, put it inside the fill or use a legend under the diagram in `--text-2`.
- **Objective line** above the stage: lucide `Target` 18 px + `label` text, `success` tint text when met.
- **Readouts** below the stage: plain rows (label `label` `--text-2` left, value `readout` right, 12 px row gap, 1 px `--edge` divider).
  - Show 2 readouts; the rest sit under a ghost "All readouts (n)" disclosure.
  - Which 2: the sim's optional `primary` list, otherwise the first 2.
  - Remove duplicate value chips under the stage when the same value is already in the readouts.
- **Formula:** the stage's formula renders under the stage in KaTeX, `body` size, centred.
- **Codex thumbnails** render the sim with labels hidden (`data-thumb`), never shrunk.
- **Sticky-stage rule (Bink, 2026-11-28; every sim, app-wide).** On phones a sim stage is sticky (pinned under the header) only if the stage plus its controls fit in the viewport at 390×844, minus the sticky top chrome (app header or lesson header) and the bottom chrome (tab bar or lesson action bar). Otherwise it scrolls normally, so no control is ever trapped under a pinned stage. "Its controls" are the open sliders and chips plus the closed "More controls" row; opening that row never unpins the stage. `SimView` measures this at runtime (`data-sticky="on|off"` on the stage wrapper) and re-checks on resize.

### 5.6b Changes to the v3 draft
- **Stage padding 12, not 24.** At 390 px wide the stage is 342 px. 24 px padding would leave 290 px for the diagram, and 14 px labels would then need 19 viewBox units in a 400-wide sim. 12 px leaves 314 px.
- **viewBox per sim.** Redrawn sims may use their own viewBox (the pilots use 400 wide and 260–300 tall) instead of the fixed 400×240. The production `SimDef.render` contract changes only when a sim is converted.

### 5.6c Production rollout (v3e)
- **Frame.** A redrawn sim sets `SimDef.v3.viewH` and draws in `0 0 400 viewH`. The origin and the 400 × 240 box are the legacy frame, so lesson hotspot pins (lesson content) and focus masks still land on what they explain; extra height only adds room below. Features a hotspot names stay under its pin.
- **Stage and grips** are drawn by `SimStage` (`src/components/sim/SimStage.tsx`); legacy sims keep the old plate until converted. The stage carries `data-family` from the sim's own unit, so a sim shown in another unit keeps its colours.
- **Primitives** in `src/components/sim/v3.tsx` (`T` labels ≥ 18 units = 14 px, `Arrow`, `Axes`, `Dot`, `DimLine`, `HeatRamp` with `data-heat`, state fills `OK_LIGHT` / `BAD_LIGHT` / `BAD_PALE`). KaTeX labels use `SvgTex` (`src/components/sim/Tex.tsx`).
- **Formula line.** Working that will not fit as a 14 px label goes in `v3.formula` (KaTeX, centred under the stage, hidden in thumbnails and while predicting).
- **Sim stage titles** use `display` when they fit in 2 lines and `title` otherwise (measured at the current width).
- **Checks.** `npm run audit:sim` (grid paper, ungated gradients and filters, text < 14 px, > 2 hue families, missing golden values, tracker drift), `npm run test:golden` (readouts unchanged), `audit:svg` (per-sim viewBox). Tracker: `docs/sim-redraw.md`.

### 5.6d v3.2 composition rules (Bink, 2026-11-28; applies to every sim, the shared controls and the readouts)
Supersedes §5.6 / §5.6b wherever they differ (stage padding, hue count, readout order).
a) **Composition.** A fixed-aspect viewBox (16:10 default: `0 0 400 250`; taller only when the subject needs it, `viewH` in `SimDef.v3`). 24 px inner padding (24 viewBox units at 400 wide): nothing touches or crosses the stage edge. Scene fills are clipped to an inner radius-12 rect (`<clipPath>`). Always draw context: the host rock as a neutral band, and labels for the key parts (HW/FW, drawpoints, seam, etc.). The subject fills at least 60 % of the stage width. Lesson hotspot pins are content and do not move. **The 24 px inset applies to TEXT only (Bink, 2026-11-28).** Handles, pins and their hit areas may reach the stage edge when that is the control's real range; a pin outside the padded area is no longer a reason for `unsure`. A pin still must not cover a label, an arrowhead, a thick stroke or another pin (`audit:svg`).
b) **Text.** No title text inside the stage; the caption goes above as the objective line. Labels ≥ 14 px with ≥ 8 px clearance from edges and fills. A label sits inside a band only if the band is ≥ 32 px tall; otherwise outside, with a 1.5 px leader line.
c) **Colour.** Unit family tones + neutral greys + at most one accent family. `success` / `danger` only on elements carrying `data-state` (met/unmet, safe/unsafe), never as decoration. The main subject's outline is 2.5 px; everything else is 1.5 px `--text-3` or has no outline.
d) **No echo.** No value text inside the stage that repeats a readout. Readout rows that only echo the selected chip move to "All readouts".
e) **Order.** Objective, stage, controls, 2 key readouts, "All readouts (n)" disclosure.
f) **Text-valued readouts** render as a status pill (tint background, `label` size), never as large coloured text. Numeric values stay in `readout` size with the state colour on the value only.
g) **Dots / particles** must be in a legend or removed.
h) **Formulas** in labels and readout names use inline KaTeX.
- **Shared controls** (`src/components/sim/SimControls.tsx`; no other slider or chip in a sim). `SimSlider`: 8 px pill track `--surface-2`, fill in the unit face, tick dots only for ≤ 6 steps, a 28 px `#F5F5F5` thumb with a 3 px unit-face ring and a 3 px ledge, a 44 px hit area, and a value bubble above the thumb while dragging. `SimChips`: unselected = 2 px `--edge` border; selected = the unit's tab tint with a 2 px unit-face border. No action-blue in sims.
- **Checks.** `npm run audit:sim` (sims marked `done-v2` in `docs/sim-redraw.md`) additionally fails on: a `<text>` outside the 24 px inset; a success/danger fill with no `data-state`; a raw `<input type=range>`, `<input>` or `<button>` in a sim render; stage text equal to a readout value; more hue families than the unit family plus one accent; text under 14 px.

### 5.7 Lesson top bar (kept from v2)
- **Bar:** height 56, bg `--bg`, no border, no blur.
- **Left:** `X` (lucide, 24 px, 44 px target, `--text-2`).
- **Centre:** one progress bar.
  - 10 px tall, pill, track `--surface-2`, `success` progress fill (§2.3), width animated with `stageSlide`.
  - It reads as one bar, with 2 px notches (gaps in `--bg`) at stage boundaries.
  - Tapping a finished section re-opens that stage's recap; each finished section gets a ≥ 44 px tall invisible hit area.
- **Right:** hearts as one pill: lucide `Heart` filled `danger` face 20 px + count `label` 700.
- **⋯ menu:** Notes, Inspector and Sources live in a `MoreHorizontal` button left of the hearts pill, opening the existing sheets. The Notes badge is an 8 px unit-`ink` dot on the ⋯ icon.
- **Inspector mode** keeps its banner: an `energy`-tint strip under the top bar, `label` text.

### 5.8 Unit gameboard (v3f, 2026-11-28)
One unit's lessons as a vertical board of pedestals (route `/unit/<id>/board/`). It opens from a visible ghost pill "Board" (lucide `Map`) on Home (next to "All lessons") and in the Path header (under the counts), and also from the Path title or illustration, tapping the already-selected unit tab, and the Home title / LEVEL n (v3f.1: the hidden taps alone were not discoverable).
- **Top bar** (replaces the §5.1b bar on this route; height 56 + safe area, `--bg`, no border, sticky): a back arrow (lucide `ArrowLeft` 24 px, 44 px target, `--text-2`) and the streak pill on the left, the XP pill on the right, the unit illustration at 48 px in the exact centre. The chrome stays neutral (§5.1b); the illustration is the only colour in it.
- **Level header card**, one per level: a §4 card with a 3 px border and a 6 px ledge in the unit `face` / `ledge`. The `LEVEL n` eyebrow is in the unit hue: `ink`, not `face`, because `face` as text fails 4.5:1 for yellow, orange and teal in light (§2.2b). The level title (`card-title`, `--text`) is centred and reads "Lessons 1.1–1.6" (the level's first and last lesson numbers; no new content field). The card is `position: sticky` directly under the top bar inside its level's section, so it sticks only while that level is on screen (pure CSS, no scroll listener).
- **Nodes:** a vertical zigzag. x offsets from the column centre cycle −96, −32, +96, +32 px (one cycle across the whole board, not per level), 150 px apart. The label sits on the open side (right of a node left of centre, left of a node right of centre), `card-title`, clamped to 4 lines and centred 6 px above the pedestal middle; locked labels use `--text-2`.
- **Pedestal** (`Pedestal`, an SVG, 120×84): an ellipse top face (rx 54, ry 24) over a side band 30 px deep.

| State | Top face | Side band | Mark |
|---|---|---|---|
| Locked | `#9A9A9A` | `#5E5E5E` | lucide `Lock` in `#3A3A3A` on the top face |
| Open (free roam, unlocked but not current) | `#FFFFFF`, 2 px `--edge-strong` rim | unit `mid` | none |
| Current | `#FFFFFF` | unit `mid` | 6 px unit-`face` ring round the top face; the unit illustration (56 px) floats with its centre 56 px above the top-face centre over a soft unit-`face` glow (a radial ellipse, 35 % → 0, no blur filter), bobbing 6 px over 2 s ease-in-out (off under reduced motion) |
| Done | unit `face` | unit `deep` | lucide `Check` on the top face in the family text-on (`#FFFFFF` on blue and purple; the dark text-on on yellow, orange and teal, where white is under 3:1) |

  The pedestal greys and white are fixed in both themes, like illustration greys (§5.5).
- **Boss exam:** the last node of the last level, a trophy token (a 56 px `energy` disc with an `energy` ledge and a lucide `Trophy` in `energy` text-on; locked: `--surface-2` disc, `--edge-strong` ledge, `--text-3` trophy) floating over a pedestal in the boss's state. When the boss is current, the token takes the place of the floating illustration and bobs.
- **Warmup node** after every level: a pedestal with a lucide `Dumbbell`. Locked until every lesson of its level is done (free roam: always open); open = Open pedestal; done for today = Done pedestal. It opens `/warmup` (the global review; no per-level warmup is stored).
- **Bottom glow (dark only):** a `position: fixed` layer behind the content, `linear-gradient(to top, <family glow> 0, transparent 45vh)`. It never scrolls or repaints; it is the board's only gradient besides the current-node glow.
- **Node sheet:** tapping a node opens a bottom sheet (§5.9 sheet face, Radix Dialog, y 100 % → 0 with `feedbackSheet`):
  - an eyebrow ("6 STAGES · ~8 MIN"; boss "BOSS EXAM · …"; warmup "SPACED REVIEW · n DUE");
  - the lesson title in `title`;
  - one full-width button: `unit` "Start" (current or open), `ink` "Review" (done), or for a locked node a disabled pill "Finish Lesson n.m first" (the lesson that unlocks it; warmup "Finish Level n first"). Inspector Mode keeps Path's rule: a locked node offers `ink` "Inspect (not saved)".
- **Scroll-to-current:** a 56 px round ghost button (§5.1 `ghost`, lucide `ArrowUp`/`ArrowDown` toward the node) fixed bottom-left, 16 px from the edge and above the tab bar, shown only while the current node is off screen (IntersectionObserver). On load the board scrolls the current node to the centre once.
- **Levels** are the derived split of §5.2 (`src/lib/levels.ts`); node states use the same `done` / `lessonUnlocked` / `bossUnlocked` / `currentLessonId` rules as Path. No new store.
- **Check:** for a saved mid-progress state, every node's done / current / open / locked state matches the Path card for the same lesson.

### 5.8b Law Path and law boards (Phase 17B1b, 2026-11-29)
The law books (Phase 17) on the map, built from §5.3 and §5.8 with no new colours (plan `docs/PHASE17_PLAN.md` §3).
- **Law tab:** the last course tab of the §5.3 unit scroller, "Law", in the `teal` family, with its own illustration `src/assets/illustrations/law.svg` (an open Gazette with a pick across it; teal + one yellow accent + greys, §5.5 rules; `audit:illus` checks it). It opens the **Law Path** `/law/`. The U10 Path header also carries a ghost pill "Law books" (lucide `Scale`) next to "Board".
- **Law Path** (`/law/`): a 44 px back-arrow icon button to Home (no text link, §8; the unit Path uses the same since 17B1b), the §5.3 header (eyebrow "DGMS 1ST CLASS · PAPER A · LEGISLATION", hero "The law books", 120 px law art), then one §5.3 course card per sourced book, joined by the spine: a 96 px tile with a lucide icon (`Scale` OSH Code, `Pickaxe` CMR, `ScrollText` Rules; a check when the book is done), "N STOPS · M CHAPTERS", the title, a progress bar with "n/N" once started, and one 32 px chapter chip per chapter (`--surface-2`; `success` tint when the chapter is done). The Management book joins as a fourth card in `orange` only once 17D sources a stop.
- **Law board** (`/law/<book>/`): the §5.8 board unchanged (top bar with the law art, zigzag, pedestals, node states, scroll-to-current, bottom glow), with:
  - **levels = chapters** (OSH Chapter XI: one level per Part). Header eyebrow "CHAPTER V" (or "CHAPTER XI · PART IV", or the book's own label such as "MINES"); title = the chapter or part name as written in the book;
  - **unlocking:** each chapter's first stop is open; inside a chapter, in book order; free roam opens all; Inspector Mode as §5.8;
  - a **warmup node** after each chapter (sheet: "SPACED REVIEW · n LAW ITEMS DUE");
  - **done = a stamp:** a done pedestal shows lucide `Stamp` (28 px, family text-on) in place of the check. A stop finished since the board was last shown in this session presses in: pedestal scale 0.9 → 1 and the stamp drops from −28 px at scale 1.4, both `tactilePress`; reduced motion: `fadeQuick` only;
  - **current stop:** its `fx` motion glyph floats in place of the bobbing illustration (stops without `fx` float the law art and bob as §5.8). Glyph = a 56 px tile in the family `light` with a 4 px `mid` ledge, drawn in `deep` and `mid` only; 15 loops (`gas`, `gascloud`, `fan`, `clock`, `prohibit`, `rooffall`, `register`, `hierarchy`, `accident`, `welfare`, `tape`, `spray`, `leak`, `mineLine`, `action`) on `glyphLoop` (1.2 s run, 4 s rest), each resting on a meaningful last frame; reduced motion shows that frame, still;
  - **map labels:** the current stop's `tags` sit under it as wrapping chips (`label`, pill, 2 px border): plain = `--surface` / `--text-2`; `solid` = tab tint with `ink` border and text; `no` = `danger` tint; `yes` = `success` tint. They fade and rise 8 px with `stageSlide` when scrolled into view; the row is one 44 px+ button that opens the node sheet. Only the current stop shows them on the board (at 390 px the zigzag's open side is 140–200 px wide, too narrow for three labels per node); every node's sheet shows its own.
- **Law node sheet** (§5.9): eyebrow "S. 2 · 11 SCREENS · ~7 MIN" (cite, flow screens + summary, minutes as §5.3), title, the map labels, the first card's numbers strip (at most 2 tiles), one button (`unit` Start / `ink` Review / `ink` "Inspect (not saved)" / disabled "Finish “<previous stop>” first"), then a ghost "Read the law" button (lucide `Scale`) that opens the exact Gazette text sheet.
- **Home:** a ghost pill "Law · <book> n/N" under the "Board / All lessons" row, only once a law stop is done (it opens the last book played); on wide screens the side panel has a "Law books" row.

### 5.8c Law Library (Phase 17B2, 2026-12-02)
Codex → **Law** tab (lucide `Landmark`), `teal` family; read-only, built from §4/§5 parts with no new colours. URL: `/codex/?tab=law&book=<osh|cmr|rules>&sec=<key>` (shallow history updates, so Back steps through sections).
- **Codex header on the Law tab:** the sheet/formula stat cards hide; the subtitle names the three books. The four Codex tabs sit in a 2×2 grid below `md` (one row above).
- **Book row:** a 2×2 grid on phones (one wrapping row from `sm`): three chips (`OSH Code`, `CMR 2017`, `Rules 2026`) + a **Mine lens** toggle chip (lucide `Pickaxe`), all `tile-3d` 44 px. The lens keeps only sections that a law-tour card flags mine-specific (`m`).
- **Index:** a source line (lucide `ScrollText` in family ink; book name in `label` bold, Gazette number and date in `label` `--text-2`), a count line, then per chapter: eyebrow in family ink ("CHAPTER XI"), `card-title` chapter name, and a grid of 48 px number tiles (`tile-3d`, min 64 px wide). A tile with reformatted text carries a 6 px `energy` dot, explained by a one-line legend under the count. The Rules' out-of-scope rules sit last under "Outside the mines scope". Then "Terms · tap for the meaning": the book's glossary as 44 px pill chips.
- **Reader:** 44 px back-arrow icon button, eyebrow "CMR 2017 · CHAPTER X", `display` title "Regulation 111", chapter name in `secondary`; Gazette paragraphs in `flow-body`, verbatim. The reader scrolls its heading to just under the stat bar when it opens. Reformatted paragraphs (from `src/content/lawVerbatim.gen.json`) get a 4 px `energy` left rule, a "Reformatted" label once per run of flagged paragraphs, with one `energy`-tint note above the text. "Learn it in the law tour": 56 px `tile-3d` rows (lucide `Play`) to each stop that covers the section. Previous / next as two ghost buttons; the source line again at the end.
- **Glossary terms in the text:** the first use of each term per section is an inline button with a 2 px dotted underline in family ink (inline text, so exempt from the 44 px rule; the chips in the index are the 44 px route). Tap opens a §5.9 popover (`ds-pop`, `feedbackSheet`; `fadeQuick` under reduced motion): term in `card-title`, the book's note, and "Plain-words note from the law book, not Gazette text."
- **Search** (the Codex search box, ≥ 2 characters): across all three books, grouped per book (eyebrow "CMR 2017 · 12"); "reg 111" / "s. 25" / "rule 107" / a bare number offers a "Go to …" row; glossary hits as plain rows; text hits as 56 px tiles with the section in family ink and a snippet, the match marked with `.law-mark` (family tint, ink, bold). At most 40 hits per book, then "n more".
- **Deep links:** the law board's "Read the law" sheet shows a 44 px "Library" link per section. The in-flow cite sheet and the stop summary do not (leaving there would drop the unfinished stop).

### 5.8d Law practice (Phase 17B3, 2026-12-03)
`teal` family; built from §4/§5 parts with no new colours or components.
- **Law Path "Practice" section:** eyebrow "PRACTICE" under the book cards, then 56 px `tile-3d` rows: lucide `Hash` + "Numbers drill · <book>" per sourced book, and lucide `GraduationCap` + "Legislation paper · 25 questions, 30 min". Chevron at the end.
- **Numbers drill** (`/law/<book>/drill/`): the Warmup layout. Start card: `unit-tile` with `Hash`, eyebrow "<BOOK> · PRACTICE", `display` title; two stat tiles (Numbers, Due to review); "Draw from" as two 52 px `tile-3d` radio rows (stops I've finished / the whole book; the first is disabled until a stop is done); `tone-tech` Start. Questions are law check screens in ConceptFlow single-screen mode: the card heading as the role line, "<label>: which number?" as the question, 4 options, the cite chip; the card's numbers strip is never shown (it holds the answer). End card as Warmup's.
- **Legislation paper** (`/exam/law/`): the §5.13 exam layout (timer, progress, question tiles, flag, previous/next). Start card: `unit-tile` with `Scale`, eyebrow "EXAM HALL · PAPER A · LEGISLATION", chips (25 questions · 30 minutes · Pass at 50 %). Questions show book short name and the stop's cite in the eyebrow and the role line above the prompt. Results: score in `success`/`danger` tint against 50 %, one tint tile per book, each question with the book's explanation on `surface-2` and an "Open the stop" link. The exam hall gets one `card press-card` link to it between the hero and the notes.
- **Tools:** a calculator with a statutory line may carry a 52 px `tile-3d` link (lucide `Landmark`) to its regulation in the Law Library under Live output.

### 5.8e DGMS paper simulator (Phase 18.3, 2026-12-15)
Built from §4/§5 parts with no new colours or components.
- **Exam hall:** a first card (`unit-tile` with lucide `ClipboardList`, eyebrow "EXAM HALL · DGMS FIRST CLASS", the page's one h1) with format chips; any chip that is an assumption carries `*` and a footnote. Route: two 52 px `tile-3d` radio rows (the §5.8d "Draw from" pattern), then the chosen route with a ghost "Change" and one `card press-card` per paper. A paper in progress shows a 56 px `tile-3d` Resume row with the time left. Ghost pills open "Exam assumptions" and "How papers are built" (§5.9 sheets). The Quick exam hero follows as an h2.
- **Assumption label:** every owner-editable setting shows "Assumption — not stated in the DGMS notifications" on an `energy` tint strip; DGMS facts carry their G.S.R. clause.
- **Hall (`/exam/paper/<a|b|c>/`):** a flat sticky strip (radius 18, 2 px `--edge`, no ledge): the clock (tabular, `danger` tint under 10 min), answered count, a ghost grid icon button (navigator sheet) and a ghost Submit (lucide `Lock` while locked). The question card: eyebrow "Q n OF N · m MARKS", the topic line, a "Mark for review" toggle, options as §5.13 `tile-3d` rows with A–D chips, and a "Clear response" control that keeps its space when hidden. Previous/Next sit in a sticky footer above the phone tab bar (`bottom: 64px + safe area`, 0 from md).
- **Navigator sheet:** a legend with counts, then a 6/10-column grid of 44 px tiles: answered `success` tint, marked `energy` tint, visited but unanswered `danger` tint, not visited plain; the current tile has an `action` ring.
- **Submit sheet:** three count tiles; while locked, the hall-rule sentence with the unlock countdown and a ghost "Finish early (practice)"; once unlocked, one `unit` "Submit paper".
- **Result:** marks in `success`/`danger` tint against the pass line (a 2 px marker on the progress bar), three count tiles, the assumptions line, by-topic rows weakest first, filter pills (All / Wrong / Skipped), and review cards with "Why that fails" on `danger` tint, the explanation on `surface-2`, the source line and a ghost "Open the lesson / stop" pill.

### 5.9 Sheets, popovers, feedback (kept from v2)
- **Sheets and popovers:**
  - face `--surface-2`, 2 px `--edge` border;
  - radius 28 top on sheets, 28 on popovers;
  - the only elements allowed a shadow: `0 -8px 24px rgba(0,0,0,0.25)` dark / `0 -8px 24px rgba(0,0,0,0.08)` light.
- **Feedback sheet:** it rises from the bottom over the footer area.
  - Full width, radius 28 top, padding 20/24, background `success` tint or `danger` tint.
  - Row 1: the verdict (`title` 800 in tint text) on the left; a ghost "Why?" pill on the right.
  - Row 2: a full-width button (`success` "Continue"). Correct answers only.
  - **Wrong answer = compact strip (Phase 19.4):** the same tint panel, but the reason for the tapped option is always visible (no "Why?" pill), followed by "Tap another answer, then Check." and no button; the tapped option stays red and struck-out options stay disabled. Tapping any remaining option dismisses the strip and enables Check. The strip never moves the options (bottom reserve rule below).
- **No layout shift:** the scroll area always reserves bottom padding equal to the tallest footer state (footer + sheet), measured once.

### 5.10 Path nodes (v2 node circles; superseded on the unit board by §5.8 pedestals)
- **Node:** a 72 px circle face with a 10 px rim below it (the ledge).
- **States:**

| State | Face and rim | Icon |
|---|---|---|
| Done | `success` face, `success` ledge | lucide `Check` 28 px in `#141414` |
| Current | unit `face`, unit `ledge` | lucide `Play` 26 px in the unit text-on |

  - Current also gets a 3 px unit-`ink` ring 8 px outside, pulsing scale 1 → 1.08 (2 s, off under reduced motion).
  - Locked → face `--surface-2`, rim `--edge-strong`, lucide `Lock` 22 px `--text-3`.
- **Special nodes:**
  - Boss: `energy` face and ledge, lucide `Crown`.
  - Perfect lesson: an `energy` star badge.
  - Inspector master node: locked-style, with a "Master" pill in the unit tab tint.
- **Popover:** tap a node to open a popover card (§5.9) with the lesson title and the unit "Start" (or ghost "Review").
- The Home level card uses the v3 pedestal rows (§5.2) instead.

### 5.11 Bottom tab bar
- Height 64 + safe area, bg `--bg`, top border 1 px `--edge`, no blur.
- Six tabs stay (Path, Warmup, Exam, Lab, Tools, Codex).
- Each tab: a lucide outline icon (24 px) over its `tab` label.
- Active: the icon sits in a 64×40 `--surface-2` pill (v2 56×32), with icon and label in `--text`, label 800.
- Inactive: `--text-3`.

### 5.12 Stage-kind label (kept from v2)
- Stage types are not colour-coded.
- Each shows an `eyebrow` in `--text-3` with a 16 px lucide icon before it.
- Icons: Field theory `BookOpen`, Intuition lab `FlaskConical`, Equation forge `Sigma`, Workbench `Wrench`, Crisis `Siren`, You decide `Signpost`, Put it in order `ListOrdered`, Boss `Crown`.

### 5.13 Instrument panels follow the theme (kept from v2)
- Tools calculators, the sim telemetry strip and the Exam hero use `--surface`, card border and `readout` type.

### 5.14 Backup & restore (v3)
These live in the avatar menu as "Backup & restore" rows (Export, Restore, Repair app). Never put them as a link in a screen.

### 5.15b Switch (Profile toggles, Phase 19.4)
- A toggle row is a `tile-3d` button with `role="switch"` and `aria-checked`; the icon and text sit on the left, the **switch track** on the right.
- Track 52×32, radius full, 2 px border. Off: `--surface-2` face, `--edge-strong` border, `--text-3` thumb. On: `--action` face and border, `--action-on` thumb.
- Thumb 24 px, slides 20 px with `tactilePress` (`fadeQuick` under reduced motion). No "On/Off" text; the state is also in `aria-checked`.
- The whole row (≥ 56 px tall) is the target, so the 52×32 track alone need not reach 44 px.

### 5.15 Course / unit header (v2 §5.10, re-coloured)
- Unit pages use the §5.3 header (glow, eyebrow, `hero`, subtitle, illustration).
- The lesson and question counts stay computed from content by the one `src/lib` helper: lucide `BookOpen` + "N lessons", lucide `CircleHelp` + "N questions".

### 5.17 From-zero lesson pieces (**approved 2026-12-22, standard for new lessons**; reference example `u6-l8`)
Four pieces, first built for "Bord & Pillar from Zero" and approved by Bink after he used the whole lesson. Every new lesson uses them and sets `fromZero: true`; the validator then requires a viva, a shift task with its safety line and at least one "Go deeper". They are driven by optional content fields, so a lesson without them looks and behaves as before. Existing lessons are not converted unless a roadmap step says so. Code: `src/components/cards/FlowExtras.tsx`, `src/content/glossary.ts`.
- **Tap a word** (`terms` on a flow screen): the first match of each listed glossary word is an inline button with the §5.8c look (2 px dotted underline in family ink).
  - Its tap area is 44 px high, drawn by a pseudo-element, so line spacing does not change.
  - Tap opens a §5.9 sheet: the word as title, the meaning in `flow-body` (≤ 20 words), then a `label` source line.
  - Never tappable inside answer options, or where the meaning would give the answer away.
- **Go deeper** (`deeper` on an explain screen): one ghost pill (`btn-3d btn-sm tone-ghost`, lucide `Layers`) under the text, opening a §5.9 sheet. Each entry: `card-title`, `flow-body` text (≤ 120 words), source line. No check depends on it.
- **Explain it back** (`viva` on a theory stage): one screen after the flow summary.
  - First the question and "Say it out loud first", with ghost "Skip" + ink "Show the key points".
  - Then 3–5 `tile-3d` checkbox rows (≥ 56 px). Each has a 44 px arrow button that opens the screen teaching that point; its Continue reads "Back to the key points". The arrow hides when the row is ticked but keeps its space.
  - No typing, microphone, hearts, XP or stored result.
- **See it on shift** (`shiftTask` on a lesson): one flat `surface-2` panel (radius 20, no ledge) on the final screen, under the Codex list: eyebrow with lucide `HardHat`, what to look at, why, and a required bold safety line.
- **Supporting options, same approval:**
  - `more` on a reveal screen: several pins on one picture, met one at a time. The next pin is blue with a white ring and pulses; found pins turn green with a tick and can be tapped again. A tap goes to the nearest pin within 30 units, so pins may sit closer than 44 px. The disabled button counts them.
  - `bigPins` on a flow visual: 13-unit pins with 14 px numbers, for text that refers to (1), (2), (3).
  - `params: { dip: 0 }` on a `u6-bord` flow visual: hides the picture's "Dip" arrow until the screen that teaches the word.
  - `nextUp` on a lesson: the lesson the final screen's "Next lesson" button opens.

### 5.17b Practice round (**trial on `u0-l2` only, Bink 2026-12-23**; do not use elsewhere until he approves it)
Three pieces after the flow. None has a clock and none costs a heart.
- **Calm true/false** (a swipe stage without `seconds`): no clock, no hearts. A missed card goes to the end of the pile and returns until it is answered right; the counter then reads "Missed cards · N left". The result counts first tries only ("N/14 right first time"), and the drill goes to review if any card was missed. After a miss the sheet title says "Wrong. It comes back" (or "Wrong. Try it again" on the last card); the reason stays behind "Why?" so that the sheet stays short. Swipe stages with `seconds` keep the clock and the hearts.
- **"Deeper" cards** (`deeper` on a swipe card): an `eyebrow` with lucide `Layers` at the bottom left of the card and above the card in the results list; one line on the start screen explains it. Trial exception to "No check depends on it" (§5.17).
- **You decide** (a crisis stage without `seconds`): the crisis card as a calm story.
  - Eyebrow `Signpost` "You decide". No clock, alarm panel or siren, and no heart is lost; a miss still goes to review.
  - Each decision shows its `scene` (`flow-body`), then the question and the answer tiles.
  - The feedback sheet opens with the reason already showing ("Good decision" / "What happens next"). After a wrong choice it shows the consequence, then the right call; the next scene goes on from the right call.
- **Put it in order** (an `order` stage): one list of answer tiles, shuffled but always in the same shuffled order. No dragging.
  - Tap a tile to give it the next number (32 px badge); tap again to take the number back. "Check the order" turns on when every tile has a number.
  - Wrong: the correct start turns green, the first step placed too early turns red, and the sheet says why it has to wait. "Fix it" keeps the correct start. From the second miss, a ghost "Show me": it lists the right order with a plain "Here is the order" line, never the success sheet. No heart is lost.
  - Right: the tiles move into order (`tactilePress`) and turn green.

---

## 6. Motion (framer-motion 14)

Put these in `src/lib/motion.ts` and import them; never inline spring numbers.

```ts
export const tactilePress  = { type: "spring", stiffness: 500, damping: 30, mass: 0.6 } as const; // tiles, chips, nodes, handles
export const stageSlide    = { type: "spring", stiffness: 300, damping: 32, mass: 1 } as const;   // screen-to-screen, progress bar
export const feedbackSheet = { type: "spring", stiffness: 400, damping: 36, mass: 0.9 } as const; // verdict sheet, popovers
export const fadeQuick     = { duration: 0.16, ease: "easeOut" } as const;                         // reduced-motion fallback
export const glyphLoop     = { duration: 1.2, repeat: Infinity, repeatDelay: 4, ease: "easeInOut" } as const; // law-board stop glyphs (§5.8b)
export const stampDelay    = { pedestal: 0.25, seal: 0.35 } as const;                                // law-board done stamp (§5.8b), seconds
```

- **Screen change:** the outgoing screen moves x 0 → −24 and fades out. The incoming one moves x 24 → 0 and fades in, with `stageSlide`.
- **Feedback sheet:** y 100 % → 0 with `feedbackSheet`. A correct answer also scales the verdict word 0.9 → 1.
- **Word chip to blank:** a shared `layoutId` fly with `tactilePress`.
- **Carousel:** native scroll-snap follows the finger; the text crossfades (opacity, 120 ms) the moment the nearest unit changes, and the glow crossfades (200 ms). See §5.2 rules.
- **Reduced motion:** `MotionConfig reducedMotion="user"` already exists. Under it, every transition becomes `fadeQuick`, the node pulse stops and confetti stays off.

---

## 7. Viewports and checks

- Phone 390×844 (primary), desktop 1440×900 (content stays in the 640 px column).
- Every screen is checked in light and dark:
  - 0 console errors;
  - no horizontal overflow;
  - the primary button fully visible without scrolling on lesson screens;
  - all text ≥ 4.5:1;
  - icons, handles, rings and the progress fill ≥ 3:1 against what they sit on.

---

## 7b. Approved UI dependencies

Approved by Bink (installed in package.json). Nothing else may be added without his approval (CLAUDE.md).

| Package | Approved | Use it for | Rules |
|---|---|---|---|
| `@radix-ui/react-popover` | 2026-11-26 | path-node start card and any small anchored card | Style only with §5 tokens. Keep focus handling, Escape-to-close and 16 px collision padding. |
| `@rive-app/react-canvas` | 2026-11-26 | original interactive animations | **Offline rule:** self-host `rive.wasm` (copy it into `public/`, `RuntimeLoader.setWasmUrl()` with the basePath-aware URL). Load it only on screens with a `.riv` (dynamic import). Every animation needs a static fallback and stops under reduced motion. Original art only. |
| `@fontsource-variable/figtree`, `@fontsource-variable/onest` | 2026-11-28 | the §3 font bake-off | Bundled. The loser(s) are removed when the winner rolls out. |
| `katex` | 2026-11-28 | §3 maths | Import `katex/dist/katex.min.css` (fonts bundled by the build; no CDN). Render with `katex.renderToString(…, { throwOnError: false, output: "htmlAndMathml" })` so screen readers get MathML. |

Already in the app and still approved: `framer-motion`, `@radix-ui/react-dialog`, `@radix-ui/react-tooltip`, `vaul`, `sonner`, `lucide-react`, `canvas-confetti`, `@fontsource-variable/plus-jakarta-sans`. `@fontsource-variable/jetbrains-mono` is retired by v3 (no monospace in chrome) and is removed at rollout.

## 8. Never List

- **Brilliant assets.** Never copy any Brilliant illustration, Koji, icon, course art, wordmark, font file, Rive file or UI copy. STRATA uses its own illustrations (§5.5) and lucide.
- **Colour.**
  - No grey-only screens: every Path/Home screen shows its unit hue in at least the eyebrow, the button and the glow.
  - No hue-tinted neutrals.
  - No gradients on surfaces, except the dark page glow (§4) and the gameboard's bottom glow and current-node glow (§5.8).
  - No glows, card drop shadows, glassmorphism or backdrop blur (the two §5.8 board glows are the only exception).
- **Type.** No monospace in chrome. No text below 14 px (tabs 13).
- **Chrome.** No text links in app chrome (top bar, tab bar, menus, heroes, cards): actions are buttons or menu rows. Inline links belong only inside lesson prose and Sources.
- **Sims and illustrations.**
  - No grid paper, dot textures or decorative gradients inside sims.
  - No more than two hue families in one sim or one illustration.
- **Screens.** Never put lesson prose inside a card, centre a paragraph longer than 2 lines, or show more than one filled button per screen.
- **Icons.** No emoji as icons.
- **Layout.** Never let a verdict, hint or toast push content up or down.
- **Tokens.** Never inline spring numbers or invent new colours: add a token here first.
- **Protected areas.** Never change sim geometry, hotspot x/y, stage order/count, store names/versions, sync schema, `public/sw.js` logic or basePath handling for design reasons (see `CLAUDE.md` "Do not touch").

---

## Appendix A. Superseded values (v2.1, Phase 15.5f)

**Superseded by v3 (2026-11-28); kept only so old commits make sense.** These were live only in the sandbox (`.ds21`); production never used them. Do not build with them.

| v2.1 value | Replaced by |
|---|---|
| Dark `--surface` `#1E1E1E`, `--surface-2` `#282828`, `--line` `#333333` | v3 §2.1 (`--surface-2` `#262626`, `--edge` `#333333`) |
| `--ledge` `#D4D4D4` / `#3A3A3A`, card ledge 5 px | `--edge` as border and ledge, card ledge 6 px (§4) |
| Dark 1 px card top highlight | removed (§2.4) |
| Pressable card `translateY(3px)`, ledge 5 → 2 | `translateY(4px)`, ledge 6 → 2 (§4) |
| §2.3b sim plate `--plate-*` / `--mat-*` (+ dark-material lightness floor, `--mat-ink`, outlines) | §5.6 stage card, unit tones and greys |
| §2.4 stratum colours `--stratum-0…10`, stratum tint tiles, eyebrow dot, header band | §2.2 unit families, glow, tab tint |
| Number–unit thin space U+2009 | U+202F (§3) |
| SVG text ≥ 12 px rendered | ≥ 14 px rendered (§5.6) |
