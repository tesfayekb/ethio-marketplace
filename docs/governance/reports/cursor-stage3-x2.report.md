# Stage 3 x2: the staff desks and cases, the staff reading door, the desk assistant, shops with members, a market's features, the preferred contact — report

Base: de4b60884 (the brief's; the lane was cut from dev `a346ae6dc`, Departures) · Final commit: 98697ac3c · Brief: docs/governance/briefs/cursor-stage3-x2.md (sha256 fe544245b5014172ecda2ac6c195cea10df0df8824044d79a7cbe961030b02bf) · ruling 1 (sha256 6da08ad439f9cd009f670287a4b3e92f42d20e550877f656de398bc4c4cd419a) · ruling 2 (sha256 6a7cb42bb24f7997b9cb666e23bf9c3448f5cca04eddd2738e4ba31484370f15)

Review: READY · 0 BLOCKER · 1 MAJOR · 11 MINOR · on 98697ac · tree c0e22e641ae146c4b1255b2cd35f9f63f8ff066c

Review: NOT READY · 1 BLOCKER · 1 MAJOR · 11 MINOR · on 93ab1f3 · tree 1ae85273f9f0416560e6e167ec914c235c7e5a53

Review: READY · 0 BLOCKER · 1 MAJOR · 13 MINOR · on ef46e44 · tree 074999248d688c6ccfbaa9d93542d6eb0b8f37e6

Final code commit after rulings 3 and 4: `ef46e44a9`. CI for it: see "Ruling 4" at the end.

## 1. Done / not done, by part and step

| Step | State |
|---|---|
| STEP 0 the lane | done: `cursor/stage3-x2`, brief saved, roadmap line 3 |
| STEP 1 the census | done: `cursor-stage3-x2.stop-1.md` |
| STEP 2 the migrations | done: 12 files, and file 13 from ruling 1 |
| STEP 3 the migration stop | done: stop-1, stop-2 (`PHL-1`); the twelve applied to ethio-staging; file 13 applied by the operator (the preflight answers parity) |
| STEP 4 the types patch | done, with ruling 1's patch |
| STEP 5 the server, the tasks, the guards | done |
| STEP 6 contracts 14, 15, 17, 18, 19 | done; contract 16 left the task (ruling 1, point 8) |
| STEP 7 the browser tests | done: written, and the owed run passed by id (Tests) |
| STEP 8 the gate, the review, the report | done, but for the CI watch: no run starts while the branch conflicts with dev |

Not done: the two case mails are not sent, for want of words (MAJOR 1; LX2, ruling 2 point 3). No screen. No market's feature was switched and nothing was marked ready.

## 2. Files changed

`git diff --name-only a346ae6dc..98697ac3c`. The reports added or changed by this report's own commit are not in it. `de4b60884..a346ae6dc` holds other lanes' files (#252, #256) and is left out.

```
.github/workflows/ci-status-report.yml
.github/workflows/ci.yml
docs/features/ai-gateway.md
docs/features/conversations.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x2-ruling-1.md
docs/governance/briefs/cursor-stage3-x2-ruling-2.md
docs/governance/briefs/cursor-stage3-x2.md
docs/governance/reports/cursor-stage3-x2.report.md
docs/governance/reports/cursor-stage3-x2.stop-1.md
docs/governance/reports/cursor-stage3-x2.stop-2.md
docs/governance/reports/cursor-stage3-x2.stop-3.md
e2e/admin-attributes-editor.spec.ts
e2e/admin-categories-home.spec.ts
e2e/admin-monetisation.spec.ts
e2e/admin-services.spec.ts
e2e/admin-translations-console.spec.ts
e2e/global-setup.ts
e2e/helpers/deadline-fetch.ts
e2e/helpers/door-callers.ts
e2e/helpers/locations.ts
e2e/helpers/mail-sink.ts
e2e/helpers/market-features.ts
e2e/helpers/messages-scene.ts
e2e/helpers/notice-panel-paths.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/session.ts
e2e/helpers/shop-scene.ts
e2e/helpers/translations.ts
e2e/import-security.spec.ts
e2e/legal-accept.spec.ts
e2e/legal-admin.spec.ts
e2e/legal-history.spec.ts
e2e/messages-deny.spec.ts
e2e/messages-judge.spec.ts
e2e/messages-seller-tools.spec.ts
e2e/my-listings-levels.spec.ts
e2e/my-listings-promote.spec.ts
e2e/shell.spec.ts
e2e/shops-deny.spec.ts
e2e/shops.spec.ts
e2e/staff-inbox.spec.ts
e2e/staff-read-conversations.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/ci/check-lovable-guard-ran.ts
scripts/ci/check-red-law.test.ts
scripts/ci/check-red-law.ts
scripts/ci/docs-only.ts
scripts/ci/gh-read.test.ts
scripts/ci/gh-read.ts
scripts/ci/job-time.test.ts
scripts/ci/job-times.json
scripts/ci/job-times.ts
scripts/ci/lane-weights.json
scripts/ci/turn-checks-allowlist.txt
scripts/ci/turn-checks.test.ts
scripts/ci/turn-checks.ts
scripts/conformance/age-check.test.ts
scripts/conformance/ai-features-shipped-off.ts
scripts/conformance/ai-task-versions.txt
scripts/conformance/case-store.test.ts
scripts/conformance/door-permissions.ts
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/e2e-ai-keys.test.ts
scripts/conformance/e2e-deadline.test.ts
scripts/conformance/market-columns.txt
scripts/conformance/market-dials-allowlist.txt
scripts/conformance/market-dials.test.ts
scripts/conformance/market-dials.ts
scripts/conformance/market-features.test.ts
scripts/conformance/markets.ts
scripts/conformance/messages-callers-allowlist.txt
scripts/conformance/messages-codes-allowlist.txt
scripts/conformance/messages-doors.ts
scripts/conformance/messages-ladder.ts
scripts/conformance/messages-store.test.ts
scripts/conformance/messages-store.ts
scripts/conformance/planted-functions.ts
scripts/conformance/provider-errors-allowlist.txt
scripts/conformance/public-id-doors.test.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/shop-rights.test.ts
scripts/conformance/sitemap-cache-allowlist.txt
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/check-doors.test.ts
scripts/doors/door-types.ts
scripts/doors/judge.ts
scripts/doors/manifest.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.ts
scripts/doors/permission-register.txt
scripts/e2e-failure-report.ts
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/feed-bench-market.ts
scripts/feed-bench.test.ts
scripts/notices/audit-actions.txt
scripts/notices/events.txt
scripts/public-surface-allowlist.txt
scripts/route-budgets.mjs
src/features/ad-page/contact-channels.test.tsx
src/features/admin-ai/ai-service.ts
src/features/admin-ai/ai-spend-days.test.tsx
src/features/messages/safety-refusals.ts
src/features/notices/notice-words.census.test.ts
src/features/notices/notice-words.test.ts
src/features/notices/notice-words.ts
src/features/notices/staff-notice-list-states.test.tsx
src/features/permissions/door-permissions.generated.ts
src/features/permissions/permission-help.test.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-admin.ts
src/i18n/locales/en-member.ts
src/integrations/supabase/types.ts
src/lib/dials.ts
src/lib/door-codes.generated.ts
src/lib/notice-events.ts
src/lib/reader-failure.ts
src/lib/schemas/contact.ts
src/routeTree.gen.ts
src/routes/api/public/contact.confirm.ts
src/routes/api/public/contact.test.ts
src/routes/api/public/contact.ts
src/routes/sitemap.test.ts
src/routes/sitemap[.]xml.ts
src/server/age/age-run.test.ts
src/server/age/age-run.ts
src/server/age/age-tasks.ts
src/server/age/age-words.test.ts
src/server/age/age-words.ts
src/server/ai/gateway.test.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/desk/assistant.test.ts
src/server/desk/assistant.ts
src/server/desk/case-mail.test.ts
src/server/desk/case-mail.ts
src/server/desk/desk-tasks.ts
src/server/jobs/case-minute.test.ts
src/server/jobs/case-minute.ts
src/server/jobs/message-minute.ts
src/server/jobs/screening-run.test.ts
src/server/mail/case-reply.ts
src/server/mail/render.ts
src/server/messages/contact-hold.test.ts
src/server/messages/contact-hold.ts
supabase/migrations/20261223230000_5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01.sql
supabase/migrations/20261223230100_8e41b7d2-60c9-4f1e-a3d5-7c92e0b4f602.sql
supabase/migrations/20261223230200_c27a95e8-1f43-4b06-9d7e-3a8b5c61d903.sql
supabase/migrations/20261223230300_3b9e60d4-72f5-4a18-8c0b-5de1f7a42604.sql
supabase/migrations/20261223230400_e6047fb1-95ac-4d32-b7e8-0c4d2a81f705.sql
supabase/migrations/20261223230500_9a2c5f37-08d1-4be6-a94f-6b73e0d5c806.sql
supabase/migrations/20261223230600_7d41c0b6-2e85-4f39-8a17-c5b90e3f6d07.sql
supabase/migrations/20261223230700_1fb8a3e7-90d4-4c62-b5e1-84a7d20c9e08.sql
supabase/migrations/20261223230800_4e8d12fa-6b07-4c95-9ad3-20f7b5c81e09.sql
supabase/migrations/20261223230900_b8c36d05-41fe-4a7b-8e92-d06a3f9c7110.sql
supabase/migrations/20261223231000_2fd7a841-c95b-4036-b1ea-7e48c0d63511.sql
supabase/migrations/20261223231100_e5190b7c-3da8-4f16-9c40-b1d27f86ea12.sql
supabase/migrations/20261223231200_6a0c94f2-5d17-4b83-9e2a-c83f51d7b213.sql
```

New files (`git diff --diff-filter=A --name-only a346ae6dc..98697ac3c`, each tracked: `git ls-files` answers every one):

```
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x2-ruling-1.md
docs/governance/briefs/cursor-stage3-x2-ruling-2.md
docs/governance/briefs/cursor-stage3-x2.md
docs/governance/reports/cursor-stage3-x2.report.md
docs/governance/reports/cursor-stage3-x2.stop-1.md
docs/governance/reports/cursor-stage3-x2.stop-2.md
docs/governance/reports/cursor-stage3-x2.stop-3.md
e2e/helpers/deadline-fetch.ts
e2e/helpers/market-features.ts
e2e/helpers/shop-scene.ts
e2e/shops-deny.spec.ts
e2e/shops.spec.ts
e2e/staff-inbox.spec.ts
e2e/staff-read-conversations.spec.ts
scripts/ci/gh-read.test.ts
scripts/ci/gh-read.ts
scripts/ci/job-time.test.ts
scripts/ci/job-times.json
scripts/ci/job-times.ts
scripts/conformance/age-check.test.ts
scripts/conformance/case-store.test.ts
scripts/conformance/e2e-deadline.test.ts
scripts/conformance/market-dials-allowlist.txt
scripts/conformance/market-dials.test.ts
scripts/conformance/market-dials.ts
scripts/conformance/market-features.test.ts
scripts/conformance/planted-functions.ts
scripts/conformance/public-id-doors.test.ts
scripts/conformance/shop-rights.test.ts
src/lib/schemas/contact.ts
src/routes/api/public/contact.confirm.ts
src/routes/api/public/contact.test.ts
src/routes/api/public/contact.ts
src/server/age/age-run.test.ts
src/server/age/age-run.ts
src/server/age/age-tasks.ts
src/server/age/age-words.test.ts
src/server/age/age-words.ts
src/server/desk/assistant.test.ts
src/server/desk/assistant.ts
src/server/desk/case-mail.test.ts
src/server/desk/case-mail.ts
src/server/desk/desk-tasks.ts
src/server/jobs/case-minute.test.ts
src/server/jobs/case-minute.ts
src/server/mail/case-reply.ts
supabase/migrations/20261223230000_5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01.sql
supabase/migrations/20261223230100_8e41b7d2-60c9-4f1e-a3d5-7c92e0b4f602.sql
supabase/migrations/20261223230200_c27a95e8-1f43-4b06-9d7e-3a8b5c61d903.sql
supabase/migrations/20261223230300_3b9e60d4-72f5-4a18-8c0b-5de1f7a42604.sql
supabase/migrations/20261223230400_e6047fb1-95ac-4d32-b7e8-0c4d2a81f705.sql
supabase/migrations/20261223230500_9a2c5f37-08d1-4be6-a94f-6b73e0d5c806.sql
supabase/migrations/20261223230600_7d41c0b6-2e85-4f39-8a17-c5b90e3f6d07.sql
supabase/migrations/20261223230700_1fb8a3e7-90d4-4c62-b5e1-84a7d20c9e08.sql
supabase/migrations/20261223230800_4e8d12fa-6b07-4c95-9ad3-20f7b5c81e09.sql
supabase/migrations/20261223230900_b8c36d05-41fe-4a7b-8e92-d06a3f9c7110.sql
supabase/migrations/20261223231000_2fd7a841-c95b-4036-b1ea-7e48c0d63511.sql
supabase/migrations/20261223231100_e5190b7c-3da8-4f16-9c40-b1d27f86ea12.sql
supabase/migrations/20261223231200_6a0c94f2-5d17-4b83-9e2a-c83f51d7b213.sql
```

## 3. Behaviour contract — before → after

Screens: none added or changed. Sentences a shipped screen shows change in three places (ruling 1's patch): an appeal's notice by what was appealed, the two report refusals' own words, the two new AI features' names.

| Surface | At the base | Now |
|---|---|---|
| `listing_messaging` | visitor `{open}`; signed in `{open, own, conversation}` | each also `away_until` and `closed` (`null`, or `blocked` for an ad there that takes no message) |
| the send route and `message_gate` | no shop, pause or closed track | also `shopClosed` (a closed or suspended shop), `blocked` (the other person paused), `frozen` (messaging closed for good), `messagingClosed` read from the market's feature |
| conversation doors and `my_conversations`, `my_unseen` | the buyer and the seller | the seller's side is whoever `acts_for` answers: the seller, or a shop's members with `messages` |
| `reveal_listing_contact`, `admin_reveal_listing_contact` | channels | the preferred one first, named in `preferred` |
| `public_listing` | the ad | also `preferred` and `messaging` |
| `contact_pref` in `edit_my_listing` and the other writers | no `preferred` | takes `preferred`; a channel not shown is refused `preferredNotShown` |
| `listing_question_ask`, `listing_questions` | the ad's uuid | the ad's public id |
| `standing_state` | a Posting strike names the public id | the ad's internal id; also the `minor` pause |
| `message_store`, kind `auto` | moved the speaker's seen and archive marks | moves neither |
| `promote_options`, `set_listing_level`, `set_listing_reach`, `admin_save_market_settings`, `admin_list_monetisation` | the two old columns | the market's feature rows; the same answer keys |
| `admin_markets`; `admin_set_market` | no features; status only | answers `features`; opening a market turns on each `off` feature that charges nobody |
| `conversation_report` | any reason | also `reasonUnavailable`, `reportingPaused` |
| `screening_ask_check`, `appeal_to_person`'s callers, `admin_decide_appeal` | an ad's appeal | an ad's, a message's and a question's; a kept appeal of a live limit reaches a person by itself |
| `POST /api/public/contact` | none | 200 `{ok:true}` signed in; 200 `{ok:true, confirmation:"sent"\|"notSent"}` signed out; 400 `badShape`; 429 `rateLimited` |
| `GET`, `POST /api/public/contact/confirm` | none | 200 `{ok:true}` for a good, used, ended or unknown token alike |
| `/sitemap.xml` | counted the ads at each request | holds the count for five minutes |
| first messages with contact details | hidden when the seller is struck | also when any current member of the seller's shop with `messages` is struck; a former member is not counted |
| the message minute job | messages | then the under-18 rule, the desk assistant and the staff replies (`case-minute.ts`), under the same lease |
| CI | — | the Component tests job reads dev's job times (`CF-JOBTIME-1`); the status reporter publishes them on a green dev run |

The new member, shop and staff doors are the lines of `scripts/doors/manifest.txt` (308 → 357), each with its class, permission, dial and country cell; their refusals are the contracts'. Which file declares each function, with its md5, is the table of stop-1; file 13 redeclares `case_due`, `case_reply`, `cases_prune`, `join_code_make`, `shop_member_add` and `case_contact_open` (ruling 1, point 4).

## 4. Censuses

- STEP 1's census, every item, with its commands: `cursor-stage3-x2.stop-1.md` §STEP 1.
- Ruling 2, point 2, `rg -n "listing_messaging" e2e src scripts`. Readers of the answer's exact shape: `e2e/messages-deny.spec.ts` (`MRD-2`, updated), `src/features/ad-page/contact-channels.test.tsx` (`CCH-3`'s mocked answers, updated). Not exact-shape readers, unchanged: `src/features/ad-page/listing-messaging.ts` (takes `open`, `own`, `conversation`), `ad-page-contact.test.tsx` (mocks the reader, not the door), `e2e/messages-seller-tools.spec.ts` (`AWN-1` reads `away_until`), `src/routes/l.$slug.tsx`; the other hits are lists and a generated file.
- Contract 17, `git grep -nP "(^|[^.\w])fetch\("` over `e2e/`: 19 lines in 14 files at `a346ae6dc`; 4 now: the helper `e2e/helpers/deadline-fetch.ts:20`, and three fetches inside the page (`admin-translations-console.spec.ts:969`, `helpers/translations.ts:294`, `shell.spec.ts:3350`), each with `AbortSignal.timeout(20_000)`.
- Contract 15, spawns of `gh` in TypeScript under `scripts/`: `scripts/ci/gh-read.ts:24` alone; the other hits are tests' planted text and fake binaries.

## 5. Tests

Ids new in this task: `AUM-1`, `AUM-2`, `AWN-1`, `CF-AGE-1`, `CF-CASE-1`, `CF-CASE-2`, `CF-E2E-DEADLINE-1`, `CF-GHAPI-1`, `CF-JOBTIME-1`, `CF-JOBTIME-2`, `CF-MKD-1`, `CF-MKF-1`, `CF-MKF-2`, `CF-MSG-14` to `CF-MSG-16`, `CF-PUBID-1`, `CF-SHOP-1`, `CF-SHOP-2`, `CMW-1`, `CMW-2`, `CTI-1` to `CTI-8`, `CTI-9a`, `CTI-9b`, `DOORS-28`, `DSA-1` to `DSA-6`, `E2D-1`, `GHR-1`, `MKF-1`, `MMW-4`, `MPA-1` to `MPA-18`, `MPA-20`, `NW-12`, `NW-13`, `PCT-1`, `SHN-1` to `SHN-4`, `SHP-1` to `SHP-3`, `SIB-1` to `SIB-5`, `SMP-13`, `SRC-1` to `SRC-4`, `STA-10` to `STA-12`.

Changed tests that stood at the base, each for a list, a count, a setup or an answer this task changes: the list in stop-1; point 10's six files; `AIRS-1`, `AIV-8`, `AIG-14`, `AIM-4`, `SEL-9`, `FB-12`, `MON-13`; `PHL-1` (ruling 1's edit); `MRD-2` and `CCH-3` (ruling 2; `CCH-3`'s title names what a visitor's answer lacks). No assertion was loosened, no wait or retry added, no timeout raised.

Red first: `STA-11` and `STA-12` were red on the old `contact-hold.ts` and are green.

Browser, by id, `bun run e2e:local`, `mobile-360` and `desktop-1280`, `--retries=0`:

1. `SIB-1`–`SIB-5`, `SRC-1`–`SRC-4`, `SHP-1`–`SHP-3`, `SHN-1`–`SHN-4`, `AUM-1`, `AUM-2`, `AWN-1`, `MKF-1`, `PCT-1`, `MRD-2`, `SLT-1`, `STL-4`, `MSJ-1`, `CO-4`, `MON-16`, `LDR-3`, `LVP-1`: `Running 58 tests using 2 workers`; `54 passed (9.9m)`, `2 failed`, `2 skipped`. The two failures were `PCT-1` in both projects, `unknownPlace` on `coverage`: the test edited an ad of a scratch market it had not opened. The skips are `MSJ-1`, which needs CI's lane seed.
2. After `PCT-1` opens its market's places (`98697ac3c`), `PCT-1` and `MSJ-2`: `4 passed (51.1s)`.

`[ssr-error]` lines in the two run logs: 0. No spec file ran whole locally. J-audit (`e2e/**` changed): J1 scratch rows by the shared seeders; J3 the new specs remove theirs in `afterEach`; J5 no `.first()`; no `waitForTimeout`, no `test.only`; J8 no `@global-state` test added.

The gate, on the tree of the Review line: `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1068s`. Component tests in it: `Test Files 1068 passed (1068)`, `Tests 7892 passed | 1 skipped (7893)`. `bun run typecheck` and `bun run lint`: clean.

NOT RUN: scope › Decide whether the lanes run; scope › Index the code tree the lanes prove; lovable-guard-ran › Judge the guard's run (INC-1460); red-law › The judge's own code, from the base (INC-1697); red-law › Count the red pushes (INC-1681); build-and-check › Workflow lint (actionlint, pinned); build-and-check › Install dependencies; component-tests › Install dependencies; changed-tests › Install dependencies; secrets-scan › Secrets scan (gitleaks, pinned); i18n-usage-map › Install dependencies; dependency-audit › Install dependencies; e2e-preflight › Cache bun install; e2e-preflight › Bun cache hit?; e2e-preflight › Install dependencies; e2e-preflight › Migration parity preflight (staging); e2e › Download shard results; e2e › Download job log tails; e2e › Download error contexts; e2e › Verify the downloaded artifacts belong to this attempt; e2e › Publish merged E2E report; e2e › Verdict; promote › Promote token present (DEC-210); promote › Configure the actions bot; promote › Fast-forward guard (ff-only law — never merge/rebase here); promote › Promote dev to main; bundle-budget › Install dependencies; semgrep › Upload SARIF; semgrep › Warn: the SARIF upload failed. The reasons the gate prints: the install steps (dependencies are installed); actionlint and gitleaks (pinned linux/x64 binaries, this machine darwin/arm64); the migration preflight (the script holds no staging credentials; run by hand, parity OK); the scope, lovable-guard and red-law judges, the artifact steps and the SARIF upload (GitHub only); the promote steps (CI only).

`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-x2.md --at de4b60884`:

```
[check-go] at de4b608840aa1e5b8701de083f15986b9668e90a (--at de4b60884): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-WhUmDC; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

## 6. K2 — siblings that bypass the mechanism

- Limits read from the site's row alone, held by `CF-MKD-1`'s allowlist (INC-1728, DEC-727): `standing_apply`, `standing_state`, `notice_outbox_pace`, `saved_reply_set`, `seller_away_set`, `seller_reply_speed`, `message_remind_core`, `reply_speed_core`, `reply_speed_due`, `case_contact_open`.
- Opening a scratch market's places is written three times: `e2e/helpers/locations.ts` (inside a seeder), `e2e/messages-deny.spec.ts` `MRD-3` (a test of the base, not edited) and `PCT-1`.
- `refused()` is written in two of the new specs.
- `gh` outside TypeScript: `scripts/ci/lane-weights-read.sh`, the Lovable branch guard and the workflows' own steps (contract 15 leaves them).
- Looked for and held by a guard in the gate: a seller compared without the party function (`CF-MSG-15`), a switch read around the feature reader (`CF-MKF-1`), a second writer of letters (`CF-CASE-1`) or of a pause (`CF-AGE-1`).

## 7. Allowlists and guards

| list (lines, comments aside) | at `a346ae6dc` → now |
|---|---|
| `scripts/acceptance-doors-allowlist.txt` | 159 → 186 |
| `scripts/ci/turn-checks-allowlist.txt` | 14 → 14 |
| `scripts/conformance/ai-task-versions.txt` | 19 → 23 |
| `scripts/conformance/door-rows-allowlist.txt` | 12 → 23 |
| `scripts/conformance/market-columns.txt` | 45 → 58 |
| `scripts/conformance/market-dials-allowlist.txt` | 0 → 10 |
| `scripts/conformance/messages-callers-allowlist.txt` | 1 → 0 |
| `scripts/conformance/messages-codes-allowlist.txt` | 0 → 4 |
| `scripts/conformance/provider-errors-allowlist.txt` | 52 → 51 |
| `scripts/conformance/refusal-classes.txt` | 179 → 187 |
| `scripts/conformance/screening-hooks.txt` | 70 → 85 |
| `scripts/conformance/sitemap-cache-allowlist.txt` | 1 → 0 |
| `scripts/doors/check-doors-allowlist.txt` | 155 → 228 |
| `scripts/doors/manifest.txt` | 308 → 357 |
| `scripts/doors/permission-register.txt` | 278 → 359 |
| `scripts/notices/audit-actions.txt` | 13 → 14 |
| `scripts/notices/events.txt` | 16 → 25 |
| `scripts/public-surface-allowlist.txt` | 330 → 379 |

The new lines of the files that carry a reason:

`scripts/acceptance-doors-allowlist.txt` (27):

```
admin_age_phrase_set(uuid,text,text,text,text,boolean) | staff | one phrase of the word check, added or changed, on or off, for every market or one; rejects callers lacking standing:decide before its mutations
admin_ai_decision_review(text,uuid,boolean,text) | staff | a person's review of a decision the AI made alone: agreed, it changes nothing but the mark; disagreed, it is undone in the same call and its person is told; rejects callers lacking screening / standing:decide before its mutations
admin_case_assign(uuid,uuid) | staff | the case is handed to a person who may work its desk; rejects callers lacking legal_requests / privacy_requests / support:work before its mutations
admin_case_confirm_address(uuid,text) | staff | a staff member vouches for a typed address, with a note; rejects callers lacking legal_requests / privacy_requests / support:work before its mutations
admin_case_note(uuid,text,uuid) | staff | a note among staff: it tells nobody and moves nothing; rejects callers lacking legal_requests / privacy_requests / support:work before its mutations
admin_case_reply(uuid,text,uuid) | staff | a staff reply: the person is told by a notice, or a signed-out person's confirmed address is mailed by the minute job; rejects callers lacking legal_requests / privacy_requests / support:work before its mutations
admin_case_state(uuid,text,text) | staff | the case waits on its person, or closes with a note; rejects callers lacking legal_requests / privacy_requests / support:work before its mutations
admin_case_take(uuid) | staff | the caller becomes the case's owner; rejects callers lacking legal_requests / privacy_requests / support:work before its mutations
admin_conversation_end(uuid,text) | staff | a staff member ends a conversation, with a reason; rejects callers lacking conversations:act before its mutations
admin_conversation_open(uuid,text,uuid,bigint,integer) | staff | the one door through which a staff member reads a conversation's words, hidden ones marked: a reason first, its log row and audit row before the text, and nothing marked seen; rejects callers lacking conversations:read before its mutations
admin_conversation_unblock(uuid,text) | staff | a staff member lifts a block between two people, with a reason; rejects callers lacking conversations:act before its mutations
admin_desk_answer_delete(text) | staff | an approved answer goes, in every language; rejects callers lacking support:answers before its mutations
admin_desk_answer_set(text,text,text,text,boolean) | staff | an approved answer in one language, on or off; the caller is who approved it; rejects callers lacking support:answers before its mutations
admin_market_feature_ready(text,text,text) | staff | Marks a market's feature ready to be switched on, with a note; a feature already ready is refused; rejects callers lacking markets:update before its mutations
admin_market_feature_set(text,text,boolean,text) | staff | Switches a ready feature of a market on or off, with a note where one is asked; a feature that is not ready is refused; rejects callers lacking markets:update before its mutations
admin_message_decision_reverse(uuid,text) | staff | delivers a message the AI wrongly hid, ends its strike and that strike's limit, and tells its sender; a severe hold and a person's own decision stay; rejects callers lacking screening:decide before its mutations
admin_standing_decide(uuid,text,text,text) | staff | a person's decision on a case about a person: ban, suspend or clear; confirm or clear; pause, release or clear. A reason always, and for a pause the person's own words; rejects callers lacking standing:decide before its mutations
case_open(text,text,text,uuid,jsonb) | account | a signed-in person's case with a desk: help, privacy or a place request; it publishes nothing
case_reply(uuid,text,uuid) | account | the person writes again on their own case; a closed one reopens within case_reopen_days, else the letter opens a new case; it publishes nothing
case_seen(uuid,bigint) | account | the person has read their case up to this letter, in the form of conversation_seen: a reader moves no mark; it publishes nothing
conversation_assign(uuid,uuid) | account | hands a shop's conversation to a member who answers for it, or with none puts it back to nobody; it publishes nothing
minor_appeal_open(text) | account | the caller's own typed appeal of their own live pause; no document, photo or date of birth is asked for or kept; it publishes nothing
shop_leave(uuid) | account | a member leaves a shop; its owner cannot; it publishes nothing
shop_member_preview(uuid,text) | account | the public name behind a join code, to one who may add members; an unknown, an ended and a used code answer alike; it publishes nothing
shop_member_remove(uuid,uuid) | account | removes a member; the conversations they had go back to nobody in the same transaction. The owner stays; it publishes nothing
shop_member_role_set(uuid,uuid,text) | account | changes a member's role between manager and agent; a manager has two-step sign-in, and the owner stays the owner; it publishes nothing
shop_state_set(uuid,boolean) | account | the owner closes the shop or opens it again; one a person of the staff suspended stays so; it publishes nothing
```

`scripts/ci/turn-checks-allowlist.txt` (1):

```
dependency-audit › Install dependencies | the sandbox's dependencies are already installed; a package change is its own turn | 2027-04-30
```

`scripts/conformance/door-rows-allowlist.txt` (11):

```
case_open | delegates: case_start writes the case with the person the door gives it (auth.uid() of the gate's v_ctx.uid); it reads no other person's row (cursor-stage3-x2) | DEC-471
conversation_assign | delegates: shop_right compares the shop's owner and its members with the person the door gives it (v_ctx.uid) (cursor-stage3-x2) | DEC-471
listing_question_ask | delegates: message_gate compares the ad's seller with the person the door gives it (v_ctx.uid), and the question is written as theirs (cursor-stage3-x2) | DEC-471
my_listing_questions | delegates: acts_for answers the sellers the person the door gives it (v_ctx.uid) may answer for, and the questions are theirs (cursor-stage3-x2) | DEC-471
shop_activity | delegates: shop_gate compares the shop's owner and its members with the person the door gives it (v_ctx.uid) (cursor-stage3-x2) | DEC-471
shop_leave | delegates: shop_gate compares the shop's owner and its members with the person the door gives it (v_ctx.uid) (cursor-stage3-x2) | DEC-471
shop_member_add | delegates: shop_gate compares the shop's owner and its members with the person the door gives it (v_ctx.uid) (cursor-stage3-x2) | DEC-471
shop_member_preview | delegates: shop_gate compares the shop's owner and its members with the person the door gives it (v_ctx.uid) (cursor-stage3-x2) | DEC-471
shop_member_remove | delegates: shop_gate compares the shop's owner and its members with the person the door gives it (v_ctx.uid) (cursor-stage3-x2) | DEC-471
shop_member_role_set | delegates: shop_gate compares the shop's owner and its members with the person the door gives it (v_ctx.uid) (cursor-stage3-x2) | DEC-471
shop_state_set | delegates: shop_gate compares the shop's owner and its members with the person the door gives it (v_ctx.uid) (cursor-stage3-x2) | DEC-471
```

`scripts/conformance/market-dials-allowlist.txt` (10):

```
standing_apply | reads the site's standing days; the market's row follows | INC-1728
standing_state | reads the site's clean days behind a door | INC-1728
notice_outbox_pace | reads the site's mail pace in the notices' trigger | INC-1728
saved_reply_set | reads a limit with no country | INC-1728
seller_away_set | reads the away days with no country | INC-1728
seller_reply_speed | reads the reply-speed window with no country | INC-1728
message_remind_core | one reminder window for the whole site | DEC-727
reply_speed_core | one reply-speed window for the whole site | DEC-727
reply_speed_due | one reply-speed window for the whole site | DEC-727
case_contact_open | a signed-out person has no market | DEC-727
```

`scripts/conformance/messages-codes-allowlist.txt` (4):

```
memberNotFound | its words come with the shop's and the report's screens; until then the reader says the general sentence (cursor-stage3-x2) | 2027-02-28
shopClosed | its words come with the shop's and the report's screens; until then the reader says the general sentence (cursor-stage3-x2) | 2027-02-28
shopNotFound | its words come with the shop's and the report's screens; until then the reader says the general sentence (cursor-stage3-x2) | 2027-02-28
twoStepRequired | its words come with the shop's and the report's screens; until then the reader says the general sentence (cursor-stage3-x2) | 2027-02-28
```

`scripts/doors/check-doors-allowlist.txt` (73):

```
callee-code-missing admin_commit_attribute_import(jsonb,jsonb,text,text) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_commit_category_import(jsonb,text,text) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_decide_appeal(uuid,text,text) staleJob | screening_apply refuses staleJob to a job's claim that another run took; the door makes no job's claim, so it cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_delete_attribute(uuid,text) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_edit_listing(uuid,jsonb,text,text) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_merge_attributes(uuid,uuid[]) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_retire_category(uuid,uuid) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_set_account_status(uuid,text,text) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_set_listing_tier(uuid,text,text,text,integer) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_undo_attribute_import(uuid) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_undo_category_import(uuid) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_undo_listing_edit(uuid,timestamp with time zone,text) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing conversation_archive(uuid,boolean) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing conversation_block(uuid) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing conversation_end(uuid) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing conversation_report(uuid,bigint,text,text) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing conversation_seen(uuid,bigint) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing listing_messaging(text) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing listing_question_answer(uuid,text,boolean) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing my_listing_questions(timestamp with time zone,uuid,integer) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing my_unseen() unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing mark_sold(uuid) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing move_listing_photo(uuid,uuid,integer) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing remove_listing_photo(uuid,uuid) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing set_cover_photo(uuid,uuid) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing set_listing_photos_soon(uuid,boolean) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing set_listing_reach(uuid,text) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
callee-code-missing set_listing_reserved(uuid,boolean) unknownDial | screening_dial refuses a dial no row holds; every dial the chain reads is a row set by migration, so this door cannot raise it (cursor-stage3-x2) | 2027-05-31
chain-asks-further admin_ai_decision_review listings:enforce gate | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_ai_decision_review listings:enforce step | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_ai_decision_review listings:review gate | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_ai_decision_review listings:review step | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_message_decision_reverse listings:enforce gate | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_message_decision_reverse listings:enforce step | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_message_decision_reverse listings:review gate | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_message_decision_reverse listings:review step | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_standing_decide listings:enforce gate | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_standing_decide listings:enforce step | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_standing_decide listings:review gate | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_standing_decide listings:review step | the state law names two persons, a reviewer and a decider, for an ad; the one screening_apply holds it for messages too: the door asks its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_standing_decide screening:decide gate | the state law's second person, which the one screening_apply shares with ads: the door decides about a person with its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
chain-asks-further admin_standing_decide screening:decide step | the state law's second person, which the one screening_apply shares with ads: the door decides about a person with its own one permission, and this read is no second ask (DEC-563) | 2027-05-31
filter-off-helper admin_age_phrase_set(uuid,text,text,text,text,boolean) | the one subject the door acts on or reads for (a value it writes or names), never a list filter | 2027-05-31
filter-off-helper admin_market_feature_ready(text,text,text) | the one subject the door acts on or reads for (a value it writes or names), never a list filter | 2027-05-31
filter-off-helper admin_market_feature_set(text,text,boolean,text) | the one subject the door acts on or reads for (a value it writes or names), never a list filter | 2027-05-31
grant-without-caller admin_account_decisions(boolean,boolean,timestamp with time zone,uuid,integer) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_age_phrase_set(uuid,text,text,text,text,boolean) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_age_phrases() | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_ai_decision_review(text,uuid,boolean,text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_case_assign(uuid,uuid) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_case_confirm_address(uuid,text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_case_counts() | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_case(uuid) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_conversation_end(uuid,text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_conversation_openings(uuid,uuid,timestamp with time zone,integer) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_conversation_unblock(uuid,text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_desk_answer_delete(text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_desk_answer_set(text,text,text,text,boolean) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_desk_answers() | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_desk_staff(text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_market_feature_ready(text,text,text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_market_feature_set(text,text,boolean,text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_message_decision_reverse(uuid,text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_message_decisions(text,boolean,boolean,timestamp with time zone,uuid,integer) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller admin_standing_case(uuid) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller case_reply(uuid,text,uuid) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller case_seen(uuid,bigint) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller help_answers(text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller my_cases(timestamp with time zone,uuid,integer) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller shop_activity(uuid,timestamp with time zone,uuid,integer) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller shop_leave(uuid) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
grant-without-caller shop_member_preview(uuid,text) | its first caller lands after the migration stop, in this task's second half or the screens' lane | 2027-03-31
```

`scripts/public-surface-allowlist.txt` (51):

```
listing_question_ask | authenticated | cursor-stage3-x1 (DEC-672): owner door on auth.uid() behind door_context(owner, message_send) and message_gate; a question under a live ad not the caller's, pending until the judge passes it; since cursor-stage3-x2 the ad is named by its public id
listing_questions | anon,authenticated | class: bounded 50; cursor-stage3-x1 (DEC-672, DEC-690): public read of a live ad's published questions and answers (both passed, answered publicly), keyset paged; names no asker; reads only; since cursor-stage3-x2 the ad is named by its public id
admin_account_decisions | authenticated | cursor-stage3-x2: door_context(staff-reader, standing:view); every limit, freeze, under-18 pause or clear, and appeal outcome made with no person, in the caller's countries, newest first, with whether a person has reviewed it.
admin_age_phrase_set | authenticated | cursor-stage3-x2: door_context(staff, standing:decide); one phrase of the word check, added or changed, on or off, for every market or one.
admin_age_phrases | authenticated | cursor-stage3-x2: door_context(staff-reader, standing:decide); every phrase of the word check, on or off.
admin_ai_decision_review | authenticated | cursor-stage3-x2: door_context(staff, screening/standing:decide); a person's review of a decision the AI made alone: agreed, it changes nothing but the mark; disagreed, it is undone in the same call and its person is told.
admin_case | authenticated | cursor-stage3-x2: door_context(staff-reader, legal_requests/privacy_requests/support:view); one case of a desk with its person's public name and its letters, notes included.
admin_case_assign | authenticated | cursor-stage3-x2: door_context(staff, legal_requests/privacy_requests/support:work); the case is handed to a person who may work its desk.
admin_case_confirm_address | authenticated | cursor-stage3-x2: door_context(staff, legal_requests/privacy_requests/support:work); a staff member vouches for a typed address, with a note.
admin_case_counts | authenticated | cursor-stage3-x2: door_context(staff-reader, admin_panel:access); for each desk the caller may see: how many cases wait for its staff, how many are due within a day and how many are overdue.
admin_case_note | authenticated | cursor-stage3-x2: door_context(staff, legal_requests/privacy_requests/support:work); a note among staff: it tells nobody and moves nothing.
admin_case_reply | authenticated | cursor-stage3-x2: door_context(staff, legal_requests/privacy_requests/support:work); a staff reply: the person is told by a notice, or a signed-out person's confirmed address is mailed by the minute job.
admin_case_state | authenticated | cursor-stage3-x2: door_context(staff, legal_requests/privacy_requests/support:work); the case waits on its person, or closes with a note.
admin_case_take | authenticated | cursor-stage3-x2: door_context(staff, legal_requests/privacy_requests/support:work); the caller becomes the case's owner.
admin_cases | authenticated | cursor-stage3-x2: door_context(staff-reader, legal_requests/privacy_requests/support:view); a desk's cases in the caller's countries, newest letter first.
admin_conversation_end | authenticated | cursor-stage3-x2: door_context(staff, conversations:act); a staff member ends a conversation, with a reason.
admin_conversation_open | authenticated | cursor-stage3-x2: door_context(staff, conversations:read); the one door through which a staff member reads a conversation's words, hidden ones marked: a reason first, its log row and audit row before the text, and nothing marked seen.
admin_conversation_openings | authenticated | cursor-stage3-x2: door_context(staff-reader, audit_logs:view); the openings of conversations, newest first, by conversation or by staff member.
admin_conversation_unblock | authenticated | cursor-stage3-x2: door_context(staff, conversations:act); a staff member lifts a block between two people, with a reason.
admin_conversations | authenticated | cursor-stage3-x2: door_context(staff-reader, conversations:view); conversations in the caller's countries, by person or ad, newest first: who, which ad, counts, times, ended, blocked. Never a word of one.
admin_desk_answer_delete | authenticated | cursor-stage3-x2: door_context(staff, support:answers); an approved answer goes, in every language.
admin_desk_answer_set | authenticated | cursor-stage3-x2: door_context(staff, support:answers); an approved answer in one language, on or off; the caller is who approved it.
admin_desk_answers | authenticated | cursor-stage3-x2: door_context(staff-reader, support:answers); every approved answer, on or off, for its console.
admin_desk_staff | authenticated | cursor-stage3-x2: door_context(staff-reader, legal_requests/privacy_requests/support:view); the id and name of each person who may work a desk, for the assign control.
admin_market_feature_ready | authenticated | cursor-stage3-x2: door_context(staff, markets:update); marks a market's feature ready to be switched on, with a note; a feature already ready is refused.
admin_market_feature_set | authenticated | cursor-stage3-x2: door_context(staff, markets:update); switches a ready feature of a market on or off, with a note where one is asked; a feature that is not ready is refused.
admin_message_decision_reverse | authenticated | cursor-stage3-x2: door_context(staff, screening:decide); delivers a message the AI wrongly hid, ends its strike and that strike's limit, and tells its sender; a severe hold and a person's own decision stay.
admin_message_decisions | authenticated | cursor-stage3-x2: door_context(staff-reader, screening:view); the decisions on messages in the caller's countries, newest first: state, code, which reading decided, its version and model, whether a person reviewed it. Never a word of the message.
admin_standing_case | authenticated | cursor-stage3-x2: door_context(staff-reader, standing:view); one case about a person: their standing, the strike or the reported message's place, the reporter's reason and note, and, for the under-18 rule, the quote, the statement and both AI answers.
admin_standing_cases | authenticated | cursor-stage3-x2: door_context(staff-reader, standing:view); the cases about people in the caller's countries, newest first, by state and by what they are about.
admin_standing_decide | authenticated | cursor-stage3-x2: door_context(staff, standing:decide); a person's decision on a case about a person: ban, suspend or clear; confirm or clear; pause, release or clear. A reason always, and for a pause the person's own words.
case_open | authenticated | cursor-stage3-x2: door_context(owner, case_open) on auth.uid(); a signed-in person's case with a desk: help, privacy or a place request.
case_reply | authenticated | cursor-stage3-x2: door_context(owner, case_reply) on auth.uid(); the person writes again on their own case; a closed one reopens within case_reopen_days, else the letter opens a new case.
case_seen | authenticated | cursor-stage3-x2: door_context(owner, conversation_mark) on auth.uid(); the person has read their case up to this letter, in the form of conversation_seen: a reader moves no mark.
conversation_assign | authenticated | cursor-stage3-x2: door_context(owner, conversation_mark) on auth.uid(); hands a shop's conversation to a member who answers for it, or with none puts it back to nobody.
help_answers | anon,authenticated | class: bounded 100; cursor-stage3-x2: public read; the approved answers that are on, for the Contact page's common questions.
join_code_make | authenticated | cursor-stage3-x2: door_context(owner, shop_change) on auth.uid(); gives the caller one short-lived code to show to a shop; a new one ends the old, and only its hash is kept.
minor_appeal_open | authenticated | cursor-stage3-x2: door_context(owner, appeal) on auth.uid(); the caller's own typed appeal of their own live pause; no document, photo or date of birth is asked for or kept.
my_case | authenticated | cursor-stage3-x2: door_context(reader) on auth.uid(); one of the caller's own cases with its letters, internal notes never among them (CF-CASE-2).
my_cases | authenticated | cursor-stage3-x2: door_context(reader) on auth.uid(); the caller's own cases, newest letter first; never an owner, a note or a summary.
my_shops | authenticated | cursor-stage3-x2: door_context(reader) on auth.uid(); the shops the caller owns or is a member of, each with the caller's role, rights now and unread count.
shop_activity | authenticated | cursor-stage3-x2: door_context(reader) on auth.uid(); a shop's activity, newest first, to one who manages its members.
shop_conversations | authenticated | cursor-stage3-x2: door_context(reader) on auth.uid(); a shop's conversations to a member who answers for it: unassigned, the member's own, or all, each with the first name of who has it.
shop_leave | authenticated | cursor-stage3-x2: door_context(owner, shop_change) on auth.uid(); a member leaves a shop; its owner cannot.
shop_member_add | authenticated | cursor-stage3-x2: door_context(owner, shop_member_try) on auth.uid(); adds the person whose join code this is, as manager or agent, and ends the code; the owner has two-step sign-in, and a manager too.
shop_member_preview | authenticated | cursor-stage3-x2: door_context(owner, shop_member_try) on auth.uid(); the public name behind a join code, to one who may add members; an unknown, an ended and a used code answer alike.
shop_member_remove | authenticated | cursor-stage3-x2: door_context(owner, shop_change) on auth.uid(); removes a member; the conversations they had go back to nobody in the same transaction. The owner stays.
shop_member_role_set | authenticated | cursor-stage3-x2: door_context(owner, shop_change) on auth.uid(); changes a member's role between manager and agent; a manager has two-step sign-in, and the owner stays the owner.
shop_members | authenticated | cursor-stage3-x2: door_context(reader) on auth.uid(); a shop's members by public name and role, to any of them.
shop_open | authenticated | cursor-stage3-x2: door_context(owner, shop_change) on auth.uid(); opens the caller's shop where their market has shops on; their ads are the shop's by its owner, so no ad row changes.
shop_state_set | authenticated | cursor-stage3-x2: door_context(owner, shop_change) on auth.uid(); the owner closes the shop or opens it again; one a person of the staff suspended stays so.
```

Guards' planted bypasses run inside their own tests, in the gate's laws. `check-doors` static and `db:proof`'s acceptance check (196 write doors) passed.

## 8. Strings

62 keys new, 0 changed, 0 removed (compared by script against `a346ae6dc`). The notices' words were copied from the brief's file and the rest from ruling 1's patch; none is my own.

| key | EN | AM |
|---|---|---|
| `admin.roles.perm.resource.conversations` | Conversations | ውይይቶች |
| `admin.roles.perm.resource.legal_requests` | Legal requests | የሕግ ጥያቄዎች |
| `admin.roles.perm.resource.privacy_requests` | Privacy requests | የግላዊነት ጥያቄዎች |
| `admin.roles.perm.resource.standing` | Cases about people | ስለ ሰዎች የቀረቡ ጉዳዮች |
| `admin.roles.perm.resource.support` | Support | ድጋፍ |
| `admin.roles.perm.help.conversations.act` | End a conversation or lift a block, with a reason. | ምክንያት በመስጠት ውይይትን ይጨርሱ ወይም እገዳን ያንሱ። |
| `admin.roles.perm.help.conversations.read` | Read a conversation's words, after giving a reason. Each opening is logged. | ምክንያት ከሰጡ በኋላ የውይይትን ቃላት ያንብቡ። የተከፈተበት እያንዳንዱ ጊዜ ይመዘገባል። |
| `admin.roles.perm.help.conversations.view` | See who is in a conversation and how many messages it has, never the words. | በውይይት ውስጥ እነማን እንዳሉና ስንት መልእክቶች እንዳሉት ይመልከቱ፤ ቃላቱን ግን አያዩም። |
| `admin.roles.perm.help.legal_requests.view` | See the legal requests that come in. | የሚመጡትን የሕግ ጥያቄዎች ይመልከቱ። |
| `admin.roles.perm.help.legal_requests.work` | Take, answer, hand over and close legal requests. | የሕግ ጥያቄዎችን ይውሰዱ፣ መልስ ይስጡባቸው፣ ለሌላ ሠራተኛ ያስተላልፉ ወይም ይዝጉ። |
| `admin.roles.perm.help.privacy_requests.view` | See the privacy requests people send. | ሰዎች የሚልኳቸውን የግላዊነት ጥያቄዎች ይመልከቱ። |
| `admin.roles.perm.help.privacy_requests.work` | Take, answer, hand over and close privacy requests. | የግላዊነት ጥያቄዎችን ይውሰዱ፣ መልስ ይስጡባቸው፣ ለሌላ ሠራተኛ ያስተላልፉ ወይም ይዝጉ። |
| `admin.roles.perm.help.standing.decide` | Decide the cases about people, and manage the phrases of the age check. | ስለ ሰዎች በቀረቡ ጉዳዮች ላይ ይወስኑ፤ የዕድሜ ፍተሻውን ሐረጎችም ያስተዳድሩ። |
| `admin.roles.perm.help.standing.view` | See a person's strikes, limits and pauses, and the cases about them. | የአንድን ሰው ቅጣቶች፣ ገደቦችና ጊዜያዊ እገዳዎች እንዲሁም ስለ እሱ የቀረቡትን ጉዳዮች ይመልከቱ። |
| `admin.roles.perm.help.support.answers` | Write, change and delete Support's approved answers. | የድጋፍ ሰጪን የጸደቁ መልሶች ይጻፉ፣ ይለውጡ ወይም ይሰርዙ። |
| `admin.roles.perm.help.support.view` | See the Support cases. | የድጋፍ ጉዳዮችን ይመልከቱ። |
| `admin.roles.perm.help.support.work` | Take, answer, hand over and close Support cases. | የድጋፍ ጉዳዮችን ይውሰዱ፣ መልስ ይስጡባቸው፣ ለሌላ ሠራተኛ ያስተላልፉ ወይም ይዝጉ። |
| `admin.ai.feature.desk_assistant` | Support assistant | የድጋፍ ረዳት |
| `admin.ai.feature.age_check` | Age check | የዕድሜ ፍተሻ |
| `admin.ai.about.desk_assistant` | Sorts new Support cases, and answers a help question with an approved answer when one fits (Google Gemini). | አዲስ የድጋፍ ጉዳዮችን በዓይነት ይለያል፤ የሚስማማ የጸደቀ መልስ ካለም ለእገዛ ጥያቄ በእሱ ይመልሳል (Google Gemini)። |
| `admin.ai.about.age_check` | Reads a message or an ad in which a person seems to say they are under the adult age, and the appeal of a pause (Google Gemini). | አንድ ሰው ለአካለ መጠን እንዳልደረሰ የገለጸ የሚመስልበትን መልእክት ወይም ማስታወቂያ፣ እንዲሁም በጊዜያዊ እገዳ ላይ የቀረበን ይግባኝ ያነባል (Google Gemini)። |
| `admin.roles.perm.action.act` | Act | እርምጃ መውሰድ |
| `admin.roles.perm.action.answers` | Approved answers | የጸደቁ መልሶች |
| `admin.roles.perm.action.read` | Read the words | ቃላቱን ማንበብ |
| `admin.roles.perm.action.work` | Work on cases | ጉዳዮችን ማስተናገድ |
| `notices.event.appeal.accepted` | We looked again and accepted what you wrote. | በድጋሚ ተመልክተን የጻፉትን ተቀብለናል። |
| `notices.event.appeal.leftWords` | Your appeal was closed because the words it was about changed. | ይግባኙ የቀረበባቸው ቃላት ስለተለወጡ ይግባኝዎ ተዘግቷል። |
| `notices.event.appeal.person` | A person on our team will now decide your appeal. You don't need to do anything. | በይግባኝዎ ላይ አሁን የቡድናችን አባል ይወስናል። እርስዎ ምንም ማድረግ አይጠበቅብዎትም። |
| `notices.event.appeal.released` | The pause on your account has ended. You can post ads and send messages again. | በመለያዎ ላይ የነበረው ጊዜያዊ እገዳ አብቅቷል። አሁን እንደገና ማስታወቂያ መለጠፍና መልእክት መላክ ይችላሉ። |
| `notices.event.appeal.pauseKept` | Your appeal was not accepted. Your account stays paused. | ይግባኝዎ ተቀባይነት አላገኘም። መለያዎ እንደታገደ ይቆያል። |
| `notices.event.appeal.limitEnded` | We looked again and ended a limit on your account. | በድጋሚ ተመልክተን በመለያዎ ላይ የነበረውን ገደብ አንስተናል። |
| `notices.kind.caseAnswered` | Your requests to ethio.com | ለ ethio.com ያቀረቧቸው ጥያቄዎች |
| `notices.tells.caseAnswered` | ethio.com Support answered you. | የ ethio.com ድጋፍ ሰጪ መልሶልዎታል። |
| `notices.event.caseAnswered` | ethio.com Support answered your request. Open it to read the answer. | የ ethio.com ድጋፍ ሰጪ ለጥያቄዎ መልስ ሰጥቷል። መልሱን ለማንበብ ይክፈቱት። |
| `notices.kind.paused` | A pause on your account | የመለያዎ ጊዜያዊ እገዳ |
| `notices.tells.paused` | Your account is paused. | መለያዎ ለጊዜው ታግዷል። |
| `notices.event.paused` | Your account is paused. Open it to see why, and to appeal. | መለያዎ ለጊዜው ታግዷል። ምክንያቱን ለማየትና ይግባኝ ለማለት ይክፈቱት። |
| `notices.kind.shopMembers` | Changes to your shop's members | በሱቅዎ አባላት ላይ የተደረጉ ለውጦች |
| `notices.tells.shopMembers` | Your shop's members changed. | የሱቅዎ አባላት ተቀይረዋል። |
| `notices.event.shopMembers` | A member of your shop was added, removed or given a new role. | የሱቅዎ አባል ተጨምሯል፣ ተወግዷል ወይም አዲስ ሚና ተሰጥቶታል። |
| `notices.kind.shopStrike` | Warnings on your shop | በሱቅዎ ላይ ያሉ ማስጠንቀቂያዎች |
| `notices.tells.shopStrike` | A reply from your shop broke the rules. | ከሱቅዎ የተላከ መልስ ደንቦቹን ጥሷል። |
| `notices.event.shopStrike` | A reply sent from your shop broke the rules. Open it to see what happened. | ከሱቅዎ የተላከ መልስ ደንቦቹን ጥሷል። የሆነውን ለማየት ይክፈቱት። |
| `notices.kind.receivedShop` | Messages to your shop | ለሱቅዎ የመጡ መልእክቶች |
| `notices.tells.receivedShop` | A buyer wrote to your shop. | አንድ ገዢ ለሱቅዎ ጽፏል። |
| `notices.event.receivedShop` | A buyer sent your shop a message. | አንድ ገዢ ለሱቅዎ መልእክት ልኳል። |
| `notices.event.closedPosting` | You can no longer post ads on ethio.com. Open it to see why. | ከእንግዲህ በ ethio.com ላይ ማስታወቂያ መለጠፍ አይችሉም። ምክንያቱን ለማየት ይክፈቱት። |
| `notices.event.closedMessaging` | You can no longer send messages on ethio.com. Open it to see why. | ከእንግዲህ በ ethio.com ላይ መልእክት መላክ አይችሉም። ምክንያቱን ለማየት ይክፈቱት። |
| `notices.kind.supportCase` | Support cases | የድጋፍ ጉዳዮች |
| `notices.tells.supportCase` | A person wrote to Support. | አንድ ሰው ለድጋፍ ሰጪ ጽፏል። |
| `admin.safety.notices.event.supportCase` | A new Support case is waiting. | አዲስ የድጋፍ ጉዳይ እየጠበቀ ነው። |
| `notices.kind.privacyCase` | Privacy requests | የግላዊነት ጥያቄዎች |
| `notices.tells.privacyCase` | A person sent a privacy request. | አንድ ሰው የግላዊነት ጥያቄ ልኳል። |
| `admin.safety.notices.event.privacyCase` | A new privacy request is waiting. | አዲስ የግላዊነት ጥያቄ እየጠበቀ ነው። |
| `notices.kind.legalCase` | Legal requests | የሕግ ጥያቄዎች |
| `notices.tells.legalCase` | A legal request came in. | የሕግ ጥያቄ ገብቷል። |
| `admin.safety.notices.event.legalCase` | A new legal request is waiting. | አዲስ የሕግ ጥያቄ እየጠበቀ ነው። |
| `notices.kind.standingCase` | Cases about people | ስለ ሰዎች የቀረቡ ጉዳዮች |
| `notices.tells.standingCase` | A case needs a person's decision. | አንድ ጉዳይ የሰው ውሳኔ ያስፈልገዋል። |
| `admin.safety.notices.event.standingCase` | A case about a person waits for a decision. | ስለ አንድ ሰው የቀረበ ጉዳይ ውሳኔ እየጠበቀ ነው። |
| `messages.report.refused.reasonUnavailable` | You can't use this reason for now, because your earlier reports with it were not confirmed. Choose another reason. | ከዚህ በፊት በዚህ ምክንያት ያቀረቧቸው ሪፖርቶች ስላልተረጋገጡ ለጊዜው ይህን ምክንያት መጠቀም አይችሉም። ሌላ ምክንያት ይምረጡ። |
| `messages.report.refused.reportingPaused` | You can't send reports for now, because several of your earlier reports were not confirmed. You can still block this person. | ከዚህ በፊት ያቀረቧቸው በርካታ ሪፖርቶች ስላልተረጋገጡ ለጊዜው ሪፖርት መላክ አይችሉም። ይህን ሰው አሁንም ማገድ ይችላሉ። |

The seeded word-check phrases are data rows, listed with their English in stop-1; the supervisor has read them (ruling 1, point 9).

## 9. Migrations

| file | sha256 | mark |
|---|---|---|
| `supabase/migrations/20261223230000_5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01.sql` | `068b948b5a93dc957292e5823259aeba21f3882879df650ccdb2e58c9da474dd` | 20261224030000 |
| `supabase/migrations/20261223230100_8e41b7d2-60c9-4f1e-a3d5-7c92e0b4f602.sql` | `0628f283c013a01ec6d59768bb7a87972a0f260b387b31d082cfe82691b63846` | 20261224030100 |
| `supabase/migrations/20261223230200_c27a95e8-1f43-4b06-9d7e-3a8b5c61d903.sql` | `e18a5cae52fae5bb4bfe10ed4373f0df5dff2209d47ae3f4004e66c781128b5b` | 20261224030200 |
| `supabase/migrations/20261223230300_3b9e60d4-72f5-4a18-8c0b-5de1f7a42604.sql` | `262903c01aee84eb195db9046010af45e7af78f13d470365772311c5bd8f0abb` | 20261224030300 |
| `supabase/migrations/20261223230400_e6047fb1-95ac-4d32-b7e8-0c4d2a81f705.sql` | `a5c5c5c5b73479fd86b9336bb31e3fd9239a944266393d0a72099aa61c266ac6` | 20261224030400 |
| `supabase/migrations/20261223230500_9a2c5f37-08d1-4be6-a94f-6b73e0d5c806.sql` | `25bbd6f0f7406355b3cd1a4bd232a2151b7722f22581fb79b05ad443369f97c0` | 20261224030500 |
| `supabase/migrations/20261223230600_7d41c0b6-2e85-4f39-8a17-c5b90e3f6d07.sql` | `f29f5d2a941cb4aa938d2da1d620a941bf6cecfddb4cbf8cf5a3986501ffc3ca` | 20261224030600 |
| `supabase/migrations/20261223230700_1fb8a3e7-90d4-4c62-b5e1-84a7d20c9e08.sql` | `22924a618da1273ea1f3511964939bdb347292914f6757be4059077e72841257` | 20261224030700 |
| `supabase/migrations/20261223230800_4e8d12fa-6b07-4c95-9ad3-20f7b5c81e09.sql` | `f392d489daf731d4965ac603ce6ff3439ed4986b56072f548ad4c820d39f0308` | 20261224030800 |
| `supabase/migrations/20261223230900_b8c36d05-41fe-4a7b-8e92-d06a3f9c7110.sql` | `d9df1769bc3ea8929f16609fe903fd5884321ac369d85cfd3071069e1d663b0d` | 20261224030900 |
| `supabase/migrations/20261223231000_2fd7a841-c95b-4036-b1ea-7e48c0d63511.sql` | `d7bd2c83068f5905beb68140e55d5d26605cf4ecabcc60ade900f1408cf3a1f8` | 20261224031000 |
| `supabase/migrations/20261223231100_e5190b7c-3da8-4f16-9c40-b1d27f86ea12.sql` | `2d99ad744d00e09797aedcfbb769f8e306dee032fa75635e616a4edf38d73154` | 20261224031100 |
| `supabase/migrations/20261223231200_6a0c94f2-5d17-4b83-9e2a-c83f51d7b213.sql` | `8d0036f283776e7e15c6879d8b4c3ae7f5fbcc8c32bda453843cccee736402e2` | 20261224031200 |
| `supabase/migrations/20261223231300_d41b7e60-93c5-4a2f-8e17-5b0c96fa2d38.sql` | `7fa11d18c2bb7adce9f145031eb83912d45c40a8af15b2ae65680a0a53950a7a` | 20261224031300 |

The hashes are the files as ruling 4 left them. Apply pairing lines, in order: `apply 5d0f6c1e → expect mark 20261224030000`, `8e41b7d2 → …030100`, `c27a95e8 → …030200`, `3b9e60d4 → …030300`, `e6047fb1 → …030400`, `9a2c5f37 → …030500`, `7d41c0b6 → …030600`, `1fb8a3e7 → …030700`, `4e8d12fa → …030800`, `b8c36d05 → …030900`, `2fd7a841 → …031000`, `e5190b7c → …031100`, `6a0c94f2 → …031200`, `d41b7e60 → …031300`. The first thirteen stand on ethio-staging in their earlier bytes (the two lines ruling 4 changed in each are the pre-check's condition and message); file 14 is for the supervisor to apply. Production takes all fourteen in one sitting (ruling 2).

The `bun run db:proof --fresh` lines on the final tree are under "Ruling 4".

## 10. Departures

Rulings and stops

- The lane was cut from dev `a346ae6dc`, not the brief's `de4b60884`; the operator chose it in the chat before anything was written.
- DEC-728 (ruling 2, point 1): a recorded departure from rule 30's "the live wrapper is never called by the proof", for exactly two calls of `public.cases_prune()`: proof (g) of file `e6047fb1` and proof (b) of file `6a0c94f2`. Both stand in a block that ends in its own rollback. The finding is closed.
- Contract 16 left the task (ruling 1).
- `MRD-2`, `CCH-3` (ruling 2, point 2) and `SEL-9` (point 4) edited. `SIB-4` has staff pause and release (point 5). `src/server/age/` is in scope and the contact route is `auth: "optional"` (point 6).
- The models: stop-1 ran on Claude Opus 5.6 where the brief names 5.5; the work after ruling 2 ran on Claude Sonnet 5.6 where it names 5.5.

The database and the lists

- Stop-1's departures, all accepted by ruling 1 point 9 (the three files of contract 11, the manifest's row-resource form, the dials' starting values, the choices about cases, shops, the reading door and the under-18 rule).
- The types patch adds `find_bench`, `find_passing` and `find_takes_periods`.
- File 13's proof has one line the patch had not (a scratch market row), so its sha256 differs from ruling 1's.
- Thirteen page ceilings rose, each line naming its cause: twelve admin pages with ruling 1's words, and `/admin/listings_/$listingId_/edit` 442 → 443 (`use-may-call.js` +207 B, `reader-failure.js` +85 B, `index.js` +35 B; local 441.7, the base 441.3).

The server and the tests

- The contact body has a `client` field; the dials are `contact:address` and `contact:network`; the model setting is `AGE_CHECK_MODEL`.
- A staff reply is left unclaimed while the mail has no words.
- Ids beyond the brief's: `CTI-9a`, `CTI-9b`, `CMW-1`, `CMW-2`, `GHR-1`, `E2D-1`, `CF-JOBTIME-2`, `STA-11`, `STA-12`.
- Exact lists and stand-ins extended: `AIRS-1`, `AIV-8`, `AIG-14`, `SEL-9`, `FB-12`; `MON-13`'s select lost the dropped column; the stand-ins of `contact-hold.test.ts` and `screening-run.test.ts` answer more.
- New helpers `e2e/helpers/market-features.ts`, `shop-scene.ts`, `msgOpenings` and `reapOpenings`; `SIB-3` opens its case by the service door with its own token.
- `door-permissions.generated.ts` regenerated; lines added to `screening-hooks.txt`; `messages-callers-allowlist.txt` emptied; `MPA-16` and part of `MPA-18` read the migration's text; `scripts/conformance/planted-functions.ts` added; `CF-MKF-2` is judged by the fill triggers and by no delete; `CF-REDLAW-6`'s list gained `gh-read.ts`; 22 lines of the door allowlist closed for the doors the new tests call.
- The messages area of `e2e-select` names the four new specs and the desk, age and contact sources.
- Beyond the owed list, the run named one id in each extra spec that reads the changed setup: `SLT-1`, `STL-4`, `MSJ-1`, `MSJ-2`, `CO-4`, `MON-16`, `LDR-3`, `LVP-1`.
- Scratch copies under `/tmp/ethio-scratch/cursor-stage3-x2/`, a base build among them, are the operator's to remove.

## 11. CI

The base: at STEP 0 and stop-1, run 51439372211 on `a346ae6dc`: SUCCESS. Dev's root `ci-status.md` as read now, a newer dev than the branch holds:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `a52431a2c5183fd3870758b94c136fbdf9912940` (short `a52431a`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-24T12:28:09Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51583449317
```

The branch's newest run, on the last pushed commit before this one (`branches/cursor/stage3-x2/ci-status.md`; reported commit equals the pushed head):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `47ba5d096ff4b93f25336137e0cc8bac46ee444f` (short `47ba5d0`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-24T12:06:14Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51504320529
```

| run | commit | red | class and cause | closed by |
|---|---|---|---|---|
| 51481695566 | `95752eb56` | preflight; `PHL-1` | (a); (e) no words for the new permissions | the apply; ruling 1's words |
| 51484259946 | `f9c18bbef` | the same two | the same | the same |
| 51504320529 | `47ba5d096` | preflight | (a) file 13 not yet applied | the operator's apply |

No re-run. For this push: no run: #257 conflicts with dev (ruling 2, point 8). `git merge-tree` of the branch against `a52431a2c` names `scripts/doors/check-doors-allowlist.txt` and `scripts/route-budgets.mjs`.

## 12. Limits

- **MAJOR 1, owner LX2 (ruling 2, point 3):** `mail.case.confirm.subject`, `mail.case.confirm.body`, `mail.case.reply.subject`, `mail.case.reply.body`, `mail.open` and `mail.footer.why` have no words, so no case mail is sent; a signed-out send answers `notSent` and `CTI-9b` holds the replies unclaimed.
- No CI run judges the final commit; the browser lanes have never run on this branch (the earlier pushes were a draft or reports). Every spec in full is CI's, after the operator brings dev in.
- `MSJ-1` is skipped on ethio-staging. The gitleaks and actionlint jobs did not run on this machine.
- What the AI models answer is not proven: the browser and unit tests use stand-ins, and `age_check` and `desk_assistant` ship off. The model's own pause in a browser test is INC-1732.
- No screen, so nothing was walked. No query plan was measured; the lock orders were not run with two sessions.

## 13. Findings

- `cases_prune` has no id-scoped core, so its proofs call the whole-table job (`supabase/migrations/20261223230400_e6047fb1-95ac-4d32-b7e8-0c4d2a81f705.sql`, proof (g)); ruled, INC-1731.
- With both AI features on, the new calls of `src/server/jobs/case-minute.ts`, run under the lease of `src/server/jobs/message-minute.ts`, can outlast its 120 s; INC-1733.
- The confirm link confirms on GET, has no dial and answers bare JSON (`src/routes/api/public/contact.confirm.ts:35`); INC-1734.
- `notices.event.appeal.overturned` was told for more than ads; ruling 1's patch chooses the sentence by what was appealed. Closed.
- `src/features/posting/validate.ts:66`, `checkContactPref` refuses the key `preferred`: an ad that holds one, set by the door, would be refused by the posting form. LX2, before the preferred-contact step.
- `e2e/helpers/net-retry.ts:101`, `retryingFetch` has no deadline.
- The age check looks for the model's quote in the raw text while the model reads the cleaned text (`src/server/age/age-run.ts`); a miss goes to a person.
- `src/routes/api/public/contact.ts:57` passes null through `as string`.
- `CF-JOBTIME-1` judges dev's last times, so a change that speeds a job up is read one run late.
- Files above 25 KB: ten of the migrations (split by concern; a concern's bulk is whole redeclarations).

## 14. Records

changelog — Stage 3 x2: the staff desks and cases, the staff reading door, the desk assistant, shops with members, a market's features, the preferred contact.

INC — (later word of INC-1709) the nightly's parity smoke is red by wrangler's crash (INC-1459), not by a missing readiness wait; contract 16 left this task and INC-1709 stays open for a package turn.

INC — closed by this task: INC-1710 (contract 12), INC-1711 (17), INC-1713 second half (14), INC-1714 and INC-1715 (3), INC-1688 (15), INC-1720 (18), INC-1724 (11).

DEC — built: DEC-715 with DEC-724 and DEC-725, the under-18 rule; DEC-720, a market's features, and DEC-722, the preferred contact, their database side.

register row — — | Who is behind a party: who may act for a conversation's seller side, and who is told | `public.acts_for`, `public.conversation_side`, `public.notice_people` | `CF-MSG-15` (`scripts/conformance/messages-store.test.ts`) | none | a shop's rights over ads | cursor-stage3-x2

register row — — | The staff's cases and their letters | `case_start`, `case_move`, `case_letter_write` (the one writer), the desks and kinds as rows | `CF-CASE-1`, `CF-CASE-2` (`scripts/conformance/case-store.test.ts`) | none | a desk or a case kind is a row | cursor-stage3-x2

register row — — | Staff read a person's words through one logged door | `admin_conversation_open` with `conversation_openings` | `CF-MSG-14` | the two parties' doors and the service-only writers, as the guard names them | — | cursor-stage3-x2

register row — — | Shops and their rights | `public.shop_right`, `shop_role_rights` | `CF-SHOP-1`, `CF-SHOP-2` (`scripts/conformance/shop-rights.test.ts`) | none | a role or a right is a row | cursor-stage3-x2

register row — — | A market's features | `market_feature_kinds`, `market_features`, `public.market_feature_on` | `CF-MKF-1`, `CF-MKF-2` (`scripts/conformance/market-features.test.ts`) | none | a feature is a row | cursor-stage3-x2

register row — — | A market's own limit is read with its country | `public.screening_dial(dial, country)` | `CF-MKD-1` (`scripts/conformance/market-dials.test.ts`) | `scripts/conformance/market-dials-allowlist.txt` (INC-1728, DEC-727) | — | cursor-stage3-x2

register row — — | The conversations store gains | `message_person_decide`, `standing_restore`, `standing_track_close`, `conversation_assign`; a message of kind `auto` moves no mark | `CF-MSG-14`, `CF-MSG-15`, `CF-MSG-16` | as before | — | cursor-stage3-x2

register row — — | One reader of the Actions API | `scripts/ci/gh-read.ts` | `CF-GHAPI-1` (its test) | the shell reader, the branch guard and the workflows' steps | — | cursor-stage3-x2

register row — — | A browser test's own request has a deadline | `e2e/helpers/deadline-fetch.ts` | `CF-E2E-DEADLINE-1` (`scripts/conformance/e2e-deadline.test.ts`) | none | — | cursor-stage3-x2

register row — — | A job's time against its ceiling | `scripts/ci/job-times.ts`, `job-times.json` | `CF-JOBTIME-1`, `CF-JOBTIME-2` (`scripts/ci/job-time.test.ts`) | none | — | cursor-stage3-x2

INC — closed by ruling 3: INC-1736 (the column `ai_remark`)

INC — closed by ruling 4: INC-1739 (a pre-check names marks; law 17, MGR-37)

register row — — | A migration's pre-check reads marks by name, never by order | `scripts/conformance/migration-reader.ts` `orderedMarkChecks` | MGR-37, MGR-37b | none; files before 20261223230000 are applied on every database | a further lane | cursor-stage3-x2

## Ruling 3 — the first full CI run

Ruling: `docs/governance/briefs/cursor-stage3-x2-ruling-3.md` (sha256 `dafc6744857deaa839d64e63619629e54dd590d9e8c2d1ecfd52399d0ec3226e`). Patch sha256 `d9d2f2e082c3040f573f0c11b63bffd67b0ea77e92a5e36bdad93ca7ded2fe1a`. It was applied whole with `git apply --index` on the operator's merge `af34f9d2a`, and `git write-tree` then answered `b4b7ed7acaa77d26ffd34d8b72cf3ca18a7b4190`, the ruling's tree. Final code commit: `93ab1f3f7`.

**Done.** File 14 renames the column to `ai_remark`. Nine older tests expect the new answers. The job `cases-prune` has its name. `age-words.ts` builds its pattern from `.source`.

**Files** (`git diff --name-only af34f9d2a..93ab1f3f7`):

```
docs/governance/briefs/cursor-stage3-x2-ruling-3.md
e2e/ad-translation-jobs.spec.ts
e2e/admin-screening.spec.ts
e2e/admin-services.spec.ts
e2e/messages-safety.spec.ts
e2e/messages-seller-tools.spec.ts
e2e/screening-pipeline.spec.ts
src/features/admin-operations/job-names.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/server/age/age-words.ts
supabase/migrations/20261223231300_d41b7e60-93c5-4a2f-8e17-5b0c96fa2d38.sql
```

**String.** `admin.operations.jobs.name.cases_prune`: "Closed case clean-up" · "የተዘጉ ጉዳዮች ማጽዳት".

**Migration.** File 14, sha256 `39650dc2d1ffc047629729266424e958c971a940b0ce89e546c9fc92ed470d04` as ruling 3 left it (ruling 4 changed it; section 9 has the current hash): `apply d41b7e60 → expect mark 20261224031300`.

`db:proof PASS (production-shaped) — applied 744/744, the turn's 14 file(s) applied after the reference rows were planted, acceptance check OK (196 write doors), CLI 2.120.0, cold, 172 s`

**Checks.** `bun run typecheck` and `bun run lint`: clean. The laws before the commit: `Test Files 223 passed (223)`, `Tests 1313 passed | 1 skipped (1314)`. The gate on the tree of the new Review line:

`checks (fast): 29 PASS · 0 FAIL · 1117s`

`checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1198s`

NOT RUN: the same 29 steps section 5 names, for the same reasons.

**Departures.**

- `job-names.ts`, `am-admin.ts` and `age-words.ts` are in scope as the edits two standing guards demand (ruling 3, point 4). `en-admin.ts` holds the same key's English, in the same patch.
- The ruling names Claude Sonnet 5.5; this chat ran Claude Sonnet 5.6.
- The ruling expects the branch ahead by one merge commit. `git status` said 19: one commit on the first-parent line, `af34f9d2a`, and the 18 of dev it brought. Read as met.
- The merge resolved one file by hand, `scripts/route-budgets.mjs` (`git show --remerge-diff af34f9d2a`).
- The self-review read this ruling's diff and that resolution, not the whole lane again.

**Findings of the review.** Correction: the report pushed in `7ba6eddc0` listed file 14's mark as a MINOR and said READY. It is a BLOCKER: ethio-staging records `20261224180000`, so the file's pre-check refuses it there (`cursor-stage3-x2.stop-4.md`). MAJOR 1 (the case mails' words, LX2) stands.

**Limits.** The nine edited tests and `ASF-3`'s page walk have not run in a browser (no owed run); CI is their first run. The serial lane's tests did not run on `df255d3f5`. Run 51605678420 names three `screening-start … refused transport` messages off the server-error census's list, in lanes 1, 11, 15, 16 and repeat; non-gating, none in a failed test's log (ruling 3).

**CI.** Base (dev `efa16aa1f`): **SUCCESS**, run 51625308667. Branch before this push (`df255d3f5`): **FAILURE**, run 51605678420, answered by this ruling. This push (`7ba6eddc0`): **FAILURE**, run 51631855765, one job: the staging preflight, `STAGING BEHIND: apply 20261223231300_…`. 45 checks passed and 2 were skipped; the 16 numbered lanes, smoke, e-mail, webkit and repeat all passed. One test passed on retry: `AG-1`, `mobile-360` (INC-1382). This run's server-error census was not read. Dev moved during the run to `744aacc9c` (#260); `git merge-tree` names no conflict.

## Ruling 4 — the pre-checks name marks

Ruling: `docs/governance/briefs/cursor-stage3-x2-ruling-4.md` (sha256 `f37edfbdb7fdab187e74df728b7f4cf2626d73a72bc36b48d339631b1a8909d8`). Patch sha256 `79ef9b6d36296678fee6eb256420ba101e81af5a14f8b426c14f65a9be5375c0`, applied whole with `git apply --index`; `shasum -a 256 -c files.sha256` answered OK for all seventeen files. Commits: `3fb8354c3` (the ruling), `ef46e44a9` (the patch).

**Done.** Each of the fourteen pre-checks refuses its own mark only (`version = …`). `orderedMarkChecks` with MGR-37 and MGR-37b, and migration law 17. Run over the fourteen files as pushed in `7ba6eddc0`, the reader finds one ordered line in each; over the patched files, none. Every body one of the fourteen redeclares is named with its md5 in its pre-check (files 4, 6 and 7 redeclare none). This closes the BLOCKER of stop 4.

**Files** (`git diff --name-only 95055fec0..ef46e44a9`):

```
docs/governance/briefs/cursor-stage3-x2-ruling-4.md
docs/governance/migrations.md
scripts/conformance/migration-reader.test.ts
scripts/conformance/migration-reader.ts
supabase/migrations/20261223230000_5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01.sql
supabase/migrations/20261223230100_8e41b7d2-60c9-4f1e-a3d5-7c92e0b4f602.sql
supabase/migrations/20261223230200_c27a95e8-1f43-4b06-9d7e-3a8b5c61d903.sql
supabase/migrations/20261223230300_3b9e60d4-72f5-4a18-8c0b-5de1f7a42604.sql
supabase/migrations/20261223230400_e6047fb1-95ac-4d32-b7e8-0c4d2a81f705.sql
supabase/migrations/20261223230500_9a2c5f37-08d1-4be6-a94f-6b73e0d5c806.sql
supabase/migrations/20261223230600_7d41c0b6-2e85-4f39-8a17-c5b90e3f6d07.sql
supabase/migrations/20261223230700_1fb8a3e7-90d4-4c62-b5e1-84a7d20c9e08.sql
supabase/migrations/20261223230800_4e8d12fa-6b07-4c95-9ad3-20f7b5c81e09.sql
supabase/migrations/20261223230900_b8c36d05-41fe-4a7b-8e92-d06a3f9c7110.sql
supabase/migrations/20261223231000_2fd7a841-c95b-4036-b1ea-7e48c0d63511.sql
supabase/migrations/20261223231100_e5190b7c-3da8-4f16-9c40-b1d27f86ea12.sql
supabase/migrations/20261223231200_6a0c94f2-5d17-4b83-9e2a-c83f51d7b213.sql
supabase/migrations/20261223231300_d41b7e60-93c5-4a2f-8e17-5b0c96fa2d38.sql
```

**Proof**, `bun run db:proof --fresh`:

`db:proof PASS — applied 744/744, acceptance check OK (196 write doors), CLI 2.120.0, cold, 157 s`

`db:proof PASS (production-shaped) — applied 744/744, the turn's 14 file(s) applied after the reference rows were planted, acceptance check OK (196 write doors), CLI 2.120.0, cold, 175 s`

**Checks.** `bun run typecheck` and `bun run lint`: clean. The laws before the commit: `Test Files 223 passed (223)`, `Tests 1315 passed | 1 skipped (1316)`. The gate on the tree of the Review line:

`checks (fast): 29 PASS · 0 FAIL · 1137s`

`checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1217s`

NOT RUN: the same 29 steps section 5 names, for the same reasons.

**Departures.**

- The ruling names Claude Sonnet 5.5; this chat ran Claude Sonnet 5.6.
- Rule 30, THE MARK'S VALUE: the fourteen marks are below `20261224180000`, which the databases hold. DEC-730 keeps them.
- Thirteen files already applied on ethio-staging are edited in place, as DEC-730 rules (DEC-345).
- This push carries two report-only commits made after `7ba6eddc0` (the corrected review line, stop 4). Stop 4 says it is not pushed: true when written; it stays as committed.
- One code push, as ruled. The CI line of this part is written after the run, in a report-only commit (rule 00, step 10).
- The self-review read this ruling's diff, not the whole lane again.

**Findings of the review.** New MINOR: the pattern of `orderedMarkChecks` does not match `version BETWEEN …`; `rg` finds that form on a version in no migration. The patch is applied unchanged. New MINOR: the mark values, under Departures. MAJOR 1 (the case mails' words, LX2) stands.

**K2.** Forty migration files on dev before the floor `20261223230000` order marks; law 17 does not judge them (ruling 4, point 2). As `file:line`:

```
20260920151351_babf25ee-e2bc-45fa-9a09-d7da53b7bb79.sql:20
20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql:19
20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql:12
20261217135247_b9637458-32ed-4182-80db-d9700ad781a8.sql:14
20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql:12
20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql:17
20261218063000_1806662f-36dc-4705-9dec-36413a3a8241.sql:16
20261218063100_e6872adf-abaa-402a-afe2-aa4ff2ae0cfd.sql:17
20261218063200_ec349601-c632-4d5e-8f8c-b82c7c18c00d.sql:23
20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql:23
20261219010000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql:23
20261219010100_0a385a09-a96f-4433-8937-e7d543b48c31.sql:39
20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql:33
20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql:16
20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql:27
20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql:33
20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql:35
20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql:28
20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql:39
20261220100000_11be9a40-b946-4465-9c16-ce8356de8a28.sql:25
20261220100100_7448a725-c88d-4508-8715-9fc6b272b7d7.sql:31
20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql:21
20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql:26
20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql:16
20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql:17
20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql:15
20261222150000_4b901512-1a5b-410e-8958-65d9b49b950c.sql:26
20261222150100_b742f8cc-c8a0-48c1-b129-0a63371499fd.sql:18
20261222150200_078759d5-b2db-4388-8307-ae75c4784f54.sql:17
20261222150300_25f6ddfc-7bac-42ca-85cf-4a9187265a56.sql:23
20261222150400_f2b5a340-3419-4073-a098-41bcd3743380.sql:25
20261222150500_815d953a-cc40-4fdc-b724-b8b570b6b211.sql:21
20261222150600_9e6d9d4e-06f6-4011-8159-5ac798b162bd.sql:14
20261222150700_1fc57625-f196-468d-b12b-5fffcbb610d2.sql:13
20261222150800_7cea8c0d-f1f7-41db-8631-f855bf24365e.sql:16
20261222150900_0443d16a-eeb0-4bba-b9ea-7da1da92c805.sql:14
20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql:15
20261222205000_5b0c7f2e-9a41-4d8e-b3f6-2c1d8a7e4f90.sql:27
20261223050400_d81d8e25-abd6-4152-a22e-3ee275a9fa84.sql:20
20261223135121_996b2473-a007-481d-92f7-664952196044.sql:15
```

**Limits.** File 14 is not yet on ethio-staging. ethio-prod was not read by me. No owed run: no browser test ran on this machine. Scratch scripts under `/tmp/ethio-scratch/cursor-stage3-x2/` are the operator's to remove.

**CI.** Before this push, run 51631855765 on `7ba6eddc0`: **FAILURE**, one job, the staging check, which waited for file 14. This push (`68bd6de5e`), run 51676942720: **SUCCESS**. 46 checks passed and 2 were skipped (the Lovable branch guard, promote). The staging check passed, so file 14 is on ethio-staging. Lanes: 20 of 20, `passed=3483; failed=0; flaky=0; skipped=458`.

Read from the run's evidence: the server-error census names four messages off the allowlist, `screening-start screening job [account id] rules | first | second | apply refused transport` (18 lines; non-gating), and the measured lane spread is over its 25 % limit (lane 1, +30 %; DEC-375 b).

#257 was merged at 22:43:00Z (`fedff2491`), before the run's last job ended at 22:45:42Z; that job was the secrets scan, and it passed. So this paragraph is on the branch only, not on dev.
