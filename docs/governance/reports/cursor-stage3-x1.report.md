# Stage 3, Cursor's bundle 1 (DEC-704) — report

Base: e0c44b777 · Final commit: 53cf0ce40 · Brief: docs/governance/briefs/cursor-stage3-x1.md (sha256 8fad5add59d7601442e2226cb06a0f83e27440d90e8b067b8d2569005d73a338)

Review: READY · 0 BLOCKER · 2 MAJOR · 4 MINOR · on 53cf0ce · tree 2f342ef24bc501dcf87b9f9904d63077b97d0e23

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
    - NOT DONE, a STOP (stop 4): MSJ-3's cause is not named by the one local read (it passed on ethio-staging), and NCP-12's two red runs name no file this task changed. Neither was "fixed".

## 2. Files changed

`git diff --name-only e0c44b777` (104 paths at the last code commit 53cf0ce40, plus this stop's own file). The paths under `src/components/`, `src/features/feed/`, `src/lib/filter-param*`, `src/routes/dev.style.tsx` and `scripts/route-budgets.mjs` came in with dev's merge into the pull request (the operator's, taken by `merge --ff-only`), not from this lane.

```
docs/features/conversations.md
docs/features/notifications-core.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage3-x1-ruling-1.md
docs/governance/briefs/cursor-stage3-x1-ruling-2.md
docs/governance/briefs/cursor-stage3-x1-ruling-3.md
docs/governance/briefs/cursor-stage3-x1-ruling-4.md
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

New files, proved by `git ls-files --error-unmatch`: `scripts/conformance/messages-total-allowlist.txt`, `docs/governance/briefs/cursor-stage3-x1-ruling-3.md`, `docs/governance/briefs/cursor-stage3-x1-ruling-4.md`.

## 3. Behaviour contract — answer tables before → after

Summarised by contract (full tables in stop-2 and the migrations): ladder (`standing_apply`, `my_standing`, gate consumers), block/end/report doors, seller tools and questions, split notices (`messages.received_*`, eight new events), send `textToStore` after `checkMessage`, minute work (`reviewReports`, `message_remind_run`, `reply_speed_run`), question kind and `screening_verdicts_gone`. Screens and LX1 modules out of scope.

This chat's one change of behaviour: the TypeScript replacement of a contact and the Away reply (`contact-hold.ts`, `holdsStrike`) answer true for a MESSAGING-track strike of the sender only (before this chat: for any strike in the total); `reveal_listing_contact`, `message_fallback` and the Away reply in SQL already read the messaging track (ruling 3's two migration files). The standing answer's total is read by no decision (CF-MSG-10).

## 4. Censuses

- Readers of the standing's total (ruling 4's K2): CF-MSG-10's census over the last SQL declarations (`readCatalogue`) and over `src/server/**` (not tests): one reader of `standing_state` or `my_standing` that hands the total on, `my_standing`, the person's own standing shown whole (the guard's one allowance line); `contact-hold.ts` was the TypeScript reader that took the total and now reads `messaging.strikes`.
- Tables the pipeline writes for a judged person (point 3's audit): the writers found by `ladderWritesOf` over the catalogue and the closure of `screening_apply`, `screening_record`, `screening_claim`, `message_fallback`, `message_store`. `standing_strikes`, `standing_limits`, `staff_cases`: `standing_apply` (reached by `screening_apply`) — now RESET. EXEMPT lines whose table a function in that closure also writes, each left as it stands (a row exists only when the person's own door made it, or the account is never deleted and the line says no lease reads it): `listing_questions` (`screening_apply`; `listing_question_ask` makes the row), `messages`, `conversations`, `conversation_parties` (`message_store`, `message_fallback`, `screening_apply` update a row the person's send made; the messaging tests use scratch accounts), `notices`, `notice_outbox` (`notify_emit` tells a judged person of `standing.strike` and `standing.limit`: the line says no test reads a pooled account's list; the readers of a notices list by grep are `notice-control.spec.ts`, `notifications-core.spec.ts`, `messages-judge.spec.ts` and the helpers `notice-paths.ts`, `notice-panel-paths.ts`, `messages-scene.ts`, `scratch-market-rows.ts`; I did not verify that each reads a scratch user), `screening_verdicts`, `screening_appeals` (cascade with the listing or the account, per their lines). Not reached by that closure: `message_mail_pace` (`notice_outbox_pace`, `message_mail_returned`), `conversation_blocks` (`conversation_block`, `conversation_unblock_staff`), `seller_tools` (`seller_away_set`, `reply_speed_core`), `saved_replies`, `notice_seen`: left EXEMPT.
- Message texts with a random part: `rg` over the four messaging specs and the scene helper for `toString("hex")` and `randomUUID()` in a text: none left in `messages-judge`, `messages-safety`, `messages-seller-tools`, `messages-scene.ts`; three in `messages-deny.spec.ts` (section 6).
- Calls of `jobFirst` and `runWorkerOn`: `e2e/helpers/screening-moves.ts:235` (`pipelineMove`), `e2e/helpers/screening-judge.ts:87` (`runWorkerOn`), `e2e/helpers/messages-scene.ts` (`msgJudgeHide`); the specs call them through those (section 5's OWED RUN names the 21).

## 5. Tests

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
- MSJ-3: not fixed. Its assertions carry the rows; STOP (stop 4). NCP-12: not touched; STOP (stop 4).

## 11. CI

Base dev `e0c44b777`: **SUCCESS** (run 50487577762, 2026-12-19T12:44:49Z). The last completed run of this pull request, read at the start of this chat, on `e7c7a831b` (two-step SHA check: the file's commit is the branch head I started from):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `e7c7a831b46f0ad218d10adbf2d833a42090d996` (short `e7c7a83`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-20T11:30:00Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50616762835
```

Reds of the pull request's own runs: run 50616762835: MSJ-3 (lane 7, repeat lane; `MSJ-3: the fallback delivers`, expected `delivered`, received `pending`; class: a test the lane-seeded backends turn red; the same failure in earlier runs on `dbde4fbf2` and `eb8442598`), the INC-1654 `screening-start … refused transport` lines (not this task's), and the staging aggregator job (a verdict over the lanes). Earlier runs: `b91b112` run 50587819561, `6c9ad93` run 50595723184, `5668084` run 50597882585 (fixes `caff212d5`, `b49b38d3e`), and the two "Component tests" reds on NCP-12 (run 50593305216 on 40e8ffb32, run 50599913550 on 47632b67f; green on 50616762835): causes in stop 4. No re-run of an infrastructure red in this chat. This chat's commits are not pushed when this report is written; the run on them is the next one.

## 12. Limits

- Browser runs: ethio-staging only (`E2E_SUPABASE_URL`, the publishable key and the service key are set; names only checked). The lane seed is not on staging: MSJ-1 does not run there; MSJ-3, SLT-2's pass path and every lane-seeded path are proven by CI alone.
- MSJ-3's cause: not named. The one local read passed; CI's logs hold no row. Stop 4 section 1 has the log and what this push adds.
- NCP-12's cause: not named (stop 4 section 2).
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

## 14. Records

(Unnumbered, DEC-346; the supervisor assigns the numbers at the records turn.)

- register row — CF-MSG-10, the standing's total is read by no decision: a reader of `standing_state` or `my_standing` in the last SQL declarations or in `src/server/**` takes the total of the standing only with an allowance line (`scripts/conformance/messages-total-allowlist.txt`, `key | reason | until`); otherwise it names its track (`#>> '{messaging,strikes}'`, `#>> '{posting,strikes}'`, `.messaging.strikes`). Mechanism: `scripts/conformance/messages-ladder.ts`; guard: `scripts/conformance/messages-store.test.ts` (CF-MSG-10); caller: `scripts/conformance/wired.test.ts`.
- changelog — cursor-stage3-x1 (ruling 4): the replacement of a contact and the Away reply read the messaging track of the standing alone in TypeScript as in SQL (`contact-hold.ts`); CF-MSG-10 holds that no reader takes the total; the pool reset takes `standing_strikes`, `standing_limits` and `staff_cases` (PRR-4); a message hide in a test is one judge run.
- INC — the pool-reset map held the ladder's three tables EXEMPT while the pipeline writes them for an account's refused ad or hidden message, so a leased account could inherit a strike, a limit or a case; moved to RESET, reaped before the account is leased again, PRR-4 holds the map against the writer.
- INC — `msgJudgeHide` retried a judge-only run up to three times after expiring a lease, hiding whether one run reaches the message; replaced by one run that fails with its job row.
- slip — MSJ-3's fallback assertion is red on CI's lane-seeded backends and its cause is not named; the push carries the rows in its message. NCP-12 has twice been red in the component job with no change to its files.
- roadmap — none.
