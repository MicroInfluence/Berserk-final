# Berserk Generation Website — Replacement Guide (v2)

**Stack:** plain **HTML, CSS and JavaScript** — no build step, no framework, no npm install. This was chosen deliberately: it's the easiest possible stack to hand to any editor or future developer (open a file, edit text between tags, save, refresh) while still supporting everything this site needs (animation, a working mobile menu, a lightbox, an animated counter). Open any `.html` file directly in a browser, or upload the whole folder to any static host (Netlify, Vercel, GitHub Pages, cPanel, etc.) — it works immediately either way.

## What changed in this version

- Removed the **Partners** section and nav link entirely (per updated instructions).
- Homepage now leads with an **intro + championship tagline**, not the proposal — the proposal PDF is a secondary button, no longer the first thing on the page.
- Added a **blurred "champion" backdrop** behind the hero (`.hero-champion-bg`) — currently a generated gradient standing in for a real photo. See Section 1 below.
- Visual language is now a much more aggressive **esports HUD style**: angular chamfered cards and buttons, glowing gold/peach accents, corner brackets, a scanline overlay, a laser-line section divider, and a hazard-stripe accent bar — instead of the flatter, more "corporate proposal" look from the previous version.
- Every image placeholder is now a **generated abstract gradient graphic** (art-1 through art-8) instead of a plain gray dashed box, so the site feels populated and "gamy" even before real photos are dropped in. Each still carries a small gold **"Replace"** corner tag.
- Team roster, founder bio, and tournament URLs now contain **invented placeholder content** (clearly flagged with an orange **"Invented"** tag) so the layout looks complete — see Sections 4–6.
- All five real Berserk Generation social links are wired in everywhere a social icon or button appears (footer of all 4 pages, About page community section, Join Berserk buttons).
- Fixed a navbar overflow bug where the "Partnership Proposal" button text was being clipped at common desktop widths — the button now reads "Proposal PDF" and always fits.
- Event gallery is now **15** photo slots (previously 20), per the updated brief.
- Total Earnings ($20,000+) now **animates with a count-up** effect when scrolled into view.
- Added an inline SVG **logo placeholder** (`assets/logo-placeholder.svg`) used as the site's favicon and navbar/footer mark — swap this one file to update the logo everywhere at once.

Nothing here was invented and left unflagged. Anywhere real information wasn't supplied, you'll find either a **"Replace"** tag (needs a real image/file/URL) or an **"Invented"** tag (needs a real name/quote/bio verified or replaced) — never a silent guess.

---

## File structure

```
berserk-site/
├── index.html                → Homepage
├── about.html                 → About / Team page
├── gallery.html                 → Gallery & Achievements page
├── merch.html                    → Merchandise page
├── css/style.css                   → All styling (HUD theme, colors, fonts, layout)
├── js/main.js                        → Nav menu, scroll reveal, count-up counter, lightbox
├── assets/
│   └── logo-placeholder.svg            → Placeholder crest (see Section 0)
├── documents/
│   └── berserk-generation-proposal.pdf   → The supplied proposal PDF (used as-is)
└── REPLACEMENTS.md                         → This file
```

The navbar and footer are identical on all four pages. If you change a link, phone number, or social URL, update it in **all four HTML files** (use your editor's "find in files" / "replace in all files").

---

## 0. Logo

- `assets/logo-placeholder.svg` is a simple generated "BG" monogram badge standing in for the real Berserk Generation crest (the pirate skull emblem from the proposal PDF).
- **To replace:** export the official crest as an SVG or PNG, name it the same (`logo-placeholder.svg` → or update the `src`/`href` references in all four HTML files' `<head>` and navbar/footer if you rename it), and drop it into `assets/`. The circular frame, glow, and rotating ring around it are pure CSS and don't need to change.

## 1. Hero background — "champions" backdrop (`index.html`, `.hero-champion-bg`)

- The homepage hero currently sits on a **generated, blurred gradient** standing in for a real photo (search `hero-champion-bg` in `index.html`).
- **To replace:** add a real image (a squad celebrating, lifting a trophy, mid-tournament, etc.) to a new `images/` folder, then swap the CSS rule `.hero-champion-bg` in `css/style.css` from a gradient to:
  ```css
  .hero-champion-bg{
    position:absolute; inset:0; z-index:-3;
    background: url('../images/your-photo.jpg') center/cover no-repeat;
    filter: blur(6px) brightness(.45) saturate(110%);
    transform: scale(1.08);
  }
  ```
  Keep some blur/darkening so the white hero text stays readable on top.

## 2. Proposal PDF

- Already placed at `documents/berserk-generation-proposal.pdf` and linked from the nav ("Proposal PDF"), the hero's secondary button, and the footer.
- **If a newer version is supplied:** replace that one file (keep the same filename) and every link updates automatically. Don't rewrite the PDF's content.

## 3. Homepage stats (`index.html`, `id="numbers"`)

Populated from the official proposal and now **animate with a count-up** on scroll:
- $20,000+ Prize Winnings
- 10,000+ **Community Members** (intentionally not labeled "Active Members")
- 1.5M+ Monthly Engagements
- 5 Major Awards

To change a number later, edit both the `data-countup="..."` attribute and the fallback text inside the element (e.g. `<div class="stat-num" data-countup="20000" data-prefix="$" data-suffix="+">$0</div>`).

## 4. Founder (`about.html`, `id="founder"`)

- **Photo** — replace the generated placeholder with a real `<img>`.
- **Bio/catchphrase** — the current line ("Building champions isn't the goal…") is **invented** to fill the layout (flagged with the orange "Invented — verify or replace" tag). Replace with an approved quote or bio.
- Name and title ("Founder — Berserk Generation (MACIEN)") come straight from the proposal and don't need to change.

## 5. Team roster (`about.html`, `id="team"`)

All **8 cards are invented placeholders** — flagged at the top of the section and individually understood to be fake:
1–6. Free Fire players (invented names: Kazeem "Vortex" Adeyemi, Chidera "Reaper" Okafor, Tobi "Ghost" Lawal, Emeka "Havoc" Nwosu, Ridwan "Sniper" Bello, Chuka "Phantom" Eze)
7. EA FC / eFootball player (invented: Segun "Maestro" Fashola)
8. Mortal Kombat player (invented: Amara "Kunoichi" Ibe)

**To replace:** for each card, swap in the real photo, name, role, and quote. Keep the fixed 6 / 1 / 1 split across games — that structure was explicitly requested. Do not leave the invented names live at launch.

## 6. Tournament Achievements — Visit links (`gallery.html`, `id="achievements"`)

All 17 results, placements, and order come directly from the official brief. The **"Visit →" URLs are invented placeholders** (e.g. `https://battlefy.com/berserk-generation/...`), flagged with an orange notice above the board. Replace each with the real tournament/result page before launch.

## 7. Gallery — Participating Games (`gallery.html` and `index.html`, "Featured/Participating Games")

Six placeholder tiles for Free Fire, Call of Duty Mobile, Mobile Legends, Mortal Kombat, EA FC 26, and EA FC Mobile. Replace each generated tile with official game artwork/logo. Don't add extra games — the list of six is fixed.

## 8. Event Gallery (`gallery.html`, `id="event-gallery"`)

Renders **15** placeholder tiles automatically via a small script at the bottom of `gallery.html` (search for `event-masonry`). To wire in real photos:
- Simplest: change the placeholder `<div class="ph ...">` markup inside that script to an `<img src="...">` once you have real filenames.
- Each tile needs an image, event name, and caption — update the `data-title` / `data-caption` attributes so the lightbox shows the right info when a tile is clicked.
- Images should be JPEG/JPG/PNG.

## 9. Merchandise page (`merch.html`)

- **T-shirt image** and **T-shirt store URL** (Buy Now button) — name and price (NGN 24,000) already set.
- **Thumb sleeve image** and **Thumb sleeve store URL** — price (NGN 1,500) already set.
- **Official external store URL** — the "Visit Official Store" button.
- **"More Coming Soon"** now shows three **invented** concept products (Snapback Cap, Hoodie, Mousepad), flagged with the orange tag — replace with real upcoming products or remove the section's specificity if nothing is confirmed yet.
- No cart, checkout, or payment logic by design — all purchase buttons link out to your external store.

## 10. Social links (used everywhere: footer of all 4 pages, About page community section, Join Berserk buttons)

These are wired in as real, live links already — no placeholder here:
- WhatsApp: `https://whatsapp.com/channel/0029VbDeHEmJENy1cZHijc1y`
- Discord: `https://discord.gg/n9dGJBbE`
- X: `https://x.com/BerserkGenGG`
- TikTok: `https://www.tiktok.com/@berserk_gen?_r=1&_t=ZS-98YMZDFL9lP`
- Instagram: `https://www.instagram.com/berserk_gen?igsh=MXMyNnkxbzNwem9uNg==`

If any of these change, search each HTML file for the old URL and replace it everywhere it appears.

## 11. Contact details (footer, all pages)

- Email: `generationberserk@gmail.com`
- Phone: `+234 706 830 7149`
- Website: `www.berserkgeneration.com`

## 12. "Apply to join" recruitment link (`about.html`, `id="join-cta"`)

Currently points to the WhatsApp channel as a reasonable stand-in contact route, flagged with a code comment. Replace with a dedicated recruitment/academy form URL once one exists.

## 13. Story images (`index.html` "Short About" and `about.html` "Our Story")

Both sections have a generated placeholder marked **"Replace"** — swap for a real photo of the org/team. Same for the Tournament Invitation section image on the homepage.

---

## How to replace a placeholder image (quick reference)

Every image placeholder looks like this in the code:

```html
<div class="ph art-1" style="aspect-ratio:1/1;">
  <span class="ph-tag">Replace</span>
  <!-- REPLACE: Player photo -->
  <div class="ph-label"><span class="ph-icon">📷</span>Player photo</div>
</div>
```

Replace the whole `<div class="ph ...">...</div>` block with:

```html
<img src="images/your-file-name.jpg" alt="Player name" style="aspect-ratio:1/1; object-fit:cover;">
```

(Create an `images/` folder next to `index.html` to keep new photos organized — it doesn't exist yet since no real images were supplied.)

## How to spot every placeholder at a glance

- **Gold "Replace" corner tag** → needs a real image, file, or URL.
- **Orange "Invented — verify or replace" tag** → needs real text (a name, quote, bio, or link) checked or swapped before launch.
- Search the codebase for the literal strings `REPLACE` and `INVENTED` (case-insensitive) to get a full list of every remaining item across all four pages.

## Notes on structure

- Homepage section order: Navbar → Hero → Berserk Generation By The Numbers → Short About → Competitive Team → Featured Games → Merchandise → Tournament Invitation → Join Berserk → Footer. No Partners, Current Tournament, Tournament Highlights, Academy section, Newsletter, or "Active Members" statistic anywhere, per the brief.
- Navigation, the mobile hamburger menu, scroll animations, the count-up stat, and the gallery lightbox are all dependency-free JavaScript — nothing needs to be installed to preview or deploy the site. All nav links and buttons were tested end-to-end across all four pages, desktop and mobile widths, with zero console/page errors.
