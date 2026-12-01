/** The hook's judge programs (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5 — no change of behaviour). */
import { baseOf, clusterHas, isFlag, positionals, withoutRedirects } from "./args";
import { readsEnvironment } from "./env-forms";
import type { RefusalRule, Segment, Word } from "./hook-types";
import { judgeGh, judgeGit } from "./judge-git";
import { judgePackageManager } from "./judge-packages";

const BUILD_OUTPUT =
  /^(?:\.\/)?(?:dist|\.output|coverage|test-results|playwright-report|node_modules\/\.cache)(?:\/.*)?$/;

const UNDER_TMP = /^\/(?:private\/)?tmp\/.+$/;

/** `rm` with a recursive and a forced flag: only build output and a path under /tmp pass. */
function judgeRemoval(words: Word[]): RefusalRule | null {
  let recursive = false;
  let force = false;
  let ended = false;
  const operands: Word[] = [];
  for (const word of words) {
    const arg = word.text;
    if (!ended && arg === "--") ended = true;
    else if (!ended && arg.startsWith("--")) {
      if (arg === "--recursive") recursive = true;
      if (arg === "--force") force = true;
    } else if (!ended && isFlag(arg)) {
      if (clusterHas(arg, "rR")) recursive = true;
      if (clusterHas(arg, "f")) force = true;
    } else operands.push(word);
  }
  if (!recursive || !force) return null;
  const safe = (word: Word) =>
    !word.expands.includes("$") &&
    !word.text.includes("..") &&
    (BUILD_OUTPUT.test(word.text) || UNDER_TMP.test(word.text));
  return operands.length > 0 && operands.every(safe) ? null : "recursive-delete";
}

/** An interpreter run on code in a string (`-c`, `-e`, `-p`) or code read from stdin. */
function judgeInterpreter(program: string, args: string[], segment: Segment): RefusalRule | null {
  // A redirection ends the interpreter's own arguments; what it reads from is standard input.
  const redirect = args.findIndex((arg) => arg === "<" || /^<[^<]/.test(arg));
  const own = redirect === -1 ? args : args.slice(0, redirect);
  const flags: string[] = [];
  for (const arg of own) {
    if (!isFlag(arg)) break;
    flags.push(arg);
  }
  const codeFlag = /^python/.test(program) ? "c" : "ep";
  if (flags.some((flag) => /^--(?:eval|print)$/.test(flag) || clusterHas(flag, codeFlag)))
    return "code-string";
  const script = positionals(own)[0];
  const stdin =
    segment.heredoc !== undefined || segment.piped === true || own.includes("-") || redirect !== -1;
  return (script === undefined || script === "-") && stdin ? "code-string" : null;
}

/** `playwright test`, plain or through a package runner: the project's e2e scripts are the way. */
function judgePlaywright(program: string, args: string[]): RefusalRule | null {
  const named = ["npx", "bunx", "pnpx"].includes(program)
    ? positionals(args)
    : ["bun", "npm", "pnpm", "yarn"].includes(program)
      ? positionals(args).filter(
          (arg, at) => !(at === 0 && ["x", "exec", "dlx", "run"].includes(arg)),
        )
      : program === "playwright"
        ? ["playwright", ...positionals(args)]
        : [];
  return baseOf(named[0] ?? "") === "playwright" && named[1] === "test"
    ? "playwright-direct"
    : null;
}

export function judgeListed(
  program: string,
  words: Word[],
  args: string[],
  segment: Segment,
): RefusalRule | null {
  if (readsEnvironment(program, args)) return "env-reader";
  if (["supabase", "psql", "pg_dump"].includes(program)) return "database-client";
  if (program === "curl" || program === "wget") return "download";
  if (program === "claude") return "claude-program";
  if (program === "git") return judgeGit(withoutRedirects(args));
  if (program === "gh") return judgeGh(withoutRedirects(args));
  if (program === "rm") return judgeRemoval(withoutRedirects(words.slice(1)));
  if (/^python[\d.]*$/.test(program) || program === "node" || program === "bun")
    return judgeInterpreter(program, args, segment) ?? judgeListedPackage(program, args);
  return judgeListedPackage(program, args);
}

/**
 * INC-1425 — a redirect is not an operand: `bun install --frozen-lockfile 2>&1` names no package,
 * so the judges read the arguments through `withoutRedirects` (the one redirect reader). A name
 * written after a redirect (`bun install 2>&1 zod`) is still an operand and still refuses.
 */
function judgeListedPackage(program: string, rawArgs: string[]): RefusalRule | null {
  const args = withoutRedirects(rawArgs);
  if (["bun", "npm", "yarn", "pnpm"].includes(program)) {
    const rule = judgePackageManager(program, args);
    if (rule) return rule;
  }
  return judgePlaywright(program, args);
}
