RULING — cursor-s5-g, stop 2: file 1's proof (c) names what it sorts by, one patch of one line; the marks, the bodies and ethio-staging stand. Base: cursor/s5-g 61876f15ffb04afeb19435e247005f68c143ef64.

**MODEL — Claude Sonnet 5.5, in the same Cursor chat.**

RED LAW: rule 00's THE RED LAW governs this push: `bun run checks` whole before it; at most one fix push after a red; a test that existed at the base is not edited to pass.

FLAGS: the brief's stand.

continue

PREVENTION
- INC-2054, the supervisor's slip S1652 (class: a proof whose verdict rests on the order rows are read in). CAUSE: read: `supabase/migrations/20261230180000_9d393496-3f76-4219-8940-030b8bca3ac5.sql`:275: inside an aggregate call a bare number after ORDER BY is a constant, never the first argument, so `string_agg(…, '+' ORDER BY 1)` gives the rows as they are read. Run alone, `select string_agg(x, '+' order by 1) from (values ('one'),('bad')) t(x)` answers `one+bad`. The file is the supervisor's own text; your stop was right, and so is your reading. FIX: `s5g-ruling-2-file-1.patch`, that line only. PREVENTION: the supervisor's gate `agg-order.py`, added today, refuses a database file or a patch with an aggregate ordered by a bare number before any package is made; the same guard in `scripts/check-migrations.sh` and a point in rule 30's scan are the main supervisor's rules lane (with INC-2051). Instructions and Knowledge: not needed.
- INC-2055 (class: a fixture that draws from a fixed set and does not clear its own stale rows; INC-428's law). CAUSE: read: `e2e/helpers/currencies.ts`:16: `scratchCountryCode` draws a scratch currency's code from the codes no scratch market holds, and reads no currency, and nothing removes a scratch currency that a run left when it died. FIX for today: the two rows are removed by the operator (decision 3). PREVENTION: lane R5T, Stage 5's next Cursor lane: the fixture clears its own stale scratch currency before it seeds; not here: no file under `e2e/helpers/` changes in this lane.

DECISIONS
1. The correction is one line of file 1's proof (c): the sort names its expression. `s5g-ruling-2-file-1.patch` (sha256 99d0286bbfb2967e35aad81cd33eafc836201d57dbeaa7343afc364d351978f6) carries it; after it the file's sha256 is 9dfd3b34b511bc0f78cdfa35b268ce4815f2ac6d44ca01abdb56e4ea1d13b803. The supervisor ran the corrected file and then file 2 whole, each in a single transaction, on two fresh copies of a schema replayed from the Base's migrations: both applied, both marks are there, and the md5s of `find_refresh_run` and `fx_apply` are the ones of your stop 1.
2. It is a correction in place (DEC-345): no schema statement, mark, grant or function body changes, so every md5 stands, and the file is not yet applied where the correction matters (a CI backend builds from the files; ethio-prod does not hold the mark). ethio-staging holds mark 20261230200000 with the same bodies: nothing is applied there again, and the apply tool skips a file whose mark is there.
3. Two scratch currencies were left on ethio-staging, read by the supervisor at 02:13 UTC on 31 December: `XTN` (made 23:54 UTC) and `XDN` (made 01:07 UTC), each with its rates, no ad priced in either. The operator removes the two rows before this ruling is pasted. You remove nothing by hand.
4. The owed run is finished by its seven reds alone, by id, on ethio-staging, both projects, retries 0: APW-2, FXB-1, FXB-2, FND-3, FND-14. A red that is again the fixture's duplicate key for `XTN` or `XDN` is named under Limits and is not a STOP; any other red is judged as the RED LAW says.

STEPS
1. `git fetch origin`; the branch stands at the Base. Save this ruling as `docs/governance/briefs/cursor-s5-g-ruling-2.md` (new) by the scripted copy.
2. `git apply --check s5g-ruling-2-file-1.patch`, then `git apply s5g-ruling-2-file-1.patch`. A hunk that does not apply is a STOP with the refused hunk. The file's sha256 is then the one of decision 1. `bash scripts/check-migrations.sh`, then `bun run db:proof --fresh`: both passes PASS, its last line in the report. One commit. It is not pushed alone.
3. Decision 4's tests.
4. The brief's STEP 5: `bun run checks` once on the final tree, the one push, the final report. Under Limits: decision 3 of ruling 1, the dependency audit as ruling 1 rules it (INC-2053; since 31 December it names four advisories on ws: ruling 1's two, GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525), and any red of decision 4. In the Records: INC-2050 to INC-2052, INC-2054 and INC-2055. The line for ethio-prod carries file 1's sha256 of decision 1 and file 2's unchanged.

THE BASE'S RUN: CI run 52883526622 on the Base was still running when this was written. A red of it at file 1's proof (c) is this defect; a red of `dependency-audit` is INC-2053. Neither is re-run.

THE OPERATOR'S TIME: hands: one line in the ethio-staging SQL editor (about a minute), one paste of this ruling, then the brief's own (one merge, one line into the "Apply migrations" workflow for ethio-prod with the two files); wait: the final push's CI run; again: nothing.

NUMBERS: INC-2054 and INC-2055, assigned here, in the report's Records with this ruling's decisions. The lane writes none into a shared ledger (DEC-346).

EVERY MARKET: nothing here names a country, a language or a real currency; `XTN` and `XDN` are scratch codes of the tests.

CHECKED (cursor, base 61876f15f, head 61876f15f+edits): `307 test files run, Tests  1585 passed (1585);bun run checks --no-tests: every step but the dependency audit passes; the audit is red on the base's own lockfile, which the diff does not touch (GHSA-25qv-j4h4-x525,GHSA-8862-65x6-997w,GHSA-rx28-c24h-x234,GHSA-w7p6-25gg-jppr): checks: 37 PASS · 1 FAIL · 32 NOT RUN · 732s · --no-test`
