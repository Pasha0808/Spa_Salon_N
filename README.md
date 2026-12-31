# Neha Salon & Spa: website

A website for **Neha Salon & Spa** in Pikesville, Maryland. It is
built the same way as the earlier
[Elite Dental Lab](https://github.com/Pasha0808/EliteDentalLab) site: static
HTML, CSS and vanilla JavaScript with no build step or npm dependencies.
Supabase provides authentication, database and image storage for specials.
The review site sends requests through a Supabase Edge Function and Resend.
The visitor sees a confirmation on the page. See §5 for launch requirements.

> **Under client review.** The site has 23 pages, 12 service categories
> and 11 real specialist profiles. The specials editor is live.
> **Local previews use the same Supabase data as the review site.**

## For salon staff

Scroll to the bottom of any page. Choose **Staff login** beside **Cancellation
Policy**, or [open Staff login directly](https://pasha0808.github.io/Spa_Salon_N/login.html).
Sign in with the website staff email and password. Leave **Show tips** on for
help. Set the image and rotation on the left. Edit the heading and message
on the right. Use **Add another special** for up to five offers in all.
Pick an optional last day for each special. Drag the handles under **Order
of specials** or use the arrows to reorder them. Choose **Save draft** to
finish later. Sign in with the same account and choose **Resume draft**.
Select **Preview page** to check the active offers,
then **Back to editing**. Click **Publish changes** then [check the public Specials page](https://pasha0808.github.io/Spa_Salon_N/specials.html).
Sign out on shared devices. See [editor help](#staff-specials-editor) for
file limits, access and troubleshooting.

- **Review link:** <https://pasha0808.github.io/Spa_Salon_N/>
- **What was asked for, decisions, business facts, open items:**
  **[PROJECT_BRIEF.md](PROJECT_BRIEF.md)** (read this first)
- **Rules for AI coding agents:** [AGENTS.md](AGENTS.md) and [Claude Code handoff](CLAUDE.md)

This README covers how the code works.

## Contents

1. [Run, check and preview](#1-run-check-and-preview)
2. [Files](#2-files)
3. [How the pages fit together](#3-how-the-pages-fit-together)
4. [The settings file](#4-the-settings-file-jsconfigjs)
5. [Forms](#5-forms)
6. [Design system](#6-design-system)
7. [Hero video](#7-hero-video)
8. [Security and search engines](#8-security-and-search-engines)
9. [Placeholders](#9-placeholders)
10. [Hosting](#10-hosting)
11. [How-to recipes](#11-how-to-recipes)
12. [What came from Elite Dental Lab](#12-what-came-from-elite-dental-lab)
13. [History](#13-history)

---

## 1. Run, check and preview

Requirements: Node.js 20+ (checks only) and Python 3 (local server).
Nothing to install.

```bash
npm start
```

Then open <http://127.0.0.1:4173/>.

```bash
npm test
```

`npm test` checks that:
- every local link, image, video and CSS `url()` points at a real file
- every page has a language, title, description and security policy
- there are no inline scripts or inline styles
- every page has the shared header/footer mount points and scripts
- every service in `js/config.js` has its own page
- every specialist service has prices or is explicitly marked pending
- all JavaScript parses

It also counts static placeholder markers and configuration TODOs. GitHub
Actions runs the same checks on pushes to `main` and on pull requests.
These checks do not sign in, call Supabase or verify email delivery.
Check changed pages in a browser at desktop and 390 px. Test menu
open/close, keyboard navigation, form validation and horizontal overflow.

---

## 2. Files

```
index.html                Home
services.html             The 12 services + cancellation policy
threading.html … slimming-treatments.html   One page per service (12)
about.html                About Us (The Founder at #founder, then the story)
specialists.html          Our Specialists (booking for those with a menu)
specialist.html           One template for every specialist: ?p=<slug>
careers.html              Careers (with enquiry form)
gift-certificates.html    Gift Certificates (linked by the facts strip and footer)
specials.html             Active offers or a contact prompt
login.html                Staff sign-in and specials editor
js/specials.js            Homepage prefetch, public display, sign-in, upload and publishing
js/specials-editor.js     Staff-only order list and private draft storage
supabase/specials.sql     Initial database and Storage policies
supabase/functions/website-requests/index.ts   Public review form handler
supabase/functions/_shared/forms.ts   Validation and branded email templates
supabase/functions/booking-test/index.ts   Private dashboard test
supabase/form-limits.sql   Service-only review form throttling (installed)
supabase/form-replies.sql  Optional confirmation budget (pending, see §5)
supabase/specials-presentation.sql   Rotation, image fit and text formatting
supabase/specials-multiple.sql       Additional offers in the same publication
supabase/specials-drafts.sql         Editor-only draft records and private photos
contact.html              Contact Us (details, form, map, FAQ)
booking.html              Book a Visit (booking request form + cancellation policy)

css/styles.css            All styles: tokens at the top, responsive rules at the bottom
js/config.js              ★ Business details, the service list, product brands
js/specialists.js         ★ The specialists: their services, prices and work photos
js/i18n.js                Spanish copy and language selection (switched off; English only)
backups/                  Sections taken off the site but kept, with restore notes
js/site.js                Header, menus, footer, and everything filled in from config
js/main.js                Hero video rules and the request forms

assets/img/               neha-mark.svg (logo mark + favicon), leaf-line.svg
                          (leaf drawing for backgrounds), hero-poster.jpg, logo-original.png
assets/img/products/      The four brand pictures in the home page strip
assets/img/gallery/       The salon's eight photos in Fresh from the chair (replaced 2026-12-17;
                          square corners, 5 px gaps, 4 px on phones)
assets/img/services/      Home "Our services" portrait crops (salon photos), 750 × 1050 WebP
assets/img/team/          Supplied real-team portraits, optimized to 800 × 1000 WebP
assets/img/team/work/     Specialist portfolio photos
assets/img/holiday-specials.webp    Initial flyer from Special.PNG
assets/img/specialists/   Legacy fictional samples; retained but no longer used
assets/video/             hero-loop.mp4 (supplied review video)

tests/static-audit.mjs    npm test
.github/workflows/quality.yml   CI
PROJECT_BRIEF.md          Requests, decisions, facts, open items
AGENTS.md / CLAUDE.md     Rules for AI coding agents
wrangler.jsonc, .assetsignore   Optional Cloudflare deploy (untested)
.nojekyll                 Tells GitHub Pages to serve files as they are
```

The image folders include their own `README.md` manifests with source
mapping and generation notes where applicable.

---

## 3. How the pages fit together

Every page shares these mount points and script order. Check the actual
HTML for the latest version numbers.

```html
<body class="header-over-hero">
<div id="neha-header"></div>
<main id="main"> … </main>
<div id="neha-footer"></div>
<script src="js/config.js?v=22"></script>
<script src="js/specialists.js?v=12"></script>
<script src="js/i18n.js?v=8"></script>
<script src="js/site.js?v=25"></script>
<script src="js/main.js?v=6"></script>
```

`js/site.js` replaces the two mount points with the offer bar + header and
the gift band + footer. So the **menu and footer are edited in
one place**, `js/site.js`.

- `class="header-over-hero"` makes the header start transparent over the
  dark page heading and turn solid white on scroll. Specials and Login use a solid header.
- `data-no-cta` on `<body>` omits the gift band on Booking, Gift Certificates,
  Specials and Staff login. All four keep the bottom footer links.
- `index.html` loads `js/specials.js` asynchronously for background prefetch.
  `specials.html` and `login.html` load it after `js/main.js` to share rendering logic.
- The `?v=N` on CSS and JS addresses is a cache-buster. **Raise it on every
  page when that file changes**, or returning visitors see the old version.

### Languages: English only (Spanish switched off)

The EN / ES switch was removed at the developer's request (2026-11-11).
`languageSwitch: false` in `js/config.js` makes `js/i18n.js` always use
English and ignore `?lang=es` and any stored choice, and `js/site.js` does
not draw the header control.

The Spanish layer is still in the code, dormant:
- Shared/static copy: the `ES` dictionary in `js/i18n.js`.
- Services: `nameEs`, `tagEs` and `blurbEs` in `js/config.js`.
- Specialists: optional `nameEs`, `titleEs`, `bioEs` and `noteEs` fields in
  `js/specialists.js`.

Setting `languageSwitch: true` brings the switch back. Text added after
2026-11-11 (Home, the facts strip, the "Our
services" cards, the gift band) is not complete in Spanish and would need
review before the switch is re-enabled.

### Hooks filled in from `js/config.js`

Put these attributes in a page and `js/site.js` fills them:

| Attribute | Becomes |
| --- | --- |
| `data-phone` (on a link) | Phone number and `tel:` link |
| `data-email` (on a link) | Email address and `mailto:` link |
| `data-address` | Street address, two lines |
| `data-hours` (on a `<ul class="hours-list">`) | Opening hours |
| `data-spa-hours` (on a `<ul class="hours-list">`) | Spa hours, by appointment only |
| `data-directions` (on a link) | Google Maps directions |
| `data-map` | Google Maps embed |
| `data-socials` | All social links |
| `data-social="instagram"` (on a link) | That one network's address |
| `data-gift-shop` (on a link) | The online gift card shop |
| `data-new-client-offer` | The home hero discount below Book an Appointment and Explore Services |
| `data-service-tiles="featured"` / `="detailed"` | Five photographic home highlights / all 12 Services-page cards |
| `data-other-services` | Links to every service except the current page |
| `data-service-options` | The booking form's service checkboxes with "About this service" links |
| `data-products` (on the strip's `<ul>`) | The product strip items |
| `data-service-pros="<slug>"` | Service pages: a row for each specialist who offers that service |
| `data-pro-list` | The cards on the Our Specialists page |
| `data-pro-page` | The whole body of `specialist.html` |
| `data-pro-name`, `data-pro-title` | The specialist's name and role in that page's heading |
| `data-pro-select` (on a `<select>`) | The booking form's specialist dropdown |
| `data-cancellation-policy` | The shared policy card on Services and Booking |

### Menus

- Items: Home, Services (submenu of the 12 services), Our Specialists,
  About Us (submenu: The Founder, Careers), Contact Us, Buy Gift Card and the Book Now
  button. Buy Gift Card and the gift band open the external shop in a new
  tab. The home facts strip and footer go to `gift-certificates.html`,
  where Choose a Design opens the same shop.
- The top **specials bar** (`.announce`, built in `js/site.js`, 64 px tall)
  is one link to `specials.html`: the line in the italic serif and a bold
  white "See the offers" with a thin khaki underline, no pill and no arrow;
  it turns khaki on hover or focus. It uses Jost 700, which is why every
  page loads that weight. Phones show the shorter line and a smaller "See
  the offers" (it fits on one line down to 320 px). An optional tag before the line
  (`announcementTag`, with a sparkle and a gleam) is supported but switched
  off at the developer's request. The last footer row in
  `footerHTML` contains **Staff login** and **Cancellation Policy**.
- The header was enlarged by 25% on 2026-11-11 (logo 62 px, menu text
  0.98 rem, header 104 px tall), and its container is wider (1400 px).
- Desktop: "Services" and "About Us" are normal links. Their submenus open
  on hover and on keyboard focus.
- On the homepage, desktop navigation links draw an underline from left to
  right on hover or keyboard focus. The Home underline appears during those
  interactions.
  Reduced-motion preferences make the underline appear immediately.
- At 1340 px and below the menu becomes a panel behind the ☰ button, and each
  submenu opens with its small arrow button.
- The service submenu, footer service list and booking checkboxes come from
  `services` in `js/config.js`; the five home photographs come from
  `homeServiceHighlights`.
- The header has no phone number (dev request). The phone is in the footer
  and on the Contact and Booking pages.

### Specialists and prices

Regular prices come from each specialist’s groups in `js/specialists.js`.
Specials can include promotional prices on the flyer and in the accompanying text.

- **Service page:** `data-service-pros` lists who offers the service, with
  their role, **Prices & Work** and **Book with …**. It shows **no prices**
  on purpose: visitors should choose a specialist for their work, not for
  the lowest price. A service nobody offers shows an invitation to send a
  request.
- **Our Specialists** (`specialists.html`): a portrait card per person.
- **A specialist's page** is one template, `specialist.html`. The
  address picks the person: `specialist.html?p=<slug>`. Adding
  `&service=<slug>` lists that service first. The page shows their services
  and prices at the top and their work photos at the bottom. An unknown
  slug shows a "couldn't find" message with a link to the team page.
- **Booking links** carry the choice: `booking.html?pro=<slug>&service=<slug>`.
- **Current team:** all 11 entries are real people from the owner-supplied
  files; no sample profile is rendered. Destiny is identified as a Nail
  Technician and Rosemary as a Hair Stylist, but both remain
  `incomplete: true` and unbookable while their services and prices are
  pending. The empty `services` array excludes them from booking. A
  specialist without services still gets a work section when `work` has
  photos (Destiny does): their card shows "See Work" and "Contact Us", and
  their page ends with "Contact Us" instead of "Book with". Neha
  Gupta appears in `about.html#founder` above the text-only story, which
  starts on the same left edge as her text (`.prose-aligned`: full
  container, 784 px reading width).
- Pinal, Sandy, Sara and Sushma use `SHARED_THREADING_PRICES` and
  `SHARED_WAXING_PRICES` from the supplied `Services.docx`. Changing either
  array affects all four. Keep specialist-specific items in their own groups.
- [Alinah’s profile](https://pasha0808.github.io/Spa_Salon_N/specialist.html?p=alinah) is the reference for
  `instagram` and `work`. A specialist with `instagram` gets an Instagram
  button (coloured glyph, label and handle taken from the address) in their
  profile card and between their work photos and the booking button, and
  nowhere else (not on the Our Specialists cards). Her six photos appear three across on desktop
  and two across on phones. Portfolios with five or more photos have narrow page margins. [Olga](https://pasha0808.github.io/Spa_Salon_N/specialist.html?p=olga)
  also has six work photos, as do Destiny, Mariquita and Charles. Pinal, Sandy, Sara and Sushma
  have four each in a larger 2×2 grid. Kyra and Rosemary have none yet. The shared `data-enlarge` dialog also opens
  the public specials flyer.
- The Our Specialists grid is limited to three columns on wide screens,
  two on tablets and one on phones.

### Home page sections

The video hero is followed by the facts strip (`.info-strip`), "Our services"
photo strip (`.services-showcase`), one slim row of reviews (`.reviews-slim`: full
screen width, no boxes, set in the italic serif), the gallery and the product
strip. The reviews sit between the services and the gallery so the two photo
sections are not side by side (2026-12-19).
The reviews, gallery and product strip all carry `section-mist`, so the
three share one background. The "Give the Gift of Self Care" band
(`.gift-band`, generated in `js/site.js`) sits above the footer on every
page except Booking, Gift Certificates, Specials and Staff Login. Since
2026-12-21 the whole section is one light, edge-to-edge design with no
inner box: plain cream (`--cream`, as in Our services), the copy, an italic line of occasions, "Buy
Gift Card" and "Last-minute? Send it by email" (both open `giftCardUrl`),
and two overlapping gift certificates drawn in CSS (`.gift-band-card`).
The Gift Certificates page keeps its own khaki `.gift-banner`.
The bottom footer links to the policy on `services.html#cancellation-policy`.

The five "Our services" panels come from `homeServiceHighlights` in
`js/config.js` and are built in `js/site.js` (`.home-service-panel`). Each
photo links to its service and shows the name, short description and an
underlined "Learn more" over a dark fade. On wide screens the panels form
a single strip with diagonal joins and thin margins. At 860 px and below
they stack as full-width banners with diagonals between them. The heading
is centered close above the photos, with a plain "View All Services" link below. To replace
a photo, update its `img` and `alt` fields, use a new filename and check the
portrait and banner crops at both widths.

**Backup:** the earlier "What brings you in today?" icon row is saved in
`backups/what-brings-you-in.html`, with restore instructions at the top.
Its styles (`.needs…`) and its code (`data-service-tiles`, `ICONS`) are
still in place, so restoring it is a paste.

### Product strip (home page)

The gap from the last gallery row to “Take the glow home” is 70 px on
desktop and 56 px at 860 px and below. Gallery bottom padding and product
section top padding both contribute to this gap.

A row of square tiles that scrolls sideways on its own (pure CSS animation).
The full animation takes 67.5 seconds, 50% longer than the previous
45-second cycle for a noticeably calmer pace.
It pauses on hover and with the play/pause button at the lower right.
For visitors who ask their device to reduce motion, it does not move and
can be swiped. A product with
an `img` shows the picture; without one it shows the brand name.

---

## 4. The settings file: `js/config.js`

| Setting | What it controls |
| --- | --- |
| `name`, `tagline`, `email` | Used in the header, footer and forms |
| `locations` | One entry (Pikesville): address, phone, map address, hours. The first entry is used everywhere |
| `locations[0].spaHours` | Spa-only hours shown on Contact; every entry is by appointment only |
| `formEndpoint` | Public website-requests endpoint for all three forms (see §5) |
| `giftCardUrl` | Gift banner, menu and gift certificates shop links |
| `cancellationPolicy` | Shared policy headings and terms rendered on Services and Booking |
| `specialsUrl` | Supabase project origin for homepage prefetch, Specials and staff login. See [editor setup](#staff-specials-editor). |
| `initialSpecial` | Initial heading, message, image description and flyer used at revision zero. A saved text-only edit can still use that image. |
| `socials` | Footer and Contact page links. An empty `url` hides that network |
| `announcement`, `announcementShort`, `announcementTag`, `announcementCta` | The specials bar: main line, the shorter phone line, the optional small tag (empty = no tag; currently off) and the button text. Keep them evergreen (no dates or prices): staff change the offer itself. `newClientOffer` controls the home hero discount |
| `services` | **The complete service list.** `slug` is the page's file name without `.html`; `tag` and `blurb` feed the Services page and shared UI |
| `homeServiceHighlights` | The five photo-led home cards: destination service, image, alt text, name and short description in both languages |
| `products` | Brands in the home page strip: `name`, `kind`, optional `img` |
| `specialistsLabel` | The menu name of the team page ("Our Specialists") |

---

## 5. Forms

The staff sign-in and publishing forms use `js/specials.js`. Three
customer forms share one handler in `js/main.js`: booking (`booking.html`),
contact (`contact.html`) and careers (`careers.html`). Any
`<form data-request-form="Subject">` is picked up.

- Name and email are always validated (the checks come from Elite).
- `data-require-services` on the form means at least one service must be ticked.
- Each field's `data-label` is the label used in the email.
- **Delivery on GitHub Pages.** The three forms send JSON to the public
  `website-requests` function. Only the salon’s approved Resend review
  inbox (`BOOKING_TEST_TO`) receives the staff copy, labeled [TEST].
  Reply-To is the submitted email. No customer email goes out. An accepted
  request displays a form-specific confirmation. Booking still needs staff
  confirmation. Only an explicit email link opens a mail app.
- The POST body contains `subject`, `fields`, an empty `website` honeypot and
  a random `requestId` reused on an unchanged retry. On timeout, throttling
  or provider failure the visitor can retry or call without losing input.
- The function restricts the browser origin to `https://pasha0808.github.io`,
  bounds the request size and checks the form type, labels, field lengths,
  name, email, contact topic and presence of a booking service. Browser
  origin checks alone cannot block scripts. A service-only RPC limits valid
  attempts to 5 per submitted address in 10 minutes, 20 total per hour and
  80 total per rolling 24 hours. `supabase/form-limits.sql` stores only timestamps and
  keyed email fingerprints under RLS. The next attempt removes records over
  24 hours old. No message bodies are saved in the database.
- Never expose credentials or use the dashboard test as the form endpoint.
  Run local tests with a mocked endpoint. Localhost is excluded from the
  live function. The two functions use different access checks and share
  `_shared/forms.ts`. Git pushes do not deploy Edge Functions. For CLI
  deployment use `supabase functions deploy website-requests` in the linked
  project. For the dashboard, replace the shared import with the contents
  of `_shared/forms.ts` before deploying the single file. Public submissions
  need no login. Keep the private function's internal secret check intact.
- **Before production** verify a sending domain in Resend, set the approved
  production sender and staff inbox, update the origin and review abuse
  protection. The Resend sandbox is for review only.

`booking.html?service=<slug>` ticks that service, and `&pro=<slug>` selects
that specialist in the dropdown. Service and specialist pages link to
it that way.

### Automatic replies (prepared, disabled)

The current review deployment remains staff-only. For launch, once the
salon has DNS access and approves the addresses:

1. Verify the sending domain in Resend. Confirm the sending key can use
   that domain. Apply `supabase/form-replies.sql` once after the existing
   `form-limits.sql`. Deploy the updated `website-requests` function and its
   shared templates. Keep `booking-test` separate.
2. Set server-side `FORM_INBOX` to the staff destination and `FORM_SENDER`
   to a plain address on the verified domain. Setting the sender switches
   staff delivery out of test mode, removing [TEST]. Update any Gmail
   forwarding filter that matched the old sender. Without a sender, only
   `BOOKING_TEST_TO` is used, regardless of the reply flag.
3. Test staff delivery first. Set `FORM_AUTO_REPLY=true` in a controlled
   test with approved addresses before enabling it for visitors. Remove
   that flag to stop customer replies without changing staff delivery.
   The optional second send uses fixed copy and a separate idempotency
   key. It runs only after Resend accepts the staff message. Failure or
   suppression leaves the on-page confirmation intact. The booking email
   acknowledges a request and does not reserve a time.

The database serializes reply reservations. It counts one possible staff
send per allowed website attempt plus one per reserved reply since midnight
UTC. At 80, no more replies are reserved that UTC day. This includes failed
attempts conservatively. The separate rolling spam limits still apply.
Only staff message IDs and timestamps are added for deduplication. Old slots
are removed on the next reservation after 24 hours.

This counter excludes dashboard tests, other senders and inbound Resend
traffic. Monitor [Resend usage](https://resend.com/usage) for actual team
usage. At a hard quota rejection Resend does not queue the message. If
the staff send fails, the visitor keeps their input and gets a retry notice.
Test the SQL only in an empty local database with both migrations installed
using `psql -v ON_ERROR_STOP=1 -f tests/form-replies.sql`.

### Private form email tests

The existing `booking-test` function accepts the JSON sent by Booking,
Contact Us and Careers. **Never use it as the public `formEndpoint`.**
Each POST creates two emails in one Resend batch. Both go to the same
private test inbox. Neither goes to the email address entered on the form.

| Form | Staff subject after [TEST] | Confirmation |
| --- | --- | --- |
| Booking | Booking Request — Name | Receipt only. The salon must still confirm a time. |
| Contact Us | Website Inquiry — Topic — Name | Message received |
| Careers | Job Application — Name | Application received |

The staff copy includes all supplied fields. Reply is addressed to the
submitter. Confirmation replies go to the test inbox. Confirmations omit
free-text submissions and contact details. Both copies include a plain-text
alternative and a branded HTML version. The email PNG is a 200 × 220
export of `assets/img/neha-mark.svg` served from GitHub Pages. Keep it
available there for old emails when changing hosts.

1. In Supabase → Edge Functions → Secrets, keep `RESEND_API_KEY` and
   `BOOKING_TEST_TO` private. The latter must match the Resend account
   inbox while using `onboarding@resend.dev`.
2. Open Edge Functions → **booking-test** → **Test**. Choose POST and
   use the menu beside **Add header** → **Add secret key**. Use fictitious
   details only. Paste **one** of these examples per request. Each sends two
   real test emails.

   ```json
   {
     "subject": "Booking request — Test Booking",
     "fields": {
       "Name": "Test Booking",
       "Email": "booking-test@example.com",
       "Services": "Threading",
       "Preferred day and time": "Saturday morning",
       "Specialist": "No preference",
       "Message": "Email delivery test only. Please do not book an appointment."
     }
   }
   ```

   ```json
   {"subject":"Website message — Test Visitor","fields":{"Name":"Test Visitor","Email":"visitor@example.com","Topic":"Products","Message":"Can I buy shampoo without an appointment?"}}
   ```

   ```json
   {"subject":"Careers enquiry — Test Applicant","fields":{"Name":"Test Applicant","Email":"applicant@example.com","Role":"Hair stylist","About me":"I specialize in color and cuts."}}
   ```

3. Click **Send Request** once. A 200 response means Resend accepted both
   emails. Check the returned `staff` and `confirmation` IDs in Resend →
   Emails for delivery. Identical batches reuse an idempotency key for 24
   hours. Change the sample for a deliberately separate test. No form
   data is stored in a Supabase table.

Deploy `supabase/functions/booking-test/index.ts` with its shared import separately in Supabase.
GitHub Pages only hosts the frontend. For both functions, legacy gateway
JWT verification is off so the dashboard's modern key works. The function
for the private test requires the project's default secret key or legacy service role bearer
and fixes the recipient server-side. Test locally without network access with
`deno test --no-config --node-modules-dir=none --no-lock --allow-env tests/*.ts`.

---

## 6. Design system

Square corners, warm colours and soft shadows. See the brief, §4, for the
current design direction and its history.

| Token (`css/styles.css`) | Value | Use |
| --- | --- | --- |
| `--forest` | `#626548` | Warm olive: buttons, links, labels and call-to-action band |
| `--forest-deep` / `--forest-ink` | `#4c5038` / `#2f3427` | Hover / footer, offer bar, hero overlay |
| `--lime` / `--lime-soft` | `#d2cda8` / `#eee9d9` | Khaki accents on dark / notices and selected options. Never text on a light background |
| `--sun` | `#a87849` | Muted bronze: stars and tiny accents |
| `--cream` / `--mist` | `#f7f3ed` / `#ebe6d9` | Page background / alternating warm sections |
| `--ink` / `--ink-soft` | `#282a22` / `#5b5b50` | Text |
| `--shadow` | Soft shadow | Cards, forms and menus. The shared reset sets square corners. |

- **Headings:** Cormorant Garamond, mixed case, weight 500, italic `<em>` accents.
- **Body, menu, buttons, wordmark:** Jost, weight 400.
- Cards are white with a soft shadow and no border. Sections alternate
  cream and `.section-mist`.
- Remaining photo placeholders (`.ph-photo`) are warm olive gradient tiles with
  a leaf drawing (`assets/img/leaf-line.svg`) and a label. The home gallery
  and real-team portrait cards use optimized WebP photography.
- Service icons are small line drawings in `js/site.js` (`ICONS`), keyed by
  the service's slug. A service without one gets a leaf.
- Useful classes: `.section`, `.section-mist`, `.page-hero`,
  `.home-services-grid` / `.home-service-panel` (photo-led home services),
  `.gift-banner` (home and Gift Certificates page), `.service-cards`
  (Services page), `.split`
  (photo + text), `.card`, `.service-layout` (content + side panel),
  `.menu-list` (price list with dotted lines), `.notice-soon`,
  `.request-form`, `.policy-card`, `.ph-photo`.

A price list item:

```html
<li class="menu-item">
  <div class="menu-line"><h3>Hot Stone Massage</h3><span class="menu-dots" aria-hidden="true"></span><span class="menu-price">$145</span></div>
  <p>Short description.</p>
  <p><span class="dur">75 min</span></p>
</li>
```

---

## 7. Hero video

- `assets/video/hero-loop.mp4` uses `copy_5EFAB52A-6007-4691-9FED-C6D3C50555D6.MOV`,
  the latest clip supplied for review on 2026-12-07. The silent 15.3-second
  loop is 1920×1080 H.264 with fast start. The dev requested a higher-quality
  encode around 5 MB. A two-pass encode at 2,600 kbps weighs 5.00 MB and
  applies modest contrast, saturation and sharpening to the source.
  Confirm launch approval and usage rights before removing the placeholder marker.
- `assets/img/hero-poster.jpg`: a still from the supplied clip with matching
  color and sharpening, shown before the video loads and on phones.
- The hero uses neutral black gradients behind the text and navigation.
  `.hero-bg` fills the viewport with `object-fit: cover`, which crops
  edges when the screen proportions differ from the footage.
- Rules (`js/main.js`, from Elite): the `<video>` has `data-src`, not
  `src`. The source is attached only on screens wider than 760 px, and only
  if the visitor has not asked to save data or reduce motion. At 760 px or narrower,
  the page keeps the poster instead of loading video.

---

## 8. Security and search engines

- Each page has a Content-Security-Policy `<meta>`. It allows local scripts,
  Cloudflare Insights, Google Fonts, map frames and the salon's specific
  Supabase origin in `connect-src` and `img-src`. Login also uses `blob:`
  for local image previews. Keep origins specific on every page.
  **Avoid inline scripts and style attributes.** The static audit rejects both.
- The repository and browser assets are public. Keep passwords, staff
  account details, privileged keys and session tokens out of them.
- Every page has `<meta name="robots" content="noindex, nofollow">` while
  the site is a prototype. **Remove it at launch.**

---

## 9. Placeholders

- Anything unconfirmed carries `data-placeholder="…"`. Add `?review` to a
  page address (e.g. `index.html?review`) to outline them in orange.
- Photo placeholders are `.ph-photo` tiles (a green gradient with a label).
- `// TODO` comments in `js/config.js` mark settings still to confirm.
- The list of what is still needed is in
  [PROJECT_BRIEF.md §7](PROJECT_BRIEF.md#7-open-items).

---

## 10. Hosting

**GitHub Pages (live):** Settings → Pages → "Deploy from a branch" →
`main`, `/ (root)`. Every push to `main` republishes
<https://pasha0808.github.io/Spa_Salon_N/> within a minute or two. All links
are relative, so the site works under that sub-path.

**Cloudflare Workers (optional, untested):** `wrangler.jsonc` publishes the
repository root as static assets, without the files in `.assetsignore`.
This is a hosting option. The current configuration serves static files only.

**Before switching the domain**, verify the destination in `giftCardUrl`.
The shop at `https://www.nehathreading.com/gift-cards` depends on the old
site. The new frontend does not process payments, issue codes or email
certificates. Confirm the replacement or continued hosting of checkout,
then test all gift links. Confirm form delivery separately.

At launch: remove `noindex`, add canonical addresses, a sitemap and
LocalBusiness data (as Elite has), and redirect the old site's addresses
(`/massages`, `/facials`, `/pikesville-services` → `threading.html`,
`/microblading-pikes` → `microblading.html`, `/the-spa` → `about.html`,
`/contact` → `contact.html`).

---

## 11. How-to recipes

### Staff specials editor

**Already configured.** The review site uses the Neha Salon & Spa
Supabase project in Northern Virginia. One designated editor was enabled on
December 17. Each special has its own image and text in two columns.
The desktop image panel is about 20% larger than the original and takes
up to 55% of the page width. At 850 px and below each image comes first,
followed by its copy. A gap separates consecutive specials.
The announcement, first-visit offer and Contact us link stay in the site
files. Publishing an offer needs no Git push.

#### Editing one or more specials

- **Show** and **Hide** reveal or mask the password. On supported browsers,
  **Save password in this browser** asks the browser’s password manager
  to save it after a successful editor login. Other browsers may offer
  to save it automatically. Only save passwords on private devices.
  Signing out leaves any saved browser passwords in place.
- **Show tips** starts on. Hover over a control or use Tab to see help.
  Press Escape to dismiss a tip. Uncheck **Show tips** to turn off the bubbles.
- **Add another special** above **Preview page** adds an empty section at
  the bottom. Each needs its own image, description, heading and message.
  **Remove special** asks for confirmation and affects only the draft until
  publication. At least one special stays on the page. To replace the last
  offer, edit it directly or add its replacement before removing it.
- Follow the [staff instructions](#for-salon-staff). Choose a JPG, PNG or
  WebP up to 6 MB. Rotate left or right in 90° steps. **Fit whole image**
  preserves every edge of a flyer. **Fill and crop** suits photos without
  text at the edges. Visitors can open the full image in either mode.
- A new image resets rotation and fit and clears the description. Describe
  the image for screen readers, including details missing from the message.
  Visitors won’t see the description as a caption. Limits are 120 characters
  for the heading, 1,500 for the description and 500 for the message.
- Type the message yourself. Changing the artwork does not extract its text.
  Set color, size, font, alignment, bold, italic and underline separately
  for the heading and the whole message. Line breaks separate offers.
  For automatic columns, end a line with a duration and price such as
  `60 MIN $99` or `75MIN $149`. Each row aligns the service, time and price.
  The original holiday booking, numeric phone and website lines link to the
  booking page, salon phone and homepage. Other copy stays plain text.
- **Expiration date** is the last day on which the special appears, through
  the end of that day in Pikesville (Eastern time). A blank date leaves it
  running. Expired specials stay in the editor and count toward the five
  slots. Remove them to free space, or change the date to reuse an offer.
  If all dates pass, visitors see **No current specials** and a contact link.
- **Order of specials** appears above the editor when there are two or more.
  Drag the dotted handles or use the up and down arrows. Select a title to
  jump to its editor. **Reorder specials** at the bottom takes you back.
- **Save draft** stores one private working copy per staff login, including
  unfinished sections and photos. Wait for confirmation before leaving.
  Sign in on any device with the same account and select **Resume draft**.
  Check for newer live changes before publishing an older draft. **Discard
  draft** asks first and leaves the live page alone. Publishing a working
  draft clears its saved copy. Publishing without resuming leaves it intact.
- **Preview page** shows active specials in order at your screen width. Return with
  **Back to editing** or Escape. Review the image, spelling, dates and prices.
- For a text change, leave the file field alone. The preview stays in the
  browser until **Publish changes**. Wait for confirmation and reload the
  public page. Draft saving is manual. There is no version history.
- If another editor published first, save a draft,
  reload, sign in again and check the current offer before reapplying it.

#### Access and configuration

- Use a website staff account. Staff do not need Supabase dashboard access
  or the database password. Keep public signup disabled in Authentication →
  Sign In / Providers. To add an approved editor, create a confirmed user
  in Authentication → Users and insert that user’s UUID into
  `public.specials_editors.user_id` in Table Editor. Removing that row
  revokes the ability to publish. The user may still have a login.
- `js/specials.js` makes REST requests using `specialsUrl` in
  `js/config.js`. It reads the public browser key from the `site-config`
  Storage bucket at `publishable.txt`. Only a publishable key belongs in
  that file. Only the project owner should maintain it. Keep keys out of Git.
- The staff form uses Supabase email/password authentication. The access
  token stays in page memory. Refreshing requires a fresh login. Row-level
  security lets each signed-in user see only their own editor membership.
  Visitors may read the offer. Only editors can update it or add flyers.
- [supabase/specials.sql](supabase/specials.sql) is the initial schema for a
  **new, empty project only**. It has already run on the salon project.
  For a new environment, run it once, then apply
  [specials-presentation.sql](supabase/specials-presentation.sql),
  [specials-multiple.sql](supabase/specials-multiple.sql) and
  [specials-drafts.sql](supabase/specials-drafts.sql) in order. All four scripts
  are already applied to Neha. Configure the public key file and
  staff access as above, then set the HTTPS origin without a trailing slash.
  Match the origin in every page's image and connection policies and
  bump the config version. Use a separate migration for later schema changes.

#### Private draft storage

`login.html` loads `js/specials-editor.js` before `js/specials.js`. The
`specials_drafts` table stores one ordered list per editor and the public
revision it started from. Row-level security checks membership and the
signed-in user ID. Saves and deletes check the draft version so an older tab
cannot silently overwrite another save. Only the logged-in editor can read
their new images from the private `specials-drafts` bucket. Previously
published images keep their public paths. Reopening a draft downloads
private photos with the staff session. Only publishing uploads those photos
to the public bucket. Cleanup runs after a confirmed save or deletion.
Interrupted uploads or cleanup can leave unused private files. Check the
draft references before manual cleanup. Never put private drafts in the
public row or homepage cache.

#### How publishing works

1. Both pages load the single row `public.salon_special` with `id = 1`.
   Revision zero uses `initialSpecial` from `js/config.js` and the supplied
   `assets/img/holiday-specials.webp`. Once published, the database row
   controls the text. A null image path keeps the initial flyer.
   The presentation migration updated only the unchanged holiday starter
   at revision 5 to revision 6. Do not reseed a published offer.
   The `presentation` JSON object stores `turn`, `fit` and the `heading`
   and `message` formatting choices. An empty object uses the defaults
   in `js/specials.js`. Only known choices map to CSS. Staff text is rendered
   with textContent and never interpreted as markup.
   The first special uses the original columns. The ordered JSON array
   `additional_specials` holds zero to four objects with the same heading,
   message, description, presentation and image path fields. The database
   limits this array to 64 KiB. The existing editor policy covers the new column.
2. Each new image uploads to the public `specials` bucket with a unique
   filename. Only upload images intended for visitors. After all uploads finish,
   a single update publishes the entire page if the previous revision still
   matches. Each successful publish increments it once.
3. Old and unreferenced uploads remain in Storage. Check every image path in the row,
   including additional specials, before considering cleanup. Reverting a Git commit will not restore a
   previous database revision. To restore a prior offer, republish its
   saved text and artwork through the editor.

#### Opening Specials

Each offer stores its optional ISO calendar date in `presentation.expiresOn`.
The public page and preview filter expired offers using the browser clock in
`America/New_York`. The public page also rechecks at the hour and on return
to the tab. Expiration hides the offer from the layout. It does not remove
published data or revoke a public image link.

The homepage requests the public row and first active image at low priority unless
the browser reports Save Data. Only the public row and fetch time go in
`sessionStorage`. Later images load lazily. The next Specials
visit in that tab consumes the row if it is under 60 seconds old and
checks Supabase for a new revision immediately. A staff publish clears
any pending preview in that tab. The editor always reads from Supabase.

Direct visits, expired previews and blocked storage use the live request.
If it fails without a recent preview, visitors see the contact prompt.
If only the image fails, the offer text remains available. Check both
the homepage link and a direct reload when testing. The short fade skips
visitors who prefer reduced motion.

#### Troubleshooting and testing

| Symptom | What to check |
| --- | --- |
| “Try the editor preview” appears | An empty `specialsUrl` enables local preview only. Check the loaded config version and deployment. |
| Sign-in unavailable or the public page asks visitors to contact the salon | Check the project status, CSP origin and the public configuration file. For the flyer, check the row and its image path. |
| Signed in without editing permission | Match the authenticated user ID to the editor row. A recreated account has a new UUID. |
| Publish failed or timed out | Check the public page before retrying. If the session expired, sign in again. Check the image type, size, description and Storage policy. |

For a safe browser check, verify the footer link, enabled sign-in form,
public flyer, enlarged view and Contact us link. Use an isolated project
for test publications. The December 17 database check exercised editor and
non-editor roles in a rolled-back transaction, including the Storage upload
permission check. A second rolled-back check confirmed the new formatting column allows updates by the designated editor only. A complete staff sign-in and publish with the real
password remains a separate check. On December 30 a rolled-back test
verified editor draft creation, updates and isolation. Anonymous REST reads
of the draft table were denied. Browser tests used simulated writes.

### Site content and assets

**Add a specialist** by following Alinah’s entry in `REAL_SPECIALISTS`
in `js/specialists.js`. Supply a unique `slug`,
`name`, `title`, `bio`, `photo` (about 800 × 1000 px, in `assets/img/team/`),
their `services` with their own `items` (name, price, time, note) and their
`work` photos (4:5 thumbnails with full-size links, in `assets/img/team/work/`). No new page is needed.
Then raise `specialists.js?v=` in every page.

**Update prices** in the appropriate `group` and `item` entries. Check who
shares the list before changing a shared price. To remove a specialist,
remove their roster entry and check any direct links to that profile.

**Update a service page** (e.g. `facials.html`) by editing its description
and retaining `data-service-pros="<slug>"`. Regular prices belong on profiles.
For cancellation changes, edit `cancellationPolicy` once and verify both
Services and Booking. The current policy uses calendar days, with the
scheduled service price as the fee basis.

**Add a service** by adding `{ slug, name, tag, blurb }` to `services` in
`js/config.js`, copy an existing service page to `<slug>.html` and edit its
title, description, heading, `data-service-pros` value and any booking links.
Optionally draw an icon for it in `ICONS` in `js/site.js`. Menus, icons,
footer and booking form update on their own.

**When changing a service slug**, update its entry in `services` and
rename its page. For removal, remove both the entry and page. Update matching specialist groups, highlights,
icons, page links and booking parameters. Check incoming links before changing a slug.

**Add a product picture** by saving a square image (about 600 × 600 px) in
`assets/img/products/` and setting `img: "assets/img/products/davines.jpg"` on
that product in `js/config.js`.

**Replace a photo placeholder** by swapping
`<div class="ph-photo …" data-label="…">` for
`<img class="…" src="assets/img/….jpg" alt="…" loading="lazy">`, keeping
the sizing class (`split-photo`, or a gallery class). Add
`object-fit: cover` for that class if needed. Keep photos around 200 KB.

**Change the menu or footer** by editing `headerHTML` / `footerHTML` in `js/site.js`.

**Replace the hero video** using the original supplied source, with the
[review encoding target](#7-hero-video) of about 5 MB. Match the still
to the video grade. Update `assets/video/hero-loop.mp4` and
`assets/img/hero-poster.jpg` together. Bump both versions in `index.html`,
the poster version in `css/styles.css` and the stylesheet version on every
page. Check contrast, crop, pause and poster-only behaviour.

**Mark new unconfirmed content** with `data-placeholder="What it is"`.

---

## 12. What came from Elite Dental Lab

| Reused (adapted) | Elite source |
| --- | --- |
| Header/footer injected by one script | `js/site.js` |
| Mobile menu and dropdown handling | `js/site.js` |
| Hero video rules and pause button | `js/main.js` |
| Form name/email validation | `js/main.js` |
| Security policy approach, no inline scripts | every page |
| Static audit and CI workflow | `tests/static-audit.mjs`, `.github/workflows/quality.yml` |

Not carried over (available to port): the contact-form Cloudflare Worker
(`src/worker.js`), the EN/ES/DE translation system (`js/i18n.js`), the
Desktop/Mobile view toggle, and the dental portal.

---

## 13. History

Earlier entries describe the site at the time. See the [current decisions](PROJECT_BRIEF.md#1-current-decisions-at-a-glance) before restoring an old feature.

| Date | Change |
| --- | --- |
| 2026-12-31 | Prepared optional staff-first customer receipts and an 80-email UTC daily website budget. Tested locally. Activation and SQL deployment await DNS access. |
| 2026-12-31 | Connected Booking, Contact Us and Careers to the review inbox with on-page confirmation, retained input on failures and server-side submission limits. Customer email awaits domain verification. |
| 2026-12-31 | Extended the private test to Booking, Contact Us and Careers. Each produces a branded staff notification with Reply-To and a separate acknowledgment sent to the test inbox. |
| 2026-12-31 | Verified a private dashboard booking test through Supabase and Resend. Public form delivery remains unchanged. See §5. |
| 2026-12-30 | Added per-offer Eastern expiration dates, drag handles and arrow controls, private draft saving and recovery across devices. Applied the draft table and private Storage policies. |
| 2026-12-30 | Enlarged Specials images and added up to five independently formatted offers, one shared preview and publication, optional editor tips, password visibility and browser password saving. Applied the additive Supabase migration. |
| 2026-12-21 | **Product carousel control.** Aligned the play/pause button to the right, 28 px from the edge like the hero video control. |
| 2026-12-21 | **Shorter gift section.** About 30% less tall at every width (1440 px: 516 → 353; 1024: 477 → 321; 768: 530 → 361; 390: 732 → 529): less padding, the heading on one line from 641 px up, a wider text column and smaller gift cards. |
| 2026-12-21 | **Light gift section above the footer.** "Give the Gift of Self Care" is now one light, edge-to-edge section (no khaki box inside a cream band) with two cream and olive gift certificates, an occasions line and a "Last-minute? Send it by email" link. The Gift Certificates page banner is unchanged. |
| 2026-12-20 | **Less space above products.** Halved the gap from the last gallery row to “Take the glow home,” from 140 to 70 px on desktop and from 112 to 56 px on smaller screens. |
| 2026-12-20 | **Shorter services section.** Removed the “Our services” label, reduced top padding above the headline and removed the arrow from View All Services. |
| 2026-12-20 | **Diagonal service strip.** Five linked photos with diagonal joins sit below the centered homepage services headline. Phones and small tablets stack the panels, with View All Services below. |
| 2026-12-20 | **Wider service arches.** On screens wider than 860 px the row fills the screen with thin margins (12–20 px) up to 1700 px and the gaps are a little tighter: arches are about 6–7% wider at 1024–1440 px (the row already nearly filled those screens) and about 20% wider from 1680 px up. |
| 2026-12-20 | **Doorway arches for the service photos.** Round arches with a thin olive frame offset up and to the right (B3) replace the pointed Mughal arches; the mask file was removed. |
| 2026-12-19 | **Pointed Mughal arches for the service photos.** After five more shape mockups, the dev chose pointed arches. The shape is an SVG mask on the photo layer only, so the link's focus ring stays visible. |
| 2026-12-19 | **Arched service photos; reviews above the gallery.** Home "Our services" now shows five arch-topped portrait photos (750 × 1050, re-cropped from the supplied originals) with the name, short line and underlined "Learn more" inside each photo; a swipeable row at 860 px and below. The reviews row moved between Our services and the gallery. The arches are the one exception to square corners (AGENTS.md). |
| 2026-12-19 | Prefetch Specials on the homepage, recheck the live offer on open and replace the loading message with a short fade. |
| 2026-12-19 | Enlarged portraits on Our Specialists, individual profiles and service pages. |
| 2026-12-19 | Reduced the gap between homepage product images by 80% at desktop and phone widths. |
| 2026-12-19 | Widened the work galleries with five or more photos and made corners square across the site. |
| 2026-12-19 | Added four supplied photos each to the work galleries for Pinal, Sandy, Sara and Sushma and gave them a larger 2×2 layout. |
| 2026-12-18 | Updated Neha Gupta’s founder bio on About Us from the supplied profile and enlarged the portrait by up to 50% in width. |
| 2026-12-17 | **Split Specials layout and staff editor.** Reproduced the supplied holiday flyer as selectable text alongside the full image. Added image rotation, fit or crop, heading and message formatting, and a full-page draft preview. Applied the guarded presentation migration and verified editor permissions. Preserved the recent homepage and portfolio decisions. |
| 2026-12-17 | **No repeated photos between the service cards and the gallery.** Nail Care now shows Destiny's lilac and pink set (the pink almond set stays in the gallery), and the gallery's massage is Olga's head and neck cradle (the knuckle massage stays on the Massage card). |
| 2026-12-17 | **Less space between Our services and the gallery.** The gap from the service cards to "@nehathreading" is halved (130 → 65 px desktop, 102 → 51 px phones): `.services-showcase` bottom padding 30 → 15 px and `#gallery` top padding 100 → 50 px (76 → 38 px at 860 px and below). |
| 2026-12-17 | **Fresh from the chair: square corners, half the gap.** Gallery photos lost their rounded corners; gaps went from 10 to 5 px (8 to 4 px on phones) and the photos grew to fill the space, keeping the section's height. |
| 2026-12-17 | **Salon photos on the Skin Care and Massage cards too.** An ultrasonic facial and a neck and shoulder massage replace the last two generated images, cropped to 900 × 780 under new file names. |
| 2026-12-17 | **About: "Our story" aligned under the founder.** It moved from the centred narrow container to the full container, so on desktop its left edge matches the founder text and the cards below; line length is unchanged. |
| 2026-12-17 | **Salon photos on three home service cards.** Hair Services (Alinah's layered auburn hair), Nail Care (Mariquita's pink almond set) and Brows & Lashes (the "after" half of a supplied brow before-and-after) replace the generated images, cropped to 900 × 780 under new file names. |
| 2026-12-17 | **Destiny, Mariquita and Charles portfolios.** Six photos each from the dev, labelled by specialist. Work sections now also show for specialists without services (Destiny), with "Contact Us" instead of "Book with". |
| 2026-12-17 | **Fewer Instagram buttons.** Removed from the Our Specialists card and from above the work photos; kept in the profile card and between the work and "Book with". |
| 2026-12-17 | **Olga's portfolio.** Six supplied massage photos added to her profile (`assets/img/team/work/olga-1…6.webp`). |
| 2026-12-17 | **"See the offers" without the arrow.** The arrow is gone on every screen; phones now show the words "See the offers" instead of an arrow. |
| 2026-12-17 | **"See the offers" without the pill.** Bold white capitals (Jost 700, now loaded on every page) with a thin khaki underline; khaki on hover. Phones show a bold arrow. |
| 2026-12-17 | **Bigger specials bar, salon gallery, Instagram buttons.** Specials bar about 25% larger and wider; "Limited time" tag removed; "See the offers" is khaki and turns white on hover. Fresh from the chair now uses the salon's eight supplied photos (old stock images deleted). Specialists with `instagram` get a pill button with the Instagram-coloured glyph and their handle: on their card, in their profile card, above their work and between the work and the booking button. |
| 2026-12-17 | **Redesigned the specials bar.** The plain "Check out our current specials →" line became a larger, single-link bar: a "Limited time" tag with a gleam, "This season’s spa specials are here" in the italic serif and a white "See the offers" pill. Shorter wording on phones; fits on one line down to 320 px. |
| 2026-12-17 | Updated the Claude handoff, staff login directions, publishing and access guide, current decisions and team asset notes. |
| 2026-12-17 | Enabled the first specials editor. Verified edit and upload permissions for editor and non-editor roles in a rolled-back transaction. |
| 2026-12-17 | Connected the review site to the salon's Supabase project, limited the Content Security Policy to that project and disabled public signup. |
| 2026-12-17 | Added the specials page, holiday flyer and Supabase staff editor with preview. Moved the 15% offer under the hero buttons, linked the shop from navigation, updated the cancellation policy, added Alinah’s portfolio and Instagram, and moved the founder above the text-only story. |
| 2026-12-08 | **Tightened the homepage services section.** Aligned the single-line heading with "View All Services" on wider screens and shortened the section by about 20% with tighter spacing and shallower card photos. |
| 2026-12-08 | **Simplified the homepage hero and navigation.** Removed the three callouts under the hero buttons and the persistent Home underline. Desktop homepage navigation underlines draw from left to right on hover and keyboard focus. |
| 2026-12-07 | **Restored contrast and detail to the hero.** Applied a light color and sharpening pass to the video and poster. Replaced the olive overlay with neutral gradients behind the text. The loop weighs 5.00 MB. |
| 2026-12-07 | **Increased hero video quality.** Re-encoded the original clip at a higher bitrate to reach 4.98 MB and regenerated the poster directly from the source. |
| 2026-12-07 | **Updated the hero clip for review.** Replaced the loop and phone poster with the latest supplied cut. |
| 2026-12-07 | **Tried the next hero clip.** Used the new 15.3-second clip with a facial mask application as the opening and poster. |
| 2026-12-07 | **New hero video for review.** Replaced the previous clip with `IMG_7287.MOV`, encoded as a silent 14.8-second 1080p loop with a matching facial-treatment poster. |
| 2026-12-02 | **Updated specialist details and hero media.** Identified Destiny as a Nail Technician and Rosemary as a Hair Stylist while leaving both unbookable with “Services and prices to follow.” Applied the shared `Services.docx` threading and waxing menu to Pinal, Sandy, Sara and Sushma. Confirmed Neha has no bookable services for now. Replaced Destiny’s portrait, added Kyra’s portrait, and replaced the borrowed hero clip with the supplied 17.5-second review video and matching poster. |
| 2026-11-11 | **Completed Sushma’s waxing menu.** Rechecked the individual staff documents, imported Sushma’s full waxing price list, and narrowed the unresolved specialist-price list to Pinal, Sandy and Sara. Salon-wide prices remain unassigned where no document ties them to an individual specialist. |
| 2026-11-07 | First prototype: home page, tabbed menu page, vector logo mark, green palette, static audit, CI. |
| 2026-11-07 | Placeholder hero video from the supplied Sharq spa clip. GitHub Pages set up. |
| 2026-11-07 | Two-location support and social links from `js/config.js`. |
| 2026-11-08 | Real facts from nehathreading.com: addresses, phones, hours, maps, socials, story, reviews, massage prices. 15% offer confirmed. |
| 2026-11-10 | **Owner feedback round 2.** Sharper Craft-style redesign (Bodoni Moda capitals, black-green and white, leaf background, square edges, 1080p video). Home page cut to about half its length. One location (Canton closed). New menu: Services ▾, About Us ▾ (The Founder, Our Team, Careers), Gallery, Gift Certificates, Contact Us, Book Now. New pages: 12 service pages, About, Team, Careers, Gift Certificates, Contact, Booking. Booking is an email request form with a link under each service. Product strip with the salon's four brands. Requests and decisions moved to `PROJECT_BRIEF.md`. |
| 2026-11-10 | **Back to the soft style, keeping the sharpness.** The Craft-style look was rejected: Cormorant Garamond headings, cream and sage, rounded corners and soft shadows are restored. "What brings you in today?" is an icon row again, now for all 12 services; the Services page uses matching icon cards. Kept: 1080p video, lighter hero overlay, darker text. Phone number removed from the header. |
| 2026-11-10 | **Compact home-page sections.** The 12 service icons use one wide desktop row with tighter spacing, making “What brings you in today?” about half as tall. The products intro is a compact two-column heading/description on desktop; brand tile sizes are unchanged. |
| 2026-11-10 | **Homepage reorder and full-site audit.** Gallery moved above reviews; products moved below reviews. Removed the product description and gallery Instagram CTA, and tightened product-section spacing without changing tile sizes. Audited all 20 pages at desktop, 390 px and 320 px; fixed narrow-phone overflow, duplicate carousel announcements for screen readers and a hard-coded FAQ phone number. Remaining recommendations are in `PROJECT_BRIEF.md` §7. |
| 2026-11-10 | **Specialists with their own prices.** New `js/specialists.js`, an Our Specialists page and one template page for every specialist (prices on top, work photos below). Service pages list the specialists who offer the service. The booking form has a specialist dropdown, preselected from "Book with …" links. Menu: Our Specialists added after Services; Our Team and Gift Certificates removed. "What brings you in today?" is a slim one-row band. Product strip uses the four supplied brand pictures. |
| 2026-11-10 | **Renamed to "Our Specialists".** The team page, each person's page and the data file are now `specialists.html`, `specialist.html` and `js/specialists.js`; all visible wording says "specialist". CSS classes and `data-` hooks keep their short `pro-` prefix. |
| 2026-11-11 | **No prices on service pages; five specialists per service; Gallery out of the menu.** "from $…" removed from the "Choose your specialist" rows. The sample team is now 24 generated placeholders, with a `REAL_SPECIALISTS` list ready for real people. Our Specialists shows four cards per row. |
| 2026-11-10 | **Larger service choices, bilingual site and photography.** Home service icons and labels are 50% larger, with a stronger heading and responsive columns. Added persistent EN/ES switching and Spanish copy across navigation, pages, forms and specialist menus. Added six supplied WebP gallery images and 24 distinct fictional AI sample portraits. Verified desktop and exact 390 px layouts in both languages; `npm test` passes all 21 pages. |
| 2026-11-10 | **Full-width home grids and clearer specialist spacing.** Added two supplied treatment-room photos as WebP, rebuilt Fresh from the chair as a hole-free eight-cell grid that uses the viewport width, and changed the service choices to one 12-item desktop row with fluid icon sizing. Increased the vertical separation between specialist cards and service-page specialist rows. |
| 2026-11-10 | **Quieter language switch.** Replaced the two-option `EN / ES` control with one compact translucent pill that shows the active code, previews the alternate language on hover/focus and toggles on click or tap. |
| 2026-11-10 | **Explicit language dropdown.** Replaced the hover-swap interaction with a translucent circular control and an `EN` / `ES` dropdown. Both language URLs are now explicit, fixing the return from Spanish to English. |
| 2026-11-11 | **Owner's layout example applied.** Home tab added first; menu and logo 25% larger (menu collapses below 1340 px). Hero: three selling points replace the bullet points, "Pikesville" added to the text. New facts strip under the video. "What brings you in today?" replaced by "Our services" photo cards (old section kept in `backups/`). Reviews reduced to one slim row. The band above the footer is now "Give the Gift of Self Care", linking to the gift certificates page. Language switch removed; English only, Spanish kept dormant. |
| 2026-11-11 | **Renamed to "Neha Salon & Spa".** Titles, descriptions, body text, footer and the logo wordmark (NEHA / SALON & SPA). The web address, email and social handles are unchanged. |
| 2026-11-11 | **Real team, menus and warm khaki refresh.** Replaced 24 fictional samples with 11 owner-supplied specialists and their available menus, clearly marking incomplete roles and price groups. Added spa hours, real founder/team portraits, substantive service-page copy, and updated service category names. Limited the team grid to three cards per desktop row. Restyled the site in warm khaki/olive, generated five original home-service photographs, rebuilt that section as a wider and slimmer showcase, and replaced the gift area with an original “Give the Gift of Self Care” banner. |
| 2026-11-11 | **Slower handpicked-products strip.** Increased its CSS animation cycle from 45 to 67.5 seconds while preserving hover pause, the pause button and reduced-motion behaviour. Updated the audit to accept price groups explicitly marked pending while still rejecting accidental empty menus. |
| 2026-11-11 | **Published cancellation policy.** Reconciled the source document’s 24/48-hour contradiction into one 24-hour cancellation cutoff, clarified deposit timing and late arrivals, placed the shared policy on Services and Booking, and added a footer link from the bottom of the home page. |
| 2026-11-11 | **Reviews without boxes; one background for three sections.** Home reviews are set in the italic serif with thin dividers instead of white cards. The reviews section now uses the same mist background as the gallery and the product strip. |
| 2026-11-11 | **Reviews fill the screen width.** The home reviews row is no longer limited to the content width; text size scales up a little on wide screens. |
