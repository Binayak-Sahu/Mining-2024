#!/usr/bin/env node
/**
 * Precache size report (Phase 19.6). Read-only: reads out/precache.json after a build and prints
 * the stored size (what the phone keeps) and the gzipped size (what it downloads from a server that
 * compresses, as GitHub Pages does), plus the largest groups and files.
 *
 *   node scripts/precache-size.mjs            # summary
 *   node scripts/precache-size.mjs --json     # machine-readable
 *
 * A precache entry ending in "/" is served from "<entry>index.html".
 */
import { readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const OUT = join(process.cwd(), "out");
const manifest = JSON.parse(readFileSync(join(OUT, "precache.json"), "utf8"));

const rows = [];
for (const entry of manifest.files) {
  const rel = decodeURIComponent(entry.endsWith("/") ? `${entry}index.html` : entry);
  const p = join(OUT, rel);
  if (!existsSync(p)) {
    rows.push({ entry, bytes: 0, gz: 0, missing: true });
    continue;
  }
  const bytes = statSync(p).size;
  const gz = gzipSync(readFileSync(p), { level: 9 }).length;
  rows.push({ entry, bytes, gz });
}

const sum = (k, list = rows) => list.reduce((a, r) => a + r[k], 0);
const mb = (b) => `${(b / 1048576).toFixed(2)} MB`; // MiB, same unit as build-sw

function groupOf(entry) {
  if (entry.startsWith("_next/static/media/")) return "_next/static/media (fonts)";
  if (entry.startsWith("_next/static/chunks/")) return "_next/static/chunks (JS)";
  if (entry.startsWith("_next/static/css/")) return "_next/static/css";
  if (entry.startsWith("_next/")) return "_next (other)";
  const parts = entry.split("/");
  if (parts[0] === "law" && parts[1]) return `law/${parts[1]}`;
  return parts[0] || "/";
}

const groups = new Map();
for (const r of rows) {
  const g = groupOf(r.entry);
  const cur = groups.get(g) ?? { files: 0, bytes: 0, gz: 0 };
  cur.files += 1;
  cur.bytes += r.bytes;
  cur.gz += r.gz;
  groups.set(g, cur);
}

const report = {
  version: manifest.version,
  files: rows.length,
  stored: sum("bytes"),
  gzipped: sum("gz"),
  missing: rows.filter((r) => r.missing).map((r) => r.entry),
  groups: [...groups.entries()].sort((a, b) => b[1].bytes - a[1].bytes).map(([name, v]) => ({ name, ...v })),
  largest: [...rows].sort((a, b) => b.bytes - a.bytes).slice(0, 15),
};

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`precache ${report.version}: ${report.files} files, stored ${mb(report.stored)}, gzipped ${mb(report.gzipped)}`);
  if (report.missing.length) console.log(`MISSING in out/: ${report.missing.join(", ")}`);
  console.log("\nGroups (stored / gzipped):");
  for (const g of report.groups.slice(0, 14)) console.log(`  ${g.name.padEnd(30)} ${String(g.files).padStart(4)} files  ${mb(g.bytes).padStart(9)}  ${mb(g.gz).padStart(9)}`);
  console.log("\nLargest files:");
  for (const r of report.largest) console.log(`  ${(r.bytes / 1024).toFixed(0).padStart(5)} KB  ${r.entry}`);
}
