#!/usr/bin/env bash
# Mirrors .github/workflows/build-gate.yml (all steps after checkout).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

npm ci
cp _worker.js _worker.check.mjs && node --check _worker.check.mjs
node scripts/worker-fetch-smoke.mjs
node scripts/parse-html-gate.mjs
node scripts/guides-queue-compliance.mjs
node scripts/verify-scheduled-gate.mjs
node scripts/seo-sitemap-compliance.mjs
npx wrangler pages functions build .