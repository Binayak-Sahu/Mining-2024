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
  // ---- p16 run 7: U3A ----
  "hoek-pre-ch3": "https://static.rocscience.cloud/assets/resources/learning/hoek/3.-Intact-rock-strength_2023-06-30-120556_xiuv.pdf",
  "hoek-pre-ch5": "https://static.rocscience.cloud/assets/resources/learning/hoek/5.-Rock-mass-properties_2023-06-30-120618_sdtd.pdf",
  "hoek-pre-ch12": "https://static.rocscience.cloud/assets/resources/learning/hoek/12.-Rock-mass-classification_2023-06-30-120742_yute.pdf",
  "hoek-pre-ch19": "https://static.rocscience.cloud/assets/resources/learning/hoek/19.-Tensile-failure-and-spalling-in-tunnels-and-boreholes_2023-06-30-120904_symu.pdf",
  // ---- p16 run 7: U3B ----
  "usbm-spoil-1983": "https://stacks.cdc.gov/view/cdc/206707/cdc_206707_DS1.pdf",
  // ---- p16 run 7: U1 ----
  "u1-nptel-fuels-l1": "https://archive.nptel.ac.in/content/storage2/courses/103105110/m1l1.pdf",
  "u1-nptel-fuels-l4": "https://archive.nptel.ac.in/content/storage2/courses/103105110/m1l4.pdf",
  "u1-lawson-2020": "https://stacks.cdc.gov/view/cdc/90986/cdc_90986_DS1.pdf",
  "u1-cmrr-2003": "https://stacks.cdc.gov/view/cdc/161553/cdc_161553_DS1.pdf",
  "u1-hoek-ch3": "https://www.rocscience.com/assets/resources/learning/hoek/Practical-Rock-Engineering-Chapter-3-Rock-Mass-Classification.pdf",
  // ---- p16 run 8: U1 ----
  "u1-vandyke-2020": "https://stacks.cdc.gov/view/cdc/93299/cdc_93299_DS1.pdf",
  "u1-nptel-fuels-l3": "https://archive.nptel.ac.in/content/storage2/courses/103105110/m1l3.pdf",
  // ---- u6-l8 sample lesson ----
  "galvin-1999": "https://stacks.cdc.gov/view/cdc/8286/cdc_8286_DS1.pdf",
  "doe-tid28879": "https://stacks.cdc.gov/view/cdc/219498/cdc_219498_DS1.pdf",
  "sccl-chp-jvr": "https://scclmines.com/scclnew/images/nits/VendormeetJVRCHP.pdf",
  "sccl-prewt-loading": "https://scclmines.com/scclnew/images/nits/PTVM_09022021.pdf",
  "nptel-fuels-m2l8": "https://archive.nptel.ac.in/content/storage2/courses/103105110/m2l8.pdf",
  "sccl-seminar-2010": "https://scclmines.com/downloads/NationalSeminarSOUVENIR.pdf",
  "u1-nptel-fuels-l6": "https://archive.nptel.ac.in/content/storage2/courses/103105110/m1l6.pdf",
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
  "nptel-ugmetal-l35": [35],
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

// ---- p16 run 7: U4 + U5 ----
// NPTEL Surface Mining Technology lectures (same transcript format and naming as nptel-smt), one text per id.
// U4: lectures 11–20 (drilling and surface blasting). U5: extra lectures for haul roads, dumps, machines, environment, closure.
const SMT_DB = {
  "u4-nptel-smt-db": [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
  "u5-nptel-smt2": [6, 7, 8, 21, 22, 23, 31, 32, 33, 34, 42, 43, 44, 45, 49, 59, 60],
  "u5-nptel-smt3": [56, 57, 58],
};
for (const [id, lecs] of Object.entries(SMT_DB)) {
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
// NPTEL 108103009 module 2 lecture 3 (vehicle motion: rolling and grade resistance), HTML pages stripped and joined.
const U5_HTML = {
  "u5-nptel-vehicle": [1, 2, 3, 4, 5, 6, 7, 8].map((p) => `https://archive.nptel.ac.in/content/storage2/courses/108103009/module2/lec3/${p}.html`),
};
for (const [id, urls] of Object.entries(U5_HTML)) {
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
// ---- p16 run 7: U2 ----
// Bureau of Mines contract report (treated as copyrighted) and two NPTEL transcript sets (copyrighted).
const U2_PDF = { "u2-usbm-shaft-safety": "https://stacks.cdc.gov/view/cdc/206490/cdc_206490_DS1.pdf" };
for (const [id, url] of Object.entries(U2_PDF)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const pdf = join(tmp, `${id}.pdf`);
    execFileSync("curl", ["-sSL", "-m", "180", "-o", pdf, url]);
    execFileSync("pdftotext", [pdf, txt]);
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}
const U2_VTT_ROOT = "https://storage.googleapis.com/swayam-node1-production.appspot.com/assets/vtt/";
const U2_VTT = {
  "u2-nptel-ugdev": ["noc25_mm69", [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]],
  "u2-nptel-dbt": ["noc25_mm14", [31, 32]],
};
for (const [id, [run, lecs]] of Object.entries(U2_VTT)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = lecs.map((n) => {
      const raw = execFileSync("curl", ["-sSL", "-m", "60", `${U2_VTT_ROOT}${run}/Lec-${run === "noc25_mm14" ? String(n).padStart(2, "0") : n}.vtt`], { encoding: "utf8" });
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

// ---- p16 run 8: U1 + U9 ----
// NPTEL Mineral Economics and Business (course 123105637, run noc26_mm31, IIT Kharagpur): transcripts are named "lec N.vtt".
// One text per id, lectures in order, "=== Lecture N ===" headers; cue timings dropped.
const VTT_MEB = "https://storage.googleapis.com/swayam-node1-production.appspot.com/assets/vtt/noc26_mm31/lec%20";
const MEB = {
  "nptel-meb": [6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 21, 22, 23, 25, 36, 37, 51, 52, 53, 54],
};
for (const [id, lecs] of Object.entries(MEB)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = lecs.map((n) => {
      const raw = execFileSync("curl", ["-sSL", "-m", "60", `${VTT_MEB}${n}.vtt`], { encoding: "utf8" });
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

// ---- p16 run 9: U9 (digital mining, management, production, finance) ----
// NPTEL Mine Automation and Data Analytics (course 123105442, run noc25_mm22, IIT ISM Dhanbad): "Lec-NN.vtt".
// NPTEL Mineral Economics and Business (123105637, noc26_mm31): cost, CVP and depreciation lectures, "lec N.vtt".
const SWAYAM_VTT = "https://storage.googleapis.com/swayam-node1-production.appspot.com/assets/vtt/";
const RUN9_VTT = {
  "nptel-mada": (n) => `${SWAYAM_VTT}noc25_mm22/Lec-${String(n).padStart(2, "0")}.vtt`,
  "nptel-meb-cost": (n) => `${SWAYAM_VTT}noc26_mm31/lec%20${n}.vtt`,
};
const RUN9_LECS = {
  "nptel-mada": [9, 10, 12, 15, 16, 17, 27, 28],
  "nptel-meb-cost": [17, 18, 26, 41, 42, 43, 44, 45],
};
for (const [id, lecs] of Object.entries(RUN9_LECS)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = lecs.map((n) => {
      const raw = execFileSync("curl", ["-sSL", "-m", "60", RUN9_VTT[id](n)], { encoding: "utf8" });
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
// OpenStax "Organizational Behavior" ch. 14 (conflict) and "Introduction to Business" ch. 10 (operations), CC BY 4.0;
// kept in the private cache like the Principles of Management chapters.
const RUN9_OPENSTAX = {
  "openstax-ob-ch14": ["organizational-behavior", ["14-1-conflict-in-organizations-basic-considerations", "14-2-causes-of-conflict-in-organizations", "14-3-resolving-conflict-in-organizations"]],
  "openstax-ib-ch10": ["introduction-business", ["10-1-production-and-operations-management-an-overview", "10-4-pulling-it-together-resource-planning", "10-5-production-and-operations-control", "10-6-looking-for-a-better-way-improving-production-and-operations"]],
};
for (const [id, [book, slugs]] of Object.entries(RUN9_OPENSTAX)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = slugs.map((slug) => {
      const html = execFileSync("curl", ["-sSL", "-m", "60", `https://openstax.org/books/${book}/pages/${slug}`], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
      const main = html.slice(html.indexOf('data-type="page"') >= 0 ? html.indexOf('data-type="page"') : 0);
      return `=== ${slug} ===\n` + decode(main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ")).replace(/[ \t]+/g, " ");
    });
    writeFileSync(txt, parts.join("\n"));
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}

// ---- p16 run 10: U9 gap lessons (mine planning, sustainability, data analytics, geostatistics) ----
// NPTEL Mine Automation and Data Analytics (123105442, noc25_mm22): statistics, ML and big-data lectures; orebody modelling.
// NPTEL Surface Mining Technology (123105007, noc23_mm46): lectures 6–7, phases of surface mining. "Lec-NN.vtt" / "LecNN.vtt".
const RUN10_VTT = {
  "nptel-mada-stats": [(n) => `${SWAYAM_VTT}noc25_mm22/Lec-${String(n).padStart(2, "0")}.vtt`, [33, 34, 41, 45, 46, 52, 55, 56, 57]],
  "nptel-mada-geo": [(n) => `${SWAYAM_VTT}noc25_mm22/Lec-${String(n).padStart(2, "0")}.vtt`, [59, 60]],
};
for (const [id, [url, lecs]] of Object.entries(RUN10_VTT)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = lecs.map((n) => {
      const raw = execFileSync("curl", ["-sSL", "-m", "60", url(n)], { encoding: "utf8" });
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

// ---- p16 run 11: U8 (survey, comminution, washability, settling) ----
// HTML pages: tags stripped, pages joined in order ("=== page ===" headers), one text per id.
// MDPI open-access articles (CC BY 4.0, kept private like other copyrighted text): the /htm full-text view.
const NPTEL_SV = "https://archive.nptel.ac.in/content/storage2/courses/105107122/modules/";
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const RUN11_HTML = {
  "nptel-survey": [
    ...range(1, 23).map((n) => `${NPTEL_SV}module9/html/28-${n}.htm`),
    ...range(1, 22).map((n) => `${NPTEL_SV}module9/html/29-${n}.htm`),
    ...range(1, 5).map((n) => `${NPTEL_SV}module9/html/30-${n}.htm`),
    ...range(76, 98).map((n) => `${NPTEL_SV}module6/html/${n}.htm`),
  ],
  "nptel-settling": [
    ...["26_4", "26_5"].map((p) => `https://archive.nptel.ac.in/content/storage2/courses/103104043/lecture26/${p}.htm`),
    ...["29_4", "29_5", "29_6", "29_7"].map((p) => `https://archive.nptel.ac.in/content/storage2/courses/103104043/lecture29/${p}.htm`),
  ],
  "nptel-stokes": range(10, 12).map((n) => `https://archive.nptel.ac.in/content/storage2/courses/122103011/md02_dynamics_of_fluid/ver-2-viscosity/lecture-3/slides/slide${n}.htm`),
  "mdpi-bond-2021": ["https://www.mdpi.com/2075-4701/11/6/970/htm"],
  "mdpi-comminution-2025": ["https://www.mdpi.com/2075-163X/15/5/496/htm"],
  "mdpi-fineflot-2022": ["https://www.mdpi.com/2075-4701/12/2/270/htm"],
  "mdpi-cuact-2018": ["https://www.mdpi.com/2075-163X/8/1/16/htm"],
  "mdpi-dms-2022": ["https://www.mdpi.com/2075-163X/12/12/1519/htm"],
  "openstax-up1-drag": ["https://openstax.org/books/university-physics-volume-1/pages/6-4-drag-force-and-terminal-speed"],
};
for (const [id, urls] of Object.entries(RUN11_HTML)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = urls.map((u) => {
      const html = execFileSync("curl", ["-sSL", "-m", "60", "-A", "Mozilla/5.0", u], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
      return `=== ${u.split("/").slice(-2).join("/")} ===\n` + strip(html);
    });
    writeFileSync(txt, parts.join("\n"));
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}
// ---- p16 run 12: U8 survey instruments (levelling, tacheometry) ----
const RUN12_HTML = {
  "nptel-levelling": [
    ...[...range(1, 18), ...range(36, 50), ...range(60, 80)].map((n) => `${NPTEL_SV}module4/html/${n}.htm`),
    ...range(99, 119).map((n) => `${NPTEL_SV}module7/html/${n}.htm`),
  ],
};
for (const [id, urls] of Object.entries(RUN12_HTML)) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const parts = urls.map((u) => {
      const html = execFileSync("curl", ["-sSL", "-m", "60", "-A", "Mozilla/5.0", u], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
      return `=== ${u.split("/").slice(-2).join("/")} ===\n` + strip(html);
    });
    writeFileSync(txt, parts.join("\n"));
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}
// NPTEL Fuels module 2 lecture 9 (coal preparation and washing), PDF.
for (const [id, url] of Object.entries({ "nptel-fuels-m2l9": "https://archive.nptel.ac.in/content/storage2/courses/103105110/m2l9.pdf" })) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const pdf = join(tmp, `${id}.pdf`);
    execFileSync("curl", ["-sSL", "-m", "120", "-o", pdf, url]);
    execFileSync("pdftotext", [pdf, txt]);
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}
// ---- p16 run 13: u9-l3 ----
// Khalokakaie, PhD thesis, University of Leeds 1999 (White Rose eTheses; copyright, private cache). 51 MB PDF.
for (const [id, url] of Object.entries({ "leeds-pit-thesis": "https://etheses.whiterose.ac.uk/id/eprint/3096/1/uk_bl_ethos_366459.pdf" })) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const pdf = join(tmp, `${id}.pdf`);
    execFileSync("curl", ["-sSL", "-m", "400", "-o", pdf, url]);
    execFileSync("pdftotext", [pdf, txt]);
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}
// ---- p16 run 14: u8-l2 ----
// Grobler, ISM 2016 congress paper (copyright, private cache).
for (const [id, url] of Object.entries({ "ism-grobler-2016": "https://www.minesurveyors.com.au/files/ISM2016/Proceedings/Section3/8_H_Grobler.pdf" })) {
  const txt = join(out, `${id}.txt`);
  if (existsSync(txt)) {
    console.log(`have    ${id}`);
    continue;
  }
  try {
    const pdf = join(tmp, `${id}.pdf`);
    execFileSync("curl", ["-sSL", "-m", "120", "-o", pdf, url]);
    execFileSync("pdftotext", [pdf, txt]);
    console.log(`fetched ${id}`);
  } catch (e) {
    console.log(`FAILED  ${id}: ${e.message.split("\n")[0]}`);
  }
}
