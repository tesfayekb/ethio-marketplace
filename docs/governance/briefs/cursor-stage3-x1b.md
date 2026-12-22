Stage 3, Cursor's task x1b: what bundle 1's message screens still need from the database and the server (eight items the operator approved), in one task with one migration stop. Base: dev 4d521258a

Stem: `cursor-stage3-x1b` (brief `docs/governance/briefs/cursor-stage3-x1b.md` (new); report `docs/governance/reports/cursor-stage3-x1b.report.md` (new)). Tier A (reader doors over a person's conversations and standing; a report between people; which ads a visitor is shown). FLAGS: no-package-change, no-agents-change, no-new-string. One MIGRATION STOP (rule 30). NO PLANNING STOP (DEC-492, card A5): the contracts below are the supervisor's; the SQL inside each contract is left to the executor (that is why the first chat's model is Opus); STEP 1 confirms or corrects the premises in the stop report and the build goes on.

**MODEL — Claude Opus 5.5, in a NEW Cursor chat.** After the migration stop's answer, STEPS 4 to 7 run in a second NEW chat on Claude Sonnet 5.5 that first reads this brief, the stop report and the ruling (DEC-387).

THE OPERATOR'S STANDING ORDERS this task carries (DEC-703, restated 21 Dec 12:00 New York): fewer turns and fewer delays, so the eight items travel together with one stop; a question the repository's laws, this brief or a ruling answers is yours to decide and name under Departures.

DESIGN: the operator's words of 21 Dec (DEC-713, DEC-714, DEC-715, DEC-716) on the gaps the supervisor found while cutting Lovable's message screens (INC-1693, INC-1694, INC-1697, INC-1698, INC-1699, INC-1700, INC-1704, INC-1707). Each is a gap between a decision already made and what task x1 (#237) built; none is new product scope.

THE ORDER: on a NEW branch `cursor/stage3-x1b` from dev and a NEW pull request. After it: Lovable's LX1 part 2 (the ad page's message sheet, starters, questions, the under-18 reason) builds on these doors.

THE SYSTEM (G0)
CONCERN: a screen of messaging shows only what a door answers, and a door answers everything its screen must show; a report's reasons and an ad's visibility are each decided in one place.
MECHANISM: the doors of `scripts/doors/manifest.txt` on the door shell (`door_context`, `door_refuse`, `door_refused`); the one writer of messages, the store behind `message_starter_answer`; the report's case table `staff_cases`; the failure crawl's allowlist `scripts/conformance/failure-crawl-allowlist.txt`; the red-law job of `.github/workflows/ci.yml`.
CONSUMERS: Lovable's message screens under `src/features/messages/` and `src/features/account/` (on dev since #244 and #247), which this task does not change; the send route `src/routes/api/messages/send.ts`; every reader of the ads lists named in contract 2, found by the census.
COVERED HERE: contracts 1 to 8. LEFT: the screens (Lovable's LX1 part 2); the staff side of an under-18 report (bundle 2: the pause, the appeal, the reporter's limits, DEC-715 points 3 and 4).
CONFORMANCE GUARD: `scripts/conformance/messages-store.test.ts` gains CF-MSG-11 (every function a messaging migration grants to service_role alone has a caller under `src/server`, `src/routes/api` or a scheduled job; planted: a caller-less function), CF-MSG-12 (every notice event whose facts name a row a person must act on has a door that person may call to read it; planted: `questions.to_answer` without contract 4's door) and CF-MSG-13 (every reason of the client's `REPORT_REASONS` in `src/features/messages/messages-service.ts` is a reason `conversation_report`'s newest declaration accepts; planted: a client reason the door refuses); `scripts/ci/check-red-law.test.ts` gains CF-REDLAW-6 (contract 7). No allowlist.
EXCEPTIONS: none.
FIVE LENSES — security: every new door answers only the caller's own rows, proven by a deny proof for another person's rows; an under-18 report acts on nobody by itself (DEC-715) · performance: contract 2 adds no function call per card and no join per row to the feed's readers (DEC-353; the Feed bench holds) · failure modes: a starter's answer that cannot be composed or stored never fails the buyer's send: it is logged and the message stands · consistency: one list of report reasons, held by CF-MSG-13 · future growth: bundle 2's staff desks read the cases this task writes.
FORWARD-SCAN: bundle 2 (CX2) reads `staff_cases` rows of reason `minor` and their note; LX1 part 2 calls contracts 1, 3, 4, 5 and 6. REGISTER: the register's line of the one visible-ad rule (`docs/governance/mechanisms.md:230`, 207) and the conversations store's gain this task's names at the records turn.

THE CONTRACTS (names are fixed where a screen or a list will read them)
1. THE MESSAGE READS (INC-1693). `my_unseen` answers, beside `notices`, a `messages` count in `panels.account` (conversations where the caller is the buyer) and `panels.selling` (where the caller is the seller): the unread messages a person would see in that panel's list. Each row of `my_conversations` gains `ended` (true when either party ended it). `conversation_messages` gains `head` (the ad's public id and title, the other person's public name) and, when `open` is false, `closed`: the code `message_gate` answers for the caller. A new signed-in-or-not reader `listing_messaging(p_listing text)` (the ad's public id) answers `open` (messaging is on in the ad's market and the ad takes messages), `own` (the ad is the caller's) and `conversation` (the id of the caller's conversation about this ad, or null); signed out it answers `open` alone. No reader gives a browser role a select on `markets`.
2. AWAY HIDES THE ADS (INC-1694, DEC-713). `seller_away_set` gains `p_hide boolean DEFAULT true`. While a seller is away with hide on, the seller's ads leave the feed, search, the seller's page and the sitemap, and come back by themselves when Away ends or is switched off; an ad's own days keep running; the seller still sees and edits them in My listings; the automatic reply is unchanged. The supervisor's call, named to the operator: the ad's own page still opens by its link. How the readers learn it is yours, under the performance lens above.
3. THE STARTER'S ANSWER (INC-1698). `SendMessageBody` (`src/lib/schemas/messages.ts:26`) gains an optional `starter` (one of the three keys the store's pattern admits; the three of contract 6 in `docs/governance/briefs/cursor-stage3-x1.md`), taken only on a conversation's first message. After the buyer's message is stored the route calls `message_starter_answer` with the answer composed by `src/server/messages/auto-answer.ts` (new; a pure module with its tests: from the ad's live status, its negotiable switch, its city and area, never the pin, DEC-106), in the ad's market language chain. The schema key and the composer are files Lovable may write; they land here because the route does not compile without them and a door travels with its callers (S783); the supervisor named this to the operator with the task (card A4).
4. THE SELLER READS THE QUESTIONS (INC-1699). A new signed-in reader `my_listing_questions(p_before timestamptz, p_before_id uuid, p_limit integer)`: the questions on the caller's own ads that passed the judge and wait for an answer, newest first, paged as `listing_questions` pages, each with its id, the ad's public id and title, the text, the asker's public name and its time.
5. THE REPORT'S REASONS (INC-1700, DEC-682, DEC-715). `conversation_report` accepts `scam`, `harassment`, `spam`, `minor` and `other`, and gains `p_note text DEFAULT NULL`: 1 to 280 characters, plain, accepted only with `other` (else `badValue` with the detail `note`), stored on the case and shown to staff alone, never given to a judge. A report of reason `minor` opens its case for staff at once (state `open`), queues no screening job and changes nothing for either person. `offensive` leaves the list; a stored case of that reason is kept as it is.
6. THE STANDING ROWS (INC-1704). Each row of `standing_state`'s list gains `kind` (what the strike was for), `listing` (a Posting strike's ad public id, else null) and `appeal` (null, or the state of the caller's appeal of that item), so the card links an ad and hides Appeal once one is sent.
7. THE RED-LAW JOB (INC-1697, DEC-714). At `.github/workflows/ci.yml:163` (run: bun scripts/ci/check-red-law.ts) the job takes the script from the head it judges; it is to take it from the base it judges against, while it still counts the head's pushes; a head cut before the script existed passes or fails on its pushes alone.
8. THE CRAWL'S LINE (INC-1707). Add this one line to `scripts/conformance/failure-crawl-allowlist.txt`, directly after the line that starts `read * rpc my_panel_seen`, byte for byte (the file then has sha256 94139c2dce9546cb030ecce546bed580a02d61ce9a82dcb4f96eb268938281cc):

```
read * rpc seller_reply_speed | the seller's usual reply time on the ad page (src/features/messages/use-reply-speed.ts): a line that is only shown when its read answers a figure; a failed read draws no line and changes nothing else on the page, since a wrong reply time is worse than none (RSP-4) | permanent
```

WRITERS: `markets` — `scripts/feed-bench-market.ts`: this task puts no rule on the table and changes no column of it; contract 1 only reads its `messaging_open`.

GUARDS (markets): `scripts/conformance/market-columns.ts`, `scripts/conformance/markets.ts`, `scripts/conformance/scratch-market-removal.test.ts`, `scripts/conformance/scratch-market-removal.ts` and `scripts/feed-bench.test.ts` stand as they are; a test's scratch market is made and removed by the harness's own helper, which those guards already judge.

SEEDED GATES: every market's `messaging_open` ships false and no test turns a real market's switch on (G27); this task adds no dial.

GATE REACH: each asked outcome's gate is opened by the test's own scratch market with `messaging_open` true and its scratch people, removed in `afterEach`.

CENSUSES THAT READ THE CHANGED FILES: `scripts/conformance/messages-store.test.ts`, `scripts/doors/check-doors.test.ts`, `scripts/public-surface.test.ts`, `scripts/conformance/failure-crawl.test.ts`, `scripts/ci/check-red-law.test.ts`, `scripts/conformance/wired.test.ts`, `scripts/conformance/fk-index.test.ts`.

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/stage3-x1b origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-stage3-x1b.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-stage3-x1b.md (Stage 3 x1b: the message screens' doors, Away hiding, the report's reasons). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the stop report of STEP 3). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: every caller of each changed door by `rg -n "<door>" src e2e scripts`, the command and its hits pasted; for contract 2 every reader that lists ads to a visitor (feed, search, the seller's page, the sitemap), each named with its file.
- definition: a message read door is a manifest line of the classes signed-in-reader or public-reader whose body reads `conversations`, `messages` or `listing_questions`.
- tests: each changed door's deny spec and proofs, named with what it reads after this task.
- lists: `scripts/doors/manifest.txt`, `scripts/public-surface-allowlist.txt`, the generated door codes, the user-facing manifest when a refusal is new, each with the test that reads it.
- old-file-readers: for each answer whose shape grows, the readers of its keys across `src/` and `e2e/` (G74 (5)); a key is only added, none removed.
- second-readers: not applicable — no export moves between modules.
- chunk-graph: `src/lib/schemas/messages.ts` is imported by the send route alone since #247 (SCI-1); confirm.
- environments: no new secret and no new setting.
- mechanisms: the door shell, the store, the failure crawl's allowlist.
- callee-codes: every refusal `message_gate` and `message_starter_answer` can answer, and what each caller does with it.
- cell-meaning: each new or changed manifest line's dial and country cell, what it rations and whose country it names (G74 (2)).
- first-download: not applicable — no file a page downloads changes but the schema, which no page imports.
- premises:
  - (1) where an appeal of a standing item is stored and its states (contract 6). SOURCE: `screening_appeals` (its `item_kind`, `item_id`, `appellant_id`, `state`) and the trigger `standing_appeal_overturned`.
  - (2) the three starter keys and the store's pattern for them. SOURCE: contract 6 of `docs/governance/briefs/cursor-stage3-x1.md` and `message_starter_answer`'s body.
  - (3) the readers of contract 2 and how each can learn Away without a call per card. OPEN: the census names them; the design is the executor's.
  - (4) a report case may be written in state `open`. SOURCE: the constraint `staff_cases_shape` and `message_report_settle`'s staff branch.
  A premise found wrong is corrected in the stop report and the build goes on, unless the correction changes what a person sees: then STOP.
- whole-app-calls: the send route's one new call, after the store has answered.
- findings: anything major outside the task, file and line.
- gate-reach: as GATE REACH above.
- seeded-gates: as SEEDED GATES above.
- user-cases: not applicable — no screen changes; the refusals a screen will show are Lovable's rows in LX1 part 2.
- permission-owner: each new door's class and grant, as the manifest line states it.
- queued: INC-1701, INC-1702 and INC-1703 are on the before-launch list and are not this task's.

STEP 2 — the migrations, each one concern, each self-marking with its proofs (rule 30; every mark above dev's newest at the commit; cores, callers, doors (G74)): "the message reads" (contract 1), "away hides" (contract 2), "the seller's questions" (contract 4), "the report's reasons" (contract 5), "the standing rows" (contract 6). A function whose argument list changes is dropped and made again with its grants restated. Then the lists a migration's own lines demand. The proofs, on scratch rows only, in blocks that roll back: each count of `my_unseen` for a buyer and a seller; `ended` and `closed` after an end and after a block; `listing_messaging` for a visitor, the owner and a buyer with a conversation; another person's conversation, questions and standing refused or absent; an away seller's ad absent from each reader and back after the end, by a time argument; a `minor` report with its case open, no job and both people unchanged; a note refused with any reason but `other`; a standing row with its ad and its appeal.

STEP 3 — the MIGRATION STOP: before the stop push the whole `bunx vitest run scripts` runs on the stop's tree and its last lines go in the stop report; `docs/governance/reports/cursor-stage3-x1b.stop-1.md` (new) with the census of STEP 1, `bun run db:proof --fresh` PASS and its last line, each file's pairing line "apply <fragment> → expect mark <value>", and the md5 of every new or redeclared function body as `md5(replace(prosrc, chr(13), ''))`; push; STOP. The supervisor reads every file, the staging apply follows, then the read-back and the types patch.

STOP REDS: the staging preflight alone, until the apply; no other red. A red whose failure names the manifest, an allowlist or a generated list is a list STEP 2 missed and is fixed before the stop report.

STEP 4 — after `continue`, in the second chat: the types patch (`git apply`), its own commit; a patch that does not apply is a STOP with the refused hunk.

STEP 5 — contracts 3, 7 and 8 and the guards of THE SYSTEM header with their planted bypasses, each with its unit tests beside it, by id (each id free at the base, checked by `rg -n "<id>" src scripts e2e`): AUA-1 to AUA-4 for the composer (each starter's answer, the pin never in it); the send route's tests for a starter on a first message, a starter refused on a later one, and a failed answer leaving the send whole; CF-REDLAW-6; CF-MSG-11 to CF-MSG-13.

STEP 6 — the browser tests, by id, on scratch rows only, both projects, retries 0, each test removing its rows in `afterEach`: in `e2e/messages-seller-tools.spec.ts` AWH-1 an away seller's ad leaves the feed and the seller's page and its own link still opens; AWH-2 it is back when Away is switched off; QTA-1 the seller reads a waiting question and another seller does not; in `e2e/messages-safety.spec.ts` RPM-1 a `minor` report opens a staff case and neither person's standing or conversation changes; RPM-2 a note with a reason other than `other` is refused; in `e2e/messages-deny.spec.ts` MRD-1 the unread counts of both panels; MRD-2 `listing_messaging` for a visitor, the owner and a buyer; MRD-3 a starter on a first message is answered once. A test the AI's test mode cannot reach is a proof's line instead, named in the report.

OWED RUN: `e2e/messages-deny.spec.ts`, `e2e/messages-safety.spec.ts`, `e2e/messages-seller-tools.spec.ts` and `e2e/messages-judge.spec.ts`, whole, both projects, retries 0; the failure crawl's specs run in CI.

STEP 7 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-x1b.md --at 4d521258a` (its output pasted); the self-review (rule 80); mark the pull request ready (`gh pr ready <n>`) FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`; the report (rule 60's headings; §14 Records word for word), its last commit pushed BEFORE you say the task is done.

DECIDE-AND-NAME: the content of every new file within its contract (DEC-628 D); the SQL of each contract and how contract 2's readers learn Away; column, constraint and index names not fixed above; the migration files' fragments; the order of a file's proofs; a guard's internal form; a list a census demands that this brief did not name (in scope, named under Departures, G60).

RECORDS: INC-1693, INC-1694, INC-1697, INC-1698, INC-1699, INC-1700, INC-1704 and INC-1707 closed by contracts 1 to 8; DEC-713, DEC-714, DEC-715 and DEC-716; the manifest's new lines; the changelog line "Stage 3 x1b: the message screens' doors, Away hiding, the report's reasons with the under-18 rule"; every number the lane writes is assigned in the migration stop's ruling.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this task changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened; no timeout is raised; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: no screen in this task (Lovable's LX1 part 2); the staff side of reports is bundle 2's; every market's messaging switch stays off.

CHECKED (cursor, base 4d521258a, head 4d521258a+edits): `255 test files run, Tests  1445 passed (1445);bun run checks --no-tests: checks: 36 PASS · 0 FAIL · 32 NOT RUN · 835s · --no-test` Run on a worktree of the base holding contract 8's line alone (the rest of this task is the executor's design); `check-go.ts --at 4d521258a`: no finding.
