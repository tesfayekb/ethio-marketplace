# The Claude Code executor — rulebook, guard rails and landing door (DEC-255)

Since 2026-10-25 a Claude Code session can be the executor of this repository, beside Lovable's agent.
The supervisor writes each brief and ruling and verifies the work from a fresh clone; the operator
starts each session in the Claude app, pastes the brief and relays the rulings (the supervisor's
workspace cannot reach the service that starts cloud sessions), approves scope, approves every
production migration, publishes and walks the site. Lovable keeps the preview, Publish and hosting, and its agent can still work on `dev` on any
day; its rules stay `AGENTS.md` and its project knowledge.

## What the executor reads

- `CLAUDE.md` (root): the mission, the stack, the fifteen laws in short form, the turn in one line;
  it imports `AGENTS.md` and `docs/conventions.md`.
- `.claude/rules/00-executor-protocol.md` … `60-report.md`: the turn, the code laws by concern, the
  test laws (J1–J9 restated), migrations, CI evidence, security, the report. Claude Code loads them at
  session start and again after compaction.
- The standing header (`.claude/hooks/header.ts`): the twelve laws, the brief in force with its
  `BASE`, `FLAGS`, report paths and `SCOPE`, printed on every prompt and at session start.

## The guard rails (code, not instruction)

| Rail          | Hook                                       | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope guard   | `PreToolUse` Edit/Write → `scope-guard.ts` | refuses any path outside the brief's `SCOPE-BEGIN … SCOPE-END` block and the standing allowance; never a generated file or the rails themselves                                                                                                                                                                                                                                                                                                                                                             |
| Bash guard    | `PreToolUse` Bash → `bash-guard.ts`        | refuses hand pushes, history rewrites, database commands, direct browser runs, package changes, secret reads, inline scripts, GitHub writes, and shell writes outside scope — read through quotes, heredocs and the documented bypass spellings                                                                                                                                                                                                                                                             |
| Landing door  | `bun .claude/hooks/land.ts`                | the one way commits reach `dev`: clean tree, `dev` not moved, every landed path in scope, deletions declared, FLAGS held, the report on the last commit, lint → typecheck → unit → i18n maps → build → migration guard → format:check green; then a fast-forward push. A turn that cannot land is parked on `hold/<brief>`, or — when the session's git refuses that branch — on the branch the session started on                                                                                          |
| Stop gate     | `Stop` → `stop-gate.ts`                    | a turn may not end with a dirty tree, unlanded commits or work on a branch other than `dev` (a STOP before Part A's switch, with nothing of the turn anywhere, may end); gives up after three refusals and says so                                                                                                                                                                                                                                                                                          |
| Session setup | `SessionStart` → `session-setup.ts`        | in a cloud session: records the branch the session started on; fetches and brings a stale local `dev` up to `origin/dev` as a fast-forward before the executor can check it out (never forced; a local `dev` with its own commits is named, not touched); prints the SESSION and CI lines after the fetch; `bun install --frozen-lockfile`; and makes sure the browser the harness's guard resolves exists — installing Playwright's Chromium as CI does and checking again, reporting what the check found |
| Post-edit     | `PostToolUse` → `post-edit.ts`             | Prettier and ESLint on the edited file, as advice                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Permissions   | `.claude/settings.json`                    | a second layer under the hooks; web tools off; the production migration tool asks the operator every time                                                                                                                                                                                                                                                                                                                                                                                                   |

Every hook entry that can block carries `onFailure: "block"`: a hook that crashes or times out
refuses rather than lets the action through.

## The brief's machine lines

A brief for the executor carries, inside its fenced block: `BASE: <dev sha>`, `FLAGS:` (any of
`no-migration`, `no-new-string`, `no-package-change`, `no-agents-change`) and a
`SCOPE-BEGIN … SCOPE-END` block of globs. Reports are committed beside it:
`docs/governance/reports/<brief-stem>.stop-<n>.md` at a stop, `<brief-stem>.report.md` at the end.

## Migrations

The executor writes the file and lands it with a MIGRATION stop report. The supervisor applies it on
ethio-staging first and reads back the specific mark; then, on the supervisor's
`apply <fragment> on ethio-prod`, the executor applies it through the `supabase-prod` tool
(`.mcp.json`), which runs only after the operator approves the prompt. `execute_sql` on that server
is denied.

## The proof

`scripts/conformance/executor-hooks.test.ts` (EXH-0…19) runs every hook on planted bad input in
scratch repositories: the bypass spellings, out-of-scope edits and shell writes, unlanded turns,
missing reports, broken flags, undeclared deletions, a red check, `dev` moving under a turn, an origin
that accepts only the session's branch, a stale or diverged local `dev` at session start. EXH-16 runs every command the protocol requires through both
layers — the permission rules of `.claude/settings.json` and the Bash guard — and the forbidden ones
through the rules alone, so a rule that contradicts the protocol fails CI (kit v1.1, INC-882). It
runs in CI's component tests with the rest of `scripts/**/*.test.ts`, with the real git when a sandbox
wraps it (INC-881).

## Cursor's shell hook (cursor bundle C2a, INC-1377)

`.cursor/hooks.json` names one `beforeShellExecution` hook, `.cursor/hooks/refuse-env-print.ts` (`failClosed`): a shell command that would print an environment or a secret is refused before it runs (`env` or `printenv` with no command after them, `export`, `declare` or `typeset` that list, `set` alone, `compgen -v`, `ps` with environment options, a read of a process's `environ`, an expansion of a variable whose name holds KEY, SECRET, TOKEN, PASSWORD or SERVICE_ROLE, a read of `.env`, `.env.*` or `~/.ethio-e2e.env`); the refusal names the rule and never repeats the command's text, and the one expansion that passes is rule 50's own check of whether a value is set (`[ -n "$NAME" ]` as a whole command). `scripts/conformance/env-print-hook.test.ts` (CF-ENVHOOK-1…7) drives the hook from one table of commands refused and allowed. The hook was already on in this checkout when the turn began.

**Rule 50's list (cursor bundle C3a, Part B, DEC-527).** The same hook refuses every family of rule 50's "What you may never run" and of rule 00 §Git, in every run mode (Cursor enforces a hook's `deny` under Run Everything too), each with a fixed message that names rule 50 and repeats nothing of the command: `git-push` (a push whose destination is not a `cursor/…` branch named in the command, `--force`, `-f`, `--force-with-lease`, `--force-if-includes`, a `+` or `:` refspec, `--delete`, `-d`, `--mirror`, `--all`, `--tags`); `git-forbidden` (rebase, pull, cherry-pick, `reset --hard`, `commit --amend`, any merge but `merge --ff-only origin/cursor/…`, branch and tag deletion, tag creation, `checkout`, `restore`, a `switch` that is not `switch -c cursor/… [origin/…]`, `git -c`, `git -C`); `gh-forbidden` (`pr merge`, `pr close`, `pr review`, `api` with a writing method or field flag, `secret`, `workflow`, `repo`, `release`, `run cancel`, `run delete`); `database-client` (`supabase`, `psql`, `pg_dump`, a `postgres://` or `postgresql://` address); `package-change` (`bun add|remove|update`, `bun install <name>`, `npm install <name>`, `npm uninstall|update`, `yarn add`, `pnpm add`); `recursive-delete` (`rm` with a recursive and a forced flag, unless every path is build output or under `/tmp`); `download` (`curl`, `wget`); `code-string` (`bash -c`, `sh -c`, `zsh -c`, `eval`, a pipe into a shell, `python -c`, `python3 -c`, `node -e`, `bun -e`, an interpreter reading its code from stdin); `playwright-direct` (`playwright test`, plain or through `npx`, `bunx`, `bun x`, `pnpm exec`); `claude-program`. The allowed twins pass: `git push -u origin cursor/<stem>`, `git switch -c cursor/<stem> origin/dev`, `git merge --ff-only origin/cursor/<stem>`, `gh pr create|edit|ready|comment|checks|view`, `gh run view|list|watch|rerun <id> --failed`, a reading `gh api`, `bun run db:proof`, a plain `bun install`, `bun run checks`, `bun run e2e:local`, `bunx playwright install chromium`. The hook judges the command typed, never what a named script runs, and cannot know whether a commit was pushed before an amend. In a package turn (DEC-534: the brief in force, roadmap line 3's, has no `no-package-change` flag) `bun add`, `bun remove` and `bun install <name>` pass for the packages that brief writes in backticks and for no other name; `bun update`, any other manager's package form and every package form in any other turn still refuse, and an unreadable roadmap or brief refuses (`scripts/conformance/env-print-hook.test.ts` CF-ENVHOOK-8).

## The lockfile's addresses after a package change (cursor bundle C4, Part D1, INC-1410)

`bun add`, `bun remove` and `bun patch` rewrite `bun.lock` and leave out the registry address of every default-registry entry (Bun elides what it can derive), which CF-LOCK-1 refuses. A package turn (DEC-534: the brief in force has no `no-package-change` flag) runs one committed step after any of the three, before it commits: `bun scripts/restore-lock-addresses.ts` (the base is `HEAD`'s `bun.lock`, read with `git show`; or name a base file and a lock: `bun scripts/restore-lock-addresses.ts <base> <lock>`). Each entry whose address is empty takes the address the base held for the same key and spec, or, for a version the base did not hold, the registry's own spelling `https://registry.npmjs.org/<name>/-/<file>-<version>.tgz`; nothing else in the file changes, and the line it prints says how many entries came from the base, how many were derived and how many bases differed from the registry's spelling (they keep the base's). The step is idempotent. Then `bun install --frozen-lockfile` must leave the lock unchanged and `bunx vitest run scripts/conformance/lockfile-hosts.test.ts` must pass. The parser the step uses (`emptyAddressEntries`) is the one CF-LOCK-1 reads, so a lock the step has not restored fails the census by line (CF-LOCK-3 proves it on a planted Bun-written lock: red before the step, green after). No package script carries it (a package change is its own turn); the hook of rule 50 passes `bun scripts/restore-lock-addresses.ts` like any script file.

### The hook's files and the client record's path (cursor bundle C4, E5)

`.cursor/hooks/refuse-env-print.ts` is the entry only: it reads the event, answers, and re-exports `judgeCommand`, `hookAnswer`, `readPackageTurn` and the two types the tests read. The judgement lives beside it by family, each file naming no more than its own forms: `hook-types.ts` (the verdict, the rule names, a word and a segment), `lex.ts` (the quote-aware splitter), `env-forms.ts` (environment, secret, `ps` and env-file forms), `args.ts` (flag and operand helpers), `judge-git.ts` (push, git, gh), `judge-packages.ts` (the package turn, DEC-534), `judge-programs.ts` (removal, interpreters, playwright, the listed programs), `judge.ts` (the segment, the text, the one pure function) and `answer.ts` (the fixed text of each refusal). The split changed no behaviour: CF-ENVHOOK-1…8 are unchanged, and the old and the new judged the same 716 verdicts over every command string of that test alike. The one mutable name, the package turn the running command is judged under, sits in `judge-packages.ts` and is set by `setCurrentTurn`.

`scripts/client-record.mjs` is the one spelling of the client's chunk-module record (`dist/.chunk-modules.json`): `scripts/check-bundle-size.mjs` and `scripts/bundle-closure.mjs` (`readChunkModules`) read it from there, `scripts/check-build-only.ts` re-exports it, and BC-REC-1 (scripts/bundle-closure.test.ts) holds the writer's path in `vite.config.ts` to it. `check-build-only.ts` types its build-only holds (`buildOnlyHolds`), so no package name is defaulted to an empty string.
