# Saved ads and saved searches

What a buyer keeps: ads (a heart) and searches (a find with its category and place), and the one
notice a day that tells what is new in both. The doors are the database's; their screens are the
Saved page, the Save this search button and the Saved searches page (lane L5C).

## Saved ads

`saved_listings`, one row for a person and an ad. `save_listing` keeps the ad's price that day
(`price_amount`, `price_currency`), so the Saved page can say what it was; an ad saved before 28
December 2026 has none, and none is said. `known_amount` is the price the saver knows: the day's,
then the one the last notice told. `save_listing_note` writes a private note (300 characters) that
only its writer reads. `saved_state` answers for a page of cards which ones the caller has saved.
`find_cards` (server only, `GET /api/feed/cards?ids=`) answers the cards of ads a device remembers
having opened: those a visitor may still see, in the order asked.

## Saved searches

`saved_searches` keeps a find **as it was asked** (`find`), never only as it reads today. How it
reads today (`reads`, the find's normalised filters) stands beside it and is read again once a day,
and before each match while a word of it is one no ad has as typed (`open_word`): a search for a
word no ad holds yet must meet the first ad that does. A filter, category or place that is gone
leaves `reads` empty with its code in `reads_code`; the search stays on the list and says so.

The same category, place and find is one search, whatever its order. A search that asks nothing
(no category, no place, no word, no filter) is refused `nothingAsked`.

## The matcher

`saved_search_match`, job `saved-match`, every 15 minutes. It reads the ads first published, and
the prices lowered, since `saved_search_mark.read_to` up to five minutes ago (never past an ad
still in the find's own queue), at most 500 a run. An ad is found for a search when it stands in
that search's category and place **in the feed's own index** (so an ad is found where its seller
advertised it, in any market) and passes its filters. A lowered price counts only where the old
one was above the search's highest. An ad is found once for a search (the key of
`saved_search_hits`); a person's own ad never. Given a list of searches and a time (a proof, a
browser test) it reads those alone from then, and moves no mark; the teller takes a list of persons
the same way.

A reading that fails is counted (`failed`), logged as a warning and tried again on the same stretch
for two hours; then the mark goes on, so no search holds up the others (INC-1760's rule).

## The daily notice

`saved_news_tell`, job `saved-news`, hourly. A person is told once a day, from the hour their
market has (`countries.saved_news_hour`, UTC) or the usual one, and only on a day with something
new: ads found for searches that tell, and lower prices on saved ads. Only a person with something
to tell stands in a run's queue (INC-2018): news of an ad since sold or removed holds no place in
it, and a closed account is told nothing. The notice `ads.saved_news`
and its e-mail carry three counts and no word of an ad or a search. What was told is told: the next
notice counts from there. A search nobody has opened for a season rests (`paused_at`) and opening
it wakes it.

## The numbers

Rows of `search_settings`, changed by staff on the Search page: `saved_ads_max`,
`saved_searches_max`, `saved_alerts_max`, `saved_rest_days`, `saved_news_hour`; and `count_most`,
where the count behind "Show N listings" stops.

## The screens (lane L5C)

- **The heart on a card** (`src/features/saved/heart-button.tsx`) stands beside the card's link, never
  inside it. A page of cards asks `saved_state` once (`saved-marks.ts`, fifty at a time). A read that
  fails is said on each heart it was for: the shared failed mark and the heart's name (INC-1968). A press fills
  the heart before the answer; a refusal puts it back and says why on the card, on demand. Signed out
  it goes to sign-in with `#save-<public id>` and saves on return.
- **Save this search** (`save-search-button.tsx`) is on the find bar of a list that asks something,
  its dialog on demand. Signed out it returns with `#save-search` and the dialog opens. A search the
  member kept already says so: the button reads `my_saved_searches` (held five minutes, shared with
  the Saved searches page) and compares category, place and find, the order left out as the door does.
- **One row** (`src/components/marketplace/find-tool.tsx`, new in lane L5K): Compare, Save and Clear
  stand beside Filters and Sort, each an icon with one short word: under the icon below 1280 px, beside it
  from there on (Filters and a search's Sort: under it on a phone alone). The whole words ("Save this
  search", "Clear search") are the name and the tooltip. An icon alone was not understood (lane L5M, the
  operator's walk of 29 December). The bar's on-demand part draws them into places `find-buttons.tsx` keeps.
- **Saved searches** (`/account/saved-searches`, `searches-page.tsx`): open, rename, tell, delete.
  The daily notice opens it when a search has new ads; a day of lower prices alone opens Saved.
- **Under a saved ad** (`src/features/account/saved-keep.tsx`): the price of the day it was saved,
  only while today's is another, and the private note. A row's cards share one height and what is
  under them another, so a note being written never stretches the ad beside it.
- **Recently viewed** (`src/features/recent/`): the last thirty public ids an ad page opened, kept in
  this browser's storage alone, drawn under an ad and under the end of the home list. Clear forgets
  them. A device with none downloads and asks nothing.

Browser tests: `e2e/saved-searches.spec.ts` (HRT-1, HRT-2, SSH-1, SSH-2, SKP-6, RCV-1).
