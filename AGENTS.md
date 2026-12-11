# Agent instructions — BAILAPPS web

## Project

This is the actual bilingual BAILAPPS personal portfolio package supplied on 2026-12-11. It is not the earlier one-page concept site. Keep the 17 original deployed-file candidates under `dist/` intact unless a specific change is requested.

## Architecture

- Zero-build static HTML/CSS/JavaScript.
- English at the root and Spanish under `es/`.
- FocusLab timer JavaScript at `dist/assets/focus-timer.js`.
- GitHub Actions validates code but never publishes.
- Cloudflare Worker name `bailapps`; static assets at `./dist`.

## Changes

- Work locally, run `npm run check`, review `git diff`, then commit.
- Maintain internal relative links and both language variants; apply UX/content changes consistently in EN/ES.
- Never overwrite the original with the unrelated initial landing site (`bailapps-cloudflare-v01.zip`).
- Don't change live Cloudflare settings, push production deployments, buy domains, or modify GitHub settings without explicit authorization.
- Monogram and wordmark remain provisional. Fix with real SVG paths and visual review; don't use raster images as replacement masters.
- Avoid generic AI hype, handcrafted/woodworking imagery and unverified claims about products.
- Preserve distinction between professional client projects and products owned by BAILAPPS.
- Do not commit credentials, secrets or private drafts; note that site CV PDFs are already included in the original package and should be reviewed before public release.
