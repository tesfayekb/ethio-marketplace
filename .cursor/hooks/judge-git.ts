/** The hook's judge git (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5; the push's review, INC-1513). */
import { spawnSync } from "node:child_process";
import { clusterHas, isFlag, positionals } from "./args";
import type { RefusalRule } from "./hook-types";

/**
 * INC-1513 — A PUSH CARRIES ITS SELF-REVIEW (rule 80). The tree a push sends is the tree of the
 * last commit whose changes lie outside `docs/governance/reports/**` (a commit that changes only
 * reports leaves it where it is, so the report that names it can be committed after it). The task's
 * report at the commit the push sends (`<stem>.report.md`, or the newest `<stem>.stop-<n>.md`; the
 * stem is the pushed branch's name, `cursor/x` → `x` or `cursor-x`, a re-land's `-2` dropped) must
 * hold the line of rule 80, word for word in its form:
 *
 *   Review: READY · <n> BLOCKER · <n> MAJOR · <n> MINOR · on <sha> · tree <id>
 *
 * with `<id>` that tree's id. No report, no line, a NOT READY line, another tree's id and anything
 * unreadable all refuse (the hook is fail-closed).
 *
 * INC-1607 — THE PUSH IS READ WHERE IT GOES, NEVER AT HEAD. A refspec `<src>:<dst>` sends `<src>`
 * and a bare name sends that local branch; the commit is `git rev-parse <src>^{commit}`, the stems
 * come from `<dst>`. HEAD's own files and HEAD's own branch name are never read, so a push of one
 * branch while HEAD stands on another is judged by the pushed branch's report and tree.
 * `PushReview` answers once per refspec of the push judged, with its source and destination.
 */
export type PushReview = (source: string, destination: string) => boolean;

const REPORTS = "docs/governance/reports";
const REVIEW_LINE =
  /^Review: READY · \d+ BLOCKER · \d+ MAJOR · \d+ MINOR · on [0-9a-f]{7,40} · tree ([0-9a-f]{40})[ \t]*$/gm;

/** A git command's standard output in `root`, or null when it failed. */
function gitOut(root: string, args: string[]): string | null {
  const result = spawnSync("git", args, { cwd: root, encoding: "utf8", timeout: 4_000 });
  return result.status === 0 ? result.stdout : null;
}

/** The names a lane's report may carry: `cursor/x` is `x` or `cursor-x`, and a re-land's `-2` is dropped as well. */
export function reportStems(branch: string): string[] {
  if (!branch.startsWith("cursor/")) return [];
  const tail = branch.slice("cursor/".length);
  const first = tail.replace(/-\d+$/, "");
  return [...new Set([tail, `cursor-${tail}`, first, `cursor-${first}`])].filter(
    (stem) => stem !== "" && stem !== "cursor-",
  );
}

/** `<stem>.stop-<n>.md`'s `<n>`, or null when the name is no stop report of the stem. */
function stopNumber(name: string, stem: string): number | null {
  const prefix = `${stem}.stop-`;
  if (!name.startsWith(prefix) || !name.endsWith(".md")) return null;
  const digits = name.slice(prefix.length, -".md".length);
  return /^\d+$/.test(digits) ? Number(digits) : null;
}

/** The files of a report folder that may carry the line: each stem's report and its newest stop report. */
export function reportFilesOf(names: readonly string[], stems: readonly string[]): string[] {
  const files: string[] = [];
  for (const stem of stems) {
    if (names.includes(`${stem}.report.md`)) files.push(`${stem}.report.md`);
    let newest: { n: number; name: string } | null = null;
    for (const name of names) {
      const n = stopNumber(name, stem);
      if (n !== null && (newest === null || n > newest.n)) newest = { n, name };
    }
    if (newest !== null) files.push(newest.name);
  }
  return files;
}

/**
 * The push's review, read from the repository at `root` at the commit the push sends (`source`,
 * resolved by `git rev-parse <source>^{commit}`), with the report's name taken from `destination`
 * (INC-1607: what is pushed is what is read, never HEAD).
 */
export function readPushReview(root = "."): PushReview {
  return (source, destination) => {
    const stems = reportStems(destination);
    if (stems.length === 0) return false;
    const sent = gitOut(root, ["rev-parse", "--verify", "--quiet", `${source}^{commit}`])?.trim();
    if (sent === undefined || !/^[0-9a-f]{40}$/.test(sent)) return false;
    const last = gitOut(root, [
      "log",
      "--first-parent",
      "-1",
      "--format=%H",
      sent,
      "--",
      ".",
      `:(exclude)${REPORTS}`,
    ])?.trim();
    const tree = last ? gitOut(root, ["rev-parse", `${last}^{tree}`])?.trim() : undefined;
    if (tree === undefined || !/^[0-9a-f]{40}$/.test(tree)) return false;
    const listing = gitOut(root, ["ls-tree", "-z", "--name-only", sent, `${REPORTS}/`]);
    if (listing === null) return false;
    const names = listing
      .split("\0")
      .filter((path) => path !== "")
      .map((path) => path.slice(REPORTS.length + 1));
    for (const name of reportFilesOf(names, stems)) {
      const text = gitOut(root, ["show", `${sent}:${REPORTS}/${name}`]);
      if (text !== null)
        for (const found of text.matchAll(REVIEW_LINE)) if (found[1] === tree) return true;
    }
    return false;
  };
}

let currentReview: PushReview = () => true;

/** The push review for the command being judged (set by judgeCommand, as the package turn is). */
export function setCurrentReview(review: PushReview): void {
  currentReview = review;
}

/** A push is allowed only to the lane's own `cursor/…` branch, named in the command, unforced, with its self-review in the report of each branch it sends. */
function judgePush(args: string[]): RefusalRule | null {
  const values = new Set(["--repo", "-o", "--push-option", "--receive-pack", "--exec"]);
  const operands: string[] = [];
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i] ?? "";
    if (values.has(arg)) i += 1;
    else if (arg.startsWith("--")) {
      if (/^--(?:force|force-with-lease|force-if-includes|delete|mirror|all|tags)(?:=|$)/.test(arg))
        return "git-push";
    } else if (isFlag(arg)) {
      if (clusterHas(arg, "fd")) return "git-push";
    } else operands.push(arg);
  }
  const refspecs = operands.slice(1);
  if (refspecs.length === 0) return "git-push";
  const sends: Array<[source: string, destination: string]> = [];
  for (const spec of refspecs) {
    if (spec.startsWith("+") || spec.startsWith(":")) return "git-push";
    const colon = spec.lastIndexOf(":");
    const source = colon === -1 ? spec : spec.slice(0, colon);
    const destination = (colon === -1 ? spec : spec.slice(colon + 1)).replace(/^refs\/heads\//, "");
    if (!destination.startsWith("cursor/")) return "git-push";
    sends.push([source, destination]);
  }
  // INC-1607: the review is asked once per refspec, only after every refspec passed its own test.
  return sends.every(([source, destination]) => currentReview(source, destination))
    ? null
    : "push-unreviewed";
}

export function judgeGit(args: string[]): RefusalRule | null {
  const valueOptions = new Set(["--git-dir", "--work-tree", "--namespace", "--super-prefix"]);
  let at = 0;
  while (at < args.length && isFlag(args[at] ?? "")) {
    const flag = args[at] ?? "";
    if (flag === "-c" || flag === "-C" || flag.startsWith("--config-env")) return "git-forbidden";
    at += valueOptions.has(flag) ? 2 : 1;
  }
  const sub = args[at] ?? "";
  const rest = args.slice(at + 1);
  switch (sub) {
    case "push":
      return judgePush(rest);
    case "rebase":
    case "pull":
    case "cherry-pick":
    case "checkout":
    case "restore":
      return "git-forbidden";
    case "reset":
      return rest.includes("--hard") ? "git-forbidden" : null;
    case "commit":
      return rest.includes("--amend") ? "git-forbidden" : null;
    case "merge": {
      const flags = rest.filter(isFlag);
      const operands = positionals(rest);
      return flags.length === 1 &&
        flags[0] === "--ff-only" &&
        operands.length === 1 &&
        (operands[0] ?? "").startsWith("origin/cursor/")
        ? null
        : "git-forbidden";
    }
    case "branch":
      return rest.some((arg) => arg === "--delete" || clusterHas(arg, "dD"))
        ? "git-forbidden"
        : null;
    case "tag":
      return rest.some((arg) => arg === "--delete" || clusterHas(arg, "d")) ||
        (positionals(rest).length > 0 && !rest.some((arg) => arg === "-l" || arg === "--list"))
        ? "git-forbidden"
        : null;
    case "switch":
      // Rule 00's one form: a NEW `cursor/…` branch, from a remote ref.
      return (rest[0] === "-c" || rest[0] === "--create") &&
        (rest[1] ?? "").startsWith("cursor/") &&
        (rest.length === 2 || (rest.length === 3 && (rest[2] ?? "").startsWith("origin/")))
        ? null
        : "git-forbidden";
    default:
      return null;
  }
}

export function judgeGh(args: string[]): RefusalRule | null {
  const [group = "", action = ""] = positionals(args);
  if (group === "secret" || group === "workflow" || group === "repo" || group === "release")
    return "gh-forbidden";
  if (group === "pr") return ["merge", "close", "review"].includes(action) ? "gh-forbidden" : null;
  if (group === "run") return action === "cancel" || action === "delete" ? "gh-forbidden" : null;
  if (group === "api") {
    for (let i = 0; i < args.length; i += 1) {
      const arg = args[i] ?? "";
      if (arg === "-X" || arg === "--method") {
        if ((args[i + 1] ?? "").toUpperCase() !== "GET") return "gh-forbidden";
      } else if (/^--method=/.test(arg)) {
        if (arg.slice(9).toUpperCase() !== "GET") return "gh-forbidden";
      } else if (/^-X./.test(arg)) {
        if (arg.slice(2).toUpperCase() !== "GET") return "gh-forbidden";
      } else if (
        /^(?:-[fF]|--field|--raw-field|--input)(?:=|$)/.test(arg) ||
        /^-[fF][^-]/.test(arg)
      ) {
        return "gh-forbidden";
      }
    }
  }
  return null;
}
