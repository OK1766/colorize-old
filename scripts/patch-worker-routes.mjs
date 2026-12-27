#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WORKER = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), "_worker.js");
let w = fs.readFileSync(WORKER, "utf8");

if (!w.includes("const BA_SLIDER_JS = ")) {
  w = w.replace(
    "const UPLOAD_JS = ",
    "const BA_SLIDER_JS = \"\";\n    const LANDING_CSS = \"\";\n    const UPLOAD_JS = ",
  );
}

if (!w.includes("/js/before-after-slider.js")) {
  w = w.replace(
    `if (path === '/js/colorize-upload.js') {
      return new Response(UPLOAD_JS, {
        headers: {
          'content-type': 'application/javascript; charset=utf-8',
          'cache-control': 'public, max-age=300',
          'x-content-type-options': 'nosniff',
        },
      });
    }`,
    `if (path === '/js/before-after-slider.js') {
      return new Response(BA_SLIDER_JS, {
        headers: {
          'content-type': 'application/javascript; charset=utf-8',
          'cache-control': 'public, max-age=300',
          'x-content-type-options': 'nosniff',
        },
      });
    }

    if (path === '/css/landing.css') {
      return new Response(LANDING_CSS, {
        headers: {
          'content-type': 'text/css; charset=utf-8',
          'cache-control': 'public, max-age=300',
        },
      });
    }

    if (path === '/js/colorize-upload.js') {
      return new Response(UPLOAD_JS, {
        headers: {
          'content-type': 'application/javascript; charset=utf-8',
          'cache-control': 'public, max-age=300',
          'x-content-type-options': 'nosniff',
        },
      });
    }`,
  );
}

if (!w.includes("seoLtForPath(path)")) {
  w = w.replace(
    "function seoRoute(request, url, path, SITEMAP) {\n  if (request.method !== \"GET\" && request.method !== \"HEAD\") return null;",
    `function seoRoute(request, url, path, SITEMAP) {\n  if (request.method !== "GET" && request.method !== "HEAD") return null;\n  const seoLtPage = typeof seoLtForPath === "function" ? seoLtForPath(path) : null;\n  if (seoLtPage) {\n    return new Response(seoLtRender(seoLtPage), {\n      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" },\n    });\n  }`,
  );
}

if (!w.includes("seoLtSitemap")) {
  w = w.replace(
    `return new Response(SITEMAP.replace("</urlset>", entries + "\\n  <url><loc>" + SEO_ORIGIN + "/colorize-old-vs-myheritage</loc>`,
    `const seoLtSitemap = (typeof seoLtAllPages === "function" ? seoLtAllPages() : []).map((p) => "  <url><loc>" + SEO_ORIGIN + p.path + "</loc><lastmod>2026-12-24</lastmod></url>").join("\\n");
    return new Response(SITEMAP.replace("</urlset>", entries + "\\n" + seoLtSitemap + "\\n  <url><loc>" + SEO_ORIGIN + "/colorize-old-vs-myheritage</loc>`,
  );
}

fs.writeFileSync(WORKER, w);
console.log("patched worker routes + seo LT hooks");