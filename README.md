# Colorize Old

Black & white → color photo restoration online.

- Product: https://colorizeold.com  
- Free upload preview, then optional paid credits  
- Self-host ONNX colorization (Zhang ECCV2016 lineage)

Public presence for Cloudflare for Startups eligibility (t2344u).

## Deploying

The Cloudflare Pages project `colorizeold` uses direct upload (not Git-connected). **Publish only with:**

```bash
npm run deploy
```

That runs the same checks as the GitHub `build-gate` workflow, then uploads the repo root to Pages project `colorizeold`. Do not deploy with `wrangler pages deploy` alone or skip the gate.
