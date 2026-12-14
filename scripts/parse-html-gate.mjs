#!/usr/bin/env node
/**
 * Parse every static *.html at repo root and under drafts/ (well-formed tree).
 * Run from repo root: node scripts/parse-html-gate.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parse } from "parse5";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

function htmlFiles(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith(".html"))
    .map((d) => path.join(dir, d.name));
}

const targets = [
  ...htmlFiles(ROOT),
  ...htmlFiles(path.join(ROOT, "drafts")),
].sort();

assert.ok(targets.length > 0, "expected at least one .html file");

const errors = [];
for (const file of targets) {
  const rel = path.relative(ROOT, file);
  const html = fs.readFileSync(file, "utf8");
  try {
    const doc = parse(html);
    assert.equal(doc.nodeName, "#document", `${rel}: root`);
    const htmlEl = doc.childNodes.find((n) => n.nodeName === "html");
    assert.ok(htmlEl, `${rel}: missing <html>`);
  } catch (e) {
    errors.push({ file: rel, message: e instanceof Error ? e.message : String(e) });
  }
}

if (errors.length) {
  console.error(JSON.stringify({ ok: false, errors }, null, 2));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify({ ok: true, parsed: targets.map((f) => path.relative(ROOT, f)) }, null, 2));
}