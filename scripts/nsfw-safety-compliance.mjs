#!/usr/bin/env node
/**
 * Safety gate compliance checks (no browser; logic + worker source).
 * Run: node scripts/nsfw-safety-compliance.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const UPLOAD = fs.readFileSync(path.join(ROOT, "js", "colorize-upload.js"), "utf8");
const WORKER = fs.readFileSync(path.join(ROOT, "_worker.js"), "utf8");
const SAFETY = fs.readFileSync(path.join(ROOT, "js", "nsfw-safety.js"), "utf8");

assert.ok(!UPLOAD.includes("/api/colorize"), "no /api/colorize client path");
assert.ok(UPLOAD.includes("safetyCheck"), "input/output safety checks");
assert.ok(UPLOAD.includes("creditAction('commit'"), "commit after output gate");
assert.ok(UPLOAD.indexOf("safetyCheck") < UPLOAD.indexOf("creditAction('hold'"), "input gate before credit hold");
assert.ok(UPLOAD.indexOf("creditAction('commit'") > UPLOAD.indexOf("safetyCheck(colorized.outCanvas"), "commit after output gate");
assert.ok(UPLOAD.includes("committed = true"), "credit commit must succeed before success UI");
assert.ok(UPLOAD.includes("handleClassifierFailure"), "classifier failure path separate from strikes");
assert.ok(!UPLOAD.includes("fd.append('file'"), "no image bytes in fetch body");

assert.ok(SAFETY.includes("classifier_error"), "fail closed on classifier error");
assert.ok(SAFETY.includes("blocked: true"), "classifier failure blocks");

assert.ok(WORKER.includes("czStrikePost"), "strike endpoint");
assert.ok(WORKER.includes("/api/strike"), "strike route");
assert.ok(WORKER.includes("CZ_STRIKE_MAX"), "strike limit constant");
assert.ok(WORKER.includes("expirationTtl: CZ_STRIKE_TTL"), "KV TTL on strike records");
assert.ok(WORKER.includes("czStrikeBump"), "atomic strike bump helper");
assert.ok(WORKER.includes("window_start"), "24h strike window on server counter");
assert.ok(WORKER.includes("NSFW_SAFETY_JS"), "embedded nsfw safety script");
assert.ok(WORKER.includes("env.ASSETS.fetch"), "serve vendor/models from same deploy");
const htmlEmbedded = WORKER.match(/const HTML = ("[\s\S]*?");\n    const SEO1/);
assert.ok(htmlEmbedded, "embedded homepage HTML present");
const htmlSrc = JSON.parse(htmlEmbedded[1]);
assert.ok(htmlSrc.includes("/js/nsfw-safety.js"), "homepage loads nsfw safety script");
assert.ok(htmlSrc.includes("do not detect or verify anyone's age"), "terms policy on homepage");
assert.ok(!htmlSrc.includes("nothing involving minors"), "homepage does not promise age detection");
const embedded = WORKER.match(/const UPLOAD_JS = ("[\s\S]*?");\n    const ROBOTS/);
assert.ok(embedded, "embedded UPLOAD_JS present");
const embeddedSrc = JSON.parse(embedded[1]);
assert.equal(embeddedSrc, UPLOAD, "UPLOAD_JS must match js/colorize-upload.js (run sync-upload-js.mjs)");
const safetyEmbedded = WORKER.match(/const NSFW_SAFETY_JS = ("[\s\S]*?");\n    const UPLOAD_JS/);
assert.ok(safetyEmbedded, "embedded NSFW_SAFETY_JS present");
assert.equal(JSON.parse(safetyEmbedded[1]), SAFETY, "NSFW_SAFETY_JS must match js/nsfw-safety.js");
assert.ok(WORKER.includes("/api/colorize") && WORKER.includes("404"), "api/colorize returns 404");

const sync = fs.readFileSync(path.join(ROOT, "scripts", "sync-upload-js.mjs"), "utf8");
assert.ok(sync.includes("JSON.stringify(uploadSrc)"), "upload sync script exists");

/** Strike TTL/limit logic (isolated from worker counter). */
const strikeSandbox = {};
vm.runInNewContext(
  `
  const CZ_STRIKE_TTL = 86400;
  const CZ_STRIKE_MAX = 5;
  const CZ_STRIKE_WINDOW_MS = 24 * 60 * 60 * 1000;
  function czStrikeRead(rec, now) {
    if (!rec || typeof rec !== "object" || !Number.isFinite(rec.window_start) || !Number.isFinite(rec.count)) {
      return { window_start: now, count: 0 };
    }
    if (now - Number(rec.window_start) >= CZ_STRIKE_WINDOW_MS) return { window_start: now, count: 0 };
    return { window_start: Number(rec.window_start), count: Number(rec.count) || 0 };
  }
  this.strikeBump = function(prev, now) {
    const base = czStrikeRead(prev, now);
    const count = base.count + 1;
    return {
      record: { window_start: base.window_start, count, updated_at: now },
      count,
      banned: count >= CZ_STRIKE_MAX,
      ttl: CZ_STRIKE_TTL,
    };
  };
  `,
  strikeSandbox,
);
let now = Date.now();
let rec = null;
let r = strikeSandbox.strikeBump(rec, now);
rec = r.record;
assert.equal(r.count, 1);
for (let i = 0; i < 4; i++) {
  now += 1000;
  r = strikeSandbox.strikeBump(rec, now);
  rec = r.record;
}
assert.equal(r.count, 5);
assert.ok(r.banned);
assert.equal(r.ttl, 86400);
r = strikeSandbox.strikeBump({ window_start: now - 86400001, count: 5 }, now + 1);
assert.equal(r.count, 1);
assert.ok(!r.banned);

console.log(
  JSON.stringify(
    {
      ok: true,
      checks: [
        "classifier_load_failure_blocks",
        "no_image_bytes_in_client_fetch",
        "credit_commit_after_output_gate",
        "strike_ttl_and_limit_logic",
        "api_colorize_404",
      ],
    },
    null,
    2,
  ),
);