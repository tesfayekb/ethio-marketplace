# 9-1 — the feed holds its box, logical directions, unused primitives

Base: lovable/next = dev 6f184c0ea (HEAD is 6f184c0ea; the sandbox's edit/<id> name is not a stop). CI evidence not read in plan mode.

## Part 1 — INC-945: the feed's fallback holds the cards' shape

Today: `src/routes/index.tsx:26-34` and `src/routes/c.$slug.tsx:32-40` each draw `<div className="flex justify-center py-12"><Spinner label={t("feed.loading")} /></div>`.

New file `src/components/marketplace/feed-fallback.tsx` (`FeedFallback`), used by both routes in place of that div.
- Wrapper `section` with `role="status"` and a `sr-only` `feed.loading` label (the spinner's words; no new string). The skeleton cards are `aria-hidden`.
- Grid: the feed's own class, `grid auto-rows-fr grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-4 lg:grid-cols-5` (feed.tsx:287), with `mt-6 first:mt-0` like the section. The feed draws no heading over its first section for the chosen place, so the fallback draws none.
- One row of skeleton cards: 3 cards at 360, 4 at 768 (sm), 5 at 1280 (lg). Five `li`s are drawn; the 4th is `hidden sm:block` and the 5th is `hidden lg:block`, so there is exactly one row at every width.
- Card shape, from listing-card.tsx and listing-picture.tsx:
  - `CARD_SURFACE` plus `@container flex h-full flex-col`.
  - Picture: `aspect-4/3 w-full bg-photo-empty rounded-t-card border-b border-card-rule` (listing-picture.tsx:199, card:125).
  - Body: the card's body classes (card:142). Each text line is a bar of the card's own line box:
    - title: `leading-4` / `@min-[11rem]:leading-5` (line 143);
    - price: `min-h-[3.625rem]`, `@min-[11rem]:min-h-[2.75rem]` (line 147);
    - place: `min-h-[2lh] … pt-[6px] border-t`, `@min-[11rem]:min-h-[1lh] pt-[9px]` (line 167).
- Sizes at each width (content column, 16px side gutters):
  - 360: 3 columns, 8px gap, card about 103px wide, so compact (below 11rem). Picture about 77px, card about 77 + 12 + 16 + 4 + 58 + 4 + 6 + 32 ≈ 209px.
  - 768: 4 columns, 16px gap, card below 11rem, so compact with md padding 9/8px.
  - 1280: 5 columns, 16px gap, card at or above 11rem, so the wide body (14/13/14px padding, 20px lines).
  Height follows from the same classes, so the fallback and the cards match by construction.
- Duplication risk (K1/B3): the card's sizes live as literal classes in listing-card.tsx, which is not in scope. Ruling asked: (a) keep the classes copied into feed-fallback.tsx and pin them in the test (proposed); or (b) allow listing-card.tsx to export `CARD_BODY`, `CARD_TITLE_LINE`, `CARD_PRICE_LINE` and `CARD_PLACE_LINE` constants that both read.
- Allowlist: remove `src/routes/c.$slug.tsx#Feed` and `src/routes/index.tsx#Feed` from `scripts/conformance/holds-its-box-allowlist.txt`. I will check that the census accepts `FeedFallback` as a reserver. If the census only knows its RESERVERS list (a scripts/ file), stop and name it.
- Test `src/components/marketplace/feed-fallback.test.tsx`, ids FHB-1..3 (I check they are free before building):
  - FHB-1: the fallback's `ul` className equals the feed's grid class, read from a rendered Feed with cards. The skeleton has 5 `li`s with the sm/lg hiding, so 3/4/5 per width.
  - FHB-2: each skeleton card carries the card's picture box (`aspect-4/3`) and the three line boxes' min-heights, compared with a rendered `ListingCard`'s classes.
  - FHB-3: the status is named `feed.loading` in en and am.
  - Red first: written against the routes' current spinner (no grid, no cards), then green.
  - jsdom cannot measure, so "same height" is proven by equal sizing classes. The pixel proof is the browser spec's (Cursor's).

## Part 2 — INC-947: a draft view's place line

Finding, read at 6f184c0ea: none of the three views draws its own place line. Each mounts the shared `ListingDetail`:
- `my-listing-page.tsx:696`
- `listing-page.tsx:589`
- `preview-sheet.tsx:63`

None passes `placeList`; the only passer is `ad-page/public-listing.ts:176`. So in all three, `listing-detail.tsx:318-335` names places from `useCountryTree(view.country)` once it loads, and until then `places` is `[]`. Three lines then draw nothing and appear on arrival:
- the title-row line `listing-detail-places` (`listing-detail.tsx:843-867`, a `min-h-11` span);
- the location section line (lines 1240-1241);
- the panel subject (line 1390, top-layer, no shift).

INC-947 is still open for all three views, but its fix sits in `src/features/posting/preview/listing-detail.tsx`, not in the three files the task names. Proposed (ruling asked: is listing-detail.tsx in scope?):
- `const placesPending = view.placeList === undefined && view.coverage.length > 0 && tree.loadedCountry !== view.country;`
- Line 843: while pending, draw the same `inline-flex min-h-11 items-center` span empty (`aria-hidden`), so the row holds its 44px line.
- Line 1240: while pending, draw the `<p className="text-sm …">` with `min-h-5` and `aria-hidden`, holding one text-sm line.
- No change in the three named files. `listing-page.tsx` is untouched.
- Tests: new `listing-detail-places-pending.test.tsx` (ids PLH-1..2, to be checked free), with `useCountryTree` mocked not loaded and coverage set. It asserts the two reserved lines exist while pending and the names replace them when loaded. Red first.

If listing-detail.tsx is not allowed, Part 2 stops here with this finding.

## Part 3 — logical directions

`src/components/ui/calendar.tsx`:
- line 74: `pl-2 pr-1` → `ps-2 pe-1`
- line 90: `[&:first-child[data-selected=true]_button]:rounded-l-md` → `…:rounded-s-md`, and `[&:last-child…]:rounded-r-md` → `…:rounded-e-md`
- line 93: `rounded-l-md` → `rounded-s-md`
- line 95: `rounded-r-md` → `rounded-e-md`

`src/components/ui/dropdown-menu-impl.tsx`:
- line 41: `pl-8` → `ps-8`

Every class draws identically in a left-to-right page (start is left and end is right), so there is no stop.

Stay physical (the list for Cursor's guard):
- `photo-editor.tsx:56-59`: crop handles sit on the photo's physical corners; a photo is never mirrored.
- `tooltip-impl.tsx:23`, `menu-row.ts:97`: Radix `data-[side]` names the physical side the panel opened on.
- False matches: `src/config/panels.ts` ids beginning `ml-`; the test strings in `src/server/media/background-route.test.ts`; comments.

Tests: none new (classes only). The touched files' existing tests run.

## Part 4 — unused primitives

Check, for f in carousel pagination resizable input-otp alert table scroll-area: `rg -n "(ui/|\./)$f(\.tsx)?['\"]" src scripts e2e`, excluding the file itself.
- Output: no importer for any of the seven.
- One non-import mention: `scripts/conformance/forms.ts:62` lists `"src/components/ui/input-otp.tsx"` in a census path set. Deleting input-otp.tsx may leave that line stale or failing, and scripts/ is outside scope (only the two allowlist lines). Ruling asked: delete input-otp.tsx anyway and Cursor removes the forms.ts line, or keep input-otp.tsx this turn.

Delete the seven, and add one line each to `docs/tracking/intentional-deletions.txt`. The commit message carries `[intentional-delete]`.

Packages losing their last importer in src/ (they stay; a package change is Cursor's):
- `embla-carousel-react` (carousel)
- `react-resizable-panels` (resizable)
- `input-otp` (input-otp)
- `@radix-ui/react-scroll-area` (scroll-area)

`class-variance-authority` keeps importers (badge, button, toggle, label…). pagination and table import no package of their own.

## First downloads that grow
- `/` and `/c/$slug`: the fallback replaces the spinner div. A few hundred bytes of markup and classes; Spinner may leave the route chunk if nothing else there uses it.
- `/post`, `/my/listings/$id`, `/admin/listings/$id`: listing-detail's reserved lines, a few bytes (on-demand chunk; only if Part 2 is ruled in).
- Part 3: none measurable. Part 4: none (the deleted files were in no chunk).

## New strings
None.

## Files
- Part 1: `src/components/marketplace/feed-fallback.tsx` (new), `feed-fallback.test.tsx` (new), `src/routes/index.tsx`, `src/routes/c.$slug.tsx`, `scripts/conformance/holds-its-box-allowlist.txt` (2 removals).
- Part 2 (if ruled): `src/features/posting/preview/listing-detail.tsx`, `listing-detail-places-pending.test.tsx` (new).
- Part 3: `calendar.tsx`, `dropdown-menu-impl.tsx`.
- Part 4: seven deletions under `src/components/ui/`, plus `docs/tracking/intentional-deletions.txt`.
- i18n usage maps are regenerated (files added and deleted), not committed.

## Build (after the ruling)
- One commit per part, in order 1→4. After each: `bunx vitest run scripts`, `bun run lint`, `check-hardcoded-strings.sh`, `check-deletions.sh`, prettier and vitest on the touched files. The fallback guards run alone: holds-its-box, type-casts.
- Last action: write-back of `package.json`, `bun.lock`, `src/integrations/supabase/**` and `.lovable/plan.md` from 6f184c0ea, commit, then `git diff --name-only 6f184c0ea`. Nothing runs after that.

## Rulings needed
1. Part 1: copy the card's size classes into the fallback, or let listing-card.tsx export them.
2. Part 2: the place line lives in listing-detail.tsx, which is not named. Allow it, or stop with the finding.
3. Part 4: `scripts/conformance/forms.ts:62` names input-otp.tsx.
