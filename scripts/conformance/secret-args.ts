import { readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { EXPANSION, isSetTest, programIndex } from "../../.cursor/hooks/env-forms";
import { lex } from "../../.cursor/hooks/lex";
import { pattern } from "../lib/pattern";
import { walkFiles } from "./kit";
import { readWorkflow, type Step } from "./workflow-reader";

/**
 * CF-SECARGS (cursor bundle C9, Part A, INC-1423) — A SECRET IS NEVER PART OF A COMMAND'S ARGUMENTS.
 *
 * A process's command line is readable by every process listing on the machine; a secret reaches a
 * child by its ENVIRONMENT (the local run's launcher, scripts/e2e-local.ts, builds each child's
 * environment in its own process). The census reads every place a shell runs — each script of
 * package.json, each shell file under scripts/, each `run:` block of .github/workflows/ — through
 * the hook's own lexer (.cursor/hooks/lex.ts, K1: one shell reader) and names every command whose
 * arguments expand a secret-named variable.
 *
 * THE DEFINITION (ruling 1 of this turn). A secret-named variable is a name written in upper case
 * that ENDS in KEY, TOKEN, SECRET or PASSWORD, EXCEPT a name that holds PUBLISHABLE and ends in KEY:
 * a publishable key is public by the repository's own law (.cursor/rules/50-security.mdc, "The
 * committed `.env` holds publishable-tier values only"). Only a publishable KEY is public:
 * `PUBLISHABLE_TOKEN` and `PUBLISHABLE_SECRET` are found. The exception is this census's rule by
 * kind, not an allowlist line; there is no allowlist file.
 *
 * WHAT IS NOT A FINDING. (1) A prefix assignment (`NAME=$VALUE cmd`) puts the value in the
 * child's environment, not its arguments; `env NAME=$VALUE cmd` writes it as an argument and is
 * found. (2) A shell builtin starts no process, so its words are on no command line: the census
 * tells a builtin from a command by the program word alone — a word in `BUILTINS`, written with no
 * path and with no process-forcing prefix (`exec`, `sudo`, `nohup`, `nice`); `/usr/bin/printf` is
 * a command. `[ -n "$NAME" ]` and `test -n …` are builtins. (3) A single-quoted word is text, not
 * an expansion; a lower-case name (a loop variable such as `$key`) is not an environment name.
 * LIMITS: the census reads names, not meaning — a secret copied into a differently named variable
 * first is not seen, and a value read through `${!name}` is seen only by the name inside it.
 * An unreadable script text is a finding, never a silent pass.
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const ENVIRONMENT_NAME = /^[A-Z][A-Z0-9_]*$/;
const SECRET_ENDING = /(?:KEY|TOKEN|SECRET|PASSWORD)$/;

/** The ruling's definition of a secret-named variable (see the header). */
export function isSecretName(name: string): boolean {
  if (!ENVIRONMENT_NAME.test(name) || !SECRET_ENDING.test(name)) return false;
  return !(name.includes("PUBLISHABLE") && name.endsWith("KEY"));
}

/** Shell builtins that start no process. */
export const BUILTINS = new Set([
  "[",
  "[[",
  "test",
  "printf",
  "echo",
  "export",
  "local",
  "declare",
  "typeset",
  "readonly",
  "read",
  "unset",
  "set",
  "cd",
  "shift",
  "return",
  "exit",
  "true",
  "false",
  ":",
]);

/** A prefix that makes the next word a process even when its name is a builtin's. */
const FORCES_PROCESS = new Set(["exec", "sudo", "nohup", "nice"]);

/** A GitHub expression naming a variable or secret, read as the shell word it becomes. */
const EXPRESSION = /\$\{\{\s*(?:secrets|vars|env)\.([A-Za-z0-9_]+)\s*\}\}/g;

export type Source = { file: string; text: string; firstLine: number; expressions: boolean };
export type SecretArg = { file: string; line: number; what: string };

/** The line (1-based, from `firstLine`) of the first reference to `name` at or after `from`. */
function lineOf(source: Source, name: string, from: number): number {
  const lines = source.text.split("\n");
  const reference = pattern`\\$\\{?${name}\\b|\\.${name}\\b`;
  for (let index = from; index < lines.length; index += 1)
    if (reference.test(lines[index] ?? "")) return index;
  return Math.max(
    0,
    lines.findIndex((text) => reference.test(text)),
  );
}

/** Every command of `text` (nested `$(…)` bodies too) whose arguments expand a secret name. */
function findingsOf(text: string, depth: number): Array<{ name: string; program: string }> | null {
  if (depth > 6) return null;
  const lexed = lex(text);
  if (!lexed.ok) return null;
  const found: Array<{ name: string; program: string }> = [];
  for (const segment of lexed.segments) {
    const words = segment.words;
    const at = programIndex(words);
    if (at >= words.length) continue;
    const program = words[at]?.text ?? "";
    const prefixes = words.slice(0, at).map((word) => word.text);
    const builtin = BUILTINS.has(program) && !prefixes.some((prefix) => FORCES_PROCESS.has(prefix));
    if (builtin || isSetTest(words.slice(at))) continue;
    for (const word of words.slice(at))
      for (const match of word.expands.matchAll(EXPANSION)) {
        const name = match[1] ?? "";
        if (isSecretName(name)) found.push({ name, program });
      }
  }
  for (const body of lexed.nested) {
    const inner = findingsOf(body, depth + 1);
    if (inner === null) return null;
    found.push(...inner);
  }
  return found;
}

/** The census over one text a shell runs. */
export function secretArgsOf(source: Source): SecretArg[] {
  const text = source.expressions
    ? source.text.replace(EXPRESSION, (_whole, name: string) => `$${name}`)
    : source.text;
  const found = findingsOf(text, 0);
  if (found === null)
    return [
      {
        file: source.file,
        line: source.firstLine,
        what: "the script text cannot be read by the shell lexer: a secret in an argument cannot be ruled out",
      },
    ];
  const cursor = new Map<string, number>();
  return found.map(({ name, program }) => {
    const index = lineOf(source, name, cursor.get(name) ?? 0);
    cursor.set(name, index + 1);
    return {
      file: source.file,
      line: source.firstLine + index,
      what: `\`${program}\` is given $${name} as an argument (a secret reaches a child by environment: build the child's environment in a launcher)`,
    };
  });
}

/** The `run:` block of a workflow step: its text and the line it starts on. */
export function runBlockOf(step: Step): { text: string; line: number } | null {
  const lines = step.text.split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const head = /^(?: {6}- | {8})run:\s*(.*)$/.exec(lines[index] ?? "");
    if (head === null) continue;
    const value = (head[1] ?? "").trim();
    if (!/^[|>][+-]?\d*$/.test(value)) return { text: value, line: step.line + index };
    const body: string[] = [];
    for (let next = index + 1; next < lines.length; next += 1) {
      const text = lines[next] ?? "";
      if (text.trim() !== "" && !/^ {10}/.test(text)) break;
      body.push(text.slice(10));
    }
    return { text: body.join("\n"), line: step.line + index + 1 };
  }
  return null;
}

/** The sources of one file by its path: package.json's scripts, a workflow's run blocks, a shell file. */
export function sourcesOfFile(path: string, text: string): Source[] {
  if (path === "package.json") {
    const manifest: unknown = JSON.parse(text);
    const scripts =
      typeof manifest === "object" && manifest !== null ? Reflect.get(manifest, "scripts") : null;
    if (typeof scripts !== "object" || scripts === null) return [];
    const lines = text.split("\n");
    return Object.entries(scripts).flatMap(([name, body]) =>
      typeof body === "string"
        ? [
            {
              file: path,
              text: body,
              firstLine: 1 + lines.findIndex((line) => line.trimStart().startsWith(`"${name}":`)),
              expressions: false,
            },
          ]
        : [],
    );
  }
  if (/^\.github\/workflows\/[^/]+\.ya?ml$/.test(path))
    return readWorkflow(path, text).flatMap((job) =>
      job.steps.flatMap((step) => {
        const block = runBlockOf(step);
        return block === null
          ? []
          : [{ file: path, text: block.text, firstLine: block.line, expressions: true }];
      }),
    );
  return [{ file: path, text, firstLine: 1, expressions: false }];
}

/** The files the census reads: package.json, every shell file under scripts/, every workflow. */
export function censusFiles(root = ROOT): string[] {
  const shell = walkFiles([join(root, "scripts")], { ext: ["sh", "bash"] });
  const workflows = walkFiles([join(root, ".github", "workflows")], { ext: ["yml", "yaml"] });
  return ["package.json", ...shell, ...workflows].map((file) =>
    file === "package.json" ? file : relative(root, file).split("\\").join("/"),
  );
}

/** Every finding of the tree, and how many texts the census read (a census that read none proves nothing). */
export function censusSecretArgs(root = ROOT): { findings: SecretArg[]; texts: number } {
  const sources = censusFiles(root).flatMap((path) =>
    sourcesOfFile(path, readFileSync(join(root, path), "utf8")),
  );
  return { findings: sources.flatMap(secretArgsOf), texts: sources.length };
}
