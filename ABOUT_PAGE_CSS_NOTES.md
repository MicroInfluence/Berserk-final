# About Page Update — CSS Reference Guide

This explains exactly what styling was used for the two new sections (the full history and the Core Team split), where it lives, and where to go in `css/style.css` if you want to tweak anything. Nothing in the main stylesheet was changed — everything new uses **existing classes** plus a few **inline styles** directly in `about.html`. This file just tells you where each piece comes from.

---

## 1. Nothing new was added to css/style.css

Every visual element in the update reuses classes that already exist in your stylesheet:

| Class used | Where it's defined | What it does |
|---|---|---|
| `.section`, `.container` | `css/style.css` | Page padding & max-width wrapper |
| `.eyebrow` | `css/style.css` | Small gold label above headings (e.g. "OUR HISTORY") |
| `.section-title`, `.accent`, `.accent-peach` | `css/style.css` | Big Bebas Neue headings + gold/peach glow color |
| `.reveal` | `css/style.css` + `js/main.js` | Fade-up-on-scroll animation (no change needed) |
| `.card` | `css/style.css` | The chamfered dark panel with corner brackets (used for the closing quote box and all Core Team / Roster cards) |
| `.ph`, `.ph-tag`, `.ph-label`, `.ph-icon`, `.art-1` … `.art-8` | `css/style.css` | The generated placeholder-photo tiles and their "Replace" corner tag |
| `.grid` | `css/style.css` | Base `display:grid; gap:22px` — column count is overridden inline for Core Team (see §3) |
| `.jagged-divider` | `css/style.css` | The glowing horizontal line with diamond end-caps, used between Core Team and Competitive Roster |
| `.invented-tag` | `css/style.css` | Orange "invented placeholder" badge |

If you want to change how any of these look **everywhere on the site**, edit them once in `css/style.css` and it updates on every page automatically.

---

## 2. Colors used (all pulled from your existing CSS variables)

Everything new uses the same variables already defined at the top of `css/style.css` under `:root{ }` — nothing is hardcoded to a random hex value:

```css
--gold: ...      /* gold accent + glow */
--gold-glow: ...
--peach: ...     /* peach accent + glow */
--peach-glow: ...
--white: ...
--muted: ...     /* body text gray */
```

**If you ever want to shift the whole site's palette** (e.g. a warmer gold, a deeper peach), change these variable values once at the top of `css/style.css` — the history section's pull-quotes, the glow effects, and every accent color across all 4 pages will update together.

---

## 3. Core Team grid — the one inline style worth knowing about

The 5 Core Team cards use this inline style instead of the usual `.grid-3` / `.grid-4` classes:

```html
<div class="grid reveal" style="grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); margin-bottom:64px;">
```

**Why:** 5 cards don't divide evenly into the existing `.grid-3` or `.grid-4` breakpoint system (you'd get an awkward orphan card on the last row at some widths). `auto-fit, minmax(190px, 1fr)` instead lets the browser decide how many columns fit per row based on available space — so it naturally becomes 5 → 3 → 2 → 1 columns as the screen narrows, with no leftover gaps.

**If you want it to match the Roster grid exactly instead** (fixed breakpoints, same as `.grid-4`), replace that inline `style` with `class="grid grid-4"` and remove the `style` attribute. You'd get one empty slot on the last row on wide screens, but it'd be visually consistent with the roster grid below it.

**If you add or remove a Core Team member later**, you don't need to touch any CSS — the auto-fit grid re-flows on its own no matter how many cards are in it.

---

## 4. The history section's pull-quote lines

The short "beat" lines in the story (e.g. *"Then came the defining moment."*) are styled inline, right on each `<p>` tag:

```html
<p style="text-align:center; font-style:italic; color:var(--gold); font-size:18px; margin:32px 0; text-shadow:0 0 14px var(--gold-glow);">
```

- Two of them use `--peach` / `--peach-glow` instead of gold, purely for visual variety (search `full-story` in `about.html` to find both).
- **To change the size/spacing of these lines:** edit the `font-size` (currently `18px`) or `margin` (currently `32px 0`) values directly on each `<p>` — there are 5 of them in the story, each identical in structure.
- **To make them all one color instead of alternating gold/peach:** find-and-replace `var(--peach)` → `var(--gold)` and `var(--peach-glow)` → `var(--gold-glow)` within the `#full-story` section only.

---

## 5. The closing highlight card

The final three sentences of the story ("Today, Berserk Generation represents…") sit inside a `.card` with extra inline padding:

```html
<div class="card reveal" style="max-width:700px; margin:40px auto 0; text-align:center; padding:36px 32px;">
```

This is the same card style used everywhere else on the site (chamfered corners, corner brackets on hover) — just centered and widened slightly. If the roster/mission cards ever get a visual redesign in `css/style.css`, this card will automatically follow since it uses the same `.card` class.

---

## 6. Things you might actually want to adjust

A few spots where a designer eye might want to tune things — none of these are broken, just worth knowing they're adjustable:

1. **Story paragraph width** — the story text block is capped at `max-width:740px` (inline, on the wrapping `<div>` right after the "THE BERSERK GENERATION STORY" heading). Narrower = easier to read line-by-line; wider = fewer paragraphs before scrolling. Change the `740px` value to taste.

2. **Line height / readability** — the same wrapping `<div>` sets `line-height:1.85`. If the paragraphs feel too airy or too dense, adjust that number (1.6–1.9 is a reasonable range for body copy this size).

3. **Divider spacing** — `.jagged-divider` between Core Team and Competitive Roster has `style="margin-bottom:56px;"` inline. Increase/decrease if you want more or less breathing room between the two subsections.

4. **Card corner-bracket color** — the little gold L-shaped brackets in the corners of every `.card` (including the new ones) are defined in `css/style.css` under `.card::before` / `.card::after`. They currently use `var(--gold)`. This is a global style, not specific to the about page.

5. **Mobile card width** — on very small phones (under ~360px), 190px-minimum cards can occasionally force 1 column earlier than expected. If you want Core Team cards to stay 2-across a bit longer on small phones, lower `minmax(190px, 1fr)` to something like `minmax(150px, 1fr)` in the inline style from §3.

---

## 7. Quick "where do I find X" index

| I want to change... | Look in... |
|---|---|
| Gold/peach/white color values sitewide | `css/style.css` → `:root { }` at the very top |
| Card shape, hover glow, corner brackets | `css/style.css` → search `.card` |
| Placeholder tile look (art-1..art-8 gradients) | `css/style.css` → search `.art-` |
| "Replace" / "Invented" tag styling | `css/style.css` → search `.ph-tag` / `.invented-tag` |
| The glowing divider line | `css/style.css` → search `.jagged-divider` |
| Story text content itself | `about.html` → search `full-story` |
| Core Team names/roles | `about.html` → search `Head of Creative` |
| Core Team grid column behavior | `about.html` → search `auto-fit` |
| Pull-quote line styling | `about.html` → search `text-shadow:0 0 14px` |
