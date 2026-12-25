# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51838505771
- Commit: aad29cd2ff4dc50709faed1dbb6e65e8d8fb89ee
- Timestamp (UTC): 2026-12-25T20:29:02.464Z
- Verdict: FAILED (find_bench search, a word of thousands: canceling statement due to statement timeout)
- Listings seeded: 100500 · seed 2211.6 s (sellers 123.2 s, listings 2024.3 s) · cleanup 273.4 s · leftovers 0 · sellers 2048 · market QM free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |
| all, everywhere | 30 | 4.47 | 5.32 | 6.37 | 20 |
| top, country | 30 | 3.83 | 5.51 | 5.83 | 20 |
| leaf, city | 30 | 3.36 | 4.79 | 5.32 | 20 |
| top, city, widening | 30 | 3.82 | 4.47 | 4.72 | 20 |
| page 50 by cursor | 30 | 3.74 | 4.74 | 4.89 | 20 |
| guest host, country | 30 | 3.23 | 3.86 | 4.05 | 20 |

- Page size (all categories, everywhere): 15327 bytes (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.

| Find shape | Runs | p50 ms | p95 ms | Max ms | Answered | Bar ms |
| --- | --- | --- | --- | --- | --- | --- |
| one list filter | 30 | 49.86 | 52.28 | 54.24 | 20 | 100 |
| three filters | 30 | 66.26 | 71.32 | 71.46 | 20 | 100 |
| number range | 30 | 54.92 | 60.53 | 67.16 | 20 | 100 |
| price range, across currencies | 30 | 55.61 | 64.64 | 187.48 | 20 | 100 |
| sort best | 30 | 6.16 | 7.78 | 8.09 | 20 | 100 |
| sort new | 30 | 6.04 | 7.02 | 10.71 | 20 | 100 |
| sort price low | 30 | 6.55 | 8.81 | 11.95 | 20 | 100 |
| sort price high | 30 | 7.67 | 8.67 | 8.92 | 20 | 100 |
| search, a rare word | 30 | 1551.34 | 1729.79 | 1900.29 | 20 | 150 |

- Not measured: "search, a word of thousands"
- Not measured: "search, a word every ad holds"
- Not measured: "search with a filter"
- Not measured: "search, newest"
- Not measured: "no match"
- Not measured: "count"
- The find shapes are timed inside the database by find_bench, as feed_bench times feed_page.
