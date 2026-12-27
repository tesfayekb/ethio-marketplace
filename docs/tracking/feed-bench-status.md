# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52113687427
- Commit: bbea5f558678a1becb82814fa89dbb6695d4563c
- Timestamp (UTC): 2026-12-27T13:46:14.791Z
- Verdict: PASS
- Listings seeded: 100500 · seed 1726.5 s (sellers 119.9 s, listings 1557.1 s) · cleanup 227.9 s · leftovers 0 · sellers 2048 · market QM free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |
| all, everywhere | 30 | 4.18 | 4.94 | 5.22 | 20 |
| top, country | 30 | 3.85 | 5.45 | 5.49 | 20 |
| leaf, city | 30 | 3.98 | 4.77 | 4.98 | 20 |
| top, city, widening | 30 | 3.73 | 5.15 | 8.08 | 20 |
| page 50 by cursor | 30 | 4.56 | 6.00 | 6.19 | 20 |
| guest host, country | 30 | 3.39 | 4.08 | 4.12 | 20 |

- Page size (all categories, everywhere): 15327 bytes (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.

| Find shape | Runs | p50 ms | p95 ms | Max ms | Answered | Bar ms |
| --- | --- | --- | --- | --- | --- | --- |
| one list filter | 30 | 18.13 | 20.59 | 20.84 | 20 | 100 |
| three filters | 30 | 27.93 | 32.26 | 39.13 | 20 | 100 |
| number range | 30 | 18.83 | 22.18 | 24.01 | 20 | 100 |
| price range, across currencies | 30 | 33.24 | 39.52 | 40.55 | 20 | 100 |
| sort best | 30 | 5.25 | 6.11 | 6.46 | 20 | 100 |
| sort new | 30 | 5.00 | 6.19 | 6.87 | 20 | 100 |
| sort price low | 30 | 5.33 | 6.18 | 8.38 | 20 | 100 |
| sort price high | 30 | 5.24 | 6.22 | 6.26 | 20 | 100 |
| search, a rare word | 30 | 11.59 | 15.44 | 16.24 | 20 | 150 |
| search, a word of thousands | 30 | 62.47 | 91.48 | 104.45 | 20 | 150 |
| search, a word every ad holds | 30 | 10.63 | 11.74 | 13.79 | 20 | 150 |
| search with a filter | 30 | 65.32 | 74.79 | 76.34 | 20 | 150 |
| search, newest | 30 | 10.23 | 11.83 | 12.96 | 20 | 150 |
| no match | 30 | 9.58 | 11.59 | 12.72 | 0 | 100 |
| count | 30 | 79.07 | 84.31 | 84.49 | 1000 | 150 |

- The find shapes are timed inside the database by find_bench, as feed_bench times feed_page.
