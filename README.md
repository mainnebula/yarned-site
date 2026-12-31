# getyarned.com

Static marketing site for Yarned (Clockstoppers LLC), served by GitHub Pages from `main` with the custom domain in `CNAME`.

- `index.html`: landing page + waitlist form (posts to the Loops form endpoint in `assets/waitlist.js`).
- `privacy/`, `support/`, `terms/`: policy pages (App Store Connect links to `/privacy/` and `/support/`).
- Edit a file and push to `main`; Pages redeploys in about a minute.

## Hosting move (Dec 2026)

Cloudflare Pages project `yarned-site` builds every push (no build step, output `/`). `main` deploys to yarned-site.pages.dev; other branches get preview URLs. `_headers` sets HSTS and the security headers there (GitHub Pages ignores it). getyarned.com moves over once its nameservers point to Cloudflare.

## App Store launch (branch app-store-live)
App Store links point to id6837708277 (Apple ID filled Dec 20). Merge to main once the app shows in the store.
(App Store Connect > App Information > Apple ID) and merge to main:

    sed -i '' "s/__APP_ID__/1234567890/g" $(grep -rl __APP_ID__ --include=*.html .)

The badge (`assets/img/app-store-badge.svg`) is Apple's official black US badge, unmodified.
`assets/waitlist.js` stays in the repo but no page loads it any more.

## Stop the slop! (branch slop-page)
`slop/` + `assets/slop/`: where viewers of the "Is it SLOP?!" videos send a pattern. Its service is `apps/slop-worker` in mainnebula/plushie (setup steps there). Preview only: with `data-service` empty on the html tag, nothing is sent or kept.
To publish: service on, `data-service` set, `data-preview` removed, and the date at the top of `privacy/` updated.
