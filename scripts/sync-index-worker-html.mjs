#!/usr/bin/env node
/** Sync index.html into _worker.js const HTML = "..." */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const literal = "const HTML = " + JSON.stringify(html) + ";";
let w = fs.readFileSync(path.join(ROOT, "_worker.js"), "utf8");
const start = w.indexOf("const HTML = ");
const end = w.indexOf(";\n", start);
if (start < 0 || end < 0) throw new Error("const HTML not found");
w = w.slice(0, start) + literal + w.slice(end + 1);
fs.writeFileSync(path.join(ROOT, "_worker.js"), w);
console.log("synced index.html -> _worker.js HTML (" + html.length + " bytes)");