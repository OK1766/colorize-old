/* SEO long-tail landing pages — batch 1 (injected into _worker.js) */
function seoLtEsc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function seoLtSlider(before, after, label) {
  const b = "/samples/" + before;
  const a = "/samples/" + after;
  const cap = seoLtEsc(label || "Before and after colorization");
  return `<div class="ba-slider" tabindex="0" role="group" aria-label="${cap}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
<img class="ba-after" src="${a}" alt="" loading="eager" decoding="async"/>
<div class="ba-clip"><img class="ba-before" src="${b}" alt="${cap} — black and white" loading="eager" decoding="async"/></div>
<span class="ba-handle" aria-hidden="true"></span>
<input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Reveal colorized result"/>
</div><div class="ba-labels"><span>Before · B&amp;W</span><span>After · colorized</span></div>`;
}
function seoLtPricing() {
  return `<h2 id="pricing">Free vs $9 vs $12 — HD watermark-free packs</h2>
<table class="pricing-compare">
<thead><tr><th></th><th>Free browser preview</th><th>Starter pack</th><th>Family Archive pack</th></tr></thead>
<tbody>
<tr><th scope="row">Price</th><td>$0 · on this page</td><td><strong>$9 once</strong> · <a href="/checkout-starter">10 HD photos</a></td><td class="tier-highlight"><strong>$12 once</strong> <span class="best">Best value · $0.24/photo</span> · <a href="/checkout">50 HD photos</a></td></tr>
<tr><th scope="row">Privacy</th><td>100% processed locally in your browser — photos never uploaded to our servers</td><td colspan="2">Full resolution on your private credits page after Stripe · zero watermark</td></tr>
<tr><th scope="row">Account</th><td>None</td><td colspan="2">None — one-time payment</td></tr>
</tbody>
</table>`;
}
function seoLtWidget() {
  return `<div class="card" id="free-try">
<p class="muted" style="margin:0 0 .5rem;font-size:.9rem"><strong>Free instant preview</strong> — 100% processed locally in your browser — photos never uploaded to servers.</p>
<div class="upload-drop" id="upload-drop" role="button" tabindex="0" aria-label="Upload black and white photo">
<strong>Drop a black-and-white photo here</strong>
<span class="hint" style="display:block;color:var(--muted);font-size:.88rem;margin-top:.35rem">JPEG/PNG/WebP · max ~10&nbsp;MB</span>
<input id="upload-input" type="file" accept="image/jpeg,image/png,image/webp" hidden/>
</div>
<p class="upload-status" id="upload-status" aria-live="polite"></p>
<div class="upload-preview" id="upload-preview" hidden>
<div class="ba-slider" id="upload-ba" tabindex="0" role="group" aria-label="Your photo before and after colorization" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
<img class="ba-after" id="upload-after" alt="Colorized preview"/>
<div class="ba-clip"><img class="ba-before" id="upload-before" alt="Your original black and white photo"/></div>
<span class="ba-handle" aria-hidden="true"></span>
<input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Reveal colorized result"/>
</div>
<div class="ba-labels"><span>Before</span><span>After · preview</span></div>
<div class="upload-actions"><a class="cta-secondary" id="upload-download" href="#" download="colorizeold-preview.jpg">Download preview JPEG</a></div>
<div class="upload-upsell" id="upload-upsell" hidden>
<p style="margin:0 0 .5rem"><strong>Want full-resolution HD with no watermark?</strong></p>
${seoLtPricing().replace('<h2 id="pricing">Free vs $9 vs $12 — HD watermark-free packs</h2>', "")}
<div class="cta-row"><a class="cta" id="upload-pay" href="/checkout" target="_blank" rel="noopener">Colorize 50 photos — $12 once</a><a class="cta-secondary" href="/checkout-starter" target="_blank" rel="noopener">10 photos — $9 once</a></div>
</div>
</div>
</div>`;
}
function seoLtAllPages() {
  const b1 = typeof SEO_LT_BATCH1 !== "undefined" ? SEO_LT_BATCH1 : [];
  const b2 = typeof SEO_LT_BATCH2 !== "undefined" ? SEO_LT_BATCH2 : [];
  return b1.concat(b2);
}
function seoLtHub() {
  const links = seoLtAllPages().map((p) => `<li><a href="${p.path}">${seoLtEsc(p.shortTitle || p.h1)}</a></li>`).join("");
  return `<nav class="card seo-hub" aria-label="Related photo guides"><h2 style="margin:0 0 .6rem;font-size:1.05rem">More photo-type guides</h2><ul>${links}</ul></nav>`;
}
function seoLtRender(p) {
  const path = p.path;
  const url = SEO_ORIGIN + path;
  const faqLd = p.faqs.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  }));
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", name: p.title, description: p.description, url },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Colorize Old", item: SEO_ORIGIN + "/" },
          { "@type": "ListItem", position: 2, name: p.h1, item: url },
        ],
      },
      { "@type": "FAQPage", mainEntity: faqLd },
    ],
  };
  const faqHtml = p.faqs
    .map((f) => `<details><summary>${seoLtEsc(f.question)}</summary><p>${seoLtEsc(f.answer)}</p></details>`)
    .join("");
  const body = `<p class="muted"><a href="/">← Colorize Old</a></p>
<h1>${seoLtEsc(p.h1)}</h1>
<p class="muted">Updated 2026-12-24</p>
${seoLtWidget()}
<div class="card"><p class="muted" style="margin:0 0 .5rem">Example · drag to compare</p>${seoLtSlider(p.demoBefore, p.demoAfter, p.h1)}</div>
${seoLtPricing()}
${p.bodyHtml}
<h2>FAQ</h2><div class="faq">${faqHtml}</div>
${seoLtHub()}
<footer>Colorize Old · questions: <a href="mailto:hello@colorizeold.com">hello@colorizeold.com</a> · orders: <a href="mailto:fulfill@colorizeold.com">fulfill@colorizeold.com</a></footer>
<script src="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.0/dist/ort.min.js" defer></script>
<script src="/js/before-after-slider.js" defer></script>
<script src="/js/colorize-upload.js" defer></script>`;
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${seoLtEsc(p.title)}</title>
<meta name="description" content="${seoLtEsc(p.description)}"/>
<link rel="canonical" href="${url}"/>
<meta name="robots" content="index,follow"/>
<meta property="og:site_name" content="Colorize Old"/>
<meta property="og:title" content="${seoLtEsc(p.title)}"/>
<meta property="og:description" content="${seoLtEsc(p.description)}"/>
<meta property="og:url" content="${url}"/>
<meta property="og:image" content="${SEO_ORIGIN}/og.jpg"/>
<link rel="stylesheet" href="/css/landing.css"/>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head><body><main>${body}</main>
<script>document.querySelectorAll(".ba-slider").forEach(function(el){if(window.ColorizeBeforeAfter)ColorizeBeforeAfter.init(el);});</script>
</body></html>`;
}
function seoLtForPath(path) {
  const clean = path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;
  return seoLtAllPages().find((p) => p.path === clean);
}