/**
 * Tap-a-word glossary (from-zero lessons, DESIGN.md §5.17). A flow screen lists ids in `terms`; the first match of each
 * entry's term or alias on that screen becomes tappable. The lesson text itself carries no markup.
 * `plain` is everyday English, ≤ 20 words, and every entry is sourced (claims in research/u6-l8.md, u0-l2.md and u0-l3.md).
 */
export interface GlossaryEntry {
  id: string;
  term: string;
  /** Other forms to match in the text (plurals, synonyms). */
  aliases: string[];
  plain: string;
  /** Reference ids (src/content/references.ts). */
  src: string[];
}

export const GLOSSARY: GlossaryEntry[] = [
  { id: "seam", term: "Seam", aliases: [], plain: "A layer of coal underground.", src: ["niosh-minefires-ch2"] },
  { id: "roof", term: "Roof", aliases: [], plain: "The rock right above your head in a gallery.", src: ["niosh-minefires-ch2"] },
  { id: "gallery", term: "Gallery", aliases: ["galleries", "bord", "bords"], plain: "A tunnel cut through the seam. Also called a bord.", src: ["cmr-2017", "niosh-minefires-ch2", "galvin-1999"] },
  { id: "pillar", term: "Pillar", aliases: ["pillars"], plain: "A block of coal left standing to help hold up the roof.", src: ["niosh-minefires-ch2"] },
  { id: "face", term: "Face", aliases: ["faces"], plain: "The far end of a gallery, where coal is cut. It moves forward as work goes on.", src: ["cmr-2017", "niosh-minefires-ch2"] },
  { id: "dip", term: "Dip", aliases: [], plain: "The downhill direction of a sloping seam. Water runs this way.", src: ["u1-usbm-ic9370"] },
  { id: "rise", term: "Rise", aliases: [], plain: "The uphill direction of a sloping seam, the opposite of dip.", src: ["doe-tid28879", "u1-usbm-ic9370"] },
  { id: "inbye", term: "Inbye", aliases: [], plain: "Towards the face.", src: ["cmr-2017", "niosh-minefires-ch2"] },
  { id: "outbye", term: "Outbye", aliases: [], plain: "Away from the face, back towards the way out.", src: ["niosh-minefires-ch2"] },
  { id: "panel", term: "Panel", aliases: ["panels"], plain: "A large group of pillars with a wide band of coal around it.", src: ["zipf-ch59"] },
  { id: "barrier", term: "Barrier", aliases: ["barriers"], plain: "A wide band of coal left around a panel, so trouble in one panel stays there.", src: ["zipf-ch59", "usbm-ic9403"] },
  { id: "stopping", term: "Stopping", aliases: ["stoppings"], plain: "A wall built across a gallery to keep fresh air and used air apart.", src: ["niosh-minefires-ch2"] },
  { id: "development", term: "Development", aliases: [], plain: "The first phase: cutting galleries through the seam and leaving pillars.", src: ["niosh-minefires-ch2"] },
  { id: "depillaring", term: "Depillaring", aliases: [], plain: "The second phase: taking out the pillars that were left standing.", src: ["cmr-2017", "niosh-minefires-ch2"] },
  { id: "goaf", term: "Goaf", aliases: [], plain: "An area where pillars, or parts of them, have been taken out, and which is no longer a working place.", src: ["cmr-2017"] },
  { id: "dressing", term: "Dressing", aliases: ["dress down", "dressed down", "dress"], plain: "Bringing down loose rock from the roof and sides, so it cannot fall on anyone.", src: ["cmr-2017", "u4-ic8925"] },
  { id: "overman", term: "Overman", aliases: [], plain: "The mine official in charge of one part of the mine, called a district.", src: ["cmr-2017"] },
  { id: "regional-inspector", term: "Regional Inspector", aliases: [], plain: "The government mines inspector in charge of a region.", src: ["cmr-2017"] },
  // Unit 0, "Mining from Zero"
  { id: "borehole", term: "Borehole", aliases: ["boreholes"], plain: "A narrow hole drilled down from the surface to learn what lies below.", src: ["u5-nptel-smt2"] },
  { id: "shaft", term: "Shaft", aliases: ["shafts"], plain: "A straight-down way into a mine. People or coal travel in something that hangs from a rope.", src: ["cmr-2017", "niosh-minefires-ch2"] },
  { id: "incline", term: "Incline", aliases: ["inclines"], plain: "A sloping way into a mine.", src: ["cmr-2017"] },
  { id: "opencast", term: "Opencast", aliases: [], plain: "Mining dug from the surface, under the open sky.", src: ["nptel-smt"] },
  { id: "overburden", term: "Overburden", aliases: [], plain: "The soil and rock lying above the coal.", src: ["nptel-smt", "nptel-fuels-m2l8"] },
  { id: "peat", term: "Peat", aliases: [], plain: "Spongy, wet, half-rotted plants that pile up in a swamp. Coal begins as peat.", src: ["usgs-c1143", "u1-nptel-fuels-l1"] },
  { id: "fault", term: "Fault", aliases: ["faults"], plain: "A break in the rock where one side has moved past the other.", src: ["u1-usbm-ic9370"] },
];

const BY_ID = new Map(GLOSSARY.map((g) => [g.id, g]));
export const glossaryEntry = (id: string): GlossaryEntry | undefined => BY_ID.get(id);

/** Where an entry's term or alias first occurs in `text` as a whole word (case-insensitive), or null. */
export function findTerm(text: string, g: GlossaryEntry): { at: number; len: number } | null {
  const forms = [g.term, ...g.aliases].sort((a, b) => b.length - a.length).map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const m = new RegExp(`(?<![\\p{L}\\p{N}])(?:${forms.join("|")})(?![\\p{L}\\p{N}])`, "iu").exec(text);
  return m ? { at: m.index, len: m[0].length } : null;
}
