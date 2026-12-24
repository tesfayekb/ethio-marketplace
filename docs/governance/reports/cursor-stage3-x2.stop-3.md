STOP — cursor-stage3-x2 STEP 7: a rule breach in two landed proofs, a test that needs a ruling, and ethio-staging without file 13
DONE: STEP 0 to STEP 6 (parts of 4 to 6 as the commits name them); STEP 7's tests written
LEFT: STEP 7's owed run, STEP 8
CI: run 51504320529 on `47ba5d096` (the last pushed commit): FAILURE, completed 2026-12-24T04:08:24Z. 17 jobs succeeded, 3 skipped, 1 failed: the staging preflight, `STAGING BEHIND: apply 20261223231200_6a0c94f2-….sql` (expected, STOP REDS). https://github.com/tesfayekb/ethio-marketplace/actions/runs/51504320529
FILES: against dev `a346ae6dc`, which the branch was cut from
.github/workflows/ci-status-report.yml
.github/workflows/ci.yml
docs/features/ai-gateway.md
docs/features/conversations.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x2-ruling-1.md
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
Review: NOT READY · 1 BLOCKER · 3 MAJOR · 12 MINOR · on 18ae96d · tree 932f6ad9dce78537f98f645b9d4dbaca39ec099c

THIS REPORT IS NOT PUSHED. The push judge takes a READY line only, and the BLOCKER below cannot be repaired by me.
Every commit after `47ba5d096` is on the operator's computer alone.

## Questions for the supervisor

1. **The BLOCKER (rule 30, PROOFS: "the live wrapper is never called by the proof").** Two proofs call
   `public.cases_prune()`, which deletes across the whole table and has no id-scoped core:
   `20261223230400_….sql` proof (g), which is mine, and `20261223231200_….sql` proof (b), which is the ruling patch's
   own text. Both calls stand inside a block that ends by raising its own "proof-ok", so their deletes are rolled back.
   Both files are landed and not to be edited. I missed this in the two earlier reviews. I ask for a ruling: take it
   as a recorded departure (and, if wanted, a core for later proofs), or name the repair.
2. **`MRD-2`** (`e2e/messages-deny.spec.ts:754`, a test that stood at the base) expects `listing_messaging` to answer
   exactly `{ open }`, and for the owner and a buyer `{ open, own, conversation }`. The new declaration
   (`20261223231000_….sql:1349` and `:1351`) also answers `away_until` and `closed`, as the contract asks. It will be
   red. The cause is in a migration and ruling point 10 does not name this edit. May I add the two keys to its
   expectations?
3. **The mail's words.** `mail.case.confirm.subject`, `mail.case.confirm.body`, `mail.case.reply.subject`,
   `mail.case.reply.body`, `mail.open` and `mail.footer.why` have no words in any catalogue, and I write no Amharic.
   Until they land, no case mail can be sent. Please hand over EN and AM.
4. **`SEL-9`** (`scripts/e2e-select.test.ts`, a test that stood at the base) holds the exact spec list of the
   `messages` area. STEP 7 asks each new spec to be named by an area, and the new migrations' headers name
   `messages`, so I added the four specs to its list. Say if that edit is not the one you meant.

## For the operator

Apply `supabase/migrations/20261223231200_6a0c94f2-5d17-4b83-9e2a-c83f51d7b213.sql` to ethio-staging (mark
`20261224031200`). It is on the pushed branch already. No browser test of this task has run, and none can until it is
applied. The preflight on this computer still answers `STAGING BEHIND` for that file.

## The owed run

`bun run e2e:local -- <files> --grep "<ids>"`, `mobile-360` and `desktop-1280`, no retries: `SIB-1` to `SIB-5`,
`SRC-1` to `SRC-4`, `SHP-1` to `SHP-3`, `SHN-1` to `SHN-4`, `AUM-1`, `AUM-2`, `AWN-1`, `MKF-1`, `PCT-1`, and one id
each of `messages-safety`, `messages-judge`, `admin-countries`, `admin-monetisation`, `my-listings-levels` and
`my-listings-promote`.

## The gate

On `18ae96d`, the tree of the line above: `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1130s`. `db:proof` was last run
for the early push (its line is in `cursor-stage3-x2.report.md`); no migration has changed since.

## Fixed after the review of this turn

- A first message about a shop's ad hid no contact detail when a member who answers for the shop was struck, and a
  member who left still counted in a conversation. `contact-hold.ts` now asks who acts for the seller now (contract 9).
  `STA-11` and `STA-12` were red on the old code and are green. The test's stand-in client answers three more reads;
  no expectation of `STA-1` to `STA-9` changed.
- A staff reply was claimed, and so spent a try, while the mail had no words. It is now left unclaimed. `CTI-9b`
  (a test of this task) expects that.
- `docs/features/ai-gateway.md` names the four new tasks.

## Open

MAJOR
- The two case mails have no words (question 3): contract 5's mails are not sent.
- `SIB-4` has staff pause and release where STEP 7 asks the task's stand-in to pause and a typed appeal to be granted:
  `age_check` ships off and a test turns no site switch on (G27). The model's own pause and grant are held by the
  migration's proofs and the `MPA` unit tests.
- No new browser test has run, and `MRD-2` will be red (question 2).

MINOR
- `src/server/age/` is a folder the SCOPE does not name.
- The contact route is `auth: "optional"` where the brief says `"anon"`, so that a signed-in caller is known.
- With both AI features on, a minute run's new calls can take longer than its 120 s lease.
- The age check looks for the model's quote in the raw text while the model reads the cleaned text; a miss goes to a
  person.
- `contact.ts` passes null through `as string`.
- `e2e/helpers/net-retry.ts`: `retryingFetch` has no deadline.
- `refused()` is written in two specs.
- `MPA-16` and part of `MPA-18` assert the migration's text.
- The confirm link confirms on GET, has no dial and answers bare JSON (the brief asks for GET).
- `CF-JOBTIME-1` judges dev's last times, so a change that speeds a job up is read one run late.
- `checkContactPref` refuses `preferred`.
- Files above 25 KB; no query plan measured for the new lists; the lock orders not run with two sessions.

## Departures since stop-2, for the final report

- File 13's proof has one line the patch had not (a scratch market row), so its sha256 differs; the types patch also
  adds `find_bench`, `find_passing` and `find_takes_periods`; thirteen ceilings rose, each line naming its cause.
- The contact body has a `client` field; the dials are `contact:address` and `contact:network`; the model setting is
  `AGE_CHECK_MODEL`.
- Ids beyond the brief's: `CTI-9a`, `CTI-9b`, `CMW-1`, `CMW-2`, `GHR-1`, `E2D-1`, `CF-JOBTIME-2`, `STA-11`, `STA-12`.
- Exact-list tests extended: `AIRS-1`, `AIV-8`, `AIG-14`, `SEL-9`, `FB-12`; `MON-13`'s select lost the dropped column;
  the stand-ins of `contact-hold.test.ts` and `screening-run.test.ts` answer more.
- New e2e helpers `market-features.ts` and `shop-scene.ts`; `msgOpenings` and `reapOpenings`.
- `SIB-3` opens its case by the service door with its own token (the route allows three an hour and the token is only
  in the mail).
- The door allowlist's 22 lines for the doors the new tests call are closed.
- `CF-MKF-2` is judged by the fill triggers and by no delete; `CF-REDLAW-6`'s list gained `gh-read.ts`.
- Contract 16 left the task (ruling 1).
- Scratch copies under `/tmp/ethio-scratch/cursor-stage3-x2/`, the operator's to remove.
