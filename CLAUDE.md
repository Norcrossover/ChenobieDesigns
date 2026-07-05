# CLAUDE.md

Single-page static marketing site for Chenobie Designs (Chenoa Landry — Indigenous artist, handmade goods, Portland OR). Live at https://chenobiedesigns.com via GitHub Pages.

## Architecture
- **No build step, no framework.** `index.html` is the entire site — inline CSS/JS. Deploy = push to `main` (Pages serves from main/root). Don't introduce a framework, bundler, or CI unless the site grows beyond one page.
- `assets/` — all images, referenced by relative path from `index.html`.
- Design spec of record (tokens, colors, typography, per-section layout specs): `C:\Users\koben\Documents\AgenticOS\brain\raw\chenobie-design-handoff.md` (kept out of this public repo). Read it before changing any visual styling; colors/spacing/copy are client-approved and pixel-final.
- `CNAME` — custom domain for Pages. Don't delete or rename.

## Key locations in index.html
- Design tokens: `:root` CSS variables at the top of the `<style>` block.
- GA4: gtag snippet in `<head>` — measurement ID appears **twice** (script src + `gtag('config',...)`). Placeholder is `G-XXXXXXXXXX` until the property exists.
- Commission form: `<form id="cf">` — `action` points at Formspree (`FORM_ID` placeholder until account exists). Submit handler is at the bottom `<script>`: fetch POST, chips appended as `interests`, fires GA4 `generate_lead` on success.
- Gallery data: hardcoded array in the bottom `<script>` (name/year/meta/cat/img per piece). Three items have no photo and render as color swatches — swap in real photos or drop them.

## Updating images
Replace files in `assets/` **keeping the same filenames** — no HTML edits needed. Recompress to ~200–400KB, max ~1600px on the long edge, before committing.

## Verifying changes
`python -m http.server` from the repo root, then check: gallery filter pills, prev/next arrows, form submit (needs real Formspree ID to actually send), and a ~375px-wide viewport.
