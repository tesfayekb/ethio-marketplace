# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51357512429
- Commit: 42d00119682043a2e11eb04dd42a0ca106fe951f
- Timestamp (UTC): 2026-12-23T15:12:01.195Z
- Verdict: PASS
- Listings seeded: 100500 · seed 1833.3 s (sellers 126.5 s, listings 1639.0 s) · cleanup 299.1 s · leftovers 0 · sellers 2048 · market QM free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |
| all, everywhere | 30 | 4.74 | 5.84 | 6.59 | 20 |
| top, country | 30 | 4.17 | 5.24 | 6.33 | 20 |
| leaf, city | 30 | 3.49 | 3.70 | 4.35 | 20 |
| top, city, widening | 30 | 4.17 | 6.06 | 6.09 | 20 |
| page 50 by cursor | 30 | 3.94 | 5.01 | 5.39 | 20 |
| guest host, country | 30 | 3.67 | 4.11 | 4.24 | 20 |

- Page size (all categories, everywhere): 15094 bytes (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.

| Find shape | Runs | p50 ms | p95 ms | Max ms | Answered | Bar ms |
| --- | --- | --- | --- | --- | --- | --- |
| one list filter | 30 | 47.22 | 56.23 | 59.84 | 20 | 100 |
| three filters | 30 | 60.00 | 66.60 | 74.63 | 20 | 100 |
| number range | 30 | 50.05 | 56.79 | 59.84 | 20 | 100 |
| price range, across currencies | 30 | 47.21 | 49.87 | 52.64 | 20 | 100 |
| sort best | 30 | 5.87 | 6.72 | 6.76 | 20 | 100 |
| sort new | 30 | 5.92 | 6.70 | 6.75 | 20 | 100 |
| sort price low | 30 | 5.64 | 7.09 | 9.17 | 20 | 100 |
| sort price high | 30 | 5.80 | 6.43 | 6.95 | 20 | 100 |
| no match | 30 | 9.44 | 11.67 | 11.70 | 0 | 100 |
| count | 30 | 123.96 | 142.47 | 149.23 | 1000 | 150 |

- The find shapes are timed inside the database by find_bench, as feed_bench times feed_page.
