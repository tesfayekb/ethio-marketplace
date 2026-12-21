RULING — cursor-s5-c2, stop 1: the staging read-back, Q1 to Q6, then STEPS 4 to 8. Base: cursor/s5-c2 7143649474e938a78bd1d4c42f8d93ec94616368

**MODEL — Claude Sonnet 5.5, in the same Cursor chat.**

RED LAW: rule 00's THE RED LAW governs every push from here: `bun run checks` whole before the one final push; at most one fix push after a red; a test that existed at the base is not edited to turn it green; a red whose cause is in a migration is a STOP; no retry, planted row or raised timeout in place of a named cause.

READ BACK ON ETHIO-STAGING (21 Dec 2026, after the operator applied files 1 to 6 in order from the stop commit; read by the supervisor's connector):
- marks `20261221080000`, `20261221080100`, `20261221080200`, `20261221080300`, `20261221080400`, `20261221080500`, each present;
- every body's `md5(replace(prosrc, chr(13), ''))` equals the stop report's table, all nineteen;
- grants: no function of the files is executable by `anon`; the five helpers, `listings_free_slot_guard`, `transition_listing_core`, `admin_edit_listing_core`, `record_error_report`, `sitemap_listing_page` and `sitemap_listing_count` are not executable by `authenticated`; the staff lists and the three doors are, as before;
- the trigger reads `BEFORE INSERT OR UPDATE OF status, tier, location_id`; the dial row `error_report_site` is 2000 in 3600 seconds;
- scratch rows: none left — no account `e2e-mig-%`, no report `e2e-mig-%`, no scratch country (read by execute_sql); the pause switches unpaused, their `updated_at` unchanged.
The stop push's CI run 50755147560 ended failure on one job only, E2E preflight (migration parity, staging): STAGING BEHIND before the apply, the stop's one expected red; every other job is green. New refusal codes in the files: none (`badShape` and `paused:posting` exist). New `*_run` functions: none.

DECISIONS
1. STEP 4: apply the attached `cursor-s5-c2-types.patch` with `git apply` and commit it alone. It adds the five helpers' entries and nothing else; it was built by script from the types ethio-staging generates after the apply and applies cleanly on 714364947.
2. Q1: move `src/routes/l.$id.qr[.]svg.ts` onto `siteOrigin` in STEP 5, with its case in `src/routes/l.qr.test.ts`; SIO-5's allowlist keeps its two lines only.
3. Q2: `my-market-dawn.lovable.app` is the published site; `ethio-market-dawn.lovable.app` is a different, older app and is not a site host. `SITE_HOSTS` stays as the site-origin contract names it. The ZAP workflow's target is not this lane's (the supervisor files it).
4. Q3: one further migration file 7 in the final push (G39), "the uuid reader": `json_uuid(p_json jsonb, p_key text)` and `json_uuid_array(p_json jsonb, p_key text)` in the form of the four helpers (IMMUTABLE, closed to the browser roles, `badShape:<key>` on a malformed value); `admin_edit_listing_core` redeclared whole once more (its live md5 pre-checked `6b523f048aa707d290b872ae936d9ea3`), its `category_id` cast and its photo-id element casts read through them, nothing else changed; proofs that a malformed `category_id` and a malformed photo id each answer `badShape:<key>` and write nothing. CF-SQLC-1 judges uuid casts too. The supervisor applies file 7 on ethio-staging at the final report; the staging preflight red on the final push for its mark is expected and is not re-run.
5. Q4: accepted; none of the seven is redeclared. Each is landed before CF-SQLC-1's floor and reads its value after its own shape check.
6. Q5: EDC-1 to EDC-4 go in `e2e/my-listings-doors.spec.ts`: a scratch seller's own active ad, the door called through the REST API with one malformed field each (`price_amount`, `price_bp`, `price_negotiable`, `price_currency`), each answering `badShape:<field>` with the ad row unchanged. `public-readers` is a new area in `scripts/e2e-select.ts`: the three sitemap routes, the QR route and `src/server/site-origin.ts` select `e2e/public-readers.spec.ts`. ERRO-9 is file 4's proof (b), named in the report.
7. Q6: all six files are on ethio-staging now. The order of file 4 on ethio-prod is ruled at the merge.
8. The two proofs that move a real row inside their rolled-back block — file 4's `error_report_site` dial and file 5's posting switch through `admin_set_pause` — are accepted under DEC-927: a proof may move a real switch or dial row that no scratch row can stand in for, only by one UPDATE or through the row's own door, inside the rolled-back block, with the row asserted back after it; no other row is covered.
OK BRANCHES (admin_set_pause): the proof follows the answer that changed the switch (`ok` true, `changed` not false, `paused` true); the unchanged answer (`changed` false) would mean the switch was already paused, and the proof's own start read refuses that state.
9. Departures accepted as reported: the two sitemap reader lines kept as RETIRED; the pause census reading the returned refusal; the linter's own modules; the three admin-listings word maps and the generated door codes (edits a standing guard demands); the whole-body redeclarations.
10. Then STEPS 5 to 8 of the task as written, ONE final push, the report while CI runs. THE CHECKS of STEP 8 also run `bunx vitest run census` (the new site-origin module is a new src file).

CENSUS RUN: the whole `bunx vitest run scripts --maxWorkers=2` on a worktree of 714364947 with the types patch applied — Tests  1266 passed (1266).

CHECKED (cursor, base 714364947, head 714364947+edits): `632 test files run, Tests  4777 passed (4777);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 1 changed files, no ERROR)` — with the read-back above by execute_sql on ethio-staging, the types patch built by `tools/types-patch.py` from ethio-staging's generated types after the apply (the five helpers' entries added, nothing else) and proven by `git apply --check`, and check-go on this ruling against the lane head.
