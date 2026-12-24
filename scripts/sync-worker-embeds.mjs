#!/usr/bin/env node
/**
 * Embed repo assets into _worker.js literals:
 * index.html -> HTML, js/* -> UPLOAD_JS, BA_SLIDER_JS, LANDING_CSS
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const WORKER = path.join(ROOT, "_worker.js");

function replaceLiteral(name, content) {
  const literal = `const ${name} = ${JSON.stringify(content)};`;
  let w = fs.readFileSync(WORKER, "utf8");
  const start = w.indexOf(`const ${name} = `);
  const end = w.indexOf(";\n", start);
  if (start < 0 || end < 0) throw new Error(`const ${name} not found in _worker.js`);
  w = w.slice(0, start) + literal + w.slice(end + 1);
  fs.writeFileSync(WORKER, w);
}

replaceLiteral("HTML", fs.readFileSync(path.join(ROOT, "index.html"), "utf8"));
replaceLiteral("UPLOAD_JS", fs.readFileSync(path.join(ROOT, "js/colorize-upload.js"), "utf8"));
replaceLiteral("BA_SLIDER_JS", fs.readFileSync(path.join(ROOT, "js/before-after-slider.js"), "utf8"));
replaceLiteral("LANDING_CSS", fs.readFileSync(path.join(ROOT, "css/landing.css"), "utf8"));

console.log("synced HTML, UPLOAD_JS, BA_SLIDER_JS, LANDING_CSS -> _worker.js");