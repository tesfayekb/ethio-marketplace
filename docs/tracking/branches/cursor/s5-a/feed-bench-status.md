# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51210398812
- Commit: f109789b888f10a085d0b4ed353990c451cdd380
- Timestamp (UTC): 2026-12-23T01:14:36.578Z
- Verdict: MISS
- Listings seeded: 100500 · seed 1782.3 s (sellers 120.7 s, listings 1612.9 s) · cleanup 236.7 s · leftovers 0 · sellers 2048 · market QM free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |
| all, everywhere | 30 | 4.32 | 5.60 | 5.73 | 20 |
| top, country | 30 | 3.71 | 4.37 | 4.62 | 20 |
| leaf, city | 30 | 3.45 | 3.90 | 4.16 | 20 |
| top, city, widening | 30 | 3.32 | 4.13 | 4.25 | 20 |
| page 50 by cursor | 30 | 3.61 | 4.09 | 4.13 | 20 |
| guest host, country | 30 | 3.31 | 5.09 | 8.49 | 20 |

- Page size (all categories, everywhere): 15097 bytes (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.

| Find shape | Runs | p50 ms | p95 ms | Max ms | Answered | Bar ms |
| --- | --- | --- | --- | --- | --- | --- |
| one list filter | 30 | 107.89 | 140.32 | 198.46 | 20 | 100 |
| three filters | 30 | 124.02 | 136.07 | 139.60 | 20 | 100 |
| number range | 30 | 114.85 | 144.08 | 161.68 | 20 | 100 |
| price range, across currencies | 30 | 121.59 | 143.65 | 152.05 | 20 | 100 |
| sort best | 30 | 100.97 | 118.83 | 126.37 | 20 | 100 |
| sort new | 30 | 105.71 | 166.58 | 178.89 | 20 | 100 |
| sort price low | 30 | 104.79 | 173.78 | 188.56 | 20 | 100 |
| sort price high | 30 | 101.53 | 144.92 | 146.79 | 20 | 100 |
| no match | 30 | 453.51 | 482.23 | 493.77 | 0 | 100 |
| count | 30 | 374.25 | 544.13 | 692.07 | 1000 | 100 |

- The find shapes are timed from the runner, the round trip included.
