/**
 * INC-1377 — a command that prints an environment never runs (rule 50).
 *
 * Cursor's own `beforeShellExecution` hook (`.cursor/hooks.json`, fail-closed): the hook reads
 * `{ command, cwd }` as JSON on stdin and answers `{ permission, user_message, agent_message }`
 * (exit 2 blocks as well). `judgeCommand` is the one pure function; the conformance test
 * `scripts/conformance/env-print-hook.test.ts` drives it from one table and runs this file on
 * stdin. The refusal's `agent_message` names the rule and never repeats the command's text.
 *
 * Refused: `env` / `printenv` with no command after them, `export` and `declare`/`typeset` that
 * list, `set` alone, `compgen -v`, `ps` with environment options, a read of a process's
 * `environ` (a pid, `self`, a thread, a `$(…)`), the other environment readers (`launchctl procinfo`,
 * `print`, `getenv`, `export`, `dumpstate`; `sysctl kern.procargs*`; `jq`'s `env` / `$ENV`, `awk`'s
 * `ENVIRON`, `perl`'s `%ENV`, `ruby`'s `ENV`, AppleScript's `system attribute`: rule `env-reader`,
 * INC-1423), an expansion of a variable whose name holds KEY, SECRET, TOKEN, PASSWORD or
 * SERVICE_ROLE, and a read of `.env`, `.env.*` or `~/.ethio-e2e.env`. The one expansion that passes
 * is rule 50's own check of whether a value is set: `[ -n "$NAME" ]` (or `-z`, `test`, `[[ ]]`) as a
 * whole command, which prints nothing.
 *
 * DEC-527 — the hook also refuses every family of rule 50's "What you may never run" list and of
 * rule 00 §Git, in every run mode (a refusal is final): a push to anything but the lane's own
 * `cursor/…` branch, or a forced, deleted, mirrored, all-branch or tag push; the other forbidden
 * git forms (rebase, pull, cherry-pick, `reset --hard`, `commit --amend`, any merge but the
 * fast-forward of the lane's own branch, branch and tag deletion, tag creation, `checkout`,
 * `restore`, a switch that does not make a new `cursor/…` branch, `git -c`, `git -C`); the
 * writing, review and administration forms of `gh`; a database client or address; a package
 * change; a recursive forced delete outside build output and /tmp; a download, a pipe into a
 * shell, a code string (`-c`, `-e`, `eval`) or code read from stdin by an interpreter; a direct
 * browser-test run; and the `claude` program. The allowed twins pass (the push of the lane's
 * branch, `gh pr create` and the other reads, `bun run db:proof`, a plain `bun install`, the
 * project's scripts). Everything else passes. The hook judges the command typed, not what a
 * script it names runs.
 *
 * INC-1513 — the allowed push is one more test: the report of the pushed branch, read at the commit
 * the push sends and never at HEAD (INC-1607), must hold the self-review line of the tree the push
 * sends (rule 80), else the rule `push-unreviewed` refuses it (`readPushReview`, judge-git.ts; the
 * entry reads it from the repository here, the tests plant it).
 */
import { readFileSync } from "node:fs";
import { hookAnswer } from "./answer";
import { judgeCommand } from "./judge";
import { readPushReview } from "./judge-git";
import { readPackageTurn } from "./judge-packages";
export type { RefusalRule, Verdict } from "./hook-types";
export type { PushReview } from "./judge-git";
export type { PackageTurn } from "./judge-packages";
export { hookAnswer, judgeCommand, readPackageTurn, readPushReview };

/** Reads the event from stdin; anything unreadable is a refusal (the hook is fail-closed). */
function main(): void {
  let answer: ReturnType<typeof hookAnswer>;
  try {
    const event: unknown = JSON.parse(readFileSync(0, "utf8"));
    const command =
      typeof event === "object" && event !== null ? Reflect.get(event, "command") : undefined;
    answer =
      typeof command === "string"
        ? hookAnswer(judgeCommand(command, readPackageTurn(), readPushReview()))
        : hookAnswer({ refused: true, rule: "unreadable" });
  } catch {
    answer = hookAnswer({ refused: true, rule: "unreadable" });
  }
  process.stdout.write(`${JSON.stringify(answer)}\n`);
  process.exit(answer.permission === "allow" ? 0 : 2);
}

if (import.meta.main) main();
