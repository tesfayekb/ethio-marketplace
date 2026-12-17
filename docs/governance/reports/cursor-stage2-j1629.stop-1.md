MIGRATION — cursor-stage2-j1629 part 1(a)/(b): a job out of tries at the first judge goes to the second judge (screening_spent_stage; screening_claim and screening_test_claim)
DONE: STEP 1 (the census; its core is below, the whole of it goes into the report), STEP 2 (the one migration file with its proofs, and the feature guide); 1(b) is proven inside the same file (proof (a), (d))
LEFT: STEP 3 (1(c): `RULES_CONSTANT` + 1 and `scripts/conformance/screening-rules-hash.txt`, its own commit), STEP 4 (the gate, `check-go.ts … --at 65a4d4e04`, the self-review again on the final tree, `gh pr ready`, the one push, CI), STEP 5 (the report)
CI: base `65a4d4e04` — origin/dev is still that commit, and `ci-evidence`'s root `ci-status.md` names it (two-step check holds):
    # CI Status (auto-generated — do not edit by hand)
    - Commit: `65a4d4e040a23f154daa788389d1d05792a31cf4` (short `65a4d4e`)
    - Conclusion: **SUCCESS**
    - Completed (UTC): 2026-12-16T04:01:56Z
    - Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49713238304
  This branch: not yet run (nothing is pushed before this stop).
FILES:
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-j1629.md
roadmap.md
supabase/migrations/20261216081500_d293f92d-3c65-4c4b-853b-ac7dc6ee6461.sql
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on ccc3901 · tree 0db633afb0b1a1d1e6b3b2129773db9c9d4f6680

## The file

- name: `supabase/migrations/20261216081500_d293f92d-3c65-4c4b-853b-ac7dc6ee6461.sql` (68,481 bytes; `-- e2e-areas: admin-screening`)
- sha256: `29af4c81627e40937facca7aaa5f2ee07b18e9d979e72714ac5f55c7f81545f5`
- declared mark: `20261216100000` (the commit hour, rounded up, plus one hour; above the ledger's newest `20261215100300` and above the file's own stamp `20261216081500`); the file's last statement is `INSERT INTO public.migration_marks (version) VALUES ('20261216100000') ON CONFLICT DO NOTHING;`
- creates: `public.screening_spent_stage(text)` — `LANGUAGE sql IMMUTABLE`, `SET search_path = public`, the one answer to "what does an out-of-tries job do": `first` → `second`, every other stage → NULL (it ends as today). `REVOKE ALL … FROM PUBLIC, anon, authenticated`; `GRANT EXECUTE … TO service_role`.
- redeclares whole, from the live definitions (argument lists, flags, comments and grants restated as live): `public.screening_claim(integer,text,uuid,uuid)` (live md5 `57deffbec78da29f66c34763497fd927` → `be6c956c686b60e528a06a658c16841e`) and `public.screening_test_claim(integer,text,uuid)` (live md5 `7e2a4045d6eecc97c8ae8188b1206f4a` → `006ca3436976dbd959c6203a4c72112e`). The pre-check reads both live md5s and the previous mark; the post-check reads both new md5s and shows, by taking the named lines out of each new body, that nothing else moved: each body returns to its live md5. The whole difference per door (read with `diff` of the live body and the new body): one declared variable `v_spent text`, and the out-of-tries branch.
- the change in the doors, as the brief words it: a job (or test item) out of `tries.max` at stage `first` is set `state = 'queued'`, `stage = 'second'`, `tries = 0`, `forced_second = true`, its claim token and lease cleared (`claimed_at` cleared on the live door, as for every queued job; `heartbeat_at = now()` on the test door, as at every write there), `last_failure` untouched. The live door does not mark it `failed`; the test door does not close it undecided and does not call `screening_test_close` for it. At every other stage the branch is the old text, byte for byte (live: `failed` / `failed`; test: `done` / `undecided` + `screening_test_close`). Both doors ask `screening_spent_stage(v_job.stage)` / `(v_item.stage)`; neither names a stage itself.
- proofs (one `DO $proof$`, scratch market XZ / currency XTS / language `q…` under a sentinel rollback; the K4 exception is named in the header; site dials parked as DEC-350; a scratch `tries.max` row copied from the site row and a pinned `auto_decide.listing` = 0 row, so no expectation is a real row's value; aimed claims `p_job` / `p_set` so no real job or item is touched):
  - (o) the function exists, is closed to PUBLIC / anon / authenticated and open to service_role; the two doors call it and no other function does (a text census over `pg_proc`);
  - (s) the function's answer for all five stages a job holds (`rules`, `first`, `second`, `appeal`, `apply`);
  - (a) live: a job spent at `first` (tries = `tries.max`) is claimed through the real door → stage `second`, tries 0, `forced_second` true, `last_failure` kept, no lease, no token, state `queued`, not `failed`; the next real claim takes it; a `second` pass with NO first pass is recorded through `screening_record`, decided by `screening_route_core('second', …)` and applied by `screening_apply` — no refusal anywhere (this is 1(b));
  - (b) live: the moved job spent again at `second` ends `failed` / `failed` (no job moves twice);
  - (c) live: a job out of tries at each of the other four stages ends `failed` as before;
  - (d) test: an item spent at `first` is moved the same way, no decision, no claim; the next claim takes it; its recorded `second` pass decides it; the run's close counts it by that decision;
  - (e) test: items spent at `second`, `rules` and `apply` end `done` / `undecided`, stage and tries kept, as before.
- red-first (rule 20, this migration's form): the same file with the two doors' live branch put back, run through `db:proof`: it stops at `proof (a): a job spent at the first judge is not queued at the second (state failed, outcome failed, stage first, tries 3)`; with the live door left as the new text and only the test door put back, it stops at `proof (d): a test item spent at first is not queued at second (state done, stage first, tries 3, decision undecided)`. Both runs are in `/tmp/ethio-scratch/cursor-stage2-j1629/` (`red-run.txt`, `red-d-run.txt`).
- guard lines (`bash scripts/check-migrations.sh` on the final file, exit 0):
  - `Self-marking guard OK (floor 20260817054246).`
  - `Real-row proof guard OK (floor 20261007000000).`
  - `Spanning-literal guard OK (floor 20261109000000).`
  - `Raw-md5 guard OK (floor 20261205090000).`
  - `Random-text guard OK (floor 20261115000000).`
  - `Migration guard OK.`
- pre-stop scan: 8 of 8, d293f92d (points 1–3 and 6 by the clean `db:proof` apply on both passes; 4: the `tries.max` and `auto_decide.listing` rows are scratch rows; 5: one draw `v_hex`, every other code derived from it, the two `gen_random_uuid()` keys are ids, never codes; 7: every compared body is `replace(…, chr(13), '')`-stripped on both sides and the spanning-literal guard is OK; 8: `bunx vitest run $(rg -l "supabase/migrations" scripts/conformance --glob "*.test.ts") --maxWorkers=2` → 13 files, 126 tests passed, run again on the final file)
- `bun run db:proof --fresh`, last line, final tree:
  `db:proof PASS (production-shaped) — applied 682/682, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (152 write doors), CLI 2.120.0, cold, 107 s`
- also green on this tree: `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2` (205 files). Not run yet, by the brief's order: `bun run checks`, `check-go.ts`, the browser runs (STEP 4).

## What the supervisor should read before "continue"

1. Same call or next (the brief's DECIDE-AND-NAME): the moved job is claimable by the NEXT claim. The claim door walks a fixed `FOR … IN SELECT … LIMIT p_limit` list, so a job moved inside the walk is not seen again in the same call, and a round whose only due job was the spent one answers an empty claim; the worker stops its round on an empty claim, so the second judge reads that job in the next worker round. Reason for the choice: every claim-time check (the item still waits, the appeal is open, the fingerprint) then runs on the real claim of the moved job, and the doors' text differs from live by the named lines only. The cost is one worker round of delay for such a job; e2e `SJB-4` (`e2e/screening-judge.spec.ts:186`, a loop of at most 12 worker turns that fails every judge call, now three failed tries at `first`, the move, three at `second`, the end) and `SJA-12` (`:309`) end as they do today by my reading of the specs; their browser runs are STEP 4's, none has run yet. A same-call variant would re-select inside the loop; I did not build it. Say so in the ruling if you want it.
2. The route core answers every clean `second` pass as `{decision: pass, reading: disagreement}` (`supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql:236-239`), because until now the second judge was reached only after a first answer that sent the ad on. A moved job's clean second pass therefore carries a `disagreement` reading although no first judge answered (proof (a) records exactly this, and `screening_route_core` decides it with no refusal — this is 1(b)). The brief did not ask for a change and the reading is the core's one rule, so it is raised as a finding (G64) for the report's section 13, not touched.
3. File size: the file is 68,481 bytes, well over the 25 KB the migration rules lean on, in ONE file as the brief says; the two doors are redeclared whole (7–8 KB each) and the proofs carry the real doors end to end (a live and a test fixture each).

## The census (core; the whole census goes into the report's section 4)

- the out-of-tries branch exists once per queue, in the live definitions only: `20261210064600_e23516a3-….sql` (`screening_claim`, the branch at its line 334) and `20261212200244_41bae0ed-….sql` (`screening_test_claim`, line 140). Both are redeclared by this file. The older declarations of the same two doors (`20261203150200:142`, `20261206150543:75`, `20261207075510:101`, `20261208025000:103`, `20261208140200:106`, `20261209050300:109`, `20261210064700:289`) are superseded history; nothing reads them.
- `rg "tries\.max|tries >="` across `src/`, `supabase/migrations/`, `e2e/`, `scripts/`: 73 hits (27 migrations, 31 in `src/` — the dial's editor and its readers —, 11 in `e2e/`, 4 in `scripts/`). Behavioural consumers of the out-of-tries outcome: `e2e/screening-judge.spec.ts` `SJB-4` and `SJA-12` (unchanged in outcome), `e2e/screening-test-sets.spec.ts` `SPT-1` (unaffected).
- sibling with the same concern (K2), not this brief's queue: the ad-translation job at `supabase/migrations/20261211062400_feab926b-….sql:201` ends its job with `v_tries >= 3` — a literal that does not read the `tries.max` dial. Reported, not touched.
- `WORKER_FUNCTIONS` (the e2e SCP-2 list of worker doors) is not extended: no door is added, `screening_spent_stage` is called only by the two doors and is not a worker door. Reported (K2).

## Departures so far (the report's section 10 will carry them)

- Roadmap line 3 names this brief first and keeps the prior line after "Previous:", as the earlier lanes did.
- K3: the new mechanism's guard is this migration's own proofs ((o) is the census that the function is asked by the two doors and no other function), as the brief's register row says ("the migration's proofs"); no new `scripts/conformance` census is added.
- MINOR (self-review): the "as today" outcomes (c) and (e) were shown green on the new file; they were not shown red on a mutated body (the red-first runs above prove (a) and (d), the changed behaviour).

## Apply pairing (the operator applies nothing; the supervisor's step after merge)

apply d293f92d → expect mark 20261216100000

The pull request's `e2e-preflight` reports "STAGING BEHIND: apply d293f92d" until ethio-staging holds mark `20261216100000` — expected after this stop, not a defect of the branch.
