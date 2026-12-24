#!/usr/bin/env node
/**
 * Import _worker.js and exercise fetch() with a stub env (no secrets, no network deps on ASSETS).
 * Run from repo root: node scripts/worker-fetch-smoke.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const WORKER_PATH = path.join(ROOT, "_worker.js");
const workerUrl = pathToFileURL(WORKER_PATH).href;

/** First CZ_POSTS entry still before go-live (+08:00), for time-stable smoke coverage. */
function futureCzPostPath() {
  const code = fs.readFileSync(WORKER_PATH, "utf8");
  const begin = code.indexOf("const CZ_POSTS");
  const end = code.indexOf("const czPostLive");
  assert.ok(begin >= 0 && end > begin, "CZ_POSTS block missing in _worker.js");
  const section = code.slice(begin, end);
  const re = /path: '([^']+)', date: '(\d{4}-\d{2}-\d{2})'/g;
  const now = Date.now();
  for (const m of section.matchAll(re)) {
    const goLive = Date.parse(`${m[2]}T00:00:00+08:00`);
    if (now < goLive) return m[1];
  }
  assert.fail("no future CZ_POSTS entry for scheduled-guide 404 smoke check");
}

const { default: worker } = await import(workerUrl);
assert.equal(typeof worker?.fetch, "function", "worker must export default.fetch");

const env = {
  ASSETS: {
    fetch: async () =>
      new Response("<!DOCTYPE html><html><body>stub</body></html>", {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" },
      }),
  },
};
const ctx = { waitUntil() {} };

const ORIGIN = "https://colorizeold.com";

async function call(method, pathname, search = "") {
  const req = new Request(ORIGIN + pathname + search, { method });
  const res = await worker.fetch(req, env, ctx);
  return res;
}

const home = await call("GET", "/");
assert.ok(home.status >= 200 && home.status < 400, `GET / status ${home.status}`);
const homeCt = home.headers.get("content-type") || "";
assert.ok(homeCt.includes("text/html"), `GET / content-type ${homeCt}`);

const sitemap = await call("GET", "/sitemap.xml");
assert.equal(sitemap.status, 200, "GET /sitemap.xml");
assert.ok((sitemap.headers.get("content-type") || "").includes("xml"), "sitemap content-type");

const liveGuide = await call("GET", "/how-to-date-an-old-photograph");
assert.equal(liveGuide.status, 200, "GET live guide");
const guideBody = await liveGuide.text();
assert.ok(guideBody.includes("<!DOCTYPE html"), "live guide html");

const futureGuidePath = futureCzPostPath();
const futureGuide = await call("GET", futureGuidePath);
assert.equal(
  futureGuide.status,
  404,
  `GET future scheduled guide ${futureGuidePath} must 404 before go-live`,
);

const checkoutHead = await call("HEAD", "/checkout");
assert.ok(
  checkoutHead.status === 302 || checkoutHead.status === 301,
  `HEAD /checkout expected redirect, got ${checkoutHead.status}`,
);

const ltMod1 = await import(pathToFileURL(path.join(ROOT, "lib/seo-lt-batch1-pages.mjs")).href);
const ltMod2 = await import(pathToFileURL(path.join(ROOT, "lib/seo-lt-batch2-pages.mjs")).href);
const ltPages = []
  .concat(ltMod1.default || ltMod1.SEO_LT_BATCH1)
  .concat(ltMod2.default || ltMod2.SEO_LT_BATCH2);
const checks = [
  { path: "/", method: "GET", status: home.status },
  { path: "/sitemap.xml", method: "GET", status: sitemap.status },
  { path: "/how-to-date-an-old-photograph", method: "GET", status: liveGuide.status },
  { path: futureGuidePath, method: "GET", status: futureGuide.status },
  { path: "/checkout", method: "HEAD", status: checkoutHead.status },
  { path: "/js/before-after-slider.js", method: "GET", status: (await call("GET", "/js/before-after-slider.js")).status },
  { path: "/css/landing.css", method: "GET", status: (await call("GET", "/css/landing.css")).status },
  { path: "/samples/demo-wedding-before.jpg", method: "GET", status: (await call("GET", "/samples/demo-wedding-before.jpg")).status },
];

const sitemapText = await sitemap.text();
for (const p of ltPages) {
  const res = await call("GET", p.path);
  assert.equal(res.status, 200, `GET ${p.path}`);
  const body = await res.text();
  assert.ok(body.includes("ba-slider"), `${p.path} missing slider`);
  assert.ok(body.includes("upload-drop"), `${p.path} missing uploader`);
  assert.ok(sitemapText.includes(p.path), `sitemap missing ${p.path}`);
  checks.push({ path: p.path, method: "GET", status: res.status });
}

console.log(JSON.stringify({ ok: true, checks }, null, 2));