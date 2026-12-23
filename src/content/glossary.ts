/**
 * Tap-a-word glossary (from-zero lessons, DESIGN.md §5.17). A flow screen lists ids in `terms`; the first match of each
 * entry's term or alias on that screen becomes tappable. The lesson text itself carries no markup.
 * `plain` is everyday English, ≤ 20 words, and every entry is sourced (claims in research/u6-l8.md and u0-l2.md to u0-l9.md).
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
  { id: "dip", term: "Dip", aliases: [], plain: "The downhill direction of a sloping seam; water runs this way. Also the angle: how steep the seam is.", src: ["u1-usbm-ic9370"] },
  { id: "rise", term: "Rise", aliases: [], plain: "The uphill direction of a sloping seam, the opposite of dip.", src: ["doe-tid28879", "u1-usbm-ic9370"] },
  { id: "inbye", term: "Inbye", aliases: [], plain: "Towards the face.", src: ["cmr-2017", "niosh-minefires-ch2"] },
  { id: "outbye", term: "Outbye", aliases: [], plain: "Away from the face, back towards the way out.", src: ["niosh-minefires-ch2"] },
  { id: "panel", term: "Panel", aliases: ["panels"], plain: "A large group of pillars with a wide band of coal around it.", src: ["zipf-ch59"] },
  { id: "barrier", term: "Barrier", aliases: ["barriers"], plain: "A wide band of coal left around a panel, meant to stop a failure there from spreading.", src: ["zipf-ch59", "usbm-ic9403"] },
  { id: "stopping", term: "Stopping", aliases: ["stoppings"], plain: "A wall built across a gallery to keep fresh air and used air apart.", src: ["niosh-minefires-ch2"] },
  { id: "development", term: "Development", aliases: [], plain: "The first phase: cutting galleries through the seam and leaving pillars.", src: ["niosh-minefires-ch2"] },
  { id: "depillaring", term: "Depillaring", aliases: [], plain: "The second phase: taking out the pillars that were left standing.", src: ["cmr-2017", "niosh-minefires-ch2"] },
  { id: "goaf", term: "Goaf", aliases: [], plain: "An area where pillars, or parts of them, have been taken out, and which is no longer a working place.", src: ["cmr-2017"] },
  { id: "dressing", term: "Dressing", aliases: ["dress down", "dressed down", "dress"], plain: "Bringing down loose rock from the roof and sides, so it cannot fall on anyone.", src: ["cmr-2017", "u4-ic8925"] },
  { id: "overman", term: "Overman", aliases: [], plain: "The mine official in charge of one part of the mine, called a district.", src: ["cmr-2017"] },
  { id: "regional-inspector", term: "Regional Inspector", aliases: [], plain: "The government mines inspector in charge of a region.", src: ["cmr-2017"] },
  // Unit 0, "Mining from Zero"
  { id: "borehole", term: "Borehole", aliases: ["boreholes"], plain: "A narrow hole drilled down from the surface to learn what lies below.", src: ["u5-nptel-smt2"] },
  { id: "shaft", term: "Shaft", aliases: ["shafts"], plain: "A way straight down into a mine, where a cage, a kind of lift, can travel.", src: ["cmr-2017", "niosh-minefires-ch2"] },
  { id: "incline", term: "Incline", aliases: ["inclines"], plain: "A sloping way into a mine.", src: ["cmr-2017"] },
  { id: "opencast", term: "Opencast", aliases: [], plain: "Mining dug from the surface, under the open sky.", src: ["nptel-smt"] },
  { id: "overburden", term: "Overburden", aliases: [], plain: "The soil and rock lying above the coal.", src: ["nptel-smt", "nptel-fuels-m2l8"] },
  { id: "peat", term: "Peat", aliases: [], plain: "Spongy, wet, half-rotted plants that pile up in a swamp. Coal begins as peat.", src: ["usgs-c1143", "u1-nptel-fuels-l1"] },
  { id: "fault", term: "Fault", aliases: ["faults"], plain: "A break in the rock where one side has moved past the other.", src: ["u1-usbm-ic9370"] },
  // u0-l4
  { id: "stripping-ratio", term: "Stripping ratio", aliases: ["stripping ratios"], plain: "How many cubic metres of overburden are moved to get one tonne of coal.", src: ["nptel-smt"] },
  // u0-l5, opencast
  { id: "bench", term: "Bench", aliases: ["benches"], plain: "One step in the side of an opencast pit, with a flat top and a steep front.", src: ["nptel-smt"] },
  { id: "topsoil", term: "Topsoil", aliases: [], plain: "The top layer of soil. It is saved, so plants can grow on the land again.", src: ["cmr-2017", "u5-nptel-smt2"] },
  { id: "shovel", term: "Shovel", aliases: ["shovels", "excavator"], plain: "A big digging machine with a bucket. Also called an excavator.", src: ["nptel-smt"] },
  { id: "dumper", term: "Dumper", aliases: ["dumpers"], plain: "A big mine truck that can tip out its own load.", src: ["nptel-smt"] },
  { id: "haul-road", term: "Haul road", aliases: ["haul roads"], plain: "A road into and out of the pit, built for the dumpers.", src: ["nptel-smt"] },
  { id: "berm", term: "Berm", aliases: ["berms"], plain: "A bank along the edge of a road or bench, there to stop a vehicle going over.", src: ["nptel-smt"] },
  { id: "dump", term: "Dump", aliases: ["dumps"], plain: "The place where rock dug from above the coal is tipped. The law calls it a spoil bank.", src: ["nptel-smt", "cmr-2017"] },
  // u0-l6
  { id: "adit", term: "Adit", aliases: ["adits"], plain: "A level, or almost level, way into a mine from a hillside.", src: ["u2-nptel-ugdev"] },
  // u0-l7
  { id: "firedamp", term: "Firedamp", aliases: [], plain: "The gas that comes out of coal and nearby rock, mostly methane. Mixed with air, it can explode.", src: ["kaku-2021-gases", "niosh-ic9486-ch6"] },
  // u0-l8
  { id: "sirdar", term: "Sirdar", aliases: ["sirdars"], plain: "The person who looks after one district of a mine on a shift and inspects it for danger.", src: ["cmr-2017"] },
  { id: "district", term: "District", aliases: ["districts"], plain: "One part of a mine, given to an overman or a sirdar to look after.", src: ["cmr-2017"] },
  // u0-l9
  { id: "conveyor", term: "Conveyor", aliases: ["conveyors", "belt", "belts"], plain: "A long moving belt that carries coal.", src: ["niosh-minefires-ch2", "usbm-ic8506"] },
  { id: "crusher", term: "Crusher", aliases: ["crushers"], plain: "A machine that breaks big lumps into smaller ones.", src: ["nptel-smt"] },
  { id: "siding", term: "Siding", aliases: ["sidings"], plain: "The railway track where trains are loaded with the mine's coal.", src: ["dgms-circulars", "osh-code-2020"] },
];

const BY_ID = new Map(GLOSSARY.map((g) => [g.id, g]));
export const glossaryEntry = (id: string): GlossaryEntry | undefined => BY_ID.get(id);

/** Where an entry's term or alias first occurs in `text` as a whole word (case-insensitive), or null. */
export function findTerm(text: string, g: GlossaryEntry): { at: number; len: number } | null {
  const forms = [g.term, ...g.aliases].sort((a, b) => b.length - a.length).map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const m = new RegExp(`(?<![\\p{L}\\p{N}])(?:${forms.join("|")})(?![\\p{L}\\p{N}])`, "iu").exec(text);
  return m ? { at: m.index, len: m[0].length } : null;
}
