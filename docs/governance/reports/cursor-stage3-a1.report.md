# Stage 3, Cursor's task a1: the notice control data and its doors — report
Base: dev 5cd047230 · Final commit: ff41c5de5 · Brief: docs/governance/briefs/cursor-stage3-a1.md (sha256 85af8c4fbc3f824464e09d43fdfcc081c64e711af2f360485300e8c44fe5920c) · Ruling: docs/governance/briefs/cursor-stage3-a1-ruling-1.md (sha256 ab76aa3048599beba61e4ebe2e9b440c7ebda5895f9b2ce82ef20793a03efbc7)
Review: READY · 0 BLOCKER · 0 MAJOR · 4 MINOR · on ff41c5d · tree 818d508247f9ed04f9e2722aec2ea3ad69455731

CI at the base: dev 5cd047230 was SUCCESS (run 49462179096, completed 2026-12-15T04:31:56Z; read twice, the commit of `ci-status.md` equals the base). CI on this pull request's last code commit: see §11.

## 1. Done / not done, by part and step

Done, in order:

- Chat 1 (the stop, `docs/governance/reports/cursor-stage3-a1.stop-1.md`): steps 0 to 3. The four migration files with the lists the census demands (`2ae06921a`), the stop report (`536a25d64`). Written and proven by `bun run db:proof`, not applied by me.
- The supervisor's ruling 1, saved byte for byte (`6bb31de48`, sha256 equal to the carrier's: ab76aa30…efc7). It records that the four files are on ethio-staging and read back, answers the six questions and accepts the six departures.
- Step 4 (`c61f9d992`): the supervisor's client-types patch applied by `git apply`, in its own commit, never committed as a file. It adds 54 lines to `src/integrations/supabase/types.ts` (the new columns of `notice_events` and `notice_event_channels`, the ten new functions, and `legal_settings.message_keep_months`, which the ruling says rides here, DEC-698). `git diff --numstat 5cd047230..HEAD -- src/integrations/supabase/types.ts` is 54 added, 0 removed.
- Step 5 (`7620a6bff`): `e2e/notice-control.spec.ts` (NCT-1 to NCT-7), its helper `e2e/helpers/notice-panel-paths.ts` (a new file; no existing helper changed), its line in the `admin-screening` area of `scripts/e2e-select.ts` with SEL-7 in `scripts/e2e-select.test.ts`, and the nine `grant-without-caller` lines leaving `scripts/doors/check-doors-allowlist.txt` in the same commit (the file equals the base again). NCT-1 to NCT-7 ran in both projects, retries 0 (§5). The owed run, `e2e/notifications-core.spec.ts` whole, both projects, retries 0: 20 passed (§5).
- Step 6: the guide `docs/features/notifications-core.md` (`ab5627df8`); the two first-download ceilings (`33b7fdefb`, §10 Departure 7); `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2`, `bun run checks` (twice, whole), `check-go --at 5cd047230`, `bun run db:proof --fresh` on the final tree.
- Step 8 (`ff41c5de5`): the self-review's one fix, the six `test.setTimeout` raises removed from the spec (§13 and the review below).
- Step 9: `gh pr ready 226` first, then one push of `cursor/stage3-a1` (`536a25d64..9f6aad588`, which carries this report's first commit above the code commit `ff41c5de5`). Step 10: `gh pr checks 226 --watch --interval 60`; every check is green (§11). No code commit followed the push.

Not done and not mine: the apply on ethio-prod (the operator's, after the merge, §10 "Operator's steps"); the pull request is never merged by me; the notice screens (LS3A) and the sender (a2) follow.

## 2. Files changed

`git diff --name-only 5cd047230` at the last code commit (23 files; this report is added by its own commit):

```
docs/features/notifications-core.md
docs/governance/briefs/cursor-stage3-a1-ruling-1.md
docs/governance/briefs/cursor-stage3-a1.md
docs/governance/reports/cursor-stage3-a1.stop-1.md
e2e/helpers/notice-panel-paths.ts
e2e/notice-control.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/screening-hooks.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/public-surface-allowlist.txt
scripts/route-budgets.mjs
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261215080100_77c7a3cd-a5b7-4ab5-a121-634fed63c62f.sql
supabase/migrations/20261215080200_5591262e-d41a-47e9-8dd4-a0c153b739a4.sql
supabase/migrations/20261215080300_fa56ab9d-56c0-49e1-8aab-c49ba3a48e70.sql
supabase/migrations/20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql
```

`git diff --stat 5cd047230..HEAD | tail -n 1`: 23 files changed, 3810 insertions(+), 28 deletions(-). New files, proven by `git ls-files --error-unmatch`: `e2e/helpers/notice-panel-paths.ts` (418 lines), `e2e/notice-control.spec.ts` (571 lines), the two briefs and the four migrations. `roadmap.md`: line 3 only (`git diff 5cd047230..HEAD -- roadmap.md` is the one line). No i18n or locales file is in the list (`git diff --name-only 5cd047230..HEAD | rg -i "i18n|locales"` prints no match). `scripts/doors/check-doors-allowlist.txt` is not in the list: its nine lines were added at the stop and left in the spec's commit, so it equals the base. `git diff --stat 2ae06921a..HEAD -- supabase scripts/doors src/lib src/features` is the one file `scripts/doors/check-doors-allowlist.txt` (9 deletions): the migrations, the manifest and the generated maps have not changed since the stop commit.

## 3. Behaviour contract — answer tables before → after

Nothing an existing route, door or screen answers changes. The audience doors (`my_notices`, `my_notices_unseen`, `my_notices_seen`), `admin_screening_notices` and `notices_staff_scope` are untouched. The two redeclared functions change as follows (the diffs are in the stop report's self-review, point 2).

| Thing | At 5cd047230 | After |
| --- | --- | --- |
| `notify_emit(...)` for an event whose `enabled` is false | writes the notice and its outbox rows | answers NULL straight after the event's row is read, writes nothing (a notice already written stays in its panel) |
| `notify_emit(...)` channel loop | the event's channel rows whose channel is enabled | the event's channel rows that are enabled whose channel is enabled |
| `notify_emit(...)` staff branch | an outbox row for every holder | none for a holder whose `notification_prefs -> 'staff' ->> <channel>` is the text `false` |
| `notice_facts_ok(jsonb)` | the b10 keys | four more keys: `conversation`, `question`, `case`, `shop` |
| `notice_events` | event, audience, resource, action, hourly cap | + `grp`, `priority`, `panel`, `enabled` (default true), `locked` (default false), four CHECKs; the eight events hold contract 1's values, every event enabled |
| `notice_event_channels` | event, channel | + `enabled` (default true); every row enabled |
| `notice_seen.audience` CHECK | `member`, `staff` | `member`, `staff`, `account`, `selling`, `admin` |
| `profiles.notification_prefs` | written by no door | written by `my_notice_pref_set` for the caller's own row only |

The nine new doors (the guide's three door sections hold each answer key by key):

| Door | Class | Answer | Refusals |
| --- | --- | --- | --- |
| `my_unseen()` | signed-in reader | `{panels: {account: {notices}, selling: {notices}, admin: {notices} or null}}`, each count at most 100 | `notSignedIn` |
| `my_panel_notices(p_panel, p_group, p_limit, p_before)` | signed-in reader | `{items, next, unseen}`; item `{id, event, group, priority, facts, country, created_at, seen, listing}` | `badValue`, `notSignedIn` |
| `my_panel_seen(p_panel)` | owner, dial `notice_seen` | `{seen_at}` | `badValue`, `notSignedIn` |
| `my_notice_prefs()` | signed-in reader | `{events: [{event, group, priority, panel, channels: [{channel, on, may_mute}]}], staff: {channels} or null}` | `notSignedIn` |
| `my_notice_pref_set(p_event, p_channel, p_on)` | owner, dial `notice_pref` (60 per 3600 s) | `{event, channel, on}` | `badValue`, `notEditable`, `notSignedIn` |
| `admin_notice_matrix()` | staff reader, `services:view`, global | `{channels: [...], events: [...]}` | the shell's `permissionDenied` |
| `admin_notice_event_set(p_event, p_enabled, p_priority)` | staff, `services:manage`, step-up `row`, dial `staff_config` | `{event, enabled, priority}`; audit `notices.event_set` | `badValue`, `nothingChanged`, `notEditable` |
| `admin_notice_event_channel_set(p_event, p_channel, p_enabled)` | the same | `{event, channel, enabled}`; audit `notices.event_channel_set` | `badValue`, `nothingChanged` |
| `admin_notice_channel_set(p_channel, p_enabled)` | the same | `{channel, enabled}`; audit `notices.channel_set` | `badValue`, `nothingChanged` |

Client files: `src/lib/door-codes.generated.ts` (+9 lines) and `src/features/permissions/door-permissions.generated.ts` (+4 lines) are written by `bun scripts/doors/door-types.ts` from the manifest. `src/integrations/supabase/types.ts` is type-only. First-download: §10 Departure 7.

## 4. Censuses

The brief's STEP 1 census is in the stop report (`docs/governance/reports/cursor-stage3-a1.stop-1.md`, "STEP 1 — the census", each item by its key word, commands run on the base). Run again in this chat, on the final tree:

- Stale anchors: `git fetch origin dev main ci-evidence` at the end of the work, `origin/dev` is `5cd047230` and `git diff --name-only 5cd047230..origin/dev` is empty: nothing moved under the lane.
- Lists a new name must join (the new ids, the nine doors, the new spec): `rg -l "NCT-[0-9]" --glob '!docs/**' .` names `e2e/notice-control.spec.ts` and `e2e/helpers/notice-panel-paths.ts` only; `rg -l "notice-control" --glob '!docs/**' --glob '!roadmap.md' .` names `scripts/e2e-select.ts`, `scripts/e2e-select.test.ts` and the helper; the nine doors are named in code (outside migrations and `scripts/doors/**`) only in the spec, the helper, the generated maps, `types.ts`, `screening-hooks.txt`, `door-rows-allowlist.txt`, `acceptance-doors-allowlist.txt` and `public-surface-allowlist.txt`: no file under `src/` names one by a string literal, so no door words are owed (`no-new-string`). The `grant-without-caller` lines naming the nine in `scripts/doors/check-doors-allowlist.txt`: `rg -c "my_unseen|my_panel_|my_notice_pref|admin_notice_" scripts/doors/check-doors-allowlist.txt` prints no match.
- Banned patterns over the spec, the helper and the selector test: `rg` for `.first()`, `waitForTimeout`, `test.only`, `as unknown as`, `: any`, `as any`, `@ts-expect-error`, `@ts-ignore`, a non-null `!`, `'ET'`, `'am'`, `'en'`, `ETB`, `coalesce`, `fetch(`, a hex or `rgb(` colour: no match. `?? ` defaults: one, `e2e/notice-control.spec.ts:529` `expect(refused.error ?? "", …).toMatch(PERMISSION)` in an assertion on a refusal's text (an empty text fails the match; no identity, geography or screening path). `setTimeout`: six raises found and removed (§5, §13).
- Secrets: the whole added text of `git diff 5cd047230..HEAD -U0` read for `secret|token|passw|api[_-]?key|bearer|service_role|eyJ|sk_|BEGIN|AKIA|ghp_|xox`: the hits are the role name `service_role` in GRANT lines and prose naming "no new secret"; no key-shaped value. gitleaks itself is NOT RUN here (§12).
- K4: `rg -n "'(am|en|ET|ER)'|\"ETB\"|'en-US'" supabase/migrations/2026121508*.sql e2e/notice-control.spec.ts e2e/helpers/notice-panel-paths.ts` finds none.

## 5. Tests

Ids added: NCT-1 to NCT-7 (`e2e/notice-control.spec.ts`), SEL-7 (`scripts/e2e-select.test.ts`: a screening-worker file or a migration of the area selects the new spec, and a change to the spec selects itself). Changed or re-pointed: none; no assertion of an existing test changed shape.

| id | what it proves (on scratch rows, through the doors) |
| --- | --- |
| NCT-1 | a person's refusal counts one more under `selling`, none more under `account`, `admin` null; `my_panel_seen('selling')` makes it 0 and leaves the member's mark as it was (a member mark older than the notice is made first); marks are `["member", "selling"]` |
| NCT-2 | the item's `group` `ads`, `priority` `important`, the ad's own title, `country` null; the account panel does not hold it; group `ads` keeps it, `account` drops it; a bad panel, a bad group, limit 0 and 51 and another member's notice as `p_before` each `badValue` |
| NCT-3 | in a scratch market with the switch on, a held ad: a scoped `screening:decide` holder reads `staff.severe_hold` with the market's country, counted under `admin` as one more than before, marked seen; the seller's `listing.held` is the control; a member's admin list is empty |
| NCT-4 | a member's settings (the five member events with contract 1's group, priority and panel, no channel while email is off, `staff` null); the fixed row `notEditable`, an unknown event, an unknown channel and the staff word each `badValue`, the column `{}` after each; a staff holder's switch stored then removed |
| NCT-5 | the matrix of a `services:view` holder (each events-file event once with contract 1's values, `email` off, each channel row `{email, enabled, may_mute: false}`); a member and a plain staff user `permissionDenied`; a `services:manage` holder after the step-up: `notEditable`, four `badValue`, three `nothingChanged`, the matrix unchanged, the audit count unchanged; a `services:view` holder alone refused each setter |
| NCT-6 | deny: member A's list never holds member B's notice (both ways, in every panel), each control door `permissionDenied` for a member with positive controls on the member doors, a visitor refused all nine with `permission denied` and null data |
| NCT-7 | the stored rows of `notice_events` (group, priority, panel, lock equal contract 1; the panel fits the audience) and every `notice_event_channels` row enabled |

Red-first: none owed (no defect is fixed). Sensitivity rests on the tests' own positive controls (the seller's `listing.held`, `notEditable` reaching the setter, a member's `permissionDenied`, a manager reaching each refusal past the gate) and on the shape guards, which fail by the door's name when a key is added or lost. I ran no mutant of a door body against the browser tests; the migration files' own proofs were mutated at the stop (17 proof-block mutants, all `db:proof FAIL`).

Browser runs, both projects (`mobile-360`, `desktop-1280`), retries 0 (`E2E_RETRIES=0 bun run e2e:local -- e2e/notice-control.spec.ts --grep "NCT-"`), against ethio-staging with the E2E values set (names only checked):

- Final tree: `14 passed (1.1m)` (`/tmp/ethio-scratch/cursor-stage3-a1/runs/nct-run-2.log`), each test 0.3 to 12.3 s against the 60 s default; the first run, before the review fix, also `14 passed (1.2m)` (`nct-run-1.log`). `[ssr-error]` lines in either log: none (`rg -c "ssr-error"` finds no match).
- The owed run: `e2e/notifications-core.spec.ts` whole, both projects, retries 0: `20 passed (1.9m)` (`ntc-owed-run.log`).
- The J-audit (e2e changed): J1 every fixture is a scratch row made by the existing helpers (fresh sellers, `scratchStaffer` and `scopedStaffer` scratch roles, a scratch market from `openPipelineMarket`, ads from `seedAd` and `heldAd`); the spec writes only through the doors and the helpers, and the helper file's service-role calls (`prefsColumnOf`, `seenMarksOf`, `noticeIdsOf`, `controlAuditCount`) only read; J2 not applicable (no sweep, no catalogue key); J3 every ad, seller, role and market is reaped in `afterEach` by `reapScreening` (a hook that survives a timeout), `freshMember` accounts by the teardown sweep, no real reference row is edited (the setters are called only past a refusing gate or with a value as it stands, after an assertion that the value stands), and the one residue is the scratch markets' staff notices (INC-1589), read as a difference; J4 counts and lists are read by the door's own shape guard or by DB truth (`seenMarksOf`, `prefsColumnOf`, `controlAuditCount`, NCT-7's table reads); J5 not applicable (no locators, no page); J6 every list assertion reads the test's own ad by the fact `listing` (`aboutAd`), and counts are differences from before or 0 after a mark; J7 each fact is seeded before it is read; J8 no `@global-state` test added; J9 no pooled identity, no auth state mutated; cleanup survives a timeout (`afterEach(reapScreening)`).

Unit and laws, on the final tree `ff41c5de5`: `bunx vitest run scripts --maxWorkers=2`: `Test Files  205 passed (205)`, `Tests  1226 passed | 1 skipped (1227)`, `Duration  247.08s`. `bun run lint`: exit 0 (`eslint . --max-warnings 0`). `bun run typecheck`: exit 0 on the final tree (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`, `final-typecheck.log`).

THE CHECKS (`bun run checks`, whole, twice). Run 1, tree `ab5627df8`: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 981s`; its bundle step reported two NEAR pages, which is why `33b7fdefb` exists. Run 2, tree `33b7fdefb`, after the ceilings: fast line `checks (fast): 27 PASS · 0 FAIL · 890s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow …`, last line `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 985s` with `bundle-budget › the NEAR band (R4)` reading `0 NEAR`. The 28 NOT RUN, each with its reason, are in §12. The review fix `ff41c5de5` came after run 2, changes only the spec, and was followed by the checks it can affect (rule 00 step 8): prettier, eslint and typecheck on it, `bunx vitest run scripts/e2e-select.test.ts scripts/conformance/e2e-helpers.test.ts scripts/conformance/e2e-spec-size.test.ts scripts/conformance/door-answers.test.ts` (4 files, 53 tests passed), the whole scripts suite above, and the NCT ids by `--grep` in both projects; the gate was not run a third time.

`bash scripts/check-migrations.sh` and `bun scripts/doors/check-doors.ts`, `door-types.ts --check`: part of runs 1 and 2 (`migration-lint › Run migration guard` PASS, `Door guard self-test and static check` PASS); the four migration files have not changed since the stop.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "refusedByPerson|reviewerRefusedAd" e2e`; `rg -n "^function (keysOf|text|listingOf|factsOf)" e2e/helpers`; `rg -n "my_notices_unseen|notice_panel_unseen" supabase/migrations`; `rg -n "grp|priority|panel" scripts/conformance/notice-events.ts scripts/notices/events.txt`; `rg -n "locked" supabase/migrations/2026121508*.sql`.

1. `e2e/notifications-core.spec.ts:101` — `refusedByPerson`, a function inside the sibling spec that makes the same fixture (an ad a person refused) as `reviewerRefusedAd` (`e2e/helpers/notice-panel-paths.ts:365`). CF-HELPERS-1 refuses a spec declaring a function named like a helper's export, so the helper took another name. The sibling spec is outside this lane's scope. Left: one place for the fixture is a follow-up (the sibling could import `reviewerRefusedAd`).
2. `e2e/helpers/notice-paths.ts:62,68,73,81` — the readers' private guards `keysOf`, `text`, `factsOf`, `listingOf`; the same guards exist again in `e2e/helpers/notice-panel-paths.ts:41,48,171` (`keysOf`, `text`, `listingOf`, with `fail`, `flag`, `whole`, `listOf`, `objectIn`). The brief forbids a change to an existing helper, and `notice-paths.ts` does not export them. Left: export them from one place when the two helper files are next opened.
3. The audience doors `my_notices_unseen`, `my_notices` and `my_notices_seen` (`supabase/migrations/20261212010900_ef4b15a2-a3b3-4d37-b9e2-864ca97fcb40.sql`) count and mark by the audience words; the panel doors count through `notice_panel_unseen` (`supabase/migrations/20261215080200_5591262e-d41a-47e9-8dd4-a0c153b739a4.sql:50`). Two countings until phase 1's Cursor task retires the first (the brief's roadmap text). Not changed.
4. `scripts/notices/events.txt` and CF-NTC-1 (`scripts/conformance/notice-events.ts`) compare four columns of `notice_events` and say nothing of the five control columns, so a later migration can change an event's group, priority, panel or lock with no census line. Outside this brief's scope; raised in §13.
5. `notice_events.locked` is judged only by `admin_notice_event_set` (`supabase/migrations/20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql`); the guide says where the lock holds (ruling 1, item 3).

## 7. Allowlists and guards

Counts before → after, from `git diff --numstat 5cd047230..HEAD`:

| List | Before → after | Lines |
| --- | --- | --- |
| `scripts/doors/manifest.txt` | +9 | the nine doors |
| `scripts/public-surface-allowlist.txt` | +9 | one per door, each with its reason |
| `scripts/acceptance-doors-allowlist.txt` | +5 | the three setters and the two owner doors |
| `scripts/conformance/screening-hooks.txt` | +2 | `door#my_panel_seen(text)` and `door#my_notice_pref_set(text,text,boolean)`, each `no-content`: they store no person's text |
| `scripts/conformance/door-rows-allowlist.txt` | +1 | `delegates`, for `my_unseen` (CFDR-1; Departure 2) |
| `scripts/doors/permission-register.txt` | 3 lines changed | `notice_channels`, `notice_event_channels`, `notice_events` from owner `none` to `services` |
| `scripts/doors/check-doors-allowlist.txt` | 0 → 0 | nine `grant-without-caller` lines added at the stop (`until 2026-12-31`), removed in the spec's commit; the file equals the base |
| `scripts/route-budgets.mjs` | 2 lines changed | the two ceilings, Departure 7 |
| generated maps | +9 and +4 | by `bun scripts/doors/door-types.ts`; `--check` says "the generated files match the manifest" |

Guard self-tests run: `check-doors` self-test (36 finding kinds fired on their planted fixtures) and the static check (284 manifest lines reconcile) at the stop; the gate's `Door guard self-test and static check` PASS in runs 1 and 2; CF-HELPERS-1 fired on the first form of the helper (a spec function named like a helper export) and was answered by the rename; CF-DOOR-1 (`scripts/conformance/door-answers.test.ts`, every shell-door answer read) and CF-BRANCH-1 (no conditional-valued matcher) pass on the spec inside the whole scripts suite of §5.

## 8. Strings

None. The brief's FLAGS hold `no-new-string`: no `t(` key is touched and no file under `src/` but the two generated maps and `types.ts` is changed. Proven by: `git diff --name-only 5cd047230..HEAD | rg -i "i18n|locales"` prints no match, and the gate's `i18n-usage-map › The build's map equals a fresh generation` PASS in runs 1 and 2. The nine doors owe no words until a screen names them (`scripts/conformance/door-words.ts`): LS3A's.

## 9. Migrations

Four files, written and proven at the stop, applied by the operator on ethio-staging before this task's push (ruling 1, item 1: "applied whole by the operator's paste, in file order, 15 Dec" and read back, marks and every body's md5). They have not changed since `2ae06921a`. sha256 recomputed in this chat by `sha256sum`:

| File | sha256 | Mark | Pairing |
| --- | --- | --- | --- |
| `20261215080100_77c7a3cd-a5b7-4ab5-a121-634fed63c62f.sql` | 5502e43ca295c6816e5a4f7785bd0b89759899272045963ca4f10044c2061092 | 20261215100000 | `apply 77c7a3cd → expect mark 20261215100000` |
| `20261215080200_5591262e-d41a-47e9-8dd4-a0c153b739a4.sql` | 6b43104d6dd81a0fb841d1bc97f07d01c1ab24e05f3ec9a30aa8bf7b30ff5ec0 | 20261215100100 | `apply 5591262e → expect mark 20261215100100` |
| `20261215080300_fa56ab9d-56c0-49e1-8aab-c49ba3a48e70.sql` | 395ffab0b3212c998f3e02b6f2103348558d8eb590ac4f46f4166c9e10808e49 | 20261215100200 | `apply fa56ab9d → expect mark 20261215100200` |
| `20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql` | ff7cb705385c23a54b5064b0345e0ee954d6e4bf854955ec31b56bffea6ef804 | 20261215100300 | `apply 2111bc95 → expect mark 20261215100300` |

`bun run db:proof --fresh` on the final tree (HEAD `ff41c5de5`), both passes (`/tmp/ethio-scratch/cursor-stage3-a1/runs/final-db-proof.log`); the last line:

`db:proof PASS (production-shaped) — applied 681/681, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (152 write doors), CLI 2.120.0, cold, 105 s`

and the cold pass before it: `db:proof PASS — applied 681/681, acceptance check OK (152 write doors), CLI 2.120.0, cold, 104 s`. The stack was stopped after (`bun run db:proof --stop`).

## 10. Departures

From the stop, accepted by ruling 1 item 8 ("DEPARTURES 1 to 6: accepted as named"):

1. A service-only helper `notice_panel_unseen(uuid, text)` (the one counting both panel doors use).
2. `scripts/conformance/door-rows-allowlist.txt`: one `delegates` line for `my_unseen` (CFDR-1).
3. `scripts/doors/check-doors-allowlist.txt`: nine `grant-without-caller` lines at the stop; removed in step 5 as the brief says.
4. The three setters' audit rows carry a `before` object (names and booleans only), as `admin_set_ai_day_budget`'s row does.
5. `check-go` runs with `--at 5cd047230`, as the ruling says: output below, "[check-go] no finding".
6. File 1's proof (a) reads the eight real events' values, rows that the file itself writes in the same statement block.

New in this chat:

7. `scripts/route-budgets.mjs` — two ceilings, a mechanical edit the first-download guard demands as a consequence of the turn's own change (the brief's SCOPE: "a mechanical edit a standing conformance guard demands as a consequence of the turn's own change is in scope wherever it falls, byte for byte, named under Departures"), in its own commit `33b7fdefb`, DEC-296's form, the cause written on each line. The brief's first-download line reads "none expected (no client file but types)"; the stop report had already said the two generated door maps under `src/` are client files and that any growth would be named here, chunk by chunk. Measured (gzip, `scripts/check-bundle-size.mjs`'s own closure rule; a base copy of `5cd047230` under `/tmp/ethio-scratch/cursor-stage3-a1/base/` built with `bun run build`, the lockfile unchanged; each page's closure read by a scratch script, `page-size.mjs`, beside it):
   - The one chunk with a cause: `use-may-call.js` +24 B gzipped (2512 → 2536): the four new `admin_notice_*` lines of `DOOR_PERMISSIONS` (`src/features/permissions/door-permissions.generated.ts:98-101`), which `src/features/permissions/use-may-call.ts` reads and every admin page carries. `door-codes.generated.ts` is a type (`DoorCodeMap`) and `types.ts` is type-only: nothing of them reaches a bundle.
   - Every other chunk of the two pages' closures moved by 14 B or less up or down (their importers' hashed file names; the gate's own build of the base and my rebuild of the base differ by 0.1 KiB on seven pages).
   - All 66 pages, final tree's production build against the base build: the change is between −12 B and +32 B a page (48 pages up, 18 down); the largest are `/admin/listings_/$listingId_/edit` +32 B, `/admin/images` +30 B, `/admin/locations` +30 B.
   - The two pages inside DEC-296's 0.3 KiB band: `/admin/categories` (base 373.612 KiB; tree builds 373.666, 373.679 and 373.628) and `/admin/translations_/$lang` (base 335.576; tree builds 335.614, 335.633 and 335.583). Raised by `ceilingForLocal(373.679)` = 375 and `ceilingForLocal(335.633)` = 337, from the larger of the first two tree builds; a third build read lower, so the second raise is a margin inside build noise. `/admin/categories` already sat inside the band locally at the base (373.612 + 0.1 against 374).
   - After: `node scripts/check-bundle-size.mjs` exits 0, "Bundle budget OK.", `373.6 / 375 KiB /admin/categories`, `335.6 / 337 KiB /admin/translations_/$lang`; the gate's `the NEAR band (R4)` reads `0 NEAR`; the entry's and the stylesheet's lines are unchanged. CI's bundle-budget job judges.
8. The helper's fixture is named `reviewerRefusedAd`, not `refusedByPerson` (CF-HELPERS-1, §6 item 1).
9. The guide `docs/features/notifications-core.md` also changes the three table rows and the intro that the control data touch; `git diff --numstat 5cd047230..HEAD -- docs/features/notifications-core.md` is 162 added and 22 removed lines: the 22 are the intro, bullet and table rows the control data update, and the existing tables that prettier re-aligned around the wider columns.
10. Ruling 1 followed as ruled: item 2 (a switched-off event's notices stay: one sentence in the guide), item 3 (the guide names the setter as where the lock holds, and that the service role and a migration are not bound; the CHECK is filed for a2, §13), items 4 to 7 (nothing to build), item 9 (the patch applied by `git apply`, its own commit; `types.ts` equals the generated file as the ruling says, prettier-clean).

`check-go` (STEP 6): `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-a1.md --at 5cd047230` printed `[check-go] at 5cd047230bc8e078220fe7e4c8fc9a75225f7ce8 (--at 5cd047230): …` and `[check-go] no finding`.

Operator's steps (after the merge, "Create a merge commit"):

1. ethio-prod: the Apply migrations workflow, the four files in the order of §9 (each `apply <fragment> → expect mark <declared value>`). ethio-staging already holds them (ruling 1).
2. No Publish is needed: the task changes no screen and no string.
3. Nothing else: no new secret, no new setting, no new package, no new dial in `src/lib/dials.ts` (`notice_pref` is a `rate_dials` row, like `notice_seen`).

## 11. CI

Base: `git show origin/ci-evidence:docs/tracking/ci-status.md | head -6`: Commit `5cd047230bc8e078220fe7e4c8fc9a75225f7ce8`, Conclusion SUCCESS, Completed 2026-12-15T04:31:56Z, Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/49462179096; the reported commit equals the base (two-step check passed). `guards-last-failure.md` at the root names the same run and says "No failed build/guard jobs in this run."

The branch's earlier run, on the stop's push `536a25d64`: run 49502345121, FAILURE (`branches/cursor/stage3-a1/ci-status.md`; completed 2026-12-15T09:10:53Z). Its `guards-last-failure.md` names one job, `e2e-preflight`, with `STAGING BEHIND: apply 20261215080400_…sql to ethio-staging before E2E can pass`; its `e2e-last-failure.md` says "ran no lanes — a draft pull request". Class (a) of rule 40, expected after a MIGRATION stop; the operator applied the four files afterwards (ruling 1), and my browser runs against ethio-staging called the new doors, so the preflight is green on this push. The browser lanes did not run on that draft; the pull request is marked ready before the push so they run on this one. No red of an earlier turn was left to fix.

Flake ledger (read whole, 1577 lines, from `origin/ci-evidence`): no line names `notice-control.spec.ts` or `notifications-core.spec.ts`. Three tests have three or more lines in the last seven days (OFF-1 five, PR-23 four, AG-1 three); not mine, raised in §13.

This pull request's own run, https://github.com/tesfayekb/ethio-marketplace/actions/runs/49529676546, on `9f6aad58894709c1ca87669bf87c515c9cde382b`: the one push carried the last code commit `ff41c5de5` and, above it, the report-only commit `9f6aad588` (the report's `Review:` line names the tree of `ff41c5d`, which `9f6aad588` leaves as it was). `git show origin/ci-evidence:docs/tracking/branches/cursor/stage3-a1/ci-status.md | head -6` after the run:

```
- Commit: `9f6aad58894709c1ca87669bf87c515c9cde382b` (short `9f6aad5`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-15T11:47:38Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49529676546
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0455187e2536… (0 read)
```

The two-step check: the conclusion is SUCCESS, and the reported commit equals `origin/cursor/stage3-a1` and my HEAD at the read. The branch's `e2e-last-failure.md`: "last E2E run 49529676546 passed".

`gh pr checks 226`, once the watch ended (`/tmp/ethio-scratch/cursor-stage3-a1/runs/pr-checks-final.txt`): 45 pass, 0 fail, 2 skipping. The two skipping are `Promote to main (fast-forward on green)`, which runs only on `dev`, and `Lovable branch guard (DEC-413)`, a `pull_request_target` job skipped for a cursor branch as it was on the earlier runs. Passing, among them: `Build, typecheck, lint` (2m30s), `Component tests` (11m54s), `First-paint bundle budget (gzipped ceiling)` (23s: CI's own judge accepts the two raised ceilings of §10 Departure 7), `E2E preflight (migration parity, staging)` (17s: staging holds the four marks), `Migration linter (with self-test)` (1m9s), `Gitleaks secrets scan`, `Dependency vulnerability audit`, `Semgrep OSS`, `Hardcoded string scan`, `i18n used-on map is fresh`, `E2E (Playwright, ethio-staging)` (the merged verdict) and all 20 `E2E lanes / Lane …` jobs (the 16 numbered lanes, smoke, email, repeat and webkit). No red, so nothing was classified, fixed or re-run; no `gh run rerun` was used.

## 12. Limits

- `bun run checks` NOT RUN lines (28, each with the reason the gate printed): `scope` ×2 and `lovable-guard-ran` ×1 and `e2e` ×6 (verdict, artifact downloads and the merged report) and `promote` ×4 (they read the Actions API or push `main`; GitHub-only, CF-DOCS-1…10 and CF-GUARDRAN-1… are their local proof); `Workflow lint (actionlint)` and `Secrets scan (gitleaks)` (the pinned binaries are linux/x64, this machine is darwin/arm64); the `Install dependencies` steps of `build-and-check`, `component-tests`, `changed-tests`, `i18n-usage-map`, `bundle-budget` (installed already; a package change is its own turn) and of `e2e-preflight`, with the preflight's cache, parity and cache-hit steps (they compare migrations with ethio-staging through credentials the script never holds); `dependency-audit › Install dependencies` and `Audit` (the advisory service is not reachable from here); `semgrep › Upload SARIF` and its warning (GitHub-only).
- Not proven locally, so CI proves (each green in the run of §11): gitleaks and the dependency audit; the merged E2E verdict; the whole browser suite on CI's temporary backend in the 16 numbered lanes, smoke, email, webkit and repeat; CI's own bundle-budget job on the two raised ceilings (my numbers are from local builds, which read about 0.1 KiB under CI). I did not read the lanes' job logs, so which lane ran `notice-control.spec.ts`, and what the repeat lane repeated, is not stated here.
- Browser runs used ethio-staging, not CI's backend; no webkit project (no `@webkit` test is added).
- No mutant of a door body was run against the browser tests (§5); the tests' sensitivity rests on their positive controls.
- The setters' effects, the emit's obedience to the switches and a mutable setting are proven by the migration files' own proofs on scratch rows, not by a browser test: the events and the channel `email` are real reference rows (G27), and no test switches one.
- Logs read: `ci-status.md` (root and the branch's), `guards-last-failure.md` (root and the branch's), `e2e-last-failure.md` of the branch, `flake-ledger.md`. Logs not read: the root's `e2e-last-failure.md` and the raw job logs of run 49502345121 (the evidence files carried the failure's body).
- The Supabase types file was not regenerated by me: the supervisor's patch was applied as given.

## 13. Findings

1. `notice_events.locked` has no CHECK tying it to `enabled`: the service role or a migration can switch a locked event off (`supabase/migrations/20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql`, `admin_notice_event_set` is the only judge). Ruling 1 item 3: filed for task a2, which writes these tables next; the guide says where the lock holds. Raised, not fixed (outside scope).
2. A brief that adds a staff door adds a line to `DOOR_PERMISSIONS` (`src/features/permissions/door-permissions.generated.ts:98-101`), a client file every admin page carries; the four lines cost 24 B gzipped and put two pages inside the NEAR band (`scripts/route-budgets.mjs:54`, `:116`), `/admin/categories` having been inside it at the base already. A later door brief should not write "none expected" for its first-download line (§10 Departure 7). Fixed here by the two ceilings.
3. `scripts/conformance/notice-events.ts` (CF-NTC-1) and `scripts/notices/events.txt` do not census `grp`, `priority`, `panel`, `enabled` or `locked` (K2 item 4): a later migration can change an event's group or lock unseen. NCT-7 now reads them for the eight events at the browser level; the file-level census is a follow-up.
4. Three tests have three or more flake lines in seven days in `flake-ledger.md`: `offline.spec.ts › OFF-1` (5), `posting-routes.spec.ts › PR-23` (4), `admin-guides.spec.ts › AG-1` (3). `docs/tracking/incidental-findings.md` holds INC-1382 for AG-1; I found no flake incident naming OFF-1 or PR-23 (its hits are the offline defect INC-1286 and an unrelated expiry defect at `:3112`). Not mine; for the supervisor to plan.
5. The self-review found and I fixed one MINOR: six `test.setTimeout(120_000|180_000)` raises in the spec with no cause (rule 20: a timeout is never raised without a named cause); measured 0.3 to 12.3 s against the 60 s default; removed in `ff41c5de5`, the spec re-run 14 of 14.
6. The review's standing MINORs: (1) `locked` holds only in the door (item 1); (2) the audience doors and `notice_panel_unseen` are two countings until phase 1 (K2 item 3); (3) file 1's proof (a) reads the eight real events' rows that the file itself writes (Departure 6, accepted); (4) the readers' private guards exist twice (K2 item 2).

## 14. Records

DEC — none.
INC — The control data's lock holds only in `admin_notice_event_set`: no CHECK or trigger ties `notice_events.locked` to `enabled`, so the service role or a migration can switch a locked event off; filed for task a2 (Stage 3 a1 ruling 1, item 3).
slip — A brief that adds a staff door expected "none" for first-download; the generated `DOOR_PERMISSIONS` map is a client file every admin page carries, and four lines cost 24 B gzipped and moved `/admin/categories` and `/admin/translations_/$lang` into DEC-296's NEAR band (their ceilings 374 → 375 and 336 → 337).
register row — the register row's new text "telling a person or staff about an event" → `notify_emit` with the event's control data and switches → the notice census
register row — a new register row "switching a notice event or channel" → `admin_notice_event_set`, `admin_notice_event_channel_set`, `admin_notice_channel_set` → the permission register and the door manifest → exceptions: none
changelog — Stage 3 a1: the notice control data (group, priority, panel, switches, lock), the panel doors, a person's notice settings and the control page's doors; the emit obeys the switches
roadmap — Stage 3, phase 0, a1 (the notice control data and its doors): done; LS3A (the screens) and a2 (the sender) follow. Owed by phase 1's Cursor task: retire `my_notices`, `my_notices_unseen` and `my_notices_seen` once no screen calls them, and fold the `member` and `staff` marks of `notice_seen` into the panels' marks

## Ruling 2

Ruling 2 (`docs/governance/briefs/cursor-stage3-a1-ruling-2.md`, saved by scripted copy, sha256 `550b5f6d1f37eb18a91c8fe87efea7f80ae1e537f82d018b20b09e84daa28d66`, equal to the carrier's) is done in one commit on `cursor/stage3-a1` at its base 5efb98725, titled `cursor-stage3-a1 ruling 2: the budget lines as dev 018a4a6f8 holds them`: `scripts/route-budgets.mjs` was written from `git show 018a4a6f8:scripts/route-budgets.mjs` and `shasum -a 256 scripts/route-budgets.mjs` then reads `cb9c48b53401d70326f5691c1b008b07263cea69b21f7699b030e13fbe700203  scripts/route-budgets.mjs`, the value the ruling states. Against the branch's earlier file the change is larger than the two lines (`/admin/categories` 375, `/admin/translations_/$lang` 337, whose values are unchanged), because dev's file also holds the ceiling lines dev gained after the base 5cd047230 (Lovable LWORDS, ruling 2, among them); the ruling makes the file equal to dev's, so the whole file is dev's. The check, `bunx vitest run scripts/route-budgets.test.ts`: 1 file, 3 tests passed; nothing else was run, as the ruling says. The commit's own id cannot stand inside its own text, so it is given in the chat that ended the turn, and the id written here is the commit the file comes from: 018a4a6f8 (dev, fetched fresh).
