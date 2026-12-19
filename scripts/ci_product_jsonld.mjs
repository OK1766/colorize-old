#!/usr/bin/env node
/**
 * Merchant Product JSON-LD parity: index.html vs _worker.js embedded HTML.
 * Run from repo root: node scripts/ci_product_jsonld.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const INDEX_HTML = path.join(ROOT, "index.html");
const WORKER = path.join(ROOT, "_worker.js");

const FORBIDDEN_KEYS = new Set([
  "aggregateRating",
  "review",
  "merchantReturnDays",
  "returnPolicyCategory",
  "MerchantReturnNotPermitted",
]);

const REFUND_LINK = "https://colorizeold.com/refund";

function extractProductJsonLd(html, source) {
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  const blocks = [...html.matchAll(re)];
  for (const m of blocks) {
    let data;
    try {
      data = JSON.parse(m[1].trim());
    } catch (e) {
      throw new Error(`${source}: invalid JSON-LD: ${e instanceof Error ? e.message : e}`);
    }
    if (data["@type"] === "Product") return data;
  }
  throw new Error(`${source}: no Product JSON-LD block found`);
}

function unescapeWorkerHtmlLiteral(escaped) {
  return escaped.replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
}

function extractWorkerHomeHtml(workerSource) {
  const m = workerSource.match(/const HTML = "([\s\S]*)";/);
  assert.ok(m, "_worker.js: const HTML = \"...\" not found");
  return unescapeWorkerHtmlLiteral(m[1]);
}

function collectKeys(obj, out = new Set()) {
  if (obj === null || typeof obj !== "object") return out;
  if (Array.isArray(obj)) {
    for (const item of obj) collectKeys(item, out);
    return out;
  }
  for (const [k, v] of Object.entries(obj)) {
    out.add(k);
    collectKeys(v, out);
  }
  return out;
}

function canonicalProduct(product) {
  return JSON.stringify(product);
}

function assertMerchantProduct(product, label) {
  assert.equal(product["@type"], "Product", `${label}: @type`);
  assert.ok(product.image, `${label}: missing image`);
  const offers = product.offers;
  assert.ok(offers && typeof offers === "object", `${label}: missing offers`);
  assert.equal(offers.validFrom, "2026-12-03", `${label}: offers.validFrom`);
  assert.ok(offers.priceValidUntil, `${label}: missing offers.priceValidUntil`);
  assert.ok(offers.shippingDetails, `${label}: missing offers.shippingDetails`);
  const policy = offers.hasMerchantReturnPolicy;
  assert.ok(policy && typeof policy === "object", `${label}: missing hasMerchantReturnPolicy`);
  assert.equal(
    policy.merchantReturnLink,
    REFUND_LINK,
    `${label}: hasMerchantReturnPolicy.merchantReturnLink`,
  );

  const keys = collectKeys(product);
  const forbidden = [...FORBIDDEN_KEYS].filter((k) => keys.has(k));
  assert.equal(
    forbidden.length,
    0,
    `${label}: forbidden keys in Product JSON-LD: ${forbidden.join(", ")}`,
  );

  if (policy["@type"] === "MerchantReturnNotPermitted") {
    throw new Error(`${label}: MerchantReturnNotPermitted @type not allowed`);
  }
}

const indexHtml = fs.readFileSync(INDEX_HTML, "utf8");
const workerSource = fs.readFileSync(WORKER, "utf8");
const workerHtml = extractWorkerHomeHtml(workerSource);

const fromIndex = extractProductJsonLd(indexHtml, "index.html");
const fromWorker = extractProductJsonLd(workerHtml, "_worker.js HTML");

assertMerchantProduct(fromIndex, "index.html");
assertMerchantProduct(fromWorker, "_worker.js");

assert.equal(
  canonicalProduct(fromIndex),
  canonicalProduct(fromWorker),
  "Product JSON-LD must be identical in index.html and _worker.js",
);

console.log(
  JSON.stringify(
    {
      ok: true,
      product: "Colorize Old: 50 photo credits",
      parity: "index.html === _worker.js",
      merchantFields: ["offers.validFrom", "offers.hasMerchantReturnPolicy", "offers.shippingDetails"],
      forbiddenAbsent: [...FORBIDDEN_KEYS],
    },
    null,
    2,
  ),
);