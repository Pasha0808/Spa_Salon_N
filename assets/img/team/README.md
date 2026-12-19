# Real team portraits and portfolios

The owner supplied these portraits in `Salon.zip` on 2026-11-11, with updated
Destiny and Kyra portraits supplied on 2026-12-02. They were cropped and
optimized to 800 × 1000 WebP for the specialist cards and profile pages; no
generative edits were made.

| File | Supplied source |
| --- | --- |
| `alinah.webp` | `Alinah.jpg` |
| `charles.webp` | `Charles.jpg` |
| `destiny.webp` | `Destiny.JPG` (replacement supplied 2026-12-02) |
| `kyra.webp` | `Kyra.JPG` (supplied 2026-12-02) |
| `mariquita.webp` | `Mariquita.jpg` |
| `neha.webp` | `Neha.jpg` (founder portrait on About page) |
| `olga.webp` | `Olga.jpg` |
| `pinal.webp` | `Pinal.jpg` |
| `rosemary.webp` | `Rosemary.jpg` |
| `sandy.webp` | `Sandy.jpg` |
| `sara.webp` | `Sara.jpg` |
| `sushma.webp` | `Sushma.jpg` |

Destiny and Rosemary now have confirmed roles, but their services and prices
have not been supplied. Their cards say those details will follow and remain
unbookable until the salon provides them.

## Alinah’s portfolio

The six photos supplied on December 17 use “Alina” in the source filenames.
The existing profile is [Alinah](https://pasha0808.github.io/Spa_Salon_N/specialist.html?p=alinah). Keep
the `alinah` slug. The `work` array in [js/specialists.js](../../../js/specialists.js)
sets the display order and alt text. Her `instagram` field links to
[@alinahnusrat](https://www.instagram.com/alinahnusrat).

| Source | Web asset | Subject |
| --- | --- | --- |
| `Alina2.jpg` | `work/alinah-2.webp` | Chestnut highlights |
| `Alina3.jpg` | `work/alinah-3.webp` | Braided updo |
| `Alina 6.jpg` | `work/alinah-6.webp` | Blonde cut |
| `Alina4.jpg` | `work/alinah-4.webp` | Red ends |
| `Alina1.jpg` | `work/alinah-1.webp` | Floral henna |
| `Alina5.jpg` | `work/alinah-5.webp` | Cherry red hair |

## Olga’s portfolio

Six square massage photos (1440 × 1440) supplied in chat on 2026-12-17,
saved as 1200 × 1200 WebP at quality 82. The order alternates face-up and
face-down shots and keeps the two near-identical neck close-ups apart on
both the three-across desktop grid and the two-across phone grid.

| Supplied (chat order) | Web asset | Subject |
| --- | --- | --- |
| 1st | `work/olga-1.webp` | Head and neck cradle, face up |
| 5th | `work/olga-2.webp` | Close-up of fingers along the neck |
| 3rd | `work/olga-3.webp` | Stacked palms on the upper back |
| 6th | `work/olga-4.webp` | Knuckles at the neck and shoulder |
| 2nd | `work/olga-5.webp` | Neck and shoulder, face down |
| 4th | `work/olga-6.webp` | Neck release, face up |

## Destiny’s, Mariquita’s and Charles’s portfolios

Supplied in chat on 2026-12-17, six per specialist, labelled by the dev.
Saved as WebP at quality 82, longest side at most 1200 px (Charles’s
extensions photo arrived at 625 × 781 and was kept at that size). The
`work` arrays set the order and alt text; similar shots are kept apart.

| Specialist | Web assets | Subjects, in display order |
| --- | --- | --- |
| Destiny | `work/destiny-1…6.webp` | Mint and black set, grey chrome and marble set, lilac and pink set, emerald and gold chrome set, short blue set, grey close-up |
| Mariquita | `work/mariquita-1…6.webp` | Red marble with copper leaf, pink pedicure, turquoise and gold set, star French tips, pink almond flower set, pink pedicure close-up |
| Charles | `work/charles-1…6.webp` | Charles blow-drying a client, copper bob, hair extensions, blonde pixie, silver bob, honey-blonde bob |

Before launch, confirm each photo is the specialist’s own work and the
client agreed to appear. Mariquita’s two pedicures and the pink almond set
have white studio backgrounds unlike the salon’s other photos; check where
they came from. Charles’s blow-dry and honey-blonde bob photos are also in
the home page gallery.

Destiny has no confirmed services, but her work still shows; her buttons
say “Contact Us” instead of “Book with” until her services arrive.

## Sandy’s portfolio

Four photos supplied on December 19 show eyebrow threading, lash brushing,
lip color application and finished eye makeup. The WebP files are
`work/sandy-threading.webp`, `work/sandy-lashes.webp`,
`work/sandy-lip-color.webp` and `work/sandy-eye-makeup.webp`.

## Sara’s portfolio

Four photos supplied on December 19 show upper lip threading, a brow
shaping comparison, full lashes and brow pencil application. The WebP
files are `work/sara-threading.webp`, `work/sara-brows.webp`,
`work/sara-lashes.webp` and `work/sara-makeup.webp`.

## Sushma’s portfolio

Four brow photos supplied on December 19, including three comparisons.
The WebP files are `work/sushma-brows.webp`, `work/sushma-brow-comparison.webp`,
`work/sushma-defined-brows.webp` and `work/sushma-brow-shaping.webp`.

## Pinal’s portfolio

Four supplied photos show brows, lashes and a brow shaping comparison.
The WebP files are `work/pinal-brows.webp`, `work/pinal-brow-comparison.webp`,
`work/pinal-lashes.webp` and `work/pinal-brow-shaping.webp`. Galleries with
four photos use a 2×2 grid.

For another portfolio, use the same `{ img, label }` entries. Check the 4:5
thumbnail crop and full image, then bump the specialist script version
on all pages. The eight homepage gallery images have a [separate manifest](../gallery/README.md).
