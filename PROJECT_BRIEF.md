# Project brief: Neha Salon & Spa website

**Read this first.** It records what the client and the developer asked
for, what was decided, the facts about the business, and what is still
open. How the code works is in [README.md](README.md). Rules for AI coding
agents are in [AGENTS.md](AGENTS.md).

- **Client:** Neha Salon & Spa, Pikesville, Maryland (called "Neha Threading Salon & Spa" until 2026-11-11)
- **Developer / repo owner:** Pasha0808
- **Review link:** <https://pasha0808.github.io/Spa_Salon_N/>
- **Status:** prototype under client review with a live specials editor.
  See [Staff login](https://pasha0808.github.io/Spa_Salon_N/login.html),
  [public specials](https://pasha0808.github.io/Spa_Salon_N/specials.html)
  and [staff instructions](README.md#for-salon-staff).
- **For future changes**, start with §1 and §7. The request log preserves
  earlier decisions, including ones that were later replaced.
  [CLAUDE.md](CLAUDE.md) maps common requests to the relevant files.

## Contents

1. [Current decisions at a glance](#1-current-decisions-at-a-glance)
2. [Request log](#2-request-log)
3. [Site map](#3-site-map)
4. [Design direction](#4-design-direction)
5. [Reference websites](#5-reference-websites)
6. [Business facts](#6-business-facts)
7. [Open items](#7-open-items)
8. [Ideas not yet requested](#8-ideas-not-yet-requested)

---

## 1. Current decisions at a glance

| Topic | Decision |
| --- | --- |
| Name | **Neha Salon & Spa**. The logo reads NEHA / SALON & SPA. Web address, email and social accounts keep "nehathreading" |
| Look | **Square corners throughout** with the warm palette, soft shadows and existing type (§4). |
| Colour | **Warm khaki and olive green** inspired by the owner's 2026-11-11 reference image, with cream backgrounds and tiny orange accents |
| Hero | Full-screen HD background video using the latest 2026-12-07 review clip. Launch approval and usage rights are pending |
| Home page | Video hero → thin facts strip → **five service photos in a diagonal strip** with the name and an underlined "Learn more" inside (stacked on phones and small tablets) → one slim row of reviews in italic serif, no boxes → gallery of **eight salon photos** ("Fresh from the chair", square corners, 5 px gaps) → product strip (reviews, gallery and products share one background) → **light “Give the Gift of Self Care” section** (edge to edge, no inner box, two gift certificates) |
| Header | **No phone number in the menu bar.** Phone is in the footer and on the Contact and Booking pages |
| Languages | **English only.** The EN / ES switch was removed on 2026-11-11. The Spanish text is kept in the code, switched off (`languageSwitch` in `js/config.js`) |
| Locations | **One: Pikesville.** Canton is closed. No "two locations" wording anywhere |
| Menu | **Home** · Services ▾ · **Our Specialists** · About Us ▾ (The Founder, Careers) · Contact Us · Buy Gift Card · **Book Now**. The gift link opens the existing shop. |
| Services | 12 services, each with **its own page**. A service page describes the service and lists **the specialists who offer it** |
| Prices | Regular menus appear on specialist profiles only, above the work gallery. Service pages show no prices. Specials may show promotional prices on the flyer and in the adjacent text. |
| Team | 11 real profiles. Destiny and Rosemary have no bookable menus yet. **Six work photos each** for Alinah, Charles, Destiny, Mariquita and Olga, plus four each for Pinal, Sandy, Sara and Sushma in larger 2×2 grids. Destiny's show with "Contact Us" instead of "Book with". An Instagram button (only Alinah has an address) sits in the profile card and between the work photos and "Book with", not on Our Specialists. Neha appears first on About as founder, followed by Our story (aligned with her text) without a photo. |
| Booking | **Email request form** on its own page, with service tick boxes and a **specialist dropdown**. The salon does not want an integrated booking service |
| Cancellation policy | Free two or more calendar days before, 50% the previous calendar day, 100% same day or no-show. See Services and Booking. |
| Old website | nehathreading.com is for **facts and prices only. No design inspiration**: the owner dislikes it |
| New-client offer | The 15% first-visit offer and Book today appear below the home hero buttons. The specials bar at the top of every page opens Specials. |
| Specials | The top specials bar ("This season’s spa specials are here" and a bold white, khaki-underlined "See the offers") links here on every page. Its wording stays evergreen. Staff login is beside Cancellation Policy in the bottom footer on every page. One to five specials appear in order with space between them. Each has a larger image panel on the left and its heading and offer text on the right. Phones stack the image above the text. The designated editor can change the image, rotation, fit, description, copy and text formatting, then preview and publish all specials together. Show tips starts on. Staff can reorder offers, set optional inclusive Eastern expiration dates and save one private draft per login across devices. Expired offers stay editable. If none are active, show a contact link. Contact us links to Contact. |
| Gift cards | The navigation and gift band open the old checkout. The facts strip and footer open Gift Certificates. The launch checkout destination remains open. |
| Tech | GitHub Pages with Supabase for specials and Resend form delivery. All three forms send one staff email to the review inbox and confirm on the page. Customer emails await domain verification. |

---

## 2. Request log

Newest first. Several rounds on one day are numbered "update 1, 2, …" in
the order they happened.

“Dev” means the developer and “owner” means the salon owner.

### 2026-12-31 — Prepare automatic replies for later (update 4)

- The dev reports about 15–20 emails per day. The number originating
  from website forms is unknown. DNS access is pending. Prepare automatic
  receipts for all three forms and keep them off on the review site.
- Send staff notifications first. Stop customer receipts at 80 counted
  website emails per UTC day, leaving headroom for staff. Separate spam
  limits still apply. See README §5 for activation and quota accounting.

### 2026-12-31 — Submit directly from the site (update 3)

- The dev asked to stop opening a mail app and approved the same salon
  test inbox for Booking, Contact Us and Careers during review, plus one
  fictional live check per form. Show confirmation on the page. Leave
  automatic customer emails off pending Resend domain verification.
- Keep the dashboard test private. Public submissions use a separate
  rate-limited function. No changes to booking policy or staff permissions.

### 2026-12-31 — Staff emails and customer confirmations (update 2)

- The dev approved one staff inbox, distinct subjects, direct replies to
  submitters, the salon logo and green branding, and separate confirmations
  for Booking, Contact Us and Careers. A booking request never reserves a time.
- Test six fictional emails in the existing test inbox first. The private
  function keeps its original name, `booking-test`. Public delivery remains
  pending. See README §5 for test instructions.

### 2026-12-31 — Booking email test

- The dev confirmed GitHub Pages hosting and requested one test email.
  A local booking form submission with fictional data was replayed through
  the private Supabase `booking-test` function. Resend reported delivery.
  See README §5. No Cloudflare deployment or public form changes.

### 2026-12-30 — Expiration, ordering and private drafts

- The dev approved automatic expiration dates, drag-and-drop ordering and
  saving work for later. Staff choose the last visible day in Eastern time
  or leave it blank. The preview and public page omit expired offers.
- The order list supports dragging, touch and keyboard-accessible arrows.
  The order becomes public only when staff publish.
- Save draft keeps unfinished text, photos, formatting, dates and order
  private to the staff account. Staff can resume on another device or
  discard the draft. Newer draft saves and publications have separate
  conflict checks. See [the staff instructions](README.md#staff-specials-editor).

### 2026-12-30 — Multiple specials and staff login help

- The owner runs simultaneous offers. Staff can add and remove numbered
  image and text pairs, up to five, before previewing and publishing the page.
  Each has its own rotation, fit and formatting. Existing artwork and copy
  remain in place. The additional offers share the same Supabase revision.
- Increased the desktop image panel by about 20%, with a width cap to keep
  the text readable. Phones keep the full-width stack and a taller photo crop.
- Staff can toggle help bubbles beside Edit specials, show or hide a password,
  and use their browser’s password manager on private devices. The site
  does not store passwords or persist the login session.

### 2026-12-21: Right-aligned product carousel control

- Moved the play/pause button below the product carousel to the right,
  using the hero video control’s 28 px right inset.

### 2026-12-21: Light gift section above the footer

- The dev asked for ideas to make "A thoughtful way to care · Give the
  Gift of Self Care" more interesting. Claude mocked up four (photo + gift
  card, dark olive with a card stack, gift ideas by occasion, wrapped
  present). The dev liked the dark card stack (G2) but noted the footer
  uses the same dark colour, so Claude showed G2 in khaki and light; the
  dev chose **light**.
- "I don't want a box within a box … I want all G2 light." Done: the
  whole band is the design, edge to edge (warm cream glow, thin top
  line), with the heading, the existing copy, an italic occasions line
  (Birthdays · Holidays · Thank-yous · Bridal parties), "Buy Gift Card",
  "Last-minute? Send it by email" and two overlapping gift certificates
  (cream with the colour logo and To/From lines, and olive behind). Both
  links open the existing gift shop. It shows on every page that had the
  band; the Gift Certificates page keeps its own banner.
- Then: "make background same as Everything you need, all in one place."
  Done: plain cream (`--cream`) instead of the cream glow.
- Then: "shrink that section 30% vertically." Done: about 30% shorter at
  every width (1440 px: 516 → 353 px; phones: 732 → 529 px) with less
  padding, the heading on one line from 641 px up, a wider text column
  and smaller gift cards. Text and links are unchanged.

### 2026-12-20: Less space above the product heading

- Halved the gap between the last gallery row and “Take the glow home,”
  from 140 to 70 px on desktop and from 112 to 56 px at 860 px and below.

### 2026-12-20: Shorter homepage services section

- Removed the small “Our services” label and tightened the space above
  “Everything you need, all in one place.” Removed the arrow from
  “View All Services.”

### 2026-12-20: Diagonal strip for Our services

- The dev chose the Diagonal strip mockup. The existing five photos form
  a wide row with narrow diagonal joins. At widths up to 860 px they
  stack as wide banners. The heading is centered above the photos, and
  View All Services sits below them. The links and underlined Learn more
  cues stay in each photo.

### 2026-12-20 (later): wider service arches

- "Make them 20% wider; I want them to fill the screen horizontally. If 20%
  is too much, do less." Done: the row now fills the screen with thin
  side margins (12–20 px) and slightly tighter gaps, up to 1700 px wide.
  At 1024–1440 px the row already nearly filled the screen, so the arches
  are about 6–7% wider there; from about 1680 px up they are 20% wider
  (and stop there). Phones and tablets keep the swipeable row.

### 2026-12-20: Doorway arches (B3)

- "Let's try B3 arches." Done: the service photos are round arches again,
  each with a thin olive frame set 12 px up and to the right like a
  doorway behind the photo (a two-layer box-shadow that follows the arch,
  so the focus ring is not clipped). Words and "Learn more" stay inside
  the photo; phones keep the swipeable row. The Mughal mask file was
  removed (it is in git history, commit 17aeae1, if wanted again).

### 2026-12-19 (later): Pointed Mughal arches

- The dev liked the arches but asked for more creative shapes. Claude
  mocked up five: leaf petals, pointed Mughal arches, arches with an
  offset doorway frame, capsules in a wave and interlocking up-and-down
  arches. The dev chose **pointed Mughal arches** (a nod to Neha's roots
  and the salon's threading and henna). Done: the shape is an SVG mask
  (`assets/img/arch-mughal.svg`) on the photo layer only, so the keyboard
  focus ring on each tile is not clipped. Words and "Learn more" stay
  inside the photo; phones keep the swipeable row.

### 2026-12-19: Arched service photos; reviews between services and gallery

- The dev disliked how "Our services · Everything you need, all in one
  place" looked ("very practical, so we do need to keep it") and asked for
  layout ideas. Claude mocked up four layouts, then four variations of the
  chosen photo strip with different shapes. The dev chose **arches** and
  asked to **move the reviews row between Our services and the gallery**,
  so the two photo sections are no longer side by side. Done.
- Then: "move the words inside the pictures and have Learn more underlined
  as before, but without an arrow." Done: each arch shows the photo with
  the service name, short line and an underlined "Learn more" over a soft
  dark fade at the bottom; the whole tile is the link.
- Photos are new 750 × 1050 portrait crops from the supplied originals
  (the landscape 900 × 780 files were removed). The brow photo's original
  is small, so that arch is 429 × 601 and may look slightly soft on
  high-resolution screens; a larger brow photo would fix it.
- Five arches sit across on wide screens; at 860 px and below they become a
  swipeable row that runs to the screen edges.
- The arches are the only rounded shape on a site that otherwise uses
  square corners; AGENTS.md records the exception.

### 2026-12-19: Faster opening for Specials

- The developer noticed a delay and a loading message after clicking
  “See the offers”. The homepage now fetches the offer and flyer in the
  background. Specials uses that preview for up to one minute while it
  checks for staff edits. The content fades in unless reduced motion is on.

### 2026-12-19: Larger specialist portraits

- Enlarged specialist portraits by about 30% where space allows. The team
  grid has a wider container, individual profiles have more room for
  portraits and the service pages have larger thumbnails.

### 2026-12-19: Tighter product carousel

- Reduced the gap between product images by 80%, from 24 to 4.8 px on
  desktop and from 14 to 2.8 px on phones.

### 2026-12-19: Larger portfolios and square corners

- The developer asked to make the three-column work galleries larger and
  use as much screen width as comfortably fits. Galleries with five or
  more photos use narrow page margins, with three columns on desktop and
  two on phones. Four-photo galleries use a 2×2 grid.
- The developer requested square corners on all pictures, cards, buttons,
  menus, tabs, forms and other site elements.

### 2026-12-19: Four-photo portfolios

- Added the four supplied photos of Sandy’s eyebrow threading, lash work
  and makeup to her specialist profile. Added four supplied photos of Sara’s
  threading, brow shaping, lashes and makeup to her profile. Sushma’s
  gallery shows four brow photos, including three comparisons. Pinal’s four
  supplied brow and lash photos were also added. Four-photo galleries use
  a 2×2 layout with larger photos on desktop.

### 2026-12-18: Neha Gupta’s founder bio

- Updated The Founder on About Us with the five paragraphs supplied in
  `Neha_Profile.docx`, including Neha’s 25+ years in the Baltimore community.
  The March 2013 opening now appears in the bio. Our story focuses on the
  Pikesville spa.
- The developer asked to enlarge Neha’s portrait by about 50% where it
  fits. On wide screens the portrait reaches about 638 px, up from 425 px.
  It scales to fit on narrower screens.

### 2026-12-17 (update 14): split Specials page and staff preview

- The developer asked to fill the screen with the image on the left and
  the exact flyer text on the right. The initial heading, five offers,
  durations, prices and contact lines preserve the supplied spelling.
  Check “HOLIDAYS SPIRIT” and “DERMA PLANNING 24 CARRAT” with the salon
  before changing either the artwork or the text. The phone layout stacks.
- Staff can replace and rotate the image, fit the full flyer or crop a photo,
  type an independent message and style the heading and message separately.
  Preview page shows the visitor layout before publication. See
  [README §11](README.md#staff-specials-editor) for controls and storage.
- Reviewed the additional gallery and home card changes through `9ba9488`.
  Updates 3–13 remain in effect where later decisions have not superseded them.

### 2026-12-17 (update 13): no repeated home photos

- The gallery's pink almond nails and knuckle massage repeated the Nail
  Care and Massage cards. The dev chose a lilac and pink nail set (Destiny's)
  for the Nail Care card. Done, cropped to 900 × 780 showing the upper
  hand. As offered, the gallery's knuckle massage was swapped for Olga's
  head and neck cradle, so no photo appears twice on the home page.

### 2026-12-17 (update 12): less space above the gallery

- "Above @nehathreading and below Our services is a bit of unnecessary
  empty space; reduce it by 50%." Done: the gap from the service cards to
  "@nehathreading" is 65 px on desktop (was 130) and 51 px on phones (was
  102); both the services' bottom padding and the gallery's top padding
  were halved. The gallery's bottom padding is unchanged.

### 2026-12-17 (update 11): square gallery photos, tighter gaps

- In "@nehathreading · Fresh from the chair", no rounded corners on the
  photos, and reduce the space between them by 50% by making the photos
  larger. Done: corners are square; gaps are 5 px (was 10) and 4 px on
  phones (was 8). The photos absorb the freed space (wider columns and
  slightly taller rows), so the section keeps its height.
- Noted, not changed: the gallery's pink almond nails and knuckle massage
  are the same photos as the Nail Care and Massage cards just above.
  (Resolved in update 13.)

### 2026-12-17 (update 10): Skin Care and Massage card photos

- In "Our services · Everything you need, all in one place", replace the
  Skin Care and Massage images with two supplied photos. Done: an
  ultrasonic facial and a knuckle massage at the neck and shoulder (the
  same photo as Olga's fourth work photo), cropped to 900 × 780 like the
  other cards. All five cards now show salon photos; the generated images
  were removed.

### 2026-12-17 (update 9): About page alignment

- "Align all that section under the founder; at the moment it's a bit to
  the right." Done: "Our story" (heading, three paragraphs and Explore Our
  Services) now starts on the same left edge as the founder text and the
  cards below, at the same reading width as before. Tablets and phones
  were already aligned.

### 2026-12-17 (update 8): salon photos on the home service cards

- In "Everything you need, all in one place", replace Hair Services with
  "Alina2", Nail Care with "Marq2" and Brows with the supplied brow photo,
  resized to fit. Done: all three are cropped to the existing 900 × 780
  size so the cards keep their shape; Skin Care and Massage are unchanged.
  The brow photo is a before-and-after; the card uses only the "after"
  half because a split picture reads poorly at card size. The nail photo
  is the pink almond set flagged below for a source check.

### 2026-12-17 (update 7): Destiny, Mariquita and Charles portfolios

- The dev sent 18 photos ("all images are labeled, add them to
  corresponding specialist portfolio"). The labels did not survive the
  upload, so the dev re-sent them in groups: Destiny (six nail sets),
  Mariquita (four nail sets and two pedicures) and Charles (six hair
  photos, including him blow-drying a client). Done: each profile has six
  work photos, ordered so similar shots are not side by side.
- Destiny has no confirmed services yet, so her profile previously had no
  work section. Work now shows for any specialist with photos; Destiny
  stays unbookable: her card says "See Work" and "Contact Us", and her
  page ends with "Contact Us" instead of "Book with Destiny".
- Two of Charles's photos (blow-dry, honey-blonde bob) are also in the
  home page's Fresh from the chair gallery.

### 2026-12-17 (update 6): Olga’s portfolio, fewer Instagram buttons

- The dev sent six massage photos: "add to olga portfolio". Done: they are
  the work section on [Olga's profile](https://pasha0808.github.io/Spa_Salon_N/specialist.html?p=olga),
  in an order that keeps similar shots apart on desktop and phones (see
  `assets/img/team/README.md`). As with the gallery photos, the client
  shown should have agreed to appear.
- Then: **"too many instagram links for alina"**: remove the one on the
  general Our Specialists page and the one right under "Alinah's work".
  Done. Two remain: in her profile card and between her work photos and
  "Book with Alinah". This replaces the four placements in the entry below.

### 2026-12-17 (update 5): "See the offers" without the pill or arrow

- The dev asked to remove the bubble around "See the offers" and make the
  words much bolder and white. Done: bold white capitals (Jost 700, added
  to the font link on every page) with a thin khaki underline so it still
  reads as a link; it turns khaki on hover or focus and the arrow slides
  right. Phones show a bold white arrow after "Spa specials are here".
  This replaces the khaki pill in the entry below.
- Then: **"remove arrow".** Done on every screen. Phones, which showed only
  the arrow, now show "Spa specials are here" and a smaller bold "See the
  offers" with the same underline; it fits on one line down to 320 px.

### 2026-12-17 (update 4): larger specials bar, the salon's own gallery photos, Instagram buttons

- **"See the offers": khaki at rest, white on hover** (the reverse of the
  first version). Done.
- **Make the specials bar larger and wider.** Done: about 25% larger text,
  button and bar (52 → 64 px tall), with more space between the line and
  the button. Phones show "Spa specials are here" at a larger size.
- **Remove "Limited time".** Done: the tag is switched off
  (`announcementTag: ""`); the code still supports it.
- **Replace the stock "Fresh from the chair" photos with eight supplied
  salon photos**, same layout. Done: threading in the salon, a brow result,
  floral almond nails, a blow-dry, lash extensions, event makeup, a
  highlighted bob and a neck and shoulder massage, in the same 4 × 2 grid
  (2 across on phones). The old stock images were deleted.
- **Alinah's Instagram, more obvious, plus one between her photos and
  "Book with Alinah".** Her profile already linked to
  `instagram.com/alinahnusrat`; it is now a white pill button with the
  Instagram-coloured glyph, an "Instagram" label and `@alinahnusrat`. It
  appears on her Our Specialists card, in her profile card, above her work
  ("See more on Instagram") and between her work and the booking button
  ("Follow Alinah on Instagram"). The share-tracking parameter (`?avpt=`)
  was dropped from the address; the link opens the same profile.

### 2026-12-17 (update 3): a more noticeable specials link, and a site review

- The dev disliked the plain "Check out our current specials →" link in
  the top bar and asked for more interesting, larger, easier-to-notice
  text. Done: the bar is taller and the whole bar is one link to Specials.
  It shows a **"Limited time"** tag with a sparkle and a soft gleam, the
  line **"This season’s spa specials are here"** in the italic serif, and a
  white **"See the offers"** pill. Phones show "Spa specials are here" with
  an arrow chip. The wording is deliberately evergreen (no holiday, date
  or price) because staff change the offer through the Staff login, while
  this text lives in `js/config.js`. *(Updates 4 and 5 superseded this.
  The final bar has bold, underlined “See the offers” text without the tag,
  pill or arrow.)*
- The dev also asked Claude to review the whole site and suggest changes,
  including visual and stylistic opinions. The suggestions were given in
  the conversation; none of them is built until the dev chooses.

### 2026-12-17 (update 2): documentation for Claude

The developer asked where to find the login link and requested a complete
handoff for future edits. Document the existing footer location, staff
workflow, live Supabase setup, current decisions and launch dependencies.
Keep the account email, user ID, passwords and keys out of the repository.

### 2026-12-17 (update 1): specials, staff access and salon updates

- Move the 15% first-visit offer below the booking and services buttons.
  Use the announcement for a dedicated specials page with the supplied
  holiday flyer, editable heading and message, and a contact link.
- Add a staff login using Supabase, with image upload, automatic fitting
  and preview. The salon's dedicated Supabase project is connected.
  Public signups are disabled. The designated salon account has editing
  access by user ID. The supplied `Special.PNG` is the initial special.
  The editor and non-editor database checks passed without publishing
  test content. See [README §11](README.md#staff-specials-editor).
- Add Buy Gift Card to desktop and mobile navigation using the salon’s
  existing shop. The old site will close at launch, so confirm a new
  checkout destination before switching domains.
- Replace the old policy with the calendar-day terms supplied in the photo.
- Add the six supplied photos and @alinahnusrat to Alinah’s profile.
  Show Neha Gupta first on About, followed by the story without a spa photo.

### 2026-12-09: gift certificate checkout options

The developer explored letting a buyer choose an amount, add a personal
message, pay via PayPal or card and have the recipient and salon notified
after payment. The old checkout screenshots are for workflow reference.
Options discussed included a hosted checkout and keeping the old checkout
on a subdomain if its hosting continues. No replacement has been selected.
The old site's tracking method and any spreadsheet use are unconfirmed.
The December 17 request added a link to the existing shop only.

### 2026-12-08: tighten the homepage services section

- The dev asked for "Everything you need, all in one place." on one line,
  with "View All Services" at the same level, and a 10–20% shorter section.
- The heading and button align on wider screens. On phones, the button
  sits below the heading, which can wrap as needed. Tighter spacing and
  shallower card photos shorten the section by about 20%.

### 2026-12-08: simplify the hero and animate homepage navigation

- Removed Expert Care, Quality Products and Relaxing Environment from the
  homepage hero.
- Removed the persistent underline from Home. On the homepage desktop
  navigation, top-level links draw their underline from left to right on
  hover or keyboard focus. The dev cited [Narcissus Salon](https://narcissussalon.com/)
  for the underline motion.

### 2026-12-07: restore contrast and sharpness to the hero

- The dev found the hero looked washed out compared with the source. The
  video and phone poster use a modest increase in contrast, saturation and
  sharpness. Neutral gradients behind the text replace the olive overlay.
  The 15.3-second 1080p loop weighs 5.00 MB.

### 2026-12-07: improve the hero video quality

- The dev asked for a higher-quality version around 5 MB. A two-pass
  encode from the original clip produces a 4.98 MB silent 1080p loop.
  The phone poster was regenerated directly from the source clip.

### 2026-12-07: try the revised hero clip

- The dev requested `copy_5EFAB52A-6007-4691-9FED-C6D3C50555D6.MOV` as the
  home-page background. The 15.3-second silent 1080p loop weighs 3.27 MB.
  The phone poster comes from the opening facial treatment in this cut.

### 2026-12-07: try the next hero clip

- The dev requested `copy_408398B1-DB2C-4FC7-AB02-5EC36BAB9111.MOV` as the
  home-page background. The silent 15.3-second 1080p loop weighs 3.59 MB.
  The matching poster shows the opening facial mask application.

### 2026-12-07: try a new hero video

- The dev requested `IMG_7287.MOV` as the home-page background. The clip
  was encoded as a silent 14.8-second 1080p loop (3.76 MB), with a still from
  the opening facial treatment for the poster.

### 2026-12-02: shared hair-removal menus, roles, portraits and video

- The dev confirmed **Destiny is a Nail Technician** and **Rosemary is a
  Hair Stylist**. Their service lists and prices are intentionally omitted;
  both profiles say “Services and prices to follow” and remain unbookable.
- The dev confirmed **Pinal, Sandy, Sara and Sushma use the same threading
  and waxing prices**. The shared menu was taken from the supplied
  `Services.docx`: seven threading prices and twenty-two waxing prices.
  The file was present and its rendered pages were checked before import.
- **Neha has no services for now.** She remains on the About page as the
  founder and is not listed as a bookable specialist.
- Replaced Destiny’s portrait and added Kyra’s supplied portrait, both
  cropped and optimized to the existing 800 × 1000 WebP format.
- Replaced the borrowed hotel hero with the supplied `IMG_7135.MOV`. The
  17.5-second source was converted from 1920 × 1050 HEVC to the site’s
  silent 1920 × 1080 H.264 MP4 format, with a matching poster. The web file
  is 5.17 MB, above the preferred 4 MB target, but is intentionally included
  for visual review. Launch approval and usage rights still need confirmation.

### 2026-11-11: reviews fill the screen width

- **Fill the screen horizontally with the reviews.** Done: the row of four
  reviews now runs the full width of the screen, like the gallery above it,
  and the lettering grows slightly on wide screens. The section became a
  little shorter as a result (about 310 px on a laptop). Phones keep the
  sideways-swipe row.

### 2026-11-11: reviews without boxes, one background for three sections

- **Home-page reviews should not sit in boxes; write them in the nice
  calligraphy already used on the site.** Done: the four reviews are set in
  the site's italic serif (the lettering of "shaped by hand." in the hero),
  centred, with thin dividing lines between them and no cards or shadows.
  The section is still one slim row; on phones the reviews are swiped
  sideways.
- **"Fresh from the chair", the reviews and "Our handpicked products" had
  different backgrounds; make all three the same.** Done: the reviews now
  use the same warm mist background as the gallery and the product strip.
- Before this, Claude reviewed the four Codex commits made since its last
  session (real team, khaki palette, service photos, slower product strip,
  cancellation policy, Sushma's waxing prices) and kept them all.

### 2026-11-11: earlier specialist-price gaps (updated December 2)

- Rechecked the combined Services PDF and each person’s source file from
  `Salon.zip`. Sushma’s individual document does contain a complete waxing
  price list; it has now been added to her profile.
- The combined Services PDF includes salon-wide threading and waxing prices,
  but does not say which specialist charges them. Because this site keeps
  prices per specialist, those generic prices were not assigned to Pinal,
  Sandy or Sara.
- Still needed: Destiny and Rosemary’s roles, services and prices; Pinal’s
  threading and waxing prices; Sandy’s threading and waxing prices; and
  Sara’s threading and waxing prices.

### 2026-11-11: earlier cancellation policy (replaced December 17)

- The supplied policy contradicted itself: it credited deposits with more
  than 24 hours’ notice, required 48 hours to avoid a fee, specified a 50%
  charge only inside 24 hours, and left the 24–48-hour window undefined.
  It also mentioned a percentage-based late fee without stating the
  percentage, and its 48-hour deposit deadline did not account for
  appointments booked sooner than that.
- **Resolved to one 24-hour cutoff**, because the detailed source terms
  already define both sides of it: 24+ hours means no cancellation fee and
  salon credit; under 24 hours means a 50% charge. The deposit is applied
  toward any charge.
- The deposit is now due within 48 hours after the salon requests it **or
  before the appointment when sooner**. The undefined late-fee wording was
  removed; late services may be shortened, and arrivals over 20 minutes
  late remain full-price no-shows.
- The full policy now appears on Services and Booking. A Cancellation
  Policy link sits in the site’s bottom footer, including on the home page.

### 2026-11-11: slower handpicked-products strip

- **Make “Our handpicked products” move 50% slower.** Done: the CSS
  animation duration is now 67.5 seconds instead of 45 seconds. Hover,
  pause-button and reduced-motion behaviour are unchanged.

### 2026-11-11: real team, khaki reference and home-page refresh

- The dev supplied the owner's current service menus, specialist menus,
  staff portraits, salon/spa hours and cancellation policy in `Salon.zip`.
  The 24 fictional sample profiles were replaced with **11 real profiles**:
  Alinah, Charles, Destiny, Kyra, Mariquita, Olga, Pinal, Rosemary, Sandy,
  Sara and Sushma. Neha's supplied portrait is used in The Founder section;
  she is not listed as a bookable specialist until the owner confirms that
  she takes clients.
- **Show no more than three specialists across.** Done: three columns on
  wide desktop, two on tablet and one on phones.
- **Use the warm khaki colour from the supplied design example.** Done with
  khaki/olive tokens while retaining the approved rounded, soft design.
- **Replace the home service artwork, make the section about 25% slimmer and
  let it fill the screen horizontally.** Done: five purpose-generated
  photographic cards for Skin Care, Hair Services, Nail Care, Massage and
  Brows & Lashes use a wide 1500 px container. Generation notes are in
  `assets/img/services/README.md`.
- **Replace the existing “Give the Gift of Self Care” area with the
  reference composition.** Done in the global band and on the Gift
  Certificates page, using an original khaki banner and card mock-up rather
  than copying the reference image itself.
- Service-page descriptions and visible service names now reflect the
  supplied owner material. Prices remain only on specialist profiles.

### 2026-11-11 (later): the name is "Neha Salon & Spa"

- **Change the name to "Neha Salon & Spa", in the logo as well.** Done on
  every page: page titles, descriptions, the About text, the footer
  copyright and the gift band. The logo keeps the leaf mark and now reads
  **NEHA / SALON & SPA** (was NEHA / THREADING).
- Left as they are, because they are real addresses and accounts: the
  website and email address (`nehathreading.com`), the Instagram handle
  `@nehathreading`, the Facebook and Yelp links, and the wording of client
  reviews. The logo file the owner first sent still says "Threading"; a new
  logo file in the new name would be worth asking for.

### 2026-11-11: owner's layout example, Home tab, larger header, no language switch

The owner supplied a picture of a home-page layout he likes ("Neha Salon &
Spa": hero with three selling points, a thin facts strip, "Our services"
photo cards, a gift card band). The dev: keep what we have, it is similar,
and borrow these parts. All **done** unless marked.

1. **Add a Home tab as the first menu item.**
2. **Make the navigation menu and logo 25% larger.** Done: the logo, menu
   text and Book Now button. The menu now turns into the ☰ button below
   1340 px wide (was 1120) so the larger items never crowd.
3. **Put the Expert Care / Quality Products / Relaxing Environment items
   over the video, as in the picture**, replacing "6,000 sq ft day spa ·
   Ayurvedic face & body treatments · Vichy showers". Done, with the
   picture's wording: *Skilled & certified professionals*, *Top-rated
   brands we trust*, *Clean, comfortable & welcoming space*.
4. **Add "Pikesville" to the hero paragraph.** Done: "…and a calm,
   full-service spa in Pikesville for massage, facials and body treatments."
5. **A thin strip under the video, same as the picture:** Walk-ins Welcome
   · Open 7 Days a Week · Gift Cards Available. Done. ⚠️ "Walk-ins Welcome"
   comes from the picture; confirm it with the owner (§7).
6. **Replace "What brings you in today?" with the picture's "Our services"
   layout, and keep the old section as a backup.** Done: "Everything you
   need, all in *one* place." with five photo cards (Skin Care, Hair
   Services, Nail Care, Massage, Brows & Lashes), "Learn more" links and a
   "View All Services" button. The old icon row is saved in
   `backups/what-brings-you-in.html` with instructions for restoring it.
   The later Codex pass supplied five generated service photographs.
7. **Make the testimonials much slimmer vertically.** Done: one row of four
   compact review cards, about 300 px tall (was about 760 px). On phones the
   four cards sit in one row that is swiped sideways.
8. **Replace the Book a visit / Our Specialists / Spa parties band with
   "Give the Gift of Self Care", exactly as in the picture but in a
   different colour.** First done as a green illustrated strip, then replaced
   with the requested khaki editorial composition. Gift Certificates is
   linked again from the facts strip and footer, but is still not a menu item.
9. **Remove the language change option.** Done: the EN / ES control is gone
   and the site is English only (`?lang=es` is ignored). The Spanish text
   Codex added is still in `js/i18n.js`, switched off, so it can return by
   setting `languageSwitch: true`. Text added since has no Spanish.
10. **Update the specialists' photos, prices and services from the folder
    `/Users/pavloromanyuk/Downloads/Salon`.** Done in the later Codex pass
    from the supplied `Salon.zip`; missing facts remain explicitly pending.
11. **Review what was done with ChatGPT Codex.** Done: the five Codex
    commits (bilingual content, AI sample portraits, eight gallery photos,
    wider grids, the commit-and-push rule) were read and kept, apart from
    the language switch now being off.

### 2026-11-10: language dropdown and reliable English return

- **Replace the hover language interaction with a dropdown and fix switching
  back to English.** Done: the compact translucent circle opens a frosted
  `EN` / `ES` menu on click or tap. Both choices are always explicit, and
  navigation now writes `?lang=en` or `?lang=es` so either direction is
  deterministic while other URL parameters remain intact.

### 2026-11-10: quieter language control

- **Make the language switch smaller and less prominent.** Done: the header
  now shows one compact translucent-white language pill. It displays the
  current language (`EN` or `ES`), previews the other language on hover or
  keyboard focus, and switches on click or tap. On the solid header it uses
  a subtle light treatment so it remains readable without drawing attention.

### 2026-11-10: full-width services and gallery spacing

- **Keep all 12 “What brings you in today?” services on one desktop line
  and use the screen width.** Done: the section breaks out of the normal
  content width, uses all 12 columns on wide screens and grows the icons up
  to 112 px where space allows. Tablets and phones still wrap so labels
  remain readable and touch targets remain usable.
- **Add `bed.jpeg` and `bed2.jpg` to “Fresh from the chair,” remove empty
  spaces and spread the photos horizontally.** Done: both were converted
  to WebP, the gallery now has eight equal grid cells, and the photo grid
  spans the viewport instead of the standard content container.
- **Increase vertical space between specialists.** Done on the Our
  Specialists grid and the specialist rows within service pages, so each
  “Book with …” action is clearly separated from the next portrait.

### 2026-11-10: project delivery convention

- A request to change this project also means **commit and push the finished,
  tested result**. Stop and ask only when the request appears mistaken,
  unsafe, harmful or clearly detrimental. This convention is recorded in
  `AGENTS.md` and `.cursor/rules/commit-and-push.mdc` so Codex and Claude
  follow it in later sessions.

### 2026-11-10: larger service choices, English/Spanish and photography

- **Make every home-page service icon and service name 50% larger.** Done.
  The heading now uses the same stronger 600 weight as “Fresh from the
  chair.” The larger tiles use six columns on desktop, three on English
  phones, and two on Spanish phones so the longer labels never overflow.
- **Add a language tab with English and Spanish.** Done with a compact
  `EN / ES` control in the header. Spanish covers shared navigation,
  marketing pages, forms, services, specialist roles and menus. The
  selection is stored in the browser; `?lang=es` makes a Spanish URL
  shareable. English remains the no-JavaScript default.
- **Fill the specialist portrait placeholders with AI-generated images.**
  Done for all 24 sample profiles: one distinct fictional portrait per
  profile, optimized to 800 × 1000 WebP. The names, bios and prices are
  still visibly marked **Sample profile** and must not be confused with the
  real salon team.
- **Put the six supplied photos in “Fresh from the chair.”** Done: two brow
  photos, nail art, massage, reception and treatment room, all served as
  WebP in a responsive editorial grid.
- **Review after Claude's changes.** `npm test` passes all 21 pages and 24
  profiles. Browser QA covered desktop and exact 390 px English/Spanish
  layouts; a Spanish mobile overflow found during review was fixed.

### 2026-11-11: no prices on service pages, five per service, no Gallery tab

- **Remove the "from $10", "from $40" prices under "Choose your
  specialist" on service pages.** The dev: people should not click on a
  specialist just because their prices are lower. Done: a service page
  shows each specialist's name and role only. Prices are on the
  specialist's own page.
- **Add more placeholders under "Choose your specialist", about five per
  service.** Done: the sample team grew from 7 to 24 ("Specialist One" …
  "Twenty-Four"), arranged so every service lists five. Spa Parties still
  has none and invites a request. The Our Specialists page now shows four
  cards per row to fit the larger team.
- **Remove the Gallery tab.** Done: it is out of the menu. The "Fresh from
  the chair" gallery section is still on the home page.

### 2026-11-10 (night): the team page is called "Our Specialists"

- The dev chose **"Our Specialists"** over "Our Professionals". Done
  everywhere: the menu, page headings, "Choose your specialist" on service
  pages, the booking form's "Specialist" dropdown, and the sample profiles
  ("Specialist One" … "Seven"). The pages and data file were renamed to
  match: `specialists.html`, `specialist.html`, `js/specialists.js`.
  Entries below were written before the rename and now use the new word.

### 2026-11-10 (evening): specialists with their own prices

The dev, after more input from the salon. All **done** unless marked.

1. **Prices are per worker, not one price for all.** The salon has many
   workers who each set their own prices. Customers choose a worker and
   then see that worker's services and prices. The model is
   <https://craftsalonglendora.com/> (their Our Team page, per-stylist
   portfolios, and a booking page with a "Select a Professional" filter).
2. **Two ways to reach a worker's own page:**
   - **Services → a service page**, which lists the workers who can do that
     service. Clicking one opens their page.
   - **Our Specialists**, a new menu item after Services, like
     <https://craftsalonglendora.com/our-team>: each worker's picture, a
     short description, a link to their own page and a **booking link**.
3. **A worker's own page** shows **their pricing at the top and photos of
   their work at the bottom.**
4. **Booking:** add a **dropdown of workers** to "Your booking request".
   A booking link from a worker arrives with that worker already selected.
5. Menu changes: **remove Gift Certificates for now**; **remove Our Team
   from About Us**; add a team page after Services. The dev first called
   it "Our Professionals" and asked for other name ideas; "Our Specialists"
   was suggested, and the dev chose it (see the entry above).
   The label is one setting (`specialistsLabel` in `js/config.js`).
6. **Make "What brings you in today?" much slimmer**, and remove the "Our
   services" and "Shape. Smooth. Restore. Relax." lines. Done: one heading
   and one row of icons, about 230 px tall on desktop.
7. **Use the four supplied pictures in the product strip** (Bioelements,
   Biotique, Davines, Moroccanoil). Done: they replace the name tiles.
8. Before this round, the dev made changes with ChatGPT Codex (the two
   entries below). Those were kept.

How it was built: all specialists are in one file, `js/specialists.js`.
One template page, `specialist.html?p=<slug>`, shows any specialist, so
adding or removing staff means editing only that file. As of 2026-11-11,
all 11 entries are real people from the owner's supplied files; incomplete
facts and price groups are explicitly marked pending. The Gift Certificates
page is still out of the menu, while the home gift banner links to the
existing online shop.

### 2026-11-10 (latest follow-up): home-page order and full-site audit

- **Remove the descriptive paragraph from “Our handpicked products” and
  make the section slimmer without changing product sizes.** Done. The
  tiles remain 230 px on desktop and 170 px on phones.
- **Switch “Fresh from the chair” and “Our handpicked products.”** Done:
  the gallery now follows the service icons; products come after reviews.
- **Remove “Follow on Instagram” below the gallery.** Done. Instagram
  remains available in the footer and on the Contact page.
- **Review the whole site for glaring bugs and needed changes.** Done across
  all 20 pages at desktop, 390 px and 320 px widths. The audit fixed a
  narrow-phone horizontal overflow, repeated product names announced by
  screen readers, and one hard-coded phone number. Remaining launch and
  follow-up items are recorded in §7.

### 2026-11-10: dev feedback on home-page height

- **Make the “What brings you in today?” section about half as tall.** Done:
  the 12 services now use one compact row on wide desktop screens, with
  tighter heading and tile spacing. They still wrap for tablets and phones.
- **Reduce the space taken by the “Our handpicked products” intro, but keep
  the brand tiles the same size.** Done initially with a side-by-side intro;
  the later follow-up above removed the description completely and made the
  section slimmer again. The 230 px desktop brand tiles remain unchanged.

### 2026-11-10 (later): dev feedback on the sharper restyle

- **Remove the phone number from the navigation menu.** Done, on every page.
- "I like the sharpness, but I strongly prefer the older, softer edging and
  contours, and general style. Let's go back to it, but keep the sharpness.
  For example, the old *What brings you in today?* section looked much
  nicer." Done: the soft style is back (§4). Kept: the HD video with a
  lighter overlay, and darker, clearer text. The icon row now covers all
  12 services.
- The new structure from round 2 (pages, menu, booking form, product strip)
  is unchanged.

### 2026-11-10: owner consultation (round 2)

The owner likes the prototype. Requests, all **done** unless marked:

1. **Make it sharper, similar to <https://craftsalonglendora.com/>.** First
   done as a full Craft-style restyle. The dev then asked to go back to the
   soft style and keep only the sharpness (see the entry above and §4).
2. **The home page was too long.** Shortened from about 9,000 px to about
   4,700 px on a desktop screen.
3. Remove the **"Precision for every face"** section (featured service cards). Removed.
4. Remove the **"Fifteen calm minutes"** section (three steps). Removed.
5. **Canton is closed: one location only.** Remove anything that mentions two locations.
6. Rename **Menu & Prices → Services** and remove the old Services tab.
7. Move **Our Story** off the home page to its own page. Rename the tab
   **About Us**, with submenus **The Founder, Our Team, Careers**.
8. Rename **Visit → Contact Us** and give it its own page with the contact
   form, map and social links. Not on the home page.
9. Add a **Gift Certificate** tab with its own page.
10. Add a **products strip: pictures that scroll sideways on their own**,
    like "Elevate Your Wellness with Our Handpicked Products!" on
    <https://salonnordine.com/>, using the products on
    nehathreading.com/products. Done with the four real brands as name
    tiles. The supplied product pictures have since replaced the tiles (§7).
11. **Booking gets its own page with a message form.** The salon prefers to
    receive an **email** with the request and not use a booking service.
    Fields: name, email, phone, short message, and a choice of service from
    the list below. **Under each service, a link to that service's own
    page**, in case the customer wants more detail. Done. One addition by the
    developer's assistant: an optional "Preferred day and time" field.
12. **Each service gets a dedicated page.** The dev will supply the content
    later. The list, with the old site's addresses:
    Threading (`/pikesville-services`), Hair Styling (`/hair-styling`),
    Facials (`/facials`), Massages (`/massages`), Nail Care (`/nail-care`),
    Vichy Shower (`/vichy-shower`), Spa Treatments (`/spa-treatments`),
    Spa Parties (`/spa-parties`), Waxing (`/waxing`), Other Services
    (`/other-services`), Microblading (`/microblading-pikes`), Slimming
    Treatments (`/slimming-treatments`).
    Done: 12 pages exist. All 12 now have descriptions pending review (§7).
13. **Document all requests and ideas in a dedicated project file** that
    ChatGPT Codex can read quickly. This file.
14. The dev supplied the saved **Products** page from the old site (brands
    and descriptions, §6).

### 2026-11-08

15. Keep the **15% off** new-client banner.
16. Remove the thin white vertical line over the hero video (it was a
    decorative scroll marker, not part of the video).
17. Use the old site for facts: addresses, phones, email, social links,
    Yelp. The dev saved its Home, Contact and Massages pages by hand,
    because the site's firewall blocks automated access.
18. Social links supplied by the dev: Instagram, Facebook, Yelp, X (§6).

### 2026-11-07: project start

19. Build a spa website **similar to the Elite Dental Lab site** and reuse
    its code where it makes sense.
20. The owner likes **shades of green** as the background colour and tone.
21. The owner sent **five websites he likes** (§5). Keep a note of them.
22. One of them has a **background video**, like Elite's. The dev wants to
    convince the owner to do the same. (The owner has since seen it and
    liked the prototype.)
23. **Logo:** only the little leaf image and the name matter. The green
    background behind the logo is optional.
24. Use the supplied *Sharq Hotel SPA Promo Video* as a **placeholder** hero video.
25. Set up **GitHub Pages** so the owner can review by link.
26. Keep a **detailed write-up** of requests and reference sites so another
    tool (ChatGPT Codex) can understand the project.

---

## 3. Site map

All pages are flat files in the repository root. Service page names match
the old site's addresses where possible, which helps with redirects at launch.

| Page | File | Notes |
| --- | --- | --- |
| Home | `index.html` | Video hero · facts strip · five photographic service cards · gallery · slim reviews · product strip · khaki gift band |
| Services | `services.html` | The 12 services with a one-line description each, followed by the cancellation policy |
| 12 service pages | `threading.html`, `hair-styling.html`, `facials.html`, `massages.html`, `nail-care.html`, `vichy-shower.html`, `spa-treatments.html`, `spa-parties.html`, `waxing.html`, `other-services.html`, `microblading.html`, `slimming-treatments.html` | A description, then **"Choose your specialist"**: everyone who offers the service, with their role, a link to their page and a booking link. **No prices here.** Spa Parties has no specialists and invites a request instead |
| About Us | `about.html` | The Founder, then the text-only spa story |
| Our Specialists | `specialists.html` | Portrait, role and bio. Specialists with menus have Prices & Work and booking links. Those awaiting menus have Contact Us. |
| A specialist's page | `specialist.html?p=<slug>` | One template for everyone. **Top: their services and prices. Bottom: photos of their work.** Arriving from a service page (`&service=<slug>`) lists that service first |
| Careers | `careers.html` | Short text and an enquiry form |
| Gift Certificates | `gift-certificates.html` | Linked from the facts strip and footer. The menu opens the shop directly. |
| Specials | `specials.html` | Up to five active image and text pairs, or a contact prompt when all have expired |
| Staff login | `login.html` | Link beside Cancellation Policy in the last footer row. Sign-in and editor share one page. |
| Contact Us | `contact.html` | Address, phone, email, hours, social links, message form, map, FAQ |
| Book a Visit | `booking.html` | The booking request form plus the cancellation policy. `booking.html?service=massages&pro=<slug>` ticks the service and selects the specialist |

Menu: **Home** · **Services** (submenu: the 12 services) · **Our Specialists** ·
**About Us** (submenu: The Founder, Careers) · **Contact Us** · **Buy Gift Card** · **Book Now**
button. The gallery is a section on the home page, with no menu item. There is no phone number
in the menu bar (dev request, 2026-11-10).

### The two routes to a specialist

1. Services → a service (e.g. Threading) → "Choose your specialist" →
   **Prices & Work** → that specialist's page → **Book with …**
2. Our Specialists → a card → **Prices & Work**, or **Book with …** directly.

Every "Book with …" link opens the booking form with that specialist
selected, and the service ticked when the visitor came through a service.

### How the forms deliver

Booking, Contact Us and Careers submit to the public `website-requests`
Supabase function, which uses Resend to notify the shared review inbox.
Visitors stay on the website. They can retry errors without losing input.
The salon still confirms appointment times. The private `booking-test`
function remains separate. See README §5.

---

## 4. Design direction

The current design combines square corners with the warm palette, mixed-case
serif headings and soft shadows.

**The style (keep this):**
- Cream and warm khaki backgrounds, muted olive for the footer and page headings.
- **Square corners throughout:** photos, buttons, cards, menus, tabs and
  forms. Use soft shadows and the existing border colours.
- Headings in *Cormorant Garamond*, mixed case with italic accents. Body
  text and the NEHA wordmark in *Jost*.
- The home service showcase uses five photos with **diagonal joins** and
  the name, a short line and an underlined "Learn more" inside each photo.
  The full Services page keeps the complete 12-service list.
- The current core palette is olive `#626548`, deep olive `#4c5038`, cream
  `#f7f3ed` and warm mist `#ebe6d9`. Orange remains a tiny accent only;
  pale lime/khaki is never used as text on a light background.

**The sharpness (keep this too):**
- The hero video in full HD (1920×1080), lightly sharpened, with only a
  light dark overlay behind the text so the footage stays clear.
- Darker text and regular-weight body copy, for clearer reading than the
  first prototype.

**Tried and rejected (do not bring back):** on 2026-11-10 the site was
restyled after craftsalonglendora.com: black-green and pure white, all-caps
*Bodoni Moda* headings, square corners, thin black borders, boxed service
tiles, a dark leaf-pattern background. The dev liked the added sharpness
but **strongly preferred the older, softer edging, contours and general
style**, so it was reverted the same day. That version is in the git
history at commit `b0d84ff`. The December 19 request reinstated square
corners within the current design.

Logo notes: the owner's file is low resolution (434 × 116 px). The leaf
mark was redrawn as a vector (`assets/img/neha-mark.svg`, and inline in
`js/site.js`), and the name is set as live text. Ask for a vector original.

---

## 5. Reference websites

The owner's five (2026-11-07), plus what each contributed.

| Site | What stands out | Used for |
| --- | --- | --- |
| [Craft Salon, Glendora](https://craftsalonglendora.com/) | Black background with leaves, white card over a photo, tall serif capitals, black-and-white contrast, one BOOK button | The owner's example of "sharper". Its hard-edged style was tried and rejected; only the crispness was kept (HD video, clearer text) |
| [The Pearl Spa](https://www.thepearlspa.com/) | Full-screen background video, deep green and cream, soft serif headings, "What do you need today?" strip | **The overall soft look**; video hero; "What brings you in today?" icon row |
| [Nordine Salon & Day Spa](https://salonnordine.com/) ([Reston page](https://salonnordine.com/locations/reston/)) | Auto-scrolling product brand strip; menu with dotted lines to prices; menu: Home, About Us ▾, Locations ▾, Gift Certificate ▾, Contact Us, Booking | **Product strip**; price lists; the menu structure the owner asked for |
| [Christie Adam Salon & Spa](https://www.christieadam.com/) | Offer bar ("15% off your first visit"), phone and Book button in the header, one large testimonial | Offer bar; header layout; featured review |
| [Spa in the Valley](https://www.spainthevalley.com/) | Band of three calls to action (mailing list / book / gift cards) | Book / Gift certificates / Spa parties band above the footer |

**Not a reference:** <https://www.nehathreading.com/> (their current site).
Facts only.

---

## 6. Business facts

Sources: the old site's Home, Contact, Massages and Products pages (saved by
the dev), and the owner.

**Business:** **Neha Salon & Spa** (the name used on the new site from
2026-11-11). The old website and listings say "Neha Threading Salon and
Spa". Founder: **Neha Gupta**.

**Location (the only one):** 1501 Reisterstown Road, Pikesville, MD 21208,
half a mile south of the Beltway.
Phone **410-653-BROW (2769)** · Email **neha@nehathreading.com**
Hours: Mon–Wed 10–7 · Thu–Fri 10–8 · Sat 9–6 · Sun 11–5

**Spa hours (by appointment only):** Sun–Mon closed · Tue–Fri 10–6 ·
Sat 10–4.

**Closed:** Canton (2931 O'Donnell Street, Baltimore). Confirmed by the
owner on 2026-11-10. Do not mention it.

**Social:** [Instagram](https://www.instagram.com/nehathreading) ·
[Facebook](https://www.facebook.com/NehaThreadingSalonSpa/) ·
[Yelp](https://www.yelp.com/biz/neha-threading-salon-and-spa-pikesville) ·
[X](https://x.com/NehaSalonSpa)

**Gift cards:** the old site sells them online at
<https://www.nehathreading.com/gift-cards> ("Select your design, preview it,
and send or print it immediately").

**Story:** Neha Gupta has been part of the Baltimore community for over 25
years (per the supplied `Neha_Profile.docx`, December 18, 2026) and is
known throughout Maryland for her threading artistry. The 6,000+ sq ft Pikesville spa was formally opened in March 2013
by Baltimore Mayor Stephanie Rawlings-Blake. It has a hair salon and
treatment rooms for facials, massages and body treatments. Highlights:
Vichy showers and Ayurvedic face and body treatments. Old-site tagline:
"It's all about feeling beautiful."

**Cancellation policy supplied 2026-12-17.** Cancellations at least two
calendar days ahead are free. The previous calendar day costs 50% and
same-day cancellations and no-shows cost 100% of the scheduled service price.

**Products the salon carries:**
- **Bioelements** (skin care): professional formulas since 1991
- **Biotique** (skin care): Ayurvedic, 100% natural botanicals
- **Davines** (hair care): made in Parma, Italy; B Corp
- **Moroccanoil** (hair care): argan-oil-infused

**Specialist menus captured:** Alinah, Charles, Kyra, Mariquita, Olga,
Sandy and Sushma have detailed supplied menus. On 2026-12-02 the dev
confirmed that Pinal, Sandy, Sara and Sushma share the salon threading and
waxing prices in `Services.docx`. Destiny and Rosemary have confirmed roles,
but their services and prices are still pending. Prices live only in
`js/specialists.js`.

**Reviews on the site** (from the old site): Erin L., Nancy S., Kabir B.
(who praises a threader named Sara), Cynthia B.

**Other old-site sections not yet used:** Spa Packages, Products
(full brand descriptions), Gallery, Testimonials, Newsletter signup.

---

## 7. Open items

Waiting on the dev or the owner:

| Needed | For |
| --- | --- |
| **Confirm "Walk-ins Welcome"** (from the owner's layout picture) and that the salon is open 7 days a week (the hours on file say yes) | The facts strip under the hero |
| **Confirm the updated service descriptions and category names** derived from the owner-supplied menus | All 12 service pages now have substantive copy; prices remain on specialist profiles only |
| ~~Product pictures~~ | ✅ Supplied by the dev on 2026-11-10 and in the strip |
| **Approve the supplied hero video and confirm usage rights** | The latest 2026-12-07 review clip runs 15.3 seconds and weighs 5.00 MB |
| Remaining portfolio photos | Alinah, Charles, Destiny, Mariquita and Olga have six photos each. Pinal, Sandy, Sara and Sushma have four each. Kyra and Rosemary await material. |
| **Confirm the portfolio photos are each specialist's own work, with client consent** | Required before launch. Mariquita's two pink pedicures and pink almond set (white studio backgrounds) look like they may come from elsewhere online; confirm or replace them. See `assets/img/team/README.md` |
| **Confirm the eight "Fresh from the chair" photos (replaced 2026-12-17) are the salon's own, and that the clients shown agreed to appear** | Required before public launch; see `assets/img/gallery/README.md` |
| **Destiny and Rosemary:** services and price lists | Their roles are confirmed, but their cards say “Services and prices to follow” and remain unbookable |
| ~~Pinal, Sandy and Sara threading/waxing prices~~ | ✅ The dev confirmed on 2026-12-02 that Pinal, Sandy, Sara and Sushma share the menu in `Services.docx` |
| **Confirm all supplied portraits are approved for public use** | Neha has no services for now and remains only in The Founder section |
| Optional short biographies and Instagram links for the real team | Current bios are concise factual summaries of each supplied menu; no social handles were invented |
| **Careers wording**: which roles, how to apply | `careers.html` |
| **Gift certificates** | Confirm a working checkout before switching domains or disabling the old site. Test the navigation, gift band and Gift Certificates page. |
| **Staff publishing check** | Have the editor sign in, check the seasonal wording and dates, check the draft on a second device, preview the active offers in order and verify the next approved publication on the public page. Local and review pages use the same live Supabase data. |
| **Verify the Resend sending domain and confirm final production addresses.** Apply the pending reply budget migration, deploy the updated function and test both deliveries before enabling customer replies (README §5). | Booking, contact and careers forms |
| **Confirm the threading FAQ claims** about discomfort and how long results last. They are not identified as owner-supplied or old-site facts | `contact.html` |
| ~~Strengthen the keyboard focus indicator~~ | ✅ Replaced with a dual light/dark focus ring on 2026-11-11 |
| **Launch SEO:** remove `noindex`, add canonical URLs, absolute Open Graph image URLs, a sitemap, LocalBusiness structured data and old-URL redirects | Launch |
| Vector logo; domain plan | Launch |

Open any page with `?review` added to the address to see every placeholder
outlined in orange.

---

## 8. Ideas not yet requested

Suggestions to raise with the owner; none are built.

- A **Products page** using the brand descriptions from the old site.
- A **Spa Packages** page.
- A real **Gallery page** once photos arrive; the home page then shows a few.
- A **newsletter signup** (the old site has one).
- Re-enable Spanish after the new English-only sections and specialist menus
  receive a complete translation review.
