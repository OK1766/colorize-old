#!/usr/bin/env node
/**
 * Acceptance metrics for Google Search compliance on /colorize pages.
 * Run from repo root: node scripts/seo-sitemap-compliance.mjs
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const WORKER = path.join(ROOT, "_worker.js");

execSync("node --check _worker.js", { cwd: ROOT, stdio: "pipe" });

const STATIC_SITEMAP_URLS = 4;
const EXTRA_SITEMAP_URLS = 4;

const code = fs.readFileSync(WORKER, "utf8");
const start = code.indexOf("const SEO_LAUNCH");
const end = code.indexOf("function seoRoute");
const sandbox = {};
vm.runInNewContext(
  `${code.slice(start, end)};this.SEO_PAGES=SEO_PAGES;this.SEO_ERAS=SEO_ERAS;this.SEO_OCC=SEO_OCC;this.SEO_ERA_BY=SEO_ERA_BY;this.SEO_OCC_BY=SEO_OCC_BY;this.seoReleased=seoReleased;this.seoIndexable=seoIndexable;`,
  sandbox,
);

const { SEO_PAGES, SEO_ERA_BY, SEO_OCC_BY, seoReleased, seoIndexable } = sandbox;

const n = seoReleased();
const released = SEO_PAGES.slice(0, n);
const kept = released.filter(seoIndexable);

const sitemapBefore = STATIC_SITEMAP_URLS + released.length + EXTRA_SITEMAP_URLS;
const sitemapAfter = STATIC_SITEMAP_URLS + kept.length + EXTRA_SITEMAP_URLS;

function stripHtml(h) {
  return h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** Substantive copy only (excludes shared CTA, honest disclaimer, nav boilerplate). */
function substantiveText(p) {
  if (p.type === "era") {
    const e = SEO_ERA_BY[p.era];
    return `${e.fact} ${e.scan}`;
  }
  if (p.type === "occ") {
    const o = SEO_OCC_BY[p.occ];
    return `${o.what} ${o.check}`;
  }
  const e = SEO_ERA_BY[p.era];
  const o = SEO_OCC_BY[p.occ];
  const unique = p.uniqueSection ? stripHtml(String(p.uniqueSection)) : "";
  return `${unique} ${e.fact} ${o.what} ${e.scan} ${o.check}`.trim();
}

const texts = kept.map((p) => ({ path: p.path, type: p.type, text: substantiveText(p) }));

const pairs = [];
for (let i = 0; i < texts.length && pairs.length < 20; i++) {
  for (let j = i + 1; j < texts.length && pairs.length < 20; j++) {
    pairs.push([texts[i], texts[j]]);
  }
}

function sequenceRatio(a, b) {
  const matrix = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      matrix[i][j] =
        a[i - 1] === b[j - 1]
          ? matrix[i - 1][j - 1] + 1
          : Math.max(matrix[i - 1][j], matrix[i][j - 1]);
    }
  }
  const lcs = matrix[a.length][b.length];
  return (2 * lcs) / (a.length + b.length);
}

const sims = pairs.map(([x, y]) => ({
  a: x.path,
  b: y.path,
  ratio: sequenceRatio(x.text, y.text),
}));
const maxSim = sims.length ? Math.max(...sims.map((s) => s.ratio)) : 0;
const avgSim = sims.length ? sims.reduce((s, p) => s + p.ratio, 0) / sims.length : 0;

const comboReleased = released.filter((p) => p.type === "combo");
const comboKept = kept.filter((p) => p.type === "combo");

console.log(JSON.stringify(
  {
    seoReleased: n,
    releasedColorizePages: released.length,
    indexableColorizePages: kept.length,
    comboReleased: comboReleased.length,
    comboIndexable: comboKept.length,
    eraIndexable: kept.filter((p) => p.type === "era").length,
    sitemapUrlCountBefore: sitemapBefore,
    sitemapUrlCountAfter: sitemapAfter,
    sampleKeptPairs: sims.length,
    sampleKeptSimilarityMax: Number(maxSim.toFixed(4)),
    sampleKeptSimilarityAvg: Number(avgSim.toFixed(4)),
    sampleKeptPairsPassUnder0_5: maxSim < 0.5,
    pairs: sims.map((s) => ({ ...s, ratio: Number(s.ratio.toFixed(4)) })),
  },
  null,
  2,
));

if (maxSim >= 0.5) process.exitCode = 1;