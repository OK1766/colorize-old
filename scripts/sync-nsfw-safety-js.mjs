#!/usr/bin/env node
/**
 * Embed js/nsfw-safety.js into _worker.js as NSFW_SAFETY_JS (must stay in sync).
 * Run from repo root: node scripts/sync-nsfw-safety-js.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const WORKER = path.join(ROOT, "_worker.js");
const SAFETY = path.join(ROOT, "js", "nsfw-safety.js");

const safetySrc = fs.readFileSync(SAFETY, "utf8");
let worker = fs.readFileSync(WORKER, "utf8");
const marker = "const NSFW_SAFETY_JS = ";
const start = worker.indexOf(marker);
if (start < 0) throw new Error("NSFW_SAFETY_JS marker not found in _worker.js — add it before running sync");
let i = start + marker.length;
if (worker[i] !== '"') throw new Error("NSFW_SAFETY_JS is not a JSON string");
i++;
while (i < worker.length) {
  if (worker[i] === "\\") {
    i += 2;
    continue;
  }
  if (worker[i] === '"') break;
  i++;
}
if (i >= worker.length) throw new Error("Unterminated NSFW_SAFETY_JS string");
const encoded = JSON.stringify(safetySrc);
const next = worker.slice(0, start) + marker + encoded + worker.slice(i + 1);
if (next === worker) {
  console.log("NSFW_SAFETY_JS already in sync (" + safetySrc.length + " chars)");
  process.exit(0);
}
fs.writeFileSync(WORKER, next);
console.log("Updated NSFW_SAFETY_JS (" + safetySrc.length + " chars)");