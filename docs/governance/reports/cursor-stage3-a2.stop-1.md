MIGRATION — cursor-stage3-a2 files 1 to 5: the notice sender's tables, the outbox send columns, claim and record, delivery and unsubscribe, and the notice-send job; five migration files, written, proven on the local stack, not applied anywhere

DONE: STEPS 0, 1, 2 and 3 at the database (the five files and the lists the census demands; the census of STEP 1 is below)
LEFT: STEP 4 (the types patch to `src/integrations/supabase/types.ts` by `git apply`, its own commit); STEP 5 (the server modules of contracts 8 to 12, the job's two list entries `JOB_NAMES` and `src/server/jobs/route.ts`, and the guard CF-NSEND-1 to CF-NSEND-4); STEP 6 (the unit and route tests MSD-1 to MSD-7); STEP 7 (the browser tests MSD-10 to MSD-14 and the owed run of `e2e/notifications-core.spec.ts` and a1's spec); STEP 8 (`bun run checks`, the guide `docs/features/notifications-core.md`, the self-review again on the final tree, the report with its section 14 Records, `gh pr ready`)
CI: base 014db15a2 (dev; `origin/dev` is still 014db15a2) — Commit `014db15a2dceb85b5ca2882b58cd251aa8ef95fc` · Conclusion SUCCESS · Completed 2026-12-17T09:52:25Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/50022902609 · Lanes: skipped (the code tree was proven by run 50018532853, pull_request, lovable/next, head 49036e3). The branch's own run: not yet run.
FILES:
docs/governance/briefs/cursor-stage3-a2.md
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql
supabase/migrations/20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql
supabase/migrations/20261217135247_b9637458-32ed-4182-80db-d9700ad781a8.sql
supabase/migrations/20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql
supabase/migrations/20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql
docs/governance/reports/cursor-stage3-a2.stop-1.md

Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on 3432ebf · tree 9844bd665c0abdb72e9c643fdf76b496702c6f9c

Base: dev 014db15a2 (`origin/dev` is still 014db15a2; nothing moved). The brief was saved by scripted copy as `docs/governance/briefs/cursor-stage3-a2.md`; its sha256 equals the stated d341fc2b4f27025af81310177ba79648a220f83e8507492e823947809728e5e2 (recomputed at this stop). Line 3 of `roadmap.md` names it. The task is Tier A with ONE MIGRATION STOP and no planning stop; this is that stop. Nothing is applied anywhere. The preflight job of the pull request reports "STAGING BEHIND" until ethio-staging holds the marks 20261217160000 to 20261217160400: expected, and the only red this stop allows.

## The marks and the clock (rule 30)

The five files were committed together with the lists they demand, in one commit, `3432ebfec`, at 09:33:40 New York on 17 Dec, which is 14:33:40 UTC. The hour rounded up is 15:00 UTC, so the marks are 16:00 UTC plus 100 for each part: 20261217160000, 20261217160100, 20261217160200, 20261217160300, 20261217160400, each the last statement of its file and each above the ledger's newest mark (20261216100000, the mark of `20261216081500_d293f92d-….sql`, which file 1's pre-check reads) and above the previous part's pre-check. The files' own stamps (20261217135245 to 20261217135249) are earlier than their marks. No file was edited after that commit; no mark was overtaken by the clock. An earlier proof of the same bodies with marks 20261217170000 to 20261217170400 also passed; those marks were rewritten to the 16:00 series before the commit, and the proof cited below is of the committed marks.

## The files

1. `20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql` — sha256 87b96f240a0fd4fcfc84ada6ff66b011093cb1fb6b399ae43f7b7549089413e6 — mark 20261217160000 — `-- e2e-areas: admin-screening`
   - Creates: `mail_streams` (born closed: REVOKE from PUBLIC, anon and authenticated, GRANT ALL to service_role, RLS, four deny policies, trigger `update_mail_streams_updated_at`); one seed row `notices` / `transactional` with the sender cells NULL and `daily_budget` 100; `notice_channels.stream` referencing `mail_streams`, the `email` row set to `notices`, index `notice_channels_stream_idx`; `admin_mail_streams()` (staff-reader, `services:view`, global, STABLE) and `admin_mail_stream_set(text,text,text,text,integer)` (staff, `services:manage`, step-up `row`, dial `staff_config`, audit `notices.stream_set`, global). Both are SECURITY DEFINER, `search_path` public, EXECUTE to authenticated and the service role. A stream with no `from_address` sends nothing (the claim, file 3). The setter refuses `badValue` before any write and `nothingChanged` when every value stands; the audit `meta` holds `stream`, `daily_budget` and `before.daily_budget` only.
   - Pre-checks: the previous mark (20261216100000); `services` view and manage and the dial `staff_config` present; none of the new names present; no mark at or past 20261217160000.
   - Proof (scratch rows only, sentinel rollback `cursor-stage3-a2-file-1-proof-ok`): the seed the file itself writes (`notices`, and `email.stream = notices`); grants, flags and both bodies; a signed-out caller, a member and a view-only holder are refused and change nothing; a manager without a fresh second factor raises `P0009`; `nothingChanged`; bad addresses, a null or out-of-range budget and an unknown stream write nothing; the setter's answer has no `sent_today`; the audit row's `meta` holds no address; anon and authenticated select nothing from the table.
   - `apply dd522916 → expect mark 20261217160000`
2. `20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql` — sha256 e237a6abca410b2c8dcd5683d3480d947185f58d84013308be63d1e98c22a543 — mark 20261217160100 — `-- e2e-areas: admin-screening`
   - Changes: `notice_outbox` gains `provider_id` (partial unique index `notice_outbox_provider_id_idx`), `address_hash`, `sent_at` and `delivered_at`; `notice_outbox_state_check` is widened with `skipped`; index `notice_outbox_sent_day_idx` on `(channel, sent_at)` where `state = 'sent'`. Creates `mail_suppressions` (born closed, the same four deny policies, trigger `update_mail_suppressions_updated_at`). The reader's `sent_today` is first called here, after `sent_at` exists.
   - Pre-checks: the previous mark (20261217160000); the new columns and the table absent; no mark at or past 20261217160100.
   - Proof (scratch rows only, sentinel `cursor-stage3-a2-file-2-proof-ok`): the columns, the widened state, the suppression CHECK (a reason outside `bounce` and `complaint` is refused); the reader's `sent_today` counts this UTC day's `sent` rows of the stream's channels and no other; the plan (EXPLAIN, `enable_seqscan` off) uses `notice_outbox_sent_day_idx`; anon and authenticated select nothing from `mail_suppressions`.
   - `apply 5268c028 → expect mark 20261217160100`
3. `20261217135247_b9637458-32ed-4182-80db-d9700ad781a8.sql` — sha256 44fa5a7383424fef5433556a6c7caf5ffbe7fac9ecf68cebad49652819e839e1 — mark 20261217160200 — `-- e2e-areas: admin-screening`
   - Creates: `notice_outbox_claim(text, integer)` and `notice_outbox_record(uuid, uuid, text, text, text)`, each SECURITY DEFINER, `search_path` public, EXECUTE to the service role alone. A limit outside 1..50 raises `badLimit` before any write. The claim returns expired leases to `queued`, then `noSender` or `budget` with nothing claimed, then takes queued rows and decides, in order, `stale`, `off`, `muted`, `noAddress`, `suppressed`, or `claimed` with a fresh token, a two-minute lease and the address hash. The address comes from `auth.users.email` where `email_confirmed_at` is set; the hash is sha256 of the trimmed lower-case address; the language is `profiles.preferred_language` or the base language, with no language literal. The record of a row that is not `claimed` with that token answers `{"recorded":false}` and changes nothing; `sent`, `retry` and `failed` are the only outcomes; `tries` never passes 3.
   - Pre-checks: the previous mark (20261217160100); neither name present; no mark at or past 20261217160200.
   - Proof (scratch rows only, sentinel `cursor-stage3-a2-file-3-proof-ok`): grants, flags and both bodies; `noSender`; a budget of 1 claims one row and the next claim answers `budget`; each decision (`stale`, `off` three ways, `muted` for a member and for a staff event, `noAddress`, `suppressed`) leaves the row `skipped` with its word; a passed lease is claimed again; a wrong token changes nothing; `sent` keeps the provider id and `sent_at`; `retry` pushes `run_after` and at `tries` 3 closes the row `failed`; a second `sent` row with the same provider id is refused by the index; anon and authenticated execute neither function.
   - `apply b9637458 → expect mark 20261217160200`
4. `20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql` — sha256 523c44a5d44171b805c7aaa513cf621575919d9f0e78741de9239080190eb7fe — mark 20261217160300 — `-- e2e-areas: admin-screening`
   - Creates: the `rate_dials` row `mail_unsubscribe` (30 per 3600 seconds); `notice_delivery_record(text, text, timestamp with time zone)` and `notice_unsubscribe(uuid, text, text)`, each SECURITY DEFINER, `search_path` public, EXECUTE to the service role alone. A kind outside `delivered`, `bounced` and `complained` raises `badKind`. `delivered` sets `delivered_at` once. `bounced` and `complained` fail the row with that word and insert the hash into `mail_suppressions` (`ON CONFLICT DO NOTHING`). The same report twice changes nothing. Unsubscribe stores JSON `false` at the member slot or the staff slot when `may_mute` is true, and answers `notEditable` without writing when it is not. The route that spends the dial is STEP 5.
   - Pre-checks: the previous mark (20261217160200); neither name and not the dial; no mark at or past 20261217160300.
   - Proof (scratch rows only, sentinel `cursor-stage3-a2-file-4-proof-ok`): the dial, grants, flags and both bodies; `delivered` once; a bounce closes the row and the next claim of that address is `skipped` `suppressed`; the same report twice; an unknown provider id changes nothing; a mutable row stores `false` and the next claim skips `muted`; a fixed row answers `notEditable` and stores nothing; twice is once; anon and authenticated execute neither function.
   - `apply 31ae1882 → expect mark 20261217160300`
5. `20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql` — sha256 26adcee2633600eca3b184c84d6e79d95671c34b0f2d1d7fd4ecf0d48433af2b — mark 20261217160400 — `-- e2e-areas: admin-screening`
   - Creates: the `scheduled_jobs` row `notice-send`, kind `route`, core NULL, every 60 seconds, and the cron `*/1 * * * *` whose command is `SELECT public.job_call('notice-send')`. The proof is not rolled back (the row must persist) and judges this job's own row only. The handler is STEP 5. No function body and no CHECK list of job names is edited.
   - Pre-checks: the previous mark (20261217160300); `job_call` and `notice_outbox_claim` present; the job absent; no mark at or past 20261217160400.
   - Proof: the row's kind, core and interval, and the cron command.
   - `apply 343e5bfd → expect mark 20261217160400`

pre-stop scan: 8 of 8, dd522916, 5268c028, b9637458, 31ae1882, 343e5bfd. Points 1 to 3 and 5 to 7 hold for all five files. Point 4 (a proof's expectation is never a real row's value): every proof judges scratch streams, scratch events and scratch users; the one reading of real rows is file 1's proof, which reads the `notices` stream and the `email` channel's stream, rows that file itself writes in the same transaction (the brief's exception for the file's own seed). Point 6: no file redeclares a function, so no live-md5 pre-check of an old body; each file's pre-check reads the previous mark and refuses a mark at or past its own, and each new body's md5 is compared on the live stack by that file's proof. Point 8: `bunx vitest run` of the 13 conformance tests that read `supabase/migrations`, on the committed tree: Test Files 13 passed (13), Tests 126 passed (126).

The bodies (`md5(replace(prosrc, chr(13), ''))`, the literals each file's proof compares on the live stack, and which that proof passed): `admin_mail_streams` 993d159ccfe4f8080c2873f540431d82 · `admin_mail_stream_set` 1468eb052d2e069f8ef42dae3adb0e05 · `notice_outbox_claim` 313d2cc1b978c7583bb837e000a3a411 · `notice_outbox_record` eff3782e6926e302518df90de24bb410 · `notice_delivery_record` 9df76985d4f5b10fcdb72aef569720c8 · `notice_unsubscribe` 1dbebd0a3b07f9129eec434346150342. `notify_emit` is not redeclared.

## The lists (contract 13 and the census)

- `scripts/doors/manifest.txt` (+2): `admin_mail_stream_set(text,text,text,text,integer)` staff, `services:manage`, step-up `row`, dial `staff_config`, audit `notices.stream_set`, global, acceptance `staff`, codes `badValue,nothingChanged`; `admin_mail_streams()` staff-reader, `services:view`, global. Its generated lists `src/lib/door-codes.generated.ts` (+2) and `src/features/permissions/door-permissions.generated.ts` (+2) come from `bun scripts/doors/door-types.ts`; `--check` says "the generated files match the manifest".
- `scripts/public-surface-allowlist.txt` (+2, both doors) and `scripts/acceptance-doors-allowlist.txt` (+1, the setter only). The four service functions are granted to the service role alone and have no public-surface line.
- `scripts/doors/permission-register.txt`: `mail_streams` owned by `services`; `mail_suppressions` owned by `none` (no staff writer).
- `scripts/conformance/scheduled-jobs.test.ts`: the exact sorted list gains `notice-send` between `name-folds-rebuild` and `notices-prune`. The comment says sixteen jobs, ten `job_run`, six route. `JOB_NAMES` and `src/server/jobs/route.ts` are STEP 5.
- `scripts/doors/check-doors-allowlist.txt` (+2, Departure 1).
- No person column and no foreign key to `profiles` on the new tables: the pool-reset map needs no line. `notice_outbox` is already exempt. `notices.stream_set` does not join `scripts/notices/audit-actions.txt` (that list's CHECK is `^screening\.`). The two public routes do not exist yet, so the failure-crawl and server-error lists gain no line at this stop. The dial `mail_unsubscribe` is a `rate_dials` row; the route that spends it is STEP 5, so `src/lib/dials.ts` is not edited here.

## Departures (each in scope, named, G60)

1. `scripts/doors/check-doors-allowlist.txt`: two `grant-without-caller` lines, `until 2027-05-31`, for `admin_mail_stream_set(text,text,text,text,integer)` and `admin_mail_streams()`. Nothing in the tree calls them yet; the services console that reads and sets a stream is a later lane, and this stop only stores the sender. DOORS-4 and DOORS-6 refused the grants without the lines. They leave when a caller lands. The brief says a list a census demands that the brief did not name is in scope and is named here.

## STEP 1 — the census (confirmations and corrections)

- consumers: `notify_emit` (last declaration `20261215080100`) is still the outbox's one writer and is not redeclared. `admin_notice_matrix` (`20261215080400`) still counts outbox rows and is not redeclared. `my_notice_prefs` and `my_notice_pref_set` (`20261215080300`) still read and write `profiles.notification_prefs` and are not redeclared. The new claim, record and delivery functions UPDATE the outbox and never INSERT into it. `notice_unsubscribe` writes `notification_prefs` only, in the same JSON shape as `my_notice_pref_set`, and does not call that door.
- definition, premise (2): existing SECURITY DEFINER functions that read `auth.users` (`admin_get_user`, `admin_list_users`, `legal_signed_in_unaccepted`, `handle_new_user`) do not read `email_confirmed_at`. No migration before this stop names that column. The claim is the first reader of it, and the column exists on the local stack (files 2 and 3 insert and read it, and the proof passed). This confirms premise (2); it is not a stop.
- tests: `scripts/conformance/scheduled-jobs.test.ts` is the jobs list this stop joins. `src/lib/schemas/jobs.ts` and `src/server/jobs/route.ts` are STEP 5. `e2e/notifications-core.spec.ts` and a1's spec are the owed run of STEP 7, not this stop.
- environments: the three secrets and `E2E_FAKE_MAIL` are read by name in STEP 5, one file each. No workflow file is edited. Premise (3), the provider's send reference and the Svix page, was not fetched at this stop; the mapping correction, if a documented status differs from contract 8, belongs to STEP 5.
- mechanisms: `door_context`, `door_refuse`, `door_refused`, `log_audit` and `job_call` are used as they are. `runLeasedJob`, `upstream`, `standInMode` and `defineRoute` are STEP 5.
- first-download: not measured at this stop. The only client-reachable files this stop changes are the two generated door lists (+2 lines each). `bun run checks` and the per-page comparison belong to STEP 8. a1 found that `DOOR_PERMISSIONS` costs bytes; any growth is named there, and no ceiling is raised here.
- premise (1): a route job is a `scheduled_jobs` row plus `cron.schedule` of `SELECT public.job_call('<job>')`. The closed list this stop joins is `scheduled-jobs.test.ts`. No function body and no CHECK lists job names.
- premise (4): the operator's name and postal address are `legal_settings.operator_name` and `operator_address`. The staff door `admin_legal_settings()` gates on staff-reader, so the job cannot call it. STEP 5's service-role read is a SELECT of the singleton. An empty operator name is the job's `retry` / `noFooter`, not this stop.
- premise (5), CORRECTION: the sitemap does not read a stored origin. `src/routes/sitemap[.]xml.ts:34` uses `new URL(ctx.request.url).origin`, and `src/server/sitemap.ts` takes that origin as an argument and builds links with `siteHref`. There is no origin setting. STEP 5's job names the same request origin. No setting is invented here.
- premise (6), CORRECTION: `noticeLine` (`src/features/notices/notice-words.ts`) sends `listing.*` and `appeal.result` through `adLink` (lines 144-167) to the ad's page in My listings. A staff item goes to `/admin/safety/exceptions` (line 169). `staff.setting_changed` goes to that action's safety page (lines 170-175). Contract 10's `links.open` is STEP 5 and follows this builder.
- permission-owner: `admin_mail_stream_set` writes `mail_streams`, resource `services`, act `manage`; the reader answers it with act `view`. The four service functions ask no permission.
- queued: a1's report filed the lock CHECK (`notice_events.locked` against `enabled`) for task a2. It is not in this brief's contracts, so it is named and not built. a1b queued nothing for the sender. INC-1175 is not this task.
- callee-codes: `get_ui_bundle_parts` answering `{}` for a non-public language is STEP 5.

## Self-review (rule 80), the tree the push sends: `git diff 014db15a2..3432ebf` (15 files, 1601 insertions, 2 deletions)

1. SCOPE — the five new migrations; the door manifest and its two generated lists; the permission register; the public-surface and acceptance allowlists; `scheduled-jobs.test.ts`; the brief and `roadmap.md` line 3. `scripts/doors/check-doors-allowlist.txt` is the list DOORS-4 and DOORS-6 demanded (Departure 1). Named by the brief and not changed here: the types patch (STEP 4), the server modules and `JOB_NAMES` (STEP 5), the specs (STEPS 6 and 7), the guide (STEP 8). No `.claude/`, `AGENTS.md`, `package.json`, lockfile, landed migration, locale file, or other file under `src/` changed.
2. BEHAVIOUR CONTRACT — `notify_emit`, `admin_notice_matrix`, `my_notice_prefs` and `my_notice_pref_set` are untouched. The six functions and two tables are new. The answers' keys are those of contracts 1 to 6. The staff reader's `from_address` is the product sender, which the contract returns. A person's address is returned only by `notice_outbox_claim`, which authenticated cannot execute.
3. BANNED PATTERNS — none. `rg` of language, country and currency literals over the five files finds none. Born closed: the migration guard's born-closed and public-surface lines pass. No secret in the diff (the cached diff was read; no key-, secret-, token- or password-shaped hit). No status written outside the outbox's own state CHECK. Proofs use scratch rows keyed by `gen_random_uuid()`, and every statement that touches `auth.users` or `profiles` carries the literal `e2e-mig-`. No package change. No hard-coded user-visible string.
4. ONE MECHANISM PER CONCERN — the door shell, `log_audit`, `rate_dials` and `job_call` are used as they are. No second sender, no second suppression list, no second job registry. The new guard CF-NSEND is STEP 5, with its planted bypass, and is not owed at this stop.
5. TESTS — each of files 1 to 4 rolls its proof back by a sentinel exception and RAISES on a failed assertion. File 5's proof persists the job row and judges that row only. `scheduled-jobs.test.ts` asserts the sixteen names. No browser test is written here (STEP 7). No assertion was loosened.
6. MIGRATIONS — born closed; closers in file, then the mark; marks above the ledger and chained; proofs on scratch rows that RAISE; the new tables have no person column, so no `home_country_code` and no pool-reset line; the reader's list ships its index and an EXPLAIN (file 2). `check-migrations.sh` passes.
7. DOCS AND RECORDS — the guide is STEP 8. The changelog, register and roadmap texts are the brief's RECORDS paragraph and are copied below, unnumbered. The two allowlist lines carry their reason and `until`. No deletion. No string key (the usage maps are not regenerated).
8. SECURITY — no unfixed hole is described. The setter validates the address shape, the budget and the stream before any write. The audit row names no address (the proof asserts `meta::text` holds no `@`). The suppression list holds a hash. The four service functions are not granted to anon or authenticated. A person's address is not stored in clear by these files except as the sign-in store already stores it, and except as the claim's answer to the service role, which is the contract.

Findings of the review: none.

## Guards and proofs

- `bash scripts/check-migrations.sh` on the committed tree: exit 0. "Born-closed guard OK (floor 20261007143529).", "Definer guard OK.", "Self-marking guard OK (floor 20260817054246).", "Public-surface guard OK (floor 20261003215043).", "Real-row proof guard OK (floor 20261007000000).", "Spanning-literal guard OK (floor 20261109000000).", "Raw-md5 guard OK (floor 20261205090000).", "Random-text guard OK (floor 20261115000000).", last line "Migration guard OK."
- `bun scripts/doors/check-doors.ts`: "check-doors self-test OK: 36 finding kinds fired on their planted fixtures, the clean pair fired nothing" and "check-doors static OK: 286 manifest lines reconcile with the migrations' catalogue". `bun scripts/doors/door-types.ts --check`: "the generated files match the manifest".
- `bun run db:proof --fresh` on the committed marks (the 16:00 series), two passes. The last line is `db:proof PASS (production-shaped) — applied 687/687, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (153 write doors), CLI 2.120.0, cold, 109 s`. The clean pass of the same run: `db:proof PASS — applied 687/687, acceptance check OK (153 write doors), CLI 2.120.0, cold, 111 s`.
- `bunx vitest run scripts --maxWorkers=2` on the committed tree: `Test Files  205 passed (205)` · `Tests  1226 passed | 1 skipped (1227)` · `Duration  236.39s` · exit 0.
- Point 8 of the pre-stop scan, the 13 migration-reading conformance files, on the committed tree: `Test Files  13 passed (13)` · `Tests  126 passed (126)` · `Duration  19.40s`.
- `bun run typecheck` and `bun run lint`: exit 0 on the tree of `3432ebf`.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-a2.md --at 014db15a2`: `[check-go] no finding`.
- Not run at this stop: the browser tests (the spec does not exist yet), `bun run checks`, the first-download comparison, the types patch, the server modules, the guide, the second self-review. Expected on the pull request: the preflight job's "STAGING BEHIND" until ethio-staging holds the marks 20261217160000 to 20261217160400. No other red is expected.

## LAST LINES

- whole vitest: `Test Files  205 passed (205)` / `Tests  1226 passed | 1 skipped (1227)` / `Duration  236.39s`
- db:proof: `db:proof PASS (production-shaped) — applied 687/687, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (153 write doors), CLI 2.120.0, cold, 109 s`
- migration guard: `Migration guard OK.`
- check-go: `[check-go] no finding`

## Records (unnumbered; the records turn assigns every number)

register row — the register row 263's new text "telling a person or staff about an event" → `notify_emit`, and for a channel outside the product the sender (`notice_outbox_claim`, `renderMail`, `sendMail`, `notice_outbox_record`) → the notice census and CF-NSEND-1 to CF-NSEND-4 → exceptions: none

register row — a new register row "a provider's report or a mail's off link reaches the outbox or a person's settings" → `verifySvix` with `notice_delivery_record`; the link token with `notice_unsubscribe` → CF-NSEND-2 and the route tests → exceptions: none

register row — a new register row "the sender's name, address and daily budget" → `mail_streams` with `admin_mail_stream_set` → the permission register and the door manifest → exceptions: none

changelog — Stage 3 a2: the notice sender (the outbox's claim and record, the mail adapter, the renderer, the notice-send job), the provider's signed delivery reports, the one-step off link, the suppression list, and the streams with their sender and daily budget; the e-mail channel stays off

roadmap — Stage 3, phase 0, a2 (the notice sender): done; the mails' words and the off link's confirm screen are Lovable's next lane; the operator's secrets, the provider's webhook address and the channel's switch follow

The server pieces named in those rows (`renderMail`, `sendMail`, `verifySvix`, the link token, CF-NSEND) are STEPS 5 to 8. This stop lands the tables, the six functions and the job row.

## Limits

The job is registered before its handler exists. Until STEP 5 is published, the jobs route answers its constant 401 for the unknown name `notice-send` once a minute. The channel `email` stays off. No browser test turns the channel on or sends a mail. Premise (3)'s provider pages were not fetched at this stop.
