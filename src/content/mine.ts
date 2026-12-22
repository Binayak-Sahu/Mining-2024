/**
 * The fictional mine used by the "from zero" lessons (trial: u6-l8 only).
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
} as const;
