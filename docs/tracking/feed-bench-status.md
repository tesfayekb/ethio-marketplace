# Feed bench (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47744725569
- Commit: cad7de201c6fd71a065cac8cb17715668401e1fb
- Timestamp (UTC): 2026-12-07T04:18:29.547Z
- Verdict: PASS
- Listings seeded: 100500 · seed 1227.8 s (sellers 124.4 s, listings 1040.9 s) · cleanup 252.0 s · leftovers 0 · sellers 2048 · market QM free 50

| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |
| --- | --- | --- | --- | --- | --- |
| all, everywhere | 30 | 2.05 | 2.10 | 2.12 | 20 |
| top, country | 30 | 2.14 | 2.51 | 2.55 | 20 |
| leaf, city | 30 | 2.11 | 2.20 | 2.27 | 20 |
| top, city, widening | 30 | 2.26 | 2.46 | 3.06 | 20 |
| page 50 by cursor | 30 | 3.10 | 3.61 | 3.66 | 20 |
| guest host, country | 30 | 2.13 | 2.35 | 2.41 | 20 |

- Page size (all categories, everywhere): 15005 bytes (target ≤ 30720)
- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.
- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.
