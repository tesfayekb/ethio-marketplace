RULING — cursor-bundle-c1, stop 2: PW-97's stand-in tiles move to a tile host the policy allows; connect-src gains the tile hosts. Base: cursor/bundle-c1 399446d59.

**MODEL — the same chat, Claude Sonnet 5.5**

Stem: `cursor-bundle-c1-ruling-2` (saved as `docs/governance/briefs/cursor-bundle-c1-ruling-2.md` (new)). It answers `docs/governance/reports/cursor-bundle-c1.stop-2.md`. Everything the brief and ruling 1 say stands, except what the numbered items below change.

1. PW-97, your option (c), close to your (a). SCOPE gains this one test in `e2e/post-wizard-where.spec.ts`.
   - Its two stand-in lines (677 and 688) name `https://static-map-tiles-api.arcgis.com/e2e-tiles` in place of `https://e2e-tiles.invalid`: the route pattern `https://static-map-tiles-api.arcgis.com/e2e-tiles/**`, and the plan's url `https://static-map-tiles-api.arcgis.com/e2e-tiles/{z}/{x}/{y}.png`.
   - Why this host and not OpenStreetMap's: the test fakes the Esri plan, so its stand-in sits on an Esri host the policy already allows. The route still fulfils every request, so nothing leaves the browser.
   - Every assertion stays byte for byte. Prettier may re-wrap the plan object; that is the only other change.

2. A defect your stop did not name, in this lane's own policy.
   - When a tile fails, the map reads that tile's status with `fetch` to choose the backup map on 401, 403 or 429 (`src/features/posting/map/leaflet.ts:177`, in `watchTiles`).
   - connect-src names no tile host, so on a built server that read is refused and the fallback waits for three errors in a row instead.
   - Fix: connect-src gains `...TILE_ORIGINS` after the database's two origins.
   - The comment on `TILE_ORIGINS` in `src/server/security-headers.ts` says both uses: the browser draws the tiles (img-src) and reads a failed tile's status (connect-src).
   - SHD-1's connect-src list and SHD-5's two connect-src lists gain `...TILE_ORIGINS` (`src/server/security-headers.test.ts`). These are the brief's TESTS; no new id.

3. Then as you proposed: `--grep "PW-97"` in both projects, `gh pr ready`, one push, the report. §10 names this ruling's two items.

Save this ruling by a scripted copy and prove its sha256 (INC-1076).

CHECKED on cursor/bundle-c1 399446d59 with items 1 and 2 applied: `src/server/security-headers.test.ts` and `src/server.test.ts` passed whole. On 7850380fc with the same three-file change, every test that reads those files passed (the pre-send run on that copy). 399446d59 changes none of the three files. PW-97 itself was not run here (no browser against staging in my workspace); your `--grep` run and CI judge it.
