/**
 * The fictional mine used by the "from zero" lessons.
 * Kanheri Colliery does NOT exist: every scene set here is invented framing, never a fact about a real mine.
 * Keep the numbers here, so every lesson that visits Seam 4 agrees.
 * Reg. 111(2) CMR 2017 limits (3 m high, 4.8 m wide) live in statutes.ts (`gallery-size`); these values sit inside them.
 */
export const MINE = {
  name: "Kanheri Colliery",
  seam: "Seam\u00a04", // no-break space: the name never splits over two lines
  fictional: true,
  /** Depth of the seam below the surface, m. */
  depth: 120,
  /** Seam thickness, m; galleries are cut the full height of the seam. */
  seamThickness: 2.8,
  /** Gallery width, m. */
  galleryWidth: 4.2,
  /** Sloping ways in from the surface. */
  inclines: 2,
} as const;

/**
 * The fictional opencast mine next door, for lessons about surface mining. Belkhari Opencast Mine does NOT exist (web searches on
 * 2026-12-22 found no mine or coal block of that name; the nearest are Belpahar and similar names).
 */
export const PIT = {
  name: "Belkhari Opencast Mine",
  short: "Belkhari",
  fictional: true,
  /** Thickness of soil and rock above the coal, m. */
  overburden: 36,
  /** Seam thickness, m. */
  seamThickness: 10,
  /**
   * The 36 m is soft ground (soil, clay) on top and hard rock below. Reg. 106(4) CMR 2017 allows benches of at most 3 m in soft
   * ground, so it is cut as one 3 m bench. Reg. 106(5) governs the rock: 3 benches of 11 m, each within the reach of the shovel.
   */
  softGround: 3,
  /** Height of each bench in the hard rock, m: 3 + 3 × 11 = 36. */
  rockBench: 11,
} as const;
