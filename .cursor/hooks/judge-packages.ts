/** The hook's judge packages (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5 — no change of behaviour). */
import { readFileSync } from "node:fs";
import { positionals } from "./args";
import type { RefusalRule } from "./hook-types";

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
export function judgePackageManager(program: string, args: string[]): RefusalRule | null {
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

/** The brief in force's package turn for the command being judged (set by judgeCommand). */
export function setCurrentTurn(turn: PackageTurn): void {
  currentTurn = turn;
}
