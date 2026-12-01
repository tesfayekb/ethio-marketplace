import { describe, expect, it } from "vitest";
import {
  censusFiles,
  censusSecretArgs,
  isSecretName,
  secretArgsOf,
  sourcesOfFile,
} from "./secret-args";
import { report } from "./kit";

/**
 * CF-SECARGS-1…8 (cursor bundle C9, Part A, INC-1423) — no script of package.json, no shell file
 * under scripts/ and no workflow `run:` block expands a secret-named variable into a command's
 * arguments. The definition is ruling 1's: a name ending in KEY, TOKEN, SECRET or PASSWORD, except
 * a name that holds PUBLISHABLE and ends in KEY. Every rule is planted below.
 */

/** Findings of one planted shell text. */
const shell = (text: string) =>
  secretArgsOf({ file: "planted.sh", text, firstLine: 1, expressions: false });

/** Findings of planted texts read as the file at `path` would be. */
const planted = (path: string, text: string) => sourcesOfFile(path, text).flatMap(secretArgsOf);

describe("a secret is never part of a command's arguments (INC-1423)", () => {
  it("CF-SECARGS-1 the tree: no script, shell file or workflow step expands a secret into arguments", () => {
    const { findings, texts } = censusSecretArgs();
    expect(report(findings), report(findings)).toBe(report([]));
    expect(findings).toEqual([]);
    // A census that read nothing proves nothing: package.json's scripts, the shell files, the run blocks.
    expect(texts).toBeGreaterThanOrEqual(150);
    const files = censusFiles();
    expect(files).toContain("package.json");
    expect(files.filter((file) => file.endsWith(".sh")).length).toBeGreaterThanOrEqual(20);
    expect(
      files.filter((file) => file.startsWith(".github/workflows/")).length,
    ).toBeGreaterThanOrEqual(8);
  });

  it("CF-SECARGS-2 the definition: a service-role key is found, a publishable key is not, a publishable token or secret is", () => {
    const names = (text: string) => shell(text).map((found) => found.what.match(/\$(\w+)/)?.[1]);
    expect(shell('curl -H "apikey: $E2E_SUPABASE_SERVICE_ROLE_KEY" https://x.test')).toHaveLength(
      1,
    );
    expect(names('curl -H "apikey: $E2E_SUPABASE_SERVICE_ROLE_KEY" https://x.test')).toEqual([
      "E2E_SUPABASE_SERVICE_ROLE_KEY",
    ]);
    expect(shell('curl -H "apikey: $E2E_SUPABASE_PUBLISHABLE_KEY" https://x.test')).toEqual([]);
    expect(names('curl -H "x: $SUPABASE_PUBLISHABLE_TOKEN" https://x.test')).toEqual([
      "SUPABASE_PUBLISHABLE_TOKEN",
    ]);
    expect(names('curl -H "x: ${SUPABASE_PUBLISHABLE_SECRET}" https://x.test')).toEqual([
      "SUPABASE_PUBLISHABLE_SECRET",
    ]);
    for (const name of ["API_KEY", "GH_TOKEN", "CLIENT_SECRET", "DB_PASSWORD", "KEY"])
      expect(isSecretName(name), name).toBe(true);
    for (const name of [
      "E2E_SUPABASE_PUBLISHABLE_KEY",
      "key",
      "my_token",
      "KEYS",
      "TOKEN_COUNT",
      "GIT_CONFIG_KEY_0",
    ])
      expect(isSecretName(name), name).toBe(false);
  });

  it("CF-SECARGS-3 the old local-run form is found: a value written as NAME=$VALUE after env", () => {
    const old =
      "env -u LOVABLE_SANDBOX VITE_E2E=1 SUPABASE_SERVICE_ROLE_KEY=$E2E_SUPABASE_SERVICE_ROLE_KEY playwright test";
    const found = planted(
      "package.json",
      JSON.stringify({ scripts: { "e2e:local": old } }, null, 2),
    );
    expect(found).toHaveLength(1);
    expect(found[0]?.file).toBe("package.json");
    expect(found[0]?.what).toContain("`env`");
    // The same words as a prefix assignment reach the child by its environment, not its arguments.
    expect(
      shell("SUPABASE_SERVICE_ROLE_KEY=$E2E_SUPABASE_SERVICE_ROLE_KEY playwright test"),
    ).toEqual([]);
    // The launcher's own script has no expansion at all.
    expect(
      planted(
        "package.json",
        JSON.stringify({ scripts: { "e2e:local": "bun run scripts/e2e-local.ts" } }),
      ),
    ).toEqual([]);
  });

  it("CF-SECARGS-4 a set test and a builtin start no process; a command of the same name does", () => {
    expect(shell('if ! test -n "$PROMOTE_TOKEN"; then echo missing; fi')).toEqual([]);
    expect(shell('[ -n "$GH_TOKEN" ] && echo set')).toEqual([]);
    expect(shell("auth=$(printf 'x-access-token:%s' \"$GH_TOKEN\" | base64 -w0)")).toEqual([]);
    expect(shell('export API_KEY="$OTHER_KEY"')).toEqual([]);
    expect(shell('/usr/bin/printf "%s" "$GH_TOKEN"')).toHaveLength(1);
    expect(shell('sudo printf "%s" "$GH_TOKEN"')).toHaveLength(1);
    expect(shell('base64 "$GH_TOKEN"')).toHaveLength(1);
    expect(shell('printf "%s" "$GH_TOKEN" | base64 "$OTHER_TOKEN"')).toHaveLength(1);
  });

  it("CF-SECARGS-5 a command nested in $( ) or backticks is read, and a quoted or lower-case word is not an expansion", () => {
    expect(shell('answer=$(curl -s -H "apikey: $API_KEY" https://x.test)')).toHaveLength(1);
    expect(shell("echo `curl -H $API_KEY x`; ls")).toHaveLength(1);
    expect(shell("curl -H '$API_KEY' https://x.test")).toEqual([]);
    expect(shell('for key in a b; do rg "$key" x; done')).toEqual([]);
    expect(shell("awk '{ print ($1) }' x.txt | rg -n foo")).toEqual([]);
    expect(shell('rg foo <<<"$log"')).toEqual([]);
  });

  it("CF-SECARGS-6 a workflow's run block is read, an env entry is not, an expression inside a run block is", () => {
    const workflow = [
      "jobs:",
      "  plant:",
      "    runs-on: ubuntu-latest",
      "    steps:",
      "      - name: a",
      "        env:",
      "          GH_TOKEN: ${{ secrets.GH_TOKEN }}",
      "        run: |",
      "          echo start",
      '          curl -H "Authorization: $GH_TOKEN" https://x.test',
      "      - name: b",
      "        run: |",
      '          curl -H "k: ${{ secrets.SERVICE_TOKEN }}" https://x.test',
      "      - name: c",
      '        run: curl -H "k: $OTHER_KEY" https://x.test',
      "      - name: d",
      "        env:",
      "          SERVICE_TOKEN: ${{ secrets.SERVICE_TOKEN }}",
      "        run: bun run x",
      "",
    ].join("\n");
    const found = planted(".github/workflows/plant.yml", workflow);
    expect(found.map((f) => f.line)).toEqual([10, 13, 15]);
    expect(found.map((f) => f.what.match(/\$(\w+)/)?.[1])).toEqual([
      "GH_TOKEN",
      "SERVICE_TOKEN",
      "OTHER_KEY",
    ]);
    // A publishable key in a run block's curl is public (ruling 1).
    expect(
      planted(
        ".github/workflows/plant.yml",
        'jobs:\n  a:\n    steps:\n      - run: curl -H "apikey: $E2E_SUPABASE_PUBLISHABLE_KEY" x\n',
      ),
    ).toEqual([]);
  });

  it("CF-SECARGS-7 a shell file is read whole, and the line of each finding is its own", () => {
    const text = [
      "#!/usr/bin/env bash",
      "set -euo pipefail",
      "x=1",
      'curl -H "k: $API_KEY" https://x.test',
      "",
    ].join("\n");
    const found = planted("scripts/ci/plant.sh", text);
    expect(found).toHaveLength(1);
    expect(found[0]?.line).toBe(4);
  });

  it("CF-SECARGS-8 an unreadable text is a finding, never a silent pass", () => {
    const found = shell("curl -H \"k: $API_KEY' https://x.test");
    expect(found).toHaveLength(1);
    expect(found[0]?.what).toContain("cannot be read");
  });
});
