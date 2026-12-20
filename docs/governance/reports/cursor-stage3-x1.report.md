# Stage 3, Cursor's bundle 1 (DEC-704) — report

Base: e0c44b777 · Final code commit: 55ea727ef · Brief: docs/governance/briefs/cursor-stage3-x1.md (sha256 8fad5add59d7601442e2226cb06a0f83e27440d90e8b067b8d2569005d73a338)

CI read at the start of this chat (ruling 5): the last completed run of the lane, `0b9a27b4a`, run 50640523490: **FAILURE**, by the ruling's reading of it: the gating browser failures were MSJ-3 alone (lane 7, mobile-360, and the repeat lane); "Component tests" failed in PRR-4 alone (a timeout); everything else passed, the staging preflight included. NCP-12 was red in the two earlier runs (section 11), not in this one.

Review: READY · 0 BLOCKER · 2 MAJOR · 5 MINOR · on 55ea727 · tree 5c83fa47a64da15a0056d8bd24754459be29a30e

## 1. Done / not done, by part and step

- STEPS 1–3 (first chat): five migration files, two stops, rulings 1 and 2, applied on ethio-staging (parity at `20261219160400` per operator). Ruling 3 (stop 3): two correction migration files (`20261220100000`, `20261220100100`), applied and read back on ethio-staging per the operator; this chat wrote no SQL.
- STEP 4: types patch (cb6794934); ruling 4's types patch (c80e2c481).
- STEP 5: `report-review.ts`, `message-minute.ts`, `contact-hold.ts`, send core, worker question branch, notice words and events (parts A–C).
- STEP 6: unit tests on touched server modules and guards (part D).
- STEP 7: `messages-safety.spec.ts` (STL-1..4, BER-1..4), `messages-seller-tools.spec.ts` (SLT-1..3, MQS-1..3), MSJ-1..3 in `messages-judge.spec.ts`, `e2e/helpers/messages-scene.ts` (part E).
- STEP 8: `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2` (laws first, inside `bun run checks`), `bun run checks` (section 5).
- Feature docs (part F). Self-review and this report before the push.
- RULING 4 (this chat), on top of dev's merge taken by `merge --ff-only`: the ruling saved (sha256 `a32e84412d9d3d3c15bfd15c7f924829d3c46aaf68ffba4721efa11bab0645e1`) and its types patch (c80e2c481); then ruling 3's points 2 to 8:
    - K2 (a) and point 2 (856ef9189, 418524eae): `contact-hold.ts` reads `messaging.strikes` of the standing, not the total (DEC-711), with `contact-hold.test.ts` (STA-9: a posting strike alone replaces nothing; a messaging strike beside it replaces and reads only the sender) and `send.test.ts`'s standing default and STA-8 on the two tracks; the guard CF-MSG-10 (no reader of `standing_state` or `my_standing` takes the total), its planted proofs and its wired line; `my_standing` is its one allowance line.
    - K2 (b), (d): the `contactHeld` sentence of `refusal-classes.txt` (the viewer's own live strike on the messaging track, DEC-710); the comment of `message-minute.ts`'s item 3 (what `reply_speed_due` bounds).
    - point 3 (a21e2829c, INC-1677): `standing_strikes`, `standing_limits` and `staff_cases` move from EXEMPT to RESET in `pool-reset-map.ts`; `reapPoolAccount` deletes the limits and the cases before the strikes they name; the law PRR-4 holds each table the pipeline writes for a judged person against the map.
    - points 4, 6, 7(a) (53cf0ce40): `msgJudgeHide` is ONE run that asserts a judge was asked and the message hidden under its code and carries the job row it found; `expireOpenJobLease` and the three-try loop are gone; `jobFirst` stands (part K); STL-4 also reads a struck seller's contact as a clean buyer and a posting-strike buyer's contact; the letters-only nonce `msgNonce` is the random part of every message text of the judge, safety and seller-tools specs (BER-2; the four texts that carried `randomUUID()` too); MSJ-3's two assertions carry the rows the fallback decides on.
    - NOT DONE, a STOP (stop 4): MSJ-3's cause was not named by the one local read (it passed on ethio-staging), and NCP-12's two red runs name no file this task changed. Neither was "fixed" then; ruling 5 answers both.
- RULING 5 (this chat; the supervisor's answer to stop 4, saved as `docs/governance/briefs/cursor-stage3-x1-ruling-5.md`, sha256 `d23121420ede70895ad83ae6942a4dc132302c28936aba9c5668403f5abe0b23`, equal to the stated value; commit 581b55418):
    - point 1 (NCP-12): not mine (INC-1683, Lovable's lane LNCP); `src/features/admin-notices/**` untouched; a red NCP-12 on this push is named under Limits (section 12), with no fix push. Dev now carries LNCP's two files (section 11); not taken, the ruling says when.
    - point 2 (PRR-4, 479b154b7): measured, not guessed (section 4); the cost is one read of the whole SQL catalogue, which this file cannot share, so the test runs under kit.ts's `TREE_SCAN_MS` with the measured times in a comment beside it; every assertion and planted case stays. Ten runs: section 5.
    - point 3 (MSJ-3, 55ea727ef): the language is proven under the rules version of the verdict the fallback reads, read from the rows by the new `msgFallbackRead` (`e2e/helpers/messages-scene.ts`); assertions unchanged (one added, section 10). Section 4 and section 13 hold the cause.
    - point 4: gate whole on the final code tree, MSJ-1..3 and PRR-4 by id, the OWED RUN of the 21 specs one project at a time (section 5), then the one push.

## 2. Files changed

`git diff --name-only e0c44b777` (106 paths at the last code commit 55ea727ef, stop 4's file included: the 105 of the earlier list plus the ruling-5 brief; this chat changed three files already in it, `src/test/pool-reset-map.test.ts`, `e2e/helpers/messages-scene.ts` and `e2e/messages-judge.spec.ts`). The paths under `src/components/`, `src/features/feed/`, `src/lib/filter-param*`, `src/routes/dev.style.tsx` and `scripts/route-budgets.mjs` came in with dev's merge into the pull request (the operator's, taken by `merge --ff-only`), not from this lane.

```
docs/features/conversations.md
docs/features/notifications-core.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage3-x1-ruling-1.md
docs/governance/briefs/cursor-stage3-x1-ruling-2.md
docs/governance/briefs/cursor-stage3-x1-ruling-3.md
docs/governance/briefs/cursor-stage3-x1-ruling-4.md
docs/governance/briefs/cursor-stage3-x1-ruling-5.md
docs/governance/briefs/cursor-stage3-x1.md
docs/governance/reports/cursor-stage3-x1.report.md
docs/governance/reports/cursor-stage3-x1.stop-1.md
docs/governance/reports/cursor-stage3-x1.stop-2.md
docs/governance/reports/cursor-stage3-x1.stop-3.md
docs/governance/reports/cursor-stage3-x1.stop-4.md
e2e/helpers/messages-scene.ts
e2e/helpers/notice-panel-paths.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/scratch-market-rows.ts
e2e/helpers/screening-judge.ts
e2e/helpers/screening-moves.ts
e2e/helpers/users.ts
e2e/messages-judge.spec.ts
e2e/messages-safety.spec.ts
e2e/messages-seller-tools.spec.ts
e2e/notice-control.spec.ts
e2e/notifications-core.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/door-words-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/messages-codes-allowlist.txt
scripts/conformance/messages-codes.ts
scripts/conformance/messages-ladder.ts
scripts/conformance/messages-store.test.ts
scripts/conformance/messages-store.ts
scripts/conformance/messages-total-allowlist.txt
scripts/conformance/notice-events-allowlist.txt
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/shared-value-tables.txt
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/notices/events.txt
scripts/public-surface-allowlist.txt
scripts/route-budgets.mjs
src/components/marketplace/filter-sheet.test.tsx
src/components/marketplace/filter-sheet.tsx
src/components/marketplace/find-bar.test.tsx
src/components/marketplace/find-bar.tsx
src/components/marketplace/sort-sheet.test.tsx
src/components/marketplace/sort-sheet.tsx
src/components/shell/filter-chips.test.tsx
src/components/shell/filter-chips.tsx
src/components/shell/filter-draft.test.tsx
src/components/shell/filter-draft.ts
src/components/shell/filter-kinds.test.ts
src/components/shell/filter-panel-body.tsx
src/components/shell/filter-panel-facade.tsx
src/components/shell/filter-price.test.tsx
src/components/shell/filter-price.tsx
src/components/shell/filter-range.test.tsx
src/components/shell/filter-range.tsx
src/components/shell/table-filters.test.tsx
src/components/shell/table-filters.ts
src/features/ad-page/ad-page-refusals.ts
src/features/feed/find-spec.test.ts
src/features/feed/find-spec.ts
src/features/notices/notice-words.census.test.ts
src/features/notices/notice-words.test.ts
src/features/notices/notice-words.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-member.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/filter-param.test.ts
src/lib/filter-param.ts
src/lib/notice-events.ts
src/routes/api/messages/send.test.ts
src/routes/dev.style.tsx
src/server/jobs/message-minute.ts
src/server/jobs/screening-run.test.ts
src/server/jobs/screening-run.ts
src/server/messages/contact-hold.test.ts
src/server/messages/contact-hold.ts
src/server/messages/report-review.test.ts
src/server/messages/report-review.ts
src/server/messages/rules.ts
src/server/messages/send.ts
src/server/screening/claim-shape.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
src/test/pool-reset-map.test.ts
supabase/migrations/20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql
supabase/migrations/20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql
supabase/migrations/20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql
supabase/migrations/20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql
supabase/migrations/20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql
supabase/migrations/20261220100000_11be9a40-b946-4465-9c16-ce8356de8a28.sql
supabase/migrations/20261220100100_7448a725-c88d-4508-8715-9fc6b272b7d7.sql
```

New files, proved by `git ls-files --error-unmatch`: `scripts/conformance/messages-total-allowlist.txt`, `docs/governance/briefs/cursor-stage3-x1-ruling-3.md`, `docs/governance/briefs/cursor-stage3-x1-ruling-4.md`, `docs/governance/briefs/cursor-stage3-x1-ruling-5.md`.

## 3. Behaviour contract — answer tables before → after

Summarised by contract (full tables in stop-2 and the migrations): ladder (`standing_apply`, `my_standing`, gate consumers), block/end/report doors, seller tools and questions, split notices (`messages.received_*`, eight new events), send `textToStore` after `checkMessage`, minute work (`reviewReports`, `message_remind_run`, `reply_speed_run`), question kind and `screening_verdicts_gone`. Screens and LX1 modules out of scope.

This chat's one change of behaviour: the TypeScript replacement of a contact and the Away reply (`contact-hold.ts`, `holdsStrike`) answer true for a MESSAGING-track strike of the sender only (before this chat: for any strike in the total); `reveal_listing_contact`, `message_fallback` and the Away reply in SQL already read the messaging track (ruling 3's two migration files). The standing answer's total is read by no decision (CF-MSG-10).

## 4. Censuses

- Readers of the standing's total (ruling 4's K2): CF-MSG-10's census over the last SQL declarations (`readCatalogue`) and over `src/server/**` (not tests): one reader of `standing_state` or `my_standing` that hands the total on, `my_standing`, the person's own standing shown whole (the guard's one allowance line); `contact-hold.ts` was the TypeScript reader that took the total and now reads `messaging.strikes`.
- Tables the pipeline writes for a judged person (point 3's audit): the writers found by `ladderWritesOf` over the catalogue and the closure of `screening_apply`, `screening_record`, `screening_claim`, `message_fallback`, `message_store`. `standing_strikes`, `standing_limits`, `staff_cases`: `standing_apply` (reached by `screening_apply`) — now RESET. EXEMPT lines whose table a function in that closure also writes, each left as it stands (a row exists only when the person's own door made it, or the account is never deleted and the line says no lease reads it): `listing_questions` (`screening_apply`; `listing_question_ask` makes the row), `messages`, `conversations`, `conversation_parties` (`message_store`, `message_fallback`, `screening_apply` update a row the person's send made; the messaging tests use scratch accounts), `notices`, `notice_outbox` (`notify_emit` tells a judged person of `standing.strike` and `standing.limit`: the line says no test reads a pooled account's list; the readers of a notices list by grep are `notice-control.spec.ts`, `notifications-core.spec.ts`, `messages-judge.spec.ts` and the helpers `notice-paths.ts`, `notice-panel-paths.ts`, `messages-scene.ts`, `scratch-market-rows.ts`; I did not verify that each reads a scratch user), `screening_verdicts`, `screening_appeals` (cascade with the listing or the account, per their lines). Not reached by that closure: `message_mail_pace` (`notice_outbox_pace`, `message_mail_returned`), `conversation_blocks` (`conversation_block`, `conversation_unblock_staff`), `seller_tools` (`seller_away_set`, `reply_speed_core`), `saved_replies`, `notice_seen`: left EXEMPT.
- Message texts with a random part: `rg` over the four messaging specs and the scene helper for `toString("hex")` and `randomUUID()` in a text: none left in `messages-judge`, `messages-safety`, `messages-seller-tools`, `messages-scene.ts`; three in `messages-deny.spec.ts` (section 6).
- PRR-4's time (ruling 5 point 2), measured by laps written to a scratch file from inside the test (temporary, reverted) and by vitest's own JSON report: inside vitest on this machine `tablesWithUserColumn()` 1 ms; `readCatalogue(process.cwd())` 2703 ms (709 functions, 697 migration files replayed); `judgedPersonTables` over the real catalogue 44 ms; the planted catalogues and their walks 1 ms in all; the test 2748 ms. `reaches` builds a regex for each visited function and each function name (24,786 builds for one pipeline function's walk over the real catalogue, 36 functions visited; 40 ms in a scratch script under bun, a different engine, where the read took 0.7 to 0.8 s): the same split, and not the cost. Where the cost is shared: no other test of `src/test/pool-reset-map.test.ts` reads the catalogue (PRR-1..3 read `types.ts` and the map), and each test file has its own module graph, so a read cannot be shared across files either. A node environment for the file was tried (`// @vitest-environment node`, temporary): `src/test/setup.ts` needs `window`, so it does not run. CI's own run took 5701 ms against the default 5000 ms.
- MSJ-3's rows (ruling 5 point 3): the fallback reads a message's language from `screening_verdicts` joined to the sender's messages of the conversation, ordered by `(o.id = v_msg.id) DESC, v.created_at DESC, v.id DESC` (migration `20261220100000`, step 2). The scene's sender messages are the first (`one`) and the third (`waiting`): `msgFallbackRead(waiting.id, [one.id, waiting.id], "MSJ-3")` reads exactly those rows (`item_kind = 'message'`, language not null, the database's own order, the message's own first) and the two runs are planted under its `rules_version` and `language`. On ethio-staging the third message has no verdict (the lane seed is off), so the first message's `e2e-judge+c9d6bb044aa9` is read, as before; on CI's lane-seeded backends the third message's own `first` verdict (`en`, `c7.f3.s3.a3.a76f89bb+c9d6bb044aa9`) is read.
- Calls of `jobFirst` and `runWorkerOn`: `e2e/helpers/screening-moves.ts:235` (`pipelineMove`), `e2e/helpers/screening-judge.ts:87` (`runWorkerOn`), `e2e/helpers/messages-scene.ts` (`msgJudgeHide`); the specs call them through those (section 5's OWED RUN names the 21).

## 5. Tests

RULING 5 (this chat), on the final code tree 55ea727ef:

- Gate (DEC-374): `bun run typecheck` pass, `bun run lint` pass, `bunx vitest run scripts --maxWorkers=2` (208 files, 1254 passed, 1 skipped), then `bun run checks` whole: last line `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1270s`; fast line `checks (fast): 27 PASS · 0 FAIL · 1183s`. The NOT RUNs are the earlier list's, each with its reason in the run (below).
- PRR-4, ten runs in a row, `bunx vitest run src/test/pool-reset-map.test.ts --reporter=json`, the test's own duration in ms, all ten passed (7 tests each): 2529, 2491, 2498, 2506, 2492, 2593, 2510, 2654, 2597, 2702. Its window is `TREE_SCAN_MS` (30,000 ms): the largest is 0.09 of it, so each run is under half its window (15,000 ms) and under CF-SLOW-1's 0.5 mark; `bun scripts/ci/slow-tests.ts` on the last report: "7 tests timed, 0 past 0.8 of their timeout, 0 past 0.5". They are NOT under 2.5 s, the mark the ruling set for a 5 s window: the read cannot be shared (section 4), so the window is the declared one (section 10).
- MSJ-1..3 by id (`--grep "MSJ-[123] "`), alone, 0 retries, one project at a time, ethio-staging: `mobile-360` 2 passed, 1 skipped (MSJ-1, the lane seed); `desktop-1280` 2 passed, 1 skipped. MSJ-3 is green on staging as before; its lane-seeded path is the one the fix is for, and no run here has it (section 12).
- OWED RUN, the 21 specs whole and alone, 0 retries, ONE project at a time, 42 commands (21 specs, `mobile-360` then `desktop-1280`), ethio-staging: all 42 exit 0, none failed. Per spec, `mobile-360` / `desktop-1280` (passed, skipped): ad-translation-counts 6+1 / 6+1; ad-translation-jobs 8 / 8; admin-screening 30 / 30; admin-services 23+1 / 24; feed-index 15 / 15; mail-sender 5 / 5; messages-deny 8 / 8; messages-judge 5+1 / 5+1; messages-safety 8 / 8; messages-seller-tools 6 / 6; my-listings-doors 14 / 14; my-listings-screening 7 / 7; notice-control 7 / 7; notifications-core 10 / 10; posting-routes 40 / 40; screening-judge 10+2 / 10+2; screening-photos 4 / 4; screening-pipeline 22+1 / 23; screening-readings 7 / 7; screening-test-sets 3 / 3; screening-words 4 / 4. The skips are tests the specs themselves skip (a lane seed, a project); I did not read each skip's condition.

The earlier tree, 53cf0ce40 (stop 4's text, kept):

- Gate (DEC-374) on the final code tree 53cf0ce40: `bun run typecheck` pass, `bun run lint` pass (both inside the run below, and by hand on the touched files), `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1215s`; fast line `checks (fast): 27 PASS · 0 FAIL · 1132s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`. NOT RUN, each with its reason from the run: the Actions-API steps of `scope`, `lovable-guard-ran` (a GitHub run only); `actionlint` and `gitleaks` (pinned linux/x64 binaries, this machine is darwin/arm64); the install steps (dependencies already installed); `dependency-audit` (the advisory service is not reachable); `e2e-preflight` (staging credentials the script never holds); the `e2e` merge steps and `promote` (GitHub's artifacts, only CI promotes); semgrep's SARIF upload (only GitHub receives it).
- One law was red before the gate and fixed at its root: `CF-KIT-7` (every `readAllowlist` caller hands its census's finding keys) over my five call sites in `messages-store.test.ts`; they now hand variables named for what they hold.
- Unit and law proofs of this chat's parts, red first where a defect was fixed: `contact-hold.test.ts` STA-1..7 and STA-9 (the TypeScript reader was shown red on the old total reader before the change); CF-MSG-10 (green on the real tree, red on the old reader, red on each planted bypass, the allowlist's stale and expired lines fail) in `messages-store.test.ts`, its caller in `wired.test.ts`; PRR-4 in `src/test/pool-reset-map.test.ts` (red with the three tables EXEMPT, green after the move; planted pipelines with a nested caller, a writer's extra table, `DO UPDATE SET` and `FOR UPDATE` that name no table).
- Browser runs by id, each alone, 0 retries, `mobile-360` and `desktop-1280` in one command, on ethio-staging (the lane seed is not there): MSJ-1 skipped in both; MSJ-2, STL-3, STL-4, SLT-2, NCT-5, AP-20, LG-20 passed on the first run; MSJ-3, STL-1, STL-2 were red once (name-lookup failures `ENOTFOUND` in MSJ-3 and STL-1's runs; STL-2's 60 s timeout with no body) and passed on the same command run again. MSJ-2's one local census of the job row and MSJ-3's one local read of the fallback's rows are in stop 4.
- STL-4's two new assertions are green on staging against the corrected doors; they cannot be shown red from here (the pre-correction door is not on staging, and no SQL is written in this chat). BER-2's letters-only nonce changes no assertion.
- OWED RUN (ruling 3 point 8), the 21 specs whole and alone, 0 retries, both projects: `ad-translation-counts`, `admin-screening`, `messages-deny`, `messages-judge`, `messages-safety`, `messages-seller-tools`, `my-listings-doors`, `my-listings-screening`, `notice-control`, `notifications-core`, `posting-routes`, `screening-judge`, `screening-photos`, `screening-pipeline`, `screening-test-sets`, `screening-words` passed with both projects at once; `ad-translation-jobs`, `mail-sender`, `screening-readings`, `feed-index`, `admin-services` were red with both projects at once on the shared staging database and passed one project at a time (stop 4, section 3). The direct call lines of the worker helpers in these specs: `messages-judge.spec.ts` 204, 287; `messages-seller-tools.spec.ts` 247, 378, 483; `screening-judge.spec.ts` 117, 153, 160, 178, 197, 242, 269, 277, 297, 334, 578, 579; `screening-photos.spec.ts` 87, 124; `screening-words.spec.ts` 119; the other specs of the list reach them through `pipelineMove` and `msgJudgeHide`.
- What CI on the pull request proves instead: every test in its lane, the lane-seeded paths (MSJ-1, SLT-2's pass path, MSJ-3's fallback) and the repeat lane.

## 6. K2 — siblings that bypass the mechanism

- `e2e/messages-deny.spec.ts:159`, `:338` (message texts) and `:482` (a label): `randomBytes(4).toString("hex")`, the BER-2 shape the letters-only nonce replaced in the three specs the ruling names; left, out of scope.
- `e2e/messages-deny.spec.ts`, `e2e/mail-sender.spec.ts`: local `msgSend`/row helpers duplicate `messages-scene.ts` (earlier report; unchanged).
- Readers of the standing's total: none besides `my_standing` (CF-MSG-10's census, section 4).
- none new in `src/` for messaging doors (routes use `doorCall` / `callRoute`).
- greps run: `rg 'toString\("hex"\)|randomUUID\(\)\.slice' e2e/messages*.spec.ts e2e/helpers/messages-scene.ts`; `rg '\$\{randomUUID\(\)\}' e2e/messages-judge.spec.ts e2e/messages-safety.spec.ts e2e/messages-seller-tools.spec.ts`; `rg 'jobFirst|runWorkerOn' e2e/helpers`.

## 7. Allowlists and guards

- `scripts/conformance/messages-total-allowlist.txt`: 0 → 1 line, `my_standing | shows a person their own standing whole, as standing_state answers it (the two tracks, the total, the freeze and the list); nothing is decided on it | 2027-06-30`.
- CF-MSG-7, CF-MSG-8, CF-MSG-9 (earlier), CF-MSG-10 (this chat; its caller named in `wired.test.ts`; planted proofs in `messages-store.test.ts`); `messages-codes-allowlist.txt` nine lines (includes `conversationNotFound`, LX1 — section 13). Door grant-without-caller lines removed for doors now called from e2e; `seller_reply_speed(text)` one line remains until LX1.
- PRR-4 (a unit law in `src/test/pool-reset-map.test.ts`, run by the component and changed-test jobs).

## 8. Strings

24 keys from `notice-words.tsv` in `en-member.ts` / `am-member.ts` (earlier commit); `bun run i18n:usage` run on that tree. This chat: none (ruling 4: no new string).

## 9. Migrations

Seven files: `20261219160000` … `20261219160400` and the two correction files of ruling 3, `20261220100000` and `20261220100100` (read back on ethio-staging per the operator). This chat wrote no SQL and applied none.

## 10. Departures

- Part H: NTC-6 seller unseen includes `standing.strike` from posting hold; `/settings` ceiling 298 (DEC-296, CI 296.7 KiB). Part K: NCT-5 reads `may_mute` per event in `EVENT_CONTROL` (staff admin rows ship `may_mute` false though unlocked).
- `conversationNotFound` on messages-codes allowlist (ninth line) pending LX1 words.
- MSJ-1 / SLT-2 pass paths skipped or lane-only on staging by design.
- STL-4 (point 6): the buyer's POSTING strike is made by the ladder's own writer, `standing_apply`, called with the service role on the scratch buyer (an item id of its own), not by a refused ad through the pipeline: a refused ad needs the scratch market's own `auto_decide.listing` row, which the scene does not make. The strike is the writer's own row, reaped by `reapStanding`.
- Point 4 (MSJ-2): the job row read before `runWorkerOn` is in `msgJudgeHide`'s failure message (every hide carries it), not only in a one-off local print; the print itself was temporary and is not committed.
- PRR-4 (ruling 5 point 2): the cost is not removed, a window is declared. The ruling allows a longer per-test timeout only when the measurement shows one read of the whole catalogue that cannot be shared; it does (section 4: 2703 of 2748 ms, the one test that reads it, a test file's own module graph). The test takes `TREE_SCAN_MS` (kit.ts), the window CF-SLOW-1 reads from a call, with the measured times in the comment beside it. The ruling's "under 2.5 s" mark was for the 5 s window; the ten runs are 2.49 to 2.70 s (section 5), under half of the 30 s window.
- MSJ-3 (ruling 5 point 3): fixed in the scene as the ruling words it; one assertion is added: the verdict's language is checked to be a string (before, `String(read?.language)` planted whatever it held), beside the rules version's check that stood. No assertion is loosened. The proof of the lane-seeded path is CI's (section 12).
- NCP-12: not touched (ruling 5 point 1).

## 11. CI

Base dev `e0c44b777`: **SUCCESS** (run 50487577762, 2026-12-19T12:44:49Z). The last completed run of this pull request, read at the start of this chat, on `e7c7a831b` (two-step SHA check: the file's commit is the branch head I started from):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `e7c7a831b46f0ad218d10adbf2d833a42090d996` (short `e7c7a83`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-20T11:30:00Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50616762835
```

Reds of the pull request's own runs: run 50616762835: MSJ-3 (lane 7, repeat lane; `MSJ-3: the fallback delivers`, expected `delivered`, received `pending`; class: a test the lane-seeded backends turn red; the same failure in earlier runs on `dbde4fbf2` and `eb8442598`), the INC-1654 `screening-start … refused transport` lines (not this task's), and the staging aggregator job (a verdict over the lanes). Earlier runs: `b91b112` run 50587819561, `6c9ad93` run 50595723184, `5668084` run 50597882585 (fixes `caff212d5`, `b49b38d3e`), and the two "Component tests" reds on NCP-12 (run 50593305216 on 40e8ffb32, run 50599913550 on 47632b67f; green on 50616762835): causes in stop 4. No re-run of an infrastructure red in this chat.

Ruling 5's read (two-step: the file's commit is the one the ruling names): run 50640523490 on `0b9a27b4a`, completed 2026-12-20T15:17:25Z, **FAILURE**: MSJ-3 (lane 7 mobile-360 and the repeat lane), PRR-4 in "Component tests" (a timeout past the 5 s window, 5701 ms); the lane's `ci-status.md` line "Lanes: ran — no proven code tree" is the run's own, about proven trees. `origin/dev` moved during this chat to `ad4d9eff9`; `git diff --name-only HEAD...origin/dev` lists two paths, LNCP's (`src/features/admin-notices/notice-control-page-states.test.tsx`, `src/features/admin-notices/role-query.census.test.ts`, INC-1683); I did not take it (ruling 5 point 1: only when a later ruling says so).

The run on this push (head `9d62af01c`, the report commit over the code commit `55ea727ef`):

- The first run, 50670870450, completed **SUCCESS** with "Lanes: skipped: draft pull request": a draft pull request runs no browser lane, so it proved nothing of MSJ-3. The pull request had been left a draft by stop 4; the push's own step 9 is `gh pr ready`, which I ran.
- The run it started, 50672740112, completed 2026-12-20T20:20:39Z, **SUCCESS** on `9d62af01c`: "Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3ac55bfb00f3… (0 read)", i.e. every lane ran. Counted from `gh pr checks 237` at the end: 0 fail; Lane 7 (MSJ-3's lane) pass 14m29s; Lane repeat pass 20m58s; Component tests pass 16m3s (PRR-4 and NCP-12 included: neither red); the 16 lanes, the email, smoke and webkit lanes, the E2E preflight, the bundle budget, the guards, Semgrep, Gitleaks, CodeQL all pass. `e2e-last-failure.md` on `ci-evidence` reads "last E2E run 50672740112 passed".
- So the one MAJOR of this review that read "MSJ-3's lane-seeded path is proven by CI alone" is closed by this run: MSJ-3 passes on the lane-seeded backends in lane 7 and the repeat lane. NCP-12 was not red in it (the component job passed whole), without the LNCP fix, which this branch does not carry; I make no claim about why.

## 12. Limits

- Browser runs: ethio-staging only (`E2E_SUPABASE_URL`, the publishable key and the service key are set; names only checked). The lane seed is not on staging: MSJ-1 does not run there; MSJ-3, SLT-2's pass path and every lane-seeded path are proven by CI alone.
- MSJ-3's fix is proven locally only on ethio-staging, where the third message has no verdict of its own (the lane seed is off): the green there is the same one as before the fix. The difference that made it red on CI, the third message's own `first` verdict, exists only on lane-seeded backends; I cannot show the scene red-first or green on that path from here. The cause is named by the ruling from CI's rows (INC-1685); CI's run on this push is the proof, and the helper reads the rows the fallback reads, ordered as it orders them. Run 50672740112 (section 11) is that proof: green in lane 7 and the repeat lane.
- NCP-12 (INC-1683, Lovable's lane LNCP): not mine and not touched; if it is red on this push it stays red (ruling 5 point 1: no fix push). The fix is on `origin/dev` (section 11), not taken here.
- Specs whose global-state tests run in both projects at once against the one staging database fail by themselves (stop 4 section 3); I ran those five one project at a time, and report both.
- STL-2's first-run timeout and MSJ-3's, STL-1's first-run failures: two of the three carry `ENOTFOUND` lines; STL-2's has no log that names a cause. Green on the same command run again; named, not explained.
- STL-4's two new assertions: no red-first (section 5).
- `notice-control.spec.ts` / `notifications-core.spec.ts` as readers of a pooled account's notices: not verified one by one (section 4).
- Gap B: appeal pass for message/question not judged by worker (documented, not tested green).

## 13. Findings

- **NCT-5:** member events match migration `NOT locked`; staff admin events keep `may_mute` false (stage 2 b10); part K encodes both in `EVENT_CONTROL`.
- **msgJudgeHide / INC-1542 / INC-1678:** the three-try loop and the lease expiry are gone; `jobFirst` (part K) is the one mechanism and the hide is one run; a stranded claim fails the run with its job row in the message instead of being retried.
- **Repeat lane:** safety specs can leave buyers with messaging strikes; `reveal_listing_contact` answers `contactHeld` on later AP-20..22 in repeat (DEC-663 collateral): the pool reset now deletes the ladder's rows (INC-1677) so a leased account does not inherit them.
- **Specs with global state, both projects at once:** `ad-translation-jobs` (ATJ-2, ATJ-3, ATJ-8, `@global-state`), `mail-sender` (MSD-10..14), `screening-readings` (SRL-5, a count over the approvals), `feed-index` (FE-13, `feed_index_check_sweep` ran into the statement timeout 57014), `admin-services` (ASF-3 read `1–100 of 108`: the dials table draws 100 to a page, and the test expects every row of the overview on one; with the other project's scratch dial rows present the count was 108, alone it passed). ASF-3 is fragile near a hundred real-door dial rows: `admin-services.spec.ts:1303`.
- **Gap B:** `messageJudgesWith` returns failed try on `appeal` pass (`screening-run.ts`); SQL appeal branch exists; no e2e appeal judge green path.
- **Ninth allowlist line** `conversationNotFound` for LX1 (DEC-464 gap until screens land).
- **Contact hide at send time only** (`contact-hold.ts` header).
- **CF-MSG-6** not extended to `question` in guard text (kinds in SQL/worker).
- **PHONE_RE** false positives under strike (existing rules behaviour); BER-2's nonce keeps a test's own text out of it.
- **Load:** law vitest ~4 min under parallel gate; no flake.
- **Self-review of ruling 5's diff** (`git diff 0b9a27b4a..55ea727`, read whole; the earlier diff stands as stop 4's review): SCOPE: four paths, the brief, `src/test/pool-reset-map.test.ts`, `e2e/helpers/messages-scene.ts`, `e2e/messages-judge.spec.ts`; `src/features/admin-notices/**` untouched. BEHAVIOUR: none (tests and a helper). BANNED: no `!`, `any`, cast, `.first()`, `waitForTimeout` or `.only` added (a grep over the diff); one timeout raised, with its measured cause (MINOR, section 10). ONE MECHANISM: `TREE_SCAN_MS` and the catalogue's own reader are used; the one new reader, `msgFallbackRead`, sits beside `msgVerdicts`, `msgRows` and `msgFallbackReading` (none selects the fallback's verdict). TESTS: the assertions of PRR-4 and MSJ-3 are unchanged, one added (section 10); no red-first for MSJ-3 (MAJOR, section 12). MIGRATIONS: none. DOCS: no structural change, no feature doc touched. SECURITY: none. Counts, enumerated afresh on this tree from the report's open items (stop 4's line did not list its findings one by one, so I do not claim which they were): MAJOR 1, MSJ-3's lane-seeded path is proven by CI alone (section 12); MAJOR 2, STL-4's two assertions have no red-first (section 5). MINOR 1, PRR-4's window is declared where the cost stays (section 10); MINOR 2, the notices readers of a pooled account are not verified one by one (section 4); MINOR 3, `messages-deny.spec.ts`'s bypass siblings (section 6); MINOR 4, the first-run reds named and not explained (section 12); MINOR 5, ASF-3's fragility near a hundred dial rows (section 13).
- **PRR-4 (INC-1684):** the law's cost is the whole SQL catalogue read, 2.7 s inside vitest here and 5.7 s on CI; its window is now the whole-tree scan's. Other readers of `readCatalogue` (`rg 'readCatalogue\(' scripts src`): `scripts/conformance/messages-store.test.ts` (nine reads; I did not read their windows) and `scripts/doors/rows.ts:58`; `src/test/pool-reset-map.test.ts` is the only reader under `src/`.
- **MSJ-3 (INC-1685):** a scene that plants a proof for `message_fallback` must plant it under the rules version of the verdict the fallback reads (the message's own first), which a lane-seeded backend writes at send and staging does not. Other scenes that plant a language's proof under a version: `e2e/screening-test-sets.spec.ts:229` reads it from its run; I read no other.
- **NCP-12 (INC-1683):** Lovable's lane LNCP; the eight notice kinds grew the notice control page by about 70%, and whole-page role queries pass Testing Library's 1 s window. Named by the ruling; no change here.

## 14. Records

(Unnumbered, DEC-346; the supervisor assigns the numbers at the records turn.)

- register row — CF-MSG-10, the standing's total is read by no decision: a reader of `standing_state` or `my_standing` in the last SQL declarations or in `src/server/**` takes the total of the standing only with an allowance line (`scripts/conformance/messages-total-allowlist.txt`, `key | reason | until`); otherwise it names its track (`#>> '{messaging,strikes}'`, `#>> '{posting,strikes}'`, `.messaging.strikes`). Mechanism: `scripts/conformance/messages-ladder.ts`; guard: `scripts/conformance/messages-store.test.ts` (CF-MSG-10); caller: `scripts/conformance/wired.test.ts`.
- changelog — cursor-stage3-x1 (ruling 4): the replacement of a contact and the Away reply read the messaging track of the standing alone in TypeScript as in SQL (`contact-hold.ts`); CF-MSG-10 holds that no reader takes the total; the pool reset takes `standing_strikes`, `standing_limits` and `staff_cases` (PRR-4); a message hide in a test is one judge run.
- INC — the pool-reset map held the ladder's three tables EXEMPT while the pipeline writes them for an account's refused ad or hidden message, so a leased account could inherit a strike, a limit or a case; moved to RESET, reaped before the account is leased again, PRR-4 holds the map against the writer.
- INC — `msgJudgeHide` retried a judge-only run up to three times after expiring a lease, hiding whether one run reaches the message; replaced by one run that fails with its job row.
- INC — PRR-4 (`src/test/pool-reset-map.test.ts`) read the whole SQL catalogue under the 5 s default window: 2703 of its 2748 ms here, 5701 ms on CI, red in "Component tests"; it now runs under the whole-tree scan window (`TREE_SCAN_MS`), the measured times in the comment beside it.
- INC — MSJ-3 planted its language proof under the rules version of the sender's FIRST message's verdict, while `message_fallback` reads the third message's own verdict first, which a lane-seeded backend writes at send under the code's rules version; the scene now reads the verdict the fallback reads (`msgFallbackRead`) and plants both runs under its version.
- slip — a draft pull request runs no browser lane (a green run on a draft proves no browser test): the pull request was left a draft by stop 4 and was marked ready by this push's step 9; NCP-12 (INC-1683) is Lovable's lane LNCP's, fixed on `origin/dev`, not taken by this branch.
- roadmap — none.
