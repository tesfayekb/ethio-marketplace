# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49114244100
- Commit: 54dbde3cd3b00fdebe9f1d3d6dd7fd49c0c64d4d
- Timestamp (UTC): 2026-12-13T13:39:04.259Z
- Verdict: PASS
- Listings seeded: 100500 · seed 1209.1 s (sellers 116.4 s, listings 1064.0 s) · cleanup 146.3 s · leftovers 0 · sellers 2048 · market QN free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |
| all, everywhere | 30 | 2.33 | 3.17 | 3.20 | 20 |
| top, country | 30 | 2.30 | 2.81 | 3.04 | 20 |
| leaf, city | 30 | 2.22 | 2.65 | 2.91 | 20 |
| top, city, widening | 30 | 2.48 | 3.06 | 3.73 | 20 |
| page 50 by cursor | 30 | 3.85 | 5.12 | 6.46 | 20 |
| guest host, country | 30 | 2.19 | 2.62 | 2.67 | 20 |

- Page size (all categories, everywhere): 15006 bytes (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.
