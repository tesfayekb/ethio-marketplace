# Saved ads and saved searches

What a buyer keeps: ads (a heart) and searches (a find with its category and place), and the one
notice a day that tells what is new in both. The doors are the database's; their screens are the
Saved page, the Save this search button and the Saved searches page (lane L5C).

## Saved ads

`saved_listings`, one row for a person and an ad. `save_listing` keeps the ad's price that day
(`price_amount`, `price_currency`), so the Saved page can say "Price was"; an ad saved before 28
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
