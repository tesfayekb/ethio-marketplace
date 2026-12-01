STOP — cursor-bundle-c9 part A: the census finds a secret-named variable in a command's arguments that this lane cannot move
DONE: parts none; steps 0 (brief saved, sha256 5e682db88954ed7ee5fd2e504d6dde8d33586f48a25640aa0ab6d57dae3a4a31 equal to the carrier's `expected.txt`; roadmap line 3; commit `15feec642`), step 1 begun (Part A's definition census; INC-1425's cause)
LEFT: parts A, B; steps 1 (rest), 2, 3, 4, 5
CI: not yet run for this branch. Newest completed run on dev (`ci-status.md`): commit `eb259e08f176312ac02e2f15d6b0de88c0fadd2b`, FAILURE, `dependency-audit` (cross-spawn >=7.0.0 <7.1.0): the earlier turn's red, fixed by C8 (pull request #154, merged as `0a8bf76c0`); the run on `0a8bf76c0` was still in progress when I read it.
FILES:
bun.lock
docs/features/dependency-audit.md
docs/governance/briefs/cursor-bundle-c8-ruling-1.md
docs/governance/briefs/cursor-bundle-c8.md
docs/governance/briefs/cursor-bundle-c9.md
docs/governance/reports/cursor-bundle-c8.report.md
docs/governance/reports/cursor-bundle-c8.stop-1.md
roadmap.md
(all but `docs/governance/briefs/cursor-bundle-c9.md` and `roadmap.md` are C8's, already on dev: the lane starts from `origin/dev` `0a8bf76c0`, not the brief's base `eb259e08f`; the difference touches no file of this lane's scope.)

THE CONFLICT. The brief, Part A, EXCEPTIONS: "none expected; a place the census finds that cannot move is a STOP naming it." Rule 00 §Scope: a file outside scope is a STOP naming the file and why. Rule 50: `.github/workflows/**` is changed only when SCOPE names it; this brief's SCOPE does not.

The census, Part A (1), over every script of `package.json`, every shell file under `scripts/` (28 files) and every `run:` block of `.github/workflows/` (names ending in KEY, TOKEN, SECRET or PASSWORD, expanded by the shell), read at `0a8bf76c0`:

1. `package.json:24` (`e2e:local`): `VITE_SUPABASE_PUBLISHABLE_KEY=`, `SUPABASE_PUBLISHABLE_KEY=` (twice each, from `$E2E_SUPABASE_PUBLISHABLE_KEY`) and `SUPABASE_SERVICE_ROLE_KEY=$E2E_SUPABASE_SERVICE_ROLE_KEY`, written as `NAME=$VALUE` words of two `env` commands. In scope: the launcher moves it (Part A (2)).
2. `.github/workflows/ci.yml:890` and `.github/workflows/ci-status-report.yml:269`: `if ! test -n "$PROMOTE_TOKEN"; then`. A set test by the shell's own `test`; it spawns no process. The hook already lets this one form pass (`isSetTest`); the census would pass the same form.
3. `.github/workflows/local-backend-proof.yml:1274`: `printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0`. `printf` is a shell builtin: the token is never part of a process's command line. The census would pass builtins that start no process; this is the one hit.
4. `.github/workflows/local-backend-proof.yml:705` (the S5 live check): `curl -sk --max-time 20 … -H "apikey: $E2E_SUPABASE_PUBLISHABLE_KEY" …`. `curl` is an outside process: the temporary backend's publishable-tier key is part of its command line for the length of the call. This is the one place that cannot move inside this lane's scope: moving it means editing `.github/workflows/local-backend-proof.yml`, a file the brief's SCOPE does not name.
5. `scripts/ci/lovable-branch-guard.sh:482,484,533,534`: `$key`, a loop variable holding a JSON key name. Not a secret; the census matches names written in upper case (the environment convention), so this passes without a line. A lower-case variable that held a secret would not be seen: a limit the report will state.

No other hit of the shell form `$NAME` in `package.json`, the 28 shell files or the workflows. NOT YET READ: the 13 `${{ secrets.* }}` occurrences in the workflows (counted by a search, not read one by one; whether any sits inside a `run:` block rather than an `env:` entry is for the census proper, after your answer).

Also found, not a stop: INC-1425's cause is read and reproduced by a probe file under `/tmp/ethio-scratch/cursor-bundle-c9/hookprobe.ts` (the operator's to remove). The line of C8's report §10 is refused with rule `package-change`: `judgePackageManager` (`.cursor/hooks/judge-packages.ts`) is handed the arguments with their redirect words in them, and `2>&1` (or `> /tmp/o`) counts as a package operand of `bun install --frozen-lockfile`. The bare command, with a pipe or with `;`, passes. The fix is in the hook's own scope: strip redirects before the judge reads operands; an install that names a package, `add`, `remove` and `update` stay refused. Nothing is changed yet.

THE QUESTION. Which of these rules, for item 4:
1. WIDEN SCOPE by one file: add `.github/workflows/local-backend-proof.yml` (only the S5 live check at line 705: the key handed to `curl` through its standard input as a header file, `-H @-` or `-K -`, so no value is in an argument), and the census then has no exception; the file carries the actionlint check (`actionlint -shellcheck= -pyflakes=`).
2. ALLOW IT as one line of `scripts/conformance/secret-args-allowlist.txt` (`key | reason | until`; a standing allowance of rule 00 §Scope, the lane's own new allowlist), the reason naming the throwaway backend's publishable-tier key and the runner's own process table, `until` the INC that moves it in a workflow lane.
3. Other.

My recommendation: 1 (the brief's own intent is that no secret-named expansion remains; the change is one line in a non-gating workflow, and the census stays free of exceptions). Items 2 and 3 of the census list above need no ruling: I would pass the set test and builtins that start no process, and say so under §10.
