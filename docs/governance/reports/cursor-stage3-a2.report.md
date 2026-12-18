# Stage 3, Cursor's task a2: the notice sender — report

Base: dev 014db15a2 · Final commit: e16ca886a73375e85c3208ac576301e5d3c96baa · Brief: docs/governance/briefs/cursor-stage3-a2.md (sha256 d341fc2b4f27025af81310177ba79648a220f83e8507492e823947809728e5e2)
Review: READY · 0 BLOCKER · 0 MAJOR · 5 MINOR · on e16ca88 · tree 827f363cf623dbdde39db0f146cd263ca2b34c3f

CI of the base (dev), read from `origin/ci-evidence` on 17 Dec after `git fetch`: commit `014db15a2dceb85b5ca2882b58cd251aa8ef95fc` · SUCCESS · completed 2026-12-17T09:52:25Z · run https://github.com/tesfayekb/ethio-marketplace/actions/runs/50022902609 (the reported commit equals `origin/dev`, which has not moved: `git diff --name-only 014db15a2 origin/dev` lists 0 files). The pull request's CI on this branch's last code commit is in section 11, completed after the run.

The pull request is https://github.com/tesfayekb/ethio-marketplace/pull/232. Two rulings bind this turn: ruling 1 (sha256 b5f8413b68dca833912ef3c1cac5bee981fbe9f84f46a673adbb56d3edb7432c, `docs/governance/briefs/cursor-stage3-a2-ruling-1.md`) and ruling 2 (sha256 96a868cabab526b809c415746b6afa9f16a83062c3b2ce8889fdfdf27a0febf0, `docs/governance/briefs/cursor-stage3-a2-ruling-2.md`); both hashes were recomputed with `sha256sum` on the saved files and equal the stated values.

## 1. Done / not done, by part and step

| Step | What | State |
| ---- | ---- | ----- |
| 0 | the brief saved, line 3 of `roadmap.md` names it | done (`b7293d7b6`) |
| 1 | the census, confirmed and corrected | done, in `cursor-stage3-a2.stop-1.md` (premises 5 and 6 corrected there) |
| 2, 3 | the five migrations and the lists they demand | done, MIGRATION stop 1; applied on ethio-staging by the operator per ruling 1 (marks 20261217160000 to 20261217160400) |
| 4 | the types patch (`src/integrations/supabase/types.ts` +111 −1), its own commit | done (`69eede135`) |
| 5 | the server modules: adapter, report check, token, renderer, words, open link, the job and its two list entries, the guard CF-NSEND-1 to 4 | done (`fb16b9169`, `2ba5475eb`, `1cf64a030`, `6e99ed329`, `b4627a752`) |
| 5 | the two routes `mail-events.ts` and `unsubscribe.ts` and the lists they join | done after ruling 2 (`3b285450f`) |
| 6 | unit and route tests MSD-1 to MSD-9 | done; MSD-6 and MSD-7 with the routes |
| 7 | the browser spec MSD-10 to MSD-14, joined in `scripts/e2e-select.ts` (SEL-8), and the owed whole runs of `e2e/notifications-core.spec.ts` and `e2e/notice-control.spec.ts` | done (`48c82f427`); every run green in `mobile-360` and `desktop-1280` at `--retries=0` (section 5) |
| 8 | `bun run checks` whole, check-go, the first-download comparison, the guide, the self-review, `gh pr ready`, one push, CI, this report | done up to the push; CI in section 11 |

Ruling 2's ten items: (1) the `raw` part in `defineRoute`, built (`29636b8f3`, `ecceb6b12`; one later fix `6a12802cf`); (2) the dial `mailUnsubscribe` with DMT-3 (`b7ab78dcf`); (3) the off-link POST takes `{t}` from the query, strict, no body declared or read, the GET changes nothing; (4) a body over the delivery route's ceiling gets the mechanism's own 413 before anything is read, every other refusal is the constant 401; (5) every accepted decision is a line of section 10; (6) F1, INC-1662 (`774f63a4e`); (7) F7 (`85aa6e770`); (8) INC-1663 is routed in section 14, the route counts `email.failed` and `email.suppressed` as ignored with the log line by kind (MSD-6c), F3 and F4 are in the guide's "What the operator sets", F5, F6 and F8 are in section 13; (9) the 528-line test file stands (section 13); (10) NWC-1 in `src/server/mail/open-link.ts` fixed (`ae9cbb667`) and `bun run checks` run whole (section 5).

Not done: nothing the brief or the rulings ask for. What is not proven locally is in section 12.

## 2. Files changed

`git diff --name-only 014db15a2` (this file included, as the report's own commit lists it):

```text
docs/features/notifications-core.md
docs/features/rate-dials.md
docs/features/routes.md
docs/governance/briefs/cursor-stage3-a2-ruling-1.md
docs/governance/briefs/cursor-stage3-a2-ruling-2.md
docs/governance/briefs/cursor-stage3-a2.md
docs/governance/reports/cursor-stage3-a2.report.md
docs/governance/reports/cursor-stage3-a2.stop-1.md
docs/governance/reports/cursor-stage3-a2.stop-2.md
e2e/helpers/mail-scratch.ts
e2e/mail-sender.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/mail-sender.test.ts
scripts/conformance/mail-sender.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/wired.test.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/dials-machine.test.ts
src/lib/dials.ts
src/lib/door-codes.generated.ts
src/lib/schemas/jobs.ts
src/routeTree.gen.ts
src/routes/api/public/jobs.test.ts
src/routes/api/public/mail-events.test.ts
src/routes/api/public/mail-events.ts
src/routes/api/public/unsubscribe.test.ts
src/routes/api/public/unsubscribe.ts
src/server/jobs/notice-send.test.ts
src/server/jobs/notice-send.ts
src/server/jobs/route.ts
src/server/mail/delivery-report.ts
src/server/mail/link-token.test.ts
src/server/mail/link-token.ts
src/server/mail/mail-words.test.ts
src/server/mail/mail-words.ts
src/server/mail/open-link.test.ts
src/server/mail/open-link.ts
src/server/mail/render.test.ts
src/server/mail/render.ts
src/server/mail/resend.test.ts
src/server/mail/resend.ts
src/server/mail/stand-in.ts
src/server/mail/svix.test.ts
src/server/mail/svix.ts
src/server/route.test.ts
src/server/route.ts
supabase/migrations/20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql
supabase/migrations/20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql
supabase/migrations/20261217135247_b9637458-32ed-4182-80db-d9700ad781a8.sql
supabase/migrations/20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql
supabase/migrations/20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql
```

New files (34 by `git diff --name-status 014db15a2 | rg "^A"` before this report's own commit; every one is tracked in the commit it came in, `git ls-files` lists it): the five migrations, `docs/governance/briefs/cursor-stage3-a2.md`, `-ruling-1.md`, `-ruling-2.md`, the two stop reports and this report, `e2e/helpers/mail-scratch.ts`, `e2e/mail-sender.spec.ts`, `scripts/conformance/mail-sender.ts` and `.test.ts`, the two route files and their two tests, `src/server/jobs/notice-send.ts` and `.test.ts`, and `src/server/mail/` `delivery-report.ts`, `link-token.ts`, `mail-words.ts`, `open-link.ts`, `render.ts`, `resend.ts`, `stand-in.ts`, `svix.ts` with a test each except `delivery-report.ts` (judged through MSD-6) and `stand-in.ts` (judged through MSD-2 and MSD-1).

Every path is in the brief's scope, the standing allowance or a ruling; the exceptions and the mechanical lists are named in section 10.

## 3. Behaviour contract — answer tables before → after

**`defineRoute` (`src/server/route.ts`)** — the one shared file changed.

| Case | Before (`014db15a2`) | After |
| ---- | -------------------- | ----- |
| a spec with no `raw` | `ctx` has no `raw` | `ctx.raw` is `null`; every other step, status and word is the same (the 27 route tests that existed at the base pass unchanged; `src/routes/api/public/jobs.test.ts` passes with its one added member) |
| `raw: true` with `body` or `form`, or without `limits.bodyBytes` | no such part | throws when the route is defined (RT-24) |
| `raw` body, `Content-Length` over `limits.bodyBytes` | — | 413 before the caller, nothing read (RT-26) |
| `raw` body over the ceiling, no length header | — | 413 after the caller and the before-parse dial, before the after-parse dial (RT-27) |
| `raw` body, any content type or none | — | no 415; the handler gets the text byte for byte, a leading byte-order mark kept (RT-25) |
| `raw` body not valid UTF-8 | — | 400 `invalidEncoding`; the after-parse dial and the handler never ran (RT-28) |
| `raw` user route, visitor | — | 401, body never read (RT-29) |

**The two new routes** (no before state: both are new).

| Route | Case | Answer |
| ----- | ---- | ------ |
| `POST /api/public/mail-events` | body over 64 KiB | 413 `payloadTooLarge` from the mechanism, before the text is read |
| | invalid UTF-8 | 400 `invalidEncoding` |
| | no secret, a missing header, a stale time, a bad or altered signature | the one 401 `unauthorized`; the log names the reason word only (MSD-6e) |
| | good signature, delivered / permanent bounce / complaint | 200 `{ok:true}` after `notice_delivery_record` (MSD-6a, MSD-6b; the same report twice leaves one suppression, proven by the migration's proof and MSD-11) |
| | good signature, temporary bounce, `email.failed`, `email.suppressed`, any other type | 200 `{ok:true}`, nothing written, one line `[mail-events] ignored <type>` (MSD-6c) |
| | good signature, a body out of shape | 200 `{ok:true}`, one line `[mail-events] unreadable` (contract 11; section 13) |
| | the door fails | thrown, so the mechanism answers its generic 500 and the provider retries |
| `GET /api/public/unsubscribe?t=` | any `t` of 1 to 600 characters | 303 to `/notifications/off?t=<encoded>`; nothing changed (MSD-7a) |
| | no `t`, another key, over 600 characters | the constant 400 `badLink` |
| `POST /api/public/unsubscribe?t=` | a call past the dial (30 in 3600 seconds from one address) | 429 `rateLimited`, before anything is parsed, a call with no token included (MSD-7d) |
| | a bad form, mac or payload, an expired token, another secret's token, no secret | the one 400 `badLink`, nothing changed (MSD-7f, MSD-7g) |
| | a token for a fixed row | 200 `{ok:false, reason:"notEditable"}` (MSD-7h) |
| | a token for a muteable row | 200 `{ok:true}`; `false` stored at the person's event and channel |
| | a body, any content type | not read, not declared (MSD-7e) |

**The doors** (service role only unless named): `notice_outbox_claim` and `notice_outbox_record`, `notice_delivery_record`, `notice_unsubscribe` (new, stop 1); `admin_mail_streams()` (`services:view`) and `admin_mail_stream_set` (`services:manage`, step-up) (new, stop 1). `notify_emit`, `admin_notice_matrix`, `my_notice_prefs` and `my_notice_pref_set` are not redeclared (migrations' own pre-checks and the guide's list).

**`src/server/jobs/route.ts`**: `Core` gains the request's origin as a third argument; the other jobs take fewer parameters, so their calls and answers are unchanged (`jobs.test.ts`, `scripts/conformance/jobs.test.ts` pass).

**The adapter's outcomes**: `sent`, `retry`, `failed`, `not_configured` (unchanged in contract 8) and `not_authorised` (new, INC-1662): a 401 or a 403 was `failed` `refused` in the first build (`fb16b9169:src/server/mail/resend.ts:137`), is `not_authorised` now, and the job records nothing for the row, stops claiming and ends the run `failed` with the one line `[notice-send] not_authorised`.

## 4. Censuses (every grep, with the lines that answer)

Run on the final tree:

- The three secrets by name, outside tests: `rg -n "RESEND_API_KEY|RESEND_WEBHOOK_SECRET|MAIL_LINK_SECRET" src scripts e2e supabase --glob '!*.md'` gives `src/server/mail/resend.ts:74` (the key), `src/server/mail/svix.ts:29` (the webhook secret), `src/server/mail/link-token.ts:43` (the link secret) and comments and the guard's own table (`scripts/conformance/mail-sender.ts:11-13, 48-50, 56`). One reader each.
- The four service-role doors, outside tests and the generated types: `src/server/jobs/notice-send.ts:92, 104` (claim, record), `src/routes/api/public/mail-events.ts:57`, `src/routes/api/public/unsubscribe.ts:55`; plus the browser harness (`e2e/helpers/mail-scratch.ts:134`, `e2e/mail-sender.spec.ts:91, 137, 305-314`) which is not product code and which CF-NSEND-2 does not judge.
- Raw body readers: `rg -n "request\.(json|formData|arrayBuffer|text)\(|createClient\(" src --glob '!*.test.ts'` over the diff's files: none. `new Response(` appears only in tests (`src/server/route.test.ts:42`, `src/server/mail/resend.test.ts:61, 113, 139, 153, 157, 189, 222, 237, 256`).
- Readers of `ctx.raw`: `src/routes/api/public/mail-events.ts:36` only; the spec parts `src/server/route.ts:206, 220, 368`.
- Hand-built `RouteContext` objects (the type gained a member): `rg -n "form: null" src e2e`: `src/routes/api/public/jobs.test.ts:190` only; it gained `raw: null`.
- Banned patterns over the 35 code files of the diff (list kept in the scratch folder): `as unknown as` at `src/routes/api/public/jobs.test.ts:86` (present at the base, not mine: `git show 014db15a2:… | rg -c` answers 1); `!` at `scripts/e2e-select.ts:602, 609` (at the base, not mine); no `any`, no `@ts-ignore`, no `.only`, no `waitForTimeout`, no `.first()`; no language, country or currency literal outside tests; no `?? "ET"` or `?? "am"`. `?? 0` found at `e2e/mail-sender.spec.ts:344` and `e2e/helpers/mail-scratch.ts:159`; both are replaced by a throw on a missing count (`6a12802cf`).
- Language and market literals in SQL: none in the five migrations (stop 1's scan).

## 5. Tests

**Unit and law tests added**: MSD-1a to 1g (`svix.test.ts`, 7), MSD-2a to 2n (`resend.test.ts`, 14, 2n is the 401 and 403 of INC-1662), MSD-3a to 3g (`link-token.test.ts`, 7), MSD-4a to 4l (`render.test.ts`, 12), MSD-5 (`notice-send.test.ts`, 23 tests, including the walk over `MAIL_OUTCOME_KINDS`), MSD-6a to 6j (`mail-events.test.ts`, 10), MSD-7a to 7j (`unsubscribe.test.ts`, 10), MSD-8a to 8d (`open-link.test.ts`, 4), MSD-9a to 9h (`mail-words.test.ts`, 8), RT-24 to RT-30 (`route.test.ts`, the file now holds 34), DMT-3 (`dials-machine.test.ts`), CF-NSEND-1 to 4 (`scripts/conformance/mail-sender.test.ts`, 4, each on a planted bypass; named in `wired.test.ts`), SEL-8 (`scripts/e2e-select.test.ts`). `bunx vitest run` over exactly these 13 files, final tree: `Test Files  13 passed (13)` · `Tests  165 passed (165)`.

**Changed**: `scripts/conformance/scheduled-jobs.test.ts` (the sorted job list gains `notice-send`), `src/routes/api/public/jobs.test.ts` (`raw: null`), RT-25 (the BOM case added by the self-review), the CF-NSEND-1 test (the two other secrets, proven on planted second readers).

**Red-first** (rule 20; each proven red on the unfixed code, then green):
- RT-25's BOM case: with `ignoreBOM` removed, `FAIL … RT-25 … expected { Object (raw) } to deeply equal { Object (raw) }`, `Tests  1 failed | 33 passed (34)`; restored, `34 passed (34)`.
- MSD-7d: a mutant that moved the dial from `beforeParse` to `afterParse` passed the first draft; the test was strengthened with a shapeless POST at the limit and then failed the mutant.
- MSD-2n and MSD-5's 401 case: the first build answered a 401 `failed` `refused` (`fb16b9169:src/server/mail/resend.ts:137`); the tests were written against ruling 2 item 6 and the adapter and the job were changed to pass them (the failing state is the first build, which no test then judged).
- CF-NSEND-1 to 4: each rule fails on its planted bypass in its own test.
- A flake found by the first browser run, not red-first by design: MSD-12 (and MSD-7f) altered a token's LAST character; the last character of a 43-character base64url mac holds two padding bits a decoder ignores, so about one run in sixteen the altered token decoded to the same bytes and verified. Fixed in `48c82f427` by changing the FIRST character; MSD-7f was run 40 times in a row, 0 failures.
- A red found by CI, not by any local run, and not red-first locally (rule 20 forbids local repeats; the repeat lane is its proof): MSD-12's three POSTs to the off link all came from one address, and the off link's dial (`mailUnsubscribe`, 30 an hour by address) refused the repeat lane's later runs with 429 (`Expected: 200 Received: 429` at `e2e/mail-sender.spec.ts:246`, run 50212217517). Fixed in `e16ca886a`: each run sends its POSTs from a fresh `x-forwarded-for` address (J1, as PR-33 does). The new run of the repeat lane is the proof. Checks after the fix: prettier and eslint on the spec, `bun run typecheck`, `bunx vitest run scripts --maxWorkers=2` (206 files, 1231 passed, 1 skipped) and MSD-12 in both projects (section 5's browser table). The gate was not run whole again, as rule 00 step 8 says.

**The laws**: `bunx vitest run scripts --maxWorkers=2`, final tree (after the review fixes): `Test Files  206 passed (206)` · `Tests  1231 passed | 1 skipped (1232)` · `Duration  214.76s`. `bunx vitest run scripts/conformance`: `Test Files  151 passed (151)` · `Tests  773 passed (773)` (after the two guide edits).

**The server and routes suites** after the BOM fix: `bunx vitest run src/server src/routes src/lib/dials-machine.test.ts`: `Test Files  109 passed (109)` · `Tests  899 passed (899)`.

**Typecheck and lint**: `bun run typecheck` passes inside `bun run checks` (the build-and-check step, 111 s); `bun run lint` exit 0 on the final code tree.

**`bun run checks`** on the tree of `d560e4f01`, third whole run, every step run (the two earlier runs were FAIL by deadline on a machine under load: the first, on the same tree, failed its format step at 1890 s against a 1200 s deadline after a typecheck of 978 s; the second failed its laws step at the 300 s deadline and its component step at the 1200 s deadline; the laws alone pass in 215 to 226 s and `bun run format:check` alone exits 0; in the third run typecheck took 27 s, the laws 216 s, the component tests 508 s):

```text
checks (fast): 27 PASS · 0 FAIL · 939s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1020s
```

NOT RUN, each with its reason from the output: scope's two steps and lovable-guard-ran (they read the Actions API); workflow lint (the pinned `actionlint` binary is linux/x64, this machine is darwin/arm64); `Install dependencies` steps (the sandbox's dependencies are installed; a package change is its own turn); the secrets scan (the pinned `gitleaks` binary is linux/x64: see section 12); dependency-audit (the advisory service is unreachable from the sandbox); e2e-preflight (it compares migrations with ethio-staging through credentials this script never holds); the e2e merge steps (they download the lanes' artifacts); the promote job; semgrep's SARIF upload. The semgrep scan itself PASSED (58 s in the third run, counts only).

After that run the self-review changed `src/server/route.ts` (one option), `src/server/route.test.ts` (one case), `e2e/mail-sender.spec.ts`, `e2e/helpers/mail-scratch.ts` and two guides (`docs/features/routes.md`, `docs/features/rate-dials.md`); the checks those edits can affect were run on the tree after them: `bun run lint` exit 0, `bunx tsc --noEmit` clean, the laws and the server and routes suites above, and MSD-13 in both projects below. The gate was not run whole a fourth time, as rule 00 step 8 says.

**Browser runs** (E2E values set in this environment; names tested, never read), `bun run e2e:local -- <file> --grep "<ids>" --project=<p> --retries=0`, each run alone, outputs kept under the scratch folder:

| Run | mobile-360 | desktop-1280 |
| --- | ---------- | ------------ |
| `e2e/mail-sender.spec.ts` `--grep "MSD-1[0-4]"`, final run on the tree before the self-review | `5 passed (33.9s)` | `5 passed (34.6s)` |
| `e2e/mail-sender.spec.ts` `--grep "MSD-13"`, after the self-review's edit | `1 passed (27.7s)` | `1 passed (35.7s)` |
| `e2e/mail-sender.spec.ts` `--grep "MSD-12"`, after the repeat lane's red on the first push of the pull request (section 11), one run for both projects | `1 passed` | `1 passed` (`2 passed (21.7s)`) |
| `e2e/notifications-core.spec.ts` whole (owed by the brief) | `10 passed (1.9m)` | `10 passed (1.9m)` |
| `e2e/notice-control.spec.ts` whole (a1's spec, owed by the brief) | `7 passed (1.2m)` | `7 passed (1.2m)` |

The spec is new in this turn, so it ran whole on the matched ids. The earlier runs of it: one first run green in both projects; after the unit-test fix a run with MSD-12 red once in `mobile-360` (`Expected: 400 Received: 200`, the padding-bit flake above), then green in both. `[ssr-error]` count in every run's output: 0 (`rg -c '\[ssr-error\]'` over the twelve outputs). The web server's one `[mail-events] refused bad_signature` line in each MSD-11 run is the route's own log line for the planted bad signature.

**J1 to J9 over `e2e/mail-sender.spec.ts` and `e2e/helpers/mail-scratch.ts`**: J1 scratch stream and channel names are `e2e_ms_<10 hex>` and `e2e_mc_<10 hex>` from the shared prefix list; people come from `freshMember` and `scratchStaffer`; J3 no real reference row is edited (the real event's join row to the scratch channel is added and removed; the real channel `email` is only read, MSD-14), deletion is in `afterEach` and throws on failure, `sweepStaleMail` removes residue older than an hour (the global reaper does not know these tables, section 13); J4 counts read per-key truth through the service client and a missing count throws; J5 no `.first()`, no bare locator (the spec drives HTTP and doors, no page); J6 no global list is mutated; J7 seeds before acting; J9 the pool is not used for the people who change their own preferences (fresh members).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "request\.(text|arrayBuffer|json|formData)\(" src` (none outside `src/server/route.ts`'s own readers); `rg -n "svix|whsec_|createHmac" src --glob '!*.test.ts'` (only `src/server/mail/svix.ts` and `src/server/mail/link-token.ts`, one scheme each); `rg -n "process\.env\[\"(RESEND|MAIL)" src` (the three readers above); `rg -n "\bfetch\(" src/server/mail src/server/jobs` (none: the adapter's call is `upstream()`); `rg -n "notification_prefs" src supabase/migrations --glob '!*.test.ts'` (`my_notice_pref_set` and the new `notice_unsubscribe` write the same JSON shape in the same two slots, as stop 1 names).

- `notice_unsubscribe` writes `profiles.notification_prefs` beside the member's own door `my_notice_pref_set` (`supabase/migrations/20261215080300_…` and `20261217135248_…:75-95`): two writers of one JSON column, by design (the member's door asks a session, the link's asks a token). Left: one concern, two authorities. Reported so a later change to the prefs' shape edits both.
- `src/routes/api/public/jobs.test.ts:86` builds `Route.options as unknown as {…}` (at the base, on the cast allowlist), the form my two route tests avoid with one `as`. Not touched.
- `scripts/e2e-select.ts:602, 609` carry `!` (at the base). Not touched.
- The global e2e reaper (`e2e/helpers/` maintenance pass) does not know `mail_streams`, `notice_channels` or `mail_suppressions` scratch rows; this spec reaps its own and sweeps its own stale ones. Not touched (outside scope).

## 7. Allowlists and guards

Counts of live lines (comment and blank lines excluded), base → final tree:

| List | Before | After | Change |
| ---- | ------ | ----- | ------ |
| `scripts/doors/check-doors-allowlist.txt` | 145 | 145 | none: ruling 1's two `grant-without-caller` lines (stop 1) left when the browser spec became the stream doors' caller; both lines were `until 2027-05-31` |
| `scripts/public-surface-allowlist.txt` | 302 | 304 | `admin_mail_streams`, `admin_mail_stream_set` (reason and what each does on each line) |
| `scripts/acceptance-doors-allowlist.txt` | 148 | 149 | `admin_mail_stream_set(text,text,text,text,integer) \| staff \| Writes mail_streams, audit_log; rejects callers lacking services:manage before its mutations` |
| `scripts/conformance/screening-hooks.txt` | 56 | 58 | `route#src/routes/api/public/mail-events.ts \| no-content \| …` and `route#src/routes/api/public/unsubscribe.ts \| no-content \| …` (each says why it stores no text or file of a person) |
| `scripts/doors/manifest.txt` | 284 | 286 | the two staff doors |
| `scripts/doors/permission-register.txt` | 258 | 260 | `mail_streams \| services`, `mail_suppressions \| none` |
| `scripts/conformance/non-null-allowlist.txt`, `type-casts` allowlist | — | — | not touched; no file gained a `!` or an `as unknown as` |

Generated lists: `src/lib/door-codes.generated.ts` (+2 doors, stop 1), `src/features/permissions/door-permissions.generated.ts` (+2 doors in stop 1, +2 routes in `3b285450f`, both from `bun scripts/doors/door-types.ts`; `--check` says "the generated files match the manifest"), `src/routeTree.gen.ts` (+42 lines, written by the router's plugin during `bun run build`).

Guards: CF-NSEND-1 to CF-NSEND-4 (`scripts/conformance/mail-sender.ts`) are new and land with their planted bypasses in `mail-sender.test.ts`, named in `wired.test.ts` (K3). Self-tests run: `bun scripts/doors/check-doors.ts` self-test and static check pass inside `bun run checks` ("Door guard self-test and static check": PASS in the second and the third run).

## 8. Strings

none. The brief's flag is `no-new-string`; no `t(` key is added or renamed and no locale file is touched (`git diff --name-only 014db15a2 | rg "src/i18n"` is empty). The mails' words are read by key from the catalogue by `src/server/mail/mail-words.ts` and a missing word fails the row `noWords` (the words are Lovable's next lane). `bun run checks` runs "The build's map equals a fresh generation" for the i18n usage map: PASS.

## 9. Migrations

Five files, unchanged since stop 1 (`git diff 3432ebfec..HEAD -- supabase/migrations` is 0 lines); their sha256 recomputed now with `sha256sum`:

| File | sha256 | Mark |
| ---- | ------ | ---- |
| `20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql` | 87b96f240a0fd4fcfc84ada6ff66b011093cb1fb6b399ae43f7b7549089413e6 | 20261217160000 |
| `20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql` | e237a6abca410b2c8dcd5683d3480d947185f58d84013308be63d1e98c22a543 | 20261217160100 |
| `20261217135247_b9637458-32ed-4182-80db-d9700ad781a8.sql` | 44fa5a7383424fef5433556a6c7caf5ffbe7fac9ecf68cebad49652819e839e1 | 20261217160200 |
| `20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql` | 523c44a5d44171b805c7aaa513cf621575919d9f0e78741de9239080190eb7fe | 20261217160300 |
| `20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql` | 26adcee2633600eca3b184c84d6e79d95671c34b0f2d1d7fd4ecf0d48433af2b | 20261217160400 |

Apply pairing lines (stop 1): `apply dd522916 → expect mark 20261217160000`, `apply 5268c028 → expect mark 20261217160100`, `apply b9637458 → expect mark 20261217160200`, `apply 31ae1882 → expect mark 20261217160300`, `apply 343e5bfd → expect mark 20261217160400`. Ruling 1 reports them applied on ethio-staging and read back; the preflight job of the pull request's earlier run was green (section 11). Nothing was applied by me.

`bun run db:proof --fresh` on the final tree, its LAST line, and the line of its clean pass, pasted from the output file:

```text
db:proof PASS — applied 687/687, acceptance check OK (153 write doors), CLI 2.120.0, cold, 106 s
db:proof PASS (production-shaped) — applied 687/687, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (153 write doors), CLI 2.120.0, cold, 109 s
```

## 10. Departures (every difference from the brief, with its reason; every STOP and ruling)

Stops and rulings: STOP 1 (the five migration files) answered by ruling 1; STOP 2 (parts C and D: the delivery route needs a raw-body part in `defineRoute`, the off-link route needs a dial line, both files outside SCOPE) answered by ruling 2. This turn built the rulings as they are worded.

1. `src/server/route.ts` and `src/server/route.test.ts` — the `raw` part (ruling 2 item 1). Beyond the ruling's wording the build adds: `raw` is the literal `true` (the ceiling is `limits.bodyBytes`, as the ruling says), `RouteContext.raw` is `string | null`, and the text keeps a leading byte-order mark (`ignoreBOM`), because a signature covers every byte (self-review fix `6a12802cf`, RT-25 red without it). `src/routes/api/public/jobs.test.ts` gained `raw: null` on its one hand-built context (the type gained a member; no census hit besides it).
2. `src/lib/dials.ts` — one line `mailUnsubscribe` (30 in 3600, action `mail:unsubscribe`), `src/lib/dials-machine.test.ts` DMT-3 (ruling 2 item 2). The first-download numbers did not move (below).
3. The off link's POST takes `{t}` from the query and declares no body (ruling 2 item 3); the brief's "or a JSON body `{"t"}`" is dropped. The query shape `OffLinkQuery` lives in `src/server/mail/link-token.ts`, because the scope names no new file under `src/lib/schemas/`.
4. A body over the delivery route's ceiling answers the mechanism's own 413 `payloadTooLarge` (ruling 2 item 4), not the constant 401 that contract 11 words for every refusal.
5. The off link's token expires 60 days after the NOTICE was written, not after the send (contract 12 says "from the send"): a retry must send the same bytes, or the provider answers 409 `invalid_idempotent_request` to the same `Idempotency-Key`. Accepted by ruling 1.
6. Per-key word fallback: the base language's words stand under every language's own, key by key; contract 10's "the base language's words when the language has none" is read per key. Accepted by ruling 1.
7. The footer is read once a run by a plain service-role SELECT of `legal_settings` (`operator_name`, `operator_address`) (premise 4); an empty name makes the row `retry` `noFooter`, an empty address does not stop a send (F4; the marketing stream's task decides).
8. The job's log lines use `log.info` and `log.warn`, never `run.log`'s `logRouteError`, which writes the `[ssr-error]` prefix; the one failed-run line `[notice-send] not_authorised` goes through `run.log` on purpose, so the operator's health reading shows it.
9. `open-link.ts` falls back to `/my-listings/notifications` (a member) and `/admin/safety` (staff) only for an event `noticeLine` has no link for (MSD-8 holds every event of the events file equal to the bell's link). Its first comment named an event key and failed NWC-1 in CI's component run on the stop-2 push (section 11); the comment is fixed (`ae9cbb667`).
10. The delivery report's shape (`src/server/mail/delivery-report.ts`) is not `.strict()`: the provider owns the payload and adds keys; the four fields the sender reads are checked and every other key is dropped unread. The route's own input is the strictly decoded, byte-bounded text.
11. The mechanical lists beyond the brief's named files, each demanded by a standing guard: `src/routeTree.gen.ts` (the router's plugin), `src/features/permissions/door-permissions.generated.ts` (DW-1), `scripts/conformance/screening-hooks.txt` (CF-SHK-1). `scripts/doors/check-doors-allowlist.txt`: ruling 1's two lines were added at stop 1 and are gone again (a stale allowance fails the guard once a caller lands; the browser spec is the caller); net change against the base: none.
12. The browser spec joins a scratch channel to the real event `listing.held` (a join row with `may_mute` true) instead of making a scratch event, because NTC-10 and NCT-4 read the event tables whole; the channel is enabled only for the moment of an emit or a claim and switched off in `finally`.
13. MSD-14 is the database half only: the lane has no job dispatch and no `JOB_SECRET`, so the job itself is proven by MSD-5 and its two doors by MSD-10 and MSD-14.
14. Commit-hygiene departures (history is not rewritten, so they stand): `29636b8f3` (the raw part) carried a `route.test.ts` that did not typecheck (RT-25's header variants), fixed by `ecceb6b12` — an intermediate commit that was red; `b4627a752` carries the stop-2 report's first text with the token's strict-shape commit; the stop-2 report's amend was refused by the hook.
15. Two guide files outside the brief's list, inside the standing allowance for `docs/features/**` and the structural-change rule: `docs/features/routes.md` (the `raw` part) and `docs/features/rate-dials.md` (the `mailUnsubscribe` row).
16. A third whole `bun run checks` was needed because the first two failed on deadlines of a loaded machine, not on a check (section 5).

## 11. CI

**The base**: `014db15a2` · SUCCESS · 2026-12-17T09:52:25Z · run 50022902609 (first six lines of `docs/tracking/ci-status.md` on `origin/ci-evidence`, read after `git fetch origin dev ci-evidence`: the commit equals `origin/dev`).

**Reds of earlier turns**: none; dev is green.

**This pull request's own runs before the final push**: the stop-2 push `723678ef9` ran run 50159514192 (lane `cursor/stage3-a2`, draft pull request, lanes skipped): FAILURE, one job red, "Component tests", class (e) mine. The failure body (`docs/tracking/branches/cursor/stage3-a2/guards-last-failure.md`) names `src/features/notices/notice-words.census.test.ts` NWC-1: `expected 'src/server/mail/open-link.ts:7 a noti…' to be ''`, a comment in `open-link.ts` that named an event key. Cause: the first draft of the file's header quoted event keys; I did not run the component suite before that stop. Fix: `ae9cbb667`, the comment names no key; the component step of the third whole local `bun run checks` passes. The same run's other jobs were green, including the preflight (the five marks are on staging).

**The first push of the pull request as ready** (`fa7b3257e`, run 50212217517): FAILURE, one gating failure, class (e) mine. "E2E lanes / Lane repeat on temporary Supabase" failed in "Run proof lane": `mail-sender.spec.ts` MSD-12 in `desktop-1280` answered 429 on its POST (`e2e-last-failure.md`: `Passed: 3112 · Skipped: 453 · Failed: 2`, both failures that one test; repeat: `5 of 5 tests repeated`); "E2E (Playwright, ethio-staging)" failed only at its "Verdict" step, from that lane. Every other job was green (the numbered lanes, smoke, e-mail, webkit, component tests, build, the guards, semgrep, gitleaks, the bundle budget). The same file lists two flaky passes of `admin-guides.spec.ts` AG-1 (the staff gate's session read, INC-1382), not this turn's. The failure body was read before any code was touched; cause and fix are in section 5 (`e16ca886a`). No re-run: the red is not infrastructure.

**The final push's run** (`d75ff7ed1`, whose last code commit is `e16ca886a`; the report commit between them changes records only): run 50216346455, SUCCESS, completed 2026-12-18T03:41:50Z. `gh pr checks 232`: 47 checks, 45 pass, 2 skipping (the Lovable branch guard and "Promote to main", which run on other events), 0 fail. "E2E lanes / Lane repeat on temporary Supabase" pass (4m36s; `Repeat: 5 of 5 tests repeated`), the sixteen numbered lanes, smoke, e-mail and webkit pass, "Component tests" pass, "E2E (Playwright, ethio-staging)" pass, "Gitleaks secrets scan" pass. `e2e-last-failure.md` for the run: `last E2E run 50216346455 passed`, `Flaky (passed on retry, DEC-030, non-gating): 0`. First six lines of `origin/ci-evidence:docs/tracking/branches/cursor/stage3-a2/ci-status.md`:

```text
# CI Status (auto-generated — do not edit by hand)

- Commit: `d75ff7ed149c1bbed02b3f8b1a10e056661d843c` (short `d75ff7e`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-18T03:41:50Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50216346455
```

## 12. Limits

- Not run locally: the pinned `gitleaks` (the secrets scan; the pinned binary is linux/x64 and this machine is darwin/arm64), the pinned `actionlint`, the dependency audit (the advisory service is not reachable), the staging migration-parity preflight, the merged E2E verdict, the browser lanes other than the three specs above (CI's sixteen lanes, the smoke, the e-mail and the repeat lanes are the proof). CI's `gitleaks` may judge two constants: the Svix documentation's example secret (split in `svix.test.ts`) and the two test secrets of `src/server/mail/stand-in.ts:20, 23` (built from plain words, used only under the stand-in). If it flags either, the run names the line; I did not allow-list them.
- The browser runs used the stand-in (`E2E_FAKE_MAIL` through `standInMode`): no mail left the machine and no provider was called. The provider's real behaviour is read only from its documentation pages (stop 2, "Premise 3"); no provider account was used.
- The job's dispatch (`job_call`, the jobs route's secret) is not driven by a browser test (departure 13).
- A residual race window of milliseconds: the scratch channel is enabled for the moment of an emit or a claim; NCT-4's `channels: []` and NCT-5's before/after matrix equality could see it if they ran in the same instant on the same database. None of the runs of the new spec or of the two owed specs (section 5) saw it.
- The first two `bun run checks` runs failed by deadline on a machine under load (load average above 40 at the time); the third is the proof. I did not raise any deadline.
- The base copy for the first-download comparison is `/tmp/ethio-scratch/cursor-stage3-a2/base/` (a `git archive` of `014db15a2`, `node_modules` linked to this tree's), and the logs are under `/tmp/ethio-scratch/cursor-stage3-a2/`: the operator's to remove.

**First download, per page** (`bun run build && node scripts/check-bundle-size.mjs` on the base copy and on the tree, both local builds; the local build reads about 0.1 KiB under CI): the entry's closure is identical on both (`JS: 215.0 KiB / 216 KiB`, `CSS: 22.3 KiB / 24 KiB`, every chunk the same size); of the 69 pages, 11 read 0.1 KiB less on the tree than on the base and 58 are equal; no page grew; `bundle-budget` passed inside `bun run checks` ("Check the first-paint budget" PASS, "the NEAR band (R4)" PASS, 0 NEAR). The pages that read 0.1 KiB less (base → tree): `/admin/attributes` 340.5 → 340.4, `/admin/countries` 336.7 → 336.6, `/admin/impersonation_/$sessionId` 258.9 → 258.8, `/admin/listings_/$listingId_/edit` 439.5 → 439.4, `/admin/safety_/words` 322.7 → 322.6, `/admin/translations` 336.6 → 336.5, `/admin/translations_/$lang` 337.8 → 337.7, `/dev/style` 275.3 → 275.2, `/l/$slug` 260.9 → 260.8, `/post` 416.2 → 416.1, `/privacy` 219.1 → 219.0. I did not investigate why those pages read 0.1 KiB less; no ceiling moved, and no page is inside the 0.3 KiB band (0 NEAR). The one shared client file touched, `src/lib/dials.ts`, adds one registry line; `src/server/route.ts` and the mail modules are server code. The two outputs and the base copy are in the scratch folder.

## 13. Findings

The self-review (rule 80, the whole `git diff 014db15a2..9085b39`, heading by heading, then the ten lines of `e16ca886a` that CI's red asked for) found no BLOCKER and no MAJOR. Its five MINOR are findings 1 to 4 below and departure 14 (the red intermediate commit). What the review changed: `6a12802cf` (the raw text keeps a leading byte-order mark; the two scratch counts of the browser spec throw on a missing count) and `9085b39` (the guides name the raw part and the mail dial).

1. **Provider reports out of shape are answered 200** (`src/routes/api/public/mail-events.ts:48-51`, contract 11, as the brief words it). The log line is `info` (`[mail-events] unreadable`), so a change of the provider's payload format would make every report unreadable with nothing at warn or error. MINOR; suggest a counter or `log.warn`, the supervisor's.
2. **A token with altered padding bits verifies** (`src/server/mail/link-token.ts:95-98`, `readLinkToken`): the last character of a base64url mac holds two padding bits; a decoder ignores them, so two spellings of one token read as the same. It grants nothing the original did not (same claims, same expiry). MINOR; the browser spec and MSD-7f flip the first character for that reason.
3. **The mail scratch is not on the global reaper** (`e2e/helpers/`): `mail_streams`, `notice_channels` and `mail_suppressions` scratch rows are reaped by the spec's own `afterEach` and `sweepStaleMail`, not by the pull-request lane's maintenance pass (J3, DEC-369). A killed run leaves rows until the next run of this spec. MINOR.
4. **`src/server/jobs/notice-send.test.ts` is 528 lines**, over rule 10's split line of about 300; sixteen test files under `src/` are over 500 at the base. Left whole to share one fixture harness. MINOR (ruling 2 item 9 lets it stand).
5. **Two writers of `profiles.notification_prefs`** by design (section 6).
6. **Provider quota** (F3): `daily_quota_exceeded` and `monthly_quota_exceeded` map to `retry` `rateLimited`, the row fails on the third try; the stream's `daily_budget` is the guard and the operator sets it under the provider's plan (guide: "What the operator sets").
7. **Footer address** (F4): an empty postal address in `legal_settings.operator_address` does not stop a send; the marketing stream's task, where the law asks for it, decides.
8. **The report's payload** (F5): the provider's report carries the recipient's address and the subject; the schema keeps four fields and the route logs and stores none of the rest (`src/server/mail/delivery-report.ts:20-27`).
9. **Possible secret-scanner flags** (F6): section 12.
10. **First download** (F8): measured, no page grew (section 12).
11. **The rule text `10-code-laws.mdc` says "no non-null `!`" and lists CF-NN-1** while `scripts/e2e-select.ts:602, 609` carry two at the base: allowlisted, not mine.
12. **A machine under load fails the gate's deadlines** (section 12): `scripts/ci/turn-checks.ts`'s step deadlines are CI's; the local run needs a calm machine. Reported for the operator.
13. **A new address dial and the repeat lane** (my own defect, fixed in `e16ca886a`): a spec that posts to a route with an address dial must send each run from a fresh address, because the repeat lane repeats it from one runner address. No other spec of this turn posts to `/api/public/unsubscribe`; the delivery route has no address dial (`rg -n "mail-events|api/public/unsubscribe" e2e`: `e2e/mail-sender.spec.ts` only).

## 14. Records

DEC — none; the decisions are the supervisor's rulings 1 and 2, already numbered.

INC — INC-1662 (the ruling assigns the number): a provider's 401 or 403 closed queued notices.
- Cause: contract 8 mapped every status of 400 and over that is not 409, 429 or 5xx to `failed` `refused`; read: `src/server/mail/resend.ts:137` (at `fb16b9169`: `if (status >= 400) return { kind: "failed", why: "refused" };`) and `docs/governance/briefs/cursor-stage3-a2.md:56` (contract 8). A 401 (a wrong or revoked key) or a 403 (a domain not verified) is a fault of the account, not of one mail, so a wrong key closed up to twenty queued notices a minute, each after one try, and retried nothing.
- Fix: the adapter answers `not_authorised` for 401 and 403 (`src/server/mail/resend.ts`, `MAIL_OUTCOME_KINDS`); the job (`src/server/jobs/notice-send.ts`, `decisionOf` and the stop branch) records nothing for the row, stops claiming and ends the run `failed` with the line `[notice-send] not_authorised`; the leases pass and the rows return to the queue untouched. Tests MSD-2n and MSD-5 (the 401 on the first row of a run: no record call, no further send, the line).
- Prevention: the job's `decisionOf` is one exhaustive switch whose `default` does not compile (`const unmapped: never = outcome`), and the job's test walks `MAIL_OUTCOME_KINDS`, the adapter's closed list, so an outcome added later without a decision for the row fails typecheck and the test.

INC — INC-1663 (the ruling assigns the number): the provider's `email.failed` and `email.suppressed` reports have no kind in `notice_delivery_record`.
- Cause: the function raises `badKind` for anything but `delivered`, `bounced` and `complained` (`supabase/migrations/20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql:35-36`), so the route counts the two reports as ignored (`src/routes/api/public/mail-events.ts:52-55`, MSD-6c); a row for such a report stays `sent`, and an address the provider itself suppresses is not on our list, so each later mail to it is accepted and dropped again.
- Fix: until the next database task that writes these tables, the route counts them as ignored with the log line by kind; the follow-up changes `notice_delivery_record`.
- Prevention: MSD-6c fails if either report is written or answered other than `{ok:true}`; the follow-up's task owns the new kinds.

register row — the register row 263's new text "telling a person or staff about an event" → `notify_emit`, and for a channel outside the product the sender (`notice_outbox_claim`, `renderMail`, `sendMail`, `notice_outbox_record`) → the notice census and CF-NSEND-1 to CF-NSEND-4 → exceptions: none

register row — a new register row "a provider's report or a mail's off link reaches the outbox or a person's settings" → `verifySvix` with `notice_delivery_record`; the link token with `notice_unsubscribe` → CF-NSEND-2 and the route tests → exceptions: none

register row — a new register row "the sender's name, address and daily budget" → `mail_streams` with `admin_mail_stream_set` → the permission register and the door manifest → exceptions: none

register row — the route boundary's row gains "a body whose signature is over its own text" → `defineRoute`'s `raw: true` part, handed on as `ctx.raw` → RT-24 to RT-30 in `src/server/route.test.ts` → exceptions: none

changelog — Stage 3 a2: the notice sender (the outbox's claim and record, the mail adapter, the renderer, the notice-send job), the provider's signed delivery reports, the one-step off link, the suppression list, and the streams with their sender and daily budget; the e-mail channel stays off

roadmap — Stage 3, phase 0, a2 (the notice sender): done; the mails' words and the off link's confirm screen are Lovable's next lane; the operator's secrets, the provider's webhook address and the channel's switch follow

slip — the first two local `bun run checks` runs of the pre-push gate failed on step deadlines of a machine under load; the third passed whole

slip — the first draft of the open link's header quoted an event key and failed NWC-1 in CI's component run on the stop-2 push; the component suite was not run before that stop

slip — MSD-12 sent its three POSTs from one address and the off link's dial (30 an hour by address) refused the repeat lane's later runs with 429 on the first ready push; a spec that posts to an address-dialled route sends each run from a fresh address (J1), which no local single run can show
