/** The hook's answer (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5 — no change of behaviour). */
import type { RefusalRule, Verdict } from "./hook-types";

/**
 * DEC-527 — what each family of rule 50's list says when it refuses. A fixed text per rule: it names
 * rule 50 and says what is allowed instead, and never repeats a word of the command it refused.
 */
const LIST_REFUSALS: Partial<Record<RefusalRule, string>> = {
  "git-push":
    "a push goes only to this lane's own cursor/… branch, named in the command, and is never forced, deleted, mirrored, sent for all branches or for tags.",
  "git-forbidden":
    "rebase, pull, cherry-pick, a hard reset, an amended commit, a merge other than the fast-forward of this lane's own branch, branch or tag deletion, a tag, checkout, restore, a switch that does not make a new cursor/… branch, and a git option that sets configuration or the folder are never run.",
  "gh-forbidden":
    "the GitHub CLI opens or updates this lane's own pull request and reads; it never merges, closes or reviews, writes through the API, or touches secrets, workflows, repositories or releases, and never cancels or deletes a run.",
  "database-client":
    "a database client, a dump or a database address is never run; the one command that talks to a database is the project's own local proof script.",
  "package-change":
    "adding, removing or updating a package is a turn of its own, never part of another.",
  "recursive-delete":
    "a forced recursive delete runs only on build output or a path under the temporary folder.",
  download:
    "a download from the network is never run by hand; the project's own scripts fetch their pinned tools.",
  "code-string":
    "code handed to an interpreter as a string, through eval, through a pipe into a shell or on standard input never runs; put the code in a file and run the file.",
  "playwright-direct":
    "browser tests start only through the project's e2e scripts, never by calling the test runner directly.",
  "claude-program": "the other executor's program is never started from here.",
};

/**
 * INC-1513 — what a push refused for want of its self-review says (rule 80, not rule 50's list): the
 * line's form and where it is read from, a fixed text that repeats nothing of the command.
 */
const PUSH_UNREVIEWED =
  "a push goes only after the task's report (docs/governance/reports/<stem>.report.md, or the newest <stem>.stop-<n>.md), committed, holds the self-review line of the tree the push sends: " +
  '"Review: READY · <n> BLOCKER · <n> MAJOR · <n> MINOR · on <sha> · tree <id>", with <sha> and <id> pasted from ' +
  "`git log --first-parent -1 --abbrev=7 --format='%h %T' -- . ':(exclude)docs/governance/reports'`. " +
  "A commit that changes only reports leaves that tree where it is; any other commit moves it, and the review is run again. " +
  "Write the line, commit it alone, and push again; do not look for another way to push.";

/** The hook's answer for a verdict; the agent message never repeats the command. */
export function hookAnswer(verdict: Verdict): {
  permission: "allow" | "deny";
  user_message?: string;
  agent_message?: string;
} {
  if (!verdict.refused) return { permission: "allow" };
  if (verdict.rule === "push-unreviewed")
    return {
      permission: "deny",
      user_message:
        "Refused: a push needs the report's self-review of its tree (rule 80, INC-1513).",
      agent_message: `Refused by rule 80 (push-unreviewed): ${PUSH_UNREVIEWED}`,
    };
  const listed = LIST_REFUSALS[verdict.rule];
  if (listed !== undefined)
    return {
      permission: "deny",
      user_message: "Refused: this command is on rule 50's never-run list (rule 50, DEC-527).",
      agent_message: `Refused by rule 50 (${verdict.rule}): ${listed} A refusal is final: do not look for another way to do the same thing.`,
    };
  return {
    permission: "deny",
    user_message:
      "Refused: this command would print an environment or a secret (rule 50, INC-1377).",
    agent_message: `Refused by rule 50 (${verdict.rule}): a command that prints an environment, a secret variable or an .env file never runs. To learn whether a value is set, test its name only: [ -n "$NAME" ] && echo set.`,
  };
}
