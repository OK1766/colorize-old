#!/usr/bin/env node
/**
 * Scheduled CZ_POSTS queue: timezone, sitemap/RSS/llms dates vs JSON-LD, similarity cap.
 * Run from repo root: node scripts/guides-queue-compliance.mjs
 */
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const WORKER = path.join(ROOT, "_worker.js");

execSync("node --check _worker.js", { cwd: ROOT, stdio: "pipe" });

const code = fs.readFileSync(WORKER, "utf8");
const begin = code.indexOf("const CZ_POSTS");
const end = code.indexOf("function seoRoute");
assert.ok(begin >= 0 && end > begin, "CZ_POSTS block missing");
const sandbox = { SEO_ORIGIN: "https://colorizeold.com" };
vm.runInNewContext(
  `${code.slice(begin, end)};this.CZ_POSTS=CZ_POSTS;this.czPostLive=czPostLive;this.czPostsLive=czPostsLive;this.czPostMeta=czPostMeta;this.czPostSitemap=czPostSitemap;this.czPostRss=czPostRss;this.czPostLlmsSection=czPostLlmsSection;this.SEO_ORIGIN=SEO_ORIGIN;`,
  sandbox,
);

const {
  CZ_POSTS,
  czPostLive,
  czPostsLive,
  czPostMeta,
  czPostSitemap,
  czPostRss,
  czPostLlmsSection,
  SEO_ORIGIN,
} = sandbox;

function sgtToday() {
  return new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
}

function stripHtml(h) {
  return h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** Drop shared chrome so similarity measures article body, not template boilerplate. */
function substantiveGuide(html) {
  let h = html;
  h = h.replace(/<div class="card">[\s\S]*?<\/div>/, " ");
  h = h.replace(/<footer>[\s\S]*?<\/footer>/, " ");
  h = h.replace(/<p class="muted"><strong>Related:[\s\S]*?<\/p>/, " ");
  h = h.replace(/<p class="muted"><a href="\/">[\s\S]*?<\/p>/, " ");
  h = h.replace(/<p class="muted">Published[\s\S]*?<\/p>/, " ");
  return stripHtml(h);
}

const STOP = new Set(
  "a an and are as at be by for from has have in is it its of on or that the to was were will with you your photo photos photograph family old colorize colorization".split(
    " ",
  ),
);

function compareTokens(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
}

function sequenceRatio(a, b) {
  const ta = compareTokens(a);
  const tb = compareTokens(b);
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

function wordShingleJaccard(a, b, k = 3) {
  const shingles = (text) => {
    const w = compareTokens(text);
    const s = new Set();
    for (let i = 0; i <= w.length - k; i++) s.add(w.slice(i, i + k).join(" "));
    return s;
  };
  const A = shingles(a);
  const B = shingles(b);
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const union = A.size + B.size - inter;
  return union ? inter / union : 0;
}

function blendedSimilarity(a, b) {
  return Math.max(sequenceRatio(a, b), wordShingleJaccard(a, b));
}

const today = sgtToday();
const slugs = new Set();
const NEW_FROM = "2026-12-15";
const texts = [];

for (const p of CZ_POSTS) {
  assert.match(p.path, /^\/[a-z0-9-]+$/, `bad path ${p.path}`);
  assert.equal(slugs.has(p.path), false, `duplicate slug ${p.path}`);
  slugs.add(p.path);
  assert.match(p.date, /^\d{4}-\d{2}-\d{2}$/, `bad date on ${p.path}`);
  const meta = czPostMeta(p.html);
  assert.equal(meta.datePublished, p.date, `${p.path}: datePublished must match queue date`);
  assert.ok(p.html.includes(`"dateModified":"${p.date}"`), `${p.path}: dateModified must match queue date`);
  assert.ok(!/kapps/i.test(p.html), `${p.path}: brand text forbidden`);
}

const pending = CZ_POSTS.filter((p) => p.date > today);
assert.ok(pending.length <= 10, `pending cap exceeded: ${pending.length}`);

const boundary = "2099-01-01";
const liveAtBoundary = Date.parse(boundary + "T00:00:00+08:00");
assert.ok(
  czPostLive({ date: boundary }) === (Date.now() >= liveAtBoundary),
  "SGT midnight boundary mismatch for czPostLive",
);

const live = czPostsLive();
const sitemapPaths = [...czPostSitemap().matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const p of live) {
  assert.ok(sitemapPaths.includes(SEO_ORIGIN + p.path), `sitemap missing live post ${p.path}`);
}
for (const p of CZ_POSTS.filter((x) => !czPostLive(x))) {
  assert.ok(!sitemapPaths.includes(SEO_ORIGIN + p.path), `sitemap must not list future post ${p.path}`);
}

const rss = czPostRss();
for (const p of live) {
  assert.ok(rss.includes(SEO_ORIGIN + p.path), `rss missing ${p.path}`);
  const meta = czPostMeta(p.html);
  assert.ok(rss.includes(czXmlEscapeForTest(meta.title)), `rss title missing for ${p.path}`);
}

const llms = czPostLlmsSection();
for (const p of live) {
  assert.ok(llms.includes(p.path), `llms section missing ${p.path}`);
  assert.ok(llms.includes(`(${p.date})`), `llms date missing for ${p.path}`);
}

function czXmlEscapeForTest(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const staticLabels = [
  "/how-to-colorize-old-family-photos",
  "/colorize-black-and-white-photo",
  "/restore-old-family-photo",
  "/how-to-date-an-old-photograph",
];
const staticPagePaths = [
  "how-to-colorize-old-family-photos.html",
  "colorize-black-and-white-photo.html",
  "restore-old-family-photo.html",
  "how-to-date-an-old-photograph.html",
];
const staticPages = staticPagePaths.map((f) =>
  substantiveGuide(fs.readFileSync(path.join(ROOT, f), "utf8")),
);

for (const p of CZ_POSTS.filter((x) => x.date >= NEW_FROM)) {
  const text = substantiveGuide(p.html);
  const words = text.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 800, `${p.path}: substantive body ${words} words (need 800+)`);
  texts.push({ path: p.path, text, words });
}

const corpus = [
  ...staticPages,
  ...CZ_POSTS.filter((p) => p.date < NEW_FROM).map((p) => substantiveGuide(p.html)),
];
const sims = [];
for (let i = 0; i < texts.length; i++) {
  let max = 0;
  let worst = "";
  for (let j = 0; j < corpus.length; j++) {
    if (corpus[j] === texts[i].text) continue;
    const r = blendedSimilarity(texts[i].text, corpus[j]);
    if (r > max) {
      max = r;
      worst =
        j < staticPages.length
          ? staticLabels[j]
          : CZ_POSTS.find((p) => substantiveGuide(p.html) === corpus[j])?.path || "?";
    }
  }
  sims.push({ path: texts[i].path, maxSimilarity: Number(max.toFixed(4)), worstMatch: worst });
  assert.ok(max <= 0.6, `${texts[i].path} similarity ${max} vs ${worst}`);
}

const pairwise = [];
let maxPairwise = 0;
let maxPairwisePair = "";
for (let i = 0; i < texts.length; i++) {
  for (let j = i + 1; j < texts.length; j++) {
    const r = blendedSimilarity(texts[i].text, texts[j].text);
    pairwise.push({
      a: texts[i].path,
      b: texts[j].path,
      similarity: Number(r.toFixed(4)),
    });
    if (r > maxPairwise) {
      maxPairwise = r;
      maxPairwisePair = `${texts[i].path} vs ${texts[j].path}`;
    }
    assert.ok(r <= 0.6, `pairwise ${texts[i].path} vs ${texts[j].path}: ${r}`);
  }
}

const staticIndex = ["index.html", "how-to-colorize-old-family-photos.html", "colorize-black-and-white-photo.html", "restore-old-family-photo.html"];
for (const f of staticIndex) {
  const html = fs.readFileSync(path.join(ROOT, f), "utf8");
  for (const p of CZ_POSTS.filter((x) => !czPostLive(x))) {
    assert.ok(!html.includes(p.path), `${f} must not link/embed future slug ${p.path}`);
  }
}

console.log(
  JSON.stringify(
    {
      ok: true,
      sgtToday: today,
      posts: CZ_POSTS.length,
      livePosts: live.length,
      pendingPosts: pending.length,
      sitemapLiveUrls: sitemapPaths.length,
      maxSimilarityOverall: Number(
        Math.max(maxPairwise, ...sims.map((s) => s.maxSimilarity)).toFixed(4),
      ),
      maxSimilarityPair: maxPairwisePair || sims.sort((a, b) => b.maxSimilarity - a.maxSimilarity)[0]?.worstMatch,
      similarityVsExisting: sims,
      pairwiseAmongNew: pairwise,
    },
    null,
    2,
  ),
);