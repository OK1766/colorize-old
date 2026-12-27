#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const file = path.join(ROOT, "index.html");
let html = fs.readFileSync(file, "utf8");

const sliderCss = `
html{overflow-x:hidden}
body{overflow-x:hidden}
.ba-slider{--ba-pct:50%;position:relative;width:100%;max-width:100%;margin:1rem 0;border-radius:12px;overflow:hidden;border:1px solid #2a2f3a;touch-action:none;user-select:none}
.ba-slider img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
.ba-slider .ba-clip{position:absolute;inset:0;width:var(--ba-pct,50%);overflow:hidden;z-index:2;border-right:3px solid var(--accent)}
.ba-slider .ba-clip img{width:100%;height:100%;object-fit:cover}
.ba-slider .ba-after{z-index:1}
.ba-handle{position:absolute;top:0;bottom:0;left:var(--ba-pct,50%);width:3px;background:var(--accent);transform:translateX(-50%);z-index:3;pointer-events:none}
.ba-range{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;z-index:4;margin:0}
.ba-labels{display:flex;justify-content:space-between;font-size:.75rem;color:var(--muted);margin-top:.35rem}
.pricing-compare{width:100%;border-collapse:collapse;font-size:.88rem;margin:1rem 0}
.pricing-compare th,.pricing-compare td{border:1px solid #2a2f3a;padding:.55rem .45rem;text-align:left;vertical-align:top}
.pricing-compare th{background:#0f1115;font-weight:600}
.pricing-compare .tier-highlight{background:linear-gradient(180deg,#1e2a1a 0%,var(--card) 100%)}
.pricing-compare .best{font-size:.7rem;text-transform:uppercase;letter-spacing:.05em;color:#9ddeb8}
.upload-upsell{margin-top:1rem;padding:1rem;background:#15241c;border:1px solid #2a5a3a;border-radius:12px}
.seo-hub ul{columns:2;gap:1.5rem;padding-left:1.1rem;font-size:.85rem}
@media(max-width:390px){main{padding:1.75rem .85rem 5rem}.pricing-compare{font-size:.8rem}.seo-hub ul{columns:1}}
`;

if (!html.includes("ba-slider")) {
  html = html.replace("</style><script type=\"application/ld+json\">", sliderCss + "</style><link rel=\"stylesheet\" href=\"/css/landing.css\"/><script type=\"application/ld+json\">");
}

const heroSlider = `<div class="card" id="hero-compare" style="padding:1rem 1rem .5rem">
<p class="muted" style="margin:0 0 .5rem;font-size:.9rem">Drag the handle — black &amp; white ↔ colorized (same model as your free upload)</p>
<div class="ba-slider" tabindex="0" role="group" aria-label="Before and after colorization sample" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
<img class="ba-after" src="/samples/demo-wedding-after.jpg" alt="" width="432" height="540" loading="eager" decoding="async"/>
<div class="ba-clip"><img class="ba-before" src="/samples/demo-wedding-before.jpg" alt="Black and white wedding portrait sample" width="432" height="540" loading="eager" decoding="async"/></div>
<span class="ba-handle" aria-hidden="true"></span>
<input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Reveal colorized result"/>
</div>
<div class="ba-labels"><span>Before · B&amp;W</span><span>After · colorized</span></div>
</div>`;

if (!html.includes("id=\"hero-compare\"")) {
  html = html.replace(
    "<p class=\"lead\">Bring family and historical photos back to life.",
    heroSlider + "<p class=\"lead\">Bring family and historical photos back to life.",
  );
}

const uploadBlockOld = `<div class="upload-preview" id="upload-preview" hidden>
<div class="upload-grid">
<figure><img id="upload-before" alt="Your original"/><figcaption>Before</figcaption></figure>
<figure><img id="upload-after" alt="Colorized preview"/><figcaption>Colorized preview</figcaption></figure>
</div>
<div class="upload-actions">
<a class="cta-secondary" id="upload-download" href="#" download="colorizeold-preview.jpg">Download color JPEG</a>
<a class="cta" id="upload-pay" href="https://buy.stripe.com/eVq7sLe8ugCA9db4Tt0gw00" target="_blank" rel="noopener">Colorize 50 photos — $12 once</a>
</div>
<p class="upload-next"><a href="https://buy.stripe.com/eVq7sLe8ugCA9db4Tt0gw00" target="_blank" rel="noopener noreferrer">Like it? Colorize 50 photos — $12 once</a> · <a class="upload-starter" href="/checkout-starter" target="_blank" rel="noopener noreferrer">Or 10 photos — $9 once</a></p>
</div>`;

const uploadBlockNew = `<div class="upload-preview" id="upload-preview" hidden>
<div class="ba-slider" id="upload-ba" tabindex="0" role="group" aria-label="Your photo before and after colorization" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
<img class="ba-after" id="upload-after" alt="Colorized preview"/>
<div class="ba-clip"><img class="ba-before" id="upload-before" alt="Your original black and white photo"/></div>
<span class="ba-handle" aria-hidden="true"></span>
<input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Reveal colorized result"/>
</div>
<div class="ba-labels"><span>Before</span><span>After · preview</span></div>
<div class="upload-actions">
<a class="cta-secondary" id="upload-download" href="#" download="colorizeold-preview.jpg">Download preview JPEG</a>
</div>
<div class="upload-upsell" id="upload-upsell" hidden>
<p style="margin:0 0 .5rem"><strong>Want full-resolution HD with no watermark?</strong></p>
<table class="pricing-compare"><thead><tr><th>Option</th><th>What you get</th></tr></thead><tbody>
<tr><td><strong>Free browser preview</strong></td><td>Instant · 100% local in your browser · preview resolution · subtle watermark on download</td></tr>
<tr><td><strong>Starter · $9 once</strong></td><td><a href="/checkout-starter">10 full-resolution HD photos</a> · zero watermark · one-time · no account</td></tr>
<tr class="tier-highlight"><td><strong>Family Archive · $12 once</strong> <span class="best">Best value · $0.24/photo</span></td><td><a href="/checkout">50 full-resolution HD photos</a> · zero watermark · one-time · no account</td></tr>
</tbody></table>
<div class="cta-row" style="margin-top:.75rem">
<a class="cta" id="upload-pay" href="/checkout" target="_blank" rel="noopener">Colorize 50 photos — $12 once</a>
<a class="cta-secondary" href="/checkout-starter" target="_blank" rel="noopener">10 photos — $9 once</a>
</div>
</div>
</div>`;

html = html.replace(uploadBlockOld, uploadBlockNew);

const pricingTable = `<h2 id="pricing">Free vs paid — compare at a glance</h2>
<table class="pricing-compare">
<thead><tr><th></th><th>Free browser preview</th><th>Starter pack</th><th>Family Archive pack</th></tr></thead>
<tbody>
<tr><th scope="row">Price</th><td>$0 · on this page</td><td><strong>$9 once</strong> · <a href="/checkout-starter">10 photos</a></td><td class="tier-highlight"><strong>$12 once</strong> <span class="best">Best value</span> · <a href="/checkout">50 photos</a> · ≈ $0.24/photo</td></tr>
<tr><th scope="row">Where it runs</th><td>100% in your browser — photos never uploaded to servers</td><td colspan="2">Private credits page after Stripe · full HD download · zero watermark</td></tr>
<tr><th scope="row">Account</th><td>None</td><td colspan="2">None — bookmark your private link after payment</td></tr>
<tr><th scope="row">Best for</th><td>Try one photo now</td><td>A handful of keepsakes</td><td>Albums, reunions, genealogy batches</td></tr>
</tbody>
</table>`;

if (!html.includes("id=\"pricing\"")) {
  html = html.replace("<h2 id=\"how\">How it works</h2>", pricingTable + "\n<h2 id=\"how\">How it works</h2>");
}

// Remove giant inline base64 sample line
html = html.replace(/<figure class="shot"><img src="data:image[^"]*"[^>]*><\/figure>\s*/g, "");

const sampleSliders = `<figure class="shot" style="padding:1rem">
<div class="ba-slider" tabindex="0" role="group" aria-label="Street scene before and after">
<img class="ba-after" src="/samples/demo-street-after.jpg" alt="" width="540" height="360" loading="lazy" decoding="async"/>
<div class="ba-clip"><img class="ba-before" src="/samples/demo-street-before.jpg" alt="Vintage street scene in black and white" width="540" height="360" loading="lazy"/></div>
<span class="ba-handle" aria-hidden="true"></span>
<input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Reveal colorized street scene"/>
</div>
<figcaption>Historic street · drag to compare</figcaption>
</figure>
<figure class="shot" style="padding:1rem">
<div class="ba-slider" tabindex="0" role="group" aria-label="Family portrait before and after">
<img class="ba-after" src="/samples/demo-family-after.jpg" alt="" width="480" height="400" loading="lazy" decoding="async"/>
<div class="ba-clip"><img class="ba-before" src="/samples/demo-family-before.jpg" alt="Family portrait in black and white" width="480" height="400" loading="lazy"/></div>
<span class="ba-handle" aria-hidden="true"></span>
<input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Reveal colorized family portrait"/>
</div>
<figcaption>Family portrait · procedural demo sample</figcaption>
</figure>`;

html = html.replace(
  "<p class=\"muted-lead\">Each sample shows the original black-and-white on the left",
  "<p class=\"muted-lead\">Drag each sample to compare black-and-white with colorized results.",
);
if (!html.includes("demo-street-after")) {
  html = html.replace(
    "<p class=\"muted-lead\">Drag each sample to compare black-and-white with colorized results.",
    "<p class=\"muted-lead\">Drag each sample to compare black-and-white with colorized results. Same model as the free upload above.</p>\n" + sampleSliders,
  );
}

const hub = `<nav class="card seo-hub" aria-label="Photo type guides">
<h2 style="margin:0 0 .75rem;font-size:1.1rem">Guides by photo type</h2>
<ul>
<li><a href="/colorize-1940s-wedding-photo">1940s wedding photos</a></li>
<li><a href="/colorize-faded-sepia-family-portrait">Faded sepia family portraits</a></li>
<li><a href="/colorize-wwi-wwii-military-photo">WWI &amp; WWII military photos</a></li>
<li><a href="/colorize-chinese-old-photo">Old Chinese family photos · 老照片上色</a></li>
<li><a href="/colorize-japanese-old-photo">Old Japanese family photos</a></li>
<li><a href="/colorize-victorian-portrait-photo">Victorian &amp; Edwardian portraits</a></li>
<li><a href="/colorize-1950s-family-photo">1950s family &amp; holiday photos</a></li>
<li><a href="/colorize-vintage-car-street-photo">Vintage cars &amp; street scenes</a></li>
<li><a href="/colorize-old-school-class-photo">School class &amp; graduation photos</a></li>
<li><a href="/colorize-damaged-torn-black-and-white-photo">Faded, creased &amp; low-contrast B&amp;W</a></li>
</ul>
</nav>`;

if (!html.includes("colorize-1940s-wedding-photo")) {
  html = html.replace(
    "<p style=\"color:var(--muted);font-size:.9rem;margin-top:2rem\">Guides:",
    hub + "\n<p style=\"color:var(--muted);font-size:.9rem;margin-top:2rem\">Guides:",
  );
}

if (!html.includes("before-after-slider.js")) {
  html = html.replace(
    "<script src=\"/js/colorize-upload.js\" defer></script>",
    "<script src=\"/js/before-after-slider.js\" defer></script>\n<script src=\"/js/colorize-upload.js\" defer></script>",
  );
}

fs.writeFileSync(file, html);
console.log("patched index.html", html.length, "bytes");