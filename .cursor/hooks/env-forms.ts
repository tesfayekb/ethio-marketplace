/** The hook's env forms (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5 — no change of behaviour). */
import { baseOf } from "./args";
import type { Word } from "./hook-types";

export const SECRET_NAME = /KEY|SECRET|TOKEN|PASSWORD|SERVICE_ROLE/i;

export const EXPANSION = /\$\{?!?([A-Za-z_][A-Za-z0-9_]*)/g;

export const PROCESS_ENVIRON = /\/proc\/(?:\d+|self|thread-self|\*|\$\{?\w+\}?)\/environ/;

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
