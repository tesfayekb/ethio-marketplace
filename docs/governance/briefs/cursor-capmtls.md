Cursor lane CAPMTLS: the operator's apply verifies the database server before it sends anything and prints no IP address (INC-1579, INC-1580; DEC-624). Base: dev 08981ac5a

Stem: `cursor-capmtls` (brief `docs/governance/briefs/cursor-capmtls.md` (new); report `docs/governance/reports/cursor-capmtls.report.md` (new)). Tier A (the tool that holds a hosted database's address, production's among them). FLAGS: no-migration, no-new-string, no-package-change, no-agents-change.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

DESIGN: every design below is the supervisor's, built and proven as the prototype in this task's package; the operator's to overrule; his paste of this task approves it. The lane itself is his decision: DEC-624 (10 Dec 2026, his "A" of 17:06 New York): a small Cursor lane for INC-1579 and INC-1580 of lane CTOOLS's report, before Stage 2's next task. Both incidents are named here by number and as build instructions only (rule 50: the repository is public); write nothing more about them in a committed file than this task does.

THE ORDER: this lane runs on a NEW branch `cursor/capmtls` from dev and a NEW pull request of its own (ESTIMATE 1 to 2 Cursor turns). No other lane is open. No migration file: no migration stop.

THE SYSTEM (G0) — the operator's apply, its connection
CONCERN: the apply tool sends a database's address and a migration's bytes only to a server it has verified, and no line it prints carries an address of that server.
MECHANISM: `scripts/ci/apply-migrations.ts` :117 (`connectionOf`, the one place the connection's libpq environment is made) and :145 (`redact`, the one reader every printed line passes), both of lane CTOOLS (DEC-620). This lane changes the two in place: libpq's `verify-full` with `PGSSLROOTCERT` naming Supabase's root certificate, committed beside the script as `scripts/ci/supabase-ca/prod-ca-2021.crt` (new) and pinned by its sha256 in the script (`ROOT_CERTS`, `rootCertOf`); and `redact` also masks every IPv4 and IPv6 literal. Standard: libpq's own certificate verification (PostgreSQL's documentation of `sslmode=verify-full`), OWASP ASVS V9 (communications: a client verifies the server's certificate).
CONSUMERS (grep of 08981ac5a, by the definition "makes a libpq connection environment or prints a line of the apply tool"): `connectionOf` (`scripts/ci/apply-migrations.ts` :117) and its one caller `apply` (:203) — changed here; `redact` (:145) and its readers (:190, :206, :233) — changed here at the one function; the fake psql of `scripts/ci/apply-migrations.test.ts` (:291), which records the libpq variables — changed here. `git grep -n -e sslmode -e PGSSLMODE -e sslrootcert 08981ac5a -- scripts src e2e .github` answers `scripts/ci/apply-migrations.test.ts:302`, `scripts/ci/apply-migrations.ts:137`, `scripts/ci/apply-migrations.ts:18`; `scripts/db-proof.sh` and CI's temporary backends connect to a database on the same machine and are not this concern.
COVERED HERE: Part A — the script, its test, the certificate file, rule 16's sentence in the migrations document. LEFT: nothing.
CONFORMANCE GUARD: `scripts/ci/apply-migrations.test.ts` — CF-APM-4 (changed: the fake psql records `PGSSLROOTCERT`, every call carries `verify-full` and the certificate's path, and a planted connection failure holding an IPv4 and an IPv6 address prints neither) and CF-APM-6 (new: each target's certificate is committed, is a PEM certificate and is the pinned file by its sha256; a target with no pin, a missing file and a changed file each refuse; `redact` masks every address and leaves a version, a mark, a time and a hash as they are). Both land in Part A, the same commit as the mechanism; no allowlist.
EXCEPTIONS: none.
FIVE LENSES — security: the server's certificate chain and host name are checked by libpq before the password or any SQL is sent; the trusted root is a file in the repository pinned by its sha256, so a changed or missing file refuses the run before any psql call; printed lines carry neither the address's parts nor any IP literal · performance: one file read and one hash a run · failure modes: a missing, changed or unpinned certificate is a refusal with its reason; a server the certificate does not verify is psql's own connection failure, a red job that applies nothing; a root that Supabase replaces (this one ends 26 Apr 2031) is a new committed file with its pin in a lane of its own · consistency: one connection maker and one line reader, as before · future growth: a third database, or a project under another root, is one more line of `ROOT_CERTS`.
FORWARD-SCAN: the decisions on who applies where and on the workflow itself (DEC-617, and CTOOLS's own decision named under DESIGN's lane) are unchanged; after this lane's merge the supervisor proves the connection by one staging run that skips an applied file, and only then gives a production line (DEC-624). REGISTER: the row "a migration reaching a hosted database" gains CF-APM-6 in its guard cell at the records turn.

SCOPE, by area, each source file with its own tests: `scripts/ci/apply-migrations.ts` with `scripts/ci/apply-migrations.test.ts`; `scripts/ci/supabase-ca/prod-ca-2021.crt` (new; read by `scripts/ci/apply-migrations.test.ts`); `docs/governance/migrations.md` (rule 16: one sentence and the guard's ids). A mechanical edit a standing conformance guard demands as a consequence of the turn's own change is in scope wherever it falls, byte for byte, named under Departures. Read only: everything else, `.github/workflows/apply-migrations.yml` included (its sha256 stays 8fbcdd97…, CF-APM-1 judges it). Never `.claude/`, `CLAUDE.md`, `supabase/migrations/`.

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/capmtls origin/dev`. `git rev-parse --short=9 HEAD` answers 08981ac5a; any other answer is a STOP. Save this brief by the scripted copy (rule 00) as `docs/governance/briefs/cursor-capmtls.md` (new), check its sha256 against the carrier's, and name it on roadmap line 3. Remove from `scripts/conformance/briefs-allowlist.txt` (read by `scripts/conformance/briefs.test.ts`) every line keyed to a brief other than this one. Run `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-capmtls.md` on the tree as saved and paste its output. Commit `cursor-capmtls: task saved`; it is not pushed by itself.

STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: every maker of a libpq connection environment and every reader of `redact`, by `rg -n "PGSSLMODE|sslmode|sslrootcert|connectionOf\(|redact\(" scripts src e2e .github`, the command and its hits pasted, each marked changed here | not this concern (with why).
- definition: a consumer is any code that hands a hosted database's address to a client program, or prints a line of that program's output; the census lists every one by that definition, whatever its name.
- tests: `scripts/ci/apply-migrations.test.ts` (CF-APM-1 to CF-APM-4, CF-APM-6); the guards that read every script under `scripts/`: `scripts/conformance/secret-args.test.ts`, `scripts/conformance/non-null.test.ts`, `scripts/conformance/wired.test.ts`.
- lists: every list a new file or name joins — none expected (the certificate is data, read by the script and its test); the census says so after reading `scripts/conformance/wired.test.ts` :22 and the non-null allowlist's line for the script, if it has one.
- old-file-readers: every reader of `connectionOf`'s signature (it gains a second argument) by `rg -n "connectionOf" scripts src e2e`, the command and its hits pasted.
- second-readers: not applicable — no export moves.
- chunk-graph: not applicable — nothing under `src/` changes.
- environments: not applicable — no build option changes.
- mechanisms: `connectionOf` and `redact` (above); none other makes a hosted connection.
- first-download: not applicable — nothing under `src/` changes.
- premises:
  - Supabase's session pooler presents a certificate that verifies under the committed root for its `pooler.supabase.com` host name. SOURCE: Supabase's guide "Connecting with PSQL" (`sslmode=verify-full sslrootcert=<the downloaded certificate>` against the session pooler's host). OPEN: no test of this lane can reach the pooler; the supervisor's staging run after the merge is the proof, and a failure there applies nothing.
  - The certificate in the package is the one Supabase serves for both projects. SOURCE: the operator's two downloads of 10 Dec 2026, one from each project's Database settings, byte-identical (sha256 7007235814…c2f3b7; subject and issuer "Supabase Root 2021 CA", CA:TRUE, valid 28 Apr 2021 to 26 Apr 2031, read by the supervisor with openssl). OPEN: `openssl x509 -in scripts/ci/supabase-ca/prod-ca-2021.crt -noout -subject -enddate`, pasted, when openssl is on the machine; when it is not, the line is reported NOT RUN with the file's sha256 against expected.txt's.
  - The runner's psql is linked with OpenSSL and honours `PGSSLROOTCERT`. SOURCE: the staging run of 10 Dec (run 48655871829: psql (PostgreSQL) 16.16 from the PostgreSQL apt repository). OPEN: nothing to run here.
- callee-codes: not applicable — no door changes.
- whole-app-calls: not applicable — no shared hook, component or app helper changes.
- findings: anything major outside the task, file and line; a security finding in the chat only.
- gate-reach: not applicable — no gate is added.
- seeded-gates: the line below holds.
- user-cases: not applicable — SCOPE names no route or component under `src/`.
- permission-owner: not applicable — no door is added or moved.
- queued: lane CAPMTLS's two items (the supervisor's lanes record; DEC-624). From lane CTOOLS's report, not built here: `scripts/ci/migration-time.ts`'s own mark reader and the JSON cast in `apply`.

SEEDED GATES: none — this lane runs no browser test.

STEP 2 — Part A, its own commit: copy the package's four prototype files by script, each a file of the package folder under its own name, to the path named here: `apply-migrations.ts` → `scripts/ci/apply-migrations.ts`; `apply-migrations.test.ts` → `scripts/ci/apply-migrations.test.ts`; `prod-ca-2021.crt` → `scripts/ci/supabase-ca/prod-ca-2021.crt` (new, its folder made first); `migrations.md` → `docs/governance/migrations.md`. First `shasum -a 256 -c expected.txt` in the package folder (or `sha256sum -c`), every line OK, then the copy, then `shasum -a 256` of each copied path equal to its line. Red first, shown and not committed: with the new test file copied and the old script still in place, `bunx vitest run scripts/ci/apply-migrations.test.ts` fails (its import of `ROOT_CERTS`); paste its last lines. Then, all four copied: `bunx vitest run scripts/ci/apply-migrations.test.ts scripts/lib/migration-mark.test.ts scripts/conformance/secret-args.test.ts scripts/conformance/non-null.test.ts scripts/conformance/wired.test.ts`. A defect the build finds in the prototype is fixed at its cause and named under Departures. Commit `cursor-capmtls part A: the apply verifies its server`.

STEP 3 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks`; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-capmtls.md --at 08981ac5a` (its output pasted); then the self-review (rule 80) before the push; a fix it makes is followed by the checks that fix can affect. gitleaks, when it is on the machine, is run on the tree; when it is not, it is reported NOT RUN with the certificate file's sha256 against expected.txt's (the file is a public certificate and holds no key; CI's pinned gitleaks judges).

STEP 4 — ONE push after the final checks and the self-review; then open the pull request with `gh pr create --base dev --head cursor/capmtls` as ready for review, never a draft, so its opening starts the one judged run with every lane; `gh pr checks <number> --watch --interval 60`; green on the last code commit → the comment per rule 00.

STEP 5 — the report while CI runs: rule 60's headings; §14 Records word for word; its push changes records only.

DECIDE-AND-NAME: the wording of a refusal line; the order of the test's cases. Each is named under Departures with its law.

RECORDS: DEC-624 — "The apply verifies its server (10 Dec 2026, the operator's A of 17:06 New York): the workflow Apply migrations connects with libpq's verify-full against Supabase's root certificate, committed at scripts/ci/supabase-ca/ and pinned by its sha256, and prints no IP address; a missing or changed certificate refuses the run. Production takes the workflow only after a staging run on the merged tool has passed." INC-1579 and INC-1580: by number, "fixed in this pull request (CF-APM-4, CF-APM-6)"; their text is the supervisor's and lands at the records turn after the fix is on dev. A changelog line. Lane CAPMTLS: done in this pull request.

TOLERANCES (G60), by defect: a red is a STOP when its failure or server log names a path this task changed; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened; a guard of the repository that refuses a prototype file is a STOP with its finding pasted.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

OWED RUN: none — no browser test and no e2e helper changes.

LIMITS TO STATE: no test here reaches Supabase; the connection under the committed root is proven by the supervisor's staging run after the merge. No secret is held, read or asked for by this lane; starting the workflow is the operator's alone (rule 30).

ROUTING (card A2): `route.py` on this task's files printed every file Cursor's (`scripts/ci/apply-migrations.ts`, its test, `scripts/ci/supabase-ca/prod-ca-2021.crt` (new): guards and tools; the governance document rides with them); none of them is Lovable's.

CHECKED: at 08981ac5a (dev's head = main's), every file and line cited above read at that commit; the prototype's four files applied on a worktree of 08981ac5a and run through gate/presend.sh ("221 test files run, Tests  1271 passed (1271);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 2 changed files, no ERROR)"); the certificate read with openssl (subject and issuer Supabase Root 2021 CA, CA:TRUE, notAfter Apr 26 2031) and the operator's two downloads compared byte for byte (cmp: identical); gate/route.py on the task's files; the test id CF-APM-6 free at 08981ac5a (`rg -n "CF-APM-6" scripts src e2e docs`: no hit).
