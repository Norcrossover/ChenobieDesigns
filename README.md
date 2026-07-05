# Chenobie Designs

Single-page site for [Chenobie Designs](https://chenobiedesigns.com) — handmade embroidery, ribbon apparel, beaded jewelry, leather, and moccasins by Chenoa Landry (Chenobie), Indigenous artist in Portland, OR.

Static HTML, no build step. Hosted on GitHub Pages from `main`. Deploying a change = push to `main`.

- `index.html` — the entire site (inline CSS/JS)
- `assets/` — images (replace in place, same filenames)
- `docs/design-handoff.md` — the approved design spec (tokens, colors, layout)
- `CNAME` — custom domain config for Pages

## Launch checklist

- [ ] Repo public, Pages enabled (Settings → Pages → Deploy from branch → main / root)
- [ ] DNS at registrar: 4 A records on apex → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; CNAME record `www` → `norcrossover.github.io`
- [ ] chenobiedesigns.com live, "Enforce HTTPS" enabled once the cert issues
- [ ] GA4 property created at analytics.google.com → replace `G-XXXXXXXXXX` in `index.html` (2 places) → confirm visit in GA4 Realtime
- [ ] Formspree form created at formspree.io → replace `FORM_ID` in the form `action` → send a test inquiry, confirm the email arrives
- [ ] Replace the 6 placeholder images in `assets/` with high-quality versions (same filenames; ~200–400KB, max ~1600px wide)
- [ ] Photos for (or drop) the 3 swatch-placeholder gallery items: Three Sisters Skirt, Hand-Beaded Moccasins, Bear Paw Medallion
- [ ] Replace the OPB-section stand-in portrait with the actual press photo, if available
- [ ] Confirm the hello@chenobiedesigns.com mailbox exists (footer + form error message use it) or update the address
- [ ] Favicon + final og:image pass
