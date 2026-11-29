RULING — cursor-bundle-c1, stop 1: the pages file moves to the root as `/sitemap-pages.xml`; the root-route check reads an escaped dot; the script fallback is withdrawn. Base: cursor/bundle-c1 055126745.

**MODEL — the same chat, Claude Sonnet 5.5**

Stem: `cursor-bundle-c1-ruling-1` (saved as `docs/governance/briefs/cursor-bundle-c1-ruling-1.md` (new)). It answers `docs/governance/reports/cursor-bundle-c1.stop-1.md`. Everything the brief says stands, except what the numbered items below change.

1. THE ADDRESS (your option (c)).
   - The index stays `/sitemap.xml`, in `src/routes/sitemap[.]xml.ts`.
   - The pages file is `/sitemap-pages.xml`, in `src/routes/sitemap-pages[.]xml.ts` (new). `src/routes/sitemaps.pages[.]xml.ts` goes: move it with `git mv`; if git records a deletion, declare it as rule 00 says.
   - Why the root and not `/sitemap/pages.xml`: under the sitemap standard a sitemap file lists only addresses at or below its own folder, and a root file may list every page. The first segment `sitemap-pages` holds a hyphen, so it needs no site word and no migration.
   - `public/robots.txt` keeps `Sitemap: https://ethio.com/sitemap.xml`. The index's file list, SMP-1 to SMP-5, the generated route tree and the docs follow the address.
   - The ads' and the sellers' files are not this lane's. When their lane builds them they take the same form at the root.

2. SCOPE GAINS ONE FILE: `scripts/check-root-routes.ts`, with the self-test inside it.
   - `firstSegment` reads `[.]` as a dot of the address itself, never as a step of the path, and judges the name before it. So `sitemap[.]xml.ts` gives `sitemap`, `sitemap-pages[.]xml.ts` gives `sitemap-pages`, and `l.$id.photo[.]jpg.ts` still gives `l`.
   - The self-test gains three allowed entries (`admin[.]xml.ts`, `help-pages[.]xml.ts`, `l.$id.photo[.]jpg.ts`) and one refused entry (`abebephones[.]xml.ts`).
   - `segmentRefusal` and `scripts/site-words.txt` do not change. No migration.

3. THE FALLBACK IS WITHDRAWN (the operator's decision of 28 Nov, DEC-521). The brief's paragraph "THE FALLBACK, decided in advance" and its OPEN line for Fix A are void: `script-src` never holds `'unsafe-inline'`. You did not need it. Hold it in place:
   - the SHD test that expects no `*` and no `'unsafe-eval'` also expects no `'unsafe-inline'` in `script-src`. No new id.
   - §10 names the withdrawal by this ruling.

4. YOUR FOUR FINDINGS.
   - The editor's preview under the framing rule: no change. That preview is the platform's development server, and the brief sends the framing rule from a built server only. §13 says it was read by the supervisor.
   - The QR picture opened by itself: no change. `src/server/qr.ts` writes no `style` (read on a9ea020c4), so `default-src 'none'` takes nothing from its drawing. §13 says so.
   - `style-src 'unsafe-inline'`: stays, by design. §13 names it.
   - The `console.` calls in `src/routes/__root.tsx`: INC-1376, not this lane. §13 names the file and the lines.

5. THE KEY IN YOUR CHAT is INC-1377. The operator replaces the ethio-staging key tonight.
   - Run no command that lists processes with their environment, or prints an environment.
   - The report names INC-1377 by its number only: no value and no part of one, in any file.
   - If a step needs the staging backend after the old key is gone, that step is NOT RUN, named in §12. It is not a stop.

6. THEN the brief's steps 8 to 10, unchanged: `bun run checks` whole on the final tree, the self-review, the one push, `gh pr ready`, the final report.

Save this ruling by a scripted copy and prove its sha256 (INC-1076).

CHECKED on cursor/bundle-c1 055126745 with this ruling applied: `scripts/check-root-routes.ts` 73 entries, every root segment safe, and its self-test 15 allowed, 6 refused; `src/server/security-headers.test.ts` and `src/routes/sitemap.test.ts` 11 passed, SHD-6's new check included; no `/sitemaps/` left in src/, docs/features/, e2e/ or public/; check-go on this ruling: no finding. Every other test that reads a touched file was still running when this was sent; your own `bun run checks` (item 6) runs them all before the push.
