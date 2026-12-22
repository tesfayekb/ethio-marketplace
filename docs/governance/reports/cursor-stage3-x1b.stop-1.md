MIGRATION — cursor-stage3-x1b part 2: the five migrations (the message reads, away hides, the seller's questions, the report's reasons, the standing rows)
DONE: STEP 0 (the lane), STEP 1 (the census, below), STEP 2 (contracts 1, 2, 4, 5 and 6, and their lists), STEP 3 (this report)
LEFT: STEPS 4 to 7 (the types patch; contracts 3, 7 and 8; the guards CF-MSG-11 to CF-MSG-13 and CF-REDLAW-6; AUA-1 to AUA-4; AWH-1, AWH-2, QTA-1, RPM-1, RPM-2, MRD-1 to MRD-3; the final gate, review and report)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `4d521258a8d8b8ef6639057f12e8859ce9a05fc7` (short `4d52125`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-21T16:46:52Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50845924759
FILES:
docs/features/conversations.md
docs/features/feed-engine.md
docs/features/notifications-core.md
docs/features/routes.md
docs/governance/briefs/cursor-stage3-x1b.md
docs/governance/reports/cursor-stage3-x1b.stop-1.md
e2e/helpers/notice-panel-paths.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/messages-codes.ts
scripts/conformance/messages-store.test.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-hooks.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/lib/door-codes.generated.ts
supabase/migrations/20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql
supabase/migrations/20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql
supabase/migrations/20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql
supabase/migrations/20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql
supabase/migrations/20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql

Review: READY · 0 BLOCKER · 1 MAJOR · 5 MINOR · on 44b25b9 · tree 9add7d6dcff7aab12c2581e4192c18c2c3f8fc50

Base dev 4d521258a; `origin/dev` read at 4d521258a when this report was written (no movement). Brief sha256
`b9a867397410611aa277682a08b3b8315e9c774baf1f3c39294b6bdb7ef562ff`, equal to the value handed with it.

## Apply order and pairing lines

The files chain: file 1 checks dev's newest mark, 20261221140000, each later file the mark before it. One at a
time, in this order, each followed by its mark's read-back:

apply fb9ead33 → expect mark 20261222010000
apply ac3e313e → expect mark 20261222010100
apply 3afac905 → expect mark 20261222010200
apply 9cad2290 → expect mark 20261222010300
apply 83c110d5 → expect mark 20261222010400

STAGING BEHIND is the one expected red until the apply.

## The files

### File 1 — the message reads (contract 1)

- `supabase/migrations/20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql`, 51712 bytes
- sha256 `69968c3904d3fd3a6b00b725ab7c67c296dc03c44308261a12936746a57fd594`
- mark 20261222010000 (pre-check: 20261221140000)
- objects: redeclared: `my_unseen`, `my_conversations`, `conversation_messages`; new: `listing_messaging(text)` (anon, authenticated)
- proofs: (a) the catalog, no browser role with a select on `markets`; (b) `listing_messaging` for a visitor, the owner, a buyer, an id that is no ad's; (c) the counts of both panels, a pending message never, an archived conversation not, a stranger none; (d) the head, no `closed` while open, a stranger refused; (e) after a block and after an end, for both people, and a limit's bare code; (f) a paused ad and a market switched off

### File 2 — away hides (contract 2)

- `supabase/migrations/20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql`, 62795 bytes
- sha256 `be9091fc67ca68a111ba4c9b79f3cd644f6e87b76148bcabfc63a8d615175ba3`
- mark 20261222010100 (pre-check: 20261222010000)
- objects: column `seller_tools.away_hides`, CHECK `seller_tools_away_hides_while_away`, index `seller_tools_away_hides_idx`; redeclared: `feed_index_refresh`, `feed_index_check`, `sitemap_listing_page`, `sitemap_listing_count`, `my_seller_tools`; dropped and made again: `seller_away_set(timestamptz,text,boolean)`; new: `seller_away_return_core`, `seller_away_return_run`; job `seller-away-return` (its registry row and its cron line, every minute)
- proofs: (a) the catalog, the old signature gone, the job once in each place; (b) a live and a sold ad in the feed, the seller's page and the sitemap, absent from each while away, the ad's own page and the seller's list as before; (c) the automatic reply as before; (d) the return by its time argument; (e) hide false, off, the end moved, a null refused

### File 3 — the seller's questions (contract 4)

- `supabase/migrations/20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql`, 19299 bytes
- sha256 `3281a35d20889f595d52df6809d0da83d04ebcdd083c4e4f99a499c40721d3da`
- mark 20261222010200 (pre-check: 20261222010100)
- objects: new: `my_listing_questions(timestamptz,uuid,integer)` (authenticated), index `listing_questions_waiting_idx`
- proofs: (a) the catalog and the index, read from `pg_index`; (b) which questions wait and which do not; (c) paged by the pair, two of one moment included; (d) another seller, the asker, half a pair, a bad size, signed out

### File 4 — the report's reasons (contract 5)

- `supabase/migrations/20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql`, 28989 bytes
- sha256 `21c2446f1d04387070e68303c6d55d1b2d3dee14069830ececb3eaa4e723aa4c`
- mark 20261222010300 (pre-check: 20261222010200)
- objects: column `staff_cases.note`, CHECK `staff_cases_note_of_other`; dropped and made again: `conversation_report(uuid,bigint,text,text)`
- proofs: (a) the catalog, the table closed to the browser roles; (b) every refusal, with no case and no job written; (c) a `minor` report: its case open, no job, both people, the conversation and the message as they were; (d) `other` with a note of 280 characters, and the call with three arguments; (e) a stored `offensive` case kept

### File 5 — the standing rows (contract 6)

- `supabase/migrations/20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql`, 21581 bytes
- sha256 `99b9054ea4011dc1444b6efa6bcb8641f283090340df94dea94e833749bcd01b`
- mark 20261222010400 (pre-check: 20261222010300)
- objects: redeclared: `standing_state`
- proofs: (a) the catalog; (b) a Posting strike names its ad, a Messaging strike none; (c) the appeal's state through both levels, another person's appeal never; (d) `my_standing` answers the same list, a stranger an empty one

Files 1, 2 and 4 are over 25 KB: their post-checks hold the replaced text as one-line literals. Each is one concern.

### The checks of this tree

pre-stop scan: 8 of 8, fb9ead33, ac3e313e, 3afac905, 9cad2290, 83c110d5

`bash scripts/check-migrations.sh`:

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
CF-SQLC-1 guard OK (floor 20261221061500).
CF-SQLC-2 guard OK (floor 20261221061500).
Random-text guard OK (floor 20261115000000).
Mark guard OK (floor 20261219010000).
EXPLAIN-text guard OK (floor 20261219010000).
Migration guard OK.
```

`bun run db:proof --fresh`, its last line:

```
db:proof PASS (production-shaped) — applied 716/716, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (164 write doors), CLI 2.120.0, cold, 149 s
```

`bunx vitest run scripts --maxWorkers=2`, whole, its last lines:

```
 Test Files  210 passed (210)
      Tests  1274 passed | 1 skipped (1275)
   Duration  254.08s (transform 2.70s, setup 38.78s, import 54.74s, tests 336.33s, environment 63.02s)
laws exit 0
```

`bun run checks`, whole, its last line and every NOT RUN:

```
checks: 39 PASS · 0 FAIL · 29 NOT RUN · 1181s
NOT RUN  scope › Decide whether the lanes run — looks the commit's code tree up in the Actions API's artifacts and uploads its index (DEC-375 a), which exist only in a GitHub run; CF-DOCS-1…10 are its local proof
NOT RUN  scope › Index the code tree the lanes prove — looks the commit's code tree up in the Actions API's artifacts and uploads its index (DEC-375 a), which exist only in a GitHub run; CF-DOCS-1…10 are its local proof
NOT RUN  lovable-guard-ran › Judge the guard's run (INC-1460) — reads the Lovable branch guard's run of the pull request from the Actions API, which exists only in a GitHub run; CF-GUARDRAN-1… are its local proof
NOT RUN  red-law › Count the red pushes (INC-1681) — reads the head branch's completed runs of ci.yml from the Actions API, which exists only in a GitHub run; CF-REDLAW-1… are its local proof
NOT RUN  build-and-check › Workflow lint (actionlint, pinned) — pinned binary linux/x64 (actionlint_1.7.7_linux_amd64.tar.gz); this machine darwin/arm64
NOT RUN  build-and-check › Install dependencies — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  component-tests › Install dependencies — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  changed-tests › Install dependencies — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  secrets-scan › Secrets scan (gitleaks, pinned) — pinned binary linux/x64 (gitleaks_8.24.3_linux_x64.tar.gz); this machine darwin/arm64
NOT RUN  i18n-usage-map › Install dependencies — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  dependency-audit › Install dependencies — the advisory service it asks is not reachable from the sandbox; CI's verdict is the judge
NOT RUN  dependency-audit › Audit — the advisory service it asks is not reachable from the sandbox; CI's verdict is the judge
NOT RUN  e2e-preflight › Cache bun install — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e-preflight › Bun cache hit? — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e-preflight › Install dependencies — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e-preflight › Migration parity preflight (staging) — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e › Download shard results — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Download job log tails — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Download error contexts — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Verify the downloaded artifacts belong to this attempt — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Publish merged E2E report — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Verdict — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  promote › Promote token present (DEC-210) — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  promote › Configure the actions bot — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  promote › Fast-forward guard (ff-only law — never merge/rebase here) — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  promote › Promote dev to main — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  bundle-budget › Install dependencies — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  semgrep › Upload SARIF — GitHub's code-scanning upload, only GitHub can receive it
NOT RUN  semgrep › Warn: the SARIF upload failed — answers the GitHub-only upload above
```

## The md5 of every new or redeclared body, `md5(replace(prosrc, chr(13), ''))`

Each value is hashed from the file's text and is the one the file's own check compares the live body with.

| File | Function | md5 |
| ---- | -------- | --- |
| 1 | `my_unseen()` | 94c4f0f808f4269072eff8d45eb50ee9 |
| 1 | `my_conversations(p_role text, p_archived boolean, p_before timestamptz, p_before_id uuid, p_limit integer)` | cddbe942b3114319f2f50077d93423e8 |
| 1 | `conversation_messages(p_conversation uuid, p_after_seq bigint, p_limit integer)` | b4fef605352f00a61635218098bbc9cd |
| 1 | `listing_messaging(p_listing text)` | e9ca273c03d84c666a217ebf96401277 |
| 2 | `feed_index_refresh(p_listing_id uuid)` | 20b40a3ee8c25f86df545e93fd270b96 |
| 2 | `feed_index_check(p_listing_id uuid DEFAULT NULL)` | a18115418aeb396f7889afb9cb4051c0 |
| 2 | `sitemap_listing_page(p_after uuid, p_limit integer)` | 480bf95f075c093f3bbb6ac3f24d5f6b |
| 2 | `sitemap_listing_count()` | ae4e5e9449aa3140682a59e6175bca6d |
| 2 | `seller_away_set(p_until timestamptz, p_text text, p_hide boolean DEFAULT true)` | 10d0341131396a1acd3d3963c51c69b6 |
| 2 | `my_seller_tools()` | 30512a63248cb44c1d325e1d055ed566 |
| 2 | `seller_away_return_core(p_at timestamptz, p_only uuid[])` | f7acb216852300850846dff8a3cdfbeb |
| 2 | `seller_away_return_run()` | f6793f433fe4aae50d259f0d343eca66 |
| 3 | `my_listing_questions(p_before timestamptz, p_before_id uuid, p_limit integer)` | 1452a34124bcb1069563f391ef8ccaa6 |
| 4 | `conversation_report(p_conversation uuid, p_seq bigint, p_reason text, p_note text DEFAULT NULL)` | 4de5a10b0824baaf0ffebccd7a368765 |
| 5 | `standing_state(p_person uuid, p_at timestamptz DEFAULT NULL)` | 4b5767890e77ef8e7e98e7477852f5bd |

## STEP 1 — the census

- consumers, by `rg -n "<door>" src e2e scripts` (the generated types and door codes left out):
  - `my_unseen`: `src/features/notices/notices-service.ts:175` (reads `notices` alone), `src/features/notices/notice-refusals.ts:18`, `e2e/notice-control.spec.ts` (NCT-1, 3, 6), `e2e/helpers/notice-panel-paths.ts:198`.
  - `my_conversations`: `src/features/messages/messages-service.ts:134`, `message-refusals.ts:28`, `e2e/messages-deny.spec.ts:310,355,642`, `e2e/messages-judge.spec.ts:527`.
  - `conversation_messages`: `src/features/messages/messages-service.ts:183`, `e2e/messages-deny.spec.ts:264,325,349`, `e2e/messages-safety.spec.ts:100`, `e2e/messages-judge.spec.ts:165,438`, `e2e/messages-seller-tools.spec.ts:85,491`.
  - `seller_away_set`: `e2e/messages-seller-tools.spec.ts:117,167,174` (two arguments; the new one has a default). No screen calls it.
  - `my_seller_tools`: `src/features/messages/messages-service.ts:377`, `e2e/messages-seller-tools.spec.ts:120,170,207`.
  - `conversation_report`: `src/features/messages/messages-service.ts:295`, `safety-refusals.ts:32`, `e2e/messages-safety.spec.ts:389,463` (three arguments; the note has a default).
  - `standing_state`: `src/server/messages/contact-hold.ts:53`, `e2e/helpers/messages-scene.ts:375`, and in the database `message_gate`, `message_fallback`, `screening_posting_gate`, `reveal_listing_contact` and `my_standing`. `my_standing`: `src/features/messages/messages-service.ts:348`, `e2e/messages-safety.spec.ts:77`, `e2e/messages-judge.spec.ts:257`.
  - `listing_messaging`, `my_listing_questions`: no caller yet (LX1 part 2; MRD-2 and QTA-1 in STEP 6).
  - contract 2, every reader that lists ads to a visitor: `feed_page` (`src/routes/api/feed.ts:71`); `seller_feed_page` (`src/routes/api/seller.ts:52`, `src/server/seller-page.ts:23`); `sitemap_listing_page` and `sitemap_listing_count` (`src/routes/sitemap-ads[.]xml.ts:56,89`, `src/routes/sitemap[.]xml.ts:32`). No door searches ads by text, so "search" has no reader to change today. The first two read `feed_index`, whose one writer is `feed_index_refresh`.
- definition: by it the messaging read doors are `my_unseen`, `my_conversations`, `conversation_messages`, `my_listing_questions`, `listing_questions` and `listing_messaging`.
- tests: `messages-deny` (MSD-3, 4, 5, 8), `messages-safety` (STL, BER), `messages-seller-tools` (SLT, MQS), `messages-judge` (MSJ-2) and `notice-control` (NCT) read the changed doors; only `keysOf` in `e2e/helpers/notice-panel-paths.ts` held an exact key list of a grown answer, and it now reads `messages`. The other assertions read named keys or `toMatchObject`.
- lists: `scripts/doors/manifest.txt` and `check-doors-allowlist.txt` (`check-doors`), `scripts/doors/permission-register.txt`, `scripts/public-surface-allowlist.txt` (the public-surface guard), `scripts/acceptance-doors-allowlist.txt` (`check-acceptance-doors`), `scripts/conformance/screening-hooks.txt` (CF-SHK-1), `scripts/conformance/messages-codes.ts` (the door prefixes), `scripts/conformance/door-rows-allowlist.txt` (CFDR-1), `src/lib/door-codes.generated.ts` (`door-types --check`), and the exact lists in `messages-store.test.ts` (CF-MSG-3) and `scheduled-jobs.test.ts`. The user-facing manifest: no new refusal code (`badValue` with the detail `note` is an existing one).
- old-file-readers: `messages-service.ts` and `notices-service.ts` read by name and ignore an added key; `contact-hold.ts` parses `standing_state` with a schema that is not strict. Keys were added; none was removed.
- second-readers: not applicable — no export moves between modules.
- chunk-graph: confirmed. `rg -n "schemas/messages" src`: the value importers are the send route and tests; `src/server/messages/send.ts:4` imports a type; SCI-1 holds it.
- environments: no new secret and no new setting.
- mechanisms: the door shell, the feed index's queue (`feed_reindex_enqueue_listings`), the job registry (`job_run`), the store.
- callee-codes: `message_gate` answers `badValue`, `accountDeactivated`, `frozen`, `acceptanceRequired`, `noPublicName`, `listingNotAvailable`, `conversationEnded`, `blocked`, `messagingClosed`, `paused` and `messagingLimited:<end>`. The send route turns them into 422 with the code (a limit with `resets_at`; `rateLimited` 429; `conversationNotFound` 404); `conversation_messages.closed` gives the bare code. `message_starter_answer` answers `badValue`, `conversationNotFound` and whatever `message_store` answers; STEP 5's route logs any of them and the buyer's send stands.
- cell-meaning: `seller_away_set` keeps the dial `seller_tools` and `conversation_report` keeps `message_report`, each rationing the caller's own calls; the two new readers have no dial; none of the four has a country cell.
- first-download: not applicable — no file a page downloads changed (`door-codes.generated.ts` holds types alone).
- premises:
  - (1) confirmed: `screening_appeals`, states `open`, `upheld`, `overturned`, levels 1 and 2. `appeal` is the caller's newest appeal of the item.
  - (2) CORRECTED, nothing a person sees today changes: the store's pattern is `^[a-z][a-z_]{1,31}$`, and contract 6 of `cursor-stage3-x1.md` names no key. No literal starter key exists in `src/`, `supabase/migrations/` or that brief. See Question 1.
  - (3) answered: `away_hides` is one fact on the seller's row. The index's writer reads it once a refresh and writes no row for a hidden ad, so `feed_page` and `seller_feed_page` did not change (no call per card, no join per row). The sitemap's two readers read the hidden sellers once a statement.
  - (4) confirmed: a case is written in state `open`.
- whole-app-calls: none in this chat; the send route's one new call is STEP 5's.
- findings: see Findings.
- gate-reach: the proofs use a scratch market with `messaging_open` true and scratch people, rolled back.
- seeded-gates: no real market's switch is touched and no dial is added.
- user-cases: not applicable — no screen changes.
- permission-owner: `listing_messaging` public-reader (anon, authenticated); `my_listing_questions` signed-in-reader (authenticated); `seller_away_set`, `conversation_report` owner (authenticated); `standing_state`, the index's and the sitemap's functions and the return's two are the service role's alone.
- queued: INC-1701, INC-1702 and INC-1703 are not this task's.

## QUESTIONS (neither blocks the apply)

1. The three starter keys. I propose `still_available`, `is_negotiable` and `where_is_it`, matching what the composer answers from (live status, the negotiable switch, city and area). LX1 part 2 must send the same words. Without another word in the ruling, STEP 5 uses these.
2. The MAJOR below: may a person report a message as `minor` after reporting it for another reason?

## The review, by severity

- MAJOR 1: `staff_cases` holds one report per reporter and message (x1's unique index). A person who first reported a message as `spam` and then reports it as `minor` is answered `nothingChanged`, and no case opens for staff at once. The brief fixes no rule for it and proof (c) holds the present one, so I did not widen it. Another message of the conversation can still be reported.
- MINOR 1: the feed and the seller's page lose a hidden ad with the queue's next drain, about a minute, and get it back within about two after Away ends (the job, then the drain). The sitemap's readers change at once, but its route holds pages for its cache window.
- MINOR 2: a seller already away when file 2 lands keeps the ads shown until Away is set again.
- MINOR 3: a saved ad of an away seller stays in the saver's list, but its card loses its level's look, which is read from the index.
- MINOR 4: `closed` tells a blocked person `blocked`, as the send route already does. The sentence the screen shows for it should name nobody (LX1 part 2).
- MINOR 5: two `grant-without-caller` lines stand until 2027-01-31; they leave in STEP 6 with MRD-2 and QTA-1.

## Departures

- DECIDE-AND-NAME, lists the brief did not name: `messages-codes.ts`, `screening-hooks.txt`, `permission-register.txt`, `acceptance-doors-allowlist.txt`, `check-doors-allowlist.txt`, `door-rows-allowlist.txt`, and the exact lists of two existing tests (`messages-store.test.ts` CF-MSG-3 gains `my_unseen`; `scheduled-jobs.test.ts` gains the seventeenth job, eleven through `job_run`). `e2e/helpers/notice-panel-paths.ts` reads the grown answer. No assertion was loosened.
- `door-rows-allowlist.txt` loses `my_unseen`'s line: the door now compares the caller's own row, so the line was idle and CFDR-1 refused it.
- `my_unseen.messages` leaves archived conversations out (that panel's list does not show them) and stops at 100, as `notices` does.
- `closed` is the bare code and is present only while `open` is false. A limit's end is not in it.
- `listing_messaging.open` leaves the messages pause out: a send answers `paused`. A bad id and an ad that is not there both answer `open` false.
- `my_listing_questions` also lists a question whose public answer was hidden with no appeal open, on live or paused ads: what `listing_question_answer` accepts.
- Sold ads hide with the live ones: they are shown in the same lists.
- `seller_away_set` also answers `hide`, and `my_seller_tools.away` gains `hide`, so a screen can show the switch.
- Each proof opens the messages pause by DEC-350's one-statement park where the gate itself is judged (files 1 and 2). The other three need no open gate and touch no pause.
- File 3's proof judges its index by `pg_index`, not by an EXPLAIN's text (the EXPLAIN-text guard; x1's ruling 3 did the same).
- STEP 2 is two commits: the whole laws, run after the first, found the idle line; the second also drops a pre-check branch that could not run. db:proof, the guards, the laws and the gate above ran on the final files.
- The generator, the proofs' sources and the logs are in `/tmp/ethio-scratch/cursor-stage3-x1b/`, outside the repository, and are the operator's to remove.

## Limits

- No browser test ran: STEP 6's tests are not written yet, and ethio-staging does not hold these files. The changed helper is proven by types and lint; CI runs `notice-control.spec.ts` on its temporary backend.
- The nightly E2E run 50847768146 failed in "Cloudflare parity smoke (wrangler-served)" alone (`e2e/smoke-auth-i18n.spec.ts:18`, connection refused at 127.0.0.1:4173). Its cause is not established beyond that log.
- No figure was measured for contract 2 under the Feed bench. The claim is by structure: the two feed readers' bodies are untouched.

## Findings

- MAJOR 1 above, `supabase/migrations/20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql:143` (`staff_cases_report_once_idx`) with `conversation_report`'s `ON CONFLICT … DO NOTHING`.
- The nightly run's red, named under Limits, is not this task's.

## Records (unnumbered, for the records turn)

- changelog — Stage 3 x1b: the message screens' doors, Away hiding, the report's reasons with the under-18 rule
- register row — the visible-ad rule: `seller_tools.away_hides` takes an away seller's ads out of `feed_index` (`feed_index_refresh`) and the sitemap's two readers; `seller-away-return` brings them back
- register row — the conversations store: `listing_messaging`, `my_listing_questions`, `conversation_messages.head` and `.closed`, `my_conversations.ended`, `my_unseen.messages`
