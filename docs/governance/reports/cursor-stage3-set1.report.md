# Stage 3 set1: the Seen switch and the bot's connection — report
Base: a7680c80b · Final commit: 63f62b1 · Brief: docs/governance/briefs/cursor-stage3-set1.md (sha256 886da6c140480eb0d5e0f8cdaea98c522c525f77882934b3508dde2c3dbf23d3) · Ruling 1: docs/governance/briefs/cursor-stage3-set1-ruling-1.md (sha256 487cc0362be5bcec2d652cc23fe8a28516a8143b8e458170af723ffc0f277cdc) · Ruling 2: docs/governance/briefs/cursor-stage3-set1-ruling-2.md (sha256 02d2dabb6be03cf8ef5c154588e65adca4c8a0e732e023d0ec4ab02ee28133b3) · Stop reports: cursor-stage3-set1.stop-1.md (migration), cursor-stage3-set1.stop-2.md (the slow test)
Review: READY · 0 BLOCKER · 0 MAJOR · 5 MINOR · on 63f62b1 · tree 1fa6b472bfaf5dfc84bd03b177725cf69a41b6fe

## 1. Done / not done, by part and step

Done:
- STEP 0 to STEP 3: the brief saved; the census; six migrations; the migration stop (`cursor-stage3-set1.stop-1.md`).
- `continue` (ruling 1): the types patch (5ef8fc5e0), the ruling saved (eb0a6e664).
- STEP 4: `webhook-register.ts`, the route, the script's import, CF-TG-4 (976db5a6a).
- STEP 5: SET1-6, SET1-7, SET1-8, with ruling point 4's case in SET1-8 (0274a2306, a4bc629bc).
- STEP 6: typecheck, lint, laws, `bun run checks`, `db:proof`, the self-review, the documents (4c6e5a97f, 686de4f).
- The stop at the slow test (538bafce8), then ruling 2: the ruling saved (2f5c618cd); the guard's test reads the tree once (63f62b1).

Not done: no screen (the Lovable lane's).

Standing MINOR of the self-review:
1. The waiting list evaluates every message and question that ever had a hold verdict (INC-1796).
2. Migration files 3 and 4 are above rule 30's 25 KB (accepted, ruling point 2).
3. File 3's proof reads the indexes from `pg_index`, not from an `EXPLAIN`.
4. SET1-7 and SET1-8 set a scratch job to `failed`, and SET1-7 homes a scratch person, by direct update: no door makes those states in a test.
5. The new route spends no dial; it is staff-only and the brief asked for none.

## 2. Files changed

`git diff --name-only a7680c80b`, with this report:

```
docs/features/conversations.md
docs/features/notifications-core.md
docs/features/site-channels.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-set1-ruling-1.md
docs/governance/briefs/cursor-stage3-set1-ruling-2.md
docs/governance/briefs/cursor-stage3-set1.md
docs/governance/reports/cursor-stage3-set1.report.md
docs/governance/reports/cursor-stage3-set1.stop-1.md
docs/governance/reports/cursor-stage3-set1.stop-2.md
e2e/helpers/messages-scene.ts
e2e/helpers/pool-reset-map.ts
e2e/messages-safety.spec.ts
e2e/messages-seller-tools.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/messages-store.test.ts
scripts/conformance/migration-guards.test.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/telegram.test.ts
scripts/conformance/telegram.ts
scripts/conformance/uncalled-writers-allowlist.txt
scripts/conformance/wired.test.ts
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/notices/audit-actions.txt
scripts/notices/telegram-webhook.test.ts
scripts/notices/telegram-webhook.ts
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/schemas/site-channels.ts
src/routeTree.gen.ts
src/routes/api/admin/site-channels/telegram-webhook.test.ts
src/routes/api/admin/site-channels/telegram-webhook.ts
src/server/telegram/bot.ts
src/server/telegram/webhook-register.test.ts
src/server/telegram/webhook-register.ts
supabase/migrations/20270101061600_437c2c7f-f878-4936-8082-bd31bc4fa67e.sql
supabase/migrations/20270101061601_629894a4-4092-4d88-97fc-126a6e50002c.sql
supabase/migrations/20270101061602_c031a194-340c-40ea-9aae-f0bddec8b617.sql
supabase/migrations/20270101061603_e032dc4f-141a-4db5-9f76-fb43ab5a23c6.sql
supabase/migrations/20270101061604_180fbead-73b8-428c-8f2a-ab0ec5ec03c5.sql
supabase/migrations/20270101062600_c23b8c0a-61bd-4dcb-8176-642fa051d000.sql
```

New files are tracked (`git ls-files` over the `--diff-filter=A` list answered each): the brief and the two rulings, the two stop reports, the route and its test, `webhook-register.ts` and its test, the six migrations.

## 3. Behaviour contract — answer tables before → after

| Touched | At the base | Now |
|---|---|---|
| `conversation_messages` | `seen_seq` is the other side's mark, to a reader who has written | the same, and null while either person's Seen switch is off (a shop's side is its owner's) |
| `my_messaging_prefs()` | none | `{ seen_marks }` of the caller |
| `my_messaging_pref_set(key, on)` | none | `{ seen_marks }`; `badValue:key`, `badValue:on`, `notSignedIn` |
| `admin_screening_exceptions` | `held`, `appeal` | those two unchanged, and `waiting`: `{ total, rows }` |
| `admin_decide_waiting` | none | `{ ok: true, state }`; `noteRequired`, `noteTooLong`, `badValue:decision`, `badValue:kind`, `notWaiting`, `permissionDenied`, `permissionDenied:own` |
| `screening_apply` | a pending message a person passes is delivered | a waiting message a person releases passes the release gate too |
| `transition_listing_core` | the removal of a held ad wrote no person's verdict | a held ad leaves its hold with a person's verdict; the ladder line runs only in a call that wrote one |
| `site_bot_audit` | none | service only: one audit row per permitted attempt |
| `GET /api/admin/site-channels/telegram-webhook` | none | staff `services:manage`: `{ connected }`; 503 `providerUnavailable`; 403 `forbidden` |
| `POST` on the same | none | `{ connected: true }` or `{ connected: false, code }`; 400 `badShape`; 413 `payloadTooLarge`; 403 `forbidden` |
| `registerWebhook` | `{ ok, line }` | the same, and `code` |
| `bun scripts/notices/telegram-webhook.ts <origin>` | one line, exit 0 or 1 | unchanged |
| bot stand-in (E2E only) | no answer for the webhook methods | answers `setWebhook` and `getWebhookInfo` |

## 4. Censuses

The brief's STEP 1 census is in `cursor-stage3-set1.stop-1.md`, read at a7680c80b. Read again at the final tree:
- `rg -n "setBotWebhook" src scripts e2e`: called by `src/server/telegram/webhook-register.ts:40` alone; declared at `bot.ts:343`; otherwise the guard and its test.
- `rg -n "registerWebhook\(" src scripts e2e`: the route (`telegram-webhook.ts:51`), the script (`telegram-webhook.ts:14`), `webhook-register.test.ts`.
- `rg -n "site_bot_audit" src scripts e2e`: the route (`:54`) and its test.
- `rg -n "admin_decide_waiting|my_messaging_prefs|my_messaging_pref_set" e2e src` (generated files and types left out): the two specs alone. No screen calls them yet.
- `rg -n "schemas/site-channels" src`: `check.ts:12` and `telegram-webhook.ts:16`, both server routes, so the new body reaches no browser file.
- `SET1-`: SET1-1 to SET1-5 (unit), SET1-6 to SET1-8 (browser).

## 5. Tests

Unit: TGA-7 moved to `webhook-register.test.ts` (its expected answers gained `code`); SET1-1 (codes and the held address); SET1-2 (the script, in place of TGA-7 in its old file); SET1-3, SET1-4, SET1-5 (the route: both methods, each code, the permission, the ceiling); CF-TG-4 with planted callers.

Browser (scratch rows only, `mobile-360` and `desktop-1280`, retries 0): SET1-6 (Seen with each switch), SET1-7 (the list, release, refuse, the refusals, the stop before and not after), SET1-8 (a question under an open appeal).

One test file of the base is edited, named by ruling 2 point 1: `scripts/conformance/migration-guards.test.ts`. `lastDeclarations`, `listingUpdateTriggers` and `adChildTables` over the repository's tree are each read once for the file, at the first test that asks (MGR-17, HWM-1, MGR-30 use them). No expectation, input, test id or timeout changed. The file run alone on this machine, twice each (`bunx vitest run scripts/conformance/migration-guards.test.ts --reporter=verbose`), 25 passed every time:

| | `MGR-17` | The file's tests | The run's duration |
|---|---|---|---|
| Before (2f5c618cd) | 7773 ms, 7652 ms | 18.61 s, 18.70 s | 18.99 s, 19.05 s |
| After (63f62b1) | 5185 ms, 4958 ms | 11.88 s, 11.76 s | 12.25 s, 12.10 s |

Runs of `bun run e2e:local` by id:
1. SCD-8, SCD-10, SCD-15, SIB-4, SIB-5, SIB-6, STL-1, SEC3-B2, SEC3-B3, SLT-3 and SET1-: 24 passed, 2 failed (SET1-7, both projects).
2. SET1-: 4 passed, 2 failed (SET1-7).
3. SET1-7: 2 passed.
4. SET1-, STL-1, SEC3-B2 after the last spec edit: 8 passed.

`[ssr-error]` lines: 2 in run 1 (`/api/messages/send not signed in`, SET1-7's first mistake), 0 in runs 2 to 4.

Red-first: none run; the brief asked for none. The held ad's change is proven by file 5's proofs.

J-audit (`e2e/**` changed): each test builds its own scratch market, people and ad (J1); every row goes in `afterEach`, the homed writer's country cleared first and `messaging_prefs` added to `reapStanding` (J3); the site's own switches are turned on nowhere (G27); no `.first()`, `waitForTimeout` or `test.only`.

`bun run checks`, whole, on a4bc629 (tree e389cf3): `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1136s`. Its component tests: 1242 files, 9167 passed, 1 skipped. Bundle budget: 0 NEAR.
NOT RUN, by reason: only in a GitHub run (`scope` 2, `lovable-guard-ran` 1, `red-law` 2, `e2e` 6, `semgrep` upload and warning 2); only CI promotes (`promote` 4); dependencies already installed (7 install steps); staging preflight credentials and cache (`e2e-preflight` 4); linux/x64 binaries on darwin/arm64 (actionlint, gitleaks); a shallow fetch (`component-tests` job times).
The first whole run had 2 FAIL, both CF-HELPERS on one line of SET1-7, fixed in a4bc629bc.

After the one later change (686de4f, `wired.test.ts`): `bun run typecheck` 0, `bun run lint` 0, `bunx vitest run scripts --maxWorkers=2` 239 files, 1381 passed, 1 skipped.

Before the fix push after the red run, on 63f62b1: `bun run typecheck` 0, `bun run lint` 0, the laws 239 files, 1381 passed, 1 skipped, and `bun run checks` whole: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1109s` (`Component tests` and `Slow component tests` PASS). No browser run: no file under `e2e/` or the app changed.

## 6. K2 — siblings that bypass the mechanism

- Webhook registration: none (`rg -n "setWebhook" src scripts`: the adapter alone; CF-TG-4).
- What waits: one rule, `screening_waiting_item`, read by the list and the decision. The held ad and appeal lists keep their own doors, unchanged.
- A person's own setting: `my_messaging_pref_set` stands beside `my_notice_pref_set`, on the same shell and dial, over its own table (the brief's contract 2).

## 7. Allowlists and guards

Lines that are not comments, base → now:

| File | Before → after | Added |
|---|---|---|
| `e2e/helpers/pool-reset-map.ts` | 188 → 190 | `messaging_prefs`, EXEMPT |
| `scripts/acceptance-doors-allowlist.txt` | 221 → 223 | two doors |
| `scripts/conformance/market-columns.txt` | 71 → 72 | `messaging_prefs.home_country_code` |
| `scripts/conformance/refusal-classes.txt` | 201 → 202 | `notWaiting` |
| `scripts/conformance/screening-hooks.txt` | 94 → 95 | the setter, no content |
| `scripts/conformance/uncalled-writers-allowlist.txt` | 13 → 14 | `my_messaging_pref_set`, until 2027-03-31 (the screen is its caller) |
| `scripts/doors/allowances/standing-allowlist.txt` | 205 → 209 | four `chain-asks-further admin_decide_waiting`, until 2027-05-31, each with DEC-563's reason |
| `scripts/doors/manifest.txt` | 413 → 416 | three doors |
| `scripts/doors/permission-register.txt` | 424 → 438 | the table and the new door's effects |
| `scripts/notices/audit-actions.txt` | 15 → 16 | `screening.waiting_decide` |
| `scripts/public-surface-allowlist.txt` | 435 → 438 | three doors |

The stop's temporary lines are gone: `site_bot_audit` (uncalled writers) and three `grant-without-caller`. New law CF-TG-4, its planted callers named; `wired.test.ts` names it as the telegram census's last law. `check-doors` self-test and static check pass.

## 8. Strings

None: `git diff --name-only a7680c80b` holds no `src/i18n/` file.

## 9. Migrations

Applied on ethio-staging and read back (ruling 1). Not applied to ethio-prod.

| File | sha256 | Mark |
|---|---|---|
| `20270101061600_437c2c7f…sql` | `a88d43b1ccb7045f8c54421f02a0947e4e6a4ce0998b66f0d488979fbae13b8b` | 20270101090000 |
| `20270101061601_629894a4…sql` | `27bd6e0caceecad30a9134ccaf58940dddea745e4824bf17a2665839c0703d21` | 20270101090100 |
| `20270101061602_c031a194…sql` | `2c36336ab09558c14cb7275423af436f299000e2bfd3c324bc588df44ffdedd2` | 20270101090200 |
| `20270101061603_e032dc4f…sql` | `a7f3c369b3ca9deb1cdbe4a30ff1b0c58e08ab1c9e1819bda0c3922b9b6f76f5` | 20270101090300 |
| `20270101061604_180fbead…sql` | `6aa62eaecffd2cf156438d41b9ccf788661701c8418687d78c192cb6c5a8ceda` | 20270101090400 |
| `20270101062600_c23b8c0a…sql` | `7f1d91cd8cbe2d2d1bdb0c66959764a500c624435d1367ff17d3eaa1fd75b207` | 20270101090500 |

apply 437c2c7f → expect mark 20270101090000
apply 629894a4 → expect mark 20270101090100
apply c031a194 → expect mark 20270101090200
apply e032dc4f → expect mark 20270101090300
apply 180fbead → expect mark 20270101090400
apply c23b8c0a → expect mark 20270101090500

`bun run db:proof --fresh` on the final tree, last line:
`db:proof PASS (production-shaped) — applied 838/838, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (233 write doors), CLI 2.120.0, cold, 241 s`

## 10. Departures

Accepted by ruling 1, point 2: the sixth migration (`site_bot_audit`); two lines of `screening_apply` (the release gate); indexes proven by `pg_index`; the lines the standing guards demanded; 9(b)'s proof seed; a restore keeps the person's refusal; files 3 and 4 whole.

Since the stop:
- The route registers `CANONICAL_ORIGIN`, never an origin read from the request.
- `GET` answers 503 `providerUnavailable` when the provider is silent, so silence never reads as "not connected".
- `registerWebhook`'s answer gained `code`; TGA-7 moved with it and the script's test became SET1-2.
- The stand-in answers `setWebhook` and `getWebhookInfo`; without them a stand-in registration failed.
- The route census (`routes.test.ts`) keeps no per-route list: CF-RT-1 walks the tree, so no line was added.
- `routeTree.gen.ts` and `door-permissions.generated.ts` regenerated.
- `docs/features/site-channels.md` updated beside the three other feature documents.
- The browser tests are in two existing spec files; `messages-scene.ts` removes `messaging_prefs` rows.
- Ruling 2: no test changed what a read returns, so none keeps a read of its own. MGR-26, MGR-21 and MGR-38 read the migration files by other calls and are left as they were. The three shared reads go through a four-line `readOnce` in the file; no helper for a lazy read in a test existed.
- SET1-7 was red in runs 1 and 2 for its own fixtures, and I fixed the test without a STOP. Run 1: enrolling a factor on the buyer ended their sending session, and the role scoping also moved their base role. Run 2: the buyer was not homed in the scratch market, so the strike was not severe and a release rightly overturned it (`standing_apply`, which this task does not change).

## 11. CI

Base a7680c80b, `ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `a7680c80b92c78bc07a3ed96165592d56fc97743` (short `a7680c8`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T05:12:31Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53091832814
```

The stop's push (b47507712): run 53108758018, green, browser lanes skipped (draft).

`origin/dev` moved to c450a2f67 (#306) during the task. It changes no file of this task. Its versions of `provider-errors` (with its test) and `uncalled-writers.test.ts` were run over this tree and passed (2 files, 6 tests), then removed from the tree. GitHub read the pull request as mergeable.

The judging run after ruling 1: run 53123867829 on 0e421cff8, red. 40 jobs green, `promote` skipped, one job red, `Component tests`: every test passed, and its step "Slow component tests" failed `MGR-17` at 24003 ms against 24000 ms. Class: a test's time budget, on a slow runner (the whole suite took 1082 s, against 614 s on the base's run 53091832814). Stopped by `cursor-stage3-set1.stop-2.md` (538bafce8; its push, run 53126369068, green, browser lanes skipped). Not re-run. Fixed by ruling 2 in 63f62b1.

The judging run after ruling 2, on 3e65af9 (code tree of 63f62b1), `ci-status.md`:

```
- Commit: `3e65af96c1c6a0e6b0cffdb3d967dcb11dc71f00` (short `3e65af9`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T11:53:37Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53131600675
```

41 jobs green, 1 skipped; `gh pr checks`: 46 pass, 3 skipping, 0 fail. The push's own draft run (53131598495) was cancelled when marking the pull request ready started this one. In its `Component tests` job: `MGR-17` 8470 ms (24003 ms on the red run, 12333 ms on the base's), the guard's file 19774 ms (59243 ms, 31015 ms); `slow-tests: 9171 tests timed, 0 past 0.8 of their timeout (fail), 0 of the past allowed, 0 past 0.5 (warned)`.

## 12. Limits

- No screen in this task: until the Lovable lane is published a waiting item is decided by nobody, as before.
- The bot is connected only after that lane's button is published, or by the script.
- Local runs use the stand-ins; no provider was called.
- INC-1796: the waiting list's cost grows with history (a volume bench before launch).
- INC-1797: a question or answer refused under fixable codes alone, and an answer hidden on a question that already holds the asker's strike, give their writer no appeal and are on no list.
- The held ad's change has no browser test of its own.
- INC-1798: a code's severity is read in the writer's home market by the ladder and in the message's market by the message's stop (ruling 2: every real severe code is severe for every market on both databases). Not built here.
- INC-1799: the migration guard's cost grows with every migration. This file now reads the tree once; one read shared by all the readers of `migration-reader.ts` is not built here.
- Run 1's failed cleanup left two scratch markets (QU, XC) of this task's own tests on ethio-staging, each with a code scoped to it alone. The harness's setup removes scratch markets older than three hours on a later run; the supervisor reads that they are gone.
- Scratch for the operator to remove: `/tmp/ethio-scratch/cursor-stage3-set1/`.

## 13. Findings

- A code's severity is read in two places by two markets. The ladder reads the writer's home market (`supabase/migrations/20261231153500_f983ace0-98f5-483b-8658-e2b7da4e2a0a.sql:120`); the message's stop reads the message's market (`20270101025500_1d016b80-4fb8-4862-a237-e6c3425af3ae.sql`, `message_frozen`). For a code that is severe in one market only, a writer homed elsewhere gets a strike that is not severe, while the stop still holds as long as the item is hidden by that hold. Not changed here; it wants a product decision. Filed by the supervisor as INC-1798 (ruling 2).
- `MGR-17` and its file grow with every migration (`scripts/conformance/migration-guards.test.ts:229`). Ruling 2 halves the file's reads of the tree; the growth stays. Filed by the supervisor as INC-1799.

## 14. Records

DEC — the Seen switch, the list and decision of what waits, the held ad's verdict and the admin's bot connection are built as cursor-stage3-set1's brief designs them (DEC-754 built).

INC — INC-1701: the database half is closed; the Lovable lane closes it whole.

INC — INC-1767: the server half is closed; the Lovable lane closes it whole.

INC — INC-1793 and INC-1794: the door half is closed; the Lovable lane closes them whole.

INC — INC-1795: closed.

INC — a code's severity is read in the writer's home market by the ladder and in the message's market by the message's stop (filed as INC-1798).

INC — the migration guard's test cost grows with every migration and crossed its time budget on a slow runner (filed as INC-1799; this task's file reads the tree once).

register row — Webhook registration | `src/server/telegram/webhook-register.ts` (`registerWebhook`); callers: the admin route and the operator's script | CF-TG-4 (`scripts/conformance/telegram.ts`)

register row — What waits for a person | `screening_waiting_item`, read by `admin_screening_exceptions('waiting')` and `admin_decide_waiting` | the file's proofs, SET1-7, SET1-8

changelog — Stage 3 set1: a person's Seen switch, staff list and decide the messages and questions that wait, a held ad leaves its hold only with a verdict, and staff connect the Telegram bot from the admin.

## WHAT THE OPERATOR SETS

1. Wait for the Lovable lane that draws the button, and Publish.
2. Open Admin, then Our channels.
3. Press "Connect the bot", once.
