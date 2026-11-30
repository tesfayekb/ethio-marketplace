/** The hook's judge git (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5 — no change of behaviour). */
import { clusterHas, isFlag, positionals } from "./args";
import type { RefusalRule } from "./hook-types";

/** A push is allowed only to the lane's own `cursor/…` branch, named in the command, unforced. */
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
  for (const spec of refspecs) {
    if (spec.startsWith("+") || spec.startsWith(":")) return "git-push";
    const destination = (spec.includes(":") ? spec.slice(spec.lastIndexOf(":") + 1) : spec).replace(
      /^refs\/heads\//,
      "",
    );
    if (!destination.startsWith("cursor/")) return "git-push";
  }
  return null;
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
