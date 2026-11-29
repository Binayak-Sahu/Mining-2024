/**
 * Motion presets (DESIGN.md §6). Import these; never inline spring numbers.
 * Under `MotionConfig reducedMotion="user"` every transition falls back to `fadeQuick`.
 */
export const tactilePress = { type: "spring", stiffness: 500, damping: 30, mass: 0.6 } as const; // tiles, chips, nodes
export const stageSlide = { type: "spring", stiffness: 300, damping: 32, mass: 1 } as const; // screen-to-screen, progress bar
export const feedbackSheet = { type: "spring", stiffness: 400, damping: 36, mass: 0.9 } as const; // verdict sheet, popovers
export const fadeQuick = { duration: 0.16, ease: "easeOut" } as const; // reduced-motion fallback
/** Law-board stop glyphs (Phase 17B1b, DESIGN.md §5.8b): one 1.2 s run, then a 4 s rest, forever. Off under reduced motion. */
export const glyphLoop = { duration: 1.2, repeat: Infinity, repeatDelay: 4, ease: "easeInOut" } as const;
/** Law-board done stamp (§5.8b): the pedestal presses, then the seal lands, after the page settles. Seconds. */
export const stampDelay = { pedestal: 0.25, seal: 0.35 } as const;
