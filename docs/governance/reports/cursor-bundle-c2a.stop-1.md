MIGRATION — cursor-bundle-c2a parts B, C, D, E: the five migration files
DONE: part A (the hook), STEP 0, STEP 1, STEP 2, STEP 3, STEP 4's report
LEFT: STEP 5 (the types patch, Parts B and C's server and client code and words, Part D's server readers, Part E's route, Parts B, C, F and G's censuses), STEP 6, STEP 7, STEP 8
CI: # CI Status (dev at the brief's base, read on 29 Nov) — Commit `5763308b2934e902072a0ea299441fc66f3f333f`, Conclusion **SUCCESS**, Completed 2026-11-29T08:10:08Z, Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/46240488503; `origin/dev` = `5763308b2` = the brief's base. This branch has not been pushed before this stop, so CI has not run on it.
FILES:
.cursor/hooks.json
.cursor/hooks/refuse-env-print.ts
docs/governance/briefs/cursor-bundle-c2a.md
docs/governance/reports/cursor-bundle-c2a.stop-1.md
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/conformance/env-print-hook.test.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261129081000_b228fec7-0b7a-4146-9fc2-ce2ca6d32a15.sql
supabase/migrations/20261129081100_8680e0d2-2d3a-4a3c-9f0d-6c1b1b8d5e41.sql
supabase/migrations/20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql
supabase/migrations/20261129081300_dbd6ac0b-3f7e-4e51-a9c4-7d1e6b2a8f90.sql
supabase/migrations/20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql

Nothing was applied anywhere. The only database that ran any of this is `bun run db:proof`'s throwaway 127.0.0.1 stack.

## Four things the supervisor must rule on (read these first)

1. **The "Before User Created" hook already exists** (the brief's Part C says to write one). `public.hook_before_user_created(jsonb)` (Bundle 16 turn S2, the throwaway-mail refusal) is switched on in `scripts/ci/local-backend-config.toml` and, per that turn's records, on both projects; Auth holds ONE function per hook slot. File 3 therefore redeclares that hook WHOLE (live md5 checked) with the one new check first: while sign-ups are paused it answers `{"error":{"http_code":403,"message":"signupsPaused"}}`; otherwise exactly as before. **No dashboard step is needed**; the brief's STEP 8 operator line ("turn on the Before User Created hook") is not needed either. Please confirm.
2. **`has_permission_core` cannot answer Part D's eligibility question.** It answers false for a person other than the caller unless the caller is a super admin (INC-409), so a staff member asking about a target would read "not eligible" for everyone. File 4 uses `has_permission_scoped_core(target, 'translations', <action>, NULL, 'filter')` for the same five actions — the same role-hierarchy walk (`get_role_hierarchy`), for any person and any scope. The proof shows both answers (the core says false for another person, the filter mode says true). The answer's shape `{eligible, languages}` is unchanged. Please confirm or name another core.
3. **The sitemap readers are SECURITY DEFINER, not INVOKER** (the brief names INVOKER). The browser roles hold column grants on `listings` since `20261003215007` and `public_id` is not among them; an invoker function cannot select it. The readers restate `listings_public_read`'s predicate (the form `public_listing` takes) and return nothing `public_listing` does not already carry. Please confirm.
4. **Statuses of the new codes.** `door_refusal_status` is NOT redeclared. `unknownPlace` and `unknownSeller` therefore answer 400 from the table (the default) while `/api/feed` and `/api/seller` today answer 404 by their own mapping (`src/routes/api/feed.ts:81-86`); they stay 404 on the routes (the routes keep their own maps). If the supervisor wants the table to carry both at 404, that is one more `WHEN` pair in a whole redeclaration of `door_refusal_status` AND the mirror `REFUSAL_STATUS` in `src/lib/reader-failure.ts` (parity-checked by CFRR); I did not widen. `paused` has no table row (400) and is registered in `refusal-classes.txt` with the reason "a door staff closed for now (an incident pause): the caller retries later" — a 503 would need the same table-plus-mirror change. Also registered: `unknownPlace`, `unknownSeller` ("a value from a short list the caller sent, not a row it named").

Other premise corrections, all made in the files (not rulings): the registry seeds **ten** jobs (nine `sql`, one `route`: `name-check-catchup`), read live from `cron.job` and pre-checked, not the brief's eleven; the `job_leases_job_check` and `job_pauses_job_check` CHECKs carried the same literal list as `job_runs_job_check` and went with it; `job_health_core` (not only `admin_job_health`) is the function that answers the `overdue` key.

**Two red-until-STEP-5 facts**, both caused by the manifest's new refusal codes (the manifest must agree with the bodies — check-doors static is green):
- `scripts/conformance/door-words.test.ts` DW-2 is red: `src/routes/api/feed.ts:71` and `src/server/seller-page.ts:23` name `feed_page` / `seller_feed_page` and no `DoorFamily` lists them. This is Part D's server readers (read through `refusalCode`) — STEP 5. Everything else under `bunx vitest run scripts --maxWorkers=2` passes (3 failures became 1: the other two — migration-reader MGR-7 and refusal-readers CFRR-10 — were fixed in this commit).
- **Apply and deploy go together for file 4.** After it applies, `feed_page` / `seller_feed_page` refuse as `code[:detail]`, and the servers' `functionRefusalCode` still expects `<function>: <code>`, so a bad feed request would answer 500 until STEP 5's change is deployed. Normal reads are unaffected. The pull request merges the migration and the readers together; the supervisor should not publish the migrations alone.

## STEP 0

- Part A landed as `fc3ed0a7e` ("turn C2a part A: commands that print an environment refused"): `.cursor/hooks.json`, `.cursor/hooks/refuse-env-print.ts`, `scripts/conformance/env-print-hook.test.ts`, `wired.test.ts`. From that commit every command in this chat passed through it.
- The task is saved as `docs/governance/briefs/cursor-bundle-c2a.md` (sha256 `051378b80ed8aa9a9befd647e66b9f62f15c1c0962f0f7b08f9ef6b952772b37`, equal to the stated value); roadmap line 3 names it.

## STEP 1 — the census

- **Cron jobs** (read from the live `cron.job` of the proof stack, which the migrations build): ai-calls-prune, catalog-find-sweep, error-reports-prune, feed-index-check, job-runs-prune, listing-expiry-sweep, name-check-catchup (route), name-folds-rebuild, rate-limits-prune, seller-name-sweep.
- **Literal job lists** (all in files 1 and 2): `job_runs_job_check`, `job_leases_job_check`, `job_pauses_job_check`, and the guards inside `job_call`, `job_lease_take`, `job_pause_set`, `job_run_claim`, `admin_job_resume`, `job_health_core`.
- **Governed owner doors** (Part C): `publish_listing`, `renew_listing`, `reveal_listing_contact` each redeclared whole with one `paused` check after `door_context`. `submit_listing`, `edit_my_listing`, `mark_sold`, `transition_listing` were read and do not create or renew a public ad; left alone.
- **Queued items** (`rg "C2a|cursor-bundle-c2a|INC-1224|INC-1298|INC-848|INC-1377|INC-1378"` across `docs/governance/briefs`, `docs/governance/reports`, `docs/features`, `roadmap.md`): INC-848 — `routes.md:260` (C1's pages file), `cursor-bundle-c1.report.md` :21 and :309 (ads and sellers files owed) → ads built here (file 5 + STEP 5's route), sellers left (no seller page exists); INC-1224 — `f1-doors-7d.report.md:336`, `doors.md:326` → built here (file 4); INC-1298 — `cursor-bundle-7a.report.md:126,187`, `cursor-bundle-7b.stop-1.md:257` → built here (file 4); INC-1377 — `cursor-bundle-c1.report.md:244,292,311` → the hook (part A); INC-1378 → STEP 5 (Part F's census). `posting.md`'s "C2a" lines and `p2-fold-c2a.*` are an earlier, unrelated "C2a" (posting step 5/6) — not this lane.
- **K2 — other bodies that join `user_roles` to `role_permissions` outside the cores** (by definition, every last declaration): `get_my_permissions()` (`20261106051800…:57`), `admin_list_roles_detailed()` and `admin_get_role(uuid)` (`20261114070800…:140,165`), `user_has_translation_permission(uuid)` (`20260830034154…:7` — the SAME INC-1298 family as `admin_get_translator_scope`, not in this brief's list; **not touched**, reported), `admin_commit_attribute_import` (`20261115022900…:39`), `admin_undo_attribute_import` (`20261115023000…:40`), `admin_delete_role(uuid)` (`20261114070500…:124`); the two cores themselves are the mechanism. Part D's planted judge rule (STEP 5) will need these named in its allowlist or fixed; I propose the first and report the rest as items.
- **K2 — other readers that raise `<function>: <code>`**: none beyond the two this lane fixes (the door census's own list).
- **K2 — my-listings family**: `my_listings`-style readers do not read the pause switches (they list, they do not create); no change.
- **Public visibility rule for the sitemap** (`listings_public_read`, `20261019223105…:19-22`): `status = 'active' OR (status = 'sold' AND sold_at > (SELECT public.sold_cutoff()))`; its index: the keyset walks `listings_pkey` (EXPLAIN in file 5's proof (d), with a sequential scan disallowed on the scratch plan).
- **The door judge's rule for refusals**: `check-doors` already refuses a raise outside `door_refuse` in a door; feed_page / seller_feed_page were `public-reader` lines with the reason `public-data` and no codes. They are now doors on the gate (`door_context('public')`) with their codes in the manifest.

## The five files

Each file's apply line is exactly: `apply <fragment> → expect mark <MARK>`. Marks were chosen at the commit (UTC hour 08, rounded up to 09, plus one hour: 10:00 → `…100000`, then +100 per further file); file-name order equals mark order; each file's pre-check requires the previous file's mark (file 1: `20261127010100`, the ledger's newest).

### 1. `20261129081000_b228fec7-0b7a-4146-9fc2-ce2ca6d32a15.sql` — the registry, the runner, the reschedules
- sha256 `82a651648e29299df05a978c1ee2ffe7640d8d6efaf2c59b9cf67355482582fd`; mark `20261129100000`; `e2e-areas` line absent (all areas: every scheduled job is touched).
- Objects: `public.scheduled_jobs` (new, born closed, four deny policies; seeded with the ten jobs); `job_runs` gains `done integer`, `summary jsonb` (at most 2048 bytes); `job_runs.job`, `job_leases.job`, `job_pauses.job` become foreign keys to the registry and the three literal CHECK lists go; `public.job_run(text)` (new, service-only, definer); nine `cron.schedule(<job>, <same schedule>, 'SELECT public.job_run(''<job>'')')`.
- Proofs (sentinel rollback, scratch cores built with `format('%I')`, letters-only keys): (a) catalog facts — the registry is closed, the seed, the foreign keys and dropped CHECKs, an interval of zero, a wrong core shape, a route job with a core, an oversized summary and unregistered names each refused; (b) `job_run` on scratch cores — an integer core leaves `done`, a jsonb core leaves `summary`, a failing core leaves a `failed` run `sqlstate_22012` and no touched side effect, an oversized summary is refused at the core's own run, a replayed claim and a lease of a route job; (c) not applicable here (file 2's).
- Guards: `bash scripts/check-migrations.sh` → "Migration guard OK."
- `apply b228fec7 → expect mark 20261129100000`

### 2. `20261129081100_8680e0d2-2d3a-4a3c-9f0d-6c1b1b8d5e41.sql` — the registry read by six functions; `overdue`; `admin_jobs_health()`
- sha256 `01e34b198718562b35f88351ddcfa31b46b67f7a570c5644aaab6fddfed72d77`; mark `20261129100100`; `e2e-areas: admin-screening`.
- Objects: `job_call`, `job_lease_take`, `job_pause_set`, `job_run_claim`, `admin_job_resume`, `job_health_core` redeclared whole (live md5s checked, carrier law); `job_health_core` gains `overdue` (newest run older than `every_seconds * 2 + 300` s, or none); `public.admin_jobs_health()` (new staff door, `services:view` global).
- Proofs: (a) headers and grants, md5s; (b) route jobs accepted, sql jobs and unregistered names refused as `badValue:job`; (c) `overdue` — a run inside the line, a run past it, no run, the newest run deciding; the door's answer for staff, a plain member refused and a deactivated one refused, no trace on refusal.
- Guards: manifest line `admin_jobs_health()`; public-surface line; `grant-without-caller admin_jobs_health()` (until 2026-12-31: Lovable L5's page is its caller).
- `apply 8680e0d2 → expect mark 20261129100100`

### 3. `20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql` — the pause switches
- sha256 `4464b62ef864e07e8536999a862b1afbd97c282f448c0b5f1f4cf706e494341e`; mark `20261129100200`; `e2e-areas: admin-services, auth, posting, ad-page`.
- Objects: `public.pause_switches` (new, born closed; rows `signups`, `posting`, `reveals`, seeded not paused); `public.pause_state()` (public reader, three booleans); `public.admin_set_pause(text, boolean)` (new staff door: `services:manage`, step-up, dial `staff_config`, audited `pause.set` old→new; an unchanged call writes nothing); `hook_before_user_created`, `publish_listing`, `renew_listing`, `reveal_listing_contact` redeclared whole (live md5s checked) with one check each. `e2e/helpers/pool-reset-map.ts` gains an EXEMPT line for `pause_switches` (`changed_by` is attribution on a global row).
- Proofs: (a) headers, grants (the hook is not executable by `service_role`), md5s; (b) paused → each governed door refuses `paused:<switch>` after its gate and before any read or write, with its status; (c) the hook answers `signupsPaused` while paused and its old answers otherwise; (d) `pause_state()` shape; (e) the staff door — refused callers (member, deactivated, no session) leave no trace; pause, repeat (changed false), resume; two audit rows with old and new; the `staff_config` dial counted six for the holder and nothing for refused callers.
- Guards: manifest lines `admin_set_pause(text,boolean)`, `pause_state()`, `paused` added to the codes of the three doors; public-surface lines; `grant-without-caller admin_set_pause(text,boolean)` (until 2026-12-31).
- `apply 6eec6ddd → expect mark 20261129100200`

### 4. `20261129081300_dbd6ac0b-3f7e-4e51-a9c4-7d1e6b2a8f90.sql` — INC-1224 and INC-1298
- sha256 `625b9ce2df50a6f20d3fc80efc4b3aeb28bf4b33c37c90a57e5f6e61caa3a7d0`; mark `20261129100300`; `e2e-areas: feed, ad-page, seller-page, admin-translations`.
- Objects: `feed_page`, `seller_feed_page` redeclared whole (live md5s checked): `PERFORM public.door_context('public');` first, every `RAISE EXCEPTION '<fn>: <code>'` (5 and 6 of them) is `PERFORM public.door_refuse('<code>')`; `admin_get_translator_scope(uuid)` redeclared whole, `eligible` read through `has_permission_scoped_core(…, 'filter')` for the five actions.
- Proofs: (a) headers, grants (anon may call the two feed functions, not the scope door), no remaining old raise; (b) anon, signed-in and deactivated callers refused as `PGRST` with `{"code":"P0D01","message":"<code>"}` and the status (badSize 400, badCursor 400, unknownCategory 404 (the table's row), unknownPlace 400 (ruling 4), unknownSeller 400, accountDeactivated 403), good calls' answer keys, a seller with a scratch alias on the cursor path; (c) translator scope for scratch targets — a direct grant → true, none → false, inherited from a parent role → true (the INC-1298 case), a deactivated holder → false; a member refused `permissionDenied`; the answer shape; `has_permission_core` false for another person, filter mode true.
- Guards: manifest lines `feed_page`, `seller_feed_page` (now on the gate, no `public-data` reason, their codes listed); `refusal-classes.txt` (`unknownPlace`, `unknownSeller`, `paused`); `public-surface-allowlist.txt` gains `admin_get_translator_scope` (its grant is restated in this file); generated door types re-run.
- `apply dbd6ac0b → expect mark 20261129100300`

### 5. `20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql` — the ads' sitemap readers
- sha256 `ff4cbc41cbdb83d542052edb62812b3ec92b30043f7fb7edd723ce2d40a9411f`; mark `20261129100400`; `e2e-areas: ad-page`.
- Objects: `public.sitemap_listing_page(p_after uuid, p_limit integer)` returns `(id, public_id, title, updated_at)` — STABLE, definer (ruling 3) — at most 5000 rows, a missing or out-of-range limit read at the nearest bound; `public.sitemap_listing_count()` returns integer.
- Proofs: (a) headers and grants; (b) scratch active, sold-yesterday, draft and sold-400-days-ago ads — the first two in, the other two out, the page equal to the predicate in id order, the count equal; each returned row complete; (c) the keyset after an id continues in id order and returns nothing at or below it; limits 0, -5, NULL and 100000 read at their bounds; (d) EXPLAIN of the reader's own query with a sequential scan disallowed names `listings_pkey`. A planted wrong number (`<> 2`) in (c) failed the proof with its message, then was restored (the file's sha256 above is the restored one).
- Guards: manifest lines for both readers (`public-reader`, `public-data`); public-surface lines; `grant-without-caller sitemap_listing_count()` and `sitemap_listing_page(uuid,integer)` (until 2026-12-31; the route in STEP 5 is the caller and the lines go with it).
- `apply 5b0e8c3a → expect mark 20261129100400`

## The checks run for this stop

- pre-stop scan: 7 of 7, 20261129081000 / 081100 / 081200 / 081300 / 081400 (each point read against each file: the order of statements; scratch keys letters-only, `e2e-mig-…` and matching their columns' own patterns; every literal typed to its parameter; no proof expects a real row's value; each proof draws one stem and derives the rest; every pre-check reads the live md5 of the body it redeclares and the previous mark; the carrier law — both sides `replace(…, chr(13), '')`, no compared literal spans a raw line break).
- `bash scripts/check-migrations.sh`: Migration guard OK (with the real-row, spanning-literal and random-text guards each OK and each self-test OK).
- `bun scripts/doors/check-doors.ts`: check-doors self-test OK (23 finding kinds); check-doors static OK, 235 manifest lines reconcile with the migrations' catalogue.
- `bunx vitest run scripts --maxWorkers=2` after the last fix on the three affected files: refusal-readers and migration-reader green; door-words DW-2 red (the first fact above); all other files of the full run were green at the earlier full run apart from the two fixed here.
- `bun run db:proof --fresh` last line on the final tree: `db:proof PASS — applied 570/570, CLI 2.120.0, cold, 58 s`.

## Not done / limits

- No browser tests were run (not in scope of a migration stop); `bun run checks` is STEP 6's, after `continue`.
- Records (DEC / INC / register / changelog / roadmap lines) are the report's §14, at the end of the lane.
