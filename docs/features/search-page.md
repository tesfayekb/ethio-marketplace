# Searching, as a buyer does it

Lanes L5B and L5B3 (Stage 5; DEC-852, DEC-859, DEC-860). What the search finds and in which order is `docs/features/search.md`; the list, its filters and its sheets are `docs/features/feed-engine.md`.

## A search is a list of ads

- The words are one part more of a list's address (`q`), beside its filters, its order and the place. A search therefore has no page of its own: `/?q=` asks every ad, `/c/<category>?q=` the ads of one category, and filters, the order, Only here, the count, the wider areas, a reload and Back work on it as on any list.
- `feedPath` (`src/features/feed/feed-page.ts`) sends a find with words to `GET /api/search` and any other to `GET /api/feed`; both answer the same page. `GET /api/feed/count` takes the words too.
- `src/lib/own-key.ts` is the one place the words are trimmed, cut at eighty characters and written into an address; the header and the find's description read it.

## The header's box

- `useWordsBox` (`src/components/shell/app-header.tsx`) is the rule of both fields, the bar's from 768 px and the phone's row. Enter stays in the category on the screen; from any other page it asks every ad. A new search starts without the old one's filters. The box holds the words of the list on the screen, and an empty box asks nothing.
- Before the page's code has arrived the browser sends the form itself, to the list of every ad.
- The Search button (`search-submit`) inside each field asks as Enter does.

## While words are typed

From two characters on, a list opens under the box (`SearchMatches`, `src/components/shell/search-matches.tsx`; DEC-859): up to five categories, up to four ads, and a last row that searches every ad for the words. Nothing is sent to the address until a row, Enter or the button is pressed.

- The categories are the names the page already holds, at once; after a pause of 250 ms the catalog finder's answer for the typed words replaces them in its order, and the first ads are asked from `GET /api/search`. A read that fails draws nothing: the other rows stay, and the last row always searches.
- A category row opens that category as it is; an ad row opens the ad. A pick, a search, Escape, or the focus leaving the box puts the list away.
- The part is fetched at the first typed character, once per visit (`loadOnce`), so no page downloads it before a person types. If it cannot be fetched, the shell's one notice says so and the box still asks by Enter and by its button.

## Above the ads

Drawn by the find bar's on-demand part (`src/components/marketplace/search-lines.tsx`), which an address with words loads at once:

- the spelling used when a word was read otherwise (`search.corrected`), or which words the ads have when none holds them all (`search.relaxed`); the count is then of those words;
- from every category, at most three links to the categories the words name, by the catalog finder (`src/features/categories/find-leaves.ts`, its one reader in the browser); from one category, a link to all of them. Each keeps the words. The names the page holds are shown at once and the finder's answer replaces them; when the finder cannot be read nothing is said about it (one console line, `[search-shortcuts]`), since the categories are a shortcut beside the search's own answer.

When nothing is found the list names the words and says what else to try, and the same category links lead on (DEC-860): each then reads "Browse {category}" and opens the category as it is, without the words. The ads of wider areas, if any, follow.

## Search engines

A list with words is `noindex` (`searchRobots`, `src/lib/page-head.ts`) and is in no sitemap: its addresses are endless.

## Tests

SWRD-1 to SWRD-3, SBOX-1 to SBOX-6, SMT-1 to SMT-4, SRLN-1 to SRLN-5, FWIR-53 to FWIR-55, FP-18, and SRW-1 to SRW-7 in the browser (`e2e/search.spec.ts`).
