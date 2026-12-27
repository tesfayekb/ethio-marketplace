# Search

Lane C5B (Stage 5; DEC-945, DEC-918). The screens are lane L5B's.

## What it is

- **The words of a search are one filter more** of the find engine (docs/features/feed-engine.md). `find_normalise` takes them as `q` and writes `{"k": "$words", "v": <query>, "n": <ads of the rarest word>}` into the description, so the list, the count, every sort, the ladder of places and any later reader of a description answer for words as they do for a price or a brand.
- **One record an ad** — `listing_search` holds an ad's words in every language at once: the title and its checked translations (weight A), the names of its category, the parents and its answers in every public language with their other names (B), the description (C). Each word stands beside its light stem. Its one writer is `listing_search_refresh`, the third step of `listing_find_refresh`; an edited title, an edited answer and a translation refresh it in their own transaction, so an ad is found the moment it is posted or changed.
- **One word list** — `search_terms`, every word of the records with the ads that hold it and its Latin reading (job `search-terms`, every 30 minutes). A word the list lacks is asked of the records.
- **The rules are rows, never code** — `search_folds` (letters read as one), `search_roman` (a letter's Latin reading), `search_affixes` (light beginnings and endings by script), `search_aliases` (two names of one thing), `search_settings` (the numbers). A new script or language is rows. A changed rule raises the version in `search_fold_map`; the catalogue finder is rebuilt at its next sweep (five minutes) and queues every ad whose words change.
- **One normaliser** — `search_norm`: case, Latin accents, the marks written over a letter, letters of one sound, and everything that is no letter or digit read as a space. The category finder (`catalog_find_norm`) is a call of it.

## In staff's hands (lane C5C)

The permission `search` has two actions: `view` and `manage`. The page is lane L5B's; every change writes one audit line and holds for every market.

- `admin_search_rules()` (view): the letters read as one, the other names, the numbers each with its `least`, `most` and `whole`, the rules' `version`, and `waiting`, the ads whose record waits to be written again.
- `admin_search_languages()` (view): each language with `held` (ads whose record holds its words), `ready` (shown ads with a checked translation), `waiting` (translations queued) and `mayPrepare` (public, and approved for automatic translation).
- `admin_search_fold_set(from, to, script, note)`, `admin_search_fold_clear(from)` (manage): one letter read as another. A chain is refused (`foldChain`), because the folds are applied in one pass. A changed letter raises the version, rebuilds the category finder at its next sweep, queues every ad and reads the other names again.
- `admin_search_name_set(term, other)`, `admin_search_name_clear(id)` (manage): two names of one thing, one word each (`oneWord`, `sameWord`, `pairExists`).
- `admin_search_number_set(key, value)` (manage): a number inside its own bounds; the likeness a search is corrected from is never below a candidate's least (`numbersCross`).
- `admin_search_prepare(language)` (manage): queues up to 2,000 shown ads a call for translation into a language, newest first, and says whether more wait. The queue's worker asks the feature's switch and budget before it spends anything.

### The page (lane L5B2): `/admin/search`, Admin › Catalog › Search

Four blocks, each with its Guide, Columns and pages (`src/features/admin-search/`): **Languages** (Prepare ads), **Other names** (add, remove, a box to find a pair), **Letters read as one** (add, change, remove, a box) and **Numbers** (change). Letters, names and numbers arrive in one read; the languages count every ad, so they are a read, and a failure, of their own. A letter's script is read from the letter itself (`letter-script.ts`). A number shows its words from `number-names.ts`, or its row's own note until the words arrive; ASN-1 fails on a key a migration inserts that has none. Every write passes the second sign-in and says in one line what was done. Tests: ASV, ASL, ASN and ASW beside the code, ASP-1 to ASP-3 in `e2e/search-rules.spec.ts`.

## How a typed word is read (`search_query`)

1. As typed, with its stem and its other names.
2. Else by its reading or its spelling: a word in Latin letters against the Latin readings of Ethiopic words (by consonants, so a vowel written another way does not matter), and any word against words spelled nearly the same. From `fuzzy_sure` on, the answer names what was used (`corrected`).
3. Else as the beginning of a word (three characters or more).
4. Else no ad holds it.

At most 80 characters and eight words. When no ad holds every word, `search_page` searches again without the words nothing holds, else without one word in turn, at most three tries, and says so (`relaxed`, `usedQuery`).

## The order

`best`: the level first, then the match (title, catalogue, description), then the newest (DEC-903), while the rarest word is held by at most `many_matches` ads; above that the level, then the newest. The other sorts are the feed's own.

## The route

`GET /api/search?q=&category=&place=&size=&after=` and the feed's find parameters; public, metered by address (`searchAddress`). The answer is the feed's page with `find`, and `words`, `corrected`, `usedQuery`, `relaxed`. `GET /api/feed/count` takes `q` too. The words of a search are never written to a log line.

## Its quality

`scripts/search-quality`: 615 test ads and 200 searches, frozen by the operator (DEC-918, DEC-925). The runner puts them in one transaction on a temporary backend, asks `search_page`, rolls back, and fails below a mark: 95 in 100 overall, 90 in each launch group (English, Amharic, Amharic in Latin letters, mixed), 19 of 20 empty searches empty, no hidden ad ever. It runs in CI's smoke lane and in `bun run db:proof`. A mark or a search changes only by the operator's decision.

## Tests

SRQ-1 to SRQ-5 (the route), SQT-1 to SQT-5 (the judge), SRCH-1 to SRCH-6 and SDN-1 to SDN-3 (e2e/search.spec.ts), FRD-5 (the record's readers), and the proofs of the three migration files.
