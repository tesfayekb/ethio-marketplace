# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51952425069
- Commit: 42fa03d2770e2f5c3480912bb7b7180780224774
- Timestamp (UTC): 2026-12-26T13:15:32.574Z
- Verdict: FAILED (insert listings: canceling statement due to statement timeout)
- Listings seeded: 500 · seed 243.4 s (sellers 127.1 s, listings 51.1 s) · cleanup 35.7 s · leftovers 0 · sellers 2048 · market QM free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |

- Not measured: "all, everywhere"
- Not measured: "top, country"
- Not measured: "leaf, city"
- Not measured: "top, city, widening"
- Not measured: "page 50 by cursor"
- Not measured: "guest host, country"
- Page size (all categories, everywhere): not measured (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.

| Find shape | Runs | p50 ms | p95 ms | Max ms | Answered | Bar ms |
| --- | --- | --- | --- | --- | --- | --- |

- Not measured: "one list filter"
- Not measured: "three filters"
- Not measured: "number range"
- Not measured: "price range, across currencies"
- Not measured: "sort best"
- Not measured: "sort new"
- Not measured: "sort price low"
- Not measured: "sort price high"
- Not measured: "search, a rare word"
- Not measured: "search, a word of thousands"
- Not measured: "search, a word every ad holds"
- Not measured: "search with a filter"
- Not measured: "search, newest"
- Not measured: "no match"
- Not measured: "count"
- The find shapes are timed inside the database by find_bench, as feed_bench times feed_page.
