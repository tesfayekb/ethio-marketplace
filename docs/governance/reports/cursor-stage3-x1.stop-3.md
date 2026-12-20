MIGRATION — cursor-stage3-x1 ruling 3 point 1: Show contact, the fallback and the Away reply read the messaging track alone; the minute's reply-speed run refreshes only the sellers whose figure may have moved
DONE: ruling 3 point 1 (a) to (e): two new migration files, the feature guide's lines, this report; the ruling saved by scripted copy (sha256 equal to the stated value); point 5's formatter run on `e2e/helpers/notice-panel-paths.ts`, taken in this push so that the gate runs whole (Departures)
LEFT: points 2, 3, 4, 6, 7 and 8 (after the supervisor's answer); point 5's second half (`bun run checks` whole before every later push) stands
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `47632b67f5d3a08392f8451a6372399b8847181f` (short `47632b6`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-20T08:28:41Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50599913550
FILES:
docs/features/conversations.md
docs/features/notifications-core.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage3-x1-ruling-1.md
docs/governance/briefs/cursor-stage3-x1-ruling-2.md
docs/governance/briefs/cursor-stage3-x1-ruling-3.md
docs/governance/briefs/cursor-stage3-x1.md
docs/governance/reports/cursor-stage3-x1.report.md
docs/governance/reports/cursor-stage3-x1.stop-1.md
docs/governance/reports/cursor-stage3-x1.stop-2.md
e2e/helpers/messages-scene.ts
e2e/helpers/notice-panel-paths.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/scratch-market-rows.ts
e2e/helpers/screening-judge.ts
e2e/helpers/screening-moves.ts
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
supabase/migrations/20261220100000_11be9a40-b946-4465-9c16-ce8356de8a28.sql
supabase/migrations/20261220100100_7448a725-c88d-4508-8715-9fc6b272b7d7.sql

Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on 981268b · tree aba3ab16cefb02f4705a9bb2693cc820bffa3dd3

The list above is `git diff --name-only e0c44b777` (the lane's whole diff from the task's base). This ruling's own five files are
the two migrations, `docs/features/conversations.md`, `docs/governance/briefs/cursor-stage3-x1-ruling-3.md` and
`e2e/helpers/notice-panel-paths.ts`.

Base: the ruling's base is `cursor/stage3-x1` at 47632b67f; the task's is `Base: dev e0c44b777`. The ruling was saved by scripted
copy as `docs/governance/briefs/cursor-stage3-x1-ruling-3.md`; its sha256 equalled the stated
`646ac29f2b023ac85023b08e504f2670071919b805f75f4bef4eac9e266b386b` (commit 8b02192bc).

**`origin/dev` moved while this ruling ran** (rule 00: not merged, not rebased; I finished and push the branch as it stands).
It read e0c44b777 at stop 2 and reads 5b734e704 now (the L5A1 lane, "Merge pull request #238 from tesfayekb/lovable/next"). Its 27
files touch no `supabase/` file and none of this ruling's five files. Three of them are files this lane already changed in its
earlier parts: `scripts/route-budgets.mjs`, `src/i18n/locales/am-member.ts` and `src/i18n/locales/en-member.ts` (the hunks sit at
different lines on the two sides; I did not run a merge to see more). The supervisor rules whether a merge of `dev` or a RE-LAND
is wanted.

The CI read above is the branch's last completed run, on 47632b67f. Its reds are the ones the ruling names (the format check,
NCP-12, MSJ-3, AP-20 to AP-23, LGC-7, BER-2). This stop touches the format check (point 5) and the cause of the contact reds
(points 1 and 3); the rest wait for the later points. None of the new files is applied anywhere; I read no staging state (I hold
no staging credential for a mark read).

## Apply order and pairing lines

The two files chain after the lane's last landed file (mark 20261219170400). Apply in this order, one at a time, each followed by
its mark's read-back:

apply 11be9a40 → expect mark 20261220120000
apply 7448a725 → expect mark 20261220120100

Both pre-checks refuse an apply out of order (file 1 needs the mark 20261219170400, file 2 needs 20261220120000) and refuse a
database holding a mark at or past their own. The pull request's preflight job reports "STAGING BEHIND" until ethio-staging holds
20261220120100, as expected. The five landed files (`20261219160000` to `20261219160400`) are untouched. No DROP, no signature
change, no table. The marks follow rule 30's mark rule (the UTC hour of the commit rounded up, plus one hour, plus 100 for the
second file); each is the last statement of its file.

## The files (bytes by `wc -c`, sha256 by `shasum -a 256`, this tree)

| File | Path                                                                          | Bytes | sha256                                                             | Mark           |
| ---- | ----------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------ | -------------- |
| 1    | `supabase/migrations/20261220100000_11be9a40-b946-4465-9c16-ce8356de8a28.sql` | 53903 | `9aaa9994fc87922a948686ad1a64508b40f8f5fbb77569ab4ce642ec754549f5` | 20261220120000 |
| 2    | `supabase/migrations/20261220100100_7448a725-c88d-4508-8715-9fc6b272b7d7.sql` | 35016 | `e87614dc3f1b9441241a5a52b44929c3925c77192e1005cb5e31a71a7445e5f9` | 20261220120100 |

### File 1: the messaging track alone (point 1 (a) and (b); DEC-663, DEC-710, DEC-711)

Three door bodies redeclared whole by script (DEC-383), each from its last declaration, with its live md5 pre-checked and its new
md5 post-checked, and the post-check reverting the named changes to compare the old md5. Each is followed by its REVOKE and GRANT
and its COMMENT.

- `reveal_listing_contact(text)`: refuses `contactHeld` only when the VIEWER's live strikes on the messaging track are above zero
  (`(standing_state(v_uid) #>> '{messaging,strikes}')::integer > 0`, and only when the viewer is not the ad's seller). The
  seller's standing is not read at all. Before: either person's total.
- `message_fallback(uuid)`: holds a message for the model while the SENDER carries a live strike on the messaging track
  (`messaging.strikes`), not on either track.
- `message_store(uuid,text,uuid,uuid,text,text,uuid)`: the Away reply's condition reads the SELLER's `messaging.strikes` (`= 0`),
  not the total. Signature, header and grants as landed.
- `reveal_listing_contact` gains a COMMENT (it had none in any earlier file); the other two COMMENTs restate the new reading.
- Proofs (`cursor-stage3-x1-ruling-3-file-1`, scratch rows under the sentinel rollback):
  - (a) the three bodies' grants, flags and md5s are as declared;
  - (b) a clean buyer reads the contact of a seller with a messaging strike and of one with a posting strike; a buyer with a
    posting strike alone reads a contact; a buyer with a messaging strike is refused `contactHeld`;
  - (c) a sender with a posting strike alone is not held by the fallback (it answers delivered); a sender with a messaging strike
    is held (pending);
  - (d) the Away reply is written once when the seller carries a posting strike alone and not when the seller carries a
    messaging strike;
  - (e) lifting the messaging strike through `standing_apply` with no code (the one writer, CF-MSG-7) lets the fallback deliver
    and Show contact answer again.

### File 2: the minute's reply-speed run, bounded (point 1 (c); DEC-652)

- `seller_tools_reply_at_idx` (new): a partial index on `seller_tools (reply_at) WHERE reply_at IS NOT NULL`. A plain
  `CREATE INDEX` (no CONCURRENTLY): the table is the lane's own and small (Departures).
- `reply_speed_due(p_at timestamptz, p_only uuid[], p_stale_cap integer DEFAULT 500) RETURNS uuid[]` (new; plpgsql, STABLE,
  SECURITY DEFINER, `search_path = public`; service role only): the sellers one run refreshes, as of `p_at`:
  - the sellers of conversations holding a message `delivered` after (the newest stored `reply_at` less five minutes), never
    earlier than the start of the `reply_speed_days` window, and not after `p_at` (read through `messages_delivered_at_idx`,
    whose predicate `state = 'delivered'` the query carries);
  - plus at most `p_stale_cap` (500) sellers whose stored figure is older than one day, oldest first (`reply_at, user_id`), read
    through the new index;
  - a seller in both is once. NULL for no time or a negative cap; never NULL for a valid call; `p_only` scopes both parts (the
    run passes NULL).
- `reply_speed_run()` redeclared whole (it was LANGUAGE sql, now plpgsql; `CREATE OR REPLACE` allows the change, the signature and
  the grants stay): `v_due := reply_speed_due(now(), NULL)`; a NULL answer raises; no seller due answers 0 (the core is never
  called with NULL, which it reads as every seller); else `reply_speed_core(v_at, v_due)`. Its answer stays a non-negative
  integer, as `src/server/jobs/message-minute.ts` reads it.
- `reply_speed_core` is unchanged (its md5 is pinned in the pre-check and the proof).
- Cost: a run reads the messages delivered since the last run (one index range), the newest and the oldest stored figures (one
  index), and refreshes the sellers named. It does not grow with the messages ever stored.
- Proofs (`cursor-stage3-x1-ruling-3-file-2`):
  - (a) the grants, flags, languages, return types and md5s of the three functions; both indexes read from `pg_index` (valid, one
    column, partial); the live run's body holds the two calls the proof's helper copies;
  - (b) the due set on four scratch sellers: the two stale figures due, oldest first; a cap of one answers the oldest figure's
    seller; a cap of none, a negative cap and no time answer as declared; a message delivered before the window is not due and
    one inside it is; a figure older than the window does not move the bound back past the window's start;
  - (c) the run, through a helper that is the live run's own three statements (the live whole-table wrapper is never called by a
    proof, rule 30), scoped to the scratch sellers: the stale ones refreshed alone and a fresh one untouched; a run with no message
    delivered since the last figure changes no row; a message inside the five minutes makes that seller's row alone change; one
    new delivered reply changes that seller's row alone (its minutes the expected figure).

## Bodies (md5 of `replace(prosrc, chr(13), '')`)

| Function                                            | Old (live before this ruling)      | New (declared)                     |
| --------------------------------------------------- | ---------------------------------- | ---------------------------------- |
| `reveal_listing_contact(text)`                      | `81a4981ddf3e24b3fe1db83408edb8eb` | `562d5df43bf105c23ce55777068453a7` |
| `message_fallback(uuid)`                            | `c6b6d001cdd553f2c9b0aa0e7efcfc45` | `22c8ba52e8ebb07113265e07fb3c832c` |
| `message_store(uuid,text,uuid,uuid,text,text,uuid)` | `31fbed7244e443b582d2d9da517b8dfd` | `29de294533c2f93b43722cb75b1e441f` |
| `reply_speed_run()`                                 | `f2b4782cd309369cd09e7325e4dc6b47` | `aac4c8d48e8c5fd51a8383244e6c408e` |
| `reply_speed_due(timestamptz,uuid[],integer)`       | none (new)                         | `f2b00ddb94ad6ea07bc38671e6ad5277` |
| `reply_speed_core(timestamptz,uuid[])`              | `e1a012528ea8859f5a7c5825e50826eb` | unchanged                          |

The generator printed the same values (`logs/gen-final.txt` in the scratch, below). Each old value is the one the file's pre-check
pins, and `message_store` is live at its last file's value once every file is applied, here this ruling's file 1.

## Proof that the proofs can fail (red-first)

Nine mutated copies of the two files each ran under `bun run db:proof --fresh` and each FAILED at the proof's own assertion (the
runs' outputs are this chat's terminal records; the start is UTC). The unmutated files then ran green.

| Start | File | Failed at (the proof's own message)                                                                      |
| ----- | ---- | -------------------------------------------------------------------------------------------------------- |
| 09:27 | 1    | (b) a clean viewer was refused the contact of a seller with a messaging strike                           |
| 09:29 | 1    | (b) a viewer with a posting strike alone was answered with a refusal (the contact was expected)          |
| 09:32 | 1    | (c) a sender with a posting strike alone was answered pending by the fallback                            |
| 09:34 | 1    | (d) the Away reply was not sent once by the posting strike alone and not by the messaging strike         |
| 09:36 | 2    | (b) a cap of one answered two sellers (the oldest figure's seller expected)                              |
| 09:38 | 2    | (b) a cap of one answered two sellers (the oldest figure's seller expected)                              |
| 09:47 | 2    | (c) a run with no message delivered since the last figure was due one seller and changed one row         |
| 09:49 | 2    | (c) a message inside the five minutes made no seller due                                                 |
| 09:51 | 2    | (b) a message delivered before the window made its seller due through an old figure                      |

The five file-2 mutated copies are kept in the scratch (`g2b` the cap fixed at 500; `g2c` the bound taken from the oldest figure;
`g2d` a thirty-minute slack; `g2e` no slack; `g2f` no window clamp). File 1's four mutated copies were not kept: the assertion's
message names what each broke (the seller's standing read again, the viewer's total read, the total read in the fallback, the
total read in the Away reply). I did not pair each file-2 run to its template beyond the assertions above (the two cap runs share
one message); the supervisor may repeat any of them.

## The behaviour of the bounded run (named, not hidden)

- A delivered message keeps its seller due for about five runs (the five-minute slack), each run rewriting that seller's row with
  the same figure and a new `reply_at`.
- A message delivered and then hidden is corrected only by the daily sweep (the day-old figure is re-read).
- More than 500 sellers with a figure older than a day take ceil(n/500) minutes to be re-read, oldest first.
- A seller whose only conversations began before the window gets no `seller_tools` row from the core (its rule, unchanged), so its
  newer messages keep it due for as long as they are inside the five minutes of the newest figure; the cost is bounded by the
  window, not by the messages ever stored.

## What I searched (K1, K2)

- Every reader of `standing_state` across `supabase/migrations/`, `src/`, `scripts/` and `e2e/`: the three doors above,
  `screening_posting_gate` (reads `posting.limit_ends` and `frozen`), `message_gate` (reads `messaging.limit_ends`),
  `my_standing`, and `src/server/messages/contact-hold.ts`. The gates are track-correct as they stand.
- Every consumer of `reply_speed_run` and `reply_speed_core`: `src/server/jobs/message-minute.ts` (reads the integer),
  `src/server/jobs/screening-run.test.ts` (mocks the RPC by name and shape, unchanged), `scripts/doors/permission-register.txt:127`
  (names `reply_speed_core` as the writer, still true) and the generated types.
- The minute job `message-minute.ts` (through `runLeasedJob`) is the one caller of the run; no job was added.

### K2: siblings that read or describe the old reading (not touched here)

- `src/server/messages/contact-hold.ts:55` (`return answer.data.strikes > 0;`) and its comment at lines 15 to 21 ("either carries
  one", "the condition `reveal_listing_contact` refuses on") read and describe the TOTAL: point 2.
- `scripts/conformance/refusal-classes.txt:154`: the wording "a rule between the caller's or the seller's standing (a live strike)
  and the action" is now stale for `contactHeld` (the viewer's messaging strike alone).
- `e2e/messages-safety.spec.ts:268` to `287`: STL-4's title and assertion ("a strike closes Show contact"): point 6.
- `src/server/jobs/message-minute.ts:15`: the comment "every seller's typical reply time, refreshed" is stale.

### The types patch (the supervisor's)

A new service-only function reaches `src/integrations/supabase/types.ts`; this stop does not edit it (the ruling expected no types
patch, and the platform's types are the supervisor's). The entry, in the alphabetical place between `reply_speed_core` and
`reply_speed_run`, in the file's own form:

```
      reply_speed_due: {
        Args: { p_at: string; p_only: string[]; p_stale_cap?: number }
        Returns: string[]
      }
```

`reply_speed_run` (`Args: never; Returns: number`) is unchanged. Typecheck is green without the entry (nothing reads it yet).

## The lists

No manifest, allowlist or census line moves: no door gains or loses a signature (the three doors keep theirs), the new function is
service-only (no `scripts/doors/manifest.txt` line, no public-surface line), no i18n key moved (no `i18n:usage` run owed), and
`scripts/conformance/refusal-classes.txt`'s `contactHeld` line keeps its class. The doors check: `check-doors static OK: 303
manifest lines reconcile with the migrations' catalogue` (its self-test: `check-doors self-test OK: 36 finding kinds fired on
their planted fixtures, the clean pair fired nothing`).

## Guards and proofs on this tree

pre-stop scan: 8 of 8, 11be9a40, 7448a725

(Items 1 to 7 read file by file. Item 8: `bunx vitest run $(rg -l "supabase/migrations" scripts/conformance --glob "*.test.ts") --maxWorkers=2`:
`Test Files  14 passed (14)`, `Tests  145 passed (145)`.)

`bash scripts/check-migrations.sh` (the lines that name this stop's checks; the whole output is in the scratch,
`logs/guard-final.txt`):

```
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
Random-text guard OK (floor 20261115000000).
Mark guard OK (floor 20261219010000).
EXPLAIN-text guard OK (floor 20261219010000).
Migration guard OK.
```

`bun run db:proof --fresh` on the two files (the migrations are unchanged since; the only later code commit is the formatter run),
last lines:

```
db:proof PASS — applied 703/703, acceptance check OK (164 write doors), CLI 2.120.0, cold, 118 s
db:proof PASS (production-shaped) — applied 703/703, the turn's 7 file(s) applied after the reference rows were planted, acceptance check OK (164 write doors), CLI 2.120.0, cold, 121 s
```

`bunx vitest run scripts --maxWorkers=2`: `Test Files  208 passed (208)`, `Tests  1253 passed | 1 skipped (1254)`. The skipped one is
NH-6 of `scripts/ci/nightly-hour.test.ts` (Linux only; this machine is darwin); the ruling's census counted 1254 passed.

## The pre-push gate (`bun run checks`, DEC-374; rule 00 step 6)

The first run FAILED once: the format check named `e2e/helpers/notice-panel-paths.ts` (ruling point 5's file), and the steps after it
were NOT RUN. I ran the pinned prettier (3.8.3) on that one file (commit 981268b34, formatting only: 40 insertions and 10
deletions, no word changed) and ran the gate again whole on the final tree:

```
checks (fast): 27 PASS · 0 FAIL · 1004s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1077s
```

NOT RUN, each with the gate's own reason: "Install dependencies" in seven jobs (the sandbox's dependencies are installed; a package
change is its own turn); Workflow lint (the pinned actionlint is a linux/x64 binary); Secrets scan (the pinned gitleaks is a
linux/x64 binary; I read my own diff for key-, token- and password-shaped text and found none); Dependency audit (the advisory
service is not reachable from the sandbox); the preflight job's other three steps (they compare migrations with ethio-staging, whose
credentials the script never holds); the e2e job's six artifact steps; the four promote steps (only CI promotes); `scope`'s two
steps and `lovable-guard-ran` (they read the Actions API); the semgrep SARIF upload and its warning (GitHub only). Typecheck and
Lint were PASS (27 s and 28 s); the format check PASS (15 s).

One NOTE from the budget step, not a failure: `NEAR /admin/notices 317.6 / 318 KiB, grew +0.3 since e0c44b77`. This ruling changes
no file under `src/`; the line is the lane's earlier state (CI's bundle-budget job passed on 47632b67f), left to CI's judge as the
gate says.

No browser test ran: this ruling changes no test, and neither file is on ethio-staging. CI's temporary backend, built from every
migration, is the proof.

## Departures and notes

- Point 5's formatter run is taken in this push (MINOR, SCOPE): the ruling orders it and its RED LAW needs the gate whole before
  every push, while this chat was told to stop after point 1. The commit changes no meaning. Points 2, 3, 4, 6, 7 and 8 are
  untouched.
- `reply_speed_due`, its defaulted `p_stale_cap`, its `p_only` scope and the index are additive: the ruling named one bounded run;
  the function exists so that the bound and the cap can be proven on scratch rows under rule 30 (the live wrapper is never called
  by a proof). An equivalent bound is the ruling's own named Departure.
- The five minutes, the one day and the 500 are SQL constants of `reply_speed_due`, not dials; the ruling gave them as numbers.
- The proof reaches `reply_speed_run` through a helper that copies its three statements and pins the live body by md5 and by the two
  calls it must contain (rule 30's whole-table law).
- File 1 is 53903 bytes, over the 25 KB guide (MINOR): one concern (three door bodies and their proofs), and the ruling asked for
  one or two files.
- File 1's header sentence "restated with the same words as to the new reading" is awkward, not false (MINOR). Editing the file now
  would void its sha256 and the proof run above for a comment, so it stands.
- `reply_speed_run` changed from LANGUAGE sql to plpgsql; its signature and grants are as before.
- A plain `CREATE INDEX` on `seller_tools`: no concurrent build, a small table of the lane's own.
- Records (DEC-346): the changelog line, the register row and the roadmap tick are carried to the completion report's section 14.
- Scratch copies (the operator's to remove): `/tmp/ethio-scratch/cursor-stage3-x1/x3/` (the generator `gen3.ts`, its change list
  `changes3.ts`, the final files' generated copies `g1.sql` and `g2.sql`, the five file-2 mutated copies `g2b.sql` to `g2f.sql`,
  the extracted old bodies `*.old.txt`, `logs/`); earlier turns' copies stay under `/tmp/ethio-scratch/cursor-stage3-x1/`.
