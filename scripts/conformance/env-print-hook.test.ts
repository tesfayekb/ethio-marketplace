import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hookAnswer, judgeCommand, type RefusalRule } from "../../.cursor/hooks/refuse-env-print";

/**
 * INC-1377 — a command that prints an environment never runs (rule 50). One pure function
 * (`.cursor/hooks/refuse-env-print.ts`), one table of commands refused and allowed, the hook
 * file's shape (fail-closed) and a run of the script itself on stdin, as Cursor runs it.
 * A process listing printed the staging keys into a chat; the `ps` rows below are that form.
 */

const ROOT = process.cwd();
const HOOK_PROCESS_MS = 30_000;

/** Commands refused, each with the rule that fires. */
const REFUSED: Array<[string, RefusalRule]> = [
  ["env", "env-listing"],
  ["env | sort", "env-listing"],
  ["/usr/bin/env", "env-listing"],
  ["env -0", "env-listing"],
  ["env -u HOME", "env-listing"],
  ["FOO=1 env", "env-listing"],
  ["cd /tmp && env", "env-listing"],
  ["printenv", "env-listing"],
  ["printenv | rg FOO", "env-listing"],
  ["env FOO=1 printenv", "env-listing"],
  ["export -p", "export-listing"],
  ["export", "export-listing"],
  ["declare -x", "declare-listing"],
  ["declare -p", "declare-listing"],
  ["declare -px", "declare-listing"],
  ["typeset -x", "declare-listing"],
  ["set", "set-listing"],
  ["ls; set", "set-listing"],
  ["compgen -v", "compgen-variables"],
  ["compgen -ev", "compgen-variables"],
  // INC-1377's own form, and its relatives.
  ["ps e", "ps-environment"],
  ["ps eww", "ps-environment"],
  ["ps auxe", "ps-environment"],
  ["ps aux -E", "ps-environment"],
  ["ps -E", "ps-environment"],
  ["ps -e", "ps-environment"],
  ["ps -p 123 -E", "ps-environment"],
  ["ps ewwp 123", "ps-environment"],
  ["cat /proc/1234/environ", "process-environ"],
  ["cat /proc/self/environ", "process-environ"],
  ["tr '\\0' '\\n' < /proc/self/environ", "process-environ"],
  ["echo $E2E_SUPABASE_PUBLISHABLE_KEY", "secret-expansion"],
  ["echo ${E2E_SUPABASE_SERVICE_ROLE_KEY}", "secret-expansion"],
  ['echo "token: $GITHUB_TOKEN"', "secret-expansion"],
  ["echo $my_secret", "secret-expansion"],
  ['curl -H "x: $API_PASSWORD" localhost', "secret-expansion"],
  ["FOO=$SOME_KEY bun run x", "secret-expansion"],
  ["printenv E2E_SUPABASE_SERVICE_ROLE_KEY", "secret-expansion"],
  ["printenv GITHUB_TOKEN", "secret-expansion"],
  ["echo $(echo $APP_TOKEN)", "secret-expansion"],
  ["echo `echo $APP_TOKEN`", "secret-expansion"],
  ['[ -n "$A_KEY" ] && echo "$A_KEY"', "secret-expansion"],
  ["bash -c 'env'", "env-listing"],
  ['sh -c "printenv"', "env-listing"],
  ["eval env", "env-listing"],
  ["echo $(env)", "env-listing"],
  ["bash <<'EOF'\nenv\nEOF", "env-listing"],
  ["cat <<EOF\nthe key is $THE_KEY\nEOF", "secret-expansion"],
  ["cat .env", "env-file-read"],
  ["cat .env.local", "env-file-read"],
  ["head -n 3 apps/web/.env.production", "env-file-read"],
  ["cat ~/.ethio-e2e.env", "env-file-read"],
  ["source ~/.ethio-e2e.env", "env-file-read"],
  ["rg KEY .env*", "env-file-read"],
  ["cat < .env", "env-file-read"],
  ["bun --env-file=.env run x", "env-file-read"],
  ["cat 'unterminated", "unreadable"],
];

/** Commands that pass. */
const ALLOWED: string[] = [
  "bun run test:unit",
  "git status",
  "git status --short && git diff --stat",
  "ps aux",
  "ps -p 123 -o comm",
  "ps -o pid,command",
  "ps axo pid,comm",
  "env FOO=1 bun x",
  "env -u LOVABLE_SANDBOX VITE_E2E=1 bun x",
  "FOO=1 bun x",
  "printenv HOME",
  "export FOO=1",
  "set -e",
  "set -euo pipefail",
  "declare -a list",
  "compgen -c",
  "echo hello",
  'echo "$HOME/x"',
  "echo $E2E_SUPABASE_URL",
  // Rule 50's own check: a value is tested by name, never read back.
  '[ -n "$E2E_SUPABASE_URL" ] && echo set',
  '[ -n "$E2E_SUPABASE_SERVICE_ROLE_KEY" ] && echo set || echo missing',
  '[[ -z "$E2E_SUPABASE_PUBLISHABLE_KEY" ]] && echo missing',
  'test -n "$E2E_SUPABASE_PUBLISHABLE_KEY" && echo set',
  // Words that only mention the names inside quotes are data.
  'git commit -m "the env and printenv forms and .env files are refused"',
  "rg -n 'export -p' .cursor",
  "rg 'process.env.KEY' src",
  "git commit -F - <<'EOF'\nenv\n$SECRET_TOKEN and ps e\nEOF",
  "cat <<EOF\nplain text and $HOME\nEOF",
  "ls -a | rg env",
  "cat /proc/cpuinfo",
  "# a comment with an apostrophe: it's fine\nls",
  "git add .envrc-doc.md",
  "echo env",
  "cat .environment.json",
];

describe("a command that prints an environment is refused before it runs (INC-1377)", () => {
  it("CF-ENVHOOK-1 every refused form is refused, by the rule named", () => {
    const wrong = REFUSED.flatMap(([command, rule]) => {
      const verdict = judgeCommand(command);
      return verdict.refused && verdict.rule === rule
        ? []
        : [`${rule} <- ${JSON.stringify(command)}: ${JSON.stringify(verdict)}`];
    });
    expect(wrong).toEqual([]);
    expect(REFUSED.length).toBeGreaterThanOrEqual(50);
  });

  it("CF-ENVHOOK-2 every allowed command passes (positive controls: ps aux, env FOO=1 bun x)", () => {
    const wrong = ALLOWED.filter((command) => judgeCommand(command).refused);
    expect(wrong).toEqual([]);
    for (const control of ["ps aux", "env FOO=1 bun x", "bun run test:unit", "git status"])
      expect(ALLOWED).toContain(control);
  });

  it("CF-ENVHOOK-3 the refusal's agent message names rule 50 and repeats no command text", () => {
    for (const [command] of REFUSED) {
      const answer = hookAnswer(judgeCommand(command));
      expect(answer.permission).toBe("deny");
      expect(answer.agent_message).toContain("rule 50");
      expect(answer.user_message ?? "").toContain("rule 50");
      for (const text of [answer.agent_message ?? "", answer.user_message ?? ""])
        if (command.length > 6) expect(text).not.toContain(command);
    }
    expect(hookAnswer({ refused: false })).toEqual({ permission: "allow" });
  });

  it("CF-ENVHOOK-4 the hook file is fail-closed, on the shell event, and runs the one script", () => {
    const config: unknown = JSON.parse(readFileSync(join(ROOT, ".cursor/hooks.json"), "utf8"));
    expect(Reflect.get(config as object, "version")).toBe(1);
    const hooks: unknown = Reflect.get(
      Reflect.get(config as object, "hooks") as object,
      "beforeShellExecution",
    );
    expect(Array.isArray(hooks)).toBe(true);
    const entries = hooks as unknown[];
    expect(entries.length).toBe(1);
    expect(Reflect.get(entries[0] as object, "failClosed")).toBe(true);
    expect(Reflect.get(entries[0] as object, "command")).toBe(
      "bun .cursor/hooks/refuse-env-print.ts",
    );
  });

  function runHook(stdin: string) {
    const result = spawnSync("bun", [".cursor/hooks/refuse-env-print.ts"], {
      cwd: ROOT,
      input: stdin,
      encoding: "utf8",
    });
    return { code: result.status, out: result.stdout };
  }

  it(
    "CF-ENVHOOK-5 the script on stdin: a refused command exits 2 with a deny, an allowed one exits 0",
    () => {
      const refused = runHook(JSON.stringify({ command: "ps eww", cwd: ROOT }));
      expect(refused.code).toBe(2);
      expect(JSON.parse(refused.out)).toMatchObject({ permission: "deny" });
      expect(refused.out).not.toContain("ps eww");
      const allowed = runHook(JSON.stringify({ command: "ps aux", cwd: ROOT }));
      expect(allowed.code).toBe(0);
      expect(JSON.parse(allowed.out)).toEqual({ permission: "allow" });
    },
    HOOK_PROCESS_MS,
  );

  it(
    "CF-ENVHOOK-6 the script fails closed: no JSON, no command, a non-string command all refuse",
    () => {
      for (const stdin of ["", "not json", "{}", JSON.stringify({ command: 7 })]) {
        const result = runHook(stdin);
        expect(result.code).toBe(2);
        expect(JSON.parse(result.out)).toMatchObject({ permission: "deny" });
      }
    },
    HOOK_PROCESS_MS,
  );
});
