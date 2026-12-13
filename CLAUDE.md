# AREA Galabau – website

One-page website for **AREA Galabau** (Garten- & Landschaftsbau, Ravensburg / Bodensee), owner **Armin Besirevic**.
Replaces the old Carrd page https://galabau.carrd.co (use it as the content reference).

- **Live hosting:** https://area-galabau.de (www → redirect; the old production *.vercel.app addresses 308-redirect to it via `vercel.json` – preview branch URLs don't). Vercel, auto-deploys from `main` of `dency2017/area-galabau-website`.
- **Domain + mailbox:** IONOS (Armin's own customer account, bought 2026-11-29: area-galabau.de + Mail Basic 1).
  DNS at IONOS: `A @ 216.198.79.1`, `CNAME www c7519ab3ef44ac1f.vercel-dns-017.com` (Vercel's values for this project);
  the MX/SPF/DKIM/DMARC/autodiscover records are IONOS mail – never touch them, never move the nameservers to Vercel. Plain static site – no build step, Framework Preset "Other".
- **Language of the site:** German. Talk to the owner in English unless he writes otherwise.
- **Before pushing:** test at phone size (390×844) *and* desktop (1440×900). The owner prioritises mobile.

## Files

```
index.html               landing page: HTML + inline JS (video hero, Projekte, services, reviews, form …)
faq.html                 FAQ page ("Gut zu wissen")
img/logo-area.svg        owner's AREA / GALABAU logo (footer)
galerie.html             gallery page: before/after slider, all project photos with filter tabs, lightbox
css/site.css             all shared styles (was inline in index.html until 2026-12)
js/paper.js              graph-paper sketch layer (all pages)
js/gallery.js            before/after, photo cards (rail on index, grid on galerie.html), lightbox – shared
impressum.html           Impressum (yellow .todo = missing info from Armin)
datenschutz.html         Datenschutzerklärung (same)
404.html                 "page not found" (Vercel serves it automatically; absolute paths)
vercel.json              security headers (CSP …), cache rules, redirect /film.html → /
robots.txt, sitemap.xml  for Google (domain inside – change with the custom domain)
css/fonts.css, fonts/    self-hosted fonts (Latin subset WOFF, made from google/fonts; OFL licences in fonts/)
css/legal.css            styles of the legal pages + 404
img/story/               job photos; only 3-d/3-m.webp is used (#einblick "Stein für Stein")
img/ablauf/umsetzung.mp4 work clip in #ablauf next to step 04 (from the owner's AREA.mp4: 6.6 s forward+backward loop, 640×800, ~350 KB, lazy-loaded)
img/hero-video/          hero video hero-d.mp4 (16:9) / hero-m.mp4 (9:16) + posters (tools/hero_video.py)
css/reviews.css, js/reviews.js reviews section; api/ = Vercel functions for it
favicon.svg              the "A" square from the logo (white on #4f5057, square corners)
favicon.ico, favicon-48/96/192/512.png, apple-touch-icon.png  same as PNG/ICO (for Google's search-result icon: needs /favicon.ico + a ≥48px square icon linked on every page; JSON-LD logo = favicon-512.png)
img/armin(.jpg|.webp|-c.webp) Armin's portrait in #ueber
img/<name>.jpg           masters of the real photos (not loaded by the site, except og.jpg)
img/<name>.webp          lightbox size (1600)       ┐ made from the .jpg masters
img/<name>-c.webp        gallery card size (900)    │ with tools/webp.py
img/<name>-s.webp        pencil-sketch card (900)   ┘ (sketch master: <name>-s.jpg from tools/sketch.py)
img/ba-before/after(.webp|-m.webp)  before/after slider (aligned with tools/align_before_after.py)
img/hero-depth.png       depth map, only used by tools/film.py
img/og.jpg               1200×630 link-preview image (crop of hero.jpg)
tools/                   Python helpers (not deployed)
docs/                    PR screenshots (not deployed)
```

## Brand rules (from the owner)

- **Colours:** accent = **charcoal `#26272b`** with white text on the light paper, and **mist `#e3e4e7`** with charcoal text on the grey
  surfaces (header, menu, `.dark` sections, footer, ticker, letter column, grey cards, mobile bar) – owner's choice 2026-12-13 on branch
  `leistungen-area`, replacing amber `#ffbb3d` (which had replaced green `#a6ca4f`). The CSS variables keep their old names:
  `--green` = accent, `--on-green` = text on it, `--green-on-dark` = light accent text on grey; the grey surfaces override them in one rule
  at the end of site.css – add any new grey surface to that rule. `#4f5057` (grey) for navbar, dark sections, footer.
  Background paper `#F1EEE6` / `#FAF8F3`, ink `#1F211C`.
- **Highlighted words** (`<em>` in h1/h2/footer headline) get a **solid accent box** (charcoal, or mist on grey) – never an underline.
  The owner explicitly asked: no underlines anywhere.
- Light text on the dark sections: ≥ .82 opacity; footer text `#cbccd0`.
- **Square corners everywhere** (owner 2026-12-13, branch `eckig`): one rule at the end of site.css / legal.css, `*,*::before,*::after{border-radius:0!important}` – buttons, photos, cards, chips, step numbers, dots. Don't add rounded corners.
- **Logo:** inline SVG (traced from the owner's PDF), white on the grey navbar and footer. Don't redraw it.
- **Favicon:** only the A square of the logo.
- **Fonts:** Inter Tight (UI/headings, light weight) + Instrument Serif italic for highlighted words.
  **Self-hosted** (`css/fonts.css`) – never link Google Fonts again (DSGVO, LG München 2022).
  No woff2 because brotli wasn't installable here; WOFF ~124 KB total.

## Contact details (real – keep exactly)

- AREA Galabau · Armin Besirevic
- **Franz-Liszt-Weg 1, 88214 Ravensburg** (owner, 2026-12-13; before: Königin-Katharina-Straße, 88213). Same address in the Google profile.
- **info@area-galabau.de** (IONOS Mail Basic, since 2026-11-29; IMAP imap.ionos.de:993 SSL, SMTP smtp.ionos.de:587 TLS). The old
  area.galabau@gmail.com is no longer shown on the site.
- 0176 20785893 → `tel:+4917620785893`, WhatsApp `https://wa.me/4917620785893`
- **Questionnaire answers (Armin, 2026-12-13):** 60 projects (not 300+) → "60+"; **no Festpreis-Garantie** (removed everywhere; step 03 is now "Angebot"); 24 h reply, free visit, opening hours Mo–Fr 8–18 / Sa 9–13 confirmed; review-authenticity note confirmed; **Meister / "seit 2012" not confirmed → removed** (stat now "0 € Besichtigung"); USt-IdNr. DE365292700; extra towns Lindau, Stockach, Biberach, Memmingen, Sonthofen; customers agreed to photos, **no town names on projects**; Über-uns text = his own words (personal "Ich"); he does **not** want the palisade photo in Über uns (now the work-clip still until he sends another); Instagram @area_galabau linked in footer + JSON-LD; colour grey, A-R-E-A ok; graph paper "ja und nein" (ask). **Unanswered items stay off the site (owner 2026-12-13):** no Rechtsform, Kammer/Meister, Schlichtung lines in the Impressum, no career timeline. Figures row (`.stats`: 0 € / 60+ / 5,0 / 24 h) removed from Über uns on owner's request. Impressum + Datenschutz have no gaps now → `noindex` removed, both in sitemap.xml (still: legal check recommended). The ?pruefen items are outdated.
  Safe wording for each is in the doc "AREA Galabau – text drafts for Armin" (https://claude.ai/artifact/XgzaGcunMtg2BNwFQdDx5b), plus the Über uns drafts and his open questions.
- The Google rating in the hero strip and the Über uns figure (`[data-g-rating]`) is updated live by js/reviews.js; "5,0" in the HTML is only the fallback.

## Key features (all in index.html)

- **Hero:** looping video – see "Hero video" below.
- **No slide-over:** since 2026-12-03 the hero is one normal screen (`.hero-track` 100svh, `.hero` not sticky) and the sections below simply scroll after it (owner didn't want them sliding over the hero).
- **Before/after slider** (`#ba`): real photos, no sketch. Pointer drag anywhere on the image; hidden range input for keyboard.
- **Gallery** (`#grid.rail`): horizontal scroll-snap carousel. Phone: one card at ~84vw, swipe. Desktop: 3 cards, arrows + mouse drag.
  Filter tabs by category. Cards fade sketch→photo when they come into view.
- **Lightbox** (`#lb`): full-screen, native swipe between photos (scroll-snap track), counter, Esc/arrows.
  State class is `is-open` – don't rename it to `open`, which collides with the opening-hours badge `.open`.
- **Inquiry form:** 3 steps; "Anfrage senden" POSTs to **`api/inquiry.js`**, which e-mails it to info@area-galabau.de via
  IONOS SMTP (nodemailer; Reply-To = the customer if they gave an e-mail). Needs env var **`SMTP_PASS`** (mailbox
  password, owner sets it in Vercel; optional SMTP_USER/SMTP_HOST/SMTP_PORT/INQUIRY_TO). Without it, or if sending fails,
  the last step falls back to the old buttons (mailto / WhatsApp / copy / call). Spam traps: hidden `#fWebsite`,
  < 3 s after page load, foreign Origin, ≤ 5 per IP per 10 min (per instance). Nothing stored; no auto-reply to the
  visitor (would make the form an open mail relay). Tested with a fake nodemailer (see git history).
- **Opening-hours badge:** live "Jetzt geöffnet / Geschlossen" using Europe/Berlin time (`HRS` array).
- **Mobile bar:** sticky Anrufen / Anfrage buttons on phones.
- Accessibility: the closed phone menu is `visibility:hidden` (not tabbable), Esc closes it; the header shows when
  anything in it has focus; process steps are `h3`. Checked with a Playwright script (labels, names, contrast, tab order).
- Watch out for class-name collisions in the single CSS file (e.g. `.in` is the reveal state; inputs use `.inp`).

## Review link for the owner (`/?pruefen`, `js/review.js`, `api/feedback.js`)

Send Armin `https://<site>/?pruefen` (also accepted: ?prüfen, ?prufen, ?pruefung, ?prufung, ?armin). Starts at DOMContentLoaded; the welcome shows on every visit ("Willkommen zurück" with progress once he has answered something); "?" in the panel shows the full guide. Every text that needs his OK is highlighted **blue** (green once decided; it was yellow until the brand colour became amber).
Tapping one opens a panel: keep / safe wording / draft A·B / "Selbst ändern" (textarea, live preview on the page),
plus the open questions (Impressum data, towns, layer thicknesses …). "Antworten senden" → `api/feedback.js`
stores `feedback/<id>.json` in the Blob store; they appear on `/admin.html` ("Antworten aus dem Prüflink",
with "Als Text kopieren"). Answers are also kept in his browser (localStorage) so he can continue later.
Normal visitors never load review.js (index.html only injects it when `?pruefen` is in the URL).
**After editing review.js, bump `?v=` in its loader in index.html** (js is cached for 1 h).
What is asked = `ITEMS` / `QUESTIONS` at the top of review.js; a spot = `[css selector, exact text on the page]` –
**if you change a text on the page, update its spot too**, or it won't be highlighted (console warns
"[pruefen] Text nicht gefunden"). After he answers, put his choices into index.html for real and remove the items.

## Hero video (live since 2026-12-01)

`<video id="heroVid">` muted, loop, playsinline; an inline script picks `hero-m.mp4` on portrait screens and
`hero-d.mp4` otherwise (+ matching poster), autoplay unless prefers-reduced-motion; paused when off screen.
Soft dark gradient on top (`.hero::after`), white headline. `.hero-track` is 100svh; the page scrolls on normally. The video is made by `tools/hero_video.py` **only from real job
photos** with a depth map (Depth Anything V2 ONNX) for a 3D camera move (parallax), slight gimbal sway,
cross-fades, seamless loop. Order + camera moves = `SHOTS`. ~14 s, ~3.7 MB each.
Replaced the scroll-scrubbed film + pencil drawing (tools/film.py, img/film – deleted, still in git history).

## Landing page shortened (live since 2026-12-01)

- Hero text = the Carrd page's ("Natur in Bestform gemeißelt.", subline, "Kostenloses Erstgespräch", "Unsere Projekte ansehen") + "SCROLL" cue.
- Landing order: hero → 01 Projekte (`#projekte`, "Stein für Stein": story/3 + 4 steps + "Alle Projekte") → 02 Leistungen
  → 03 Ablauf → 04 Über uns → Bewertungen (`#stimmen`) → 05 Kontakt (with a "Gut zu wissen" link to faq.html) → footer.
- galerie.html ("Projekte" in the menu): the only drawing left on the site is its top banner – hero-s.webp turns into
  hero.webp after load ("Erst gezeichnet. Dann gebaut."); then before/after `#vorher-nachher` + all photos + tabs (`?k=terrasse`).
  Cards show the photo directly.
- faq.html: the FAQ ("Gut zu wissen"), linked from the menu and the contact section. The ?pruefen review loader is on it too.
- Footer: the square AREA logo (same inline SVG as the header, `.foot-logo`), transparent – owner's choice 2026-12-03; it replaced the thin-letter logo `img/logo-area.svg` (file kept, unused).
- Phones: tighter sections (56px padding), Projekte steps 2×2, Über-uns figures in one row, review authenticity
  note (§ 5b UWG) in a labelled expandable. `color-scheme: only light` so phones don't auto-darken the site.
- Page height on a phone: 18 900 px (old live site) → 6 700 px.

## Leistungen as A-R-E-A + service strip (branch `leistungen-area`, 2026-12-12)

Idea taken from schuckert-bau.de (letters of the name as the service menu), made our own: four buttons styled like the
logo squares – **A**ußenanlagen (Pflaster & Terrassen), **R**asen & Garten, **E**rde & Einfriedung (Erdarbeiten & Zaun),
**A**rmin (contact person). Each has keywords that swap the photo (only real job photos from `PROJ`; Armin = work-clip still)
and a CTA that ticks the matching services in the inquiry form. Data = `AREA` in index.html; `SVC` stays for the form.
Shown as a **sticky letter column + stacking cards** (`.area-stack`, like schuckert-bau.de's S-T-A-R-K): the letters are the logo's own strokes without their squares (`GLY` in index.html, header-logo coordinates, stroke 28); while a card scrolls in, its letter's square draws itself around it (SVG `rect` with `pathLength=1`, `--p` 0→1), so after the last card the column reads as the full AREA logo. Tapping a letter scrolls to its card. Cards are `position:sticky` and stack (alternating grey/paper). Phone: the column becomes a sticky row of 4 letters above the cards. Reduced motion: squares fully drawn. Sticky tops sit below the header (68/60px). The Armin card's portrait work-clip still uses `img.portrait` (crop from the top, 5:4 on phones) so his face is visible.
- **Footer logo draws itself once** (`#footDraw`, `.fd-*` in site.css): when it comes into view, a stroke overlay draws the letters, then the four squares, then fades into the real filled logo; then **GA▪LA▪BAU** (vector lettering taken from the owner's business card PDF `AREA_Galabau_Visitenkarte_V9_Vorderseite.pdf`, `g.fd-gal` in the footer SVG, viewBox now 0 0 2620 1106) appears letter by letter. The header logo keeps the old thin GALABAU. Off with reduced motion.
- **Ablauf timeline** (2026-12-13): the five step numbers sit on one vertical line (`.st-rail`, a `<span>` added by JS into `#steps` – not a div, the grid rows use `div.step:nth-of-type`). The line fills as you scroll and each step's number turns light when reached (`.step.on`).
- **Über uns with Armin's portrait** (2026-12-13, idea: schuckert-bau.de "Über mich"): `img/armin.jpg` (owner's photo, 4:5 crop) → `armin.webp` 1200 / `armin-c.webp` 760; name caption on the photo, the existing text + checks, a signed line, stats below. Their career timeline isn't copied: it needs Armin's real Werdegang (years, stations) – ask him.
- **Graph paper + self-drawing sketches** (2026-12-13, `js/paper.js`, on index/galerie/faq): the page background is squared drawing paper (`body` background, 24px/120px grid, `background-attachment:fixed`), and a fixed SVG layer (`.paper-bg`, behind `.stack`, which is now transparent) holds garden-design sketches (terrace plan, tree, stair section, layer build-up without thicknesses, stepping-stone path, north arrow). Each stroke draws as the page scrolls (`--P` = scroll progress, per stroke `--a` start / `--d` duration). Colours: `--grid`, `--grid-major`, `--sketch`. Positions/timing = `PLACE` (wide / narrow), drawings = `DRAW`. Footer and main are `z-index:1` above it. Reduced motion: drawings shown complete.
`.ticker`: scrolling service strip right under the hero (static with reduced motion).

## Bewertungen (reviews) – `#bewertungen`, `js/reviews.js`, `css/reviews.css`, `api/`

Above the FAQ. Two sources, merged in one swipeable rail:
- **Google** – `api/google-reviews.js` (Vercel function) calls Places API (New): rating, count and up to
  5 reviews (Google's limit). Needs env var **`GOOGLE_PLACES_API_KEY`** (owner sets it in Vercel – never
  put keys in code/chat); optional **`GOOGLE_PLACE_ID`** (otherwise found by text search "AREA Galabau
  Ravensburg"). CDN-cached 1 h. Google's rules: author name/link on each review + link to Google Maps
  (`.rv-attr`). Without the key the section still works, just without Google reviews/score.
- **Website reviews** – `api/reviews.js`: POST saves to the private **Vercel Blob** store
  `area-galabau-reviews` (`reviews/pending/<id>.json`), GET returns `reviews/approved/`. Spam traps:
  hidden `website` field, < 4 s → rejected. No IP/e-mail stored. Token: `BLOB_READ_WRITE_TOKEN`
  (added automatically when the store was connected). Supabase wasn't used: the owner's free plan
  already has 2 projects (StockPilot).
- **Approval** – `/admin.html` (noindex, not linked) + `api/admin.js`: approve / withdraw / delete /
  public reply. Password = env var **`ADMIN_KEY`** (owner sets it; endpoint is off without it).
- **"Auf Google teilen"** after submitting: copies the text and opens
  `https://search.google.com/local/writereview?placeid=…`. Google has no API to post reviews for
  customers – never try to "sync" website reviews to Google (against Google's policy).
- **§ 5b Abs. 3 UWG**: the "Hinweis zur Echtheit" under the rail must describe what Armin actually does
  (manual check against real jobs, no filtering of critical reviews). Keep it true; have it checked
  with the Impressum/Datenschutz. The Datenschutzerklärung must mention the review form + Google data.
- `package.json` only lists `@vercel/blob` and `nodemailer` (for the functions). Still no build step.

## Adding a project photo

1. `python tools/sketch.py path/to/photo.jpg p11` (creates `img/p11.jpg` and `img/p11-s.jpg`),
   then `python tools/webp.py p11` (creates the three .webp files the site loads).
2. In `index.html` add the size printed by the script to `SIZE`, and add an entry to `PROJ`:
   `{t:'Titel des Projekts',c:'pflaster',img:'p11'}` – categories are the keys of `CATS`
   (`terrasse`, `pflaster`, `garten`, `zaun`, `erde`).
3. Project titles describe only what is visible in the photo – don't invent locations or claims.

Hero photo: `python tools/sketch.py photo.jpg hero 2200`, `tools/depth.py`, `tools/lines.py`, `tools/film.py`, `tools/webp.py hero`.
Depth tool needs torch → Python 3.12 venv in `tools/.venv` (setup at the top of `tools/depth.py`).
New before/after pair: `python tools/align_before_after.py before.jpg after.jpg`, then `python tools/webp.py ba`.

## Security headers (`vercel.json`)

CSP allows only the site itself (`'unsafe-inline'` is needed for the inline scripts/styles). Anything new
from another domain (maps, analytics, video, a form service) must be added to the CSP **and** the
Datenschutz, or it will silently be blocked. On preview links the Vercel toolbar is blocked by the CSP – harmless.
Cache: img/fonts 7 days (+ stale-while-revalidate), css/js 1 hour – so index.html links them with `?v=…`:
**change the `?v=` value (all of them, e.g. `?v=2911a` → `?v=2911b`) whenever you edit a css/js file.** File names aren't hashed, so after
replacing a photo, give it a new name if visitors must see it immediately.

## Privacy / legal (DSGVO)

The Datenschutzerklärung promises: no cookies, no tracking, no requests to Google or other third parties
when a page loads. Keep it true:
- Google review authors are shown with **initials, not profile photos** (photos would load from Google).
- Adding analytics, maps, YouTube etc. → update datenschutz.html first.
- Link previews + LocalBusiness JSON-LD are in `<head>` of index.html with the absolute URL
  `https://area-galabau.de` – add the full address once Armin confirms it. No review stars in the JSON-LD (Google doesn't allow self-serving review markup).
- impressum.html / datenschutz.html are `noindex` until the yellow gaps are filled. Have them checked
  (lawyer or a generator such as e-recht24 / IT-Recht Kanzlei) before go-live.

## Still to do

- Impressum / Datenschutz complete as far as Armin answered (2026-12-13), noindex removed; have them checked by a lawyer / generator.
- Confirm the Carrd-sourced facts listed above.
- Cross-section: Armin to confirm the layer descriptions (and real thicknesses, if they should be shown).
- ~~Google Search Console~~ done 2026-12-13: Domain property `area-galabau.de` in area.galabau@gmail.com, verified via TXT `google-site-verification=DCT8sm-…` at IONOS (keep that record!), sitemap submitted, homepage indexing requested.
- Google Business Profile (verified, in area.galabau@gmail.com; 7 reviews, Instagram instagram.com/area_galabau): website https://area-galabau.de (approved 2026-12-13); unverified duplicate entry removed 2026-12-13. Google profiles have no e-mail field. info@area-galabau.de is NOT usable as a normal Google account: it belongs to a half-finished Google Workspace sign-up (redirects to the Workspace checkout) – don't buy Workspace, mail stays at IONOS.
- Address changed to Franz-Liszt-Weg 1, 88214 Ravensburg (2026-12-13): updated on the site (contact, footers, JSON-LD, Impressum, Datenschutz) and in the Google profile (pending Google review; Google may ask for re-verification).
- SMTP_PASS is set in Vercel; test inquiry returned ok 2026-12-13.
- IONOS AVV is part of the IONOS AGB (contracts since 19.07.2022) – Datenschutz says so, nothing to sign.
