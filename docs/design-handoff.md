# Handoff: Chenobie Designs — Landing Page (Direction D2 · "Maker")

## Overview
A single-page marketing site for Chenobie Designs, the handmade goods studio of Chenoa Landry (Chenobie), an Indigenous artist in Portland, Oregon. The page introduces her in her own voice, showcases recent work, links to her feature in Oregon Public Broadcasting (OPB) and her community work with Barbie's Village PDX, and ends with a commission-inquiry form.

This is the winning direction ("D2 · Maker") chosen after comparing several explorations with the client. It blends a personal, first-person introduction with a scrollable work gallery.

## About the Design Files
The file in this bundle (`variation-d2-maker.html`) is a **design reference built in static HTML/CSS/JS** — a high-fidelity prototype showing intended look, copy, and interaction, not production code to import as-is. The task is to **recreate this design in the target codebase's existing environment** (React, Vue, Next.js, etc.) using its established component patterns, routing, and libraries. If no environment exists yet, choose the framework best suited to a marketing/portfolio site (a static site generator or Next.js/Astro are good fits) and implement the design there.

The commission form currently fakes submission client-side (swaps in a thank-you message) — it has no backend. Wire it to whatever form/email service the codebase uses (e.g. an API route + email provider, or a form service like Formspree).

## Fidelity
**High-fidelity.** Colors, typography, spacing, and copy are final as approved by the client. Recreate pixel-for-pixel using the values below. The gallery images and portrait are the client's real photos (included in `assets/`) — do not replace with placeholders.

## Screens / Views
This is a single scrolling page (no routing) with the following sections, top to bottom:

### 1. Nav (sticky)
- **Purpose:** Persistent top navigation, translucent over content.
- **Layout:** `position: sticky; top:0`, full-width bar, `backdrop-filter: blur(10px)`, background `rgba(255,245,235,.9)`, bottom border `1px solid rgba(31,20,16,.14)`. Inner content max-width 1280px, padding `16px 44px` (`14px 22px` under 820px).
- **Components:**
  - Brand wordmark left: "Chenobie" (serif, 500 weight, 22px) + "Designs" in italic plum (`#B35680`).
  - Right-aligned nav links (mono, 11px, letter-spacing .14em, uppercase): Work, Community, Instagram (`@_chenobie_`, opens in new tab), and a CTA link "Inquire →" in plum. Links under 820px collapse to just the CTA.

### 2. Hero
- **Purpose:** First-person introduction to Chenobie and her craft; primary CTAs.
- **Layout:** Full-bleed section, background color `--dark-amaranth` (`#66142A`), padding `64px 0 76px` (`44px 0 56px` mobile). Two-column grid inside `.container` (max-width 1280px): `1.1fr .9fr`, 64px gap, vertically centered. Stacks to one column under 900px (text first, then image).
- **Components (left column):**
  - Eyebrow "Hi, I'm Chenobie" — mono, 11px, letter-spacing .16em, uppercase, color `#f4b6cd` (light pink), with a small 32×1px line rule before it (`rgba(255,245,235,.4)`).
  - H1: "Welcome to my *studio.*" — serif (Playfair Display), weight 400, `clamp(44px, 6.4vw, 96px)`, line-height 1, letter-spacing -.025em, color linen (`#FFF5EB`); the italicized word "studio." is `#f4b6cd`.
  - Lede paragraph: "I'm an Indigenous artist in Portland. I make embroidery, ribbon apparel, beaded jewelry, leather belts, and moccasins from my home studio, one piece at a time." — serif, `clamp(19px, 1.9vw, 26px)`, line-height 1.45, color `rgba(255,245,235,.85)`, max-width 520px, margin-top 28px.
  - Two buttons (see Design Tokens → Buttons): "Browse the work →" (linen/filled, primary) and "Commission a piece" (outlined, linen border).
  - Locale row below a top border (`rgba(255,245,235,.2)`): "Portland, Oregon" · "Puyallup & Ojibwe" · "Made to order" — mono, 11px, letter-spacing .16em, uppercase, color `rgba(255,245,235,.65)`, 16px gaps, top padding 24px/margin-top 38px.
- **Components (right column):**
  - Portrait image, aspect-ratio 4/5, border-radius 2px, `object-fit: cover; object-position: center 16%`, drop shadow `0 30px 70px -34px rgba(0,0,0,.5)`.
  - A bottom-to-top dark gradient overlay (`rgba(0,0,0,.4)` at bottom, transparent at 60%) sits over the image for text legibility.
  - A "stamp" row pinned to the bottom of the image (16px inset): "Chenobie" (left) / "Est. 2018" (right) — mono, 10px, letter-spacing .14em, uppercase, linen color, text-shadow for legibility over the photo.
- **Image asset:** `assets/chenobie-portrait.jpg`

### 3. Work gallery ("Recent pieces")
- **Purpose:** Browsable showcase of finished pieces, filterable by craft, purchasable via inquiry.
- **Layout:** Background `--linen-warm` (`#f6e9d8`), top/bottom 1px borders (`rgba(31,20,16,.14)`), padding `80px 0`. Header row: eyebrow "Selected work · 2020–2026" + H2 "Recent *pieces.*" (`clamp(34px,4.4vw,60px)`) on the left, filter pill row on the right (flex-wrap, space-between, 40px bottom margin).
- **Filters:** Pill buttons — All / Embroidery / Ribbon / Jewelry / Leather / Moccasins. Inactive: transparent bg, 1px border `rgba(31,20,16,.14)`, mono 10px uppercase. Active: filled ink background, linen text. Filtering is client-side (filters an array by `cat`).
- **Gallery:** Horizontal-scrolling CSS grid (`grid-auto-flow: column`, `grid-auto-columns: 360px`, 22px gap), `scroll-snap-type: x mandatory`, custom thin scrollbar (`--muted-teal` `#829B87` thumb). Two round 44px prev/next arrow buttons below-right scroll the strip by ±382px with smooth behavior.
- **Card component** (`.gcard`): image (4:5 aspect, 2px radius, scales 1.05x on hover), optional badge pill top-left (e.g. "Featured", "Sold", "New") over the image, name (serif 22px) + year (mono 11px, right-aligned) row below, meta line (mono 10px uppercase, faint), and an "Inquire to purchase →" text link that turns plum on card hover.
- **Data (8 pieces shown):** Wildrose Beaded Panel (Beaded leatherwork, 2024, "Featured", `assets/work-beaded-panel.jpg`) · Dentillium Shell Earrings (Dentillium · cut beads, 2023, `assets/work-dentillium.jpg`) · Rainbow Bandolier Bag (Denim · ribbon, 2020, "Sold", `assets/work-denim-bandolier.jpg`) · Brass Studded Belt (Hand-set brass studs, 2024, `assets/work-studded-belt.jpg`) · Grogu Wool Crossbody (Embroidered wool, 2021, `assets/work-pink-embroidered-bag.jpg`) · Three Sisters Skirt (Ribbon · cotton, 2025, placeholder swatch) · Hand-Beaded Moccasins (Brain-tan hide, 2024, placeholder swatch) · Bear Paw Medallion (Beaded · hide back, 2025, "New", placeholder swatch). The three "placeholder swatch" items have no photo yet in this design file — swap in real product photography for those pieces (or drop them) during implementation.
- **Counter:** "N pieces" label reflects the current filtered count.

### 4. OPB feature / Community
- **Purpose:** Press credibility (Oregon Public Broadcasting feature) + community work (Barbie's Village PDX, Native doula work).
- **Layout:** Background `--ink` (`#1f1410`), linen text, padding `104px 0`. Label row up top: "Featured in Oregon Public Broadcasting" / "March 30, 2024" (mono, 11px, letter-spacing .16em, uppercase, `rgba(255,245,235,.6)`, space-between). Below it, a two-column grid `6fr 5fr`, 56px gap, centered (stacks to 1 column under 900px).
- **Left column:** Eyebrow "Community · Barbie's Village PDX" (linen variant, `rgba(255,245,235,.72)`) → H3 "A church gave *4,800 sq. ft.* back to Native families in Portland." (serif, `clamp(28px,3.4vw,48px)`, the italic phrase in `#f4b6cd`) → body paragraph (16px, 1.7 line-height, `rgba(255,245,235,.78)`, max-width 520px) → two buttons: "Read the article →" (filled plum, links to the OPB article) and "Visit Barbie's Village" (outlined linen border, links to fgcpdx.org).
- **Right column:** A framed photo (`.opb-frame`, aspect-ratio 4/5, 2px radius) with a bottom gradient overlay and a pink pill badge "OPB · Land Back" bottom-left. Currently reuses the portrait photo as a stand-in — replace with the actual OPB article photo if available.
- **External links:** `https://www.opb.org/article/2024/03/30/presbyterian-church-laurelhurst-barbie-village/` and `https://fgcpdx.org/barbies-village/` (both `target="_blank" rel="noopener"`).

### 5. Commission inquiry
- **Purpose:** Lead-gen form for custom commission requests.
- **Layout:** Background `--linen-warm`, padding `104px 0`. Two-column grid `5fr 7fr`, 64px gap, top-aligned (stacks under 900px).
- **Left column:** Eyebrow "Custom orders" → H2 "Let's make *something.*" (`clamp(32px,4.2vw,54px)`) → intro paragraph → a numbered 3-step process list (mono number in plum + serif title + small gray sub-copy): "01 Send a note" / "02 We design together" / "03 Three to eight weeks".
- **Right column — form** (`form.col`, 2-column grid, 18px gap, linen background, 40px padding, 2px radius):
  - Name (text, required), Email (email, required) — side by side.
  - "What are you dreaming about?" — full-width chip multi-select (toggle class `on`): Embroidery, Ribbon apparel, Beaded jewelry, Studded leather, Moccasins, Something else. On-state: filled ink background, linen text.
  - Occasion (`<select>`): Pick one / Graduation / Wedding / Ceremony / Powwow / regalia / Gift / For myself.
  - Budget (`<select>`): Open / not sure / Under $200 / $200 to $500 / $500 to $1,000 / $1,000+.
  - "Tell me more" — full-width textarea, placeholder "Sizes, colors, references, family stories you'd like woven in."
  - Footer row: "Response · 3 to 5 days" note (left) + "Send inquiry →" submit button (filled ink, right).
  - **Current (prototype-only) behavior:** on submit, `preventDefault()` fires and the entire form is replaced with a centered italic serif thank-you message: "Thank you. I'll be in touch within the week." Replace this with a real submission (API call / email service) that shows a success state without necessarily destroying the form markup.

### 6. Footer
- **Layout:** Background `--ink`, linen text, padding `72px 0 30px`. Top grid `2fr 1fr 1fr 1fr`, 44px gap, bottom border `rgba(255,245,235,.12)`, 44px bottom padding. Collapses to `1fr 1fr` under 820px.
- **Columns:** (1) Brand + one-line description. (2) "Practice" links: Work, Commissions, Community. (3) "Community" links: Barbie's Village PDX (external), Native doula work (`#opb`). (4) "Contact": `mailto:hello@chenobiedesigns.com`, Instagram `@_chenobie_`.
- **Bottom meta row** (margin-top 30px, mono 10px uppercase, faint linen): "© 2026 Chenobie Designs · Handmade in Portland, OR" (left) / "Puyallup · Ojibwe" (right).

## Interactions & Behavior
- **Sticky nav** stays pinned on scroll with a blurred translucent background.
- **Gallery filters:** clicking a filter pill sets the active category, re-renders the card list (client-side array filter), updates the "N pieces" counter, and scrolls the gallery back to the start (`scrollTo({left:0, behavior:'smooth'})`).
- **Gallery arrows:** prev/next buttons scroll the gallery strip by ±382px (`scrollBy(...,behavior:'smooth')`). The strip also supports native trackpad/touch horizontal scroll with snap-to-card.
- **Card hover:** image scales to 1.05x (0.6s ease), "Inquire to purchase" link and its underline turn plum.
- **Commission chips:** toggle an `on` class on click (multi-select, no exclusivity).
- **Form submit:** prevents default, replaces form content with a thank-you message (see Screens → Commission above for what to change here in production).
- **Buttons:** all buttons/links have a `.btn` base with an arrow glyph (`→`) that nudges right 4px on hover (`transform: translateX(4px)`, 0.25s ease). Background/border colors transition 0.25s ease on hover per variant (see Design Tokens → Buttons).
- **Responsive breakpoints:** 900px (hero, OPB, commission stack to 1 column) and 820px/700px (nav links collapse, footer grid collapses, container padding shrinks from 44px to 22px).
- No page-load or scroll-triggered entrance animations are present in this design — sections render in their final state immediately.

## State Management
Minimal client state, all local/ephemeral:
- `active` filter category (string) for the gallery — default `'all'`.
- Per-chip toggle state (boolean, via CSS class) in the commission form — not currently read on submit; wire this up to actually include selected chips in the form payload.
- Form submission state (idle → submitted) — currently a one-way DOM swap; implement as a proper state value (e.g. `idle | submitting | success | error`) with error handling in production.
- No data fetching in this prototype; the gallery items are a hardcoded array (see Screens → Work gallery → Data).

## Design Tokens

### Colors
| Token | Hex / Value | Usage |
|---|---|---|
| `--ink` | `#1F1410` | Primary text, dark section backgrounds (OPB, footer), primary button fill |
| `--linen` | `#FFF5EB` | Page background, text-on-dark, button fills |
| `--linen-warm` | `#F6E9D8` | Section background (gallery, commission) |
| `--linen-deep` | `#EFDDC4` | (available, unused in this page) tertiary warm tint |
| `--dark-amaranth` | `#66142A` | Hero background (the "purple"/maroon ground), hover state for ink/plum buttons |
| `--fuchsia-plum` | `#B35680` | Accent/italic text color on light backgrounds, OPB primary button, text selection background |
| Accent pink | `#F4B6CD` | Accent/italic text color on **dark** backgrounds (hero, OPB), OPB photo badge fill |
| `--deep-teal` | `#396A5D` | (available, unused in this page) |
| `--muted-teal` | `#829B87` | Gallery scrollbar thumb |
| `--ink-soft` | `rgba(31,20,16,.78)` | Body copy on light backgrounds |
| `--ink-faint` | `rgba(31,20,16,.52)` | Secondary/meta text on light backgrounds |
| `--line` | `rgba(31,20,16,.14)` | Hairline borders on light backgrounds |

### Typography
- **Display/serif:** Playfair Display (400 regular, 500 medium, plus italic 400/500) — all headings and lede copy. Italic + plum/pink color used as an inline accent within headings (e.g. "*studio.*", "*4,800 sq. ft.*").
- **Body/sans:** Inter (300/400/500/600) — paragraph copy, form fields, nav links.
- **Mono:** JetBrains Mono (400/500) — all-caps "eyebrow" labels, buttons, filter pills, meta text. Two letter-spacing tiers by prominence: **.16em** for section eyebrows/hero labels, **.14em** for inline nav/meta/footer labels.
- Google Fonts import: `Playfair+Display:ital,wght@0,400;0,500;1,400;1,500`, `Inter:wght@300;400;500;600`, `JetBrains+Mono:wght@400;500`.

### Spacing scale
Section vertical padding follows 72–104px depending on section weight (footer 72px, hero 64–76px, gallery/commission/OPB 80–104px). Container max-width 1280px with 44px horizontal padding (22px under 700px).

### Buttons
Base: pill shape (`border-radius: 999px`), `14px 24px` padding, mono-adjacent sans-serif 12px uppercase label, letter-spacing .12em, 500 weight, arrow-nudge hover.
- `.btn-ink` — fill `--ink`, text linen; hover fill `--dark-amaranth`. (Commission primary CTA.)
- `.btn-plum` — fill `--fuchsia-plum`, text linen; hover fill `--dark-amaranth`. (OPB primary CTA — for buttons sitting on dark `--ink` backgrounds.)
- `.btn-line` — transparent, 1px `--ink` border, ink text; hover fills ink with linen text. (For light backgrounds.)
- `.btn-linen` — fill linen, ink text; hover fill `#F4B6CD`. (Primary CTA when sitting on the dark-amaranth hero.)
- `.btn-line-linen` — transparent, 1px `rgba(255,245,235,.55)` border, linen text; hover fills linen with ink text. (Secondary CTA on dark backgrounds — hero and OPB.)

### Border radius
2px on photos/cards/frames (near-square, intentionally subtle); 999px (pill) on buttons, filters, chips, and badges.

### Shadows
Portrait image: `0 30px 70px -34px rgba(0,0,0,.5)`.

## Assets
All images are the client's real photography, included in `assets/`:
- `chenobie-portrait.jpg` — used in the hero (right column) and reused as a stand-in in the OPB frame (replace with the actual press photo if the client has one).
- `work-beaded-panel.jpg` — Wildrose Beaded Panel
- `work-dentillium.jpg` — Dentillium Shell Earrings
- `work-denim-bandolier.jpg` — Rainbow Bandolier Bag
- `work-studded-belt.jpg` — Brass Studded Belt
- `work-pink-embroidered-bag.jpg` — Grogu Wool Crossbody

Three gallery items (Three Sisters Skirt, Hand-Beaded Moccasins, Bear Paw Medallion) currently render as flat color placeholder swatches (plum / dark green / amaranth respectively, with a label overlay) — no photography exists for these yet. Source real photos before shipping, or drop these items from the gallery.

No icon library is used; the only inline icon is a hand-drawn SVG chevron (prev/next arrows) — recreate as a 14×14 `stroke-width:1.6` chevron path, or swap for the codebase's icon set.

## Files
- `variation-d2-maker.html` — the complete design reference (HTML/CSS/JS, no build step, opens directly in a browser).
- `assets/` — the six image files referenced above.
