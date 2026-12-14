#!/usr/bin/env node
/**
 * Embed index.html into _worker.js as HTML (homepage worker must match repo).
 * Run from repo root: node scripts/sync-index-html.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const WORKER = path.join(ROOT, "_worker.js");
const INDEX = path.join(ROOT, "index.html");

const htmlSrc = fs.readFileSync(INDEX, "utf8");
let worker = fs.readFileSync(WORKER, "utf8");
const marker = "const HTML = ";
const endMarker = ";\n    const SEO1 = ";
const start = worker.indexOf(marker);
if (start < 0) throw new Error("HTML marker not found in _worker.js");
const end = worker.indexOf(endMarker, start);
if (end < 0) throw new Error("SEO1 marker not found after HTML in _worker.js");
const encoded = JSON.stringify(htmlSrc);
const next = worker.slice(0, start) + marker + encoded + worker.slice(end);
if (next === worker) {
  console.log("HTML already in sync (" + htmlSrc.length + " chars)");
  process.exit(0);
}
fs.writeFileSync(WORKER, next);
console.log("Updated embedded HTML (" + htmlSrc.length + " chars)");