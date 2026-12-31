# Feed engine

Spec: docs/governance/feed-engine-spec.md (approved 2026-10-08, D101). Brief: docs/governance/briefs/bundle-10.md.

## What E1 built

- **`public.feed_index`** — one row per (category key, place key) of each active listing that has a publish time. Primary key, in read order: `(category_key, place_key, tier_rank, published_at, listing_id)`; a second index on `listing_id` serves the refresh and the cascade delete; `feed_index_ad_place_idx` on `(listing_id, category_key, place_key)` answers in one step whether an ad stands in a place, so a search's work follows the ads its words match (INC-1947). `listing_id` references `listings(id) ON DELETE CASCADE`. The table holds no personal data.
- **The nil-uuid keys** — `00000000-0000-0000-0000-000000000000` is an explicit key: as `category_key` it means "all categories", as `place_key` "everywhere". It is never a default for a missing value.
- **`feed_keys(category, places[])`** (STABLE, SECURITY INVOKER) — the category, every parent along every pointer (guests included), plus the all-categories key; crossed with each place, every parent up to the country, plus the everywhere key. No category gives no rows.
- **`feed_index_refresh(listing)`** (VOLATILE, SECURITY DEFINER) — locks the listing row (its level's rank joined from `level_ranks` into a variable with the status), deletes its rows and rewrites them from the main place and its `listing_locations`; returns the row count (0 for a missing, inactive or unpublished listing, and for one its seller's Away hides: `seller_tools.away_hides`, cursor-stage3-x1b, DEC-713, `conversations.md`); a live listing whose level has no rank row raises `feed_index_refresh: no rank for level %` (P-2 (a), DEC-341).
- **`feed_index_check(listing default null)`** (LANGUAGE sql STABLE, SECURITY DEFINER) — counts only: `active_listings`, `active_without_published_at`, `active_without_rows`, `rows_for_inactive`, `listings_with_wrong_rows`; for one listing or the whole catalogue. The expected rank is the joined `level_ranks` row; it cannot raise — a missing row is NULL, never equal to the stored rank, and the listing is counted under `listings_with_wrong_rows` (the detector's signal).
- **Who may call them** — the table and all three functions are closed to PUBLIC, `anon` and `authenticated` (RLS on with one closing policy); `service_role` only.
- **The backfill and its check** — the migration locks `listings`, `listing_locations`, `category_tree_pointers` and `locations` in SHARE mode, refreshes every active listing, and fails the migration unless the whole-catalogue check reports zero missing, zero inactive and zero wrong rows.

## What E2a built

- **The rank** — a row of **`public.level_ranks (key, feed_rank)`** (P-2 (a), ruling 4, DEC-341; `20261104153313`): each level row of `listing_packages` (kind `level`, enabled or not) at its 0-based position by (sort, key) — today regular 0, featured 1, premium 2, the numbers the dropped `feed_tier_rank(tier)` gave. Internal as the queue (no browser grant; service_role; one deny policy). Its ONE WRITER is the statement trigger `listing_packages_level_ranks` → `level_ranks_rebuild()` (`AFTER INSERT OR UPDATE OF sort, key, kind OR DELETE`): a differential rewrite with a WHERE on every statement (ruling 7, INC-1055: the console's write reaches it through PostgREST, whose session runs pg-safeupdate) — the ranks that changed updated, new levels inserted, a key no longer a level deleted — and the live ads (active or sold) of every level whose rank was updated or inserted queued through `feed_reindex_enqueue_listings(uuid[])`; a rebuild that moves nothing queues nothing; the key follows a rename and a deletion by its cascading foreign key (a level with live ads cannot be deleted — `listings_tier_fkey`). A higher rank is read first; newest first inside a rank (D108). Why a row and not a function: a STABLE reader that raises, named beside a column in a WHERE of a migration proof, is pre-evaluated by the planner under the DO statement's snapshot and raised for a level the proof had just inserted (INC-1052; `docs/governance/migrations.md` 11, CF-PROOF-1).
- **The five refresh triggers** — statement-level, in the writer's own transaction, one refresh per listing per statement: `feed_index_on_listing_insert` / `_update` on `listings` (an update refreshes only when status, publish time, category, main place or tier changed and the row was or becomes active), and `feed_index_on_place_insert` / `_delete` / `_update` on `listing_locations` (active listings only). They run as their owner, so a write by any role keeps the index right.
- **The queue and the sweep** — `feed_reindex_queue` (one row per listing) is filled by `feed_reindex_enqueue_categories` and `feed_reindex_enqueue_places`, called by four triggers: a tree pointer inserted, deleted or updated, and a place's parent moved; and by `feed_reindex_enqueue_listings(uuid[])` (the same shape, by listing ids), called by the levels' rank trigger. `feed_reindex_wake()` starts the job `feed-reindex-drain` (every minute) when listings are queued; each run of `feed_reindex_sweep(limit 500)` refreshes up to 500 queued listings, writes one heartbeat row in `feed_reindex_runs` (kept 14 days) and unschedules the job when the queue is empty. An advisory lock orders a wake against the drain's last look, so a queued listing always has a drain; the daily check wakes it again if rows remain.
- **The daily check** — `feed_index_check_sweep()` writes the whole-catalogue counts plus the queue length to `feed_index_check_runs` and returns them.
- **The schedules** — `feed-index-check` daily at 03:53 UTC; `feed-reindex-drain` only while the queue holds listings.
- **Who may call them** — the three new tables are closed to the browser roles (RLS on, one closing policy, ALL to `service_role`); every new function is revoked from PUBLIC, `anon` and `authenticated`.
- **The rewrite** — the migration rewrites every active listing's rows with its tier and checks one state under brief SHARE locks.

## What E2b built

- **`feed_page(category, place, after, size)`** (STABLE, SECURITY DEFINER, reads `feed_index` as its owner) — one page of cards for a category (null = all categories) in a place (null = everywhere). Order (D108): premium, then featured, then regular; newest first inside each.
- **The ladder** — the chosen place, each parent up to its country, then everywhere. The page reads from the chosen place outward and stops at the first step that holds 8 or more listings; each listing appears once, under the narrowest step that holds it. The answer carries `ladder`, `steps` (step, placeId, shown) and each card's `step`.
- **The cursor** — `next` is the step and the last card's (tier rank, publish time, id); the next page continues after it, so a deep page costs what the first costs. `size` is 1 to 50 (20 by default).
- **Refusals** — `badSize`, `unknownCategory` (missing or inactive), `unknownPlace` (missing or inactive), `badCursor`, in the door's shape (cursor bundle C2a, INC-1224: `door_context('public')` then `door_refuse`, so the message is `code[:detail]` under P0D01, not `feed_page: <code>`). `seller_feed_page` refuses `badSize`, `badCursor` and `unknownSeller` the same way. The routes read them through `refusalCode`; any other failure is a 500, never a 404. A deactivated caller's feed read now refuses as the door shell refuses it (ruling 1, decision 5).
- **Who may call it** — `anon`, `authenticated` and `service_role` (named in scripts/public-surface-allowlist.txt); `feed_index` stays closed to the browser roles. A card carries the listing card's fields only, no seller.
- **`GET /api/feed`** — parameters `category`, `place` (uuids), `size` (1–50) and `after` (base64url of the cursor JSON). Answers: 200 `{ cards, ladder, steps, next }` with `Cache-Control: public, max-age=60, stale-while-revalidate=300`; 400 `badCategory`, `badPlace`, `badSize`, `badCursor`; 404 `unknownCategory`, `unknownPlace`; 502 for any other failure (logged as `[ssr-error]`). Every error is `no-store`. Anon client, no session, no in-process cache.
- **Slow-call warning** — a `feed_page` call over 5 s logs one `[slow-rpc] feed_page <ms>` line; an answer with no error whose `cards`, `ladder` or `steps` is not an array is a 502 (E3a.6, F4).

## What E3b built

- **The pages and the hook** — "/" and every "/c/<slug>" read `/api/feed` through `useFeed({ categoryId, placeId, enabled })` (src/features/feed/use-feed.ts), 20 cards a page, for the last place of the location row (none = everywhere). The browser never reads `listings` and never sorts; a non-200, a thrown fetch or a body `parseFeedPage` refuses is an error, never an empty page (F4).
- **The sections and their labels** — `feedSections` (src/features/feed/feed-page.ts) groups consecutive cards by ladder step. Step 1 has no label: the h1 reads `feed.headingIn` ("Listings in {place}") over the chosen place's own listings. Every heading says "in" (D127, the operator, 2026-10-10 — it replaced D125's one "Listings near {place}" heading: "a posting in dc can not be near LA despite being posted inside USA"): each wider place of the ladder is headed by its own name with `feed.headingIn` (the region or state, then the country — the node is looked up in the location path; a place not in the path gets no label), once per step; everywhere is `nav.allListings`; with no place chosen the h1 is `nav.allListings` ("All listings"). `feed.heading` ("Listings near {location}") and `feed.scopeAll` are no longer used; the keys stay, as `feed.views` did after DEC-165. Tests: FS-3, FS-4, FS-11, FS-13, FS-14; FP-5, FP-10; TR-22 (nightly) reads "All listings" as its unseeded English heading. With nothing in the chosen place, the invitation leads (D119, below); `feed-step-none` says so only when no invitation can be drawn.
- **Paging** — `feed-more` (44 px) is watched by an IntersectionObserver (rootMargin 0px); the next page loads only when it comes into view. A failed next page keeps the cards and offers Retry.
- **Not found** — the slug resolves through the whole tree (`categoryLookup`, INC-504); an unknown slug shows `feed-category-unknown` and asks the feed nothing; a failed tree read shows `feed-category-failed`. A top category shows its whole branch (INC-503).
- **The breadcrumbs** — the whole category path (`pathOf`), earlier segments linking to their pages (`breadcrumb-category-parent`).
- **The card** — no views count (DEC-165): nothing tracks views. Bundle 19 turn 6: its content links to `/l/<words>-<id>` when the row carries `publicId`; older rows with no public id render without a link.

## The speed judge (E3c)

- **`feed_bench(category, place, after, runs)`** (VOLATILE, SECURITY INVOKER, read-only) — calls `feed_page` `runs` times (1 to 200, else `feed_bench: badRuns`) at 20 cards a page and answers each call's milliseconds (measured inside the database), the last page's bytes and its cards. Executable by `service_role` only.
- **scripts/feed-bench.ts** — on ethio-staging only (it refuses any other project): seeds 100,500 scratch active listings (15 tops, 150 second-level, 9 third-level, 4 guests; 10 regions × 10 cities plus one empty city; 1 % premium, 3 % featured over 60 days; plus 500 in one leaf × one city), times six shapes (all/everywhere, top/country, leaf/city, top/empty city widening, page 50 by cursor, guest host/country) at 33 calls with 3 warm-ups, then removes every scratch row, seller and the market, and counts leftovers.
- **The scratch market (INC-1169, the tests and CI turn)** — the seed obeys the free-slot law (`listings_free_slot_guard`) as the browser tests do, in a market of its own (scripts/feed-bench-market.ts): a country on the first free user-assigned code (e2e/helpers/country-slot.ts), named with the bench's prefix (`e2e-bench-<run>-<letters>-market`, outside the country reaper's `E2E-Scratch-` names) and registered in `markets` as an `open` market BEFORE its settings row (INC-1519: C2b's trigger `market_row_check()` refuses a per-market row for a country with no `markets` row, and the bench's `createMarket` wrote the settings row first, so the weekly run failed `FAILED (insert the scratch market: badValue:country)`; the row goes with its country by `ON DELETE CASCADE`, after the cleanup removes the settings row) and kept closed so no picker shows it; its anchor place opened so `feed_page` reads it; its regions and cities under it; a `market_settings` row whose free number is the seed plan's largest per-seller baseline count plus one (50 for today's level mix), the included reach copied from the default row, no paid levels. The rows go round-robin over 2,048 sellers (256 until INC-1181: the guard counted 376–378 rows per insert and the seed took 1,925 s on 2026-11-16) (`e2e+bench-<run>-s<i>@ethio-e2e.invalid`, created and deleted 16 at a time), so each seller holds 47–49 baseline rows and the guard's count stays under fifty. FB-8 replays the guard over the plan. A crashed run's sellers, and by cascade their listings, go with the 24-hour sweep (e2e/global-teardown.ts); its country and market row go at the next run's pre-clean. The status file's seeded line names the seed's two costs apart, `seed S s (sellers A s, listings B s)` (INC-1181), and `sellers N · market <code> free <n>`.
- **The bench's database path on every push (INC-1519, DEC-589, FBP-1)** — the seed and the measure are exported (`seedBench`, `measureBench`, `removeBench`, `countLeftovers`, `countSellersAndMarkets`; a `Scale` of listings, hot rows and sellers, `FULL_SCALE` for the weekly run), so e2e/feed-bench-path.spec.ts runs the same path at 35 rows on whichever backend the browser tests run on (CI's temporary backend on every push): `createMarket` (the market's registry row asserted), the bench's own seed for a handful of ads, one shape (`leaf, city`) read through `feed_bench`, the bench's own cleanup, and leftovers counted — 0. It asserts no timing. The country comes from the worker's own slot of the scratch pool, so the two projects never pick the same code. FB-12 holds `createMarket`'s order of writes with a planted client (red on the order that wrote the settings row first); FB-13 plants the refusal. Nothing before this ran the bench's path on a push, so the bench gave no verdict from 22 November to the fix. To start the weekly bench by hand after a merge: Actions → Feed bench → Run workflow, on `dev`, once no CI, Nightly E2E or Guard Proof run is queued or running.
- **The pre-clean and the cleanup (INC-1174)** — both remove, in this order: the listings by title prefix, the categories with their pointers, the sellers (the pre-clean every bench seller under both prefixes, `e2e+bench-` and the earlier `e2e-bench-`; the cleanup its run's), the market rows of the bench's countries, the places (the slug-named cities and regions, then each market's cities, regions and anchor), the countries. A market is found by its country's name, never by the code a run picked. A cleanup failure after a seed failure is reported beside it.
- **`--clean`** — `bun scripts/feed-bench.ts --clean` on ethio-staging only: counts every bench row, seller and country, removes them as the pre-clean does, counts again and prints one line `feed-bench --clean: found <n> scratch rows; left <n>`; no status file; exit 0 only when none are left. Every id list the script sends is cut by chunkByLength (DEC-138), so no request carries a 1,000-id query string (INC-520).
- **Seeding** — listings are inserted 250 at a time; an insert that ends with a statement timeout waits 5 seconds and is tried again, at most 3 attempts in all; any other error fails at once. The reported seed time covers a failed seed too (INC-524).
- **The find engine's shapes (cursor stage 5, contract 10)** — every seeded ad answers three scratch filterable properties (a pick-one, a pick-several, a number) linked to the bench's top categories and is priced in one of three scratch currencies of the market's user-assigned code, their rates stored by `fx_store` and applied by `fx_apply` before the rows. Sixteen more shapes (`FIND_SHAPE_NAMES`: one filter, three filters, a number range, a price range across currencies, the same range asked of every ad at the applied rates (`any`, INC-2030; lane R5D), the four sorts, five searches, a filter no ad matches, the count) are asked of `find_page` and `find_count` through `find_bench` and timed inside the database (`clock_timestamp`, no round trip), against p95 ≤ 100 ms for a page and ≤ 150 ms for a search and for the count; the status file lists each with its bar, and a miss is a MISS. `find_bench(category, place, description, count, runs)` is `feed_bench`'s form (VOLATILE, SECURITY INVOKER, `service_role` only, the same run bounds, else `find_bench: badRuns`): it answers each call's milliseconds and the last answer's card count or count. The cleanup removes the properties and currencies with the rest. A shape the database cuts at its own limit (8 s a request on ethio-staging) is written as that limit, a miss, and the shapes after it are still timed (INC-1947). FB-15, FB-16, FB-18.
- **The workflow** — .github/workflows/feed-bench.yml, weekly on Sunday at 13:10 UTC (DEC-412: at least two hours before the earlier nightly cron, 15:30 UTC; 16:10 UTC until then, 05:10 UTC until DEC-171), with a ceiling of its own (the quiet window below), and on demand (each run writes and deletes about 1.3 million rows on the shared ethio-staging); it publishes docs/tracking/feed-bench-status.md to branch ci-evidence and is red on a miss or a failure.
- **The staging gate (DEC-168)** — before it writes anything the bench waits, up to 40 minutes, until no CI, Nightly E2E or Guard Proof run is queued or running (scripts/staging-gate.ts, read through the Actions API with the job's own token, `actions: read`); still busy → Verdict SKIPPED, with the runs named. While it seeds and measures it asks again at most every 15 seconds; when such a run has started it stops, cleans up and writes Verdict YIELDED. CI never waits. A SKIPPED or YIELDED run is red, and is dispatched again.
- **The quiet window (the tests and CI turn 2, ruling 4)** — a dispatched run yields to a CI, Nightly E2E or Guard Proof run from the moment that run is queued. Those are started by a push to a branch with an open pull request into dev (a docs-only push too), a merge into dev, a pull request opened, the nightly crons (15:30 and 16:30 UTC) and a Guard Proof dispatch. Runs 44892283273 and 44894899898 yielded that way: the first to the merge of pull request #89, the second to a docs-only push on this turn's own pull request. So a dispatch is made only when no such run is queued or in progress, and nothing of that kind happens until it completes. The window is the gate's wait plus about 25 minutes: run 44896403216 took 1,513 s from start to end (gate 2 s, seed 1,330 s, pre-clean and measure 7 s, cleanup 157 s, the other steps 17 s), and its job limit is the gate's whole wait, plus half as much again of the measured run: `GATE_WAIT_MINUTES` 40 + `RUN_ALLOWANCE_MINUTES` 65 = 105 minutes (scripts/feed-bench.ts; DEC-412, INC-1230), sized from run 51838505771 of 25 December, whose seed took 2,212 s because an ad now writes its answers and its words. The window to keep clear is therefore about 45 minutes. So every honest end (PASS, MISS, SKIPPED after the whole wait, YIELDED) is the script's own exit with its status file, and only a hang meets the limit; CF-CID-11 (scripts/conformance/ci-deadlines.test.ts) holds the workflow's number to the two constants.
- **The targets (D101 §5)** — p95 ≤ 50 ms per shape (nearest rank of 30 calls), one page ≤ 30,720 bytes. Under DEC-166 a red run is a MISS: an incident, and the database design is revised before the next screen bundle.
- **Only what was measured (INC-1228, the tests and CI turn 2)** — the measure step times the shapes of `SHAPE_NAMES` (scripts/feed-bench.ts), and `verdict()` judges against that list. `PASS: every target met` is printed only when every shape and the page size were measured and met their targets. Each value not measured gets its own line: `NOT MEASURED: "<shape>"` and `NOT MEASURED: page size` in the log, `- Not measured: "<shape>"` and `Page size …: not measured` in the status file. An unmeasured page size is null, never 0. A failed, yielded or skipped run keeps its outcome and exit code. A run that neither failed nor yielded and measured less than everything is a MISS. Runs 44892283273 and 44894899898 had yielded before measuring anything and still printed the PASS line and `0 bytes`. FB-10 and FB-11 hold the law.
- **Not measured here** — the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.

## D119 — the invite card (2026-10-09)

- **Who sees it** — the chosen place only (the last place of the location row; never the everywhere feed), while it holds fewer than 4 listings of the category on screen (`inviteShown`, `INVITE_BELOW = 4`, src/features/feed/feed-page.ts; on the home page every category counts). The widening threshold (8) is unchanged.
- **Where** — `feed-invite` (src/components/marketplace/invite-card.tsx) is the last item of the chosen place's row. When the place has none, it leads alone in section 1, before the wider places, and replaces the `feed-step-none` note. With nothing anywhere, the card leads alone in the same way (the operator's walk, 2026-10-09); the empty box (`feed-empty`) is retired (D215).
- **The look** — gold (DEC-169, the gold token's third placement): a gold border and tint, a star in a gold circle, and the green Post listing button.
- **"Be the first" only where nobody has advertised (the operator, 2026-10-10)** — with some listings in the place the card reads `feed.invite.placeMore` ("Advertise in {place}.") or `feed.invite.placeCategoryMore` ("Advertise {category} in {place}.") — without "too" (the operator, 2026-10-10); `placeCount` (feed-page.ts) decides. Tests: FS-3, FS-8 (some listings), FS-4, FS-10 ("Be the first"), FP-9.
- **The words** — `feed.invite.place` on the home page ("Be the first to advertise in {place}.") and `feed.invite.placeCategory` on a category page ("Be the first to advertise {category} in {place}."); the Amharic is the operator's own. The button is `nav.postListing`.
- **The address** — `feed-invite-post` opens `/post?place=<id>`, with `category=<id>` as well on a category page (docs/features/posting.md, D119).
- **Tests** — FS-3 and FS-4 (changed), FS-8..FS-10; FP-8.
- **The grid (D123, 2026-10-10)** — three cards a row on a phone, four from 640 px, five from 1024 px; below 11rem the card is compact (smaller type and padding, a container query in listing-card.tsx); the invitation is one card among the others, the size of a card, compact below 11rem as well (the operator, 2026-10-10). Tests: FS-12, and shell.spec's grid test (3 / 4 / 5).

## D215 — the invitation card on every list (2026-10-18)

- **Where** — alone on an empty list, with or without a chosen place; the last card of a complete list (it joins once the last page has loaded); D119's place rules unchanged. One card per page at most. `inviteSpot` (src/features/feed/feed-page.ts) names the spot: `alone`, `lead`, `afterPlace` or `end` (the card's `data-at`).
- **The words with no place** — `feed.invite.none`, `feed.invite.noneMore`, `feed.invite.noneCategory`, `feed.invite.noneCategoryMore`; "Be the first" only while no listing is shown. The link carries the category only (`/post?category=<id>`, or `/post`).
- **Tests** — FS-2, FS-9, FS-17, FS-18; FP-14; LC-7.

## What it does not do yet

- The rail's highlight and the subcategory menus (D98).
- The place kept on the account and the "different place" notice (D106, D107).

## Migration

The E1 migration under supabase/migrations/ (the database tool names it) with its self-mark; the mark is recorded in docs/\_changelog.md for this turn.

The E2a migration follows it with its own self-mark, recorded in docs/\_changelog.md.

The E2b migration follows with its own self-mark, recorded in docs/\_changelog.md.

Tests: scripts/feed-bench.test.ts (FB-1..FB-13), e2e/feed-bench-path.spec.ts (FBP-1), e2e/feed-index.spec.ts (FE-1..FE-14), e2e/feed-route.spec.ts (FR-1..FR-8), e2e/feed-screens.spec.ts (FS-1..FS-10), src/features/feed/feed-page.test.ts (FP-1..FP-8), areas `feed` and `feed-bench` in scripts/e2e-select.ts.

## One card size (bundle 11 V2b; the operator, 2026-10-11)

"Cards … consistent same size and no size difference between the different cards in all screens." Every card on the listings pages (home and category, `src/components/marketplace/feed.tsx`) is one size at a given width:

- the grid's rows are equal (`auto-rows-fr`) and each card fills its cell (`h-full`);
- the listing card lays out the same slots in the same places: the picture (4 : 3) with the Premium or Featured pill on its top corner (no longer beside the title); the title on one line; the price slot sized for its longest common case — a compact card (below 11rem: three or four a row) reserves 58 px, room for two lines of price and the Negotiable pill; a wider card 44 px; the place on the last line, kept (empty) when the card has none;
- the invitation (D119, DEC-169) fills its cell and fits a listing card's height: a smaller star, the sentence held to six lines on a compact card and four on a wider one (the whole sentence stays in the page for a screen reader).

Measured on a local build at 360, 400, 640, 768, 1024, 1280 and 1440 px, across two sections and with the invitation: every card within 1 px. A rarer, longer price (three lines of price and the Negotiable pill on a compact card) still shows whole, and its row grows with it. Tests: LC-1 and LC-2 (src/components/marketplace/listing-card.test.tsx); FS-12 (the invitation is a card's height on a phone) and FS-3 (every card on the page one height).

## Bundle 13, turn 3 — each card's cover photo (INC-606)

`feed_page` adds `coverPhotoId` to every card: `(SELECT p.id FROM listing_photos p WHERE p.listing_id = f.listing_id AND p.exif_stripped ORDER BY p.display_order LIMIT 1)`, one indexed lookup per card. The card draws the photo through the links route (docs/features/media-pipeline.md); a card without one draws the category's picture.

## Bundle 16, turn 3c — a sold ad for 30 days (D175 1)

The index holds every SHOWN listing with a publish time: a live one, and a sold one for 30 days after `sold_at`, with rank -1 so a page reads it after every live listing of its place (newest first among the sold). The widening counts live listings only (`tier_rank >= 0`). The listing triggers rewrite a sold ad's rows on a sale, a relist and a deletion, and the reindex queue takes sold ads too. `feed_page` joins live ads and sold ones within their 30 days, so an ad leaves the feed the moment its 30 days end; the daily `feed_index_check_sweep` then removes its rows and reports how many ads it took out (`sold_left_feed`). `feed_index_check` follows the same rule and counts `sold_shown`. Each card gains `soldWord` (sold, rented or filled; null for a live ad), `reserved` and `priceWas` (the old price while "Price reduced" stands, 14 days) — the same texts as `my_listings`' row.

Bundle 19 turn 27 — the card photos arrive sooner (DEC-195's quick fixes): the first six cards of a grid load at once with high fetch priority, the rest lazily; the page preconnects to the photo server's origin; /api/feed answers with `coverLinks` (card and thumb, signed for a visitor exactly as /api/media/photo-links signs them, one shared server function) so its cards ask no second request — an answer without links falls back to the request; the next step (one signed link per photo reused for its hour) is specified separately.

Foundations turn 7 (INC-862 T3): the feed/seller/options boundary, cursor, cache and explicit answer changes are recorded in [routes.md](routes.md).

## P-2 (c) c2a — each card carries its level; the answer carries the level rows (DEC-351 §8, DEC-352)

Every card answers `level: {key, placement, badge}` beside `tier` (the column keeps its name),
precomputed into `feed_index` (M-3c-a), and each answer of `feed_page`, `seller_feed_page` and
`my_saved_listings` carries one `levels` dictionary of the enabled level rows. `parseCard` keeps a
card whose level key the dictionary does not hold — its own look, no word (INC-1079; FP-3); a
card's `level` that names another key is refused. `/api/feed` and `/api/seller` pass `levels` on
and answer a server error without it (FD-5, SLR-5). The feed's order is the door's (`tier_rank`):
`ranking.ts` is gone. The readers seed the levels store (docs/features/levels-store.md).

## Cursor stage 5 (C5A) — the find engine (DEC-921)

What a buyer asks for is read in one place and judged in one place:

- `find_normalise(category, description)` reads the description (sort, here, photos, price, filters) into one shape
  and refuses anything else (`badFind`, `unknownFilter`, `badFilterValue`, `tooManyFilters`,
  `unknownCurrency`); `find_passes(listing, description)` answers whether one ad matches.
- The filter test is written once, in `find_passing(listings, description)` (`service_role` only), which answers the
  ones of a set that match; `find_passes` asks it for one.
- `find_ids` picks the matching ads: a list filter held by fewer ads than one walk reads answers from its exact set
  first; otherwise it walks the feed's order while that is cheap, else starts from the smallest filter set
  (`facet_sizes`), within fixed bounds. Each walk, and each exact-set read, reads its rows in order, asks
  `find_passing` once for all of them and returns the passing ones in that order. The first walk of a page is short,
  20 rows for each ad the page still needs and 200 at least; only a page it does not fill goes on to walks of 2,000
  (INC-1949).
- `find_page`, `find_count` (capped at `count_most`, a number of `search_settings`) and `find_filters` (a category's filter panel, versioned) are the
  readers; `listing_cards` is the one card builder, used by `feed_page` and `seller_feed_page` too.
- A filter shows once its link has a `filter_rank` (1 to 99; `links.csv`, set by the curator's file). Each filter also
  says what the posting form knows of it: `depends_on` (the filter its list hangs under), each such option's `parent`,
  and `when` (the form's condition). `src/features/feed/find-dependence.ts` alone reads them (DEC-940): a hanging list
  waits for its parent's answer and offers what belongs to it; a conditional filter leaves when an answer rules it out,
  and stands from the start only when the form asks it for at least half of the controlling question's answers.
- The answers table `listing_facets` and `feed_index.cmp_price` are written by `listing_find_refresh` from the feed
  triggers, the photo triggers and a row trigger on price and attribute edits; the job `find-refresh` drains
  `find_refresh_queue`, `facet-sizes` recounts, and `feed_index_check_sweep` repairs any ad whose rows differ.
- Each queued ad is refreshed in a block of its own (lane C5J, INC-1760): one whose refresh fails keeps nothing, is
  counted and goes to the back of the queue, and the rest are still refreshed (an entry queued again while the run
  works, or held by another writer at that moment, keeps that writer's time: the run does not move it);
  `find_refresh_run` answers
  `{done, failed}`, and `job_run` shows a run that left ads behind as failed (`rows_failed`). `fx_apply` holds each
  currency the same way and answers `failed` beside `currencies` and `queued`.
- A currency is a filter of its own (DEC-944). Every ad with a fixed price has a `$currency` answer and an `$amount`
  answer, the amount as its seller typed it. A price with a currency (`cur`) keeps the ads priced in it, and `min` and
  `max` beside it are read in it: no rate is needed. A price with no currency is every currency: its amounts are the
  reference currency's and compare with `$price` at the applied rates. With `any` beside a currency (INC-2030) the
  amounts are read in that currency and asked of every ad, turned at its applied rate; a currency with no rate answers
  `noRate`. A period is any of the six an ad may hold (INC-1945). `find_filters` answers `price.currencies`: the
  currencies a shown ad is priced in and the open markets' own, in the curated order (`currencies.display_order`).
- On the page the price starts from every currency and the viewing market's own is the first to choose. While every
  currency stands, an amount is read in the viewing market's own and asked of every ad (`pany=1` beside `cur`,
  lane L5N), and a line under it says that the official rate sets the others beside it (DEC-874); the address keeps
  the currency it was read in, wherever it is opened. An amount asks; every currency or a period alone does not
  (`filter-price.tsx`, `find-rows.ts`, `find-spec.ts`).
- Prices compare across currencies through `fx_rate` (the service's daily rate, staff's hand rate wins), applied by
  the job `fx-apply`; `fx_table()` publishes the rates, and the staff doors `admin_fx_rates`,
  `admin_fx_hand_set` and `admin_fx_hand_clear` read and set them.
- The rates come by themselves (DEC-857): the route job `fx-fetch` reads the service once a day at 03:10 UTC
  (`src/server/rates/fetch.ts`, the key in the server's `EXCHANGE_RATE_API_KEY`) and hands the day to `fx_store`; without
  the key the run fails as `not_configured` on Admin → Operations and the rates in force stay.
- A service rate more than 30% from the rate in force is held (`fx_held_rates`), not stored; a later day's reading within
  30% of the held one is the new level and is stored, so a devaluation is taken a day later and nobody sets a rate. `fx_table` answers the applied rate of each currency in use.
- Every ad of a price-enabled category has a `$period` answer. A scope takes periods when the browsed category or one
  below it does (`find_takes_periods`, DEC-929): a price bound then compares one period, the browsed category's unless
  another is asked, and the panel offers the choice.
- Undoing an attribute or category import gives each link its filter order back with its other columns
  (`scripts/conformance/link-undo.test.ts`).
- The routes: `GET /api/feed` with `sort`, `here`, `photos`, `pmin`, `pmax`, `cur`, `pany`, `per` or `f` builds the raw
  description and reads `find_page` (a request with none takes the plain path, unchanged); `GET /api/feed/count`,
  `GET /api/feed/filters` and `GET /api/rates` (`docs/features/routes.md`). The feed and count routes are metered by
  address (`findAddress`, `findCountAddress`). Route tests: FNDR-1 to FNDR-6.
- Guards: FRD-1, FRD-2 and FRD-4 (`scripts/conformance/find-readers.test.ts`) name the readers of `listing_facets`,
  of the card builder's fields and of the rate tables.

## The daily check, and what the rates say (lane C5C)

- `feed_find_off` names the ads whose answers, search record or comparison price are not what they owe (INC-1910). The sweep asks it once, repairs those ads, and reads only them again; `feed_index_rows_check` is the check of the feed's own rows, and `feed_index_check` answers as before.
- `fx_table` names the `reference` currency its rates are counted in, so no reader writes one; `admin_fx_rates` answers each rate as a number and, whole, as `text` (INC-1930).
- A seller's count of live ads (`seller_regular_live`) starts from the seller's own ads, never from the places of the country (INC-1948).
