# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51338074616
- Commit: ef4587f9782928f54efe78c34c2b65c73e046066
- Timestamp (UTC): 2026-12-23T13:31:29.436Z
- Verdict: MISS
- Listings seeded: 100500 · seed 1715.1 s (sellers 118.0 s, listings 1568.6 s) · cleanup 179.7 s · leftovers 0 · sellers 2048 · market QM free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |
| all, everywhere | 30 | 4.29 | 5.06 | 5.42 | 20 |
| top, country | 30 | 3.98 | 5.03 | 5.22 | 20 |
| leaf, city | 30 | 3.46 | 5.10 | 5.29 | 20 |
| top, city, widening | 30 | 3.29 | 3.90 | 4.26 | 20 |
| page 50 by cursor | 30 | 3.58 | 3.96 | 4.20 | 20 |
| guest host, country | 30 | 3.44 | 5.97 | 6.33 | 20 |

- Page size (all categories, everywhere): 15094 bytes (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.

| Find shape | Runs | p50 ms | p95 ms | Max ms | Answered | Bar ms |
| --- | --- | --- | --- | --- | --- | --- |
| one list filter | 30 | 45.42 | 48.31 | 50.57 | 20 | 100 |
| three filters | 30 | 58.44 | 65.73 | 75.41 | 20 | 100 |
| number range | 30 | 51.57 | 59.71 | 114.77 | 20 | 100 |
| price range, across currencies | 30 | 46.07 | 51.38 | 53.86 | 20 | 100 |
| sort best | 30 | 5.74 | 6.76 | 7.23 | 20 | 100 |
| sort new | 30 | 5.67 | 7.83 | 7.98 | 20 | 100 |
| sort price low | 30 | 5.80 | 6.60 | 7.21 | 20 | 100 |
| sort price high | 30 | 5.75 | 6.84 | 7.57 | 20 | 100 |
| no match | 30 | 101.32 | 110.07 | 113.89 | 0 | 100 |
| count | 30 | 129.99 | 146.43 | 149.33 | 1000 | 150 |

- The find shapes are timed inside the database by find_bench, as feed_bench times feed_page.
