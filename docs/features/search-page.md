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
- The box draws its own × (`search-clear`) while it holds words, in place of the browser's. It empties the box, and on a searched list it ends the search: the list goes back to its category, or to every ad, without words, filters or order; the place stays (DEC-870). On a phone the row has this one ×; with an empty box it closes the row.

## While words are typed

From two characters on, a list opens under the box (`SearchMatches`, `src/components/shell/search-matches.tsx`; DEC-859): up to five categories, up to four ads, and a last row that searches every ad for the words. Nothing is sent to the address until a row, Enter or the button is pressed.

- The categories are the names the page already holds, at once; after a pause of 250 ms the catalog finder's answer for the typed words replaces them in its order, and the first ads are asked from `GET /api/search`. A read that fails draws nothing: the other rows stay, and the last row always searches.
- A category row opens that category as it is; an ad row opens the ad. A pick, a search, Escape, or the focus leaving the box puts the list away. A press on a row moves no focus: WebKit gives a pressed link none, and the box would put the list away before the press lands (INC-2017; `press-keeps-panel.census.test.ts` holds the rule for every such panel).
- The part is fetched at the first typed character, once per visit (`loadOnce`), so no page downloads it before a person types. If it cannot be fetched, the shell's one notice says so and the box still asks by Enter and by its button.

## Above the ads

Drawn by the find bar's on-demand part (`src/components/marketplace/search-lines.tsx`), which an address with words loads at once:

- the spelling used when a word was read otherwise (`search.corrected`), or which words the ads have when none holds them all (`search.relaxed`); the count is then of those words, and a count made past the chosen place (the `place` of `GET /api/feed/count` is not the one asked for) names no place (INC-2012);
- Clear search (`search-clear-all`), the way back the box's × gives;
- from every category, at most three links with the same words: to the categories of the ads found, in the list's order, then, when they are fewer than three, to others the words name (the catalog finder, `src/features/categories/find-leaves.ts`) that hold such an ad in ANY place. A category with none in the chosen place and some farther out stays; one that holds none anywhere is never named (DEC-868). From one category, a link to all of them. When a category or a count cannot be read nothing is said about it (one console line, `[search-shortcuts]`), since the links are a shortcut beside the search's own answer.

When the chosen place holds nothing and wider ones do, the list says only "Nothing in {place}. Closest results:" and the ads follow: region, country, then "Everywhere", each area's Premium ads first, then Featured, then the rest. A search draws no area line, since the place stands in the row above. When nothing is found anywhere the list names the words and says what else to try, and the links lead on (DEC-860): each reads "Browse {category}" and opens the category as it is, without the words, and only one that holds an ad.

## Search engines

A list with words is `noindex` (`searchRobots`, `src/lib/page-head.ts`) and is in no sitemap: its addresses are endless.

## Tests

SWRD-1 to SWRD-3, SBOX-1 to SBOX-8, SMT-1 to SMT-5, PKP-1, SRLN-1 to SRLN-6, FWIR-53 to FWIR-55, FP-18, and SRW-1 to SRW-8 in the browser (`e2e/search.spec.ts`).
