QUESTION — cursor-stage3-x1b part 5: CF-MSG-11 as the brief words it fails on the tree, and the brief allows no allowlist

DONE: contracts 3, 7 and 8 (parts 3, 7, 8), CF-MSG-12, CF-MSG-13, CF-REDLAW-6, AUA-1 to AUA-4, the send route's starter tests (MSS-11 to MSS-13); steps 4 and 6; step 7 up to the gate, check-go and the self-review
LEFT: CF-MSG-11 (part 5); the final report; `gh pr ready`
CI: the last completed run read, from `branches/cursor/stage3-x1b/ci-status.md` (a commit before this push):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `b8f8a53fa100390b25039eda298b5a6226db83dd` (short `b8f8a53`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T08:09:35Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51004942495
```

FILES: `git diff --name-only origin/dev...HEAD` (against the merge base 4011f3961, so that the merge of dev into this branch adds no file of #250):

```
.github/workflows/ci.yml
docs/features/ci-guards.md
docs/features/conversations.md
docs/features/feed-engine.md
docs/features/notifications-core.md
docs/features/routes.md
docs/governance/briefs/cursor-stage3-x1b-ruling-1.md
docs/governance/briefs/cursor-stage3-x1b.md
docs/governance/reports/cursor-stage3-x1b.stop-1.md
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
scripts/conformance/messages-codes.ts
scripts/conformance/messages-doors.ts
scripts/conformance/messages-store.test.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/wired.test.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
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
src/server/messages/starter.ts
supabase/migrations/20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql
supabase/migrations/20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql
supabase/migrations/20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql
supabase/migrations/20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql
supabase/migrations/20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql
```

Review: READY · 0 BLOCKER · 2 MAJOR · 3 MINOR · on 7448406 · tree 2e183641c7ac4b186ff1142b3b8d3056ab9438c4

## The question

The brief's CF-MSG-11: "every function a messaging migration grants to service_role alone has a caller under `src/server`, `src/routes/api` or a scheduled job; planted: a caller-less function", "No allowlist", "EXCEPTIONS: none".

A probe over the tree (a "messaging migration" read as one whose `e2e-areas` header names `messages`) judges 42 functions.

- Read literally, 29 have no such caller. Most are cores called by another function or by a trigger.
- Counting a call from another function, a trigger and a registered job as callers, two still fail:
  - `sitemap_listing_count`: its callers are `src/routes/sitemap[.]xml.ts` and `src/routes/sitemap-ads[.]xml.ts`, server routes outside `src/routes/api`;
  - `conversation_unblock_staff`: nothing calls it. It waits for bundle 2's staff desk (`20261219160200`).

So the guard cannot be written green without a wider rule and an exception, and both are the brief's to give.

**Proposed ruling (my recommendation):** a caller is a quoted name in a server file under `src/server` or anywhere under `src/routes`, a call from another function or a trigger, or a registered job; `conversation_unblock_staff` takes one allowlist line naming bundle 2, with a date. That leaves exactly one exception.

The other ways out: give both functions allowlist lines and keep the three places the brief names (plus SQL callers); or move CF-MSG-11 to bundle 2, which builds the desk.

## Proof on the code tree 7448406

- `bun run checks`: `checks: 39 PASS · 0 FAIL · 30 NOT RUN · 1231s`. Not run: the dependency installs and the audit, actionlint and gitleaks (linux binaries), and the GitHub-only, staging, browser-lane, SARIF and promote steps. CI judges those.
- The gate's first run had one FAIL, `TMW-1`: `starter.ts` read `entity_translations` by `.from`. Fixed in `74484061d` (the names come through `get_entity_bundle`), then the whole gate ran again.
- `check-go.ts --at 4d521258a`:

```
[check-go] at 4d521258a8d8b8ef6639057f12e8859ce9a05fc7 (--at 4d521258a): the tree laws and every other COUNT read its snapshot; a COUNT that is a git read runs in the repository
[check-go] no finding
```

- OWED RUN, the four specs whole, `mobile-360` and `desktop-1280`, `E2E_RETRIES=0`: **70 passed, 2 skipped** (`MSJ-1`, once per project). That run preceded `74484061d`. `MRD-3`, the one browser test that goes through `starter.ts`, then passed on both projects on `74484061d`. The other three specs were not run again.
- The first owed run had 3 failed:
  - `MRD-3`, both projects: a scratch country is born inactive, so the public ad read names none of its places and the starter rightly answered nothing about where the ad is. The test now opens the scratch country and its anchor, as `seedSingleOptionMarket` does.
  - `RPM-1`, `mobile-360` only: the 60 s timeout. See Limits.
- CF-REDLAW-6 was shown red with the workflow's `working-directory` line removed, then green with it.

## Departures

- The types patch also carries `json_uuid` and `json_uuid_array` (ruling 1 asks).
- A first message that the judge hides gets no starter answer.
- A reserved ad answers `still_available` with the "reserved" word. The answers use existing keys only, in the market's default language, else the base language.
- A place the public ad read does not show is not named, and then `where_is_it` is not answered.
- New files the brief did not name: `src/server/messages/starter.ts`, `scripts/conformance/messages-doors.ts`.
- Changed beyond the named contracts: `wordsReader` takes a key pattern and offers `base()`; `shapeEntityBundle` is taken out of `fetchEntityBundle` so the server shapes the bundle the same way (no change in what the app does); comments in `check-red-law.ts` and a line in `docs/features/ci-guards.md`.
- New test ids: MSS-11 to MSS-13.

## Findings (§13)

- **MAJOR (the self-review's second MAJOR; the first is CF-MSG-11):** `message_store` sets the sender's `last_seen_seq` to the new number for every kind, `auto` included (`supabase/migrations/20261220100000_…sql:373`). A starter's answer, or an Away reply, is sent as the seller, so the buyer's message counts as read by the seller: no unread for it, the buyer can be shown "Seen", and `message_mail_returned` (`20261219160000_…sql:144`) passes over the seller's queued message e-mail. The fix needs a migration, which this half of the task does not write. Every market's messaging is off.
- MINOR: the browser tests' door callers and `passwordGrant` call `fetch` with no deadline (`e2e/helpers/door-callers.ts:54`, `:62`; `e2e/helpers/session.ts:190`), so a request that gets no answer ends as a bare test timeout that names nothing.
- MINOR: the send route now waits for the starter's reads before it answers a first message that carries one.

## Limits

- `RPM-1` on `mobile-360` stalled once. Its trace shows every step up to the report passed, then no answer for about 52 s. The call in flight was the `conversation_report` request (the buyer's sign-in is cached by then). I have not proven a cause. It passed on `desktop-1280` in the same run and on both projects in the second run. No wait, retry or timeout was changed.
- The third MINOR is this stall.
- One command of mine carried a stray `python3 -c` and the hook refused it whole (rule 50, code-string). Nothing in it ran; I did not repeat it.
- My first push command also held the report's commit, so the push judge read a HEAD without the report and refused it whole (rule 80). The report is committed alone and pushed separately, as its message says.
- No screen in this task; the staff side of reports is bundle 2's; every market's messaging switch stays off.
- The migrations are unchanged since stop 1's review (`git diff 44b25b9..HEAD -- supabase/migrations` is empty); this review read what came after.
- Scratch files under `/tmp/ethio-scratch/cursor-stage3-x1b/` (the probe among them) are the operator's to remove.

## Records (held for the records turn, unnumbered)

- INC — a `message_store` send of kind `auto` marks the conversation seen for the person it speaks for.
- changelog — Stage 3 x1b: the message screens' doors, Away hiding, the report's reasons with the under-18 rule.
