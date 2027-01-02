RULING — cursor-s5-h, stop 1: every key the helper makes is a hash, a pass's too (your option B, by one patch); the finder then takes it. Base: cursor/s5-h 1a8bb5b184419dce3afcdc572944581e9baab988.

**MODEL — Claude Sonnet 5.5, in the same Cursor chat.**

RED LAW: rule 00's THE RED LAW governs this push: `bun run checks` whole before it; at most one fix push after a red; a test that existed at the base of the task is not edited to pass. The tests this ruling's patch changes are this lane's own, new in it, but one: `src/server/catalog-find.test.ts` gains a case and loses none.

FLAGS: the brief's stand (`no-migration` too: nothing in the database changes).

continue

PREVENTION
- INC-2061, the supervisor's slip S1665 (class: a key's form is changed where it is made while a door checks the form; INC-2016 was the first). CAUSE: read: `src/server/visitor-key.ts`:43: the patch kept a pass as the text `pass:<id>`; read: `supabase/migrations/20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql`:229: `consume_catalog_find_rate`, whose first statement raises `badRateInput` for every key that is not 64 hex characters. The patch was the supervisor's; your stop was right, and so is your reading of it. FIX: at the one home of the keys, not at the one caller: `visitorKey` answers the sha256 of `pass:<id>` (of `<scope>:pass:<id>` with a scope), the form `addressKey` already has, so no door, today's or a later one, is handed another form. Your option A would mend the finder alone and leave the next door that checks the form to fail the same way. PREVENTION: VK-7 (added by the patch) holds the one form for every key the helper makes; the finder's unit case and RBT-3's two finder reads hold the door's side; the supervisor's gate `key-form.py` (added today, run before every patch leaves) refuses a key helper that answers anything but a hash; proven on the patch that slipped (refused).
- MINOR 1 (class: a forged value built by overwriting the last characters, which equals the true value when those bits are already so). FIX in the patch: VPS-3 and RBT-3 change the mac's first character, which carries six whole bits of it, so the forged mac is always another mac. PREVENTION: the same lines; nothing else in the lane forges a value that way (`rg -n 'slice\(0, -' src/server/visitor-pass.test.ts e2e/robot-check.spec.ts` answers nothing after the patch).

DECISIONS
1. The correction is `r5t-ruling-1.patch` (sha256 5b5a6e4e619bbb0465004520d02135081b9f1c3ac92fc51069bf9f2a5b236e6d), nine files, every one in the brief's SCOPE. It replaces contract 1's sentence on a pass's key and the WRITERS line's "keys of the form `pass:<id>`": a pass is counted under the sha256 of `pass:<id>`. Nothing else of the brief changes. After it the nine files hash as EXPECTED below.
2. What the patch holds: `src/server/visitor-key.ts` (the one line and its note); `src/server/visitor-key.test.ts` (the two values VK-5 compares with; VK-7 is added); `src/server/catalog-find.test.ts` (one added case: with a pass the counter is handed a hash, one for each read); `e2e/helpers/address-key.ts` (`passKeyOf` is added); `e2e/robot-check.spec.ts` (the existing RBT-3 reads the pass's counter by `passKeyOf`, reads the finder twice with the pass, each answering 200, and forges the mac by its first character; the cleanup removes both pass keys); `src/server/visitor-pass.test.ts` (VPS-3, MINOR 1); your MINOR 2 in the five test files that held a secret-shaped literal (each secret is `randomBytes(32).toString("hex")`); `docs/features/rate-dials.md` (the pass's key; MINOR 3).
3. MINOR 4 is yours to mend in this push, in your words, named under Departures: the `/api/robot-check` row of `docs/features/routes.md` lists its refusals (400, 403, 429, 503) in the refusal column. No other file changes for it.
4. MINOR 5 is INC-2062 (class: a wrong secret answered to the visitor as the visitor's failure, with no line that names the cause; DEC-464), open, owner lane R5K. It is not mended here. Name it under Limits by its number and one line.
5. The red-first proof the supervisor made, for your report: with the patch's tests and the Base's `visitor-key.ts`, VK-5, VK-7 and the finder's new case fail (3 failed, 8 passed); with the patch's `visitor-key.ts` all pass. On the patched tree the supervisor also ran `bun run typecheck` (exit 0), `prettier --check` and `eslint --max-warnings 0` on the nine files (clean). The browser run of RBT-3 was not made by the supervisor: it is step 3's, and CI's.

STEPS
1. `git fetch origin`; the branch stands at the Base. Save this ruling as `docs/governance/briefs/cursor-s5-h-ruling-1.md` (new) by the scripted copy; its sha256 is in the carrier.
2. `git apply --check r5t-ruling-1.patch`, then `git apply r5t-ruling-1.patch`. A hunk that does not apply is a STOP with the refused hunk. `sha256sum -c` of the EXPECTED block: nine lines OK. Then decision 3.
3. The unit run: `bunx vitest run src/server src/routes scripts/conformance/visitor-keys.test.ts scripts/test-ids.test.ts`. The browser run, on both projects, retries 0: `e2e/robot-check.spec.ts` whole (RBT-1 to RBT-3). A red of RBT-3 at a finder read is a STOP with its `[ssr-error]` line.
4. The brief's STEP 4 as written: `bun run checks` once on the final tree; the self-review (rule 80) made again, its `Review:` line for the pushed tree carried by the final report `docs/governance/reports/cursor-s5-h.report.md` (new); the ONE push; the pull request marked ready (never a draft). In the Records: INC-2061 and INC-2062 with this ruling's words, beside the brief's own.

EXPECTED
```
d6b170710ae12b0e085ff4b3e2adb65d8ff7d912fc47d0c52014a333c5cb47c9  docs/features/rate-dials.md
b5e7186fcaae78db4961f60ba52b438d5bcbfdafe3dc2ad5f02f8193001d1cb8  e2e/helpers/address-key.ts
091ead3a5a21984307074808f7d95dd3fa9151500112c7c246e93e85a42355cc  e2e/robot-check.spec.ts
193204560a78d275aef1c89326cd60fa7542bcb7d13fc14ffb7b7480563c3a4c  src/routes/api/robot-check.test.ts
8159eb2ea32b09b9c35a39150ca7f4c1605510c171ca77d60983589b12ef8472  src/server/catalog-find.test.ts
517c028df10f3d7dfe77d4ccfee8aafa21dcfe6c3e57eec83fd7783162c54ad6  src/server/robot-check.server.test.ts
f463cc77a219c8084058fff8c02f015551e4bbbc2f291b852716edc8db8539c6  src/server/visitor-key.test.ts
6dff3b76d7fae28c41f8cc2301f3332d64b3b5477daeabbccacf9e3ca42d5790  src/server/visitor-key.ts
b9f9d4dd53a83b497d15d4a3d1a32dc06cdc33f5f544dbcf4aee15c59e25f788  src/server/visitor-pass.test.ts
```

OWED RUN: `e2e/robot-check.spec.ts` whole, both projects, retries 0 (step 3). `e2e/helpers/address-key.ts` gains one export and `addressKeyOf` stays byte for byte, so the spec files that import it read it as before: `e2e/robot-check.spec.ts`, `e2e/find.spec.ts`, `e2e/search.spec.ts`; the last two ran whole at your stop on the same helper and are not owed again, and CI runs them on the ready pull request.

CALLERS of `src/server/visitor-key.ts`, each read on the Base. A pass's key is made by `visitorKey` alone, and it has two callers: `src/server/catalog-find.server.ts` (hands the key to `catalog_search`, whose counter checks the form: the defect) and `src/server/visitor-spend.ts` (hands it to `spend`, whose door takes any text; `src/routes/api/search.ts` and the boundary `src/server/route.ts` reach a visitor's key through it, and each calls `addressKey` once besides). These call `addressKey` or `subjectKey` alone, whose answers do not change: `src/routes/api/map/tiles.ts`, `src/routes/api/public/contact.ts`, `src/routes/api/public/telegram.ts`, `src/server/ad-share.ts`, `src/server/ad-view.ts`. These name the file in a list or a note and call nothing of it: `scripts/e2e-select.ts` (the area's file list), `src/lib/dials.ts` (a comment). These tests replace the module by a mock of their own: `src/routes/api/categories.examples.test.ts`, `src/routes/api/categories.tree.test.ts`, `src/routes/api/i18n.lang.test.ts`, `src/routes/api/listings/alias.test.ts`, `src/routes/api/listings/assist.test.ts`, `src/routes/api/listings/draft.test.ts`, `src/routes/api/listings/identity.test.ts`, `src/routes/api/listings/photos.test.ts`, `src/routes/api/locations.country.test.ts`, `src/routes/api/locations.test.ts`, `src/routes/api/media/photo-links.test.ts`, `src/routes/api/public/contact.test.ts`, `src/routes/api/public/unsubscribe.test.ts`, `src/routes/api/publish.test.ts`, `src/routes/api/screen.test.ts`, `src/routes/api/upload/photo.test.ts`, `src/routes/sitemap.test.ts`, `src/server/ad-page.test.ts`, `src/server/imports/route.test.ts`, `src/server/route.test.ts`.

READERS src/server/visitor-key.ts: none binds the changed form but the three in the patch (`src/server/visitor-key.test.ts`, `src/server/catalog-find.test.ts`, `e2e/robot-check.spec.ts`). Every other test that names the module replaces it by a mock with a key of its own (the routes' tests, and `src/server/visitor-spend.test.ts`, whose `pass:abc` is its mock's stand-in and stays: the spend hands on whatever key it is given).

READERS src/server/catalog-find.server.ts: the file is not edited by this ruling; `src/routes/api/catalog.find.test.ts` replaces it by a mock and reads no key, and `src/server/catalog-find.test.ts` is the one test of its key (the added case).

SCREEN FEEDS: none — no migration is written and no door is built or changed; the database file named above is read, never edited, and no screen changes.

THE BASE'S RUN: CI run 53284183474 on the Base ended green; on a draft it runs no browser lane and no budget job, so the ready pull request's run is the judged one.

THE OPERATOR'S TIME: hands: one paste of this ruling with its folder (a minute), then the brief's own (one merge; later, once, the three values in Lovable's secrets); wait: the final push's CI run; again: nothing.

NUMBERS: INC-2061 and INC-2062, assigned here, in the report's Records. The lane writes none into a shared ledger (DEC-346).

EVERY MARKET: nothing here names a country, a language or a currency; a key is a hash for every visitor of every market.

CHECKED (cursor, base fccd552ed, head 1a8bb5b18+edits): `on top of 1a8bb5b18, proven before: 9 file(s) differ;touched tests only (S920): the changed tests and their folders' tests; readers and the full scripts set run at pr-gate and in CI;33 test files run, Tests  222 passed (222);typecheck, format check and lint NOT RUN (PRESEND_STATIC=0);Semgrep OK (pinned 1.179.0, 8 changed files, no ERROR)`
