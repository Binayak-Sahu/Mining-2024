// Fill research/cache/private/ (gitignored) with the text of copyrighted sources so verify-quotes can
// check their excerpts locally. Never commit these texts.
//   npm run fetch:sources        (needs curl + pdftotext, and network access to the hosts below)
import { execFileSync } from "node:child_process";
import { mkdirSync, existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const PRIVATE = {
  "hoek-pre-ch6": "https://static.rocscience.cloud/assets/resources/learning/hoek/6.-In-situ-and-induced-stresses_2023-06-30-120631_tybx.pdf",
  "zlochower-2009": "https://stacks.cdc.gov/view/cdc/227096/cdc_227096_DS1.pdf",
  "zipf-2013": "https://stacks.cdc.gov/view/cdc/227327/cdc_227327_DS1.pdf",
  "zipf-ch59": "https://stacks.cdc.gov/view/cdc/220503/cdc_220503_DS1.pdf",
  "esterhuizen-2008": "https://stacks.cdc.gov/view/cdc/226984/cdc_226984_DS1.pdf",
  "mark-pillar-sota": "https://stacks.cdc.gov/view/cdc/9421/cdc_9421_DS1.pdf",
  "reddy-wang-1992": "https://stacks.cdc.gov/view/cdc/215224/cdc_215224_DS1.pdf",
  "cashdollar-1996": "https://stacks.cdc.gov/view/cdc/220562/cdc_220562_DS1.pdf",
  "sapko-2006": "https://stacks.cdc.gov/view/cdc/226673/cdc_226673_DS1.pdf",
  "mark-karabin-2002": "https://stacks.cdc.gov/view/cdc/8729/cdc_8729_DS1.pdf",
  "barczak-shield": "https://stacks.cdc.gov/view/cdc/220346/cdc_220346_DS1.pdf",
  "zipf-hwm-2005": "https://stacks.cdc.gov/view/cdc/220988/cdc_220988_DS1.pdf",
  "usbm-caving-1984": "https://stacks.cdc.gov/view/cdc/206749/cdc_206749_DS1.pdf",
};

const out = join(process.cwd(), "research/cache/private");
mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "strata-src-"));
for (const [id, url] of Object.entries(PRIVATE)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const pdf = join(tmp, `${id}.pdf`);
    execFileSync("curl", ["-sSL", "-m", "120", "-o", pdf, url]);
    execFileSync("pdftotext", [pdf, txt]); // reading order (not -layout): two-column PDFs stay intact
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}

// HTML lecture pages (NPTEL): fetched, tags stripped, pages joined in order into one text per id.
const NPTEL_FM = "https://archive.nptel.ac.in/content/storage2/courses/112104117/chapter_";
const NPTEL_CE = "https://archive.nptel.ac.in/content/storage2/courses/103104043/lecture25/";
const HTML = {
  "nptel-fluid-machinery": ["7/7_12", "8/8_3", "8/8_7", "8/8_8", "8/8_10"].map((p) => `${NPTEL_FM}${p}.html`),
  "nptel-pump-npsh": ["25_2", "25_3", "25_4"].map((p) => `${NPTEL_CE}${p}.htm`),
  "nptel-vapour-pressure": ["https://archive.nptel.ac.in/content/storage2/courses/112104118/lecture-2/2-10-vapour_pressure.htm"],
};
const strip = (h) =>
  h
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;|&mdash;/g, "–")
    .replace(/\s+/g, " ");
for (const [id, urls] of Object.entries(HTML)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = urls.map((u) => strip(execFileSync("curl", ["-sSL", "-m", "60", u], { encoding: "utf8" })));
    writeFileSync(txt, parts.join("\n"));
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}

// NPTEL lecture transcripts (WebVTT): cue timings and numbers dropped, cue text joined; one text per id, lectures in order.
const VTT_BASE = "https://storage.googleapis.com/swayam-node1-production.appspot.com/assets/vtt/noc25_mm69/Lec-";
const VTT = {
  "nptel-ugmetal": [10, 39, 41, 42, 49, 52, 57, 58, 56],
  "nptel-backfill": [44, 45],
};
for (const [id, lecs] of Object.entries(VTT)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = lecs.map((n) => {
      const raw = execFileSync("curl", ["-sSL", "-m", "60", `${VTT_BASE}${n}.vtt`], { encoding: "utf8" });
      const body = raw
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.includes("-->") && !/^\d+$/.test(l) && l !== "WEBVTT")
        .join(" ");
      return `=== Lecture ${n} ===\n${body}`;
    });
    writeFileSync(txt, parts.join("\n"));
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}

// NPTEL Surface Mining Technology (course 123105007, run noc23_mm46): transcripts are named Lec01.vtt … Lec58.vtt.
const VTT_SMT = "https://storage.googleapis.com/swayam-node1-production.appspot.com/assets/vtt/noc23_mm46/123105007/Lec";
const SMT = { "nptel-smt": [3, 4, 5, 24, 25, 26, 27, 28, 29, 30, 31, 36, 37, 38, 42, 46, 47, 48] };
for (const [id, lecs] of Object.entries(SMT)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = lecs.map((n) => {
      const raw = execFileSync("curl", ["-sSL", "-m", "60", `${VTT_SMT}${String(n).padStart(2, "0")}.vtt`], { encoding: "utf8" });
      const body = raw
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.includes("-->") && !/^\d+$/.test(l) && l !== "WEBVTT")
        .join(" ");
      return `=== Lecture ${n} ===\n${body}`;
    });
    writeFileSync(txt, parts.join("\n"));
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}

// OpenStax "Principles of Management" (CC BY-NC-SA 4.0): one cache file per chapter, built from its section pages
// (server-rendered HTML, tags stripped). Private cache only: paraphrase, one short quote per lesson.
const OPENSTAX_BOOK = "principles-management";
const OPENSTAX = {
  "openstax-pom-ch1": ["1-1-what-do-managers-do", "1-2-the-roles-managers-play", "1-3-major-characteristics-of-the-managers-job"],
  "openstax-pom-ch2": ["2-1-overview-of-managerial-decision-making", "2-3-programmed-and-nonprogrammed-decisions", "2-4-barriers-to-effective-decision-making", "2-5-improving-the-quality-of-decision-making", "2-6-group-decision-making"],
  "openstax-pom-ch3": ["3-1-the-early-origins-of-management", "3-3-the-industrial-revolution", "3-4-taylor-made-management", "3-5-administrative-and-bureaucratic-management", "3-6-human-relations-movement", "3-7-contingency-and-system-management"],
  "openstax-pom-ch4": ["4-3-organizational-designs-and-structures", "4-5-corporate-cultures"],
  "openstax-pom-ch5": ["5-6-corporate-social-responsibility-csr"],
  "openstax-pom-ch10": ["10-1-organizational-structures-and-design", "10-2-organizational-change", "10-3-managing-change"],
  "openstax-pom-ch11": ["11-1-an-introduction-to-human-resource-management", "11-2-human-resource-management-and-compliance", "11-3-performance-management", "11-4-influencing-employee-performance-and-motivation", "11-6-talent-development-and-succession-planning"],
  "openstax-pom-ch13": ["13-1-the-nature-of-leadership", "13-4-the-trait-approach-to-leadership", "13-5-behavioral-approaches-to-leadership", "13-6-situational-contingency-approaches-to-leadership"],
  "openstax-pom-ch14": ["14-1-motivation-direction-and-intensity", "14-2-content-theories-of-motivation", "14-3-process-theories-of-motivation"],
  "openstax-pom-ch15": ["15-1-teamwork-in-the-workplace", "15-2-team-development-over-time", "15-3-things-to-consider-when-managing-teams"],
  "openstax-pom-ch16": ["16-1-the-process-of-managerial-communication", "16-2-types-of-communications-in-organizations", "16-3-factors-affecting-communications-and-the-roles-of-managers"],
  "openstax-pom-ch17": ["17-1-is-planning-important", "17-2-the-planning-process", "17-3-types-of-plans", "17-4-goals-or-outcome-statements", "17-7-management-by-objectives-a-planning-and-control-technique"],
};
const decode = (t) => t.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;|&rsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"').replace(/&mdash;|&ndash;/g, "-");
for (const [id, slugs] of Object.entries(OPENSTAX)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = slugs.map((slug) => {
      const html = execFileSync("curl", ["-sSL", "-m", "60", `https://openstax.org/books/${OPENSTAX_BOOK}/pages/${slug}`], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
      const main = html.slice(html.indexOf('data-type="page"') >= 0 ? html.indexOf('data-type="page"') : 0);
      return `=== ${slug} ===\n` + decode(main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ")).replace(/[ \t]+/g, " ");
    });
    writeFileSync(txt, parts.join("\n"));
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}
