# Searching, as a buyer does it

Lane L5B (Stage 5; DEC-852). What the search finds and in which order is `docs/features/search.md`; the list, its filters and its sheets are `docs/features/feed-engine.md`.

## A search is a list of ads

- The words are one part more of a list's address (`q`), beside its filters, its order and the place. A search therefore has no page of its own: `/?q=` asks every ad, `/c/<category>?q=` the ads of one category, and filters, the order, Only here, the count, the wider areas, a reload and Back work on it as on any list.
- `feedPath` (`src/features/feed/feed-page.ts`) sends a find with words to `GET /api/search` and any other to `GET /api/feed`; both answer the same page. `GET /api/feed/count` takes the words too.
- `src/lib/own-key.ts` is the one place the words are trimmed, cut at eighty characters and written into an address; the header and the find's description read it.

## The header's box

- `useWordsBox` (`src/components/shell/app-header.tsx`) is the rule of both fields, the bar's from 768 px and the phone's row. Enter stays in the category on the screen; from any other page it asks every ad. A new search starts without the old one's filters. The box holds the words of the list on the screen, and an empty box asks nothing.
- Before the page's code has arrived the browser sends the form itself, to the list of every ad.

## Above the ads

Drawn by the find bar's on-demand part (`src/components/marketplace/search-lines.tsx`), which an address with words loads at once:

- the spelling used when a word was read otherwise (`search.corrected`), or which words the ads have when none holds them all (`search.relaxed`); the count is then of those words;
- from every category, at most three links to the categories the words name, by the catalog finder (`src/features/categories/find-leaves.ts`, its one reader in the browser); from one category, a link to all of them. Each keeps the words.

When nothing is found the list names the words and says what else to try; the ads of wider areas, if any, follow.

## Search engines

A list with words is `noindex` (`searchRobots`, `src/lib/page-head.ts`) and is in no sitemap: its addresses are endless.

## Tests

SWRD-1 to SWRD-3, SBOX-1 to SBOX-3, SRLN-1 to SRLN-4, FWIR-53 to FWIR-55, FP-18, and SRW-1 to SRW-5 in the browser (`e2e/search.spec.ts`).
