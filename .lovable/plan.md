# Lovable L9 — band controls 44 px on touch (INC-1391, DEC-536/537)

Base 9c1d67ec3 (HEAD equals it). Dev CI 7fe6324: SUCCESS (run 46552156847; tree proven by 46543500114). Plan only; nothing changed.

## Conflict (needs a ruling first)
- Knowledge ROLE puts e2e/** on the NEVER list; its exceptions do not include spec files, and J3 lets me run e2e only in a task titled BROWSER-TEST TRIAL. This task makes the specs mine. I need the supervisor's exact exception text (as for crawl-pages.ts) before I edit e2e/*.spec.ts; otherwise the spec half returns to Cursor.

## Form chosen per control (the census's law: unprefixed = touch, `md:pointer-fine:` = today)
- Band row (band-row.ts:10): `h-11 min-h-11 max-h-11 shrink-0 md:pointer-fine:h-10 md:pointer-fine:min-h-10 md:pointer-fine:max-h-10`. One source, so every band row (location, tabs, crumbs in app-shell.tsx:1172, panel header) keeps one height and the menu's first row stays on a band boundary.
- Track (BAND_TRACK) and segment (BAND_SEGMENT): unchanged look (34 / 28 px). Segment gains a hit area: `relative after:absolute after:-inset-y-2 after:-inset-x-0 after:content-[''] md:pointer-fine:after:inset-y-0`. Why a hit area, not its own box: a 44 px segment needs a 50 px track and row; a 28 px segment centred in a 44 px row reaches exactly 44 px (8 + 28 + 8) without passing the row's overflow-hidden edge. Panel tabs and location segments read BAND_SEGMENT; crumbs read BAND_CRUMB = BAND_SEGMENT, so they gain it too (asChild skipped by the census: covered by a new unit check, see tests).
- Panel switcher (panel-header.tsx:33, h-8): its own box, `h-11 md:pointer-fine:h-8`, inside the 44 px row.
- Place notice strip (location-selector.tsx:349, h-8 overflow-hidden): OPEN answered as — strip `h-11 md:pointer-fine:h-8`; Switch and Keep their own box `min-h-11 md:pointer-fine:min-h-8`. A hit area cannot work: the strip clips it.

## consumers
band-row.ts; panel-header.tsx; location-selector.tsx (notice only); touch-size.census.test.ts (lines 30–34 removed; 35–39 and 41 `until` → DEC-537); scripts/conformance/shell-bands.test.ts (:83 regex and planted :186/:191 follow the new value); band-row test (new, BND-U ids to be grep-checked) asserting the segment/crumb hit area classes; docs/features shell bands doc (H1). e2e (pending the conflict): shell-bands.spec.ts, sage-bands.spec.ts, shell.spec.ts PN-1, submenu-touch.spec.ts.

## definition
Readers: app-shell.tsx:1172 (BAND_ROW), location-selector.tsx:94/259/298, panel-tabs.tsx:55/59/72, panel-header.tsx:40, breadcrumbs.tsx (15 BAND_CRUMB sites), admin-detail-crumbs.tsx, ad-crumbs.tsx, seller-crumbs.tsx, listing-detail.tsx:1228 (BAND_TAB, already 44 px: untouched). Pressables inside bands beyond the five: location error Retry (FailureNotice size="line") — OPEN, census at build. Non-link crumbs (`breadcrumb-admin-group`, `breadcrumb-panel` spans) are not pressable.

## lists
TOUCH_ALLOWLIST: remove lines 30–34; edit `until` of 35–39, 41. CF-BAND-1: no file added. route-budgets: class text only in shared shell — a few bytes in the entry; measured by check-bundle-size, NEAR/over named.

## old-file-readers / browser tests (value after, at 360 | 1280)
- sage-bands :111 header 40 → 44 | 40 (fine); :243 row 40 → 44 | 40; :244 track 34 stays; :267/:383 segment 28 stays (hit area is a pseudo-element); :354, :434 row 40 → 44 | 40.
- shell-bands BND-E1/E2 (coarse via hasTouch and fine): coarse 44 at both widths; fine 44 at 360, 40 at 1280.
- shell.spec PN-1 :3104 `<= 34` → 360: 44, 1280: 32 (bound becomes per width).
- shell.spec :2746/:2802 location measures and menu rows :1072/:1344/:1556/:1567: re-read at build; menu rows must stay 32–40.
- submenu-touch (1024, hasTouch): rows unaffected; band 44.
Exact line list re-censused at build.

## second-readers
Menu band height feeds `.menu-fit` (styles.css:796–846) through flex: list height shrinks by 4 px at 360. Longest phone menu at 360×740: rows = (740 − top bar − 44 band − bottom bar) / n; OPEN, computed at build and proven ≥ 32 px; if under 32 it is a STOP. `--menu-row-h` snaps to the opener's row: no change. Sticky offsets reading 40 px: rg at build.

## environments
360/768: touch size with any pointer. 1280 fine: unchanged. 1280 coarse: 44 px. Signed in/out identical (bands same).

## mechanisms
band-row.ts (one source), touch-size census, CF-BAND-1, PRESSED.segment untouched (after: pseudo-element does not collide; verify PRESSED uses no `after:`).

## premises
All five checked true at the base. Note: at 768 (md) a fine pointer gets the small size; a coarse pointer at 768+ gets 44.

callee-codes: not applicable — no door. whole-app-calls: none new. gate-reach: not applicable.

## findings
None major yet.

## user-cases → tests
Each control by touch/mouse at 360/768/1280 → shell-bands BND-E1/E2 extended to segment hit areas, crumbs, switcher, Keep/Switch; menu first row on boundary coarse → BND-E2.

## queued
Only docs/governance/briefs/cursor-bundle-c2a-ruling-2.md:49 (INC-1391 assigned to Lovable L4). No roadmap hit.

New strings: none.
## Questions
1. The e2e exception text (above).
2. Segment hit area vs own box: confirm the hit-area choice.
