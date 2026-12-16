import type { NextConfig } from "next";
import { execSync } from "node:child_process";

/** Build stamp shown in Profile: git short hash + UTC date (falls back to "dev" outside a git checkout). */
function buildStamp(): string {
  let hash = "dev";
  try {
    hash = execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim() || "dev";
  } catch {
    /* not a git checkout */
  }
  return `${hash} · ${new Date().toISOString().slice(0, 10)}`;
}

/**
 * Static export for GitHub Pages.
 * NEXT_PUBLIC_BASE_PATH is "" locally and "/<repo-name>" in the GitHub Actions deploy workflow.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * The /design-system sandbox (Phase 19.6): its route file is `page.sandbox.tsx`, so it exists in
 * `next dev` and in a build run with STRATA_SANDBOX=1, but not in the production export (no page,
 * no precache entry, no Onest/Plus Jakarta fonts on the phone).
 */
const withSandbox = process.env.NODE_ENV !== "production" || process.env.STRATA_SANDBOX === "1";

const nextConfig: NextConfig = {
  output: "export",
  pageExtensions: withSandbox ? ["sandbox.tsx", "tsx", "ts", "jsx", "js"] : ["tsx", "ts", "jsx", "js"],
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
  assetPrefix: basePath || undefined,
  env: { NEXT_PUBLIC_BUILD: buildStamp() },
};

export default nextConfig;
