#!/usr/bin/env node
/**
 * Pairwise similarity across curated SEO LT pages (batch 1 + batch 2 bodyHtml).
 * Fails when max ratio >= 0.55.
 */
import { pathToFileURL } from "node:url";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const b1 = await import(pathToFileURL(path.join(ROOT, "lib/seo-lt-batch1-pages.mjs")).href);
const b2 = await import(pathToFileURL(path.join(ROOT, "lib/seo-lt-batch2-pages.mjs")).href);
const pages = []
  .concat(b1.default || b1.SEO_LT_BATCH1)
  .concat(b2.default || b2.SEO_LT_BATCH2);

function stripHtml(h) {
  return String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function sequenceRatio(a, b) {
  const ta = stripHtml(a).split(" ");
  const tb = stripHtml(b).split(" ");
  const matrix = Array.from({ length: ta.length + 1 }, () => new Array(tb.length + 1).fill(0));
  for (let i = 1; i <= ta.length; i++) {
    for (let j = 1; j <= tb.length; j++) {
      matrix[i][j] =
        ta[i - 1] === tb[j - 1]
          ? matrix[i - 1][j - 1] + 1
          : Math.max(matrix[i - 1][j], matrix[i][j - 1]);
    }
  }
  const lcs = matrix[ta.length][tb.length];
  return (2 * lcs) / (ta.length + tb.length);
}

const pairs = [];
for (let i = 0; i < pages.length; i++) {
  for (let j = i + 1; j < pages.length; j++) {
    pairs.push({
      a: pages[i].path,
      b: pages[j].path,
      ratio: sequenceRatio(pages[i].bodyHtml, pages[j].bodyHtml),
    });
  }
}
const max = pairs.length ? Math.max(...pairs.map((p) => p.ratio)) : 0;
const worst = pairs.filter((p) => p.ratio === max).slice(0, 5);
const wordCounts = pages.map((p) => ({
  path: p.path,
  words: stripHtml(p.bodyHtml).split(/\s+/).filter(Boolean).length,
}));
const minWords = Math.min(...wordCounts.map((w) => w.words));
console.log(
  JSON.stringify(
    {
      pages: pages.length,
      pairs: pairs.length,
      maxSimilarity: Number(max.toFixed(4)),
      worstPairs: worst.map((p) => ({ a: p.a, b: p.b, ratio: Number(p.ratio.toFixed(4)) })),
      similarityPass: max < 0.55,
      minWords,
      wordCounts,
      wordsPass: minWords >= 400,
    },
    null,
    2,
  ),
);
if (max >= 0.55 || minWords < 400) process.exitCode = 1;