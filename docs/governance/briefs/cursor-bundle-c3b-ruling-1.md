RULING — cursor-bundle-c3b, stop 1: the hook lets a package turn's own brief change its named packages (DEC-534); then Parts B, A and C as written. Base: cursor/bundle-c3b b30b584f2

PREVENTION (G70; cause, fix, prevention)
- S896 (mine): C3a's Part B, which I wrote, made the hook refuse `bun add`, `bun remove` and `bun install <name>` in every turn; C3b, written the same night, needs exactly those commands, and I never ran its commands through the hook I had just ruled. Cause: a task's commands not judged by the executor's own command guard before it was sent; and the guard itself had no form for the one turn rule 13 allows a package change in. Fix: this ruling — the hook allows the package forms only in a package turn, for the packages its brief names. Prevention: my list checker now runs every command a Cursor task names (each code span starting `bun `, `npm `, `git `, `gh `) through the hook's `judgeCommand` with the task's own package turn, and refuses the text when one is refused.

DECISIONS (mine; the operator may overrule)
1. DEC-534 — THE PACKAGE TURN. The brief in force (roadmap.md's line 3) is a package turn when its FLAGS line does not carry `no-package-change`. In a package turn `bun add`, `bun remove` and `bun install <name>` pass when every package they name, its version suffix aside, is written in that brief in backticks; `bun update`, any other manager's package form, a name the brief does not write, and every package form in any other turn still refuse; anything unreadable refuses (fail-closed). This is rule 13's own allowance ("no new dependency unless the brief names it"), enforced, not widened. Your option 1 (the operator runs the commands) would leave the next package turn blocked the same way; option 2 is this, narrowed.
2. SCOPE widens by `.cursor/hooks/refuse-env-print.ts` and `scripts/conformance/env-print-hook.test.ts`, for exactly the blocks below; `docs/features/executor.md` (the standing allowance) gains one sentence on the package turn.
3. Your census's findings stand, each under §10: `nitro`, `vite-tsconfig-paths` and `jsdom` take allowlist lines with your reasons; the Start plugin, not the preset, loads `@tanstack/router-plugin` (your premise correction); Part C's server record covers both server environments, `ssr` and `nitro`, so the absence step reads all three records.
4. Editing the router's two installed `lazyRouteComponent` files between `bun patch` and `bun patch --commit` is the patch command's own form; nothing under `node_modules/` is committed but the patch file Bun writes.

1. THE HOOK, exactly these blocks, each FIND replaced by its WITH in the order written; after each file's blocks `sha256sum` prints the value its FILE line names:
FILE .cursor/hooks/refuse-env-print.ts (its edits in the order written; after them `sha256sum` prints 1039a3488788ad0f6ff74c9563c765f5d09ffce51642057a6d74d787eab1cef7)

EDIT 1 in .cursor/hooks/refuse-env-print.ts
-----FIND (it occurs once)-----
        ? hookAnswer(judgeCommand(command))
-----WITH-----
        ? hookAnswer(judgeCommand(command, readPackageTurn()))
-----END EDIT 1-----

EDIT 2 in .cursor/hooks/refuse-env-print.ts
-----FIND (it occurs once)-----
export function judgeCommand(command: string): Verdict {
-----WITH-----
export function judgeCommand(command: string, turn: PackageTurn = null): Verdict {
  currentTurn = turn;
-----END EDIT 2-----

EDIT 3 in .cursor/hooks/refuse-env-print.ts
-----FIND (it occurs once)-----
  const operands = more.length > 0;
-----WITH-----
  const operands = more.length > 0;
  if (operands && namedByTurn(program, sub, more, currentTurn)) return null;
-----END EDIT 3-----

EDIT 4 in .cursor/hooks/refuse-env-print.ts
-----FIND (it occurs once)-----
    }
  }
  return null;
}

-----WITH-----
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

-----END EDIT 4-----

FILE scripts/conformance/env-print-hook.test.ts (its edits in the order written; after them `sha256sum` prints 1109796aeaca5484ccb08455e17d2e5e9afd14c881f193077c72522483ff5123)

EDIT 5 in scripts/conformance/env-print-hook.test.ts
-----FIND (it occurs once)-----
    expect(messages.size).toBe(families.length);
  });

-----WITH-----
    expect(messages.size).toBe(families.length);
  });

  it("CF-ENVHOOK-8 a package turn's own brief lets its named packages change, nothing else (DEC-534)", () => {
    const dir = mkdtempSync(join(tmpdir(), "envhook-"));
    try {
      mkdirSync(join(dir, "docs/governance/briefs"), { recursive: true });
      const write = (flags: string) => {
        writeFileSync(
          join(dir, "roadmap.md"),
          "# Roadmap\n\nThe brief in force: docs/governance/briefs/pkg-turn.md (a package turn).\n",
        );
        writeFileSync(
          join(dir, "docs/governance/briefs/pkg-turn.md"),
          `PKG TURN\n\nFLAGS: ${flags}\n\nRemove \`recharts\` and \`@hookform/resolvers\`; pin \`@tanstack/react-router\`.\n`,
        );
      };
      write("no-migration, no-new-string");
      const turn = readPackageTurn(dir);
      expect(turn).not.toBeNull();
      for (const command of [
        "bun remove recharts @hookform/resolvers",
        "bun add @tanstack/react-router@1.170.46",
        "bun install @tanstack/react-router@1.170.46",
      ])
        expect(judgeCommand(command, turn), command).toEqual({ refused: false });
      for (const command of [
        "bun remove recharts left-pad",
        "bun add left-pad",
        "bun update",
        "bun update @tanstack/react-router",
        "npm install recharts",
        "yarn add recharts",
      ])
        expect(judgeCommand(command, turn), command).toEqual({
          refused: true,
          rule: "package-change",
        });
      // Positive control: the same commands with no turn, and in a turn whose brief forbids packages, refuse.
      expect(judgeCommand("bun remove recharts").refused).toBe(true);
      write("no-migration, no-package-change");
      expect(readPackageTurn(dir)).toBeNull();
      writeFileSync(join(dir, "roadmap.md"), "# Roadmap\n\nno brief named here\n");
      expect(readPackageTurn(dir)).toBeNull();
      rmSync(join(dir, "roadmap.md"));
      expect(readPackageTurn(dir)).toBeNull();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

-----END EDIT 5-----

EDIT 6 in scripts/conformance/env-print-hook.test.ts
-----FIND (it occurs once)-----
import { hookAnswer, judgeCommand, type RefusalRule } from "../../.cursor/hooks/refuse-env-print";
-----WITH-----
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import {
  hookAnswer,
  judgeCommand,
  readPackageTurn,
  type RefusalRule,
} from "../../.cursor/hooks/refuse-env-print";
-----END EDIT 6-----

   Proof on my worktree of your head with these blocks: the real hook on stdin (as Cursor runs it) answers `allow` for `bun remove` of the nine, `bun add @tanstack/react-router@1.170.46 @tanstack/react-start@1.170.0 @tanstack/router-plugin@1.170.0`, `bun patch @tanstack/react-router@1.170.46` and `bun patch --commit node_modules/@tanstack/react-router`, and `deny` for `bun add left-pad`. CF-ENVHOOK-8 (new; free by my search) proves the turn both ways, with positive controls; `bunx vitest run scripts/conformance/env-print-hook.test.ts`: Tests  9 passed (9).

2. THEN, in this order: commit item 1 alone (`cursor-bundle-c3b ruling 1: the hook allows a package turn's named packages`); then the brief's STEP 2 (Part B), STEP 3 (Part A) and STEP 4 (Part C) as written, and STEPS 5 to 7. Use `bun add --exact` for the three pins. Your `bun.lock` keeps every address on registry.npmjs.org (CF-LOCK-1 judges); a lockfile without them is a STOP.

RECORDS (for §14): "DEC-534 (the supervisor under G17, cursor-bundle-c3b ruling 1; overridable by the operator) — Cursor's command hook allows `bun add`, `bun remove` and `bun install <name>` only in a package turn (the brief in force has no `no-package-change` flag) and only for packages that brief writes in backticks; every other package form refuses." "S896 — C3b's commands were not run through the hook C3a's Part B had just made; the list checker now judges a Cursor task's commands with the hook."

CHECKED (cursor, base b30b584f2, head b30b584f2+edits): `134 test files run, Tests  658 passed (658);covers: cursor/bundle-c3b b30b584f2 with this ruling's two files (the package turn in the hook and CF-ENVHOOK-8); the real hook run on stdin for the turn's commands on that tree`
