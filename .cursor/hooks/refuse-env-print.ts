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
 * SERVICE_ROLE, and a read of `.env`, `.env.*` or `~/.ethio-e2e.env`. Everything else passes. The one
 * expansion that passes is rule 50's own check of whether a value is set: `[ -n "$NAME" ]`
 * (or `-z`, `test`, `[[ ]]`) as a whole command, which prints nothing.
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
  | "unreadable";

/** A word of a command: its text with quotes removed, and the part a shell would expand. */
type Word = { text: string; expands: string };
type Segment = { words: Word[]; heredoc?: { body: string; quoted: boolean } };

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
        i += 1;
      }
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

function judgeSegment(segment: Segment, depth: number): RefusalRule | null {
  const words = segment.words;
  if (words.some((word) => namesEnvFile(word.text))) return "env-file-read";
  if (!isSetTest(words) && secretExpansion(words)) return "secret-expansion";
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
      return judgeText(code, depth + 1);
    }
    return null;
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
      return judgeSegment({ words: inner }, depth + 1);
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
      return null;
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
export function judgeCommand(command: string): Verdict {
  const rule = judgeText(command, 0);
  return rule ? { refused: true, rule } : { refused: false };
}

/** The hook's answer for a verdict; the agent message never repeats the command. */
export function hookAnswer(verdict: Verdict): {
  permission: "allow" | "deny";
  user_message?: string;
  agent_message?: string;
} {
  if (!verdict.refused) return { permission: "allow" };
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
        ? hookAnswer(judgeCommand(command))
        : hookAnswer({ refused: true, rule: "unreadable" });
  } catch {
    answer = hookAnswer({ refused: true, rule: "unreadable" });
  }
  process.stdout.write(`${JSON.stringify(answer)}\n`);
  process.exit(answer.permission === "allow" ? 0 : 2);
}

if (import.meta.main) main();
