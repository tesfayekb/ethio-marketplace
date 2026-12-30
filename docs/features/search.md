# Search

Lane C5B (Stage 5; DEC-945, DEC-918). The screens are lane L5B's.

## What it is

- **The words of a search are one filter more** of the find engine (docs/features/feed-engine.md). `find_normalise` takes them as `q` and writes `{"k": "$words", "v": <query>, "n": <ads of the rarest word>}` into the description, so the list, the count, every sort, the ladder of places and any later reader of a description answer for words as they do for a price or a brand.
- **One record an ad** — `listing_search` holds an ad's words in every language at once: the title and its checked translations (weight A), the names of its category, the parents and its answers in every public language with their other names (B), the description (C), and the names of its place and of the places above it, in every language and by their other names (D, no rank of its own), so "apartment bole" finds an apartment in Bole that does not write the word. Beside them stand marks no typed word can equal (they hold a hyphen, which the normaliser never leaves in a word): the categories the ad is shown in and its country. Each word stands beside its light stem. Its one writer is `listing_search_refresh`, the third step of `listing_find_refresh`; an edited title, an edited answer and a translation refresh it in their own transaction, so an ad is found the moment it is posted or changed.
- **One word list** — `search_terms`, every word of the records with the ads that hold it and its Latin reading (job `search-terms`, every 30 minutes). A word the list lacks is asked of the records.
- **The rules are rows, never code** — `search_folds` (letters read as one), `search_roman` (a letter's Latin reading), `search_affixes` (light beginnings and endings by script), `search_aliases` (two names of one thing), `search_settings` (the numbers). A new script or language is rows. A changed rule raises the version in `search_fold_map`; the catalogue finder is rebuilt at its next sweep (five minutes) and queues every ad whose words change.
- **One normaliser** — `search_norm`: case, Latin accents, the marks written over a letter, letters of one sound, and everything that is no letter or digit read as a space. The category finder (`catalog_find_norm`) is a call of it.

## The everyday words of a category (lane C5W)

People ask for a dentist, a couch or a phone repair; the catalogue says Health Services, Furniture and Electronics Repair. `category_words` holds such words as rows: the category, the language, the word or phrase (four words at most), how well it fits (`main`: the category it means; `also`: one of the places it may mean), and a country when the word has that meaning in that country only. A row with no country holds in every market. The words come from a curator's file; none is in the code.

- **The category finder** reads both kinds, for the category and every category below it, at its next sweep. A whole word outranks a word that only begins alike ("nurse" and Nursery Furniture), a phrase that is a word of a category outranks its words met one by one ("baby clothes"), a whole word of a category's own name outranks another category's answer, and a word of the country looked at outranks every country's ("bike" in Kenya); a word and its plural are one word (ላፕቶፕ finds ላፕቶፖች). `GET /api/catalog/find` takes `market`, the country looked at.
- **A search** reads `main` words at once. When an ad of the category holds the typed word, the word is read as typed; when none does, the category's ads answer beside the ads that write it, after them in the order. Its entry in `words` says `kind: "category"`.
- **Staff** (`search:view`, `search:manage`): `admin_category_words(category, word, after, size)` reads a page; `admin_category_words_set(rows, apply)` judges up to 500 rows of a file (`category_slug`, `language`, `word`, `fit`, `market`, `note`), answers `add`, `change`, `same`, `known` (of those added, the ones the category's own names or answers hold already) and each refused row's reason, and writes nothing while one row is refused; `admin_category_word_clear(id)` takes one away.

## The words a search finds nothing by (lane C5W2, DEC-861)

No AI is asked while a person searches. A word that nothing holds is counted by the search's route (`search_miss_note`): from a search pressed for, never a typed read, on its first page alone. `search_misses` keeps the word as the normaliser reads it, letters only (3 to 30 of them, so no number; a search that holds an e-mail address counts none of its words), how often it was asked and its last day. It keeps no person: beside the count stands one salted mark of the first address, which tells a second address from it and goes the moment a second one asks. A word from one address alone is read by nobody and goes after fourteen days.

Every night at 02:25 UTC the job `search-words` (`src/server/jobs/search-words.ts`) takes at most forty words that two addresses or more asked for, the most asked first, each among those not tried before, and asks the AI once which category each means, or none (`src/server/search/words-task.ts`; the feature `search_words`, its own switch and day's budget, shipped off). What it is sure of becomes a `main` word of that category in `category_words` with the source `ai`; staff see it on the page below and can remove it. A word is asked about once: a removed one does not come back. An answer that names a word not asked or a category not offered files nothing. A word the answer leaves out, and every word of an answer that could not be used or that the provider blocked, has had a try (`tries`): those words come back in eights once no untried word waits, then one by one, and the third try ends a word as one that means no category. A provider that was not reached, a switch turned off and a spent budget are no try.

## In staff's hands (lane C5C)

The permission `search` has two actions: `view` and `manage`. The page is lane L5B's; every change writes one audit line and holds for every market.

- `admin_search_rules()` (view): the letters read as one, the other names, the numbers each with its `least`, `most` and `whole`, the rules' `version`, and `waiting`, the ads whose record waits to be written again.
- `admin_search_languages()` (view): each language with `held` (ads whose record holds its words), `ready` (shown ads with a checked translation), `waiting` (translations queued) and `mayPrepare` (public, and approved for automatic translation).
- `admin_search_fold_set(from, to, script, note)`, `admin_search_fold_clear(from)` (manage): one letter read as another. A chain is refused (`foldChain`), because the folds are applied in one pass. A letter is removed as it was kept, however it is typed. The audit names each other name and each everyday word a changed letter took with it (INC-2004). A changed letter raises the version, rebuilds the category finder at its next sweep, queues every ad and reads the other names again.
- `admin_search_name_set(term, other)`, `admin_search_name_clear(id)` (manage): two names of one thing, one word each (`oneWord`, `sameWord`, `pairExists`).
- `admin_search_number_set(key, value)` (manage): a number inside its own bounds; the likeness a search is corrected from is never below a candidate's least (`numbersCross`).
- `admin_search_prepare(language)` (manage): queues up to 2,000 shown ads a call for translation into a language, newest first, those whose translation failed for good among them, and says whether more wait. The queue's worker asks the feature's switch and budget before it spends anything.

### The page (lanes L5B2, L5W): `/admin/search`, Admin › Catalog › Search

Five blocks, each with its Guide, Columns and pages (`src/features/admin-search/`): **Languages** (Prepare ads), **Everyday words** (upload a file, remove, a box; a word the nightly job filed says "Found by AI"), **Other names** (add, remove, a box to find a pair), **Letters read as one** (add, change, remove, a box) and **Numbers** (change). Letters, names and numbers arrive in one read; the languages count every ad, so they are a read, and a failure, of their own. A letter's script is read from the letter itself (`letter-script.ts`). A number shows its words from `number-names.ts`, or its row's own note until the words arrive; ASN-1 fails on a key a migration inserts that has none. Every write passes the second sign-in and says in one line what was done. A file of everyday words is judged whole by the door and shown (new, changed, already there, each refused line with its reason) before Save writes it, in parts of 500 rows; a refused line stops the whole file. The first line names the columns, in any order: `category_slug`, `language`, `word`, `fit`, `market`, and `note` when there is one. Tests: ASV, ASL, ASN, ASW and AWD beside the code, ASP-1 to ASP-4 in `e2e/search-rules.spec.ts`.

## How a typed word is read (`search_query`)

1. As typed, with its stem and its other names. A word or a phrase that is an everyday word of a category, when no ad of that category writes it, is answered by that category's ads too (`category`). When that category has no ad either, the word is read on by the rules below, as if no category named it.
2. Else by its reading or its spelling: a word in Latin letters against the Latin readings of Ethiopic words (by consonants, so a vowel written another way does not matter), and any word against words spelled nearly the same. From `fuzzy_sure` on, the answer names what was used (`corrected`).
3. Else as the beginning of a word (three characters or more).
4. Else no ad holds it.

At most 80 characters and eight words. When no ad holds every word, `search_page` searches again without the words nothing holds, else without one word in turn, at most three tries, and says so (`relaxed`, `usedQuery`).

## The order

`best`: the level first, then the match (title, catalogue, description), then the newest (DEC-903), while the rarest word is held by at most `many_matches` ads; above that the level, then the newest. The other sorts are the feed's own.

## The route

`GET /api/search?q=&category=&place=&size=&after=&for=typing` and the feed's find parameters; public, metered by address (`searchAddress`). A read with `for=typing`, the matches under the box, is counted by `suggestAddress` alone, and the category finder counts its own under a key apart (INC-2010), so typing never spends the search. The answer is the feed's page with `find`, and `words`, `corrected`, `usedQuery`, `relaxed`. `GET /api/feed/count` takes `q` too. The words of a search are never written to a log line.

## Its quality

`scripts/search-quality`: 615 test ads and 200 searches, frozen by the operator (DEC-918, DEC-925). The runner puts them in one transaction on a temporary backend, asks `search_page`, rolls back, and fails below a mark: 95 in 100 overall, 90 in each launch group (English, Amharic, Amharic in Latin letters, mixed), 19 of 20 empty searches empty, no hidden ad ever. It runs in CI's smoke lane and in `bun run db:proof`. A mark or a search changes only by the operator's decision.

## Tests

SRQ-1 to SRQ-7 (the route), SWT-1 to SWT-3 and SWJ-1 to SWJ-4 (the nightly reading), RT-40 (a dial that names its requests), CFR-6 (the finder's market and mark), SQT-1 to SQT-5 (the judge), SRCH-1 to SRCH-9, SRU-3 and SDN-1 to SDN-3 (e2e/search.spec.ts), FRD-5 (the record's readers), and the proofs of the three migration files.
