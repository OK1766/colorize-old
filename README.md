# Colorize Old

Black & white → color photo restoration online.

- Product: https://colorizeold.com  
- Free upload preview, then optional paid credits  
- Self-host ONNX colorization (Zhang ECCV2016 lineage)

Public presence for Cloudflare for Startups eligibility (t2344u).

## Deploying

**Production** uploads to Cloudflare Pages project `colorizeold` only through the box **`mkdeploy`** path (worker-only upload — not `wrangler pages deploy` from this repo root).

Before you deploy from the box, run the same checks as GitHub `build-gate` locally:

```bash
npm run deploy
```

This runs `scripts/deploy-gate.sh` only; it does not upload anything. Do not use `wrangler pages deploy .` from the repo — it would ship `drafts/`, `scripts/`, `package.json`, and other non-production files.