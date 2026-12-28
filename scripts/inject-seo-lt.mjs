#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const WORKER = path.join(ROOT, "_worker.js");
const MARKER_BEGIN = "/* SEO_LT_BATCH1_BEGIN */";
const MARKER_END = "/* SEO_LT_BATCH1_END */";

const pagesMod1 = await import(pathToFileURL(path.join(ROOT, "lib/seo-lt-batch1-pages.mjs")).href);
const SEO_LT_BATCH1 = pagesMod1.default || pagesMod1.SEO_LT_BATCH1;
if (!Array.isArray(SEO_LT_BATCH1) || SEO_LT_BATCH1.length !== 10) {
  throw new Error("SEO_LT_BATCH1 must be an array of 10 pages");
}

const pagesMod2 = await import(pathToFileURL(path.join(ROOT, "lib/seo-lt-batch2-pages.mjs")).href);
const SEO_LT_BATCH2 = pagesMod2.default || pagesMod2.SEO_LT_BATCH2;
if (!Array.isArray(SEO_LT_BATCH2) || SEO_LT_BATCH2.length !== 8) {
  throw new Error("SEO_LT_BATCH2 must be an array of 8 pages");
}

let snippet = fs.readFileSync(path.join(ROOT, "lib/seo-lt-render-snippet.js"), "utf8");
snippet = snippet.replace("const SEO_LT_ORIGIN = SEO_ORIGIN;", "");
snippet += `\nconst SEO_LT_BATCH1 = ${JSON.stringify(SEO_LT_BATCH1)};\n`;
snippet += `const SEO_LT_BATCH2 = ${JSON.stringify(SEO_LT_BATCH2)};\n`;

// No trailing newline after END: the newline that terminates the END marker line stays in the
// existing file, so re-running the injector does not add a blank line each time.
const block = `${MARKER_BEGIN}\n${snippet}${MARKER_END}`;

let w = fs.readFileSync(WORKER, "utf8");
if (w.includes(MARKER_BEGIN)) {
  const b = w.indexOf(MARKER_BEGIN);
  const e = w.indexOf(MARKER_END, b);
  if (e < 0) throw new Error("SEO_LT_BATCH1_END missing");
  w = w.slice(0, b) + block + w.slice(e + MARKER_END.length);
} else {
  const anchor = "function seoRoute(request, url, path, SITEMAP) {";
  const i = w.indexOf(anchor);
  if (i < 0) throw new Error("seoRoute anchor missing");
  w = w.slice(0, i) + block + w.slice(i);
}

const sitemapRe =
  /const seoLtSitemap = \(typeof SEO_LT_BATCH1[^;]+;/;
const sitemapReplacement =
  'const seoLtSitemap = (typeof seoLtAllPages === "function" ? seoLtAllPages() : []).map((p) => "  <url><loc>" + SEO_ORIGIN + p.path + "</loc><lastmod>2026-12-24</lastmod></url>").join("\\n");';
if (sitemapRe.test(w)) {
  w = w.replace(sitemapRe, sitemapReplacement);
} else if (!w.includes(sitemapReplacement)) {
  // Already migrated to seoLtAllPages (batch 2, #31): nothing to rewrite.
  throw new Error("seoLtSitemap hook missing in _worker.js");
}

fs.writeFileSync(WORKER, w);
console.log(
  "injected SEO_LT_BATCH1 (" + SEO_LT_BATCH1.length + " pages) + BATCH2 (" + SEO_LT_BATCH2.length + " pages)",
);