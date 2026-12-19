#!/usr/bin/env node
/**
 * Embed js/colorize-upload.js into _worker.js as UPLOAD_JS (must stay in sync).
 * Run from repo root: node scripts/sync-upload-js.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const WORKER = path.join(ROOT, "_worker.js");
const UPLOAD = path.join(ROOT, "js", "colorize-upload.js");

const uploadSrc = fs.readFileSync(UPLOAD, "utf8");
const worker = fs.readFileSync(WORKER, "utf8");
const marker = "const UPLOAD_JS = ";
const start = worker.indexOf(marker);
if (start < 0) throw new Error("UPLOAD_JS marker not found in _worker.js");
let i = start + marker.length;
if (worker[i] !== '"') throw new Error("UPLOAD_JS is not a JSON string");
i++;
while (i < worker.length) {
  if (worker[i] === "\\") {
    i += 2;
    continue;
  }
  if (worker[i] === '"') break;
  i++;
}
if (i >= worker.length) throw new Error("Unterminated UPLOAD_JS string");
const encoded = JSON.stringify(uploadSrc);
const next = worker.slice(0, start) + marker + encoded + worker.slice(i + 1);
if (next === worker) {
  console.log("UPLOAD_JS already in sync (" + uploadSrc.length + " chars)");
  process.exit(0);
}
fs.writeFileSync(WORKER, next);
console.log("Updated UPLOAD_JS (" + uploadSrc.length + " chars)");