# Stage 3, Cursor's task b1: the conversations store, its one send gate and its read doors — report

Base: dev 29d348386 · Final commit: 83a872798542a2d879174ea75414832ef6ba9c34 · Brief: docs/governance/briefs/cursor-stage3-b1.md (sha256 3e441a399681dfa020ed4de213ede9f9592abd7fb5fbb8d74afce5d8731ee491)
Review: READY · 0 BLOCKER · 1 MAJOR · 9 MINOR · on 83a8727 · tree 6388d84dd95cfecf5a677739a20977c21b2012d2

This is the final report of the task, written in the second chat (Sonnet 5.5, DEC-387's split). The first chat's migration stop report is `docs/governance/reports/cursor-stage3-b1.stop-1.md`; it holds the STEP 1 census, the four files' proofs and the migration stop's own self-review, and this report cites it instead of copying it. The ruling is `docs/governance/briefs/cursor-stage3-b1-ruling-1.md` (sha256 `fb172c60fa2a3f1c94171ae6ff5c7f371709bab203759d618353b5e67f7a2197`, from `sha256sum` of the saved file; the carrier's file prints the same value). `origin/dev` is `8ab1797c3971fa3f921f47636f5990bf11cdee6f` (a Lovable commit, `lovable-ls3b`), not the base: see §10 (departure R7) and §11.

## 1. Done / not done, by part and step

- STEP 0 to STEP 3 (the first chat): the lane, the census, the four migration files, the MIGRATION stop (`8bdc9aca7`). Read, accepted and applied by the ruling (its item 1); the four files are on ethio-staging, read back by the supervisor.
- Ruling and types: the ruling saved by scripted copy (`6985d5aac`); STEP 4, the client types patch (`cursor-stage3-b1-types.patch`, sha256 `d8a377058433ad1908b504cc00f9ae9488eaf84d2f6ae5d1864fc4cb0e4a2809`, from `sha256sum` of the file in the package; the ruling states the same value), applied by `git apply` and committed alone (`90021071c`, `src/integrations/supabase/types.ts` +220).
- STEP 5, the server modules and their guard: `src/server/messages/links.ts`, `rules.ts`, `send.ts`; the schema `src/lib/schemas/messages.ts`; the route `src/routes/api/messages/send.ts`; the generated lists the route joins; the census `scripts/conformance/messages-store.ts` with CF-MSG-1 to 4 and its `wired.test.ts` line. Commits `fed28a3ef`, `3f998e6fd`, `f07da528a` (their titles say "part 5"; the unit tests of STEP 6 sit beside the modules, as STEP 5 asks, so no separate "part 6" commit exists).
- STEP 6, the unit and route tests: MSR-1 to MSR-12 (`links.test.ts` 4, `rules.test.ts` 8), MSS-1 to MSS-10 (`send.test.ts`), by the ids the brief names.
- STEP 7, the browser tests: `e2e/messages-deny.spec.ts` (new), MSD-1 to MSD-8; the `messages` area of `scripts/e2e-select.ts` and SEL-9; the step for `conversations` in `e2e/helpers/scratch-market-rows.ts` with the allowlist line deleted in the same commit (ruling item 5). Commit `8251e30ff`.
- STEP 8: the checks (§5), `docs/features/conversations.md` (new, `83a872798`), this report. `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-b1.md` on the final tree prints `CF-BRIEF-7 docs/governance/briefs/cursor-stage3-b1.md:18 calls CF-MSG-1 new or free; the tree already uses it` and `[check-go] 1 finding(s)`, a brief artifact (R4).
- Not done, by design: no message is delivered (task b2); no screen calls the route; every market's `messaging_open` stays off and no `messages` switch row is set. The pauses screen has no row for `messages` (INC-1668, Lovable's; the no-new-string flag stands).
- OWED RUN: the ruling's list of specs that reach `e2e/helpers/scratch-market-rows.ts` is CI's, on this push ("CI runs every one on your final push", the ruling's words); I ran none of them whole locally (rule 00 step 7). The brief's own OWED RUN (specs that read `pause_state()`'s answer) is empty, by STEP 1's old-file-readers item in the stop report.

## 2. Files changed

`git diff --name-only 29d348386..83a872798` (39 paths; the report's own commit adds `docs/governance/reports/cursor-stage3-b1.report.md` to this list):

```
docs/features/conversations.md
docs/governance/briefs/cursor-stage3-b1-ruling-1.md
docs/governance/briefs/cursor-stage3-b1.md
docs/governance/reports/cursor-stage3-b1.stop-1.md
e2e/helpers/pool-reset-map.ts
e2e/helpers/scratch-market-rows.ts
e2e/messages-deny.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/markets.ts
scripts/conformance/messages-store.test.ts
scripts/conformance/messages-store.ts
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/wired.test.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/schemas/messages.ts
src/routeTree.gen.ts
src/routes/api/messages/send.test.ts
src/routes/api/messages/send.ts
src/server/messages/links.test.ts
src/server/messages/links.ts
src/server/messages/rules.test.ts
src/server/messages/rules.ts
src/server/messages/send.ts
supabase/migrations/20261218063000_1806662f-36dc-4705-9dec-36413a3a8241.sql
supabase/migrations/20261218063100_e6872adf-abaa-402a-afe2-aa4ff2ae0cfd.sql
supabase/migrations/20261218063200_ec349601-c632-4d5e-8f8c-b82c7c18c00d.sql
supabase/migrations/20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql
```

New files, proven by `git ls-files --error-unmatch` (it answered for all ten): `src/server/messages/rules.ts`, `links.ts`, `send.ts`, `src/routes/api/messages/send.ts`, `src/lib/schemas/messages.ts`, `e2e/messages-deny.spec.ts`, `scripts/conformance/messages-store.ts`, `messages-store.test.ts`, `docs/features/conversations.md`, `docs/governance/briefs/cursor-stage3-b1-ruling-1.md` (their tests, `rules.test.ts`, `links.test.ts` and `send.test.ts`, are new beside them).

Outside the brief's areas or the standing allowance, each with its reason (the Scope review of rule 80): `src/lib/schemas/messages.ts` (rule 10: a route's shape lives in `src/lib/schemas/`, the brief gives the shape and not the place); `src/routeTree.gen.ts`, `src/features/permissions/door-permissions.generated.ts`, `src/lib/door-codes.generated.ts` (generated by the repository's own scripts for the new route and doors); `src/integrations/supabase/types.ts` (the supervisor's patch); `roadmap.md` line 3 (rule 00 step 2). The two allowlists the first chat added lines to (`scratch-market-removal-allowlist.txt`, `check-doors-allowlist.txt`) are absent from the list: this chat deleted those lines, so each file equals its base.

## 3. Behaviour contract

`POST /api/messages/send` (new; at the base the router has no such route). Only `POST` is declared.

| Case | Answer |
| --- | --- |
| no session | 401, from the mechanism, before the body is judged and before any call (MSS-1, MSD-6) |
| body over 16 KiB | 413, before the body is read (MSS-2) |
| body outside the schema: a key beyond `listing`, `conversation`, `client_id`, `text` (a `sender` among them); both or neither of `listing` and `conversation`; a bad id; `text` over 4,000 characters | 422 `{error: "badValue"}`, nothing called (MSS-3, MSS-9) |
| `checkMessage` refuses | 422 `{error: <badValue / linkNotAllowed / cardNumber / bankAccount / secretCode>}`, nothing stored, no dial spent (MSS-4, MSD-7) |
| `message_store` `ok` | 200 `{ok, conversation, message, seq, state, replay}` (MSS-5, MSS-6) |
| the gate's refusals, `ownListing`, `badValue` | 422 `{error: <code>}`: `accountDeactivated`, `acceptanceRequired`, `noPublicName`, `listingNotAvailable`, `messagingClosed`, `paused`, `ownListing` (MSS-8, MSD-5, MSD-6) |
| a dial is spent | 429 `{error: "rateLimited", resetsAt}` when the store gives its reset time (MSS-7) |
| `conversationNotFound` | 404 `{error: "conversationNotFound"}`, the same text for a conversation the caller is not in and for one that does not exist (MSS-8, MSD-3) |
| the store faults or its answer is out of shape | the mechanism's typed 500, never a success (MSS-10) |

The sender is the session's user id and nothing else: it is not a field of the shape and the store hears only `ctx.userId`.

Doors (new; the base has none of them), all on the shell, EXECUTE to `authenticated`, read as written in files 3 and 4 and exercised by MSD-3, MSD-4 and MSD-8:

| Door | Answer | Refusals |
| --- | --- | --- |
| `my_conversations(text, boolean, timestamptz, integer)` | `{rows: [{conversation, listing, title, other_name, last_message_at, unread, archived}], more}`; a stranger's list is empty | `badValue`, `notSignedIn` |
| `conversation_messages(uuid, bigint, integer)` | `{messages: [{seq, mine, body, state, at}], open}`; the other person's `pending` is not listed and a `hidden` one is `{seq, state}` only | `badValue`, `conversationNotFound`, `notSignedIn` |
| `conversation_seen(uuid, bigint)` | `{ok: true, last_seen_seq}`, never lower, capped at the last seq, only the caller's row | `badValue`, `conversationNotFound`, `notSignedIn` |
| `conversation_archive(uuid, boolean)` | `{ok: true, archived}`, only the caller's row | `badValue`, `conversationNotFound`, `nothingChanged`, `notSignedIn` |

`pause_state()`: at the base three keys (`signups`, `posting`, `reveals`); now four (`messages` joins), each key alone moves its own switch (file 1's proofs; `scripts/conformance/pause-switches.test.ts`). No other existing route, door or function changed its answer: the changes to existing files are lists (§7) and the one step of `e2e/helpers/scratch-market-rows.ts`.

## 4. Censuses

The brief's STEP 1 census (definition, tests, lists, old-file-readers, second-readers, chunk-graph, environments, mechanisms, first-download, premises) is in the stop report and is not repeated. This turn's greps, each run on the final tree:

- Test ids free and unique: `rg -n "\"MSR-<n> " src scripts e2e` for n = 1 to 12, `"MSS-<n> "` for 1 to 10 and `test("MSD-<n> ` over `e2e` for 1 to 8: each id has exactly one definition (12, 10 and 8 results of one). The bare `MSD-1` to `MSD-8` are free beside Stage 3 a2's `MSD-10` to `MSD-14` (TI-1 reads them and passes). `CF-MSG-1` to `CF-MSG-4` are defined only in `scripts/conformance/messages-store.ts` and its test (`scripts/conformance/wired.test.ts:897-904` names them, it does not define them).
- Consumers of the new modules: `rg -n "server/messages/(rules|links|send)|\./(rules|links)\"" src scripts e2e` → `src/routes/api/messages/send.ts:5` (the core), `src/server/messages/send.ts:9` (rules), `src/server/messages/rules.ts:21` (links), `scripts/conformance/messages-store.ts:126` (the file path the census reads), `scripts/e2e-select.test.ts:169`. No screen, door or other route imports them.
- Readers of the scratch-market remover (the helper whose step this task adds): `rg -ln "scratch-market-rows" e2e scripts` → 15 files; the ruling's OWED RUN list is its set of specs; `scripts/conformance/scratch-market-removal.test.ts` judges the helper (SMR-3 turned green with the allowlist line deleted).
- Banned patterns over the 19 added or modified `.ts` files outside the generated ones (`git diff --name-only --diff-filter=AM 29d348386..HEAD -- '*.ts'`, minus the four generated files): `rg -n "\.first\(\)|waitForTimeout|test\.only|it\.only|: any\b|<any>|as any\b|as unknown as|@ts-ignore|@ts-expect-error|\?\? 'ET'|\?\? \"ET\""` → none. A non-null `!` pattern finds two lines, `scripts/e2e-select.ts:608` and `:615`, both the base's (`git show 29d348386:scripts/e2e-select.ts` holds them; the diff adds none). A secret-shape read of `git diff` over the code and tests found only test inputs (`482913`-style digits, the word lists, `passwordGrant(person.email, person.password)` with a run-time scratch password) and the mechanism's own error text.
- First-download census (the brief: "grows only by a named cause, chunk by chunk"): see below.

First-download, chunk by chunk. The base was built in `/tmp/ethio-scratch/cursor-stage3-b1/base/` (`git archive 29d348386`, `bun run build`, exit 0) and compared with this tree's `dist/` by the gzipped size of every client chunk, name with the hash removed (`/tmp/ethio-scratch/cursor-stage3-b1/chunk-diff.ts`): 308 chunk names, none added or removed, 199 differ; the two that differ by more than 8 bytes: `use-may-call.js` base 2543 → head 2561 (+18 B) and `index.js` base 139139 → head 139124 (−15 B); every other chunk differs by 8 B or less (the hashes of the chunks it imports). The cause of `use-may-call.js` is one line of `src/features/permissions/door-permissions.generated.ts` (`"/api/messages/send": { POST: null }`). `bun run build && node scripts/check-bundle-size.mjs` against the base's cached sizes (`~/.cache/ethio-checks/base-sizes/29d348386.txt`) moves 24 pages by 0.1 KiB local (18 up: `/admin/ai`, `/admin/audit`, `/admin/categories`, `/admin/errors_/$group`, `/admin/legal`, `/admin/listings`, `/admin/monetisation`, `/admin/notices`, `/admin/places`, `/admin/roles`, `/admin/safety_/dials`, `/admin/safety_/languages`, `/admin/safety_/log`, `/admin/safety_/policy`, `/admin/safety_/readings`, `/admin/screening`, `/admin/translations`, `/dev/style`; 6 down: `/account_/legal`, `/account_/legal_/$versionId`, `/legal/$kind`, `/legal/publishing`, `/privacy`, `/terms`). I did not map each page's closure chunk by chunk, so which pages hold `use-may-call.js` is read from the sizes, not proven; the cause of the 18 B is. The brief said "none expected (no client file but types)": three generated files are client files too (R6). Two pages sit inside the NEAR band (DEC-296) with the local allowance: `/admin/safety_/quality` 259.6 of 260 (the same 259.6 at the base, so not moved by this task) and `/admin/translations` 336.6 of 337 (336.5 at the base). I did not edit `scripts/route-budgets.mjs`: `origin/dev` `8ab1797c3` already holds 261 and 338 for these two pages on the same lines (with `lovable-ls3b`'s measured figures 259.646 and 336.672), so an edit here would conflict at the merge. If CI's `bundle-budget` is red on these two pages and nothing else, it is the base's drift that dev's commit already settles; I would then raise them by DEC-296's form and say so in §11.

## 5. Tests

Ids added: MSR-1 to MSR-12, MSS-1 to MSS-10, MSD-1 to MSD-8, CF-MSG-1 to CF-MSG-4, SEL-9 (and, in the first chat, CF-PAUSE-10 and CF-PAUSE-11, and CF-PAUSE-1's list gained `message_store`). Re-pointed: none. A positive control accompanies each refusal (MSS-4 and MSD-7 store the same words without the link; MSD-5 sends again after each gate is cleared; MSR-6 to MSR-12 hold the pass cases beside the refusals). Red-first: no defect is fixed by this task (it is new behaviour), so none is owed; the censuses are proven on planted bypasses (below).

- MSR-1 to 4 (`links.test.ts`): our page (`ethio.com` and `www.ethio.com`, in any case, with or without a scheme or `//`) is no foreign link; every way of writing a foreign link is found (the schemes `https`, `http`, `ftp`, an app scheme, `javascript:`, `data:`; `www.`; a bare domain with or without a path, a query or a port; an address by number; the dressed forms `example[.]com`, `example(dot)com`, `example{.}com`, `hxxps://…`, full-width and ideographic dots, zero-width, bidi and soft-hyphen characters, `https[:]//`; a link inside a sentence, with trailing punctuation or in brackets); a look-alike of our own host is foreign (MSR-3); prose, prices and numbers are not links (MSR-4).
- MSR-5 to 12 (`rules.test.ts`): trim, line ends and the limit; links; card (13 to 19 digits, grouped, Luhn); IBAN (country length, check digits); each English secret word and each Amharic word of the ruling's lists beside digits or a mixed token (the word lists are asserted whole, so a changed list fails); the reach (three words, four to eight digits, six or more mixed); an ordinary message and a phone number pass and the first rule decides.
- MSS-1 to 10 (`send.test.ts`): the table of §3, the store stubbed and asserted never called on a refusal.
- CF-MSG-1 to 4 (`messages-store.test.ts`), each on the real tree and on planted text: only `message_store` inserts into `conversations`, `conversation_parties` or `messages` (CF-MSG-1); no browser-callable function writes them (CF-MSG-2); every browser-callable reader of `messages` filters by the caller's own party row (CF-MSG-3); the SQL limit equals `MESSAGE_BODY_LIMIT` in `rules.ts` (CF-MSG-4). CF-MSG-4 is a fourth census beyond the brief's three (R3).
- SEL-9 (`e2e-select.test.ts`): a change to the messages rules, the send route or a migration of the area selects `e2e/messages-deny.spec.ts`, and a change to the spec selects itself.
- MSD-1 to 8 (`messages-deny.spec.ts`, scratch rows only, retries 0, each test's rows removed in `afterEach`): MSD-1 the first message stores one conversation, two party rows and one `pending` message in the ad's place's market and spends one count of each dial; MSD-2 the same client id twice stores one message (`replay` true, the retry spent a send); MSD-3 a stranger reads `conversationNotFound` from the three conversation doors and the route, in the same words as for a missing id, and lists nothing; MSD-4 the seller does not read the buyer's `pending` message and sees nothing unread, the buyer reads his own with its state, and (states written by the test itself) a delivered message reads in full and a hidden one as a stub; MSD-5 each gate (market closed, sold over 30 days ago, a person who owes Terms) refuses, writes nothing and spends no dial, and the same send stores once cleared; MSD-6 `ownListing` and the signed-out 401; MSD-7 a link refused by the route stores nothing and spends no dial; MSD-8 `conversation_seen` and `conversation_archive` change only the caller's own party row (never lower, capped, `nothingChanged` on the same value, the inbox and archive lists).

Local runs (every number from the command named):

- `bunx vitest run src/server/messages src/routes/api/messages scripts/conformance/messages-store.test.ts scripts/e2e-select.test.ts scripts/conformance/pause-switches.test.ts`: `Test Files  6 passed (6)`, `Tests  70 passed (70)`.
- `bun run typecheck` exit 0 and `bun run lint` exit 0, both on `83a872798` (run again before this report).
- `bunx vitest run census`: `Test Files  38 passed (38)`, `Tests  133 passed (133)`.
- `bun run test:unit`: `Test Files  998 passed (998)`, `Tests  7331 passed | 1 skipped (7332)`.
- `bunx vitest run scripts --maxWorkers=2`, three runs in the turn. Run 1: `Test Files  1 failed | 205 passed (206)`, `Tests  1 failed | 1235 passed | 1 skipped (1237)`: CF-SHK-1 (`screening-hooks.test.ts`), the new route had no line in `screening-hooks.txt`; fixed (the `later` line). Run 2: `Test Files  1 failed | 206 passed (207)`, `Tests  2 failed | 1239 passed | 1 skipped (1242)`: DOORS-4 and DOORS-6 (`check-doors.test.ts`), the four `grant-without-caller` lines had gone stale once the spec named the doors; the lines deleted. Run 3, on the final tree: `Test Files  207 passed (207)`, `Tests  1241 passed | 1 skipped (1242)`.
- `bun run checks` on the final tree: `checks (fast): 27 PASS · 0 FAIL · 917s`; `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 993s`. NOT RUN, each with the script's own reason: the scope index and its decision (Actions API), the Lovable branch guard's run (Actions API), actionlint and gitleaks (pinned linux/x64 binaries on this darwin/arm64 computer), five `Install dependencies` steps (the sandbox's installs stand; a package change is its own turn), the dependency audit and its install (the advisory service is not reachable), the four e2e-preflight steps (they need the staging credentials, which the script never holds; the preflight is CI's: it was red at the stop by design and the ruling says the apply is done), the six e2e artifact steps (GitHub), the four promote steps (only CI promotes), the two SARIF steps (GitHub).
- `bun run db:proof` on the final tree, its last line: `db:proof PASS (production-shaped) — applied 691/691, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (155 write doors), CLI 2.120.0, cold, 120 s`. The migrations are unchanged since `cd1452fb4`.
- Browser, by id (`bun run e2e:local -- e2e/messages-deny.spec.ts --grep "MSD-"`, both projects, retries 0; the spec is new, so it ran whole). The E2E values were set (tested by name only, never read). First run: `2 failed` and `14 passed (2.0m)`: MSD-7 in both projects, my own wrong test text (`name.example` is not in the curated TLD list; the route was right, the test input wrong; changed to `sellername.com`). Second run, after the fix: `16 passed (1.8m)`. `[ssr-error]` lines in both logs: none (`rg -c '\[ssr-error\]'` finds no match in `e2e-1.log` or `e2e-2.log`). The teardown line of the second run: `accounts signed in this run: 26 (pool 0, fresh 26)` and `deleted 3 user(s) owned by process`; I did not verify what became of the other fresh accounts (L5).
- J-audit (`e2e/**` changed): J1/J3 every row is a scratch row (`scratchMarket`, `seedScratchChain`, `seedAd`, `scratchFreshSeller`, `e2e-` legal kinds) removed by the harness's own reap in `afterEach`, legal kinds by `destroyLegalKind`; no pooled account (fresh sellers and buyers only; the pool-reset map holds the three tables as EXEMPT with reasons); no `waitForTimeout`, `.first()` or `test.only` (grep above); no helper redeclared (CF-HELPERS-1 turned red on a local `answerOf`, renamed `payloadOf`, and on a `.data` read with no `.error` read; both fixed); no route handler that fetches the real answer; no raised timeout. This is my reading of J1 to J9; the supervisor's own reading is the judge.
- What CI proves instead: every lane's browser tests on the temporary backend, the repeat lane's repeats of the changed spec (DEC-283), and the OWED RUN (the specs that reach `scratch-market-rows.ts`).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n -i "https?:\\/\\/|www\\.|URL_RE|LINK_RE|containsLink|hasLink|findUrls|extractUrls" src/server src/lib` (minus the new module); `rg -n "luhn|Luhn" src`; `rg -n "\"conversation_open\"|\"message_send\"|\"conversation_mark\"" src`; `rg -n "pause_state" src e2e scripts supabase/migrations` (STEP 1); `rg -n "Nullable<" src/server`.

- A second link finder, `src/server/translation-checks.ts:134` (`MARKUP_LINK_RE`, an anchor tag or `[text](address)`) and `:155` (`CONTACT_DETAIL`: `https?|www\.`), serves the translation check's own concern (a link that appears in a translation that was not in the source); it is lighter than `links.ts` (no bare `name.tld`, no allowlisted host). Left: a different concern and outside scope; a later task can have it read `foreignLinks`.
- `src/lib/safe-href.ts` is the sink side (what a rendered link may point at); `links.ts` is the input side (what a message may contain). Two halves of one concern, no overlap; named so a reader does not take one for the other.
- Card and IBAN recognition: no other implementation exists (`rg luhn` finds only `rules.ts` and its test).
- The dial names: no source other than the migrations and the specs names the three new dials (`rg` finds none in `src`).
- The generator types every rpc argument non-null, while `message_store` takes NULL for the way in the caller did not use. `src/server/messages/send.ts:61-71` builds `Nullable<StoreArgs>` and passes it as `StoreArgs`, the form already used by `src/server/error-reports.ts:29` and `:52`. No `as unknown as`, no `any`. Left: the generator is the platform's; two sites now carry the same pattern.

## 7. Allowlists and guards

- `scripts/conformance/scratch-market-removal-allowlist.txt`: the base's count; the first chat added the `conversations | … | 2027-01-31` line, this chat deleted it with the step in `e2e/helpers/scratch-market-rows.ts` (the file equals the base). SMR-3 passes.
- `scripts/doors/check-doors-allowlist.txt`: the base's count; the four `grant-without-caller` lines of the first chat were deleted: `e2e/messages-deny.spec.ts` names each of the four doors, so they became stale (DOORS-4 and DOORS-6 turned red until they were deleted). The file equals the base.
- Lists (`git diff --numstat 29d348386..HEAD`, added and removed lines): `scripts/doors/manifest.txt` 4/0; `scripts/public-surface-allowlist.txt` 5/1 (four doors and the `pause_state` line's reason reworded); `scripts/doors/permission-register.txt` 3/0; `scripts/conformance/market-columns.txt` 3/0 (`residency`); `scripts/conformance/refusal-classes.txt` 1/0 (`conversationNotFound` at 400); `scripts/acceptance-doors-allowlist.txt` 2/0; `e2e/helpers/pool-reset-map.ts` 6/0 (three EXEMPT entries, each with its reason); `scripts/conformance/screening-hooks.txt` 3/0: `door#conversation_archive(uuid,boolean)` and `door#conversation_seen(uuid,bigint)` of the first chat, class `no-content`, and this chat's `route#src/routes/api/messages/send.ts | later | stores a person's message for the other person to read, kept in state pending and never delivered; the judge at once, the minute sweep and delivery land in task b2 (DEC-696)` (the `later` class names its decision and its part; this line leaves with task b2). Each line carries its reason in the file; none of these files' grammar asks an `until`.
- New guard: `scripts/conformance/messages-store.ts` (CF-MSG-1 to 4) with `messages-store.test.ts`, each census proven on a planted bypass (a second writer, a browser-callable writer, an unfiltered reader, a drifted limit), and its caller named in `scripts/conformance/wired.test.ts:897-904` (the entry discovers `messages-store.test.ts` by the glob its neighbours use and asserts it holds `CF-MSG-4`). Extended: `scripts/conformance/pause-switches.ts` (the `messages` switch, CF-PAUSE-10 and -11, first chat). `scripts/e2e-select.ts` gained the `messages` area; `selfTest` accepts the spec.
- Guard runs: `bash scripts/check-migrations.sh`, `bun scripts/doors/check-doors.ts` and `bun scripts/doors/door-types.ts --check` passed in the first chat on the files and again inside `bun run checks` (0 FAIL) on the final tree.

## 8. Strings

None. The brief's flag is `no-new-string`: no `t(` key, no catalogue file and no `ui_translations` row is touched, so `bun run i18n:usage` was not owed. The two secret-word lists in `rules.ts` are matching constants, never shown (the ruling's item 3, copied by character); the refusal codes are code words for the later screens.

## 9. Migrations

Four files, written and proven in the first chat, accepted and applied to ethio-staging by the ruling; unchanged in this chat (`git diff --stat cd1452fb4..HEAD -- supabase/migrations` prints nothing). Hashes pasted from `sha256sum` of the files at `83a872798`:

| File | sha256 | Mark | Pairing |
| --- | --- | --- | --- |
| `20261218063000_1806662f-36dc-4705-9dec-36413a3a8241.sql` | `e74cfee193f38f39f2184cedee53c1b5f736cf6b66f325aeafd8e20bbb097a20` | 20261218080000 | apply 1806662f → expect mark 20261218080000 |
| `20261218063100_e6872adf-abaa-402a-afe2-aa4ff2ae0cfd.sql` | `0cdfedecadb2d69377c9b2e4c48a7034bddd8480fa7376667a79a7673edb94a7` | 20261218080100 | apply e6872adf → expect mark 20261218080100 |
| `20261218063200_ec349601-c632-4d5e-8f8c-b82c7c18c00d.sql` | `aaa2fb91c5fc809132acac62fa66f6a9301bda925b494ec8a120050791b291a1` | 20261218080200 | apply ec349601 → expect mark 20261218080200 |
| `20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql` | `e43e8231743939ddecfa27c411c7b91f87ca9811d1af8a26d051be66ee149a2d` | 20261218080300 | apply d0c2eabb → expect mark 20261218080300 |

The marks are read from each file's last `INSERT INTO public.migration_marks` line. The supervisor's read-back (ruling item 1) states every body's `md5` equal to the stop report's table. `bun run db:proof`'s last line, from the final tree: `db:proof PASS (production-shaped) — applied 691/691, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (155 write doors), CLI 2.120.0, cold, 120 s`. Nothing in this chat was applied anywhere.

## 10. Departures

Rulings in force this turn: the ruling (items 1 to 8), read and followed: item 2's six answers accepted as written (the part-2 subject of 85 characters stays); item 3's secret-code word lists copied as written; item 4's INC-1669 and INC-1670 and item 6's INC-1668 are not mine to touch; item 5 followed (the scratch-market step and the allowlist line in the same commit); item 7's patch applied; item 8's `bunx vitest run census` run (above).

The self-review (rule 80, run on `git diff 29d348386..83a872798`, heading by heading):

1. SCOPE — every changed file is in the brief's areas or the standing allowance; the five outside it are named in §2 with reasons. Every file the brief named for this chat changed.
2. BEHAVIOUR CONTRACT — §3: the route and doors are new; `pause_state()` gained its fourth key in the first chat; nothing existing differs beyond the lists.
3. BANNED PATTERNS — none found (the greps of §4). No `?? 'ET'`-style default: the store's absences are typed refusals; `listing_place_country` NULL is `listingNotAvailable`. The route calls the service client only after the mechanism's session check, with the sender from the session; the store (service-only) refuses before it writes or spends a dial (the brief's contract; for a conversation the sender must be a party, for an ad the gate must pass). The one place rule 10's letter is stretched is named as R8. No secret; no stand-in; no model.
4. ONE MECHANISM PER CONCERN — `defineRoute`, `refused`/`clientError`/`ok` of `answer.ts`, the repository's dial, the gate's one function; the guard CF-MSG lands with the modules and is wired. K2 in §6.
5. TESTS — each refusal proves the refused side effect did not happen (stub never called; rows and counters read back on the real tables). Nothing loosened.
6. MIGRATIONS — unchanged since the stop's review; one departure there (`country_code` as the residency column) is in the stop report.
7. DOCS AND RECORDS — `docs/features/conversations.md` written; the register row, the changelog line and the roadmap tick are in §14; allowlist lines have reasons; no deletion of a file (lines only).
8. SECURITY — no unfixed hole is described: the tables and the five service functions are closed to the browser (the supervisor's read-back); a stranger and a missing conversation answer alike; the sender is never client-supplied; every refusal is a code word (no Postgres or provider text reaches the client: the core throws on a database error and the mechanism answers its typed 500).

Findings of the review:

- MAJOR 1 (R0) — `IBAN_LENGTHS` (`src/server/messages/rules.ts:66`) was written from my knowledge of the registry, with no network to check it, and its two tests use two public example numbers (GB and DE). A wrong length makes a real IBAN pass or fail the check. The ruling asked for "an IBAN by its country length and check digits" and does not give the table. Not fixable inside this turn's limits (no network; `curl` is on rule 50's never list). The supervisor, or a later task with the registry at hand, should compare the 88 entries (`sed -n 66,160p src/server/messages/rules.ts | rg -c "^  [A-Z]{2}: [0-9]+,"` counts them); I read them again against my memory of the registry and found no disagreement, which is not a proof.
- MINOR R1 — commit `fed28a3ef` ("the message rules and the link rule") swept in `src/server/messages/send.ts`, whose schema (`src/lib/schemas/messages.ts`) arrived in `3f998e6fd`; that one commit does not typecheck alone, the branch head does. `git commit --amend` is refused by the hook and never allowed after a push, so I fixed forward. Rule 00 step 4: "a commit is never red"; this is the one that is.
- MINOR R2 — the brief says a sender id in the body is "ignored" (STEP 6, MSS); the schema is `.strict()` (rules 10 K6 and 50), so a `sender` key refuses the whole body, 422 `badValue`. The contract's point (the route never takes a sender from the body) holds more strongly. MSS-9 asserts the refusal and that the store hears only the session.
- MINOR R3 — CF-MSG-4 (the SQL limit equals `MESSAGE_BODY_LIMIT`) is a fourth census beyond the brief's three. `rules.ts` mirrors the function's 1000 because the rules run before the database is asked (the brief's order); without CF-MSG-4 the two numbers could drift.
- MINOR R4 — `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-b1.md` on the final tree reports `CF-BRIEF-7` (the brief calls CF-MSG-1 new; the tree now has it). That is the brief's own text meeting its own landed guard; I cannot edit the saved brief. The stop report's "no finding" was true of the stop's tree.
- MINOR R5 — the rules are heuristics, as the ruling's design makes them: the curated TLD list (a bare `name.tld` with a listed TLD is refused, an unlisted one is not), the Luhn window (a run of digits can pass it by chance and be refused), an ad or item number beside the words "code" or "pin" is refused by the secret-code rule, and Arabic-Indic digits are not read as card digits. Each is covered by a negative or positive test or named in the feature guide.
- MINOR R6 — the brief's "no client file but types" is not exact: three generated files are client files (`door-permissions.generated.ts` +1 line, `door-codes.generated.ts` +8, `routeTree.gen.ts` +21) and moved 24 pages by 0.1 KiB (§4). The named cause is one line, `use-may-call.js` +18 B; the two NEAR notes are in §4 and I did not edit `scripts/route-budgets.mjs`.
- MINOR R7 — `origin/dev` moved to `8ab1797c3` (Lovable) during the task. `comm -12` of `git diff --name-only 29d348386..HEAD` and `git diff --name-only 29d348386..origin/dev` gives one file, `src/routeTree.gen.ts`; its two diffs touch different hunks (dev's at lines 69 to 2492 for `/my-listings_/settings`, mine at 106 to 2508 for `/api/messages/send`), so a merge should combine them, which I did not run (I may not merge). `scripts/route-budgets.mjs` is changed on dev and not by me. Per rule 00 (§Git) I did not merge or rebase; the supervisor rules.
- MINOR R8 — rule 10 (Routes): "nothing is … written … with the service role, and no dial is spent, until the caller-scoped door has answered or ownership was asserted on a row read as the caller." Contract 8 has the route call `message_store` through the service client on the session's own id, and the authority (the party check, the gate) answers inside that function, before its first write or dial, with no caller-scoped door ahead of it. The caller is authenticated by the mechanism and is the only sender; the function is closed to every browser role; the brief's design and the supervisor's read-back stand on it, so I built it as written. I name it because the rule's wording asks for a door or an ownership read first; F1 proposes the census that would make the "one caller" fact a guard.
- MINOR R9 — MSD-4 writes the `delivered` and `hidden` states itself on scratch rows through the service client, because nothing in this task delivers or hides a message (task b2 is the judge); the test proves what the read door shows for each state, not how a message reaches it.

Carried from the stop report and accepted by the ruling: the part-2 subject length (85 characters); the keyset on `last_message_at` alone (INC-1669, ruling item 4); the unread stub of a message hidden before delivery (INC-1670); the model line (the brief names Opus 5.5 for the first chat; the first chat ran on Sonnet 5.5 and the operator was told).

## 11. CI

The base's CI (two-step read; `git fetch origin ci-evidence`, then `git show origin/ci-evidence:docs/tracking/ci-status.md`):

- Base `29d348386` (read in the first chat, quoted in the stop report): Commit `29d3483868bc68e3f0a89a43de269d260cee5d50` · Conclusion SUCCESS · Completed 2026-12-18T04:15:09Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/50221624709. The file now describes a newer commit, so the base's own entry is no longer readable at that address.
- Newest completed run of `dev`, read now: `# CI Status`, Commit `8ab1797c3971fa3f921f47636f5990bf11cdee6f` (short `8ab1797`), Conclusion **SUCCESS**, Completed (UTC) 2026-12-18T08:44:45Z, Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/50257434169. Step 2: the commit equals `git rev-parse origin/dev`, `8ab1797c3971fa3f921f47636f5990bf11cdee6f`: current.
- This branch's earlier run (the migration stop's push `8bdc9aca7`), read now from `docs/tracking/branches/cursor/stage3-b1/ci-status.md`: Commit `8bdc9aca7ada65f001acfee89f29c82ae957c83b`, Conclusion **FAILURE**, Completed 2026-12-18T07:47:35Z, Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/50249013030, Lanes skipped (a draft pull request). Class (a) of rule 40: one job red, `E2E preflight (migration parity, staging)`, `STAGING BEHIND: apply 20261218063300_…sql`, the apply the ruling then did; every other job success. No code was touched for it.
- Reds of an earlier turn fixed first: none (the base and dev are green).
- This pull request's own runs: the run of the last code commit `83a872798` is pending at the time of this writing; this section is completed with its result in the commit `cursor-stage3-b1: report` that follows it.

## 12. Limits

- No message is delivered in this task; no screen calls the route or the doors; every market's `messaging_open` is false and every `messages` switch row is unset (the ruling's limits).
- The browser tests ran on ethio-staging (the E2E values were set; their values never read), in `mobile-360` and `desktop-1280`, by id, the spec whole because it is new. No other spec ran locally; the OWED RUN of the ruling is CI's. No webkit project is owed (the spec carries no `@webkit` test).
- The IBAN table is unverified against the registry (R0), the TLD list is curated and not the public suffix list, and the secret-code lists are the ruling's.
- `bun run checks` NOT RUN lines are named in §5.
- L5: the teardown log says 26 fresh accounts signed in and 3 deleted by the process's own reap; I did not query what became of the rest (no query is allowed) and I cannot say how many of the 23 were removed by their own tests' reaps; the harness's nightly sweep is the documented backstop (`e2e/global-teardown.ts:33-61`, `:99-124`).
- First-download: the closure of each page was not mapped chunk by chunk (§4); the cause of the one real change is named.
- Logs read: this chat's own run outputs under `/tmp/ethio-scratch/cursor-stage3-b1/` (`e2e-1.log`, `e2e-2.log`, `scripts-1.log` to `scripts-3.log`, `census.log`, `unit.log`, `checks.log`, `typecheck-final.log`, `lint-final.log`, `db-proof-final-2.txt`, `build.log`, `base-build.log`, `budget-head.txt`, `budget-diff.txt`), and the ci-evidence files named in §11. Not read: any CI log of this branch's runs (none exists for the final tree yet); `~/.cache/ethio-db-proof/` (rule 50).
- Scratch the operator may remove: `/tmp/ethio-scratch/cursor-stage3-b1/` (it holds `base/`, the base tree built for the chunk comparison, with `node_modules` as a symlink to this worktree's; remove the symlink, not its target).

## 13. Findings

- F1 (security-adjacent, structural) — `message_store` writes with the service role on the strength of `p_sender` alone; the only barrier between a caller and another person's id is that the route passes `ctx.userId` and the function is closed to every browser role. That is the brief's design (contract 5 and 8) and the supervisor's read-back confirms the closure; the guard CF-MSG-2 fails if a browser-callable function writes the tables. A future second caller of `message_store` (a job, a staff tool) would pass whatever id it chose: the "one caller" fact is not enforced by a census today. `src/server/messages/send.ts:71` is the only caller (`rg -n "message_store" src` outside the generated types); a census over callers of `message_store` (like `ownListing`'s) would close it. Raised, not built (a new mechanism is its own task).
- F2 (the generator) — the generated types make every rpc argument non-null; every NULL-able argument of a function the repository writes needs the `Nullable<Args>` cast of K2. Two sites now (`src/server/error-reports.ts:29`, `src/server/messages/send.ts:60`).
- F3 (the brief's own text) — three slips, none worse than a note: (a) the `\b` in the census command of STEP 1 finds nothing on macOS (carried from the stop report); (b) "ignored" for a `sender` key, which `.strict()` refuses (R2); (c) "no client file but types" (R6).
- F4 (a whole-run lesson, carried) — this chat's two reds in the whole `bunx vitest run scripts` (CF-SHK-1 for the route's hook line; DOORS-4 and DOORS-6 for the stale `grant-without-caller` lines) were found by no named census of the brief; the brief's CENSUSES list could name `screening-hooks.test.ts` for a new write route and `check-doors`' test for a task that adds the first caller of a door.
- F5 (multilingual) — the refusal codes (`linkNotAllowed`, `cardNumber`, `bankAccount`, `secretCode`, `badValue`) have no words yet: nothing renders them until the screens, which are Lovable's lane after b2. The pauses screen has no row for `messages` (INC-1668, already filed).
- None for: a hole in the new route (its order is the mechanism's own; an unauthenticated call is answered 401 before any other step, MSS-1, MSD-6); a slow path (`my_conversations`'s plan is asserted by file 4's proof).

## 14. Records

- register row — THE CONVERSATIONS STORE (concern: a message between two people about an ad is stored once, only after one gate has said this person may write here now, and is read only by the two people in it; the one way in is a route): `POST /api/messages/send` (`src/routes/api/messages/send.ts`, core `src/server/messages/send.ts`, shape `src/lib/schemas/messages.ts`) runs `checkMessage` (`src/server/messages/rules.ts`, `links.ts`: a link that is not an ethio.com page, a card number, an IBAN, a secret code beside its word, the limit) before anything is stored, then `message_store(uuid, text, uuid, uuid, text)` for the session's own user; `message_gate(uuid, uuid)` is the one gate (first refusal of `accountDeactivated`, `acceptanceRequired`, `noPublicName`, `listingNotAvailable`, `messagingClosed`, `paused`; phase 2's blocks join it) and `message_store` is the one write door of `conversations`, `conversation_parties` and `messages` (one conversation per buyer and ad, one message per client id, the dials `conversation_open` and `message_send` spent through `rate_gate_for(uuid, text)`, a refusal writes nothing but the dials it spent); `conversation_seen` and `conversation_archive` write only the caller's own party row (dial `conversation_mark`); the readers `my_conversations` and `conversation_messages` answer a stranger and a missing conversation alike (`conversationNotFound`); `message_gate`, `message_store`, `rate_gate_for`, `listing_place_country` and `message_body_limit` are service-only, the four doors EXECUTE to authenticated; the market's `messages` pause and `markets.messaging_open` are its two switches. Guards: `scripts/conformance/pause-switches.ts` (CF-PAUSE-10, CF-PAUSE-11: the store asks the gate first, the gate answers `paused`) and `scripts/conformance/messages-store.test.ts` (CF-MSG-1 to 4: one writer, no browser-callable writer, readers filter by the caller's party row, the SQL limit equals the rules' limit), wired in `scripts/conformance/wired.test.ts`. Feature guide: `docs/features/conversations.md`.
- changelog — 2026-12-18 — cursor-stage3-b1 (the second part): the conversations store's server side — `POST /api/messages/send` with its rules (`src/server/messages/rules.ts`, `links.ts`: a link that is not an ethio.com page, a card number, an IBAN and a secret code are refused before anything is stored), the strict shape `src/lib/schemas/messages.ts`, the census CF-MSG-1 to 4, the browser tests MSD-1 to 8 and the `messages` e2e area, the step for `conversations` in the scratch-market remover, the client types after the staging apply, and `docs/features/conversations.md`; no message is delivered (task b2) and no screen calls the route; every market's messaging stays off. The database part is the changelog line of the migration stop (apply `1806662f` → expect mark `20261218080000`; apply `e6872adf` → expect mark `20261218080100`; apply `ec349601` → expect mark `20261218080200`; apply `d0c2eabb` → expect mark `20261218080300`).
- roadmap — Stage 3 b1: the conversations store, its one send gate and its read doors — done (the four files on ethio-staging and proven on the local stack, the route and its rules, the census, the browser tests); the tick after this pull request's CI and the supervisor's read. Next: task b2 (the message kind in the screening pipeline), then Lovable's conversation screens; INC-1668, INC-1669 and INC-1670 are already filed by the ruling.
- INC — a whole-run census can find a list the named censuses do not (carried from the stop report): `screening-hooks.txt` and `scratch-market-removal-allowlist.txt` at the stop, and in this chat CF-SHK-1 (the new route's line) and the `check-doors` allowlist's four `grant-without-caller` lines (DOORS-4, DOORS-6) were red only in `vitest run scripts` whole. The brief's CENSUSES list for new tables, routes and doors could name `screening-hooks.test.ts`, `scratch-market-removal.test.ts` and `check-doors`' test, and say that a first caller deletes its door's allowlist line in the same commit.
- INC — a brief that names a guard id as new makes its own check-go fail once the guard lands: `bun scripts/brief/check-go.ts` reports `CF-BRIEF-7` on `docs/governance/briefs/cursor-stage3-b1.md` after the tree holds `CF-MSG-1`; the check could read the brief's base, not the head.
- INC — the generated types mark every rpc argument non-null; each function with a NULL-able argument needs the `Nullable<Args>` cast (`src/server/error-reports.ts:29`, `src/server/messages/send.ts:60`): a generator option or a helper in `src/server/supabase/` would be the one mechanism.
- INC — `message_store` has one caller by convention only (F1): a census over its callers (the route's core) would close it before a second caller appears.
- slip — the brief's census command `git grep -E "…\b"` prints nothing on this computer (macOS libc's regex has no `\b`); the portable form is `rg`'s (carried).
- slip — the brief's STEP 6 says a `sender` key is "ignored"; the schema is `.strict()` (rules 10 and 50), so the whole body is refused 422 `badValue`.
- slip — the brief's first-download line says "none expected (no client file but types)"; the generated route, door-code and door-permission files are client files and moved 24 pages by 0.1 KiB (cause: `use-may-call.js` +18 B from one line of `door-permissions.generated.ts`).
