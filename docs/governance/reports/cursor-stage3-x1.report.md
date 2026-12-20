# Stage 3, Cursor's bundle 1 (DEC-704) — report

Base: e0c44b777 · Final commit: b49b38d3e · Brief: docs/governance/briefs/cursor-stage3-x1.md (sha256 8fad5add59d7601442e2226cb06a0f83e27440d90e8b067b8d2569005d73a338)

Review: READY · 0 BLOCKER · 2 MAJOR · 4 MINOR · on b49b38d · tree 4eb63d3dae21028c6ac54042570cfc6906d6a637

## 1. Done / not done, by part and step

- STEPS 1–3 (first chat): five migration files, two stops, rulings 1 and 2, applied on ethio-staging (parity at `20261219160400` per operator).
- STEP 4: types patch (cb6794934).
- STEP 5: `report-review.ts`, `message-minute.ts`, `contact-hold.ts`, send core, worker question branch, notice words and events (parts A–C).
- STEP 6: unit tests on touched server modules and guards (part D).
- STEP 7: `messages-safety.spec.ts` (STL-1..4, BER-1..4), `messages-seller-tools.spec.ts` (SLT-1..3, MQS-1..3), MSJ-1..3 in `messages-judge.spec.ts`, `e2e/helpers/messages-scene.ts` (part E). OWED RUN: `messages-deny.spec.ts` and `messages-judge.spec.ts` whole (38 passed, 2 skipped MSJ-1 on staging design); `notice-control.spec.ts` 38 passed, **NCT-5 failed** (see §13).
- STEP 8: `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2` (via `bun run checks` laws-first), `bun run checks` green locally (`checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1135s`); `bun scripts/brief/check-go.ts` no finding (parts G–I: gate fixes, CI hide specs, stranded-lease apply).
- Feature docs (part F). Self-review and this report before push.

## 2. Files changed

```
docs/features/conversations.md
docs/features/notifications-core.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage3-x1-ruling-1.md
docs/governance/briefs/cursor-stage3-x1-ruling-2.md
docs/governance/briefs/cursor-stage3-x1.md
docs/governance/reports/cursor-stage3-x1.stop-1.md
docs/governance/reports/cursor-stage3-x1.stop-2.md
e2e/helpers/messages-scene.ts
e2e/helpers/notice-panel-paths.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/scratch-market-rows.ts
e2e/helpers/screening-judge.ts
e2e/messages-judge.spec.ts
e2e/messages-safety.spec.ts
e2e/messages-seller-tools.spec.ts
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
src/features/ad-page/ad-page-refusals.ts
src/features/notices/notice-words.census.test.ts
src/features/notices/notice-words.test.ts
src/features/notices/notice-words.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-member.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/notice-events.ts
src/routes/api/messages/send.test.ts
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
supabase/migrations/20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql
supabase/migrations/20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql
supabase/migrations/20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql
supabase/migrations/20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql
supabase/migrations/20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql
```

## 3. Behaviour contract — answer tables before → after

Summarised by contract (full tables in stop-2 and migrations): ladder (`standing_apply`, `my_standing`, gate consumers), block/end/report doors, seller tools and questions, split notices (`messages.received_*`, eight new events), send `textToStore` after `checkMessage`, minute work (`reviewReports`, `message_remind_run`, `reply_speed_run`), question kind and `screening_verdicts_gone`. Screens and LX1 modules out of scope.

## 4. Censuses

Brief consumers grepped at base; STEP 5–7 additions wired in manifest, public surface, screening-hooks, pause-switches, wired.test.ts, e2e-select. none unaccounted in scope.

## 5. Tests

- New ids: STL-1..4, BER-1..4, SLT-1..3, MQS-1..3, MSJ-1..3 (MSJ-1 skips when `laneSeeded()` false on ethio-staging; CI temporary backend proves pass).
- OWED RUN logs: `/tmp/ethio-scratch/cursor-stage3-x1/e2e-owed.log` (NCT-5 red before part H; deny and judge green).
- Local gate: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1135s`; fast line `27 PASS · 0 FAIL · 1057s`.
- `bun run typecheck`: pass. `bun run lint`: pass.

## 6. K2 — siblings that bypass the mechanism

- `e2e/messages-deny.spec.ts`, `e2e/messages-judge.spec.ts`, `e2e/mail-sender.spec.ts`: local `msgSend`/row helpers duplicate `messages-scene.ts` (out of scope this turn).
- none new in `src/` for messaging doors (routes use `doorCall` / `callRoute`).

## 7. Allowlists and guards

CF-MSG-7, CF-MSG-8, CF-MSG-9 added; `messages-codes-allowlist.txt` nine lines (includes `conversationNotFound`, LX1 — §13). Door grant-without-caller lines removed for doors now called from e2e; `seller_reply_speed(text)` one line remains until LX1.

## 8. Strings

24 keys from `notice-words.tsv` in `en-member.ts` / `am-member.ts` (part 2 commit); `bun run i18n:usage` run on that tree.

## 9. Migrations

Five files `20261219160000` … `20261219160400`; marks through `20261219170400`; operator applied on ethio-staging. `bun run db:proof` run on first chat (stop reports). This turn wrote no SQL.

## 10. Departures

- Part H: NTC-6 seller unseen includes `standing.strike` from posting hold; `/settings` ceiling 298 (DEC-296, CI 296.7 KiB). Part K: NCT-5 reads `may_mute` per event in `EVENT_CONTROL` (staff admin rows ship `may_mute` false though unlocked).
- `conversationNotFound` on messages-codes allowlist (ninth line) pending LX1 words.
- MSJ-1 / SLT-2 pass paths skipped on staging by design.

## 11. CI

Base dev `e0c44b777`: **SUCCESS** (run 50487577762, 2026-12-19T12:44:49Z). Lane push `b91b112` run 50587819561: **FAILURE** (63 E2E hide/pending; bundle/component). `6c9ad93` run 50595723184: **FAILURE** — guards green, 32 E2E (NCT-5 staff `may_mute`, repeat-lane `contactHeld` on AP-20..22, stranded-claim MSJ-1 on shard 8). Fix `caff212d5` (parts J–K). `5668084` run 50597882585: **FAILURE** — actionlint self-test red (infra), 26 E2E (`NCT-7` object shape after `may_mute` field; repeat `contactHeld`). Fix `b49b38d3e` (part L). Watching run on `b49b38d3e`.

## 12. Limits

- E2E: `E2E_SUPABASE_URL` and publishable key set; runs on ethio-staging.
- MSJ-1 delivered-by-judge not asserted locally (lane seed).
- Gap B: appeal pass for message/question not judged by worker (documented, not tested green).

## 13. Findings

- **NCT-5:** member events match migration `NOT locked`; staff admin events keep `may_mute` false (stage 2 b10); part K encodes both in `EVENT_CONTROL`.
- **msgJudgeHide / INC-1542:** fast CI walks strand jobs with live leases; expire lease in `jobFirst` and retry judge-only hides (parts I–J), not a person refuse (appeal needs judge verdict).
- **Repeat lane:** safety specs can leave buyers with messaging strikes; `reveal_listing_contact` answers `contactHeld` on later AP-20..22 in repeat (DEC-663 collateral — investigate isolation).
- **Gap B:** `messageJudgesWith` returns failed try on `appeal` pass (`screening-run.ts`); SQL appeal branch exists; no e2e appeal judge green path.
- **Ninth allowlist line** `conversationNotFound` for LX1 (DEC-464 gap until screens land).
- **Contact hide at send time only** (`contact-hold.ts` header).
- **CF-MSG-6** not extended to `question` in guard text (kinds in SQL/worker).
- **PHONE_RE** false positives under strike (existing rules behaviour).
- **Load:** law vitest ~4 min under parallel gate; no flake.

## 14. Records

(Assigned at records turn.)