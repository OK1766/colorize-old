#!/usr/bin/env node
/**
 * Scheduled CZ_POSTS queue: timezone, sitemap/RSS/llms dates vs JSON-LD, similarity cap.
 * Run from repo root: node scripts/guides-queue-compliance.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const WORKER = path.join(ROOT, "_worker.js");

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

const today = sgtToday();
const slugs = new Set();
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
  texts.push({ path: p.path, text: stripHtml(p.html) });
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

const staticPages = [
  "how-to-colorize-old-family-photos.html",
  "colorize-black-and-white-photo.html",
  "restore-old-family-photo.html",
  "how-to-date-an-old-photograph.html",
].map((f) => stripHtml(fs.readFileSync(path.join(ROOT, f), "utf8")));

const corpus = [...staticPages, ...texts.map((t) => t.text)];
const sims = [];
for (let i = 0; i < texts.length; i++) {
  let max = 0;
  let worst = "";
  for (let j = 0; j < corpus.length; j++) {
    if (corpus[j] === texts[i].text) continue;
    const r = sequenceRatio(texts[i].text, corpus[j]);
    if (r > max) {
      max = r;
      worst = j < staticPages.length ? `static#${j}` : texts[j - staticPages.length]?.path || "?";
    }
  }
  sims.push({ path: texts[i].path, maxSimilarity: Number(max.toFixed(4)), worstMatch: worst });
  assert.ok(max < 0.5, `${texts[i].path} similarity ${max} vs ${worst}`);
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
      similarity: sims,
    },
    null,
    2,
  ),
);