/**
 * Number extraction for the law books (Phase 17): every number a Gazette text states (digits or words) and every number
 * a card states in digits. Shared by the validator's numbers check (`scripts/lib/law-checks.ts`) and the numbers drill
 * (`lawDrill.ts`), so both trust exactly the same numbers. Pure.
 */
const UNITS: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const ORD: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, fifteenth: 15, twentieth: 20, thirtieth: 30 };

/** Every number a legal text states, in digits or words (Indian grouping and lakh/crore normalised). */
export function lawNumbers(text: string): Set<string> {
  const out = new Set<string>();
  const t = text.toLowerCase().replace(/(\d),(?=\d)/g, "$1");
  for (const m of t.matchAll(/\d+(?:\.\d+)?/g)) add(out, Number(m[0]));
  for (const m of t.matchAll(/(\d+(?:\.\d+)?)\s*(lakh|lakhs|crore|crores)/g)) add(out, Number(m[1]) * (m[2].startsWith("lakh") ? 1e5 : 1e7));
  // word numbers: "forty-eight", "one hundred and fifty", "two thousand", "one-half", "one-third"
  const vocab = [...Object.keys(UNITS), ...Object.keys(TENS), "hundred", "thousand", "lakhs", "lakh", "crores", "crore"].sort((x, y) => y.length - x.length).join("|");
  const re = new RegExp(`\\b((?:(?:${vocab})\\b(?:[\\s-]+(?:and[\\s-]+)?)?)+)`, "g");
  for (const m of t.matchAll(re)) {
    let total = 0;
    let cur = 0;
    let any = false;
    for (const w of m[1].split(/[\s-]+/).filter(Boolean)) {
      if (w in UNITS) {
        cur += UNITS[w];
        any = true;
      } else if (w in TENS) {
        cur += TENS[w];
        any = true;
      } else if (w === "hundred") cur = (cur || 1) * 100;
      else if (w === "thousand" || w.startsWith("lakh") || w.startsWith("crore")) {
        total += (cur || 1) * (w === "thousand" ? 1000 : w.startsWith("lakh") ? 1e5 : 1e7);
        cur = 0;
      }
    }
    if (any || total) add(out, total + cur);
  }
  for (const [w, v] of Object.entries(ORD)) if (new RegExp(`\\b${w}\\b`).test(t)) add(out, v);
  if (/\bhalf\b|one-half/.test(t)) add(out, 0.5);
  if (/one-third/.test(t)) add(out, 1 / 3);
  if (/\bdouble\b|\btwice\b/.test(t)) add(out, 2);
  return out;
}
function add(s: Set<string>, n: number) {
  if (Number.isFinite(n)) s.add(String(+n.toFixed(4)));
}
/** Numbers a card states in digits, skipping references to other sections/regs/rules/forms. */
export function cardNumbers(text: string): string[] {
  const t = text.replace(/(\d),(?=\d{2,3}\b)/g, "$1");
  const out: string[] = [];
  const ref = /(?:\bs\.\s?|\bss\.\s?|\bsections?\s|\bregs?\.?\s|\bregulations?\s|\brules?\s|\bforms?[\s-]|\bchapter\s|\bsch(?:edule)?\.?\s|\bpara\.?\s|\bG\.S\.R\.\s?|\bAct\s(?:of\s)?|\bNo\.\s?)$/i;
  for (const m of t.matchAll(/\d+(?:\.\d+)?/g)) {
    const before = t.slice(Math.max(0, m.index! - 14), m.index);
    if (ref.test(before)) continue;
    if (/^\d{4}$/.test(m[0]) && Number(m[0]) >= 1850 && Number(m[0]) <= 2030) continue; // years of Acts
    const after = t.slice(m.index! + m[0].length, m.index! + m[0].length + 8);
    let v = Number(m[0]);
    if (/^\s*(lakh)/i.test(after)) v *= 1e5;
    if (/^\s*(crore)/i.test(after)) v *= 1e7;
    out.push(String(+v.toFixed(4)));
  }
  return [...new Set(out)];
}

