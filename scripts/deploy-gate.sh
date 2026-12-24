#!/usr/bin/env bash
# Mirrors .github/workflows/build-gate.yml (all steps after checkout).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

npm ci
node scripts/generate-seo-lt-batch1.mjs
node scripts/generate-seo-lt-batch2.mjs
node scripts/inject-seo-lt.mjs
node scripts/embed-samples.mjs
node scripts/sync-worker-embeds.mjs
node scripts/seo-lt-similarity.mjs
WORKER_CHECK="$(mktemp --tmpdir="$ROOT" _worker.check.XXXXXX.mjs)"
trap 'rm -f "$WORKER_CHECK"' EXIT
cp _worker.js "$WORKER_CHECK"
node --check "$WORKER_CHECK"
node scripts/worker-fetch-smoke.mjs
node scripts/parse-html-gate.mjs
node scripts/ci_product_jsonld.mjs
node scripts/guides-queue-compliance.mjs
node scripts/verify-scheduled-gate.mjs
node scripts/seo-sitemap-compliance.mjs
npx wrangler pages functions build .