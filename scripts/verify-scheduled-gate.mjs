#!/usr/bin/env node
/**
 * Simulate SGT go-live boundaries for CZ_POSTS listing surfaces.
 * Run: node scripts/verify-scheduled-gate.mjs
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
assert.ok(begin >= 0 && end > begin);

function loadAt(ms) {
  const sandbox = { SEO_ORIGIN: "https://colorizeold.com", Date: class extends Date {} };
  sandbox.Date.now = () => ms;
  vm.runInNewContext(
    `${code.slice(begin, end)};this.CZ_POSTS=CZ_POSTS;this.czPostLive=czPostLive;this.czPostsLive=czPostsLive;this.czPostSitemap=czPostSitemap;this.czPostRss=czPostRss;this.czPostLlmsSection=czPostLlmsSection;`,
    sandbox,
  );
  return sandbox;
}

const sampleFuture = CZ_POSTS_SAMPLE();
function CZ_POSTS_SAMPLE() {
  const m = code.match(/path: '(\/scan-old-photos-without-damaging-prints)', date: '(\d{4}-\d{2}-\d{2})'/);
  assert.ok(m, "sample future post missing");
  return { path: m[1], date: m[2] };
}

const before = Date.parse(`${sampleFuture.date}T00:00:00+08:00`) - 60_000;
const after = Date.parse(`${sampleFuture.date}T00:00:00+08:00`) + 60_000;

const pre = loadAt(before);
const post = loadAt(after);

const pathLit = sampleFuture.path;
assert.ok(!pre.czPostLive({ date: sampleFuture.date }));
assert.ok(post.czPostLive({ date: sampleFuture.date }));
assert.ok(!pre.czPostSitemap().includes(pathLit), "sitemap before go-live");
assert.ok(post.czPostSitemap().includes(pathLit), "sitemap after go-live");
assert.ok(!pre.czPostRss().includes(pathLit), "rss before go-live");
assert.ok(post.czPostRss().includes(pathLit), "rss after go-live");
assert.ok(!pre.czPostLlmsSection().includes(pathLit), "llms before go-live");
assert.ok(post.czPostLlmsSection().includes(pathLit), "llms after go-live");

console.log(
  JSON.stringify(
    {
      ok: true,
      sample: sampleFuture,
      beforeMs: before,
      afterMs: after,
      checks: ["sitemap", "rss", "llms", "czPostLive"],
    },
    null,
    2,
  ),
);