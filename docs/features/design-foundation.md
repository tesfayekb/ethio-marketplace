# Feature: design foundation — the ethio.com house style

The first substantial frontend build. Every later page inherits from it.

## Bundle 3 — filter behavior and server-page recovery

- Filter rows own the one open select. A sibling control's pointer-down never removes an in-flow
  list; leaving the whole rows region closes it. Escape and single-choice selection focus the
  select control. A row taller than the body's room is scrolled to the body's top.
- The filter-panel loader owns preload separately from the component facade; no global overlay
  import carries the filter rows. Page-size options belong to the shell, with no feature re-export.
- All listings and Screening share `SellerCell` and `useSellerFilter`; the row receives their held
  `profiles:view` permission and typed seller text is never kept.
- A table's two dates are kept per account like its other filters and checked when read back (DEC-428).
- `ClosedPrimary` accepts `busy`, not `disabled`. A new pin needs placement and an explicit show
  choice; its closed press reveals the missing answer. Saved pins keep their precision ungated.
- Door-paged tables use the required `ServerTablePage` answer/navigation shape instead of local
  `rows`. DataTable requests the first page only for a successful, completed empty answer past
  the first page, using one rule for offset and cursor consumers. Unanswered, busy, placeholder
  and failed reads never count as empty. Screening reopening failures use its shared refusal reader.

## Palette — "coffee on cool slate"

> Superseded by the Sage 3D look (DEC-289; turn SAGE-S1, ruling C of SAGE-S0): the values
> below are the pre-Sage palette, kept for history. The tokens in force are in `src/styles.css`
> and `src/lib/themes.ts` — see "Themes as data" and "The shell in the Sage look".

Tokens live in `src/styles.css` in the existing `@theme inline` / `:root` /
`.dark` structure. All values are `oklch`.

| Token                        | Light (hex → oklch)                    | Dark (hex → oklch)                     |
| ---------------------------- | -------------------------------------- | -------------------------------------- |
| `--background`               | `#F3F5F8` → `oklch(0.969 0.005 258.3)` | `#14181C` → `oklch(0.207 0.010 248.3)` |
| `--card` / `--popover`       | `#FFFFFF` → `oklch(1 0 89.9)`          | `#1A1F24` → `oklch(0.236 0.012 248.3)` |
| `--foreground`               | `#1E2329` → `oklch(0.254 0.014 253.1)` | `#E6E8EB` → `oklch(0.930 0.005 258.3)` |
| `--muted-foreground`         | `#686F78` → `oklch(0.539 0.016 254.7)` | `#8A9299` → `oklch(0.656 0.014 244.4)` |
| `--primary`                  | `#1E5A43` → `oklch(0.422 0.073 164.4)` | `#7FC9A6` → `oklch(0.777 0.090 162.9)` |
| `--primary-foreground`       | `#FFFFFF` → `oklch(1 0 89.9)`          | `#0B1A13` → `oklch(0.202 0.025 162.8)` |
| `--accent`                   | `#C98A2B` → `oklch(0.681 0.130 72.5)`  | `#E0A94A` → `oklch(0.769 0.128 78.3)`  |
| `--accent-foreground`        | `#3D2A08` → `oklch(0.301 0.055 77.9)`  | `#221704` → `oklch(0.214 0.037 79.9)`  |
| `--secondary`                | `#EAEDF1` → `oklch(0.945 0.006 255.5)` | `#222930` → `oklch(0.277 0.016 248.4)` |
| `--muted`                    | `#F0F2F5` → `oklch(0.960 0.005 258.3)` | `#222930` → `oklch(0.277 0.016 248.4)` |
| `--border` / `--input`       | `#E8EBEF` → `oklch(0.939 0.006 255.5)` | `#262C32` → `oklch(0.290 0.014 248.3)` |
| `--ring`                     | primary green                          | lighter green                          |
| `--sidebar`                  | `#FFFFFF`                              | `#1A1F24`                              |
| `--sidebar-accent` (rail on) | `#EDF3EF` → `oklch(0.958 0.008 157.1)` | `#22302A` → `oklch(0.294 0.022 166.7)` |

### WCAG contrast (measured)

| Pair                          | Light   | Dark    |
| ----------------------------- | ------- | ------- |
| foreground / background       | 14.48:1 | 14.53:1 |
| muted-foreground / background | 4.74:1  | 5.65:1  |
| primary-foreground / primary  | 8.08:1  | 9.23:1  |
| accent-foreground / accent    | 4.67:1  | 8.34:1  |
| primary text on rail-active   | 7.18:1  | 7.09:1  |

**Deviation:** the brief's light `--muted-foreground` `#7A828C` measures 3.63:1
on `#F6F7F9` — below AA for normal text. Darkened to `#686F78` (4.74:1).

**Dark primary decision:** `#1E5A43` with white text scores 8.08:1 _on itself_
but only ~1.5:1 against the `#14181C` page, so a filled button would vanish.
Dark mode therefore uses the lighter leaf `#7FC9A6` with near-black text
(9.23:1 on itself, clearly separated from the page).

### House style tokens (bundle 9, 2026-10-08)

| Token                           | Light                       | Dark                        | Meaning                              |
| ------------------------------- | --------------------------- | --------------------------- | ------------------------------------ |
| `--border`                      | #D3D8DF                     | #343B43                     | lines of cards, tables, bars         |
| `--input`                       | #C3C9D1                     | #3F4750                     | edge of a field or an outline button |
| `--rule`                        | #E4E8ED                     | #262C32                     | fine line between two rows           |
| `--muted-foreground`            | #4A515A                     | #A3ABB3                     | secondary text                       |
| `--destructive`                 | #B42318                     | #FF6467                     | danger: delete, remove, a refusal    |
| `--destructive-foreground`      | #FFFFFF                     | #1F0A08                     | text on a solid danger fill          |
| `--destructive-soft` / `-line`  | #FDECEA / #F3C1BC           | #3A1C1A / #5E2B27           | tinted danger surface / edge         |
| `--success` / `-soft` / `-line` | #17503A / #E3F1EA / #B9DCCB | #7FC9A6 / #1C2B24 / #2E4A3C | done, active, approved               |
| `--warning` / `-soft` / `-line` | #7A4E00 / #FFF3D6 / #EDD49A | #E6B655 / #2D2513 / #4F4020 | paused, needs attention              |
| `--info` / `-soft` / `-line`    | #1D4E89 / #E6F0FB / #BBD3EF | #8DB8EA / #17253A / #2A4366 | information, a link-like action      |
| `--neutral` / `-soft`           | #3B424A / #EEF1F4           | #C5CBD1 / #262C32           | draft, off, nothing to say           |

- **Three tokens per meaning:** the strong colour (text, icon, solid fill), `-soft` (a tinted surface), `-line` (a tinted edge). Badge variants `success`, `warning`, `info`, `danger`, `neutral` use them.
- **No palette classes (DEC-556):** a status colour a person reads is a token (`text-warning`, `text-success`, a Badge variant), never a Tailwind palette class with a step (`text-amber-600`); a token carries both themes, so no `dark:` twin is written. LLP-1 in `src/look-law.test.ts` judges; a new status colour is a token in the stylesheet.
- **Tone badge (`TipBadge`):** `secondary` (a live state), `destructive` (a state that stops something), `outline` (a classification) and `attention` — a state that asks for attention and stops nothing (a missing picture), drawn by the Badge's `warning` variant; tests read `data-tone`, never a colour class.
- **Corners:** 6 px (`--radius`) for controls, cards and tables (`rounded-md`, `rounded-lg`); 4 px for small marks (`rounded-sm`); 8 px for the large surfaces (`rounded-xl`).
- **Shadows:** soft (`shadow-card`, `shadow-sm`, `shadow-xs`, bare `shadow`) on cards, tables and figures; `shadow-button` on a primary or danger button; `shadow-md` on menus, `shadow-lg` on dialogs and sheets; `shadow-bar` / `shadow-bar-up` are for the frame in a later part. Shadows are black or the foreground at an alpha — the one exception to oklch-only.
- **Secondary text is `text-muted-foreground`.**
- Contrast of every pair is recomputed from the file by `src/styles.tokens.test.ts`; the fixture page is `/dev/style` (`e2e/house-style.spec.ts`).

## Typography

The device's own fonts (DEC-262, Foundations turn 33): no page downloads a font.

- `--font-sans`, the device's stack (CF-FT-2 pins it):

  ```css
  -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", "Helvetica Neue", Arial,
  "Noto Sans Ethiopic", Kefa, Nyala, Ebrima, sans-serif, "Apple Color Emoji", "Segoe UI Emoji",
  "Noto Color Emoji"
  ```

- `--font-display`: `var(--font-sans)` (headings and the logo wordmark keep their
  weight classes)

**Ge'ez fallback rule:** browsers resolve a font stack _per glyph_, so Latin
renders in the platform's UI face (San Francisco on Apple devices, Segoe UI on
Windows, Roboto on Android) and every Ge'ez codepoint falls through to the
platform's Ethiopic face (Noto Sans Ethiopic on Android and Linux, Kefa on Apple
devices, Nyala or Ebrima on Windows) — no locale-conditional class is needed, and
mixed Amharic/Latin strings render correctly. `system-ui` is left out on purpose:
on Windows it follows the system's locale font. The shell smoke spec asserts a
rendered `U+1200–U+137F` heading after the language toggle.

Nothing names a web-font host, declares `@font-face` or ships a font file, and a
family is set only through the two tokens (`scripts/conformance/fonts.test.ts`,
CF-FT-1…3; `e2e/fonts.spec.ts`, FTE-1). A brand face, if one is ever chosen, is
an ADR: one self-hosted, subset, non-blocking file and one token change.

## Performance stance

- **Flat surfaces only.** No background images. The only gradients are the status ribbon's
  satin and the tier flag's stars (turn S4, below), both from tokens.
- Listing photos will be `loading="lazy"` with explicit dimensions when the
  EXIF-strip pass surfaces them; today every card renders a placeholder.
- The brand mark and the spinner are inline SVG + CSS — zero image requests.
- `prefers-reduced-motion` turns the spinner's rotation into a gentle pulse.

## Dark mode

Class-based (`@custom-variant dark (&:is(.dark *))`). Every token has a dark
value; components use semantic tokens only, never raw colours.

## Themes as data (turn SAGE-S0, DEC-289, D250)

- The Sage 3D light set and the Sage dark set (spec §13) live in `src/styles.css` `:root` and
  `.dark`: the new surfaces (`--hairline`, `--field`, `--track`, `--photo-empty`, `--leaf-ink`),
  the tier set (`--tier-premium-*`, `--tier-featured-*`), the D260 band set (`--band`,
  `--band-edge`, `--band-label`, `--shadow-subband`, `--shadow-groove`), R1's green-tinted
  `--lift-*` shadows (black in dark), and the radii (controls 12 px; cards 12 / 14 / 20 px at
  3 / 4 / 5 a row). No component reads the new tokens until its part (S1–S6).
- `src/lib/themes.ts` holds the same values as data (`THEMES.sage.light` / `.dark`), validated by
  the strict shape in `src/lib/schemas/theme.ts`; `themes.test.ts` holds them equal both ways.
- `src/lib/theme-resolver.ts` picks the theme and mode: shop → account → device → system. An
  unknown, removed or malformed value falls through; a failed account read keeps the device's.
- The pre-paint script stores `{name, mode}` under `ethio.theme` (a legacy bare `light` /
  `dark` reads as sage) and writes `data-theme`, `data-mode` and `.dark` before the paint.
- CF-LOOK-1 (`scripts/conformance/look-values.test.ts`) refuses arbitrary look values and raw
  colours under `src/`, with recorded exceptions in `look-values-allowlist.txt`.
- `/dev/style` shows theme × mode × card type (regular, Featured, Premium) with fixture data.
- Ruling A (turn SAGE-S1): the light page tone `--background` is the Sage #EEF3EF; the
  removed-photo backdrop stays #F3F5F8 in `photo-background.ts` (D155), no longer tied to the
  page tone (PBG-1).

## The shell in the Sage look (turn SAGE-S1, spec §1–§3, §10, §11)

- New tokens (light / dark): `--nav-ink` (selected row and bar label text), `--logo-gold`,
  `--nav-pill` (the bar's current pill), `--lift-pill`, `--lift-disc` (its ring takes `--card`),
  and `--bar-rise` (layout: the Post disc's rise, 0 from 48rem).
- One tile: `ITEM_TILE` / `ITEM_TILE_ON` in `menu-row.ts` for every menu icon (rail, strip,
  phone menu, side panels, Home, back); CF-ROWS-1 refuses a menu without it. The selected row
  is the card surface with `--lift-row-on` and the nav ink; its tile is filled.
- One control look in the top bar (`CONTROL_LOOK`): card, hairline, `--lift-control`; 44 px on
  phones. The search field is the pill on `--field`.
- The phone bar: 18 px top corners, the current pill, the Post disc raised by `--bar-rise`.
  Every surface pinned above the bar (the FormSection / FormLayout / PageHeader action bars, the
  shell's notices) and the page's bottom scroll padding clear the rise; SGS-7 judges.
- Turn W3: a notice pinned to the bottom of a phone screen is docked on the bar
  (`src/components/shell/notice-dock.ts`): `NOTICE_DOCK` places it from the phone strip's end
  edge (`inset-s-12`, the strip's `w-12`) to the screen's end edge with its bottom on the bar's
  top, in `Z_NOTICE` (layers.ts: above the action bar, below the bar, so the Post disc stays
  painted and tappable over it); `NOTICE_DOCK_SURFACE` squares the start-top corner, rounds the
  end-top corner by `--radius-bar`, takes `shadow-bar-up` and pads its bottom by `--bar-rise`.
  From md both are inert and each notice keeps its own place. Users: the session notices in
  app-shell.tsx and `OnDemandNotice`'s own region (a `NoticeOutlet` copy keeps its card look).
  CF-DOCK-1 (`scripts/conformance/notice-dock.test.ts`) refuses a fixed surface placed from
  `--bottom-bar` outside the constant (the phone menu, its strip and scrim are allowlisted) and
  ties the strip's width to the dock's inset (NDK-4); turn T1: a live notice (`role="status"` /
  `"alert"`, `aria-live`) whose own class is fixed and pinned to the bottom below md without
  NOTICE_DOCK is refused too, whatever its bottom is measured from (NDK-5); SP-8 (e2e/auth-signout.spec.ts) judges the
  placement at 360 in both themes and both languages.
- One "chosen" lift: the chosen filter pill takes `shadow-tile-on`.

## One Sage band look and the location track (turn SAGE-S2, D260, spec §4)

- `band-row.ts` owns `BAND_LOOK`: every panel tabs row, panel header, breadcrumb and
  location row takes `bg-band text-band-label shadow-groove`; the containing sub-band
  takes `bg-band band-drop` (the theme’s `--lift-subband`). `BAND_ROW` sets 44 px for touch and 40 px with a fine pointer from 768 px (D258; INC-1391, DEC-536); a band segment keeps its 28 px box with a hit area reaching the row's edges.
- CF-BAND-1 (`scripts/conformance/shell-bands.test.ts`) retains its height cases and
  adds the look census: a band's own surface, border or shadow, a missing shared look,
  and a second look source are refused, including planted bypasses.
- The panel header's label takes the shared heading style; its switch control is unchanged.
  Location captions keep their words at 12 px on phones and 13 px otherwise.
- One pressed-in track (`--track`, `--lift-track`, `--radius-track`) holds the decorative
  map pin and all picker segments. It is 34 px with 3 px padding; each segment is 28 px,
  with `--radius-segment`, 5 / 10 px horizontal padding, 12 / 13 px text, weight 500 and
  a 13 px muted chevron. Only the deepest chosen segment is raised on `--card` with
  `--lift-segment`, `--nav-ink` and semibold. `CutText` and `useLabelRoom` retain the
  one-line name priority. Dropdowns, PlaceNotice and read-state captions are unchanged.
- `ActionMessage` clears the phone bar through `--bar-rise`, not its own offset.
- D261: adjacent rows meet at zero gap, with only their groove at each boundary. One
  location visibility observer transfers the last-row drop from location to the sticky
  sub-band after location scrolls beneath it; row positions and sticky behavior stay.
- Panel tabs and the phone bar read `CURRENT_PILL` from `band-row.ts`: `--nav-pill`,
  `--lift-pill`, `--nav-ink`. The obsolete `--nav-active` token is retired.
- INC-1023: the track and its pickers retain their intrinsic minimum name width so
  `useLabelRoom` detects pressure and hides the caption before sacrificing name heads.
- SGB-1…5 check the four bands, track geometry and the deepest scratch chain at 360 px
  in English and Amharic, both modes. The exact Tailwind empty-shadow-layer probe lives
  in `e2e/helpers/shadows.ts`, shared with SGS. BND-E1…4 remain unchanged.

## The AppShell slot model

`src/components/app-shell.tsx` is the ONE shell:

```text
+--------------------------------------------------+
| header  (logo | search | panels | lang | account) |
+---------+----------------------------------------+
| rail    | body (route outlet / panel placeholder) |
+---------+----------------------------------------+
| footer  (link columns, language, copyright)       |
+--------------------------------------------------+
```

Same skeleton at every breakpoint. Below `md` the persistent rail becomes a
48px icon strip. Its top-bar control widens that strip in place to 256px, showing
the same rows with their names on one line; there is no logo block or panel switcher.
A tap outside, the close control or Escape shrinks it back. The current item stays
highlighted in both forms, while tapping a strip icon navigates directly. Mobile-first at 360px; all controls ≥ 44px;
logical properties only (`ps-*`, `pe-*`, `me-*`, `text-start`).

## Motif rule

See `docs/features/panels.md`. In short: religiously neutral tibeb geometry
only, and it appears in exactly two places — logo, spinner (the feed empty state was retired by D215).

## Verified posture (2026-08-04)

Mobile (360 primary, 768, 1280): no horizontal overflow on `/` or the feed at any
of the three widths; every visible button and link ≥ 44px; no text under 11px; the
rail is a drawer below `md` and persistent above; the feed grid reflows 1→2→3→4
without clipping. All five are `shell.spec` assertions, not claims.

Performance: no web font since DEC-262 (Foundations turn 33) — the two render-blocking
font stylesheets and about 87 KB of Latin fonts (281 KB with the Ethiopic weights on
an Amharic ad page, turn 23's lab) left every page.
Listing cards reserve a fixed `aspect-4/3` box, so the loading→empty/error
transition costs no layout shift; when the photo strip lands the image goes in that
box `loading="lazy"` with explicit dimensions. The marketplace module graph is 28
modules and contains no chart, map or 3D library — enforced by
`scripts/check-marketplace-imports.mjs` in CI. No background image, no gradient (until
turn S4's satin ribbon and tier flag, below).

Security: the feed is strictly read-only — it filters `status = 'active'` on top of
the table's public-read RLS policy rather than in place of it, and no write call
exists in any feed or card module. The browser holds the publishable key only. The
search control is inert and builds no query. The admin panel is hidden by an
`isAdmin` flag that is UI convenience only; per law F3 its routes and data reads
must carry server-side RLS/RBAC when their bodies are built. Nothing admin-scoped is
fetched today.

## Layout revision (2026-08-04)

### Surface law: cool slate only

The palette census found the warm/cream leak was structural, not cosmetic: the
gold hue sat on `--accent`, and `--accent` is what shadcn hovers, dropdown
highlights, muted panels and sidebar selection all resolve to — so a token
intended for one badge tinted the whole interface warm.

The fix separates the two jobs:

- `--accent` / `--accent-foreground` are now **cool-slate neutral**, and every
  generic hover, highlight and inactive surface uses them.
- `--gold` / `--gold-foreground` are new, dedicated tokens with exactly **three**
  sanctioned placements: the dot inside the logo mark, the Featured badge on a
  listing card, and the invite card on the listings pages (DEC-169, the
  operator's choice of 2026-10-09; two until then). Nothing else may consume them.

Selection emphasis is GREEN (`--sidebar-accent`), never a cream tint. There are
no warm surfaces left in `src/styles.css`.

### The corner-block grid

Tablet and desktop (`md` and up) are one CSS grid, not nested flex rows:

```text
+----------------+-------------------------------------+
| logo cell      | top bar                             |  row 1 (fixed height)
+----------------+-------------------------------------+
| rail           | content (breadcrumbs + body)        |  row 2 (1fr)
+----------------+-------------------------------------+
| footer (spans both columns)                          |  row 3
+------------------------------------------------------+
```

The logo cell and the rail share column 1, so the sidebar edge is a single
continuous hairline and the logo block sits exactly above the rail — asserted
numerically in `shell.spec` (same x, same width, bar starts where the cell
ends). Below `md` the grid collapses to one column, the logo moves into the top
bar, and the rail becomes the drawer.

**Top-bar height rule:** the bar carries no height of its own from `md` up
(`md:h-full`); it FILLS grid row 1 (3.5rem), so its top and bottom edges are the
logo cell's by construction — one clean aligned top band, asserted numerically
in `shell.spec`. On phones there is no grid row to fill and the bar is its own
compact 3.25rem, fixed while the page scrolls.

### Logo lockup FIT rule

"MARKETPLACE" renders exactly as wide as "ethio.com" above it, at any size. The
lockup is a flex column (both lines share the wider line's measured width) and
the sub-line is a flex row of individual letters with `justify-between`, so the
browser computes the tracking. There is no letter-spacing constant to drift.
Below `sm` the top bar shows the mark alone — 360px has no room for the
two-line lockup beside five controls.

### Minimal top bar

Every item is icon-sized or compact: search is an icon that expands into an
inline field (and collapses on blur or Escape), the language switcher renders
short codes with the full language name as its accessible name, and the theme
toggle and account control are icon buttons. Breadcrumbs deliberately live on
the content's top line, not in the bar. All controls keep the 44px floor.

### Dark mode

`src/providers/theme-provider.tsx` owns the mode; the toggle only calls it.
`THEME_INIT_SCRIPT` runs in `<head>` before the body paints, so `data-mode` and
the `.dark` class are already correct on the first frame — there is no flash of
the wrong theme, and the choice survives a reload (asserted in `shell.spec`).
The script's three values (the theme names, the default theme, the storage key)
enter its text through `scriptLiteral` (`src/lib/script-literal.ts`, housekeeping
turn 4), which no value can break out of (TP-4 plants a `</script>` theme name);
`scripts/conformance/script-text.test.ts` (CF-SCRIPT-3, CF-SCRIPT-4) holds every
inline script and style text under `src/` to the builder or a literal.

### Nested rail submenus

One recursive `RailRow` renders every rail node at any depth: a node with
children becomes an expand/collapse submenu (`ui/collapsible`), a node without
children is a leaf row. Depth adds start-padding only, so the 44px target and
the 360px fit hold all the way down. Admin's former flat sections are now
parent items with `children`; a parent whose every child is permission-filtered
away disappears entirely rather than leaving an empty heading. Law F3 is
untouched — this shapes UI, it does not authorize anything.

Marketplace categories use the same renderer but stay one level deep until the
category-children read lands with its own feature.

### Bundle budget

`scripts/check-bundle-size.mjs` (CI job `bundle-budget`) measures the gzipped
first-paint JS and CSS and fails over a declared ceiling — currently 320 KiB JS
/ 40 KiB CSS, against a measured 149.8 KiB / 12.8 KiB. It complements the
weight guard: that one catches a banned library, this one catches a hundred
small additions doing the same damage. The ceiling is a ratchet — raising it is
a deliberate commit that says why.

What it measures (INC-556, DEC-176, bundle 11 turn C8): the build emits no HTML,
so the guard used to count the chunks whose file name starts with client, entry,
index, main or styles — 231.0 KiB at turn C8's base, while the entry chunk's
static import closure was 309.6 KiB, and the figure moved by 57 KiB whenever the
bundler named a shared chunk "client-…". JS is now the entry chunk's static
import closure (`scripts/bundle-closure.mjs`: every chunk reached through
`import … from "./x.js"` and `import "./x.js"`; a dynamic `import("./x.js")` is
left out; BC-1..BC-4 in `scripts/bundle-closure.test.ts`); CSS keeps the name
rule. The ceiling stays 320 KiB: the operator kept it on 2026-10-12 (D144, G52).

## The vertical stack (final layout refinement, 2026-08-04)

The shell renders five bands, top to bottom, inside the preserved corner-block
grid (logo cell = rail width × top-bar height, one continuous sidebar hairline):

```text
1. TOP BAR       wordmark · search · language · theme · account/sign-in
2. PANEL TABS    signed-in AND >1 panel only — absent entirely when logged out
3. LOCATION ROW  cascading country → region → city (→ sub-city when seeded)
4. BREADCRUMBS   Home › panel › category path — every segment clickable
5. BODY
```

Bands 2–4 live in the content column (right of the rail) on desktop and stack
full-width on mobile. **Spacing rule:** every band is a flat full-width strip
whose only separator is its own `border-b` hairline, so the gap above a band
equals the gap below it _by construction_ — there is no vertical padding to
drift out of symmetry, and a band that renders nothing collapses to zero.

### The `md` rule (768px) — phones minimize, nothing else does

ONE breakpoint governs both the sidebar collapse and the top-bar minimization:
`md` (768px). Tablets are NOT phones.

- **`md` and up** (tablets ~768px, desktops): persistent sidebar + FULL top-bar
  controls — a real search FIELD with its placeholder text, three quarters of the band's free space up to 42rem, centred and proportional to the screen (bundle 21 turn 9), the language control
  reading the language NAME ("English"), and a labelled account control /
  "Sign in" button. No bare icon a non-technical user has to decode. Verified to
  fit with zero horizontal overflow at exactly 768px.
- **Below `md`** (phones only): a 48px icon strip shares the collapsed rail’s
  rows and widens in place to a 256px named menu from the top bar. The 52px bar, strip and
  tabs/breadcrumb band stay while the page scrolls; search opens a row over the page below the bar, from the strip's edge to the screen's edge, as the page (bundle 21 turn 9). Only this size minimizes the bar.
  `PHONE_STRIP=false` restores the header menu button and removes the strip offset.
  A phone never widens the page (bundle 21 turns 10/12, INC-743): the shell's wrapper clips horizontal overflow (html hidden, body clip — turn 12; Safari's handling of a root clip is not assumed), person- and catalogue-written text breaks inside its box (wrap-anywhere on the ad and the listing card), and the breadcrumb stays one line, cutting its last crumb. The trail's nav is min-w-0, so its last crumb truncates (INC-745). The footer's "Buy and sell" is centred under the wordmark from 768 px (bundle 21 turn 13). Below 768 px every text field is at least 16 px — one unlayered rule in styles.css, so iPhone Safari never zooms into a field (INC-747, bundle 21 turn 14).

- **Top bar** is minimal and evenly distributed at 360px, full at `md`+. On
  phones search is an icon that opens a row below the bar beside the strip (room for
  long queries) rather than a cramped in-bar field. The panel dropdown is gone.
- **Panel tabs** (`shell/panel-tabs.tsx`) use the locked green for emphasis
  (underline + text). Mobile users switch panels through the bottom bar; the
  opened menu shows only the active panel's rows.
- **Language** is ONE affordance at every width, in two presentations: `EN ▾` on
  phones, `English ▾` (the language NAME) from `md` up. Its menu lists every
  language including the current one, ticked.
- **Location row** shows the resolved area EXACTLY ONCE. The area label carries
  the current selection; the cascade dropdown that holds that same node reads as
  its LEVEL name ("City") instead of repeating the city, so no name appears
  twice in the row. Filtering itself stays stubbed (location-scoping.md).
- **Breadcrumb root** is "Home", and Home IS the marketplace feed — there is no
  separate home page. Clicking it from any panel returns to the unfiltered
  Marketplace feed: it sets the active panel back to `marketplace` AND clears the
  category filter. The panel TAB stays labelled "Marketplace".
- **Logo**: the two-line lockup's sub-line gap is reduced to a hairline and the
  FIT rule (MARKETPLACE exactly as wide as ethio.com) still holds. The mobile
  bar uses the new `wordmark` variant (mark + "ethio.com"); `icon` stays
  reserved for the collapsed rail.
- **Spinner** is SELF-DRAWING: the diamond's outline sweeps and loops. Under
  `prefers-reduced-motion` it holds fully drawn and static — never a spin.
- **Footer**: an explicit `grid-cols-3` — exactly equal thirds, not `flex-1`
  guesses — centred as a group and centred within each column, with the row
  stack pulled together (`-my-1` per row, roughly half the previous height)
  while every link's own box stays a 44px tap target. © row centred below.
- **Rail rows** are visually tighter (row gap 0.5, tighter headings) while the
  44px tap target is untouched.

No new colour was introduced: cool slate + green, gold only on the logo dot and
the Featured badge. No background image, no gradient (until turn S4's satin ribbon and
tier flag, below).

## Stabilization notes (2026-08-05)

- Expandable search positions with the real logical utilities `start-*` / `end-*`.
  `inset-inline-start-*` is not a Tailwind class and silently emitted nothing,
  which caused the 360px overflow recorded as INC-037.
- The signed-in identity renders in two places (top-bar trigger, account-menu
  label). The menu label carries `data-testid="account-menu-identity"` so tests
  assert one deterministic element.

## Layout polish round 2 (2026-08-05)

- Feed body is centred with EQUAL left/right gutters (INC-044); the empty-state
  card is centred inside it.
- The desktop wordmark follows the rail: corner cell when expanded, top bar
  (after the collapse toggle, before search) when collapsed (INC-045). Placement
  keys off `html[data-rail]`, so it never flashes and never renders twice.
- Exactly ONE sidebar affordance per breakpoint: strip menu below `md`, collapse
  toggle at `md`+ (INC-046).
- Footer link rows are tighter; anchors keep their 44px tap boxes (INC-047).

The bar search field is width-capped per breakpoint so it can never grow into the
language/theme/account cluster (768/1024/1280 all lay out clean, nothing clipped). When the
desktop rail is collapsed the top bar carries the two-line lockup WITHOUT the mark — the
corner cell already shows the icon — so the brand is present exactly once, in one form, in
every rail state. Footer links keep a 44px touch box under a visually tight row rhythm.

### Band 3 is conditional (2026-08-05)

The location row shares the body's `activePanel === "marketplace"` gate, so the
vertical stack collapses that band entirely on non-marketplace panels
(INC-052). Location filtering itself remains stubbed.

## Conflicting utility classes must go through cn() (INC-055)

Shared class constants (e.g. `ICON_BUTTON`) already set a display utility. Appending
another one as a raw template string leaves both in the class list and lets the CSS
cascade decide — which is how the rail-collapse toggle leaked onto phones. Compose such
class strings with `cn()`/twMerge so the last display utility deterministically wins.

### Top bar alignment (INC-059)

The right-hand cluster (language, theme, account/sign-in) carries `md:ms-auto` so it sits
flush against the bar's right edge at md+; the search field stays left of centre with its
per-breakpoint width cap.

## The size rule (bundle 9, Part B)

A control a finger may press is 44 px on its short side, 36 px with a mouse: `size-11 md:pointer-fine:size-9` (square) or `h-11 md:pointer-fine:h-9` (field, text button); below md always 44 px.

## The phone bottom bar (bundle 9, Part C2b)

Below `md` (768 px) a fixed bottom bar (`bottom-bar`) holds the most-used destinations — at most five, Post emphasised in a filled circle, nothing appearing twice on a phone. Signed in: Home · My listings · Post · Account. Signed out: Home · Post · Sign in. An admin sees the same four and reaches Admin through the drawer's panel switcher. The bar renders nothing while the session is read. The posting wizard ("/post" and "/post/…") has no exception (C2e; INC-499's first fix withdrawn by the operator): it keeps the strip and the bottom bar like every page, and its Back/Next bar sits just above the bottom bar (`inset-block-end: var(--bottom-bar)`; static from `md`), the bottom bar carrying the safe area. The panel tabs and top-bar Sign in link show from `md` only; the signed-in account picture and its menu show at the top right at every width, with Sign out last in that menu.

### Bundle 9 C2c — reviewed phone frame

Below 768px one top-bar menu control sits above the 48px strip and toggles the drawer. The strip holds only its section items: Home, Post and Sign out are not duplicated there. Rows share the available height at 28–44px; scrolling is permitted when the actual category census cannot fit at the 28px minimum (operator ruling). Admin appears after Account in the bottom bar for admins. The account menu remains at the top right at every width and owns Sign out. The footer paints behind both bars and its content starts beside the strip with balanced 16px content padding (operator ruling). Location controls share one 32px line with full selected names exposed accessibly. Every password field has an inline-end eye toggle and retains its input/form contract. The category step's two "Used before" choices also stay on one line; long names truncate visually while their full names remain accessible.

Bundle 21 turn 17 (INC-755): below 768px the rail's lists (strip and drawer) fill when their rows fit and scroll when they do not — the compact branches size by flex, never by h-full/min-h-0 — so a row is never shorter than 32px and rows never overlap; RL-1 proves it on the Admin and Account panels.

### Three widths, one frame rule each (bundle 9 C2g/C2h)

Bundle 21: one ☰ per width in the top-left corner (D115, D117), the logo after it over the menu’s labels; folded, the logo with its mark moves into the bar. Search is centred (D111); tables switch on the space they have (`tbl-md`). D204 supersedes the historical width rules below: from 768 the rail is open by default (224 px to 1023, 256 px from 1024), or 64 px when folded; only phones use the overlay.

- Below 768 px: the strip, the bottom bar and the » / « in-place menu.
- 768–1023 px: the icon rail (64 px, tooltips), the same » / « menu (the rail's content with names, no foot band), the tabs at the top.
- From 1024 px: the rail with its stored choice and the collapse toggle.
- The frame is chosen by width alone (`rail-icons` custom variant, width media queries); the width walk in e2e/phone-frame.spec.ts is the guard.
- Selected look: `--nav-active` (primary at 15 % light / 22 % dark) — the bottom bar's pill (`bottom-bar-pill`) and the same tint on the current row of every menu.

## Cut names

D104: `CutText` is one inline grid holding three overlapping cells: one visible element with the whole name (so the accessible name and textContent stay whole and are read once) that ellipsizes when cut, and two unpainted, `aria-hidden` size-setters whose CSS-generated content sets the column's smallest width (the first five graphemes and "…"; a name of at most seven stays whole, for its short form can be drawn wider than it — INC-2040) and widest width (the whole name, breakable anywhere). D105: `useLabelRoom` measures only the row after layout; when names need the room, a row's optional parts step aside in order — first its visible caption (`sr-only`), then its arrows (`hidden`, the location row's `[data-row-arrow]`) — and return when space comes back; the admin/dev census is deferred to Part D's shared table/card blocks.

## Focus ring

Action-control rings show after keyboard input only; `installInputModality` records the last capture-phase pointer or keyboard input as `html[data-input]`, installed after hydration and removed at cleanup. No marker is written before input; text inputs, textareas and native selects are excluded from the pointer-only rule because their ring marks the typing location, and focus restoration itself is unchanged.

## The agreed look (bundle 11 V2; D132)

The operator chose the boards' look for every page (2026-10-11): the page tone **cool grey** (`--background` `#F3F5F8`, was `#F6F7F9`; foreground on it 14.48:1, muted text 7.35:1), the depth **Soft**, pills for every badge. Soft depth is four tokens: `shadow-card` (a hairline and a short soft drop: `0 1px 2px` at 6 % and `0 3px 10px` at 7 %) on cards and the table's card; `shadow-tile` (a hairline and a bottom edge) on every white tile — an outline button, a toolbar icon, the pager's arrows; `shadow-button` (a firmer bottom edge and a drop) on a filled button; `shadow-sheet` (an upward drop) on a bottom sheet. An outline button and a native select are white (`bg-card`), so they read as tiles on the grey page. A badge is a pill (`rounded-full`); `TipBadge`'s tones are drawn soft — a live state green (`success`), a stopping state red (`danger`), a classification grey (`neutral`) — with `data-tone` unchanged. The table blocks are in docs/features/display-primitives.md ("The agreed tables").

## Look B — soft surfaces (bundle 21, D135)

The phone footer hides its brand block below 768 and follows one 28-px row rhythm, with compact padding (the operator, 2026-10-18 14:38 local). Footer items keep their 44-px targets.

Cards take `CARD_SURFACE` (`rounded-card`, 12-px corners; `bg-card`; `shadow-card`), never a 1-px border. State borders (destructive, gold, focus rings and dashed placeholders) go on top. The `--lift-*` shadows are defined in `:root` and `.dark`; dark mode keeps a faint ring to separate surfaces.

The top band and place row lift by shadow; the breadcrumb and panel-tab rows part by the faint `--neutral-soft` line. Panel tabs are pills sized to their labels and shrink to fit. The rail and phone strip use a side shadow. The bottom bar has 16-px top corners and the short Post label (D97). The footer spans the page with its brand block and three equal link columns (D116), without How it works. The look law in `src/look-law.test.ts` guards the card class across all non-primitive surfaces.

## Open lists of choices (D264, turn F)

Every list of choices that opens from a control (the language, account, location and panel menus, the row actions, the currency and phone-code pickers) takes its rows and panel from `menu-row.ts`: rows are 44 px to tap on a phone or any coarse pointer and 40 px with a 10 px radius from md on a fine pointer, one line each; the current radio row takes the nav pill from its checked state (`data-[state=checked]`), heard through `aria-checked`, with its tick in the nav ink; the current item of a set that is not a choice (the Promote sheet's current level, P-2 (c) c2a) takes `LIST_ROW_CURRENT` with `aria-current` on the same element (CF-LIST-1 refuses the class alone, CL-12); picker options keep `aria-selected`; the panel opens against its control's edge, at least as wide, with a fade and a 2 px slide and never a zoom, on the popover surface (14 px radius, 6 px padding, the menu shadow whose first layer is its ring). The control shows its open state with `OPEN_CONTROL`. Native selects keep the device's own list (CF-LIST-1 allowlist, until Sage S6).

Turn F3: the searchable picker owns horizontal placement and width: logical start first, logical end when start crosses the 16 px viewport gutter, at least the anchor width and at most the available viewport room. Its placement hook applies `OPEN_CONTROL` to its control; row actions read the same constant. No consumer sets a picker panel’s width or side (CF-LIST-1, CL-7).

## Dark cards: the D262 choice (turn B1, DEC-314)

The operator's note (D262): a dark card barely differed from the page (#1A221E on #121815, 1.11 : 1;
its #26302B ring 1.32 : 1). Three candidate sets sit on /dev/style ("Dark cards: pick one"), each a
`.dark [data-card-candidate]` block in styles.css setting `--card`, the two tier fills, the
`--lift-card` edge ring (and `--shadow-card`, re-resolved inside the box). `.dark` carries **B**
until the operator picks; the pick lands as a one-line token change (B2). The no-photo well is
#303C35 in every candidate. e2e/dark-cards.spec.ts measures each in the page (DCC-1: surface
≥ 1.25, plain-card edge ≥ 1.8, text ≥ 4.5) and proves the live dark card equals B (DCC-2).

| Set | Card    | Edge    | Premium | Featured | surface / edge / text (in-page) |
| --- | ------- | ------- | ------- | -------- | ------------------------------- |
| A   | #232E28 | #3A4740 | #33291A | #1F3329  | 1.28 / 1.85 / 11.58             |
| B   | #25302A | #3E4B44 | #382D1C | #22362C  | 1.32 / 1.97 / 11.26             |
| C   | #28342E | #42504A | #3A2F1D | #243A2F  | 1.39 / 2.12 / 10.67             |

## An open list stays in sight (D267, turns F4a and F4a-2)

`src/lib/visible-area.ts` is the one reader of the visible area: the bottom edge of the `data-chrome="top"` markers (the bands) and the top edge of the `data-chrome="bottom"` markers (the phone bottom bar, the form's action bar), else `scroll-padding-top`; 8 px margin. The searchable picker places its list with `placeList`: down when it fits; when the room below is short and the page can scroll, it scrolls the control up first and opens down after the scroll ends (instant under reduced motion); the larger side only when the page cannot scroll. Its height is bounded by `--picker-max-height`; the rows scroll in `LIST_SCROLLER`, never a consumer's own height (CL-10). Once placed, the panel carries `data-settled="true"` (F4b): a test measures an open picker list only after that mark. The facade's menus and the popover read `collisionPaddingNow()` on open. CF-AREA-1 judges.

## A list's parts (D268, turn F4b)

Beyond its rows and panel, every list's parts come from menu-row.ts: `LIST_LABEL` (a non-interactive header row on the row's padding, muted ink, semibold `text-sm`, cut by CutText), `LIST_SEPARATOR` (the one hairline rule) and `LIST_ICON` (`size-4 shrink-0` in the row's own ink, spaced by the row's gap only). The facade's `DropdownMenuLabel` and `DropdownMenuSeparator` read them, and `DropdownMenuIcon` (a slot) applies `LIST_ICON` to the consumer's glyph. CF-LIST-1 rules 8 and 9 refuse a label's or separator's own class and a row icon's own size, margin or colour. The S6 dialog parts reuse these constants.

## Sage S3 (turn B2)

- Dark card C live (#28342E card, #42504A edge, #3A2F1D / #243A2F tier fills).
- Feed heading 21/25/30 px, 800, -0.9 px, place in primary, one line via ONE_LINE_SLOT. The everywhere heading is the same slot. At 360, Ge'ez is judged at the runner's width times max(1, 1.22 / the runner's ratio to Noto); the recorded Noto width of the calibration string is 907px at 100px (the measured Kefa/Noto maximum on the heading was 1.212). Latin is the runner's own font. A runner with no Ethiopic face stops. The bottom bar's seller item is panel.myListingsShort; the panel's name stays panel.myListings. The bar's seller label is "My listing" / «የኔ አድስ» (D273).
- Card body 13/14/14 px (compact 8/9 tablet, 6/7 phone); price 16/13/12 bold; Negotiable pill success-soft + success ink, 11 px semibold; place line divider (rule) with 9/6 px top, leaf ink (Featured: its own ink, D269); empty well photo-empty with a bottom rule.

## The press (turn C1, D263/D270, DEC-317)

- A press is the raised look, never a darkening: src/lib/press.ts marks `data-pressed` at pointerdown or Enter/Space and clears it on release, cancel, keyup, scroll, a 10 px move, or focus leaving the pressed element. Disabled elements are never marked.
- PRESSED (menu-row.ts): row → card + lift-row-on + nav ink; list → nav pill + nav ink; segment/tab → card + lift-segment + nav ink; button and top-bar control → lift-row-on; card → lift-row-on on the card; a plain link → the nav pill behind its text (styles.css base layer).
- On at once, off within 120 ms; no transition under reduced motion; only shadow, fill and ink change.
- Turn C2: only the release fades — press.ts leaves `data-released` on the released element for 160 ms and PRESS_MOTION is keyed on it, so a current mark that moves for any other reason changes at once; a new press ends every earlier fade. The bottom bar takes PRESSED.bar / PRESSED.barIcon (the icon's current pill); the top bar's ☰ and search-close buttons take PRESSED.button.
- Turn S6-1 (stop 4): PRESS_MOTION switches every transition off while `data-pressed` is on (`data-[pressed]:transition-none`; PRESSED.cardLink likewise), so a pressable's own hover transition (Button's and BreadcrumbLink's transition-colors, Tabs' transition-all) never fades the press in. PR-U9 (src/lib/press.test.ts) pins it.

## The chosen item and the tap tick (turn C2, D263/D271/D272, DEC-317)

- A menu item's current mark and `aria-current` read `useMenuAt()` (use-shown-pathname.ts, over menuAtOf in menu-current.ts): the router's location while a navigation is pending, else the shown page. The frame (panel, bands, breadcrumbs) stays on useShownPathname (INC-581). A superseded choice brings the old mark back by itself.
- The bottom bar marks its items by isCurrentAt on that place, signed in or out (BAR_PATHS): Home on "/" and every /c/ page, Sign in on /auth, My listings, Account (/account, /settings) and Admin on theirs.
- The tap tick: press.ts, on a click that followed a touch, on TICKABLE (buttons and the tappable roles, or a primitive's `data-tick`: menu rows, breadcrumb segments, bottom-bar items); plain links and cards never; `navigator.vibrate(10)`. The device's choice is /settings → "This device" → "Vibrate on tap" (on by default, browser storage). The tick is Android's only (turn T1, D277, INC-1032): W3's iPhone path (a hidden switch checkbox clicked through its label) never ticked — since WebKit fc1ef83 (iOS 26.5 and later) a label clicked by script forwards an untrusted click and a switch's haptic plays only for a trusted one — and it is gone. Settings shows "This device" only where the browser can vibrate (`canTapTick`, press.ts): the server draws none and a device that can vibrate adds it after hydration, as the page's last section, so nothing above it moves. PR-U11 (no vibrate: nothing ticks, no element is made) and PS-8 (no vibrate: no row) judge.
- Turn W3: the panel tabs' current mark follows the press too — `panelAt(useMenuAt().pathname, panelChoice)` (menu-current.ts), the chosen page's panel or the shell's chosen panel; the shell's `activePanel` (the frame) stays on the shown page. PS-7 (e2e/press.spec.ts) judges it at 768 and 1280. Turn T1 (W3's K2): the panel switcher's checked panel (panel-header.tsx, its radio group's value) reads the same `panelAt`, while its heading keeps naming the panel shown; PS-9 judges it.
- CF-PRESS-1 rules 3 (the mark reads useMenuAt; a frame read says `// frame: INC-581`; turn W3: `aria-selected` marks are read too, panel-tabs.tsx is a menu file, and a mark read from `activePanel` is refused — PRP-9; turn T1: panel-header.tsx is a menu file, its radio group's `value` and `aria-checked` marks are read — PRP-11; turn T1: a mark is followed through a multi-line const, a chain of consts and a helper's body — PRP-10) and 4 (vibrate only in press.ts; turn T1, INC-1032: no switch checkbox anywhere, press.ts included — PRP-7).

## Dialog anatomy (INC-1146, DEC-418/419/420)

One anatomy serves dialogs, alerts, sheets and toolbar panels. The primitive variants and
`dialog-look.ts` own the frame, scrim, radius, size, layer and phone placement; the anatomy's
surfaces live in `dialog-parts-look.ts` with the on-demand implementation. A banded frame has
no padding or scrolling of its own at any placement: on a phone the bottom inset (the safe
area) is its last band's, never the frame's. The existing unbanded primitive remains
available for specimens; the step-up dialog is on the anatomy (cursor-bundle-3).

### Parts and consumers

- `PanelHeader`: the card-surface header band with the title, description and optional icon
  tile. A question takes the confirm tone; a warning takes the danger tone.
- `PanelSubject`: one card naming what the action affects, with an optional picture and up
  to three held text lines. User-provided names and titles remain text, never markup.
- `PanelBody`: the only scroller, between the fixed header and footer. Its cue appears only
  while more content lies below and scrolls about one screen on press; it occupies no layout
  space and respects reduced motion. No children means no body band, including `null`.
  It is ONE element, the frame's own child: a block scroller that starts at its content's
  height (`grow`, never `flex-1`) and shrinks when the frame's height limit binds, with its
  content in one inner column that carries the top and bottom inset. Three switches:
  `fill` (one child takes the room — a photo, a map: no scroll, no cue, no inset), `flush`
  (no inset: the content brings its own box, as the buyer's preview does) and `end` (the
  body is the frame's last band — there is no footer — and carries the bottom inset).
- `PanelFooter`: the always-visible action band, with safe-area clearance. The secondary
  action comes first and the forward action last; the forward action uses the filled look.
- `StepTrack`: the acts in a process, with earlier acts done, the current act marked, and
  later acts pending. An import has Preview and Confirm; both are done after application.
- `ActionRow`: the shared icon-and-label list row, preserving a caller's link or handler.
- `ClosedPrimary`: a closed action with its missing-answer line above the actions at every
  width. Pressing it closed marks the missing answer without sending; it is not disabled.
- `FilterRow`, `FilterText`, `FilterSelect`, `FilterDates`: shared answer rows for filter
  panels. The dates use `DateField`; column panels use the real `ColumnsList`.

Consumers import the thin parts from `dialog-parts-facade.tsx`, never `dialog-parts.tsx`.
The real parts arrive with the modal through `overlays-impl.ts` and the overlay loader.
`CategoryModal` accepts description, tone/icon, subject and footer props and draws those
parts; when neither subject nor children are supplied, it passes nothing to the body.
`ToolbarPanel` uses the same anatomy in its phone sheet and desktop popover. A late overlay
has no box in the page: its loading fallback is `null`. Share, like Report, stays mounted
from its first opening and receives `open`, so closing and opener-focus restoration finish.

The on-demand overlay implementation imports no language provider, Supabase door or query
state. Words arrive as props: the thin `PanelBody`, already running with the page's provider,
passes the translated `dialog.moreBelow` cue label to the real body.

### Laws and exceptions

- A subject shows only what its opener already holds; it does not fetch names or records.
  **The one reading subject is Screening's approval/rejection question**: the operator's
  item requires the ad's pictures. It uses the preview's existing photos hook and links
  reader, and no other read. Pending photos leave the tile empty; a failed read removes
  picture and strip; an answered empty list uses the category picture as an empty-photo ad
  card does; an answered list uses its first photo, with second and third thumbnails only
  if a second exists. Several ads use one counted card and the first three held titles.
- A red primary never receives opening focus. The shared implementation chooses a field
  or a safe control when the first control is red; the primitive retains normal focus and
  opener restoration otherwise.
- Escape closes an open picker list first, leaving its panel open for the next Escape.
  Lists place and cap within the panel body's room.
- The body alone scrolls; its cue holds zero layout space. Empty content draws no body band.
  Why the body has this one form, each proven in a real engine: behind a wrapper, or with a
  zero basis, WebKit gives the body no height in a frame that fits its content (every
  centred dialog showed 32 px of padding around hidden content); as a flex column it
  squeezes a fixed-height clipped child in Chromium (the pin map fell to its border); and
  unless it is `relative`, a screen-reader-only label inside it is laid out against the
  frame, which then has hidden room below its footer and can be scrolled off its header.
  The hint is a zero-height sticky anchor, the scroller's last child: plain, aria-hidden,
  pointer-transparent and 2rem tall, shown only while more lies below in a body at least
  5rem tall. While it shows, the body keeps its room as scroll padding, leaving 3rem clear
  (WCAG 2.2, 2.4.11; INC-1254); it has no button or press behavior.
- A frame's last band carries the bottom inset: the footer does; a body with no footer
  says `end`. The toolbar panel says it on a phone only (its desktop form is a popover).
- A change of a dialog's frame never changes its content's width: the buyer's preview
  keeps its 640 px column (the ad's own container query reads it).
- A description states what the forward action does. Exactly four accepted exceptions are
  marked beside their consumers: the guide sheet (the guide itself is its content), buyer
  preview (the complete ad is the content), photo viewer (the photo itself) and enlarged
  map (the map is the content). The pin map keeps its description (why the pin is asked)
  and its 32rem card.
- INC-1243: the posting wizard's Next remains in its existing closed/disabled form for this
  bundle, as ruled. Import's Preview also retains its own disabled rule before a file is
  chosen and while busy, its busy label and its browser test id; it is not `ClosedPrimary`.

### Cursor-owned completion

The step-up dialog (census row 52) is on the anatomy (cursor-bundle-3): a look only — its
layer, test ids, words, focus and state are as they were. The conformance kit holds the
anatomy's laws, each proven on a planted bypass: no provider, door or query import in the
on-demand overlay implementation (CF-OV-7); the real parts reached by value only by
`overlays-impl.ts` and their own unit test, every page and primitive taking the thin parts
(CF-OV-8); the body's one form (DG-8); a body with no footer after it carries the last
band's inset (`end`), a `fill` body exempt (DG-9); no vertical scroller of a consumer's own
inside a panel, read within one file (DG-10); a description for every panel, or the marked
exception (DG-11). Four laws are left to the tests and CI turn, each held today by a unit
test: red-focus safety (DP-U9, DP-U14), the empty body (DP-U19), a held-only subject
(DP-U20 and DP-U21 at the mechanism; DP-U24 at a consumer,
`src/features/admin-screening/name-checks.test.tsx`) and the list-first Escape (DP-U15,
DP-U16, DP-U17). A Lovable pull request may carry the stylesheet's limit line (DEC-425;
CF-LVB-17, CF-LVB-18) as it may carry a page's ceiling line (DEC-390): the supervisor
measures the final head and supplies the exact line.

The three look specs are `e2e/dialogs.spec.ts`, `e2e/overlays.spec.ts` and
`e2e/house-style.spec.ts`; local unit tests prove the parts and all their consumers.
DLG-E10, DLG-E11, DLG-E12 (a Filters panel in rows) and DLG-E13 (the fullest Filters panel: the date boxes, their calendars, a press on another row) run in WebKit too (`@webkit`): a tall body in a short window scrolls
alone and its last control takes the press, and every banded panel of the board keeps its
body between its header and its last band, with a height.

## The popover on demand (turn S6-3)

- The popover joins the overlay facade (register row 48): `popover.tsx` is a facade on `OverlayRoot` with `kind="popover"`; Radix's popover, its floating-ui layer and `collisionPaddingNow` live in `popover-impl.tsx`, re-exported by `overlays-impl.ts` and fetched with the other overlays. Its trigger is the consumer's own element from the first render (`aria-haspopup="dialog"`, `aria-expanded="false"` while closed); the first click is replayed on that element once the code is here, and the consumer's own click handler hears it once. A controlled `open` is passed through. `PopoverAnchor` is retired (no consumer).
- `PopoverContent` takes a variant, never a look: `list` (the default: the list surface, 288 px, 16 px padding) or `panel` (the dialog panel's padding, 320 px, bounded by the room Radix leaves, `data-dialog-panel` so its fields are pressed in).
- The toolbar panel (Filters, Columns) draws no look of its own: on a phone it is `Sheet side="bottom"` (the scrim, the grabber, the title, the close at `${testid}-close` and the notices come with it); from md it is `PopoverContent variant="panel"`. Both use the thin header, body and footer parts, including the filter/column description.
- The step-up gate's dialog lives in `src/features/auth/mfa/step-up-dialog.tsx`, fetched through `resilientLazy` on the first step-up and drawn on the top layer as before. A failed download raises the shell's notice and ends the guarded action as unavailable (SUG-2). The bundler's preload list for that import (the 56 chunks the dialog needs, 0.8 KiB) rides the gate's chunk, so a page that keeps its own dialogs pays about 0.4 KiB net, and a page whose only dialog was the gate's saves 0.6–1.1 KiB.
- CF-DIALOG-1's DG-1 also reads a part of a namespace imported from dialog-primitive outside the primitives (skipping a `modal={false}` root's subtree: the phone menu) and `PopoverContent` outside the popover's own files (DG-7).
- First paint: Radix's popover leaves every staff toolbar's first download, about 18 KiB off each of 16 pages; the popover's facade adds 0.2 KiB to the entry (211.4 → 211.6 KiB local, ceiling 212 → 213).

## The full-screen surfaces (turn S6-4)

- Dialog draws the whole screen too, so a full-screen surface gets the primitive's focus trap, Escape, scroll lock (row 77), notices (row 52) and scrim, and keeps no layer, Escape handler, focus code or body lock of its own (register rows 48 and 88).
- `variant="screen"` (`SCREEN_PANEL`): the panel is the whole screen at every width, in the page's own surface and ink, scrolling inside. The photo viewer (`photo-gallery.tsx`, `layer="viewer"`, over the ad preview when both are open) and the ad preview (`preview-sheet.tsx`, `layer="modal"`) are drawn by it, using the thin header/body parts and a banded frame whose body alone scrolls. The preview's own Close button gave way to the dialog's close (`post-preview-close`).
- `phone="full"` (`DIALOG_PHONE.full`): the whole screen below md (no radius, no lift, the safe-area inset under the footer), the panel at its size from md. The map pin dropper (`map-pin-dropper.tsx`) is `phone="full" fit="fill"`: full-screen on a phone, a 32rem card from md, with Cancel and Save in the footer part.
- Focus on a screen-sized surface (`variant="screen"` or `phone="full"`): the panel itself takes the focus when it opens, and the focus returns to the element that held it before (the opener) when it closes, even when the owner opened it without a trigger. Escape closes only the top layer: Escape on the viewer over the preview closes the viewer alone.
- The viewer's ‹ › arrows step through the photos on the photo itself, so they are the photo's own controls, not the dialog's actions; they sit on one CF-DIALOG-1 DG-4 allowlist line until 2027-05-01. The arrow keys step through the photos while the viewer has focus.
- Opening never moves the page (row 77): the place step keeps its pin line (`post-pin-position`) drawn while the pin sheet is open, and the sheet's own line is `post-pin-sheet-position`.
- Every z-index of the three surfaces comes from `layers.ts` through `DIALOG_LAYER`.
- CF-DIALOG-1's DG-2: `role="dialog"` or `"alertdialog"`, `aria-modal`, or a class list holding both `fixed` and `inset-0`, in any .ts or .tsx file outside the primitive's own files, fails. Its allowlist starts empty; the phone menu is non-modal and passes by definition.
- Proof: DLG-E8 (`e2e/dialogs.spec.ts`) opens the viewer on the ad page, the preview and the viewer over it on the review step, and the pin map on the place step, at 390 and 1440, light and dark (dark with reduced motion). It checks the top layer only closes on Escape, the focus returns to the opener, the page and the opener hold still, and no animation runs under reduced motion. `stillPage` (`e2e/helpers/ui.ts`) waits first for content that arrives late over the network.
- The opener in Safari (INC-1126, the pictures turn): the opener is the element that held the focus when the panel opened. Safari does not focus a button on a click, so where the focus sat on the page, or on the focusable box around the pressed control, the opener is the control the opening press landed on (`openerOf`, now in `src/components/ui/dialog-opener.ts`). One record, heard from the module's first evaluation (a panel drawn only while open, as the preview sheet, is opened by a press that came before it mounted), filled by a press and emptied by the next press or key, is spent by the one opening that reads it and holds no element after it; a keyboard opening is unchanged. Proof: DO-1 → DO-5 (`src/components/ui/dialog-opener.test.tsx`; jsdom, as Safari, does not focus a clicked button) and DLG-E8 in WebKit.
- Every panel gives the focus back to its opener (INC-1130, the app-fixes turn, part C; WCAG 2.4.3): the dialog, the sheet and the alert dialog alike, whatever their size and however they opened. Before, only a screen-sized panel restored its opener, and a smaller panel opened from state (Share this ad, the step-up dialog, every confirm) had no trigger for Radix to return to, so the focus fell to the page. One hook, `useOpenerFocus` (the on-demand `dialog-impl.ts`), records the opener in the panel's `onOpenAutoFocus` (before the owner's) and gives it the focus in `onCloseAutoFocus` (after the owner's); the on-demand implementations call it. It steps aside for the panel's own library trigger (the control whose `aria-controls` names the panel: Radix returns the focus to it), for an owner whose own `onCloseAutoFocus` prevented the default (the guide sheet's landing frame), and for an opener that left the page (the focus goes where it went before). The phone menu (`app-rail.tsx`) returns the focus by its own handler and is not on it; popovers, menus and tooltips have library triggers. Proof: DO-6 (a small dialog opened from state), DO-7 (the sheet and the alert), DO-8 (a library trigger left to the library) — each red on the old primitives — and DO-9 (the owner's handler wins), DO-10 (an opener that left the page), which the old code already met; DLG-E9 (`e2e/dialogs.spec.ts`, `@webkit`): Share this ad, closed by Escape and by its ✕, gives the focus back to its opener.

## One select (turn S6-2)

- Every `<select>` in src is `NativeSelect` (`src/components/ui/native-select.tsx`): the device draws the open list, and the closed control is the one component's (CF-LIST-1 refuses a `<select>` anywhere else, CL-11; register row 87).
- Two looks, chosen by `look`, never by a class that restyles the control:
  - `control` (the default): THE SIZE RULE's 44 px, 36 px on a fine pointer from md, the card surface with the input border; inside a dialog, a sheet or the filter panel it is the pressed-in field (`DIALOG_FIELD`). The admin screens' 31 selects take it; a consumer passes layout only (`w-full`, `grow`, `max-w-full`, a margin).
  - `form`: the posting form kit's look, which the step passes whole as its className (`controlClass` with its refused and soft borders, or the step's own field class); NativeSelect adds nothing of its own, so a refusal still draws its red border and ring. The posting steps' 11 selects take it.
- `SELECT_CLASS` (category-form-fields.tsx) is retired; the 21 "until SAGE-S6" select lines left choice-lists-allowlist.txt.
- The retire dialog sends a plain `null` target when the category has no listings to move (the service and hook take `string | null`; the generated uuid type omits SQL NULL, so the call passes its arguments `as never`, as report.ts does).

## Premium, Featured, the satin ribbon and the invite card (turn S4, Sage §7–§9, §13)

- **One mechanism** (register row 90): `cardLookOf(tier)` in `src/components/marketplace/card-tier.ts` gives the card its surface (`bg-tier-premium shadow-premium` / `bg-tier-featured shadow-featured`, the shadow carrying the 1.5 px frame), its place line's rule and ink, its ribbon palette and its paid look; `ListingCard` draws it on every card surface (the feed, category pages, saved ads, similar ads, the seller page). CF-TIER-1/2 refuse a tier class, a flag reference, a ribbon internal or a tier comparison anywhere else.
- **The flag** (`TierFlag`, `src/components/marketplace/tier-flag.tsx`): an SVG at the picture's top-left, 64 units long for Premium and 44 for Featured, its stars painted from `--flag-<tier>-1…3`, its fold from `--tier-<tier>-fold`, its body `--flag-body`, its drop `--flag-shade`; 1.6× on a compact phone card, 1.25× on a compact tablet card, 1× on a wide one (container queries at 11rem); mirrored in right-to-left; `role="img"` with the translated tier name. Its chunk rides card pages only (`CARD_PAGES`, CF-TIER-3 in check-bundle-size.mjs).
- **The word** (`TierWord`): 9 / 10 / 11 px, 800, upper case, 0.6 px tracking, two stars for Premium and one for Featured, at the place line's end on a wide card and on its own line on a compact one. Every compact card reserves two place lines, so a grid with a paid card and one without stand the same height (ruling 1, answer 3).
- **The satin ribbon** (`ListingRibbon`, `RibbonEnds`; `ribbon-geometry.ts`): the band's place, angle and size are unchanged (D122, INC-670). The satin runs through `--ribbon-<palette>-1…6`, spaced so the picture shows its 7 % to 92 % stops and the two dark end stops fall on the rolled caps beyond the picture's right and bottom edges (`--ribbon-<palette>-end` / `-mid`). The gloss and the shade are strips held in picture units (`SATIN_STRIPS`: 12 % and 14 % of the band at its own size) inside the text's padding, so they never lie under a letter at the 9 px floor. The palette follows the card: pearl for a regular ad (light and dark), gold for Premium, sage for Featured. The picture box no longer clips: its clip layer holds the photo and the band, and the caps sit on a copy of the drawn frame.
- **Contrast, measured in the page** (e2e/sage-tiers.spec.ts STG-2, ruling 1, answer 2): every ribbon word of every public language at its worst point under its letters' box, at 390, 834 and 1440 px, light and dark. The lowest: gold 4.551 and sage 4.552 (both at 390), pearl 7.12 (390, dark); the tier words 6.43 (Premium) and 8.04 (Featured) light, 6.97 and 6.28 dark. The 92 % stops were raised by the least lightness that passes: gold `--ribbon-gold-5` L 0.651 → 0.671, sage `--ribbon-sage-5` L 0.543 → 0.61; no 7 % stop moved.
- **The invite card** (`InviteCard`): the card's shape with a 2 px `border-gold`, its fill `--invite` (light #FFF8EC; dark the Premium tier's fill, ruling 4), the card's lift; the disc 24 / 36 / 46 px with the badge lift, the sentence 12 / 13 / 18 px (600, the display face at 700 on a wide card), the button 10 px round on a phone and 12 px from md (STG-6).
- **/dev/style** draws the real cards (a regular, a Premium and a Featured `ListingCard` and the `InviteCard`, in light and dark) for the operator's walk (ruling 1, answer 6).
- **Left for S5** (ruling 1, answer 5): the ad page's photo, the preview, the seller's own ad and the wizard draw the pearl satin with no tier palette, flag or uncut caps.

## The ad page by tier (turn S5, Sage §12, §7, §8, §13)

- **Where:** the buyer's page only (`/l/$slug`; ruling 1, answer 1). The public document carries the ad's tier (`tierOf` in card-tier.ts reads it; an unknown value is `null`), and `ListingDetail` takes it as `tier`: `null` draws the free look and no `data-tier`. Turn T1: `tier` is required, and every view of an ad passes it — the seller's own ad (`readDraft`'s `tier`), the wizard's Review preview (`useDraft` / `useEditDraft`; staff's edit reads `admin_listing_detail`), Screening's preview (`SCREENING_SELECT`'s `tier`) and staff's listing page (`tierOf(listing.tier)`). Those four draw the tier look only (tint, frames, accents, `data-tier`); the flag and the tag stay the buyer's (CF-TIER-3), and staff's page keeps its tier Badge. CF-TIER-4 (card-tiers.test.ts) refuses a `ListingDetail` or a `PreviewSheet` view literal with no tier or a literal null (CTR-6, CTR-7); LD-31, PSV-7, SF-6 and e2e/sage-ad-page.spec.ts SAP-3 judge.
- **One mechanism** (register row 90): `adPageLookOf(tier)` in card-tier.ts gives every tiered class on the page: the title box's tint and frame (`bg-tier-premium shadow-premium` / `bg-tier-featured shadow-featured`), every other box's frame on white, the accent ink (Premium `text-tier-premium-ink`, otherwise `text-primary`), Show contact's fill, ink and lift (Premium `bg-gold text-gold-foreground shadow-contact-premium`, otherwise the button's own), the Negotiable chip's tone, the key-fact chips' edge, the rules, the chosen thumbnail's edge, the Enlarge control's edge and the ribbon palette. Featured keeps the site green for every accent. The safety box keeps the card's lift and its gold edge whatever the tier.
- **The flag and the tag** (`TierFlag on="photo"`, `TierTag` in tier-flag.tsx): `/l/$slug` builds them and hands them to `ListingDetail` as slots, so the flag's chunk still rides card pages only (CF-TIER-3; the ad page is a card page). The flag sits on the main photo's top-start corner in its own measured corner (`gallery-flag`, a container of its own, so the gallery's 32rem queries still read the gallery), 1.15× on a phone and 0.72× from 32rem; the tag (the tier word with its stars on white, a 1 px tier ring) sits above the title.
- **The ribbon on the photo** (`PhotoRibbon`, listing-picture.tsx): the band clipped to the photo's 14 px corners, its rolled caps beyond the photo's end and foot and cut by no box; the palette by tier (pearl, gold, sage).
- **Radii:** the boxes 16 px on a phone and 20 px from md (`--box-radius`, re-scoped onto `--card-radius` by the article), the section bar 12 / 14 px (`--bar-radius`), the photo well 14 px (`rounded-row`, `bg-photo-empty`), the thumbnails 6 px (`--radius-thumb`) with a hairline outline when not chosen.
- **The section bar:** segmented on the band's tab look (`BAND_TAB`, `BAND_TAB_IDLE`, `BAND_TAB_CURRENT` = `CURRENT_PILL` in band-row.ts; on Premium the chosen segment takes the Premium fill and ink), no inner track padding (ruling 1, answer 4c); it sticks below the top chrome read by `watchChromeTop` (visible-area.ts, margin 0), loaded on demand once the bar shows, so the preview pages never download it; a failed download reports through `reportOnDemandFailure` and the bar keeps its CSS offset. CF-AREA-1 (VA-5, VA-6) and CF-BAND-1 judge.
- **The map well:** pressed in by an `aria-hidden`, pointer-less overlay over the still map (`listing-map-well`, the field's inset lift; ruling 1, answer 4d); Enlarge takes the control's lift.
- **Not drawn** (ruling 1, answer 4): no initials disc beside the seller's name. Show contact takes the primitive's full 48 px form (D274).
- **Tokens:** `--tier-premium-ring`, `--tier-featured-ring`, `--tier-premium-edge`, `--lift-contact-premium` (the button's bevel with a gold drop), `--lift-arrow` (the gallery's arrows on 92 % white), `--box-radius(-md)`, `--bar-radius(-md)`, light and dark (D262's token governs the dark Premium title fill; ruling 1, answer 6).
- **Measured** in e2e/sage-ad-page.spec.ts SAP-1 (390, 834 and 1440 px, light and dark, a free, a Premium and a Featured ad) and SAP-2 (Show contact's box at 390 and 1440, light, free); unit LD-25…30, GAL-11…13, SH-6, CTR-4/5, TFL-5/6, LP-12/13, NGB-1.

## Pictures — one frame-and-image rule (the pictures turn, INC-1121, DEC-371)

- **The rule** (`Picture`, `src/components/ui/picture.tsx`): every raster image drawn from an address is a FRAME the caller sizes (a class or a style: a fixed box, a 4:3 box, a slide, the picture's own ratio) with the image placed over it — `absolute inset-0 block h-full w-full` (`PICTURE_IMAGE_CLASS`) and `object-fit: cover` (crops to fill) or `contain` (whole, at its ratio, centred). The frame is `relative overflow-hidden` (`PICTURE_FRAME_CLASS`; a caller's class may place it absolutely) and carries `data-picture-frame="cover|contain"`.
- **Why:** an image sized by a percentage height in flow resolves by engine. Inside a table cell WebKit gives it its natural height: My listings' table form (1280 px and up) drew a 360 × 480 photo at 80 × 480 in an 80 × 60 frame, and a square category picture at 60 × 512, so the frame showed a sliver or the picture's empty top (INC-1121; the census's reproduction in `docs/governance/reports/pictures/`). An absolutely placed box's percentage height resolves against its containing block in every engine; the same component already fitted on the feed and the ad page.
- **A failed load** draws the empty-photo state (the `ImageOff` icon) in the frame and marks it `data-picture-failed`; a new address draws again. No address draws the same state.
- **The failed frame keeps its text alternative** (INC-1131, the app-fixes turn, part D; WCAG 1.1.1): when the picture has an `alt`, the empty-photo state's box inside the frame carries `role="img"` and the `alt` as its label (on the box, not the frame, so a caller's ribbon or badge stays readable); with an empty `alt` the picture is decorative and the state stays hidden. The state drawn for no address follows the same rule. Proof: PIC-6 (failed, with an alt) and PIC-8 (no address, with an alt), each red on the old primitive; PIC-7 (failed and decorative), which the old primitive already met.
- **ListingPicture** (`src/components/marketplace/listing-picture.tsx`) builds on it: its box, its clip layer, `frameStyle` (the cropped photo at 100 % × 100 %, a whole picture at its own ratio inside the 4:3 box) and its ribbons are unchanged; the frame and the image are `Picture`'s. Unit PIC-1…5, LP-14.
- **Every other picture** draws through `Picture`, each site's size a class on the frame: staff's photo-change and photo-review thumbnails (`h-full w-full` in their 64 × 48 box; no address, no picture), the staff photo grid (`absolute inset-0` in its 4:3 tile, the badge over it) and the Remove dialog (`aspect-[4/3] w-full max-w-64`, `contain`), the ad's gallery — the main photo (`absolute inset-0` in the 4:3 button, `contain`, `@min-[32rem]:object-top` as `imgClassName`, `srcSet`/`sizes` unchanged), the thumbnails (`h-full w-full`, `cover`) and the full-screen viewer (`absolute inset-0`, `contain`; the zoom and the double click on the image; a small photo now grows to the viewer as a large one does) — the post wizard's photo tiles (`h-24 w-full`, `cover`), the two-step sign-in QR (`h-[200px] w-[200px]`, its padding on the image), the ad's share QR (`size-48`) and a category's three pictures (`aspect-[4/3] w-40`, `aspect-[4/3] w-16`, `aspect-[40/21] w-full max-w-xs`, each `contain`). Unit PRS-1, CIG-1 and each site's own tests.
- **The guard:** `scripts/conformance/pictures.test.ts` CF-PICTURE-1…3 refuses, under `src/` outside `picture.tsx`, a JSX `img`, a library's `<X.Image>` part or a style `url(` (inline, `bg-[url(…)]`, a stylesheet); `url(#…)` (an SVG paint), a gradient and the two pixel-editing canvases (the photo editor, remove-background) are outside the definition. `scripts/conformance/pictures-allowlist.txt` is empty. The lint list `RESTRICTED_SYNTAX.picture` (`eslint.config.js`, CF-LINT-6) refuses a JSX `img` while a file is edited. The unused `AvatarImage` was removed from `src/components/ui/avatar.tsx`.
- **Bytes:** `Picture` is its own chunk (`picture.js`, 0.84 KiB gzipped, with the failed-load icon that left `listing-picture.js`, −0.27); the pages that draw pictures grew 0.5–0.9 KiB (the report's table, `docs/governance/reports/pictures.report.md`).

### Bundle 3 — address filters and dates (ruling 5)

R: INC-073 keeps the Users role and interface-strings status/flagged in the address; a named address choice overrides the kept view without changing it on arrival. One optional `addressValue` declaration field supplies that precedence, and a panel, chip or Clear choice writes the address with replacement and the kept view together; no synchronization effect copies either source.

S: Filters panels stack From and To at full-row width, each with its own label and its calendar in the content flow. A landed click on a text box, date box or switch closes the select through the rows' owner without moving content on pointer-down.

## The select in forms

One choice from a fixed or data list stays the product's native select (DEC-427). The shared
`FieldSelect` is only for several choices from data or one searchable catalogue choice: new-category
countries, the Countries dialog, new-language countries, translator languages, and the language to
add. Short fixed checkbox groups stay unchanged. `FieldSelect` keeps the control `id` separate from
the door's `field`, reports blank required answers to `Field`'s gate, and carries its refusal marks.
It reads the shared words once; loading and failure use the form's own words on a closed line.
`SelectList` owns both the form and Filters list: choices open in flow under the line, long lists
show search and use `FLOW_LIST_SCROLLER`, and Escape returns focus to the line. Only the form line
shows an uncut count after the cut chosen names when several are chosen; Filters retain their chips
and badge. The board's form includes one and several choices, with long and short lists.
The closed line, its count and its limit note ride the page; the open list — the search box, the
rows and the keys, `src/components/select-list-body.tsx` — is fetched on intent (hover, focus or
press of the line) through `src/components/select-list-loader.ts`, and the Filters body starts that
fetch as it mounts (register rows 48 and 52).

## Panel footers — actions only (Bundle 5, INC-1265)

`PanelFooter` holds buttons and acting links only; explanatory text, alerts and staff
content belong in the scrolling body. `PreviewSheet` accepts an optional `staff` body
slot after the buyer preview: Screening keeps its permission-gated photo grid and held
note there, with Edit, Approve, Reject and the acting listing link in the footer.
Step-review passes no staff slot. Photo reads show `common.loading` with `aria-busy`,
or `common.loadFailed` and `common.retry` to refetch; a successful empty read stays
empty. Country-scoped and category-attribute autosave notes, and impersonation errors,
remain in the body. The photo gallery thumbnail strip is the named footer exception;
auth step-up remains actions-only and unchanged. FormLayout's wizard bar and
ChartFrame's labels are not panel footers. The board places Filters beside Columns
and includes a long staff-body preview with only actions in its footer.
