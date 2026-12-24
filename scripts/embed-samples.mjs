#!/usr/bin/env node
/** Refresh const SAMPLES in _worker.js from samples/*.jpg (base64). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SAMPLE_DIR = path.join(ROOT, "samples");
const WORKER = path.join(ROOT, "_worker.js");

const files = fs.readdirSync(SAMPLE_DIR).filter((f) => /\.(jpe?g|webp)$/i.test(f)).sort();
const obj = {};
for (const f of files) {
  obj[f] = fs.readFileSync(path.join(SAMPLE_DIR, f)).toString("base64");
}
const literal = "const SAMPLES = " + JSON.stringify(obj) + ";";
let w = fs.readFileSync(WORKER, "utf8");
const start = w.indexOf("const SAMPLES = ");
const end = w.indexOf(";\n", start);
if (start < 0 || end < 0) throw new Error("const SAMPLES not found");
w = w.slice(0, start) + literal + w.slice(end + 1);
fs.writeFileSync(WORKER, w);
console.log("embedded", files.length, "samples:", files.join(", "));