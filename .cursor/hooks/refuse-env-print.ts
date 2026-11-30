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
 * `environ`, an expansion of a variable whose name holds KEY, SECRET, TOKEN, PASSWORD or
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
 */
import { readFileSync } from "node:fs";

export type Verdict = { refused: false } | { refused: true; rule: RefusalRule };

export type RefusalRule =
  | "env-listing"
  | "export-listing"
  | "declare-listing"
  | "set-listing"
  | "compgen-variables"
  | "ps-environment"
  | "process-environ"
  | "secret-expansion"
  | "env-file-read"
  | "git-push"
  | "git-forbidden"
  | "gh-forbidden"
  | "database-client"
  | "package-change"
  | "recursive-delete"
  | "download"
  | "code-string"
  | "playwright-direct"
  | "claude-program"
  | "unreadable";

/** A word of a command: its text with quotes removed, and the part a shell would expand. */
type Word = { text: string; expands: string };
type Segment = { words: Word[]; piped?: boolean; heredoc?: { body: string; quoted: boolean } };

const SECRET_NAME = /KEY|SECRET|TOKEN|PASSWORD|SERVICE_ROLE/i;
const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;
const EXPANSION = /\$\{?!?([A-Za-z_][A-Za-z0-9_]*)/g;
const PROCESS_ENVIRON = /\/proc\/(?:\d+|self|thread-self|\*|\$\{?\w+\}?)\/environ/;
const ENV_FILE = /^(?:\.env(?:[.*?[].*)?|\.ethio-e2e\.env|ethio-e2e\.env)$/;
const SHELLS = new Set(["bash", "sh", "zsh", "dash", "ksh"]);
const WRAPPERS = new Set([
  "command",
  "builtin",
  "exec",
  "sudo",
  "time",
  "nohup",
  "noglob",
  "nice",
  "then",
  "do",
  "else",
  "if",
  "while",
  "until",
  "!",
  "{",
]);
/** ps options that take a value; the value is not a cluster of option letters. */
const PS_VALUE_OPTIONS = new Set(["o", "O", "p", "t", "u", "U", "G", "g", "C", "s", "N"]);

/** Matching close of an opening bracket at `from` (a `(` or a backtick), or -1. */
function closeOf(text: string, from: number): number {
  if (text[from] === "`") return text.indexOf("`", from + 1);
  let depth = 0;
  for (let i = from; i < text.length; i += 1) {
    if (text[i] === "\\") i += 1;
    else if (text[i] === "(") depth += 1;
    else if (text[i] === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Splits a command into segments of words, quote-aware: operators end a segment, a quoted
 * string is one word, a `$(…)` or backtick body is returned in `nested` for its own judgement,
 * and a here-document's body is kept on its segment.
 */
function lex(command: string): { segments: Segment[]; nested: string[]; ok: boolean } {
  const segments: Segment[] = [];
  const nested: string[] = [];
  let words: Word[] = [];
  let text = "";
  let expands = "";
  let inWord = false;
  let pendingHeredoc: { delimiter: string; quoted: boolean; segment: Segment } | null = null;
  let current: Segment = { words };

  const endWord = () => {
    if (inWord) words.push({ text, expands });
    text = "";
    expands = "";
    inWord = false;
  };
  const endSegment = () => {
    endWord();
    if (words.length > 0 || current.heredoc) segments.push(current);
    words = [];
    current = { words };
  };
  const add = (char: string, expanding: boolean) => {
    text += char;
    expands += expanding ? char : " ";
    inWord = true;
  };

  let i = 0;
  while (i < command.length) {
    const c = command[i] ?? "";
    if (c === "\\") {
      add(command[i + 1] ?? "", false);
      i += 2;
    } else if (c === "'") {
      const end = command.indexOf("'", i + 1);
      if (end === -1) return { segments, nested, ok: false };
      inWord = true;
      text += command.slice(i + 1, end);
      expands += " ".repeat(end - i - 1);
      i = end + 1;
    } else if (c === '"') {
      inWord = true;
      i += 1;
      let closed = false;
      while (i < command.length) {
        const d = command[i] ?? "";
        if (d === "\\") {
          add(command[i + 1] ?? "", false);
          i += 2;
        } else if (d === '"') {
          closed = true;
          i += 1;
          break;
        } else if (d === "`" || (d === "$" && command[i + 1] === "(")) {
          const open = d === "`" ? i : i + 1;
          const end = closeOf(command, open);
          if (end === -1) return { segments, nested, ok: false };
          nested.push(command.slice(open + 1, end));
          add("x", false);
          i = end + 1;
        } else {
          add(d, true);
          i += 1;
        }
      }
      if (!closed) return { segments, nested, ok: false };
    } else if (c === "`" || (c === "$" && command[i + 1] === "(")) {
      const open = c === "`" ? i : i + 1;
      const end = closeOf(command, open);
      if (end === -1) return { segments, nested, ok: false };
      nested.push(command.slice(open + 1, end));
      add("x", false);
      i = end + 1;
    } else if (c === "<" && command[i + 1] === "<" && command[i + 2] !== "<") {
      // A here-document: `<<DELIM`, `<<-DELIM`, `<<'DELIM'` or `<<"DELIM"`.
      let j = i + 2;
      if (command[j] === "-") j += 1;
      while (command[j] === " " || command[j] === "\t") j += 1;
      const quote = command[j] === "'" || command[j] === '"' ? (command[j] ?? "") : "";
      if (quote) j += 1;
      let delimiter = "";
      while (j < command.length && /[\w.-]/.test(command[j] ?? "")) {
        delimiter += command[j];
        j += 1;
      }
      if (quote && command[j] === quote) j += 1;
      if (delimiter === "") return { segments, nested, ok: false };
      endWord();
      pendingHeredoc = { delimiter, quoted: quote !== "", segment: current };
      i = j;
    } else if (c === "\n") {
      // A line break right after a pipe still pipes into the next line's command.
      const carriesPipe = current.piped === true && words.length === 0 && !inWord;
      endWord();
      if (pendingHeredoc) {
        const lines: string[] = [];
        let k = i + 1;
        let found = false;
        while (k <= command.length) {
          const stop = command.indexOf("\n", k);
          const line = command.slice(k, stop === -1 ? command.length : stop);
          k = stop === -1 ? command.length + 1 : stop + 1;
          if (line.trim() === pendingHeredoc.delimiter) {
            found = true;
            break;
          }
          lines.push(line);
        }
        if (!found) return { segments, nested, ok: false };
        pendingHeredoc.segment.heredoc = {
          body: lines.join("\n"),
          quoted: pendingHeredoc.quoted,
        };
        pendingHeredoc = null;
        endSegment();
        i = k;
      } else {
        endSegment();
        if (carriesPipe) current.piped = true;
        i += 1;
      }
    } else if (c === "|" && command[i + 1] !== "|" && command[i - 1] !== "|") {
      // A single pipe (also `|&`): the next segment reads this one's output.
      endSegment();
      current.piped = true;
      i += command[i + 1] === "&" ? 2 : 1;
    } else if (c === ";" || c === "|" || c === "&" || c === "(" || c === ")") {
      // `>&2` and `2>&1` are redirections, not operators.
      if (c === "&" && (command[i - 1] === ">" || command[i + 1] === ">")) {
        add(c, false);
        i += 1;
      } else {
        endSegment();
        i += 1;
      }
    } else if (c === " " || c === "\t" || c === "\r") {
      endWord();
      i += 1;
    } else if (c === "#" && !inWord) {
      // A comment runs to the end of the line.
      const stop = command.indexOf("\n", i);
      i = stop === -1 ? command.length : stop;
    } else {
      add(c, true);
      i += 1;
    }
  }
  if (pendingHeredoc) return { segments, nested, ok: false };
  endSegment();
  return { segments, nested, ok: true };
}

const baseOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);

/** A word naming an env file: `.env`, `.env.*`, `~/.ethio-e2e.env`, after a redirection or `=`. */
function namesEnvFile(word: string): boolean {
  const tail = word.replace(/^[0-9]*[<>]+/, "").replace(/^!/, "");
  const candidates = [tail, tail.slice(tail.lastIndexOf("=") + 1)];
  return candidates.some((candidate) => ENV_FILE.test(baseOf(candidate)));
}

/** `[ -n "$NAME" ]`, `[[ -z … ]]`, `test -n …` as a whole command: the value is only tested. */
function isSetTest(words: Word[]): boolean {
  const program = words[0]?.text;
  if (program !== "[" && program !== "[[" && program !== "test") return false;
  const rest = words.slice(1).map((w) => w.text);
  if (program !== "test") {
    const close = program === "[" ? "]" : "]]";
    if (rest[rest.length - 1] !== close) return false;
    rest.pop();
  }
  return rest.length === 2 && (rest[0] === "-n" || rest[0] === "-z");
}

function secretExpansion(words: Word[]): boolean {
  for (const word of words)
    for (const match of word.expands.matchAll(EXPANSION))
      if (SECRET_NAME.test(match[1] ?? "")) return true;
  return false;
}

/** `ps` with the environment option: a BSD letter `e` / `E`, or `-e` / `-E`. */
function psPrintsEnvironment(args: string[]): boolean {
  let bsdSeen = false;
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i] ?? "";
    if (arg.startsWith("--")) continue;
    if (arg.startsWith("-") && arg.length > 1) {
      for (const letter of arg.slice(1)) {
        if (letter === "e" || letter === "E") return true;
        if (PS_VALUE_OPTIONS.has(letter)) {
          if (letter === arg[arg.length - 1]) i += 1;
          break;
        }
      }
    } else if (!bsdSeen && /^[A-Za-z]+$/.test(arg)) {
      bsdSeen = true;
      if (/[eE]/.test(arg)) return true;
    }
  }
  return false;
}

// ---- DEC-527: rule 50's never-run list, one function per family ----

const isFlag = (arg: string) => arg.startsWith("-") && arg !== "-" && arg !== "--";
const positionals = (args: string[]) => args.filter((arg) => !isFlag(arg));
/** A short-option cluster (`-fd`) that holds one of `letters`. */
const clusterHas = (arg: string, letters: string) =>
  /^-[A-Za-z]+$/.test(arg) && [...arg.slice(1)].some((letter) => letters.includes(letter));
const POSTGRES_ADDRESS = /(?:^|=)postgres(?:ql)?:\/\//i;
const BUILD_OUTPUT =
  /^(?:\.\/)?(?:dist|\.output|coverage|test-results|playwright-report|node_modules\/\.cache)(?:\/.*)?$/;
const UNDER_TMP = /^\/(?:private\/)?tmp\/.+$/;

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

function judgeGit(args: string[]): RefusalRule | null {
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

function judgeGh(args: string[]): RefusalRule | null {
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

/**
 * DEC-534 — THE PACKAGE TURN. Rule 13 and rule 50: a package change is a turn of its own, named by its
 * brief. The brief in force is the one roadmap.md's line 3 names; it is a package turn when its FLAGS line
 * does not carry `no-package-change`. In a package turn, `bun add`, `bun remove` and `bun install <name>`
 * pass when every package they name (its version suffix aside) is written in the brief in backticks; every
 * other package-changing form, and every form in any other turn, refuses. Anything unreadable refuses.
 */
export type PackageTurn = { readonly names: ReadonlySet<string> } | null;

/** The brief in force's package turn, read from the working tree; null when it is not one or unreadable. */
export function readPackageTurn(root = "."): PackageTurn {
  try {
    const line = readFileSync(`${root}/roadmap.md`, "utf8").split("\n")[2] ?? "";
    const path = /docs\/governance\/briefs\/[\w.-]+\.md/.exec(line)?.[0];
    if (path === undefined) return null;
    const brief = readFileSync(`${root}/${path}`, "utf8");
    const flags = /^.*\bFLAGS:[^\n]*$/m.exec(brief)?.[0];
    if (flags === undefined || /\bno-package-change\b/.test(flags)) return null;
    return { names: new Set([...brief.matchAll(/`([^`\s]+)`/g)].map((m) => m[1] ?? "")) };
  } catch {
    return null;
  }
}

/** A package operand's name: `@scope/name@1.2.3` → `@scope/name`, `name@^1` → `name`. */
function packageName(operand: string): string {
  const at = operand.indexOf("@", operand.startsWith("@") ? 1 : 0);
  return at === -1 ? operand : operand.slice(0, at);
}

/** `bun add`, `bun remove` or `bun install <name>`, every name written in the package turn's brief. */
function namedByTurn(program: string, sub: string, operands: string[], turn: PackageTurn): boolean {
  if (turn === null || program !== "bun" || operands.length === 0) return false;
  if (!["add", "remove", "rm", "install", "i"].includes(sub)) return false;
  return operands.every((operand) => turn.names.has(packageName(operand)));
}

let currentTurn: PackageTurn = null;

/** `bun`, `npm`, `yarn`, `pnpm`: the forms that add, remove or update a package. */
function judgePackageManager(program: string, args: string[]): RefusalRule | null {
  const [sub = "", ...more] = positionals(args);
  const operands = more.length > 0;
  if (operands && namedByTurn(program, sub, more, currentTurn)) return null;
  if (program === "bun") {
    if (["add", "remove", "rm", "update"].includes(sub)) return "package-change";
    return (sub === "install" || sub === "i") && operands ? "package-change" : null;
  }
  if (program === "npm") {
    if (["uninstall", "remove", "rm", "un", "update", "up", "upgrade"].includes(sub))
      return "package-change";
    return ["install", "i", "add"].includes(sub) && operands ? "package-change" : null;
  }
  if (program === "yarn")
    return ["add", "remove", "upgrade", "up"].includes(sub) ? "package-change" : null;
  if (["add", "remove", "rm", "update", "up", "upgrade"].includes(sub)) return "package-change";
  return (sub === "install" || sub === "i") && operands ? "package-change" : null;
}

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

/** Rule 50's list by program: the families that need only the program and its arguments. */
/** Output redirections are not operands: `2>&1`, `>&2`, `2>/dev/null`, `> out` (the target word goes too). */
function withoutRedirects<T extends string | Word>(items: T[]): T[] {
  const text = (item: T) => (typeof item === "string" ? item : item.text);
  const kept: T[] = [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i] as T;
    const word = text(item);
    if (/^(?:\d*|&)>>?$/.test(word)) i += 1;
    else if (!/^(?:\d*|&)>>?(?:&\d+-?|\S*)$/.test(word)) kept.push(item);
  }
  return kept;
}

function judgeListed(
  program: string,
  words: Word[],
  args: string[],
  segment: Segment,
): RefusalRule | null {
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

function judgeListedPackage(program: string, args: string[]): RefusalRule | null {
  if (["bun", "npm", "yarn", "pnpm"].includes(program)) {
    const rule = judgePackageManager(program, args);
    if (rule) return rule;
  }
  return judgePlaywright(program, args);
}

function judgeSegment(segment: Segment, depth: number): RefusalRule | null {
  const words = segment.words;
  if (words.some((word) => namesEnvFile(word.text))) return "env-file-read";
  if (!isSetTest(words) && secretExpansion(words)) return "secret-expansion";
  if (words.some((word) => POSTGRES_ADDRESS.test(word.text))) return "database-client";
  let at = 0;
  while (at < words.length) {
    const text = words[at]?.text ?? "";
    if (ASSIGNMENT.test(text) || WRAPPERS.has(text)) at += 1;
    else break;
  }
  const program = baseOf(words[at]?.text ?? "");
  const args = words.slice(at + 1).map((word) => word.text);
  if (segment.heredoc) {
    if (SHELLS.has(program)) {
      const inner = judgeText(segment.heredoc.body, depth + 1);
      if (inner) return inner;
    } else if (!segment.heredoc.quoted) {
      // An unquoted delimiter lets the shell expand the body: its expansions are judged.
      for (const match of segment.heredoc.body.matchAll(EXPANSION))
        if (SECRET_NAME.test(match[1] ?? "")) return "secret-expansion";
    }
  }
  if (program === "") return null;
  if (SHELLS.has(program) || program === "eval") {
    const flag =
      program === "eval" ? 0 : args.findIndex((a) => /^-[A-Za-z]*c[A-Za-z]*$/.test(a)) + 1;
    if (flag > 0 || program === "eval") {
      const code = program === "eval" ? args.join(" ") : (args[flag] ?? "");
      return judgeText(code, depth + 1) ?? "code-string";
    }
    return segment.piped === true ? "code-string" : null;
  }
  switch (program) {
    case "env": {
      let i = 0;
      while (i < args.length) {
        const arg = args[i] ?? "";
        if (arg === "-u" || arg === "--unset" || arg === "-C" || arg === "-S") i += 2;
        else if (arg.startsWith("-") || ASSIGNMENT.test(arg)) i += 1;
        else break;
      }
      if (i >= args.length) return "env-listing";
      const inner = args.slice(i).map((text) => ({ text, expands: "" }));
      return judgeSegment({ words: inner, piped: segment.piped }, depth + 1);
    }
    case "printenv": {
      const names = args.filter((arg) => !arg.startsWith("-"));
      if (names.length === 0) return "env-listing";
      return names.some((name) => SECRET_NAME.test(name)) ? "secret-expansion" : null;
    }
    case "export":
      return args.length === 0 || args.some((arg) => /^-[A-Za-z]*p/.test(arg))
        ? "export-listing"
        : null;
    case "declare":
    case "typeset":
      return args.length === 0 || args.some((arg) => /^-[A-Za-z]*[xp]/.test(arg))
        ? "declare-listing"
        : null;
    case "set":
      return args.length === 0 ? "set-listing" : null;
    case "compgen":
      return args.some((arg) => /^-[A-Za-z]*v/.test(arg)) ? "compgen-variables" : null;
    case "ps":
      return psPrintsEnvironment(args) ? "ps-environment" : null;
    default:
      return judgeListed(program, words.slice(at), args, segment);
  }
}

function judgeText(command: string, depth: number): RefusalRule | null {
  if (depth > 6) return "unreadable";
  if (PROCESS_ENVIRON.test(command)) return "process-environ";
  const lexed = lex(command);
  if (!lexed.ok) return "unreadable";
  for (const segment of lexed.segments) {
    const rule = judgeSegment(segment, depth);
    if (rule) return rule;
  }
  for (const body of lexed.nested) {
    const rule = judgeText(body, depth + 1);
    if (rule) return rule;
  }
  return null;
}

/** The one pure function: a refusal with the rule that fired, or nothing. */
export function judgeCommand(command: string, turn: PackageTurn = null): Verdict {
  currentTurn = turn;
  const rule = judgeText(command, 0);
  return rule ? { refused: true, rule } : { refused: false };
}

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

/** The hook's answer for a verdict; the agent message never repeats the command. */
export function hookAnswer(verdict: Verdict): {
  permission: "allow" | "deny";
  user_message?: string;
  agent_message?: string;
} {
  if (!verdict.refused) return { permission: "allow" };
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

/** Reads the event from stdin; anything unreadable is a refusal (the hook is fail-closed). */
function main(): void {
  let answer: ReturnType<typeof hookAnswer>;
  try {
    const event: unknown = JSON.parse(readFileSync(0, "utf8"));
    const command =
      typeof event === "object" && event !== null ? Reflect.get(event, "command") : undefined;
    answer =
      typeof command === "string"
        ? hookAnswer(judgeCommand(command, readPackageTurn()))
        : hookAnswer({ refused: true, rule: "unreadable" });
  } catch {
    answer = hookAnswer({ refused: true, rule: "unreadable" });
  }
  process.stdout.write(`${JSON.stringify(answer)}\n`);
  process.exit(answer.permission === "allow" ? 0 : 2);
}

if (import.meta.main) main();
