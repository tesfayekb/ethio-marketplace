# Stage 3, Cursor's task sec1: ten rules held in the database — report

Base: 593e33805 (the brief's; branched at dev 855cf75b8) · Final commit: 2bfa3b3 · Brief: docs/governance/briefs/cursor-stage3-sec1.md (sha256 5cb73ee895d1cd8d93d9b0f88d9366f885ea7892b8ce5d2b4a731d248e28a06b)
Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 2bfa3b3 · tree 3d668a6137ebab043f5825928dc36d62b2546dec

The MINOR was this report's lines that stated the stop without the switch; they are changed.

Rulings, saved bare: `-ruling-1.md` (e4f61ab484282a5cb1332f9f32eb56d983d50024235d34b0ed8878361c0a1800), `-ruling-2.md` (65d68c7a53feb9f52a250b2e4ea10f9e01adfa3b86928db22ac21a97e9672d07), `-ruling-3.md` (9298b1c700768ef42176ad3d4be7012c77ec4617daefc2f6c472336e2013937c), `-ruling-4.md` (ce198ed04113a2dba126fe1c6b6ddf3e59dc7a81a0761b37a47903993770fa57).

## 1. Done / not done, by part and step

| Step | State |
| --- | --- |
| 0 to 3 (lane, census, seven migrations, stop 1) | done |
| Ruling 1 (types patch, file 8, stop 2), ruling 2 (file 8 corrected) | done |
| Ruling 3 (types patch first), ruling 1 point 5 (`judge.ts`) | done |
| 4 (contract 3's test, contract 2's fixture, contract 10's check) | done |
| 5 (browser tests SEC3-B1 to B3) | done |
| 6 (checks, self-review, ready, one push, report) | done; that push was red on SCD-10 (stop 3) |
| Ruling 4 (file 9, stop 4, the apply) | done; CI in section 11 |

Contracts 1 to 10 are built. Contract 11: the owner's limit over an agent and the Away reply are built; a removed member already left the shop's conversations, so nothing was built for it; a hold that names no rule does not join a staff list (INC-1793). Contract 12 is written in `conversations.md` and `staff-desks.md`.

## 2. Files changed

`git diff --name-only 855cf75b8`, reports included:

```
docs/features/conversations.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-sec1-ruling-1.md
docs/governance/briefs/cursor-stage3-sec1-ruling-2.md
docs/governance/briefs/cursor-stage3-sec1-ruling-3.md
docs/governance/briefs/cursor-stage3-sec1-ruling-4.md
docs/governance/briefs/cursor-stage3-sec1.md
docs/governance/reports/cursor-stage3-sec1.report.md
docs/governance/reports/cursor-stage3-sec1.stop-1.md
docs/governance/reports/cursor-stage3-sec1.stop-2.md
docs/governance/reports/cursor-stage3-sec1.stop-3.md
docs/governance/reports/cursor-stage3-sec1.stop-4.md
e2e/messages-safety.spec.ts
e2e/messages-seller-tools.spec.ts
e2e/shops-deny.spec.ts
roadmap.md
scripts/conformance/dial-decisions.test.ts
scripts/conformance/dial-decisions.ts
scripts/conformance/holds.test.ts
scripts/conformance/holds.ts
scripts/conformance/messages-callers-allowlist.txt
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/wired.test.ts
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/permission-register.txt
src/integrations/supabase/types.ts
src/server/age/age-quote-fixture.json
src/server/age/age-run.test.ts
src/server/age/age-words.test.ts
src/server/messages/judge.test.ts
src/server/messages/judge.ts
supabase/migrations/20261231101500_30c88cc6-7854-4ccd-9cff-1427ed2e1861.sql
supabase/migrations/20261231101501_68e460c4-8f9e-4eb0-b0b8-4ad15bd1e62a.sql
supabase/migrations/20261231101502_b5543bf4-2cc6-4b56-a5eb-296c80b43e8d.sql
supabase/migrations/20261231101503_29df78ab-ebba-40a6-93cc-fc97a5011949.sql
supabase/migrations/20261231101504_447e0dbf-1270-4d6b-b7d5-81bfee8cb665.sql
supabase/migrations/20261231101505_0b207e7e-ad1b-4518-b156-040623e8ca4c.sql
supabase/migrations/20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql
supabase/migrations/20261231153500_f983ace0-98f5-483b-8658-e2b7da4e2a0a.sql
supabase/migrations/20270101025500_1d016b80-4fb8-4862-a237-e6c3425af3ae.sql
```

New files (`git diff --name-only --diff-filter=A 855cf75b8`): the brief, the four rulings, this report and the four stop reports, `dial-decisions.ts` and its test, `age-quote-fixture.json`, `judge.test.ts` and the nine migrations. `types.ts` came from the supervisor's two patches alone.

## 3. Behaviour contract

| Function or file | At the base | Now | Contract |
| --- | --- | --- | --- |
| `shop_gate` (settings, members), `shop_member_add` (the owner) | a verified factor is enough | no factor: `twoStepRequired`; a factor on an aal1 session: `twoStepRequired:session`; aal2 passes | 1 |
| `minor_check_record`, `minor_pause_write` with no staff member | pause on a quote found in the person's words | the quote and the person's own text holding it must state an age under the market's adult age, or a grade; otherwise a person decides | 2, rulings 1 and 2 |
| the age check's model input | the other person's words are material | unchanged, now tested | 3 |
| `listing_messaging` | reads the seller's pause | the same answer for a paused and an unpaused seller; the send still refuses | 4 |
| `message_frozen` | held ads, hidden messages, the pause | also a severe strike neither overturned nor lifted; an ad's only while its market's switch is on (DEC-550) | 5, ruling 4 |
| `standing_apply`, severe strike | never overturned; no lift | `lifted_at` written when the item's newest decided verdict is a person's; never on a judge's | 5, rulings 1 and 2 |
| `transition_listing_core`, `appeal_person_apply` | a person's release or refusal wrote nothing on a severe strike | it does | ruling 2 |
| `record_held`, `delete_draft` | a draft was removed without asking the hold | an open appeal or undecided hold holds the conversation; a held draft stays | 5 |
| `screening_gate`, `screening_claim`, `listing_questions` | a passed part could not be hidden by a judge; the read went by publish time | a verdict on its content hides it; the read goes by state | 6 |
| `standing_apply`, step 4 onward | a case | a case and a limit in force while the case is open | 7 |
| `standing_apply`, severe code and closed track | severe by the code alone, active or not; any signed-in session reopens a closed track | severe only with an active row for the person's market; reopening needs a standing decider's session | 7 |
| `screening_apply`, first reader gave no usable answer | the second reader's pass shows the item | the item waits, job `failed`; a refusal, a hold and a transport failure as before | 8 |
| `screening_apply`, the three release roads | delivers | reads `message_gate`; refused: hidden as `releasedUndelivered`, strike ends, sender told, receiver gets nothing | 9 |
| `judge.ts` (a replayed send) | `releasedUndelivered` fails to parse (500) | 200, `hidden`, code `releasedUndelivered`; any other non-policy word still throws | ruling 1 point 5 |
| `reply_speed_min` | 3 | 10 where no person set it | 10 |
| `message_gate`, a member writing for an owner | the owner's limit not read | the owner's closed track or limit stops them | 11 |
| `message_store`, Away reply | sent without asking the seller's gate | asks it first | 11 |

## 4. Censuses

The step 1 census is in `cursor-stage3-sec1.stop-1.md`, "The census (step 1)". Re-read on the final tree:

- `releasedUndelivered` in `src`, `e2e`, `scripts`: `src/server/messages/judge.ts:38`, `judge.test.ts:20,23,28`, `e2e/messages-safety.spec.ts:530,568,597`.
- `twoStepRequired`: `scripts/doors/manifest.txt` (10 lines), `refusal-classes.txt` (1), `e2e/shops-deny.spec.ts` (2), `src/features/messages/conversation-assign.tsx` (1), `src/i18n/locales/en-member.ts` and `am-member.ts` (1 each), `src/lib/door-codes.generated.ts` (10), `src/features/shops/shop-refusals.ts` (1), `shop-page.test.tsx` (4), `shop-failure.tsx` (2).
- `reply_speed_min`: `scripts/conformance/dial-decisions.ts:15`, `scripts/public-surface-allowlist.txt:339`.
- `hidden_code` in `src`, outside tests and the client types: `src/server/messages/judge.ts:43,73,81`.

## 5. Tests

| Id | File | Holds |
| --- | --- | --- |
| SEC3-Q1 | `age-words.test.ts` | the matcher answers the quote fixture |
| SEC3-H1 | `holds.test.ts` | a planted eraser that skips the hold is named |
| SEC3-A1 | `age-run.test.ts` | contract 3 |
| SEC3-J1, J2 | `judge.test.ts` | the one stored word is read; others throw |
| SEC3-D1, D2 | `dial-decisions.test.ts` | contract 10, with planted cases |
| SEC3-B1 | `shops-deny.spec.ts` (`@private-identity`) | contract 1 at aal1, aal2 and with no factor |
| SEC3-B2 | `messages-safety.spec.ts` | contract 9 and the replayed send |
| SEC3-B3 | `messages-seller-tools.spec.ts` | contract 6 |

- Red first: SEC3-J1 failed before the `judge.ts` change. The browser tests have no red run: the migrations were on ethio-staging before they were written, and each rule is proven by its migration's own proofs.
- Browser, by id, mobile-360 and desktop-1280, retries 0: `6 passed (1.2m)`; SEC3-B1 again after its tag, `2 passed (30.3s)`. `[ssr-error]` lines: 0 in both logs.
- J-audit: scratch rows only, removed in `afterEach`; service-client table operations; seeded before the act; SEC3-B1 carries `@private-identity` (J9).
- `bun run typecheck` and `bun run lint`: exit 0, after the last commit's change.
- `bunx vitest run scripts --maxWorkers=2`, last run: `Test Files  239 passed (239)`, `Tests  1378 passed | 1 skipped (1379)`.
- `bun run checks`, whole, on tree of b8e9d62: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1155s`; fast line `checks (fast): 28 PASS · 0 FAIL · 1069s`. The two commits after it are the self-review's fixes (parts F), followed by the checks they can affect (typecheck, lint, prettier, the script tests, `check-doors.ts`).
- After ruling 4: `bun run typecheck` and `bun run lint` exit 0; the script tests `239 passed`, `1378 passed | 1 skipped`; `bun run checks` on 697940f `40 PASS · 0 FAIL · 30 NOT RUN · 1156s`. The commit after it is one sentence of `conversations.md`, followed by prettier and the script tests.
- SCD-10 is the red-first of file 9: red on both projects before it (run 53071781906), green after it in CI's lanes (run 53083406079). SCD-10, SCD-15 and SIB-4 did not run on this computer: the harness refused while ethio-staging lacked the file.
- NOT RUN, each by the script's own reason: the Actions API steps of `scope`, `lovable-guard-ran` and `red-law`; the dependency installs; dev's job times; the linux-only actionlint and gitleaks binaries; the staging preflight; the browser lanes' artifact steps; `promote`; the SARIF upload and its warning.

## 6. K2 — siblings

- `admin_decide_appeal`'s upheld outcome for an ad writes a person's refusal and calls no ladder; left, as ruling 3 accepts.
- `question_person_hide` reaches the ladder through `screening_apply`.
- A held item can leave its held state with no person's verdict written: INC-1795.
- The sender's line for `releasedUndelivered`: `src/features/messages/message-sheet-body.tsx` is Lovable's; dev has it.
- Greps run: section 4.

## 7. Allowlists and guards

| List | Entries before → after | Change |
| --- | --- | --- |
| `messages-callers-allowlist.txt` | 0 → 1 | `delete_draft`, until INC-2032 |
| `doors/allowances/standing-allowlist.txt` | 206 → 205 | `grant-without-caller admin_message_decision_reverse` removed: SEC3-B2 is its caller |

- New guard: `dial-decisions` (no allowlist), in `wired.test.ts`.
- Changed guards: CF-HOLD-1 also asks removers of ads and profiles (`holds.ts`); `pause-switches.ts` asks the seller's gate before the Away reply.
- `permission-register.txt`: effect and `also` lines for the lift road; no permission added, removed or renamed.
- Guard self-tests in `checks`: door, migration, acceptance-doors, outbound-calls, deletions and listing-write guards PASS.

## 8. Strings

None: `git diff --name-only 855cf75b8 -- src/i18n` is empty.

## 9. Migrations

All nine are applied on ethio-staging and read back (rulings 1 and 3; file 9 by the supervisor's read-back pasted with `continue`: mark 20270101050000 present, `message_frozen` md5 662be4c4b863722f9beda99fa4492a11, no browser role executes it). None is applied on ethio-prod by this lane.

| File (`supabase/migrations/`) | sha256 | Mark |
| --- | --- | --- |
| `20261231101500_30c88cc6-7854-4ccd-9cff-1427ed2e1861.sql` | `410a602fe210eedd920fca952f4b2a7958e3b06efc76235958a7d8f4f3042751` | 20261231130000 |
| `20261231101501_68e460c4-8f9e-4eb0-b0b8-4ad15bd1e62a.sql` | `0d1cdf789556458ef3cb2520d588e14d7a33aa815918992e58f8caa62f41efab` | 20261231130100 |
| `20261231101502_b5543bf4-2cc6-4b56-a5eb-296c80b43e8d.sql` | `cfd5472b4a09989fa2d45721302bd92f1091ddf31f0379981119904c1fea5073` | 20261231130200 |
| `20261231101503_29df78ab-ebba-40a6-93cc-fc97a5011949.sql` | `d54f2fb9ed0d970994359e5e1e6a0997cf7d6b4bb175f540bb00ae012198ceb4` | 20261231130300 |
| `20261231101504_447e0dbf-1270-4d6b-b7d5-81bfee8cb665.sql` | `c11a54bd801324edd0ced41e125c266905df207f02835909af766ad763dcc257` | 20261231130400 |
| `20261231101505_0b207e7e-ad1b-4518-b156-040623e8ca4c.sql` | `452daf4ddc6a8565dcd2c7993830eb4a0fd24dd9c0feb50fba095166df85649d` | 20261231130500 |
| `20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql` | `fc4cc6013e66cc60f8d2a120f39ad4812878a374912ab3bbbd073fb26165e3c0` | 20261231130600 |
| `20261231153500_f983ace0-98f5-483b-8658-e2b7da4e2a0a.sql` | `0360444c3ef737c05a9eb7270f99c90dbfe08ac96381f83f4e06af949f2d1eaf` | 20261231230000 |
| `20270101025500_1d016b80-4fb8-4862-a237-e6c3425af3ae.sql` | `5bdf1828ef33f0a4db9b8f7aee3e7b2e71cfb0c4ebe658f010cceb2006acf95a` | 20270101050000 |

```
apply 30c88cc6 → expect mark 20261231130000
apply 68e460c4 → expect mark 20261231130100
apply b5543bf4 → expect mark 20261231130200
apply 29df78ab → expect mark 20261231130300
apply 447e0dbf → expect mark 20261231130400
apply 0b207e7e → expect mark 20261231130500
apply 7f4b5bc6 → expect mark 20261231130600
apply f983ace0 → expect mark 20261231230000
apply 1d016b80 → expect mark 20270101050000
```

`bun run db:proof --fresh` with all nine files, both passes (no migration file changed after it):

```
db:proof PASS — applied 832/832, acceptance check OK (231 write doors), CLI 2.120.0, cold, 232 s
db:proof PASS (production-shaped) — applied 832/832, the turn's 9 file(s) applied after the reference rows were planted, acceptance check OK (231 write doors), CLI 2.120.0, cold, 233 s
```

## 10. Departures

- The branch starts at dev 855cf75b8, not the brief's 593e33805 (ruling 1 point 6). dev is now at 62d7b163b and is not merged; it changed `conversations.md` in a section this lane does not touch.
- Contract 5 is corrected by rulings 1 and 2: the stop ends by a person's decision on the item, whoever holds the standing permission.
- Beyond the named functions: `transition_listing_core` and `appeal_decision_undo` redeclared; helpers `standing_decider_session`, `standing_limit_live`, `screening_first_unread`, `message_release_refusal`, `minor_quote_states_core`; the relaxed answer check of `listing_questions`; the other items of ruling 1 point 7.
- Ruling 2's calls: the two accepted by ruling 3. A single call in `screening_person_verdict`, tried first, was refused by the door guard (DOORS-4) and never pushed.
- A test that existed at the base was edited in the first push: CF-HOLD-2's planted line (`holds.test.ts`), demanded by contract 5's guard.
- The stale `grant-without-caller` line removed (section 7).
- SEC3-B2 lifts its scratch block by a service-client table write, there being no member door to unblock.
- The self-review's fixes reworded five `also` notes and three `effect` notes of `permission-register.txt` to what file 8 does, corrected the documents, and tightened `dial-decisions.ts`.
- Refusals by the shell hook in this turn (version probes, a heredoc into `python3`, a `git -C` of the review subagent, later a `git -C` of mine): none retried in another form.
- Ruling 4, both accepted by the supervisor: SCD-10, SCD-15 and SIB-4 could not run locally before the push; file 9's proof uses two scratch markets, not one.
- Ruling 4: the pull request was set ready for file 9's push so the lanes ran, then returned to draft for the wait.
- INC-1789's closed lines are named by contract, not by review date and finding letter: its text is not in the repository or the package.

## 11. CI

Base (dev at the branch point), as read at stop 1:

```
- Commit: `855cf75b8dd00d5f11f929891fbe8427675d6bd9` (short `855cf75`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-31T09:28:03Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52937381923
```

dev's newest completed run before the final push: `62d7b16`, SUCCESS (run 53025591181).

This pull request's earlier reds, each one failed job, `E2E preflight (migration parity, staging)`, class (a), a migration awaiting its staging apply: runs 52962954662 (056ddcc), 53002369597 (f924f5a), 53044574352 (a695504).

This pull request's later reds:

- Run 53071781906 (8f742e2): class (e). SCD-10 on both projects, `publish: the call failed: postingHeld` with the market's switch off. Cause: contract 5 left out DEC-550, so the strike's branch of `message_frozen` read no switch. Fixed by 697940f (file 9), under ruling 4; no test edited. LGC-7 was flaky in that run and passed on retry; the supervisor files it.
- Run 53083406079 (7edc3d5): class (a). `E2E preflight (migration parity, staging)` alone, file 9 awaiting its apply, as ruling 4 expects. No re-run.

The run of the last code commit (2bfa3b3, with its report commit 7edc3d5 on top):

```
- Commit: `7edc3d55594e5664f4db139acde748b617504b5b` (short `7edc3d5`)
- Conclusion: **FAILURE**
- Completed (UTC): 2027-01-01T04:10:31Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53083406079
```

Its check list (`gh pr checks 303`): 45 pass, 1 fail, 2 skipping.

- fail: E2E preflight (migration parity, staging).
- skipping: Promote to main; Lovable branch guard (DEC-413).
- pass: Build, typecheck, lint; Component tests; Changed test files, each alone; Migration linter; i18n used-on map; Hardcoded string scan; Import gate guard; Listing-write seam guard; Browse-path guard; Marketplace weight guard; First-paint bundle budget; Gitleaks; Semgrep (two); CodeQL and three Analyze jobs; Dependency audit; Red law; Scope; Lovable branch guard ran; Backend images; lanes 1 to 16, smoke, email, webkit and repeat; Summarize lanes; E2E (Playwright).

This report's push changes records only and follows the apply; its run is on the pull request.

## 12. Limits

- No screen in this task.
- An AI's grant on a first appeal still ends a pause (DEC-725 (3)).
- The queued lines of INC-1789 stay open.
- Local runs use the stand-ins.
- INC-1793: a message or question that only the second reader passed, and a hold that names no rule, have no staff list.
- INC-1794: no door lets a person decide a severe hidden message or question, so their stops stand until it exists.
- INC-1795: a held item can leave its held state with no person's verdict written (stop 2's two minor findings).
- The sender's line for `releasedUndelivered` is Lovable's.
- The comment beside `transition_listing_core`'s ladder call is older than ruling 2's rule.
- `dial-decisions.ts` reads the migrations' text: an update limited by `NOT IN` or `<>` on `country_code` would be read as the all-markets row; none exists.

## 13. Findings

- Two pages sit inside the budget's band in `bun run checks` (NOTE lines): `/admin/inbox_/reports` 349.6 / 350 KiB and `/admin/safety_/quality` 273.6 / 274 KiB, each grown 0.2 since 593e3380 (`scripts/route-budgets.mjs`). This lane changes no file of the browser's bundle, so the growth is not its own.
- Otherwise none beyond INC-1793 to INC-1795.

## 14. Records

DEC — DEC-753 built: the design calls of the cursor-stage3-sec1 brief.

DEC — The supervisor's correction of contract (5) (S1368), file `20261231153500_f983ace0-98f5-483b-8658-e2b7da4e2a0a.sql`: a severe strike stops its person until a person decides its item, an ad's only while the switch of the ad's market is on (DEC-550, file `20270101025500_1d016b80-4fb8-4862-a237-e6c3425af3ae.sql`), and the strike keeps that record after the item is gone.

DEC — The supervisor's ruling on question 3: an AI's pause needs the person's own text, read whole around the quote, to state the age or school.

INC — INC-1703 closed by cursor-stage3-sec1: `reply_speed_min` is 10 where no person set it, and `dial-decisions` holds a decided dial to its number.

INC — INC-1789, lines closed by cursor-stage3-sec1, by the brief's contracts: 1 (the shop's two-step), 2 and 3 (the pause's quote and the check's material), 4 (the paused seller's public read), 5 (the severe stop and the evidence hold), 6 (a published pair), 7 (the limit until its case closes), 8 (the unread first reader), 9 (a release passes the gate), 10 (reply speed), 11 (the owner's limit, the Away reply, the removed member). Open: 11's hold that names no rule (INC-1793).

INC — INC-1793, INC-1794 and INC-1795, filed by the supervisor; none built here.

register row — A decided dial's number | `scripts/conformance/dial-decisions.ts` | SEC3-D1, SEC3-D2.

register row — The session's second step | `second_factor_session` | the shop doors' proofs, SEC3-B1.

register row — A quote that states the person's own age or school | `minor_quote_states`, `minor_quote_said` | the migrations' proofs, SEC3-Q1.

register row — A release passes the gate again | `message_release_refusal` in `screening_apply` | the migration's proofs, SEC3-B2.

register row — A severe stop's record | `standing_strikes.lifted_at`, written by `standing_apply` | CF-MSG-7, file 8's proofs.

changelog — cursor-stage3-sec1: ten rules of the stage's review held in the database (the shop's session two-step, the AI pause's stated age, the severe stop until a person decides (an ad's while its market's switch is on), the limit until its case closes, the judge's takedown of a published pair, the unread first reader, the release through the gate, reply speed from ten).

## What the operator sets

Nothing.
