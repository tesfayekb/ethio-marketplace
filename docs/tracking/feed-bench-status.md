# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51887195832
- Commit: 7c1f3a99802ccfc206337869d82dcf4951d54a10
- Timestamp (UTC): 2026-12-26T03:46:14.200Z
- Verdict: MISS
- Listings seeded: 100500 · seed 2545.0 s (sellers 120.2 s, listings 2383.4 s) · cleanup 223.4 s · leftovers 0 · sellers 2048 · market QM free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |
| all, everywhere | 30 | 4.64 | 5.14 | 5.32 | 20 |
| top, country | 30 | 3.69 | 4.52 | 4.61 | 20 |
| leaf, city | 30 | 3.56 | 4.74 | 5.54 | 20 |
| top, city, widening | 30 | 3.63 | 4.47 | 4.57 | 20 |
| page 50 by cursor | 30 | 4.41 | 5.02 | 5.04 | 20 |
| guest host, country | 30 | 3.81 | 5.32 | 5.50 | 20 |

- Page size (all categories, everywhere): 15327 bytes (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.

| Find shape | Runs | p50 ms | p95 ms | Max ms | Answered | Bar ms |
| --- | --- | --- | --- | --- | --- | --- |
| one list filter | 30 | 54.93 | 94.46 | 97.12 | 20 | 100 |
| three filters | 30 | 73.90 | 84.50 | 85.52 | 20 | 100 |
| number range | 30 | 57.68 | 62.24 | 63.31 | 20 | 100 |
| price range, across currencies | 30 | 57.56 | 75.69 | 77.18 | 20 | 100 |
| sort best | 30 | 6.58 | 7.69 | 9.85 | 20 | 100 |
| sort new | 30 | 6.72 | 8.53 | 9.07 | 20 | 100 |
| sort price low | 30 | 6.32 | 7.98 | 9.40 | 20 | 100 |
| sort price high | 30 | 6.46 | 7.72 | 8.59 | 20 | 100 |
| search, a rare word | 30 | 21.89 | 38.82 | 46.54 | 20 | 150 |
| search, a word of thousands | 30 | 117.52 | 160.97 | 227.46 | 20 | 150 |
| search, a word every ad holds | 30 | 45.97 | 54.23 | 59.53 | 20 | 150 |
| search with a filter | 30 | 69.06 | 81.52 | 81.61 | 20 | 150 |
| search, newest | 30 | 42.78 | 50.56 | 51.84 | 20 | 150 |
| no match | 30 | 10.82 | 14.79 | 15.12 | 0 | 100 |
| count | 30 | 170.48 | 194.10 | 197.83 | 1000 | 150 |

- Near its bar: "one list filter" p95 94.46 ms of 100 ms (INC-1917)
- The find shapes are timed inside the database by find_bench, as feed_bench times feed_page.
