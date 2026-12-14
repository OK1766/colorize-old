#!/usr/bin/env node
/** Regenerate embedded HTML for slugs that already exist in CZ_POSTS (after draft edits). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const slugs = process.argv.slice(2);
if (!slugs.length) {
  console.error("usage: refresh-queued-post-html.mjs <slug> [...]");
  process.exit(2);
}

let w = fs.readFileSync(path.join(ROOT, "_worker.js"), "utf8");
for (const slug of slugs) {
  const html = fs.readFileSync(path.join(ROOT, "drafts", `${slug}.html`), "utf8");
  const pathLit = `  { path: '/${slug}', date: '`;
  const start = w.indexOf(pathLit);
  if (start < 0) throw new Error(`missing entry /${slug}`);
  const htmlStart = w.indexOf("html: ", start);
  const htmlEnd = w.indexOf(" },\n", htmlStart);
  if (htmlStart < 0 || htmlEnd < 0) throw new Error(`malformed entry /${slug}`);
  const before = w.slice(0, htmlStart + "html: ".length);
  const after = w.slice(htmlEnd);
  w = before + JSON.stringify(html) + after;
}
fs.writeFileSync(path.join(ROOT, "_worker.js"), w);
console.log("refreshed:", slugs.join(", "));