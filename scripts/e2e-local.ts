/**
 * INC-1423 — THE LOCAL BROWSER-TEST RUN HANDS ITS KEYS TO ITS CHILDREN BY ENVIRONMENT ONLY.
 *
 * `bun run e2e:local -- <spec> --grep <id>` is this file. It reads the backend's keys from its OWN
 * environment (`E2E_SUPABASE_*`, from the operator's `~/.ethio-e2e.env`), builds the environment of
 * each child here, and starts the child with it: no key is written into any process's command line
 * (the old script wrote `NAME=$VALUE` words after `env`). What the run sets is exactly what it set
 * before — CI's `e2e-build` environment mirrored (docs/features/e2e-harness.md): the browser guards
 * first, then the build, then the tests on the built server.
 *
 * `launchPlan` is the one pure function (the test reads it); `scripts/conformance/secret-args.ts`
 * judges that no script of package.json, no shell file and no workflow step expands a secret-named
 * variable into a command's arguments.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { errorText } from "../src/lib/error-text";

/** The hosting platform's own variables: the run never inherits them (they steer vite's dev server). */
const UNSET = ["LOVABLE_SANDBOX", "DEV_SERVER__PROJECT_PATH"] as const;

export type LaunchStep = {
  label: string;
  program: "bun" | "vite" | "playwright";
  args: string[];
  env: Record<string, string>;
};

/** The parent's environment, as strings, without the platform's variables. */
function inherited(parent: NodeJS.ProcessEnv): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(parent))
    if (value !== undefined && !UNSET.some((unset) => unset === name)) out[name] = value;
  return out;
}

/**
 * A shell's `$NAME` for a variable that may be unset reads as an empty string; the old script's
 * words were exactly that, and the app-target check names an empty address ("(unset)").
 */
function valueOf(parent: NodeJS.ProcessEnv, name: string): string {
  return parent[name] ?? "";
}

/** A shell's `${NAME:-fallback}`: unset or empty takes the fallback. */
function orDefault(parent: NodeJS.ProcessEnv, name: string, fallback: string): string {
  const value = parent[name];
  return value === undefined || value === "" ? fallback : value;
}

/** The backend's address and keys, under the four names the app and the build read. */
function backendEnv(parent: NodeJS.ProcessEnv): Record<string, string> {
  const url = valueOf(parent, "E2E_SUPABASE_URL");
  const publishable = valueOf(parent, "E2E_SUPABASE_PUBLISHABLE_KEY");
  return {
    VITE_SUPABASE_URL: url,
    VITE_SUPABASE_PUBLISHABLE_KEY: publishable,
    SUPABASE_URL: url,
    SUPABASE_PUBLISHABLE_KEY: publishable,
  };
}

/** The five steps of a local run, in order; `testArgs` are the words a person typed after the script. */
export function launchPlan(parent: NodeJS.ProcessEnv, testArgs: string[]): LaunchStep[] {
  const base = inherited(parent);
  return [
    { label: "i18n:map-guard", program: "bun", args: ["run", "i18n:map-guard"], env: base },
    {
      label: "e2e-port-guard",
      program: "bun",
      args: ["run", "scripts/e2e-port-guard.ts"],
      env: base,
    },
    {
      label: "e2e-browser-guard",
      program: "bun",
      args: ["run", "scripts/e2e-browser-guard.ts"],
      env: base,
    },
    {
      label: "build",
      program: "vite",
      args: ["build"],
      env: { ...base, VITE_E2E: "1", NITRO_PRESET: "node-server", ...backendEnv(parent) },
    },
    {
      label: "tests",
      program: "playwright",
      args: ["test", ...testArgs],
      env: {
        ...base,
        VITE_E2E: "1",
        E2E_SERVE_BUILT: "1",
        E2E_FAKE_TRANSLATE: "1",
        E2E_FAKE_GEOCODE: "1",
        GEMINI_FAKE: "1",
        E2E_WORKERS: orDefault(parent, "E2E_WORKERS", "2"),
        E2E_SHARD: orDefault(parent, "E2E_SHARD", "local"),
        E2E_LOCAL: "1",
        ...backendEnv(parent),
        SUPABASE_SERVICE_ROLE_KEY: valueOf(parent, "E2E_SUPABASE_SERVICE_ROLE_KEY"),
      },
    },
  ];
}

/** Runs the plan in order; the first step that fails ends the run with its status. */
function main(): void {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  for (const step of launchPlan(process.env, process.argv.slice(2))) {
    const program =
      step.program === "bun" ? process.execPath : join(root, "node_modules", ".bin", step.program);
    const result = spawnSync(program, step.args, { cwd: root, env: step.env, stdio: "inherit" });
    if (result.error) {
      console.error(`[e2e:local] ${step.label} did not start: ${errorText(result.error)}`);
      process.exit(1);
    }
    if (result.status !== 0) process.exit(result.status ?? 1);
  }
}

if (import.meta.main) main();
