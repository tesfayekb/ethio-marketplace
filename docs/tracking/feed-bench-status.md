# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51957945164
- Commit: 42fa03d2770e2f5c3480912bb7b7180780224774
- Timestamp (UTC): 2026-12-26T14:33:26.055Z
- Verdict: MISS
- Listings seeded: 100500 · seed 1727.1 s (sellers 124.7 s, listings 1572.5 s) · cleanup 200.6 s · leftovers 0 · sellers 2048 · market QM free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |
| all, everywhere | 30 | 4.21 | 4.83 | 5.39 | 20 |
| top, country | 30 | 3.35 | 4.37 | 4.38 | 20 |
| leaf, city | 30 | 3.26 | 4.01 | 4.34 | 20 |
| top, city, widening | 30 | 3.70 | 4.57 | 4.80 | 20 |
| page 50 by cursor | 30 | 4.28 | 4.82 | 4.88 | 20 |
| guest host, country | 30 | 3.47 | 4.06 | 4.36 | 20 |

- Page size (all categories, everywhere): 15334 bytes (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.

| Find shape | Runs | p50 ms | p95 ms | Max ms | Answered | Bar ms |
| --- | --- | --- | --- | --- | --- | --- |
| one list filter | 30 | 21.21 | 42.56 | 50.26 | 20 | 100 |
| three filters | 30 | 29.56 | 37.10 | 37.89 | 20 | 100 |
| number range | 30 | 18.66 | 21.15 | 27.24 | 20 | 100 |
| price range, across currencies | 30 | 12.77 | 19.72 | 19.77 | 20 | 100 |
| sort best | 30 | 5.04 | 6.24 | 6.49 | 20 | 100 |
| sort new | 30 | 5.19 | 6.48 | 7.59 | 20 | 100 |
| sort price low | 30 | 5.01 | 5.84 | 5.96 | 20 | 100 |
| sort price high | 30 | 5.20 | 6.27 | 6.66 | 20 | 100 |
| search, a rare word | 30 | 12.93 | 26.63 | 28.18 | 20 | 150 |
| search, a word of thousands | 30 | 67.76 | 86.20 | 90.79 | 20 | 150 |
| search, a word every ad holds | 30 | 10.62 | 13.19 | 13.55 | 20 | 150 |
| search with a filter | 30 | 66.74 | 73.34 | 73.96 | 20 | 150 |
| search, newest | 30 | 10.14 | 12.03 | 12.64 | 20 | 150 |
| no match | 30 | 10.08 | 12.46 | 15.41 | 0 | 100 |
| count | 30 | 99.94 | 160.22 | 172.73 | 1000 | 150 |

- The find shapes are timed inside the database by find_bench, as feed_bench times feed_page.
