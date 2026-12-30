# Compare

Stage 5, lane L5K (DEC-949). A buyer sets up to four ads of one category side by side, with no account.

## Choosing

- **Where**: a category's list and a search's (`src/components/marketplace/feed-find-bar.tsx`), the saved ads,
  and an ad's own page. The parts arrive after the page is drawn (`compare-place.tsx`); a page's first
  download carries that place and, for a card, which component draws a tick now (`choosing.ts`).
- **Which categories**: the category tree says it (`compare: true` on a node, docs/features/categories.md,
  lane C5W2): the category's own word in its `capabilities` cell, else three filters or more. The pages read
  it there (`use-offers-compare.ts`, lane L5N): the button stands only while the list holds an ad of such a
  category, a card of another takes no tick, and its ad's page offers nothing. No category, country or
  language is named in code.
- **The list** (`compare-list.ts`) is in this browser's storage alone: the category, the public ids and
  the list they were chosen on. A fifth ad and an ad of another category are refused in words.

## The comparison

`/compare-ads?ads=<public id>,…` (`src/routes/compare-ads.tsx`), public and not indexed. A hyphen in the
address keeps it apart from every seller's name (DEC-108). The server reads each ad through the ad
page's own public read (`src/server/ad-page.ts`): what a visitor may not see on `/l/…` is not here
either, and the ad page's limit by address counts each. Nothing is written.

- The rows (`compare-rows.ts`) are the price, the category's filters, its other questions, then the
  seller and the place. An ad's answers become words in one place for its page and for this one
  (`src/features/posting/ad-facts.ts`).
- A phone draws two ads; the arrows, a swipe and Keep in view choose which. No ad is marked the best.
- An ad's photo keeps a card's shape (4 to 3) at every width; its column's head is at most 12 rem wide (L5M).
- An ad no longer public keeps its column and says so.

Tests: CMP-1 to CMP-13 beside the code; CPR-1 to CPR-4 in
`e2e/saved-searches.spec.ts`.
