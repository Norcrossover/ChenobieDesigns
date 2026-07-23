# CLAUDE.md

Single-page static marketing site for Chenobie Designs (Chenoa Landry — Indigenous artist, handmade goods, Portland OR). Live at https://chenobiedesigns.com via GitHub Pages.

## Architecture
- **No build step, no framework.** `index.html` is the entire site — inline CSS/JS. Deploy = push to `main` (Pages serves from main/root). Don't introduce a framework, bundler, or CI unless the site grows beyond one page. (Playwright + the Studio have their own `node_modules`, but they are dev/authoring tooling — nothing compiles the site.)
- **Content lives in Sanity**, not in this repo. `index.html` fetches gallery pieces + page copy from the Sanity CDN on load. GitHub Pages is still the only host; Sanity is only a content backend. Project `ccpy6k9q`, dataset `production` (public read).
- `studio/` — standalone Sanity Studio, deployed to chenobie.sanity.studio where Chenoa edits. **Pages ignores it** (only root is served). See `studio/README.md`.
- `assets/` — images for the *fallback* pieces + the OPB portrait only. New gallery photos go in Sanity, not here.
- Design spec of record (tokens, colors, typography, per-section layout specs): `local notes (outside this repo)` (kept out of this public repo). Read it before changing any visual styling; colors/spacing/copy are client-approved and pixel-final.
- `CNAME` — custom domain for Pages. Don't delete or rename.

## Key locations in index.html
- Design tokens: `:root` CSS variables at the top of the `<style>` block.
- GA4: gtag snippet in `<head>` — measurement ID appears **twice** (script src + `gtag('config',...)`). Placeholder is `G-XXXXXXXXXX` until the property exists.
- Commission form: `<form id="cf">` — `action` points at Formspree (`FORM_ID` placeholder until account exists). Submit handler is at the bottom `<script>`: fetch POST, chips appended as `interests`, fires GA4 `generate_lead` on success.
- Gallery data: fetched from Sanity in the bottom `<script>` — `SANITY` config, the `GROQ` query, `applySettings()`, `init()`. `FALLBACK_PIECES` (the old hardcoded array, 5 pieces in `assets/`) renders only if Sanity is empty/unreachable, so the page is never blank.
- `esc()` — use it for **every** CMS value interpolated into markup. CMS fields are null when blank (raw interpolation prints the text "null") and are remote text, not literals.

## Working with Sanity content
- Queries **must** filter drafts: `!(_id in path("drafts.**"))`. Without it an editor's unpublished edit renders as a duplicate card, and this dataset is public so drafts are world-readable.
- Don't write `orderRank` by hand — `@sanity/orderable-document-list` owns it (LexoRank). Use "Reset Order" in the Studio list menu.
- Images: Chenoa uploads via the Studio. Sizing/compression is done with CDN URL params (`?w=680&h=850&fit=crop&auto=format&q=75`), not by recompressing files. Don't add `@sanity/image-url` just for that.
- Adding a field: schema in `studio/schemaTypes/` → add to the `GROQ` projection → wire it in `index.html` → `npx sanity deploy` (only needed for schema changes; content edits go live on Publish).
- **`siteSettings` is a singleton with no `title` field**, so the Studio labels its pane "Untitled" by default. Fixed (don't remove): `.title('Site content')` on the `S.document()` in `sanity.config.ts` **and** `__experimental_formPreviewTitle:false` on the schema. A `preview.prepare` title does *not* fix the pane header on a fixed-`documentId` doc — both pieces are required. Any future singleton needs the same two.
- **`siteSettings` fields carry `initialValue`s mirroring the live `index.html` copy** so "Site content" opens pre-filled instead of blank. These fire *only at document creation*. Once the doc exists (first publish), Sanity's copy overrides `index.html` at runtime — editing the HERO/OPB/commission copy in `index.html` alone then appears to do nothing. The HTML is the fallback, not the source of truth, once published.

## Verifying changes
`npm test` (Playwright, `tests/site.spec.ts`) — drives the real page against a stubbed Sanity API: rendering, filters, lightbox, escaping, null handling, the drafts guard, and every fallback path. Runs at 375px and desktop. **Add a test with any behavior change**, and confirm it fails against the un-fixed code — a green suite that never goes red is what let three bugs ship.
Tests can't see the Studio side. Before shipping a content-model change, also open the Studio, edit something *without publishing*, and reload the page. To view Studio UI locally: `cd studio && npx sanity dev` — it defaults to **port 3333, which is CORS-allowlisted** (`npx sanity cors list` to confirm; an arbitrary port 403s the dataset with a "Connect this Studio" wall). Loading it needs a Sanity login in the browser.
Not covered by tests: form submit (needs a real Formspree ID).
