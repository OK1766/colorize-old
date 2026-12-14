# Contributing

All changes to this site go through a GitHub pull request. Do not push straight to `main`, and do not treat a Cloudflare Pages direct-upload as a substitute for a PR.

The Pages project `colorizeold` is direct-upload (not Git-connected). After a PR merges, a separate Pages deploy is still required to change https://colorizeold.com. Keep secrets out of git, chat, and receipts; Pages secrets stay in the Cloudflare project only.

When you change upload or safety scripts, sync into `_worker.js` before you commit:

- `js/colorize-upload.js` → `node scripts/sync-upload-js.mjs` (inlined `UPLOAD_JS`)
- `js/nsfw-safety.js` → `node scripts/sync-nsfw-safety-js.mjs` (inlined `NSFW_SAFETY_JS`)
- `index.html` (homepage) → `node scripts/sync-index-html.mjs` (inlined `HTML`)

CI should run `node scripts/nsfw-safety-compliance.mjs` after those syncs.
