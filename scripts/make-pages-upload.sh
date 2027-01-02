#!/usr/bin/env bash
# Build the production upload folder for Cloudflare Pages project "colorizeold".
# Upload ONLY this folder:  npx wrangler pages deploy <out> --project-name=colorizeold --branch=main
# Never run "wrangler pages deploy ." from the repo root: that ships drafts/, scripts/, lib/,
# package.json, README.md and other repo-only files as public static assets.
#
# The list below is the file manifest of production deployment 26abe952 (2026-12-29) minus the
# repo-only files (.github/, .gitignore, CONTRIBUTING.md, README.md, drafts/, lib/, package*.json, scripts/).
# _worker.js, _headers, _redirects and _routes.json are Pages config/worker files and are always included.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-$ROOT/.pages-upload}"
FILES=(
  _worker.js _headers _redirects _routes.json
  index.html terms.html
  colorize-black-and-white-photo.html how-to-colorize-old-family-photos.html
  how-to-date-an-old-photograph.html restore-old-family-photo.html
  og.jpg robots.txt sitemap.xml
  css/landing.css
  js/before-after-slider.js js/colorize-upload.js js/nsfw-safety.js
  js/vendor/nsfwjs.min.js js/vendor/tf.min.js
  models/nsfw-mobilenet/group1-shard1of1 models/nsfw-mobilenet/model.json
  samples/demo-family-after.jpg samples/demo-family-before.jpg
  samples/demo-street-after.jpg samples/demo-street-before.jpg
  samples/demo-wedding-after.jpg samples/demo-wedding-before.jpg
)
rm -rf "$OUT"
mkdir -p "$OUT"
for f in "${FILES[@]}"; do
  [ -f "$ROOT/$f" ] || { echo "missing $f" >&2; exit 1; }
  mkdir -p "$OUT/$(dirname "$f")"
  cp "$ROOT/$f" "$OUT/$f"
done
for bad in drafts scripts lib node_modules package.json package-lock.json README.md CONTRIBUTING.md .git .github .gitignore; do
  [ -e "$OUT/$bad" ] && { echo "repo-only path leaked into upload: $bad" >&2; exit 1; }
done
[ -e "$OUT/404.html" ] && echo "note: 404.html present" || echo "note: no 404.html; _worker.js turns the Pages index.html fallback into a real 404"
echo "upload folder ready: $OUT ($(find "$OUT" -type f | wc -l) files)"
