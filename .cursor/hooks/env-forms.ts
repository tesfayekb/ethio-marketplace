/** The hook's env forms (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5 — no change of behaviour). */
import { baseOf } from "./args";
import type { Word } from "./hook-types";

export const SECRET_NAME = /KEY|SECRET|TOKEN|PASSWORD|SERVICE_ROLE/i;

export const EXPANSION = /\$\{?!?([A-Za-z_][A-Za-z0-9_]*)/g;

export const PROCESS_ENVIRON =
  /\/proc\/(?:\d+|self|thread-self|\*|\$\{?\w+\}?|\$\([^)]*\)|`[^`]*`)\/(?:task\/(?:\d+|\*|\$\{?\w+\}?)\/)?environ/;

const ENV_FILE = /^(?:\.env(?:[.*?[].*)?|\.ethio-e2e\.env|ethio-e2e\.env)$/;

/** ps options that take a value; the value is not a cluster of option letters. */
const PS_VALUE_OPTIONS = new Set(["o", "O", "p", "t", "u", "U", "G", "g", "C", "s", "N"]);

/** A word naming an env file: `.env`, `.env.*`, `~/.ethio-e2e.env`, after a redirection or `=`. */
export function namesEnvFile(word: string): boolean {
  const tail = word.replace(/^[0-9]*[<>]+/, "").replace(/^!/, "");
  const candidates = [tail, tail.slice(tail.lastIndexOf("=") + 1)];
  return candidates.some((candidate) => ENV_FILE.test(baseOf(candidate)));
}

/** `[ -n "$NAME" ]`, `[[ -z … ]]`, `test -n …` as a whole command: the value is only tested. */
export function isSetTest(words: Word[]): boolean {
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

export function secretExpansion(words: Word[]): boolean {
  for (const word of words)
    for (const match of word.expands.matchAll(EXPANSION))
      if (SECRET_NAME.test(match[1] ?? "")) return true;
  return false;
}

/** `ps` with the environment option: a BSD letter `e` / `E`, or `-e` / `-E`. */
export function psPrintsEnvironment(args: string[]): boolean {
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

/**
 * INC-1423 — programs that print a process's or the shell's environment other than `env`, `ps`
 * and a read of `/proc/…/environ`: a service manager asked for a process's or a job's environment,
 * the kernel's raw argument-and-environment block, and the interpreters that hold an environment
 * table (`jq`'s `env` / `$ENV`, `awk`'s `ENVIRON`, `perl`'s `%ENV`, `ruby`'s `ENV`, AppleScript's
 * `system attribute`). The forms that only read a file, list jobs or load a plist pass.
 */
const LAUNCHCTL_ENVIRONMENT = new Set(["procinfo", "print", "getenv", "export", "dumpstate"]);

const JQ_ENVIRONMENT = /(?<![.\w])env\b|\$ENV\b/;
const AWK_ENVIRONMENT = /\bENVIRON\b/;

const ENVIRONMENT_WORDS = new Map<string, RegExp>([
  ["jq", JQ_ENVIRONMENT],
  ["gojq", JQ_ENVIRONMENT],
  ["awk", AWK_ENVIRONMENT],
  ["gawk", AWK_ENVIRONMENT],
  ["mawk", AWK_ENVIRONMENT],
  ["nawk", AWK_ENVIRONMENT],
  ["perl", /[%$]ENV\b/],
  ["ruby", /(?<![.\w:])ENV\b/],
  ["osascript", /system\s+attribute/i],
]);

export function readsEnvironment(program: string, args: string[]): boolean {
  if (program === "launchctl") {
    const [sub = ""] = args.filter((arg) => !arg.startsWith("-"));
    return LAUNCHCTL_ENVIRONMENT.has(sub);
  }
  if (program === "sysctl") return args.some((arg) => /kern\.procargs/.test(arg));
  const words = ENVIRONMENT_WORDS.get(program);
  return words !== undefined && args.some((arg) => words.test(arg));
}

export const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;

/** Words that may stand before a command's program: a keyword, a prefix command, a negation. */
export const WRAPPERS = new Set([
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

/** The index of the word that names the program: after assignments and wrapper words. */
export function programIndex(words: Word[]): number {
  let at = 0;
  while (at < words.length) {
    const text = words[at]?.text ?? "";
    if (ASSIGNMENT.test(text) || WRAPPERS.has(text)) at += 1;
    else break;
  }
  return at;
}
