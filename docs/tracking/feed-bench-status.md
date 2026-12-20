# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50629832879
- Commit: 5b734e704782de741488b8891601ddac96aac254
- Timestamp (UTC): 2026-12-20T13:39:58.278Z
- Verdict: PASS
- Listings seeded: 100500 · seed 1327.4 s (sellers 134.1 s, listings 1162.1 s) · cleanup 190.1 s · leftovers 0 · sellers 2048 · market QM free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |
| all, everywhere | 30 | 3.73 | 5.83 | 10.67 | 20 |
| top, country | 30 | 2.35 | 4.29 | 4.67 | 20 |
| leaf, city | 30 | 2.20 | 2.62 | 2.92 | 20 |
| top, city, widening | 30 | 2.57 | 2.92 | 2.98 | 20 |
| page 50 by cursor | 30 | 3.33 | 4.08 | 4.15 | 20 |
| guest host, country | 30 | 2.26 | 3.63 | 3.73 | 20 |

- Page size (all categories, everywhere): 15005 bytes (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.
