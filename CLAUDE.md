# Claude Code handoff for Neha Salon & Spa

Follow [AGENTS.md](AGENTS.md). Before editing, read [PROJECT_BRIEF.md](PROJECT_BRIEF.md)
for decisions and open items, then [README.md](README.md) for implementation.
The brief’s §1 and §7 describe the current site. The dated log records earlier
versions too. Keep later decisions when an older entry differs.

## Finding the right place to edit

| Request | Start here |
| --- | --- |
| Change the current specials | [Staff login](https://pasha0808.github.io/Spa_Salon_N/login.html) in the bottom footer beside Cancellation Policy. Check the [public result](https://pasha0808.github.io/Spa_Salon_N/specials.html). |
| Change how specials or login work | [README §11](README.md#staff-specials-editor), `login.html`, `specials.html`, `js/specials.js`, `js/specials-editor.js`, `css/styles.css` |
| Change navigation, footer, announcement or shared markup | `js/site.js` uses settings from `js/config.js`. The 15% offer is below the hero buttons in `index.html`. |
| Update a service or policy | `js/config.js` and the matching service HTML. Services and Booking share `cancellationPolicy`. |
| Update prices, portraits, Instagram or portfolios | `js/specialists.js` feeds `specialist.html?p=<slug>`. Follow the `alinah` example and [team asset notes](assets/img/team/README.md). |
| Change booking, contact or careers requests | `js/main.js` and `formEndpoint` in `js/config.js`. Public forms use `website-requests` for a staff email to the review inbox and confirm on the page. Shared templates are in `supabase/functions/_shared/forms.ts`. Keep `booking-test` private. Customer emails await a verified domain (README §5). |
| Change gift checkout | `giftCardUrl` in `js/config.js`. The existing shop must be replaced or kept reachable before the old site closes. No payment processing is installed here. |

## Working safely

- The static review site and local preview share the **live Supabase project**.
  Publish changes only when requested. A test publish would reach visitors.
  The four Specials SQL files and `form-limits.sql` are installed. The reply
  budget in `form-replies.sql` and the updated function are prepared only.
  Keep `FORM_AUTO_REPLY` off until DNS and sender verification (README §5).
  Keep `specials_drafts` and
  photos in `specials-drafts` private to the signed-in editor. Expiration uses
  `presentation.expiresOn` through the end of the selected Eastern day.
  Keep one to five specials in a single revision. The original columns hold
  the first offer and `additional_specials` holds the rest in order. Keep the two-column
  layout, full flyer option and matching staff preview. Leave existing
  content and accounts intact. Keep credentials and staff identifiers out of Git.
- Use `npm start` to preview, `npm test` to check. Verify changed pages at
  desktop and 390 px, then follow the documentation, cache version and delivery
  rules in [AGENTS.md](AGENTS.md). Check the diff and preserve unrelated work.
