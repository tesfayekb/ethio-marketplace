/** The hook's judge (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5 — no change of behaviour). */
import { baseOf } from "./args";
import {
  EXPANSION,
  PROCESS_ENVIRON,
  SECRET_NAME,
  isSetTest,
  namesEnvFile,
  psPrintsEnvironment,
  secretExpansion,
} from "./env-forms";
import type { RefusalRule, Segment, Verdict } from "./hook-types";
import { setCurrentTurn } from "./judge-packages";
import type { PackageTurn } from "./judge-packages";
import { judgeListed } from "./judge-programs";
import { lex } from "./lex";

const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;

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

const POSTGRES_ADDRESS = /(?:^|=)postgres(?:ql)?:\/\//i;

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
  setCurrentTurn(turn);
  const rule = judgeText(command, 0);
  return rule ? { refused: true, rule } : { refused: false };
}
