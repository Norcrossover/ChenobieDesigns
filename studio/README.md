# Chenobie Studio

The editing app for [chenobiedesigns.com](https://chenobiedesigns.com). Chenoa
logs in here to manage the gallery and page copy. It is **not** the website —
GitHub Pages still serves `../index.html`. This only feeds it content.

## One-time setup (Kobe)

```bash
cd studio
npm install
npx sanity login                     # browser auth
npx sanity init --env                # create project "Chenobie Designs", dataset "production"
                                     # → writes SANITY_STUDIO_PROJECT_ID into .env
```

Then:

1. Copy the **projectId** (`npx sanity manage` or the .env it wrote) into
   `../index.html` — the `SANITY = { projectId:'REPLACE_ME', ... }` line.
2. In [sanity.io/manage](https://sanity.io/manage) → your project → **API →
   CORS origins**, add (do **not** allow credentials):
   `https://chenobiedesigns.com`, `https://www.chenobiedesigns.com`,
   `http://localhost:8000`.
3. Confirm the `production` dataset is **public** (API → Datasets) so the site
   can read it without a token.

## Import the existing photos (one-time)

Get an **Editor token** from sanity.io/manage → API → Tokens, then:

```bash
# from repo root — preview the groupings first:
SANITY_STUDIO_PROJECT_ID=xxxx node studio/scripts/seed.mjs --dry-run
# looks right? run for real:
SANITY_STUDIO_PROJECT_ID=xxxx SANITY_TOKEN=sk... node studio/scripts/seed.mjs
```

It uploads `assets/work-*.jpg`, groups multi-shot pieces, and guesses
titles/categories. Open the Studio afterward to fix categories, years, badges.

## Everyday

```bash
npm run dev        # http://localhost:3333 — edit locally
npm run deploy     # publish Studio to https://chenobie.sanity.studio (Chenoa's login)
```

Run `npm run deploy` again only when the schema changes. Content edits Chenoa
makes at chenobie.sanity.studio go live on the site immediately (after she hits
**Publish**) — no deploy needed.
