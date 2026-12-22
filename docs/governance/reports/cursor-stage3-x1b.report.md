# Stage 3, Cursor's task x1b: what bundle 1's message screens still need from the database and the server — report

Base: 4d521258a · Final commit: 2a41b3bda · Brief: docs/governance/briefs/cursor-stage3-x1b.md (sha256 b9a867397410611aa277682a08b3b8315e9c774baf1f3c39294b6bdb7ef562ff)
Review: READY · 0 BLOCKER · 2 MAJOR · 7 MINOR · on 2a41b3b · tree f90f284e3d61110249c90cf1ed36f140b46197c8

The 2 MAJOR are both deferred to bundle 2 by ruling (INC-1708, INC-1710). The 7 MINOR: stop 1's four (the feed queue's minute of delay, a seller already away when file 2 landed, a saved ad's level look, `closed` telling a blocked person `blocked`), the e2e door callers with no deadline and the RPM-1 stall (INC-1711), and the send route waiting for the starter's reads (accepted).

## 1. Done / not done, by part and step

- STEP 0 to 3: done (stop 1). The five migrations are applied on ethio-staging (ruling 1).
- STEP 4 (types patch): done.
- STEP 5: contracts 3, 7 and 8 done; CF-MSG-11, CF-MSG-12, CF-MSG-13, CF-REDLAW-6, AUA-1 to AUA-4 done.
- STEP 6: AWH-1, AWH-2, QTA-1, RPM-1, RPM-2, MRD-1, MRD-2, MRD-3 done.
- STEP 7: typecheck, lint, laws, `bun run checks`, check-go (stop 2), self-review done; CI is §11.
- Contracts 1, 2, 4, 5 and 6: done in the migrations (stop 1).
- Not done: nothing of the brief. No screen is in this task (Lovable's LX1 part 2).

## 2. Files changed

`git diff --name-only 4d521258a` (this report among them):

```
.github/workflows/ci.yml
bun.lock
docs/features/ci-guards.md
docs/features/conversations.md
docs/features/feed-engine.md
docs/features/notifications-core.md
docs/features/routes.md
docs/governance/briefs/cursor-audit-parse5-ruling-1.md
docs/governance/briefs/cursor-audit-parse5.md
docs/governance/briefs/cursor-stage3-x1b-ruling-1.md
docs/governance/briefs/cursor-stage3-x1b-ruling-2.md
docs/governance/briefs/cursor-stage3-x1b.md
docs/governance/reports/cursor-audit-parse5.report.md
docs/governance/reports/cursor-audit-parse5.stop-1.md
docs/governance/reports/cursor-stage3-x1b.report.md
docs/governance/reports/cursor-stage3-x1b.stop-1.md
docs/governance/reports/cursor-stage3-x1b.stop-2.md
e2e/helpers/notice-panel-paths.ts
e2e/messages-deny.spec.ts
e2e/messages-safety.spec.ts
e2e/messages-seller-tools.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/ci/check-red-law.test.ts
scripts/ci/check-red-law.ts
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/failure-crawl-allowlist.txt
scripts/conformance/messages-callers-allowlist.txt
scripts/conformance/messages-callers.ts
scripts/conformance/messages-codes.ts
scripts/conformance/messages-doors.ts
scripts/conformance/messages-ladder.ts
scripts/conformance/messages-store.test.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/scheduled-jobs.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/wired.test.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.ts
scripts/public-surface-allowlist.txt
src/i18n/bundle.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/schemas/messages.ts
src/routes/api/messages/send.test.ts
src/routes/api/messages/send.ts
src/server/mail/mail-words.ts
src/server/messages/auto-answer.test.ts
src/server/messages/auto-answer.ts
src/server/messages/send.ts
src/server/messages/starter.test.ts
src/server/messages/starter.ts
supabase/migrations/20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql
supabase/migrations/20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql
supabase/migrations/20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql
supabase/migrations/20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql
supabase/migrations/20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql
```

`bun.lock` and the four `cursor-audit-parse5` records come from the merge of `dev` into this branch (#250), not from this lane.

New files of the lane, `git ls-files`:

```
scripts/conformance/messages-callers-allowlist.txt
scripts/conformance/messages-callers.ts
scripts/conformance/messages-doors.ts
src/server/messages/auto-answer.test.ts
src/server/messages/auto-answer.ts
src/server/messages/starter.test.ts
src/server/messages/starter.ts
supabase/migrations/20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql
supabase/migrations/20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql
supabase/migrations/20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql
supabase/migrations/20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql
supabase/migrations/20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql
```

The new e2e tests are in three existing spec files.

## 3. Behaviour contract — before → after

| Door / route | Before | After |
| --- | --- | --- |
| `my_unseen` | `panels.account` and `.selling` hold `notices` | each also holds `messages` (unread, not archived, at most 100); `admin` unchanged |
| `my_conversations` | rows without `ended` | rows gain `ended` (either party ended it) |
| `conversation_messages` | `messages`, `open`, the block mark | also `head` {`listing`, `title`, `other_name`}; `closed` (the gate's bare code) while `open` is false |
| `listing_messaging(text)` | none | `open`; signed in also `own`, `conversation`; anon and authenticated |
| `my_listing_questions` | none | the caller's waiting questions, newest first, a page of at most 50; authenticated |
| `seller_away_set` | (until, text) | (until, text, `p_hide` default true); answers `hide` |
| `my_seller_tools` | `away` without `hide` | `away.hide` |
| feed, seller page, sitemap | show an away seller's ads | do not while Away hides; the job `seller-away-return` brings them back; the ad's own link opens |
| `conversation_report` | (conversation, seq, reason); reasons spam, scam, harassment, offensive, other | adds `p_note` (with `other` alone, else `badValue` `note`); reasons spam, scam, harassment, minor, other; `minor` opens a staff case with no job |
| `standing_state` / `my_standing` list | no kind, ad or appeal | each row gains `kind`, `listing`, `appeal` |
| `POST /api/messages/send` | body `listing` or `conversation`, `client_id`, `text` | also optional `starter` with `listing` alone (422 `badValue` otherwise); answer keys unchanged; on a fresh first message that is not hidden the ad's answer is stored; its failure is logged and the send stands |
| CI job `red-law` | ran the judge from the head | runs it from the base; counts the head's pushes as before |
| failure crawl | `seller_reply_speed` read unlisted | one allowlist line |

Refusal codes: no new one.

## 4. Censuses

STEP 1's census is in `cursor-stage3-x1b.stop-1.md`. The callers today, `rg -n "\b<door>\b" src e2e` (generated types and door codes and comment lines left out; unit tests not repeated here):

- `my_unseen`: `src/features/notices/notices-service.ts:175`, `notice-refusals.ts:18`, `e2e/notice-control.spec.ts:59` and on, `e2e/messages-deny.spec.ts:694`
- `my_conversations`: `src/features/messages/messages-service.ts:134`, `message-refusals.ts:28`, `e2e/messages-deny.spec.ts:311,318,356,643`, `e2e/messages-judge.spec.ts:527`
- `conversation_messages`: `messages-service.ts:183`, `message-refusals.ts:28`, `e2e/messages-deny.spec.ts:265,326,350`, `messages-safety.spec.ts:100`, `messages-judge.spec.ts:165,438`, `messages-seller-tools.spec.ts:87,493`
- `listing_messaging`: `e2e/messages-deny.spec.ts:757,763`
- `my_listing_questions`: `e2e/messages-seller-tools.spec.ts:696`
- `seller_away_set`: `e2e/messages-seller-tools.spec.ts:119,169,176,649,680`
- `my_seller_tools`: `messages-service.ts:377`, `safety-refusals.ts:73`, `e2e/messages-seller-tools.spec.ts:122,172,209`
- `conversation_report`: `messages-service.ts:295`, `safety-refusals.ts:32`, `e2e/messages-safety.spec.ts:389,463,559,606,615`
- `standing_state`: `src/server/messages/contact-hold.ts:53`, `e2e/helpers/messages-scene.ts:375`
- `my_standing`: `messages-service.ts:348`, `safety-refusals.ts:90`, `e2e/messages-safety.spec.ts:77`, `messages-judge.spec.ts:257`
- `message_starter_answer`: `src/server/messages/starter.ts:148`

CF-MSG-11 on the real tree: 42 functions judged, one with no caller, `conversation_unblock_staff`.

## 5. Tests

- New ids: AUA-1 to AUA-5, MSS-11 to MSS-13, CF-MSG-11, CF-MSG-12, CF-MSG-13, CF-REDLAW-6, AWH-1, AWH-2, QTA-1, RPM-1, RPM-2, MRD-1, MRD-2, MRD-3.
- Changed shape: CF-MSG-3's exact list gains `my_unseen`; `scheduled-jobs.test.ts` gains the seventeenth job; `panelCounts` (`e2e/helpers/notice-panel-paths.ts`) reads the `messages` key. None loosened.
- Red-first: CF-REDLAW-6 red with the workflow's `working-directory` line removed; AUA-5 red before the fix (an out-of-shape names answer passed silently). CF-MSG-11 to 13 each judge planted bypasses with the code that judges the tree.
- Laws on the final code tree, `bunx vitest run scripts --maxWorkers=2`: `Test Files  210 passed (210)`, `Tests  1278 passed | 1 skipped (1279)`. `src/server/messages` and `src/routes/api/messages`: 8 files, 55 passed. `bun run typecheck` and `bun run lint`: clean.
- `bun run checks` on the final tree: `checks: 39 PASS · 0 FAIL · 30 NOT RUN · 1256s`. NOT RUN: scope (decide the lanes, index the code tree); lovable-guard-ran; red-law (the judge from the base, count the red pushes); actionlint and gitleaks (linux/x64 binaries, this machine darwin/arm64); the dependency installs of build-and-check, component-tests, changed-tests, i18n-usage-map, dependency-audit and bundle-budget; the audit; e2e-preflight (four staging steps); the e2e merge job (six steps); promote (four steps); semgrep's SARIF upload and its warning.
- Browser, `E2E_RETRIES=0`, `mobile-360` and `desktop-1280`:
  - the OWED RUN, four specs whole: `70 passed (10.9m)`, `2 skipped`; `[ssr-error]` lines: 0. It ran before `74484061d` and `2a41b3bda`.
  - its first run had 3 failures (stop 2): `MRD-3` on both projects (the scratch country was born inactive; the test now opens it), `RPM-1` once on `mobile-360` (§12).
  - `MRD-3` again on the final code: `2 passed`; `[ssr-error]` lines: 0.
- J-audit (`e2e/**` changed): every row is a scratch row of the harness's scene, removed in its `afterEach` hooks; no real reference row is written (MRD-3 opens only its own scratch country and anchor). The added lines hold no `waitForTimeout`, no raised timeout and no `.first()`. `drainedTo` polls the database after calling `feed_reindex_sweep`, the queue's own drain.

## 6. K2 — siblings that bypass the mechanism

- A server-only function with no caller is judged for `messages` migrations alone (ruling 2). Other areas' service-only functions have no such guard; `check-doors`' `grant-without-caller` covers browser-callable doors (`scripts/doors/check-doors.ts:384`).
- The `e2e-areas` header has one parser, `areasOf` (`scripts/e2e-select.ts`), now used by both readers (`rg -n "e2e-areas" scripts`).
- The job registry has one tuple reader in `scripts/conformance/scheduled-jobs.ts`, used by CF-JOBS and CF-MSG-11.
- Door callers in e2e call `fetch` with no deadline: `e2e/helpers/door-callers.ts:54,62`, `e2e/helpers/session.ts:190`. Left (INC-1711).
- Report reasons: one client list, held to the door by CF-MSG-13.

## 7. Allowlists and guards

Lines that are not blank or comments, base → now:

| File | Count | Change |
| --- | --- | --- |
| `scripts/conformance/messages-callers-allowlist.txt` | 0 → 1 | `conversation_unblock_staff`, until 2027-02-28: the staff desk of bundle 2 calls it (ruling 2) |
| `scripts/conformance/failure-crawl-allowlist.txt` | 73 → 74 | contract 8's line, permanent; sha256 94139c2dce9546cb030ecce546bed580a02d61ce9a82dcb4f96eb268938281cc |
| `scripts/conformance/door-rows-allowlist.txt` | 13 → 12 | `my_unseen`'s idle line leaves |
| `scripts/public-surface-allowlist.txt` | 323 → 325 | `listing_messaging`, `my_listing_questions` |
| `scripts/doors/manifest.txt` | 301 → 303 | the two new doors; two new signatures |
| `scripts/acceptance-doors-allowlist.txt` | 157 → 157 | `conversation_report`'s new signature |
| `scripts/conformance/screening-hooks.txt` | 70 → 70 | the two new signatures |
| `scripts/doors/permission-register.txt` | 271 → 271 | `seller_tools`' writers |
| `scripts/doors/check-doors-allowlist.txt` | 145 → 145 | the two `grant-without-caller` lines came at step 2 and left at step 6 |

New guards: CF-MSG-11, CF-MSG-12, CF-MSG-13 (in `messages-store.test.ts`, named in `wired.test.ts`), CF-REDLAW-6.

## 8. Strings

None (`git diff --name-only 4d521258a -- src/i18n/locales`: empty).

## 9. Migrations

| File | sha256 | mark | pairing line |
| --- | --- | --- | --- |
| `20261221234510_fb9ead33-…` | 69968c3904d3fd3a6b00b725ab7c67c296dc03c44308261a12936746a57fd594 | 20261222010000 | apply fb9ead33 → expect mark 20261222010000 |
| `20261221234520_ac3e313e-…` | be9091fc67ca68a111ba4c9b79f3cd644f6e87b76148bcabfc63a8d615175ba3 | 20261222010100 | apply ac3e313e → expect mark 20261222010100 |
| `20261221234530_3afac905-…` | 3281a35d20889f595d52df6809d0da83d04ebcdd083c4e4f99a499c40721d3da | 20261222010200 | apply 3afac905 → expect mark 20261222010200 |
| `20261221234540_9cad2290-…` | 21c2446f1d04387070e68303c6d55d1b2d3dee14069830ececb3eaa4e723aa4c | 20261222010300 | apply 9cad2290 → expect mark 20261222010300 |
| `20261221234550_83c110d5-…` | 99b9054ea4011dc1444b6efa6bcb8641f283090340df94dea94e833749bcd01b | 20261222010400 | apply 83c110d5 → expect mark 20261222010400 |

`bun run db:proof --fresh` on the final tree, its last line:

```
db:proof PASS (production-shaped) — applied 716/716, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (164 write doors), CLI 2.120.0, cold, 136 s
```

## 10. Departures

Stops and rulings: stop 1 (migration) → ruling 1; stop 2 (CF-MSG-11) → ruling 2.

- The types patch also carries `json_uuid` and `json_uuid_array` (ruling 1).
- From stop 1: `closed` is the bare code; `listing_messaging.open` leaves the messages pause out; `my_unseen.messages` leaves archived conversations out and stops at 100; `my_listing_questions` also lists a question whose public answer was hidden with no appeal open; sold ads hide with live ones; `seller_away_set` and `my_seller_tools` also answer `hide`; the lists the brief did not name (stop 1).
- A first message the judge hides gets no starter answer. A reserved ad answers `still_available` with the "reserved" word. Answers use existing keys, in the market's default language, else the base language. A place the public ad read does not show is not named, and then `where_is_it` is not answered.
- Files the brief did not name: `src/server/messages/starter.ts` and its test, `scripts/conformance/messages-doors.ts`, `messages-callers.ts`, `messages-callers-allowlist.txt`.
- Changed beyond the named contracts: `wordsReader` takes a key pattern and offers `base()`; `shapeEntityBundle` is taken out of `fetchEntityBundle`; `areasOf` is taken out of the e2e selector; `registryCores` in `scheduled-jobs.ts`; `serverSources` takes folders; comments in `check-red-law.ts`; a line in `docs/features/ci-guards.md`.
- CF-MSG-11 is ruling 2's rule. "A registered job" is read as a `scheduled_jobs` row whose job also has its cron line.
- `messages-store.test.ts`'s header names the new allowlist file: CF-BRIEF-20 asks that a test a ruling cites holds the list's name.
- The self-review's one fix (`2a41b3bda`): a names answer that is not an object now throws and stores no answer (AUA-5, an id the brief did not list). The gate then ran again, whole.

## 11. CI

The base: `4d521258a` was SUCCESS (stop 1). `dev` at the time of this report, `ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `1db4c08b9be7eba16db19a7f7bcf5e7bcfdadd69` (short `1db4c08`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T11:15:36Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51040158084
```

The last pushed commit before this push, `24910ed`, run 51025629026: SUCCESS, with the browser lanes and the bundle budget skipped (draft).

The pull request's run on the pushed head `6d36d5a` (the final code `2a41b3bda` plus this report), `branches/cursor/stage3-x1b/ci-status.md`:

```
- Commit: `6d36d5adf8fe4b600fba68f6fe08d1ac6bd72422` (short `6d36d5a`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T12:19:21Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51051207766
```

`gh pr checks 248`: 46 pass, 2 skipping (promote to main; the Lovable branch guard), none failing. The browser lanes, the webkit and repeat lanes and the bundle budget ran and passed. No red on this push, so no fix push.

One flaky pass in that run: `OFF-1` (`e2e/offline.spec.ts`, `desktop-1280`, shard 5). It is the open incident INC-1601; this lane touches no offline code.

Run 51051189297 (head `24910ed`, started when the pull request was marked ready) was cancelled, superseded by the push.

Earlier red: the dependency audit, fixed by `cursor-audit-parse5` (#250); not this lane's (ruling 1).

## 12. Limits

- Of the owed specs, only `MRD-3` ran locally on the final code; the rest were judged by CI's run (§11), as ruling 2 point 6 says.
- `RPM-1` on `mobile-360` stalled once for about 52 s on the `conversation_report` call. No cause is proven; it passed in every other run. No wait, retry or timeout was changed (INC-1711).
- `dev` moved to `1db4c08b9` (#249) during the lane. It touches none of this lane's files; not merged.
- No screen in this task; the staff side of reports is bundle 2's; every market's messaging switch stays off.
- No Feed bench figure was measured for contract 2; the two feed readers' bodies are untouched.
- The hook refused commands of mine, each whole, nothing in them run: a `test -f` on the secrets file, two `python3` code-string forms, one commit-and-push in one command, and one command carrying `git -C`. None was retried in the refused form.
- I stopped one `bun run checks` run of my own before it finished, to make the review's fix; the run reported above is a whole later one.
- `/tmp/ethio-scratch/cursor-stage3-x1b/` is the operator's to remove.

## 13. Findings

- `message_store` sets the sender's `last_seen_seq` for every kind, `auto` included (`supabase/migrations/20261220100000_…sql:373`): a starter's answer or an Away reply marks the buyer's message read by the seller. Needs a migration (INC-1710, bundle 2).
- One report per reporter and message: a `minor` report after another reason answers `nothingChanged` (`supabase/migrations/20261219160100_a8d24e91-…sql:143`). Deferred (INC-1708, bundle 2).
- The e2e door callers have no deadline (§6, INC-1711).

## 14. Records

- INC — INC-1693, INC-1694, INC-1697, INC-1698, INC-1699, INC-1700, INC-1704 and INC-1707 closed by contracts 1 to 8.
- INC — INC-1710: a `message_store` send of kind `auto` marks the conversation seen for the person it speaks for. Bundle 2's database task (CX2).
- INC — INC-1711: the e2e door callers have no deadline, and the RPM-1 stall.
- INC — INC-1708: a person who reported a message for another reason cannot report it as `minor`. Bundle 2.
- DEC — DEC-713, DEC-714, DEC-715 and DEC-716 carried out by this task.
- register row — the visible-ad rule: `seller_tools.away_hides` takes an away seller's ads out of `feed_index` (`feed_index_refresh`) and the sitemap's two readers; `seller-away-return` brings them back.
- register row — the conversations store: `listing_messaging`, `my_listing_questions`, `conversation_messages.head` and `.closed`, `my_conversations.ended`, `my_unseen.messages`; starters answered through `message_starter_answer` (`src/server/messages/starter.ts`).
- register row — messaging's guards: CF-MSG-11 (a server-only function has a caller, `messages-callers.ts`), CF-MSG-12 (a notice's row has its reading door), CF-MSG-13 (one list of report reasons).
- register row — the red-law judge runs from the base (CF-REDLAW-6).
- changelog — Stage 3 x1b: the message screens' doors, Away hiding, the report's reasons with the under-18 rule.
