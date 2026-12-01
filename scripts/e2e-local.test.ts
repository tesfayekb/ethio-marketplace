import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { launchPlan } from "./e2e-local";

/**
 * INC-1423 — the local browser-test run hands its keys to its children by environment only.
 * `scripts/e2e-local.ts` is the launcher `bun run e2e:local` calls; its plan is data, so this test
 * reads it: the values below are made at run time (rule 50), never a literal.
 */
const fresh = (label: string) => `${label}-${randomBytes(8).toString("hex")}`;

const VALUES = {
  E2E_SUPABASE_URL: fresh("url"),
  E2E_SUPABASE_PUBLISHABLE_KEY: fresh("publishable"),
  E2E_SUPABASE_SERVICE_ROLE_KEY: fresh("service"),
};

const PARENT: NodeJS.ProcessEnv = {
  PATH: "/usr/bin",
  HOME: "/home/x",
  LOVABLE_SANDBOX: "1",
  DEV_SERVER__PROJECT_PATH: "/project",
  ...VALUES,
};

const step = (plan: ReturnType<typeof launchPlan>, label: string) => {
  const found = plan.find((candidate) => candidate.label === label);
  if (found === undefined) throw new Error(`no step ${label}`);
  return found;
};

describe("the local run hands its keys by environment only (INC-1423)", () => {
  it("ELL-1 five steps in the old script's order: three guards, the build, the tests", () => {
    const plan = launchPlan(PARENT, []);
    expect(plan.map((s) => [s.label, s.program])).toEqual([
      ["i18n:map-guard", "bun"],
      ["e2e-port-guard", "bun"],
      ["e2e-browser-guard", "bun"],
      ["build", "vite"],
      ["tests", "playwright"],
    ]);
    expect(step(plan, "build").args).toEqual(["build"]);
  });

  it("ELL-2 no value of the backend is in any step's arguments, whatever a person typed", () => {
    const typed = ["e2e/a.spec.ts", "--grep", "A-1 b", "--project=desktop-1280"];
    const plan = launchPlan(PARENT, typed);
    for (const planned of plan)
      for (const value of Object.values(VALUES))
        expect(planned.args.join("\u0000")).not.toContain(value);
    expect(step(plan, "tests").args).toEqual(["test", ...typed]);
  });

  it("ELL-3 the build and the tests receive the address and both publishable names by environment", () => {
    const plan = launchPlan(PARENT, []);
    for (const label of ["build", "tests"]) {
      const env = step(plan, label).env;
      expect(env["VITE_SUPABASE_URL"]).toBe(VALUES.E2E_SUPABASE_URL);
      expect(env["SUPABASE_URL"]).toBe(VALUES.E2E_SUPABASE_URL);
      expect(env["VITE_SUPABASE_PUBLISHABLE_KEY"]).toBe(VALUES.E2E_SUPABASE_PUBLISHABLE_KEY);
      expect(env["SUPABASE_PUBLISHABLE_KEY"]).toBe(VALUES.E2E_SUPABASE_PUBLISHABLE_KEY);
      expect(env["VITE_E2E"]).toBe("1");
    }
    expect(step(plan, "build").env["NITRO_PRESET"]).toBe("node-server");
  });

  it("ELL-4 the service-role key reaches the tests only, under the app's own name", () => {
    const plan = launchPlan(PARENT, []);
    expect(step(plan, "tests").env["SUPABASE_SERVICE_ROLE_KEY"]).toBe(
      VALUES.E2E_SUPABASE_SERVICE_ROLE_KEY,
    );
    for (const label of ["build", "i18n:map-guard", "e2e-port-guard", "e2e-browser-guard"])
      expect(step(plan, label).env["SUPABASE_SERVICE_ROLE_KEY"]).toBeUndefined();
  });

  it("ELL-5 the stand-in flags, the worker and shard defaults and E2E_LOCAL are what the script set", () => {
    const env = step(launchPlan(PARENT, []), "tests").env;
    expect(env["E2E_SERVE_BUILT"]).toBe("1");
    expect(env["E2E_FAKE_TRANSLATE"]).toBe("1");
    expect(env["E2E_FAKE_GEOCODE"]).toBe("1");
    expect(env["GEMINI_FAKE"]).toBe("1");
    expect(env["E2E_LOCAL"]).toBe("1");
    expect(env["E2E_WORKERS"]).toBe("2");
    expect(env["E2E_SHARD"]).toBe("local");
    const set = step(launchPlan({ ...PARENT, E2E_WORKERS: "4", E2E_SHARD: "3" }, []), "tests").env;
    expect([set["E2E_WORKERS"], set["E2E_SHARD"]]).toEqual(["4", "3"]);
    const empty = step(launchPlan({ ...PARENT, E2E_WORKERS: "", E2E_SHARD: "" }, []), "tests").env;
    expect([empty["E2E_WORKERS"], empty["E2E_SHARD"]]).toEqual(["2", "local"]);
  });

  it("ELL-6 the platform's two variables reach no child, and the rest of the environment does", () => {
    for (const planned of launchPlan(PARENT, [])) {
      expect(planned.env["LOVABLE_SANDBOX"]).toBeUndefined();
      expect(planned.env["DEV_SERVER__PROJECT_PATH"]).toBeUndefined();
      expect(planned.env["PATH"]).toBe("/usr/bin");
      expect(planned.env["HOME"]).toBe("/home/x");
    }
  });

  it("ELL-7 a backend value that is unset reads as an empty string, as the shell's words did", () => {
    const env = step(launchPlan({ PATH: "/usr/bin" }, []), "tests").env;
    expect(env["VITE_SUPABASE_URL"]).toBe("");
    expect(env["SUPABASE_PUBLISHABLE_KEY"]).toBe("");
    expect(env["SUPABASE_SERVICE_ROLE_KEY"]).toBe("");
  });

  it("ELL-8 package.json's e2e:local is the launcher alone: no expansion, no value in any word", () => {
    const manifest: unknown = JSON.parse(readFileSync("package.json", "utf8"));
    const scripts =
      typeof manifest === "object" && manifest !== null ? Reflect.get(manifest, "scripts") : null;
    expect(
      typeof scripts === "object" && scripts !== null ? Reflect.get(scripts, "e2e:local") : null,
    ).toBe("bun run scripts/e2e-local.ts");
  });
});
