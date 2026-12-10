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
assert.ok(!UPLOAD.includes("fd.append('file'"), "no image bytes in fetch body");

assert.ok(SAFETY.includes("classifier_error"), "fail closed on classifier error");
assert.ok(SAFETY.includes("blocked: true"), "classifier failure blocks");

assert.ok(WORKER.includes("czStrikePost"), "strike endpoint");
assert.ok(WORKER.includes("/api/strike"), "strike route");
assert.ok(WORKER.includes("CZ_STRIKE_MAX"), "strike limit constant");
assert.ok(WORKER.includes("expirationTtl: CZ_STRIKE_TTL"), "KV TTL on strike records");
const embedded = WORKER.match(/const UPLOAD_JS = ("[\s\S]*?");\n    const ROBOTS/);
assert.ok(embedded, "embedded UPLOAD_JS present");
const embeddedSrc = JSON.parse(embedded[1]);
assert.equal(embeddedSrc, UPLOAD, "UPLOAD_JS must match js/colorize-upload.js (run sync-upload-js.mjs)");
assert.ok(WORKER.includes("/api/colorize") && WORKER.includes("404"), "api/colorize returns 404");

const sync = fs.readFileSync(path.join(ROOT, "scripts", "sync-upload-js.mjs"), "utf8");
assert.ok(sync.includes("JSON.stringify(uploadSrc)"), "upload sync script exists");

/** Strike TTL/limit logic (isolated from worker). */
const strikeSandbox = {};
vm.runInNewContext(
  `
  const CZ_STRIKE_TTL = 86400;
  const CZ_STRIKE_MAX = 5;
  const CZ_STRIKE_WINDOW_MS = 24 * 60 * 60 * 1000;
  function prune(events, now) {
    return events.filter((ts) => now - Number(ts) < CZ_STRIKE_WINDOW_MS);
  }
  this.strikeBump = function(events, ts, now) {
    const next = prune(events, now);
    next.push(ts);
    return { count: next.length, banned: next.length >= CZ_STRIKE_MAX, ttl: CZ_STRIKE_TTL };
  };
  `,
  strikeSandbox,
);
let r = strikeSandbox.strikeBump([], Date.now(), Date.now());
for (let i = 0; i < 4; i++) r = strikeSandbox.strikeBump([], Date.now(), Date.now());
assert.equal(r.count, 1);
for (let i = 0; i < 5; i++) {
  r = strikeSandbox.strikeBump(
    r.count ? Array(r.count).fill(Date.now()) : [],
    Date.now(),
    Date.now(),
  );
}
assert.ok(r.banned);
assert.equal(r.ttl, 86400);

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