RULING — cursor-s5-a, stop 7: file 14 applied; the third bench passes; the brief's last steps. Base: cursor/s5-a 42d00119682043a2e11eb04dd42a0ca106fe951f

**MODEL — Claude Sonnet 5.5, in the same Cursor chat.**

RED LAW: rule 00's THE RED LAW governs every push from here, as ruling 2 said.

READ BY THE SUPERVISOR before this ruling: the stop report `docs/governance/reports/cursor-s5-a.stop-7.md` at 42d001196; file 14, `supabase/migrations/20261223135121_996b2473-a007-481d-92f7-664952196044.sql`, whole (sha256 59afc671abe97264202699365206200630e618aff548554e28dff7fb445403a0): its pre-checks equal ethio-staging's live state, the change of `find_ids` against its previous body is the one block ruling 6 asked for and one variable, and the proof writes scratch rows only under its sentinel; the lane's CI run on 42d001196, every job passed; the third Feed bench run on 42d001196 and its status file on `ci-evidence`, whole (leftovers 0); the brief's STEP 7, OWED RUN and STEP 8 (`docs/governance/briefs/cursor-s5-a.md:145`, `STEP 7 — the browser tests by id (each id free at the base, checked by`); the trial merge of 42d001196 with dev de4b60884, clean.

THE BENCH, third run, timed inside the database by `find_bench`, at the 95th percentile. The plan's row 'Browse with filters and sort' is 100 ms inside the database; the plan's row 'Count for Show N listings' is 150 ms inside the database.
- one list filter 56.23 ms, three filters 66.60 ms, number range 56.79 ms, price range across currencies 49.87 ms, sort best 6.72 ms, sort new 6.70 ms, sort price low 7.09 ms, sort price high 6.43 ms, "no match" 11.67 ms (answered 0): each passes its row.
- the count 142.47 ms: passes its row (INC-1917 stays with lane C5B).

DECISIONS
1. Stop 7 is accepted. File 14 is applied on ethio-staging by the supervisor's connector and read back: the mark 20261223160000, `find_ids`' md5 f65901ca9f6a8140aee687a4423c9f04, executable by the service role alone, scratch rows 0. Your MINOR 1 (the mark one hour past rule 30's value) is accepted as you named it; the file is not changed.
2. The bench of contract ten passes: every find shape is inside its row. INC-1918's hypothesis is confirmed: "no match" fell from 110.07 ms to 11.67 ms. W, M and K are set: `c_window` 2000, `c_set` 20000, `c_more` 5, as the files hold them. No further migration.
3. Contract 8 is closed by the operator's decision DEC-931 (23 Dec): `feed_page` and `seller_feed_page` stay on `listing_cards`, as ruling 4 ruled. The judge's 2 ms sits inside the bench's own movement between runs (its largest rise read 1.46 ms, 2.48 ms and 3.14 ms on three runs of the same feed code, each time on a different shape), so the operator overrode it; nothing of the feed's readers changes, and `scripts/conformance/find-readers-allowlist.txt`, which `scripts/conformance/find-readers.test.ts` reads, stays as it is. The final report names the three runs' numbers per shape and DEC-931.
4. Now the brief's last steps, in this order:
   a. STEP 7: the browser tests FND-1 to FND-10 by id, both projects, retries 0. A failure is fixed at its cause, never retried or loosened; a failure whose cause is outside this lane's paths is a STOP with its body.
   b. The brief's OWED RUN: the specs that read the feed route or the importer (`rg -l "api/feed|feed_page|attribute import" e2e`), whole, both projects, retries 0.
   c. STEP 8 up to the self-review: `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-a.md --at <the commit STEP 0 began from>`, its output pasted; the self-review (rule 80).
   d. Make the pull request ready: `gh pr ready 252`. This comes BEFORE the final push, so that push's run runs the browser lanes.
   e. ONE push; `gh pr checks 252 --watch --interval 60`; the final report written while CI runs (rule 60), its push changing records only.
5. On the final push's run: a red whose failure or server log names a path this lane changed is a STOP with its body; any other red is named under Limits and CI judges. The three pages you measured near their ceilings on your local build are judged by that run's budget job, as ruling 3 decided; a page over its ceiling there is a STOP with the job's lines, and no ceiling line is moved without a ruling.
6. The final report's Records section carries, word for word as the rulings gave them, INC-1916 and INC-1918, and names INC-1915 and INC-1917 by number as lane C5B's.

OWED RUN: decision 4 b orders it now, as the brief wrote it.

SEEDED GATES: none new — this ruling orders the tests the brief and ruling 2 already hold; FND-10's own counter row and FND-3's scratch currency are as ruling 4 accepted them.

THE NIGHTLY: unchanged from ruling 2: until this lane merges, the Nightly E2E's lint step reads ethio-staging's new lint `filter_rank_on_unfilterable_type`, which dev's `scripts/security-lints-baseline.json` lacks, so that step is red for the window; it is expected and closes with the merge.

READERS scripts/security-lints-baseline.json: unchanged from ruling 2: `scripts/security-lints.ts` reads it and `scripts/security-lints.test.ts` (its SLB-9) holds the same list of lint names; this ruling adds no lint.

RULES NO CODE: the ruling carries no code; the executor writes only what a test's failure at its cause demands inside the lane's scope, named under Departures.

NUMBERS: none new for the lane. DEC-931 is the operator's decision of decision 3; it is the supervisor's to record.

CHECKED (cursor, base 42d001196, no code ruled): gate/job-read.py on the lane's run https://github.com/tesfayekb/ethio-marketplace/actions/runs/51354527230 (every job passed) and on the Feed bench run https://github.com/tesfayekb/ethio-marketplace/actions/runs/51357512429 (success); the bench's status file on ci-evidence read whole and judged by tools/bench-judge.py with the plan's bars (contract 10 PASS); on ethio-staging, file 14 applied by the connector and read back (the mark, `find_ids`' md5, the grants, scratch rows 0); `git merge-tree --write-tree` of 42d001196 with dev de4b60884 (clean).
