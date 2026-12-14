#!/usr/bin/env node
/**
 * Import _worker.js and exercise fetch() with a stub env (no secrets, no network deps on ASSETS).
 * Run from repo root: node scripts/worker-fetch-smoke.mjs
 */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const workerUrl = pathToFileURL(path.join(ROOT, "_worker.js")).href;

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

const futureGuide = await call("GET", "/scan-old-photos-without-damaging-prints");
assert.equal(futureGuide.status, 404, "GET future scheduled guide must 404 before go-live");

const checkoutHead = await call("HEAD", "/checkout");
assert.ok(
  checkoutHead.status === 302 || checkoutHead.status === 301,
  `HEAD /checkout expected redirect, got ${checkoutHead.status}`,
);

console.log(
  JSON.stringify(
    {
      ok: true,
      checks: [
        { path: "/", method: "GET", status: home.status },
        { path: "/sitemap.xml", method: "GET", status: sitemap.status },
        { path: "/how-to-date-an-old-photograph", method: "GET", status: liveGuide.status },
        {
          path: "/scan-old-photos-without-damaging-prints",
          method: "GET",
          status: futureGuide.status,
        },
        { path: "/checkout", method: "HEAD", status: checkoutHead.status },
      ],
    },
    null,
    2,
  ),
);