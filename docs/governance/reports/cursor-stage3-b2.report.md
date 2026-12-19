# Stage 3, Cursor's task b2: every message is judged before the other person reads it — report
Base: e7c7b28e1 · Final commit: 1339c66fd · Brief: docs/governance/briefs/cursor-stage3-b2.md (sha256 e6f3906c8aa3141d327d9c4839663a81c63fd2353f2330a883d98726848517a1)
Review: READY · 0 BLOCKER · 1 MAJOR · 5 MINOR · on 6082d31 · tree 9009ef0412c4e983f61aa1271d2083b6cdf0a764

The task ran in two chats (DEC-387): the first (Opus 5.5) wrote the four migrations to stop 3; this second (Sonnet 5.5) wrote steps 4 to 8 and no SQL. Five stops and four rulings stand in the branch (`docs/governance/reports/cursor-stage3-b2.stop-1.md` to `stop-5.md`, `docs/governance/briefs/cursor-stage3-b2-ruling-1.md` to `ruling-4.md`); each ruling is saved by scripted copy and its sha256 equals its carrier's `expected.txt`. STOP 5 is OPEN: CI's first full run is red on three browser tests (§11) and the fix needs a file ruling 4 says stays; this report is complete except for the CI line of the run that will be green.

## 1. Done / not done, by part and step

- STEP 0 (the lane), STEP 1 (the census), STEP 2 (the four migrations), STEP 3 (the migration stop): done in chat 1, and the files moved and corrected by rulings 1 and 2 (stops 1 to 3). The four files stand on ethio-staging and read back equal (ruling 3).
- STEP 4 (the types patch): done, its own commit (`3973e6030`, `src/integrations/supabase/types.ts` alone, 17 lines).
- STEP 5 (the server changes of contracts 3, 4, 7 and 8, with their guards):
  - contract 3, the judge at once: worker with job `kind`, `ClaimAim` `{job}`, `messageJudges`, `firstOnly`; the two message tasks `screening_message_first` and `screening_message_second` with their server-constant instruction, their stand-in and their check; the gateway's per-call deadline; `screenMessageNow` (`6de541ead`);
  - contracts 3, 4 and 7, the send core: `src/server/messages/judge.ts` (the judge at once inside an eight-second race, the read back of the message's state, the fallback), the route's answer gaining `code` (`cf782d119`);
  - contract 8, Honduras in the IBAN table with its census IBR-1 and IBR-2 (`75d3db93b`);
  - the guards CF-MSG-5 and CF-MSG-6, each proven on planted bypasses (`0d609321b`);
  - ruling 1 points 5 and 6 and ruling 2 point 3: the migration linter's three refusals with planted fixtures (`0e392e6f1`), the message instruction and its shape check (`6de541ead`);
  - ruling 1 point 3 (the event `messages.received` in the two lists and NCT-7): NOT DONE, withdrawn by ruling 4 point 1 (§10).
- STEP 6 (unit and route tests): MJA-1 to MJA-10, IBR-1 and IBR-2 done, with MJT-1 to MJT-5, MJW-1 to MJW-10, AIG-66, MGR-32, MGR-33, CF-MSG-5 and CF-MSG-6 beside them (§5).
- STEP 7 (the browser tests): `e2e/messages-judge.spec.ts` (new) holds MSJ-4, MSJ-5 and MSJ-6; MSJ-1, MSJ-2 and MSJ-3 are NOT browser tests: proof lines, by ruling 4 point 2 (§10, §12). The area `messages` of `scripts/e2e-select.ts` names the spec (SEL-9). The OWED RUN, whole `e2e/messages-deny.spec.ts`, both projects, retries 0, ran green on the final tree (§5).
- STEP 8: `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2`, `bun run checks` (0 FAIL), the first-download comparison of the base and the tree, `bun scripts/brief/check-go.ts` (clean at the base, two findings on the tree that are the brief's own new names: §4), this report, the self-review; the push (one push landed after two failed on the keychain's credential prompt, §12) and CI: red, stop 5 (§11).

## 2. Files changed
`git diff --name-only e7c7b28e1..HEAD` at `6082d31` (66 paths; this report and the pull request's later report commit are not in the list):

- `docs/features/ai-gateway.md`
- `docs/features/conversations.md`
- `docs/features/screening-pipeline.md`
- `docs/governance/briefs/cursor-stage3-b2-ruling-1.md`
- `docs/governance/briefs/cursor-stage3-b2-ruling-2.md`
- `docs/governance/briefs/cursor-stage3-b2-ruling-3.md`
- `docs/governance/briefs/cursor-stage3-b2-ruling-4.md`
- `docs/governance/briefs/cursor-stage3-b2.md`
- `docs/governance/reports/cursor-stage3-b2.stop-1.md`
- `docs/governance/reports/cursor-stage3-b2.stop-2.md`
- `docs/governance/reports/cursor-stage3-b2.stop-3.md`
- `docs/governance/reports/cursor-stage3-b2.stop-4.md`
- `e2e/helpers/scratch-market-rows.ts`
- `e2e/messages-deny.spec.ts`
- `e2e/messages-judge.spec.ts`
- `roadmap.md`
- `scripts/check-migrations.sh`
- `scripts/conformance/ai-task-versions.txt`
- `scripts/conformance/iban-registry.test.ts`
- `scripts/conformance/messages-store.test.ts`
- `scripts/conformance/messages-store.ts`
- `scripts/conformance/migration-reader.test.ts`
- `scripts/conformance/migration-reader.ts`
- `scripts/conformance/wired.test.ts`
- `scripts/doors/manifest.txt`
- `scripts/e2e-select.test.ts`
- `scripts/e2e-select.ts`
- `scripts/fixtures/bad-explain-text-proof-example.sql`
- `scripts/fixtures/bad-marks-duplicate-example/29990101000000_first.sql`
- `scripts/fixtures/bad-marks-duplicate-example/29990101000100_second.sql`
- `scripts/fixtures/bad-marks-order-example/29990101000000_first.sql`
- `scripts/fixtures/bad-marks-order-example/29990101000100_second.sql`
- `scripts/fixtures/good-explain-text-proof-example.sql`
- `scripts/fixtures/good-marks-example/29990101000000_first.sql`
- `scripts/fixtures/good-marks-example/29990101000100_second.sql`
- `src/integrations/supabase/types.ts`
- `src/lib/door-codes.generated.ts`
- `src/routes/api/messages/send-judge.test.ts`
- `src/routes/api/messages/send.test.ts`
- `src/routes/api/messages/send.ts`
- `src/server/ai/gateway.test.ts`
- `src/server/ai/gateway.ts`
- `src/server/ai/response-schema.test.ts`
- `src/server/ai/tasks.ts`
- `src/server/jobs/screening-photos.test.ts`
- `src/server/jobs/screening-run.test.ts`
- `src/server/jobs/screening-run.ts`
- `src/server/jobs/screening-test-run.test.ts`
- `src/server/messages/judge.ts`
- `src/server/messages/rules.test.ts`
- `src/server/messages/rules.ts`
- `src/server/messages/send.ts`
- `src/server/screening/claim-shape.ts`
- `src/server/screening/doors.test.ts`
- `src/server/screening/doors.ts`
- `src/server/screening/judge-answer.ts`
- `src/server/screening/judge-material.test.ts`
- `src/server/screening/message-judge.test.ts`
- `src/server/screening/message-judge.ts`
- `src/server/screening/worker-types.ts`
- `src/server/screening/worker.test.ts`
- `src/server/screening/worker.ts`
- `supabase/migrations/20261219010000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql`
- `supabase/migrations/20261219010100_0a385a09-a96f-4433-8937-e7d543b48c31.sql`
- `supabase/migrations/20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql`
- `supabase/migrations/20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql`

New files (`git diff --name-only --diff-filter=A e7c7b28e1..HEAD`): the four briefs `docs/governance/briefs/cursor-stage3-b2.md` and `cursor-stage3-b2-ruling-1.md` to `-4.md`; the four stop reports; `e2e/messages-judge.spec.ts`; `scripts/conformance/iban-registry.test.ts`; the eight migration-linter fixtures under `scripts/fixtures/`; `src/routes/api/messages/send-judge.test.ts`; `src/server/messages/judge.ts`; `src/server/screening/message-judge.ts` and `message-judge.test.ts`; the four migrations.

## 3. Behaviour contract — answer tables before → after

| Surface | At e7c7b28e1 | Now |
| --- | --- | --- |
| `POST /api/messages/send`, a fresh message | 200 `{ ok, conversation, message, seq, state: "pending", replay: false }` | 200 with the same keys; `state` is `pending`, `delivered` or `hidden` after the judge at once and, when the message still waits, the fallback; `code` only when `hidden` (a policy code, read back against `CODE_PATTERN`) |
| the same, a replay of a message | 200 with the stored state, `replay: true` | the same; a hidden message's replay answers `state: "hidden"` and its `code` (the sender reads why through this answer) |
| the same, a sender a severe code stopped | not a state | 422 `{ error: "frozen" }` before the store (`message_gate` step `frozen`) |
| the same, a text with a Honduras IBAN | stored | 422 `bankAccount` (the table gains `HN`, 28) |
| the same, every other refusal (rules, 404, 429, 401, 5xx) | as listed in `send.ts` | unchanged |
| `message_store` | answers `{ ok, conversation, message, seq, state, replay }` | the fresh answer gains `job` (the message's one job, written in the store's transaction); a replay answers none; the route never sends `job` to the client |
| `message_gate` | steps as b1 | gains `frozen` after `accountDeactivated` |
| `my_conversations` | four arguments, paged by time | `(p_role, p_archived, p_before, p_before_id, p_limit)`, paged by the pair; a lone `p_before` or `p_before_id` is `badValue` |
| `conversation_messages` | the other person's hidden message as a stub always | only when it was delivered before it was hidden; the other person's delivered message carries `warn` |
| `screening_claim` | claim entries by `p_item` or due | entries carry `kind`; a claim may aim at one job (`p_job`) |
| the worker (`runScreening`) | one judges pair | a job's kind picks its judges (`messageJudges` for `message`); `firstOnly` ends a run after the first pass |
| `aiCall` | the task's own deadline | the context may carry `timeoutMs`, which only shortens it; no ad task passes one |
| the ad pipeline | — | unchanged: every ad test of the base passes unmodified but those listed in §5 |

Everything else differs from the base only through the brief's numbered contracts. The census that proves "nothing else": `bunx vitest run scripts` (208 files, 1248 passed, 1 skipped) and `bunx vitest run src` (803 files, 6160 tests) on the tree, and `bun run checks` (§5).

## 4. Censuses

- STEP 1's census items (consumers, definition, tests, lists, old-file-readers, mechanisms, callee-codes, premises 1 to 14): answered in `docs/governance/reports/cursor-stage3-b2.stop-1.md`, with its corrections in `stop-2.md` and `stop-3.md`.
- This chat's greps, on the final tree:
  - `my_conversations` in `src e2e scripts` (reader census, old-file-readers): `e2e/messages-deny.spec.ts:310`, `:355`, `:642` (each takes `p_before_id: null` now), `e2e/messages-judge.spec.ts:267` (new), `scripts/conformance/messages-store.test.ts:235` (the reader list), `src/integrations/supabase/types.ts:8453`, `src/lib/door-codes.generated.ts:778`, `scripts/doors/manifest.txt:244` (the new argument list), `scripts/public-surface-allowlist.txt:310` (names the function, not its arguments: unchanged). No other caller.
  - the state writers (CF-MSG-5): only `screening_apply` and `message_fallback` set a message's `state` on any function's last declaration; the census runs in `scripts/conformance/messages-store.test.ts:341`.
  - the kind-switched functions (CF-MSG-6): the seven named in `scripts/conformance/messages-store.ts` answer `message`, the three ad-only ones never read a message; `messages-store.test.ts:427`.
  - `.from("messages")` and the message RPCs in non-test `src`: `src/server/messages/send.ts:97` (`message_store`), `src/server/messages/judge.ts:64` (the read of the message's own state) and `:78` (`message_fallback`). No other.
  - banned patterns over the added lines of `src`, `scripts` and `e2e` (`.first()`, `waitForTimeout`, `test.only`, `as unknown as`, `: any`, `@ts-ignore`, `@ts-expect-error`, a non-null `!`, `?? 'ET'`/`'en'`/`'am'`, key-shaped literals): none; `console.log` appears only in `scripts/conformance/migration-reader.ts` (the script's own output).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-b2.md`: at the base's tree (a scratch copy, §12): `[check-go] no finding`. On this tree: two CF-BRIEF-7 findings (`:18` calls CF-MSG-5 new or free, `:42` calls INC-1671 new or free; "the tree already uses it"), which are the brief's own new names, written by this task; the check is a preflight against the base.

## 5. Tests

- Added or changed ids:
  - `src/routes/api/messages/send-judge.test.ts` (new): MJA-1 to MJA-10 (a pass delivered; a warning; a hide with its code; a severe code; the limit passed and the fallback delivering; the limit passed and a held sender waiting; a stale run; the gateway switched off; a replay that runs no judge; the route's answer shapes). `send.test.ts` updated for the store's `job` (MSS ids unchanged).
  - `src/server/screening/message-judge.test.ts` (new): MJT-1 to MJT-5 (each message task is its ad judge's definition but for version, instruction, check and stand-in; the instruction is the frame then the ad judge's own; the rendered call holds the message under Description and the ad's title under Title; a code of a message names the message's own words; the stand-in reads its marker in the message and never in the title).
  - MJW-1 to MJW-10, in three files: `src/server/screening/doors.test.ts` MJW-1 (a claim aimed at a job sends `p_job`, never `p_item`); `src/server/screening/worker.test.ts` MJW-2 to MJW-6 (a claim's kind; a message read by the message judges; no message judges is a failed try; the judge at once stops at the first pass; a timed-out first call is a failed try); `src/server/jobs/screening-run.test.ts` MJW-7 to MJW-10 (a message job claimed by its own id under the three-second limit; a job sent on to the second judge is left; the judge at once never throws; the minute run reads a message by the message task with no limit of its own).
  - `src/server/ai/gateway.test.ts`: AIG-66 (`timeoutMs` shortens and never lengthens; its key is a run-time value under `vi.stubEnv`).
  - `scripts/conformance/iban-registry.test.ts` (new): IBR-1 (the table equals the pinned release-103 list), IBR-2 (a planted missing country and a planted wrong length are each named). Red-first for IBR-1, run on a scratch copy of the tree whose table lacks `HN`: `× IBR-1 … AssertionError: HN: the registry lists 28, the table has none`.
  - `scripts/conformance/messages-store.test.ts`: CF-MSG-5 and CF-MSG-6, each with planted bypasses in its own fixtures; wired in `scripts/conformance/wired.test.ts`.
  - `scripts/conformance/migration-reader.test.ts`: MGR-32 (a mark two files declare, and a mark that runs against the file names), MGR-33 (an `EXPLAIN` text assertion in a proof), each on planted fixtures; `scripts/check-migrations.sh` runs the readers on the real files and on the fixtures.
  - `scripts/e2e-select.test.ts`: SEL-9 now names both specs of the area.
  - `e2e/messages-judge.spec.ts` (new): MSJ-4, MSJ-5, MSJ-6 (below). `e2e/messages-deny.spec.ts`: the three `my_conversations` calls take `p_before_id`; MSD-4 changed shape (below).
  - changed expectations of existing tests: `screening-run.test.ts`, `doors.test.ts`, `screening-photos.test.ts`, `screening-test-run.test.ts`, `judge-material.test.ts`, `response-schema.test.ts` and `rules.test.ts` (the claim's `kind`, the new dependency fields, the exact lists a new name joined, Honduras in the made-IBAN list); no assertion loosened.
- MSD-4's change, with its reason: the b2 migration's `conversation_messages` lists the other person's hidden message only when it was delivered before it was hidden (INC-1670), so the old expectation (a hidden message that was never delivered reads as a stub) failed in both projects on the first owed run. MSD-4 now plants one delivered-then-hidden message (a stub with its number and state) and one hidden before any delivery (not listed). Accepted by ruling 4 point 3.
- Red-first: INC-1669 and INC-1670 were shown on the base's bodies inside file 3's own proof (stop-1 and stop-3: the block "red-first, before any change"). MSJ-6 could not be shown red: the base's four-argument `my_conversations` is gone from ethio-staging, so the door the test calls is the new one (accepted by ruling 4 point 3).
- Unit totals on the final code tree (`1339c66fd`; the later commits change records only): `bunx vitest run scripts --maxWorkers=2` — Test Files 208 passed (208), Tests 1248 passed | 1 skipped (1249); `bunx vitest run src` — Test Files 803 passed (803), Tests 6160 passed (6160); `bun run typecheck` and `bun run lint` — no output but the commands' own lines, exit 0.
- `bun run checks` on the final tree (HEAD `6082d31`): fast line `checks (fast): 27 PASS · 0 FAIL · 1015s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`; last line `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1095s`. The 28 NOT RUN, each with its own reason on the line: `scope` (2) and `lovable-guard-ran` (1) read the Actions API; `build-and-check` workflow lint (actionlint) and `secrets-scan` (gitleaks) are linux/x64 binaries and this machine is darwin/arm64; every "Install dependencies" step (`build-and-check`, `component-tests`, `changed-tests`, `i18n-usage-map`, `bundle-budget`) because the dependencies are installed and a package change is its own turn; `dependency-audit` (2) because the advisory service is not reachable; `e2e-preflight` (4) compares migrations with ethio-staging through credentials the script never holds; `e2e` (6) merges the browser lanes' artifacts from GitHub; `promote` (4) pushes main, only CI promotes; `semgrep` upload SARIF and its warning (2) are GitHub-only. CI judges each.
- Browser, by test id, against ethio-staging, `bun run e2e:local`, retries 0, both projects (`mobile-360`, `desktop-1280`):
  - `e2e/messages-judge.spec.ts --grep "MSJ-"`: 6 passed (1.3m), `[ssr-error]` lines 0.
  - the OWED RUN, `e2e/messages-deny.spec.ts` whole, first run on the tree before MSD-4's change: 14 passed, 2 failed (MSD-4 in both projects, above); MSD-4 alone after the change: 2 passed; the whole spec again on the final tree: `16 passed (1.9m)`, `[ssr-error]` lines 0. The supervisor's ruling 4 point 5 reads CI's run 50442979195 as having proved the spec whole; that run's lanes were skipped (§11), so this local whole run is the proof until the final push's CI.
- J-audit (`e2e/**` changed), against `docs/features/e2e-harness.md` §Authoring laws: J1 every fixture is a scratch row (`scratchMarket`, `seedScratchChain`, `seedAd`, `scratchFreshSeller`), no pooled account; J3 every row is removed in `afterEach` by `reapScreening`, and `scratch-market-rows.ts` now also removes a market's message jobs before its conversations; the one row a test cannot remove, a message's verdict, is never made by a test (§10, §13); a read that takes `data` takes its `error` first (`payloadOf`, `expect(...error).toBeNull()`); locators are not used (API tests); no `.first()`, `waitForTimeout` or `test.only` in the added lines (grep above); no timeout raised; no helper redeclared (CF-HELPERS-1 and the e2e laws pass in `scripts`). This is my reading; the supervisor's is the judge.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg 'from\("messages"\)|rpc\("message_'` and `rg "my_conversations"` (§4); `rg 'language: "en"' src/server`; `rg "MARKER" src/server/screening`; `rg "async function (scene|send|stored)" e2e`; `rg "timeoutMs" src/server/ai`.
- `e2e/messages-judge.spec.ts:61`, `:74`, `:99` repeat `payloadOf`, `scene` and `send` of `e2e/messages-deny.spec.ts:65`, `:83`, `:114`: each e2e spec holds its own harness as the deny spec does; left, because moving them into `e2e/helpers/` is a refactor outside the brief (MINOR).
- `src/server/screening/message-judge.ts:73` and `src/server/screening/judge-answer.ts:193` both set `language: "en"` in a stand-in (K4; reachable only under `standInMode`, in the E2E build): the base's own literal, repeated (MINOR).
- The stand-in's marker pattern is one (`JUDGE_MARKER`, `judge-answer.ts:171`); the second copy this task wrote was removed in `1339c66fd`.
- Siblings left unchanged: the staff list and alarm for a message job that fails `tries.max` times (brief premise (8), named for task b3 in stop 1).

## 7. Allowlists and guards

- Allowlists: none changed (no line added, removed or expired): the files under `scripts/conformance/*-allowlist.txt`, `scripts/conformance/non-null-allowlist.txt` and `docs/tracking/intentional-deletions.txt` are not in §2; no deletion.
- Version records: `scripts/conformance/ai-task-versions.txt` gains the two lines of the message tasks (GWC-16), 2 lines added.
- Door lists: `scripts/doors/manifest.txt`, two lines changed (the `my_conversations` line takes the new argument list `(text,boolean,timestamp with time zone,uuid,integer)`; the `conversation_messages` line gains the refusal `unknownDial`, read from the redeclared body) and `src/lib/door-codes.generated.ts` (the same refusal, a type-only change).
- New or widened guards and their self-tests: CF-MSG-5 and CF-MSG-6 (planted bypass for each, in `messages-store.test.ts`; callers named in `wired.test.ts`), IBR-1 and IBR-2 (planted missing country, planted wrong length), MGR-32 and MGR-33 (planted fixtures run by `scripts/check-migrations.sh`: `bad-marks-duplicate-example`, `bad-marks-order-example`, `bad-explain-text-proof-example`, with their good twins).

## 8. Strings

none. The brief's flag is `no-new-string`; the check that proves it: `bun run checks` → `string-scan` PASS and `i18n-usage-map` PASS, and no `t(` call or key in the diff (`git diff e7c7b28e1..HEAD -- src` adds no `t(`); `bun run i18n:usage` was not run for that reason. The worker's message instruction is a server constant (`MESSAGE_FRAME`, `src/server/screening/message-judge.ts:30`), never shown to a person.

## 9. Migrations

Four files, written in chat 1, moved and corrected by rulings 1 and 2, applied by the operator on ethio-staging and read back equal by the supervisor (ruling 3); this chat changed none. Each carries `-- e2e-areas: messages`.

| File | sha256 (`sha256sum` on this tree) | Mark | Pairing line |
| --- | --- | --- | --- |
| `20261219010000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql` | 58eba9f685efcd282784fc894a10d79bc03e1e3ef83e0d049751c11143f44f5b | 20261219020000 | apply 9d75af88 → expect mark 20261219020000 |
| `20261219010100_0a385a09-a96f-4433-8937-e7d543b48c31.sql` | 1f7b8acd13a877e43e56c08fa5d7f18a5469924c44524f2cdfa902a57a20e662 | 20261219020100 | apply 0a385a09 → expect mark 20261219020100 |
| `20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql` | 931f2e00ca9d8e8729366ea00ad7fc36d7dc449c23c89f495396e114efc92948 | 20261219020200 | apply 704dbce2 → expect mark 20261219020200 |
| `20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql` | 6fd8bf0b08965fd1d5508e64951341da7892ad568eb5a674725eb3ec9e9ce808 | 20261219020300 | apply 5ac71272 → expect mark 20261219020300 |

Function-body md5s: the table of `stop-1.md` (unchanged by the move and by file 3's proof correction, per stops 2 and 3 and the supervisor's read-back). `bun run db:proof` on this tree, its last line: `db:proof PASS (production-shaped) — applied 695/695, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (155 write doors), CLI 2.120.0, cold, 120 s`; the run's first PASS line: `db:proof PASS — applied 695/695, acceptance check OK (155 write doors), CLI 2.120.0, cold, 112 s`.

## 10. Departures

Every STOP and ruling of the turn, in order:
- STOP 1 (migration, chat 1) and ruling 1: the four files' mark clashed with another lane's (`20261218210000`, Lovable lane LPRICE, on dev as #236); the files moved to the names and marks `20261219010000` to `20261219010300` / `20261219020000` to `20261219020300` (point 1); the three questions answered (point 3); point 5 (migration linter: one mark in two files, name-versus-mark order) and point 6 (the worker's message instruction, with the census of ad-form codes) built here.
- STOP 2 and ruling 2: file 3's proof (b) asserted an `EXPLAIN` text and raised on ethio-staging; the file's proof was corrected in place by the supervisor's script (DEC-345); point 3, the linter refusal of an `EXPLAIN`-text assertion from floor `20261219010000`, built here.
- STOP 3 and ruling 3: files 3 and 4 applied and read back; STEPS 4 to 8 in this chat; the types patch applied as its own commit.
- STOP 4 (two questions) and ruling 4, whose points stand here:
  - point 1: ruling 1 point 3 is WITHDRAWN. `scripts/notices/events.txt`, `src/lib/notice-events.ts`, NCT-7 of `e2e/notice-control.spec.ts` and `EVENT_CONTROL` of `e2e/helpers/notice-panel-paths.ts` stay as at the base. The ruling's premise was wrong (an event with no words falls to the general notice): `src/features/notices/notice-words.ts:113` (`satisfies Record<NoticeEvent, NoticeKind>`), NW-8, NW-9 and NW-10 of `src/features/notices/notice-words.test.ts` and NWC-3 of `src/features/notices/notice-words.census.test.ts` refuse it. The next task (bundle 1) replaces `messages.received` by two events, one for buying and one for selling, and lands their lists, kind rows and words together. Until then the database rows of `messages.received` (migration `20261219010000`) stand with no client entry; no market's `messaging_open` is on, so no person receives such a notice.
  - point 2: MSJ-1, MSJ-2 and MSJ-3 stay proof lines (§12); the remover and those three as browser tests go to bundle 1's migration stop.
  - point 3: accepted as they stand: MSD-4's change; my lines in `e2e/helpers/scratch-market-rows.ts` (the one remover of a scratch market also removes its message jobs; this file is not named by the brief); the two review fixes of `1339c66fd` (a job's kind is narrowed by a type guard instead of reading any other word as `listing`; the message stand-in reads the one shared marker pattern); MSJ-6 shown without a red first.
  - point 4: the judge at once answering `switch_off` on ethio-staging is expected (`screening_first` and `screening_second` are switched off by staff since 6 Dec); the log line is under Limits.
  - point 5: the supervisor read CI run 50442979195 as proving the deny spec whole, lanes included; the run's lanes were skipped (§11). This chat re-ran the whole spec on the final tree: 16 passed.
- STOP 5 (open): ruling 4 point 1 leaves `messages.received` out of the two lists and NCT-7 as it is; three browser tests read the database's rows against the events file and are red on CI's first full run (§11, `stop-5.md`). Waits for a ruling; the options and my recommendation are in the stop.
- Other departures from the brief, each mine:
  - the sender reads a hidden message's code through the route's answer (the brief's contract 7), not through `conversation_messages`, which stays as contract 5 words it;
  - the two message tasks sit on the ad judges' features (`screening_first`, `screening_second`) with their own task ids and version lines; they are pinned by the GWC-16 record and stamped into a verdict as `screening_message_first:1`; they are not part of `codeRulesVersion` (§13);
  - `scripts/public-surface-allowlist.txt`'s `my_conversations` line names the function and carries no argument list, so contract 9's "follows the signature" changed nothing there;
  - MSJ-4 to MSJ-6 plant a delivered message by writing its `state` and `delivered_at` on the scratch row, as MSD-4 does; MSJ-5 calls `message_notify_received` through the service client, as the judge and the fallback do, on two planted delivered messages;
  - the three feature guides (`docs/features/conversations.md`, `screening-pipeline.md`, `ai-gateway.md`) gained the b2 sections.
- Dev moved during the task (`origin/dev` is `196116b53`, #236, 7 files, none of them in §2 — `comm` of the two lists is empty; `git merge-tree --write-tree origin/dev HEAD` writes a tree with no conflict). Nothing was merged or rebased.

## 11. CI

- The base's CI (`e7c7b28e1`, from `stop-1.md`, read there with the two-step SHA check): `Commit: e7c7b28e19ffd9c33bea3338e8a8c19ffebf8de4 (short e7c7b28)`, `Conclusion: SUCCESS`, `Completed (UTC): 2026-12-18T14:11:16Z`, `Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50309883847`. Today's dev root `ci-status.md` is at `196116b536789b32cf933f5977c747edb850c52e` (SUCCESS, run 50385931974).
- Reds of earlier turns: none read (the base was green).
- This pull request's own runs (draft [#235](https://github.com/tesfayekb/ethio-marketplace/pull/235)): run 50369757200 (head 40bce1e83), 50412593552 (head 6e6617102) and 50431317651 (head 5ed71f9a2): each red in one job only, `E2E preflight (migration parity, staging)`, class "staging behind" (a migration stop's expected red: the four files were not yet applied); not re-run, per the rulings; the red went away once the files were applied. Run 50442979195 (head 6b6975e78): every job green, but `ci-evidence`'s `docs/tracking/branches/cursor/stage3-b2/ci-status.md` reads `Lanes: skipped: draft pull request`, with `E2E lanes`, `First-paint bundle budget (gzipped ceiling)` and `Promote to main` skipped: a draft's run proves no browser lane. The pull request goes ready before the final push so the final run judges them.
- The final push's run: run 50467426307, head `cc210c65d` (the report on the reviewed code tree; `ci-status.md` of `branches/cursor/stage3-b2`: `Conclusion: FAILURE`, `Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9b7595499d3d… (1 read: 50466909505 not green)`). Green: every job but three, including both `E2E lanes` summaries, 14 of 16 numbered lanes, smoke, e-mail, webkit and repeat (93 of 1715 tests repeated), the first-paint budget, the migration linter, the preflight (staging holds the four files), gitleaks and semgrep. Red: `E2E lanes / Lane 5`, `E2E lanes / Lane 12` and the merged verdict `E2E (Playwright, ethio-staging)` (its own log: "E2E failed — see docs/tracking/branches/cursor/stage3-b2/e2e-last-failure.md"). The evidence reads `Passed: 3462 · Skipped: 476 · Failed: 6`, six gating failures in three tests, each in both projects: NCT-4 and NCT-7 (`e2e/notice-control.spec.ts`, shard 5) and NTC-10 (`e2e/notifications-core.spec.ts`, shard 12). Cause: class (e), mine. Migration file 1 inserts the event `messages.received` and its e-mail channel row (`enabled = false`) into `notice_events` and `notice_event_channels`; the three tests read those tables and compare them with `scripts/notices/events.txt` (NCT-4: the member events listed; NCT-7: every event-channel row enabled; NTC-10: the table equals the file); ruling 4 point 1 keeps the file and NCT-7 as at the base. Reproduced on this machine against ethio-staging (which holds the four files): `bun run e2e:local -- e2e/notice-control.spec.ts e2e/notifications-core.spec.ts --grep "NCT-4|NCT-7|NTC-10" --retries=0` → `6 failed` (both projects), the same three bodies as CI's. Not re-run (a red of class (e)). Also in the evidence: one flaky pass (`FCR-35` `/legal/accept` as member, `mobile-360`, shard 6: the read `/api/media/photo-links` failed and the screen said nothing; the flake ledger holds it twice, 2026-12-03 and 2026-12-19, so not three in seven days; not this task's files) and the server-error census (§13). The pull request is a draft again for the stop (`gh pr ready --undo`); the stop's push runs no browser lane.

## 12. Limits

- MSJ-1, MSJ-2 and MSJ-3 (a passed message delivered, a hidden message hidden with its code read by its sender, a message the judge did not answer delivered by the fallback) are not browser tests. Reason: a message's verdict names no ad, `screening_verdicts_final` deletes a verdict only when the ad it names is gone (`supabase/migrations/20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql:65-77`, trigger at `:217`), so a scratch test that made one could never remove it. Held instead by: the migrations' own proofs under their rollback (file 2's proof (d): each verdict's outcome; file 3's proof (d): the fallback's branches; file 3's proof (e): the freeze), by MJA-1 to MJA-10 (the route's reading of each outcome) and by MJW/MJT for the worker. Ruling 4 point 2.
- On ethio-staging the judge at once answered `switch_off` in every browser run (`[screening-at-once] <job> switch_off asked 0 clean 0 unavailable 0`, e.g. `[screening-at-once] 1b4c235b-0c7a-4f0e-8117-e9c58fad3107 switch_off asked 0 clean 0 unavailable 0`), so no browser test reaches a decided verdict and no live provider was called. Expected: `screening_first` and `screening_second` are switched off by staff since 6 Dec (ruling 4 point 4). The real provider's behaviour inside the three-second and eight-second windows was therefore never exercised by a run of mine; the windows are held by unit tests with fake timers (MJA, MJT, MJW) and by AIG-66.
- The live `screening_policy` rows are not readable from here; ruling 1 point 6's census of "ad-form codes" is held by shape (the instruction forbids such a code and `messageAnswerOk` refuses an answer whose code names any box but `description`), not by a list.
- The pinned registry list of IBR-1 (89 entries, release 103) was typed from my own knowledge of the registry, with no network (`curl` and a registry download are outside my rules); the supervisor should compare it with the published release. Honduras (28) is the one entry the brief names.
- Local runs: `bun run checks` has 28 NOT RUN lines, each named in §5; browser runs only by test id and the owed whole run (§5); the e2e build on this machine ran without issue.
- The first measurement of the first-download figures read 0.2 to 0.4 KiB above the base on every page; I did not trust it. Clean rebuilds of both sides (a scratch copy of the base under `/tmp/ethio-scratch/cursor-stage3-b2/base`, the tree) read a mean +0.06 KiB, a minimum 0.0 and a maximum +0.2 KiB over 70 pages, with the multiset of raw sizes of every chunk under `dist/client/assets` identical. The one chunk whose text differs beyond hashed names is `app-version` (an 803-byte chunk holding the build's timestamp, `VITE_APP_VERSION`), which re-hashes every chunk that imports it; the per-page differences are the gzip of different hash names, not code. `bun run checks` on the tree: `bundle-budget › Check the first-paint budget` PASS, `the NEAR band (R4)` PASS, `0 NEAR`. The brief's chunk-graph premise (the changed modules are under `src/server/` and `src/routes/api/`, so no page's first download imports them) holds: no file of `src/**` outside `src/server/`, `src/routes/api/` and the type-only `src/lib/door-codes.generated.ts` and `src/integrations/supabase/types.ts` changed.
- The one push took three tries: the first two ended with `fatal: could not read Username for 'https://github.com'` (git's `osxkeychain` helper waited on this machine's keychain for about a minute and returned nothing); a dry run with `GIT_TRACE=1` then read the credential after a minute, and the third push landed `6b6975e78..cc210c65d`. Nothing reached the remote before it; no secret was printed.
- Scratch copies and outputs of this chat live under `/tmp/ethio-scratch/cursor-stage3-b2/` (the base copy, build and run outputs): the operator's to remove.

## 13. Findings

- A built screening kind whose verdict has no remover (the class the supervisor numbered INC-1674 in ruling 4 point 2). `screening_verdicts_final` (`supabase/migrations/20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql:65-77`, trigger `:217`) allows a DELETE only when the verdict's ad is gone; a message's verdict is written with `listing_id` NULL (file 2's proof writes it so, `supabase/migrations/20261219010100_0a385a09-a96f-4433-8937-e7d543b48c31.sql:1002`), so it has no remover, outlives its message and its account, and no scratch test can make one. Planned: bundle 1's migration stop gives the verdicts row of every kind that is not an ad its own branch, with a census refusing a built kind without one (ruling 4 point 2).
- `ci-evidence` and a draft pull request: a ruling read run 50442979195 as proving the browser lanes while `docs/tracking/branches/cursor/stage3-b2/ci-status.md` (commit `6b6975e`) reads `Lanes: skipped: draft pull request`. Raised so the next ruling reads the lane line, not the job count.
- The message judge tasks are not in `codeRulesVersion` (`src/server/screening/rules-version.ts`, CF-SCW-2's `RULES_MODULES`): a change to `MESSAGE_FRAME` or the two instructions is caught by GWC-16 (`scripts/conformance/ai-task-versions.txt`, one line per task version) and by the verdict's own `model_version` (`screening_message_first:1`), not by the rules version that re-judges ads. I read law 9 that way (a message's verdict is never re-judged by a rules change); the supervisor confirms (§14, DEC).
- CORRECTION to my stop 4: it said "I found no census that compares" the database rows of `messages.received` with the two lists. That was wrong. I had searched `scripts/` and `src/`; three BROWSER tests compare them (NCT-4, NCT-7 of `e2e/notice-control.spec.ts`, NTC-10 of `e2e/notifications-core.spec.ts`), they run only in CI's lanes and on a backend that holds the migration, and they are red on the first full run (§11). `messages.received` is in `notice_events` and its channel table (the migration, ethio-staging, CI's temporary backend) and in neither client list (`scripts/notices/events.txt`, `src/lib/notice-events.ts`). Open as stop 5.
- Server-error census of run 50467426307 (DEC-083, non-gating), off the allowlist: `screening-at-once screening job [account id] left for the minute run at second` ×96 (shard 13 and the repeat lane, among MSJ-4, MSJ-5 and MSD-4). It is MY line: `worker.ts` logs a job the first judge sends on to the second (the judge at once's `firstOnly`) through the run's `log`, which the at-once path wires to `logRouteError`, so a normal hand-off to the minute run reads as `[ssr-error]`. Not a failure, so the census is the wrong place for it; the supervisor rules whether it goes to `log.info` (a worker change) or to the census allowlist. The `screening-start … refused transport` lines (21, shards 2, 5, 9, 13, 16: ad tests FSL-2, PR-23, LG-16 …) are not new: the b1 lane's evidence (`docs/tracking/branches/cursor/stage3-b1/e2e-last-failure.md` at `df309644c`, tree before this task) holds the same four lines with 10, 3, 3 and 1.
- Premise (8) of the brief (the minute run's staff list and alarm for a message job that fails `tries.max` times): named for task b3 in `stop-1.md`; nothing built here.
- The first-download figures moved by build-stamp noise only (§12); the chunk `app-version` re-hashes the whole client on every build, so any two builds' per-page figures differ by up to 0.2 KiB with no code change. A comparison of builds should therefore compare raw chunk sizes, which this report does.
- Security: no hole met. The public repository carries nothing of an unfixed hole in this diff (the verdict-retention finding above describes a missing remover, not an exploit).

## 14. Records

- register row — screening pipeline (`docs/governance/mechanisms.md`): kinds `listing`, `message` (cursor-stage3-b2); the message kind's judge at once and its fallback: `src/server/messages/judge.ts` with `screenMessageNow` (`src/server/jobs/screening-run.ts`) and `message_fallback(uuid)`; its guards CF-MSG-5 and CF-MSG-6 (`scripts/conformance/messages-store.ts`).
- register row — the IBAN table of the message rules (`src/server/messages/rules.ts`, `IBAN_LENGTHS`): held by `scripts/conformance/iban-registry.test.ts` (IBR-1, IBR-2) against a pinned copy of the registry's release 103.
- register row — the migration linter (`scripts/check-migrations.sh`, `scripts/conformance/migration-reader.ts`): refuses one mark declared by two files, a file whose name and mark disagree in order, and an `EXPLAIN` text assertion in a proof from floor `20261219010000`; planted fixtures under `scripts/fixtures/` (MGR-32, MGR-33).
- changelog — Stage 3 b2: every message is judged by the screening pipeline before the other person reads it (a judge at once of three seconds in the send route, the fallback between two people in good standing who have both written, one `messages.received` notice per conversation in the database, `my_conversations` paged by the pair, a hidden message listed to the other person only once it was delivered, Honduras in the IBAN table); no market's messaging switch is on and no screen calls the route.
- roadmap — Stage 3 phase 1, Cursor task b2 (every message judged before the other person reads it): done; next: task b3 (the alarms and the staff list for message jobs, if not reached through the ad pipeline's) and bundle 1 (the two message events with their lists, kind rows and words, the question kind, and a remover for the verdicts of every kind that is not an ad).
- INC — close INC-1669 (two conversations of one time lost across a page: contract 5, file 3, MSJ-6), INC-1670 (a message hidden before delivery answered to the other person: contract 5, file 3, MSD-4) and INC-1671 (Honduras missing from the IBAN table: contract 8, IBR-1).
- INC — a built screening kind whose verdict has no remover (§13; the class ruling 4 point 2 names): the verdict of a message names no ad and `screening_verdicts_final` deletes only an ad's.
- INC — a ruling read a draft pull request's green run as proof of the browser lanes (§13, §11): the draft's lanes are skipped.
- DEC — the two message judge tasks are pinned by their own task version records (GWC-16) and stamped as `screening_message_first:1` and `screening_message_second:1` on the verdict, not by the code rules version: proposed for the supervisor's confirmation (§13).
- slip — my first reading of the first-download figures (+0.2 to +0.4 KiB on every page) was a build-stamp artefact; I rebuilt both sides from clean `dist` and compared raw chunk sizes before reporting (§12).
