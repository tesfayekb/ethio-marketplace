CURSOR BUNDLE C3a — the nine function bodies that still write the visible-ad rule call `listing_is_public` (INC-1404); Cursor's command hook refuses every command rule 50 forbids (DEC-527); the nightly's status file names every job (INC-1402); db:proof gains a production-shaped pass (INC-1399). Base: dev 9049f8c26

Stem: `cursor-bundle-c3a` (brief `docs/governance/briefs/cursor-bundle-c3a.md` (new); report `docs/governance/reports/cursor-bundle-c3a.report.md` (new)). Tier A (nine browser-callable database functions on the feed, saved-ads, save, report and count paths; the executors' guard; CI). FLAGS: no-new-string, no-package-change, no-agents-change. One MIGRATION STOP (rule 30). NO PLANNING STOP (card A5): the census and the designs below are the supervisor's, read on dev 9049f8c26 and on both databases on 30 Nov (00:0x New York); STEP 1 confirms them in the stop report.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

THE ORDER (DEC-529, the operator's word of 29 Nov 23:51 New York, "start cursor last lane"): this is Cursor's last lane, in two turns because a package change is its own turn (rule 13): C3a (this brief) and then C3b, the package turn (picomatch before DEC-495's exception ends on 2026-12-11, the unused packages, INC-1128, the installable app's package), on a brief of its own. Its content is fixed; a finding beyond it goes in §13 and joins the build only if it is a security hole, a data loss or a block on this lane. Lovable L5 builds on `lovable/next` beside it; this lane touches none of L5's files (L5's are the admin features, the shell, the shared jobs reader, the locales, the conformance censuses it names and the crawl's page table; none is named here).

PREVENTION (G70): the four items are each one problem's recorded prevention. INC-1404 — C2b's Part E named the visible-ad rule's consumers by one pattern, so nine bodies kept their own copy (C2b's census found and allowlisted them until 2026-12-31). INC-1402 — the nightly's status file is written by its e2e job alone, so a failed parity job never reached it. INC-1399 — a migration proof passed on the throwaway stack and on ethio-staging and would have refused on ethio-prod, whose reference rows differ. DEC-527 — Cursor runs in Run Everything on the operator's computer, so rule 50's never-run list rests on the model alone · Repository: this lane · Instructions: none · Cursor rules: rule 50 gains one sentence naming the hook · Knowledge: not needed.

PART A. THE NINE BODIES CALL THE ONE RULE (INC-1404)
THE SYSTEM (G0)
CONCERN: which ads a visitor may see is decided by one function, `listing_is_public(status, sold_at, cutoff)`, everywhere; no body writes the rule itself.
MECHANISM: `public.listing_is_public(p_status text, p_sold_at timestamptz, p_cutoff timestamptz)`, IMMUTABLE, inlined (C2b file 6, `supabase/migrations/20261129145500_8ba4aab4-3af1-4696-9d7e-d4fb7ff5418f.sql`); every caller passes exactly `(SELECT public.sold_cutoff())` (DEC-526).
CONSUMERS (the nine of `scripts/conformance/fk-index-allowlist.txt`, lines keyed `function#<name>`, each a body that writes the rule with the cut-off read once per statement; live bodies identical on ethio-prod and ethio-staging, read 30 Nov):
  - `count_listing_share(p_public_id text, p_channel text, p_rate_key text, p_viewer uuid)` — live body md5 `af8a433d180156fb4eb45d02369be566`
  - `count_listing_view(p_public_id text, p_rate_key text, p_viewer uuid)` — live body md5 `432c3665cdf402bfb0edaf348bb2a355`
  - `feed_index_check(p_listing_id uuid)` — live body md5 `772605d310a61f5e12cf5f63e44ddfdc`
  - `feed_index_refresh(p_listing_id uuid)` — live body md5 `d71a39b4aecdd5a704e8dd5301909c62`
  - `feed_page(p_category_id uuid, p_location_id uuid, p_after jsonb, p_size integer)` — live body md5 `bc4b807a5b7b7f6f2071e1fbbeefa290`
  - `my_saved_listings(p_after jsonb, p_size integer)` — live body md5 `7438ae1a723e2f599ba4affe37607886`
  - `report_listing(p_public_id text, p_reason text, p_note text)` — live body md5 `1e0a8f1732a9b5c566e4221853a21a0f`
  - `save_listing(p_public_id text)` — live body md5 `e3b54b0714f2d2f53d33c8265f044b4d`
  - `seller_feed_page(p_seller_key text, p_after jsonb, p_size integer)` — live body md5 `bfe9bff9b71e099c830d8c8cc6aa812c`
COVERED HERE: each of the nine is redeclared WHOLE from its live definition (rule 30: the latest migration file that declares it, found by its body md5 above; the body byte for byte the old one apart from the named change; `CREATE OR REPLACE`, no DROP, every header attribute kept: SECURITY DEFINER, `SET search_path = public`, its volatility), the rule's own predicate replaced by `public.listing_is_public(<the row's status>, <the row's sold_at>, (SELECT public.sold_cutoff()))` and nothing else; each body's pre-check reads the live md5 above and its post-check the new one (THE CARRIER LAW: both sides chr(13)-stripped). Each `function#<name>` line of `scripts/conformance/fk-index-allowlist.txt` goes in the same landing; CF-FK-INDEX-3 then finds none.
CONFORMANCE GUARD: `scripts/conformance/fk-index.test.ts` CF-FK-INDEX-3 (a body outside `listing_is_public` that writes the rule) and CF-FK-INDEX-4 (every caller passes exactly `(SELECT public.sold_cutoff())`), unchanged; their allowlist shrinks by the nine lines.
EXCEPTIONS: none.
FIVE LENSES — security: the same rows stay visible; each body keeps its door gate and grants (REVOKE/GRANT restated in the file's closers) · performance: `feed_page`, `seller_feed_page` and `my_saved_listings` are list readers: the proof shows each one's plan before and after on scratch rows (index named, the cut-off as one InitPlan, rule 30's "list RPCs ship index + EXPLAIN") · failure modes: a body whose live md5 differs from the table refuses its own pre-check, and the file stops · consistency: one rule, ten callers · future growth: a change to the rule is one function.
FORWARD-SCAN: L5's readiness page reads markets, not ads; no later REQ adds a visible-ad reader outside these. REGISTER: the existing row "`listing_is_public(status, sold_at, cutoff)`: the one visible-ad rule" — its exceptions become none.

PART B. CURSOR'S COMMAND HOOK REFUSES EVERY COMMAND RULE 50 FORBIDS
THE SYSTEM (G0)
CONCERN: a command `.cursor/rules/50-security.mdc` §"What you may never run" forbids never runs on the operator's computer, whatever the run mode.
MECHANISM: the fail-closed `beforeShellExecution` hook (`.cursor/hooks.json`) and its one judge, `judgeCommand` in `.cursor/hooks/refuse-env-print.ts` :367 (segments split by `judgeText` :350, each judged by `judgeSegment` :280). Cursor enforces a hook's `deny` in every run mode, Run Everything included (Cursor staff, forum thread "beforeShellExecution hook returning ask is ignored in Auto-review mode", 5 Oct 2026).
COVERED HERE: `judgeCommand` gains one refusal rule per family of rule 50's list, each judged per segment as the environment forms are. The file keeps its name, so `.cursor/hooks.json` and the caller `scripts/conformance/wired.test.ts` names stay; its header comment says what it now judges. The families:
- git push whose destination is not a `cursor/…` branch named in the command (rule 00's form `git push -u origin cursor/<stem>` passes; `git push`, `git push origin HEAD`, `git push origin dev` and `HEAD:main` refuse), and any push with `--force`, `-f`, `--force-with-lease`, `--force-if-includes`, a `+` refspec, `--delete`, `-d`, a `:<ref>` refspec, `--mirror`, `--all` or `--tags`;
- git rebase, pull, cherry-pick, `reset --hard`, `commit --amend` (the hook cannot know whether the commit was pushed; your census says whether any rule uses amend), any merge but `merge --ff-only origin/cursor/…`, `branch -d`, `-D` or `--delete`, `tag -d` or `--delete`, and `git -c` or `git -C`;
- gh: `pr merge`, `pr close`, `pr review`, `api` with a writing method (`-X` or `--method` other than GET, or a field flag `-f`, `-F`, `--field`, `--raw-field`, `--input`), `secret`, `workflow`, `repo`, `release`, `run cancel`, `run delete`; `pr create`, `pr edit`, `pr ready`, `pr comment`, `pr checks`, `pr view`, `run view`, `run list`, `run watch` and `run rerun <id> --failed` pass;
- `supabase`, `psql`, `pg_dump`, and a `postgres://` or `postgresql://` address; `bun run db:proof` passes;
- `bun add`, `bun remove`, `bun update`, `bun install <name>`, `npm install <name>`, `npm i <name>`, `npm uninstall`, `npm update`, `yarn add`, `pnpm add`; a plain `bun install` passes;
- `rm -rf` (or `-fr`, `-r -f`) outside build output (`dist`, `.output`, `coverage`, `test-results`, `playwright-report`, `node_modules/.cache` and a path under `/tmp`); your census names any other folder a rule or script tells you to clear;
- `curl`, `wget`, a pipe into `sh` or `bash`, `bash -c`, `sh -c`, `zsh -c`, `python -c`, `python3 -c`, `node -e`, `eval`;
- `playwright test` directly, plain or through `npx` or `bunx` (`bun run e2e:local` and `bunx playwright install chromium` pass);
- `claude`.
Every allowed twin named above passes; the project's scripts run as named (`bun run checks`, `bun run e2e:local`, `bun run db:proof`) pass, because the hook judges the command typed, not what a script runs.
CONFORMANCE GUARD: `scripts/conformance/env-print-hook.test.ts` — its REFUSED and ALLOWED tables gain one row per form above (refused) and per twin (allowed); the existing CF-ENVHOOK tests keep every assertion byte for byte; CF-ENVHOOK-7 (new): every family's refusal message names rule 50 and repeats no command text, the form CF-ENVHOOK-3 asserts for the environment rules.
EXCEPTIONS: none.
FIVE LENSES — security: rule 50's list is enforced by the hook in every run mode, not by the model alone · performance: one text judgement per command, under the hook's 10 s timeout · failure modes: fail-closed: a crash, a timeout or no answer refuses the command · consistency: one judge for every refused command · future growth: a new forbidden form is one row and one rule.

PART C. THE NIGHTLY'S STATUS NAMES EVERY JOB (INC-1402)
THE SYSTEM (G0)
CONCERN: a scheduled workflow's status file states the conclusion of every job of its run, so a failed job is never read as green.
MECHANISM: the status write of `.github/workflows/nightly-e2e.yml` (its line 268, inside the e2e job) and the parity job beside it (its line 305, `cloudflare-parity-smoke`, which writes nothing to the status).
COVERED HERE: the status file is written by a final job that needs every other job of the run (`needs:` all, `if: always()`), from each job's own result, with a line per job and the parity job's failure body (its log's error lines, counts only for scanner output) in `nightly-last-failure.md`; the run's conclusion is SUCCESS only when every job succeeded. `actionlint -shellcheck= -pyflakes=` on the file.
CONFORMANCE GUARD: the census names the existing test that reads the nightly workflow (rg `nightly-e2e.yml` across `scripts/`); it gains one assertion: the status writer needs every job of the workflow. If no test reads the workflow, add one under `scripts/conformance/` with its caller in `wired.test.ts`.
EXCEPTIONS: none.
FIVE LENSES — security: no secret reaches the status file · performance: one small job · failure modes: the writer runs even when a job fails or is cancelled · consistency: the status file states what the run's page states · future growth: a new job is in the list by `needs`.

PART D. DB:PROOF'S PRODUCTION-SHAPED PASS (INC-1399)
THE SYSTEM (G0)
CONCERN: a migration proof that passes on the throwaway stack passes on ethio-prod's reference rows too.
MECHANISM: `bun run db:proof` (`scripts/db-proof.sh`, with `scripts/ci/local-backend-db.sh`).
COVERED HERE: `db:proof` runs the turn's files twice on a fresh stack: as today, and again after planting the reference rows production holds and the throwaway stack lacks — a published global terms, privacy and publishing version, and every pause switch touched once (its `since` and `changed_by` written) — each planted by the same SQL the app's doors write, never a real row. Both passes print their last line; the stop report pastes both.
CONFORMANCE GUARD: `scripts/conformance/db-proof.test.ts` (the existing test of `scripts/db-proof.sh`) gains the second pass's assertion.
EXCEPTIONS: none.
FIVE LENSES — security: scratch rows only, on the throwaway stack · performance: one more apply of the turn's files · failure modes: a proof that depends on an absent row fails locally, before any apply · consistency: the stack is judged as production is shaped · future growth: a new production-only fact is one more planted row.

SCOPE, by area (the census narrows it to files; each source file's own tests included): `supabase/migrations/` (this lane's one file); `scripts/conformance/fk-index-allowlist.txt` (the nine lines removed); `scripts/conformance/` (the tests Parts C and D name, `wired.test.ts`); `.cursor/hooks/refuse-env-print.ts` with `scripts/conformance/env-print-hook.test.ts`; `.cursor/rules/50-security.mdc` (one sentence after the never-run list: "The `beforeShellExecution` hook (`.cursor/hooks/refuse-env-print.ts`) refuses these commands in every run mode; a refusal is final."); `.github/workflows/nightly-e2e.yml`; the `db:proof` script and its local-backend helper under `scripts/ci/` (Part D names both), with `scripts/conformance/db-proof.test.ts`; the generated client types under `src/integrations/supabase/` only if a signature changes (none expected; by the supervisor's patch only); `docs/governance/mechanisms.md` (the hook's row); the records files of the standing allowance. Never `.claude/`, `CLAUDE.md`, `AGENTS.md`, `package.json`, `bun.lock`, any screen, any of L5's files.

THE TURN, IN THIS ORDER
STEP 0 — on the lane: fetch, `git switch -c cursor/bundle-c3a origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c3a.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-bundle-c3a.md (Cursor's last lane, turn 1). Previous: ` + the line as it stands after "The brief in force: ". Remove from `scripts/conformance/briefs-allowlist.txt` (read by `scripts/conformance/briefs.test.ts`) every line keyed to a brief other than this one. Run `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c3a.md --root .` and paste its output. Commit `cursor-bundle-c3a: task saved`.
STEP 1 — THE CENSUS (no stop; it goes in the stop report of STEP 3). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — Part A: every function body and policy that writes the visible-ad rule, by definition (`rg -n "sold_cutoff" supabase/migrations` and the bodies it finds, at their latest declaration), against the nine; Part B: every rule-50 form, read in `.cursor/rules/50-security.mdc` and rule 00 §Git; Part C: every job of `.github/workflows/nightly-e2e.yml`; Part D: every reference row production holds that the throwaway stack lacks and a proof reads (read `scripts/migration-real-row-allowlist.txt` and rule 30's park rule).
<!-- CENSUS-ITEM: definition -->
- definition — the consumers by each concern's definition, not by a COUNT; the difference listed.
<!-- CENSUS-ITEM: tests -->
- tests — each consumer's own tests: the route and e2e tests of the nine functions' callers (`rg -n "feed_page|seller_feed_page|my_saved_listings|save_listing|report_listing|count_listing_view|count_listing_share|feed_index_check|feed_index_refresh" src e2e`), each marked affected | not affected (the same rows answer).
<!-- CENSUS-ITEM: lists -->
- lists — `scripts/conformance/fk-index-allowlist.txt`; the hook's REFUSED and ALLOWED tables; `scripts/conformance/wired.test.ts`; `scripts/doors/manifest.txt` (unchanged: no door's gate, dial or grant changes).
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — readers of each refusal sentence the hook gains or changes, and of the nightly status file's lines (`rg -F` of each across `src/`, `e2e/`, `scripts/` and `.github/`).
<!-- CENSUS-ITEM: second-readers -->
- second-readers — the CI Status Reporter and any script that reads `nightly-status.md` (rg across `scripts/` and `.github/`).
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — CENSUS-ITEM chunk-graph: not applicable — no browser code changes.
<!-- CENSUS-ITEM: environments -->
- environments — the database (both projects, by the supervisor's apply); Cursor on the operator's computer (the hook); CI (the nightly, the component tests).
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — `listing_is_public` (C2b file 6); `judgeCommand` in `.cursor/hooks/refuse-env-print.ts` (line 367); the nightly's status step (line 268); `scripts/db-proof.sh`.
<!-- CENSUS-ITEM: first-download -->
- first-download — CENSUS-ITEM first-download: not applicable — no page changes.
<!-- CENSUS-ITEM: premises -->
- premises — every premise above you find wrong.
  - SOURCE: the nine live md5 read by the supervisor on ethio-prod and ethio-staging, 30 Nov (equal); C2b's report §6 and §13 (the nine names); `scripts/conformance/fk-index-allowlist.txt` lines keyed `function#`.
  - SOURCE: INC-1402's record (the nightly of 29 Nov 16:35 UTC, run 46284857268, concluded failure while its status file said SUCCESS).
  - SOURCE: INC-1399's record (file 1's proof against ethio-prod's published publishing statement and touched pause switches).
  - OPEN: whether any of the nine predicates differs from the rule in a way the same rows would not answer (a body that also admits `held` or a seller's own ads): name it, and keep that extra condition beside the call.
  - CONTROL: the nine redeclarations change no answer; the proof's before/after row sets on scratch ads are the control. The hook's refused rows each have an allowed twin as a positive control. SOURCE: the proof block of STEP 2 and `scripts/conformance/env-print-hook.test.ts`.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — every refusal the nine functions can answer, unchanged; `listing_is_public` refuses nothing.
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — the failure crawl's reads of the feed and saved pages (unchanged reads, same doors); the per-address dials of `count_listing_view` and `count_listing_share` (unchanged).
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — CENSUS-ITEM gate-reach: not applicable — no gate is added or changed.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — CENSUS-ITEM user-cases: not applicable — no route or component changes.
<!-- CENSUS-ITEM: queued -->
- queued — `rg "INC-1404|INC-1402|INC-1399|DEC-527"` across docs/governance/briefs, docs/governance/reports and roadmap.md; each item built here | left.
STEP 2 — Part A's one migration file (the mark: above `20261130000000`, C2b's last, and above the ledger's newest when you commit; rule 30's form): the nine redeclarations in the order the census gives (a callee before its caller), each with its md5 pre-check and post-check; one proof block on scratch rows (a scratch market through `seedCountry`'s SQL form, scratch ads active, sold inside and outside the cut-off, held): each function's answer before and after equal, and the three list readers' plans showing their index. `bun run db:proof --fresh` (both passes once Part D lands; the first pass now); `bash scripts/check-migrations.sh`; the nine allowlist lines removed; commit `cursor-bundle-c3a part A: the nine bodies call listing_is_public`.
STEP 3 — the MIGRATION STOP: `docs/governance/reports/cursor-bundle-c3a.stop-1.md` (new) with the census of STEP 1, the file's name, sha256, mark, the nine objects with old and new md5, the proofs and its `apply <fragment> → expect mark <MARK>` line, and `db:proof`'s last line; commit, push once, STOP. The supervisor applies on ethio-staging, reads back and answers `continue`.
STEP 4 — after `continue`: Part B, its tests, commit `cursor-bundle-c3a part B: the command hook refuses rule 50's list`; Part C, its test, commit `cursor-bundle-c3a part C: the nightly's status names every job`; Part D, its test, and `bun run db:proof --fresh` showing both passes on this lane's file, commit `cursor-bundle-c3a part D: db:proof's production-shaped pass`.
STEP 5 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks`; the browser tests of the nine functions' callers by `--grep` (the ids the tests item names); `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c3a.md --at <STEP 0's commit>`. Then the self-review (rule 80).
STEP 6 — ONE push after the checks and the self-review; `gh pr checks <number> --watch --interval 60`; no comment or other write on GitHub beyond rule 00's own (rule 50: `gh` is for reading CI).
STEP 7 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: a redeclared line's exact wording the rules already fix (rule 30); a test's placement; an allowed twin a rule or script names that the hook's families would refuse (allowed, and named) — each under §10 with its law.

RECORDS: INC-1404 FIXED (the nine bodies call `listing_is_public`; the allowlist's `function#` lines removed). INC-1402 FIXED (the nightly's status names every job). INC-1399 FIXED (db:proof's production-shaped pass). "DEC-527 (the operator's word, 2026-11-29 18:1x New York; its branch-check part superseded by DEC-529) — Cursor's beforeShellExecution hook refuses every command rule 50 forbids, because Cursor runs in Run Everything on the operator's computer." Changelog line: "C3a — the visible-ad rule called by every body; the command hook enforces rule 50; the nightly states every job; db:proof proves against production's shape."

TOLERANCES (G60), by defect: a red whose failure names a path this turn changed is a STOP; another red is named under Limits and CI judges; a proof that depends on a real row is a STOP (G27).

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: the hook is proven by its table and by running the hook file on stdin as Cursor runs it; a live refusal inside Cursor is the operator's to see. The nightly's new status is proven by its next scheduled run.

CHECKED (cursor task, base dev 9049f8c26): `bun scripts/brief/check-go.ts` on this text at 9049f8c26 — [check-go] no finding; my list checks (task-lists.py) pass; routing (my route.py): every file of the lane forces Cursor, none is Lovable's; the nine live body md5 read on ethio-prod and ethio-staging on 30 Nov, equal; the hook's, the nightly's and the proof script's cited lines read at 9049f8c26.
