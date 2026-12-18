# getyarned.com

Static marketing site for Yarned (Clockstoppers LLC), served by GitHub Pages from `main` with the custom domain in `CNAME`.

- `index.html`: landing page + waitlist form (posts to the Loops form endpoint in `assets/waitlist.js`).
- `privacy/`, `support/`, `terms/`: policy pages (App Store Connect links to `/privacy/` and `/support/`).
- Edit a file and push to `main`; Pages redeploys in about a minute.

## Hosting move (Dec 2026)

Cloudflare Pages project `yarned-site` builds every push (no build step, output `/`). `main` deploys to yarned-site.pages.dev; other branches get preview URLs. `_headers` sets HSTS and the security headers there (GitHub Pages ignores it). getyarned.com moves over once its nameservers point to Cloudflare.
