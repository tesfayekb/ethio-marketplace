import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TREE_SCAN_MS } from "./conformance/kit";
import { lastDeclarations, sqlCodeOf } from "./conformance/migration-reader";
import {
  classProblems,
  migrationSurfaceOffenders,
  parseSurface,
  type DeclaredBody,
} from "./public-surface";

describe("shared public-surface parser", () => {
  it("SLB-6 the migration CLI and lint parse the planted roles line identically", () => {
    const dir = mkdtempSync(join(tmpdir(), "surface-parser-"));
    try {
      const text = "planted | anon, authenticated | shared reader proof\n";
      const path = join(dir, "allow.txt");
      writeFileSync(path, text);
      expect(
        JSON.parse(
          execFileSync("bun", ["scripts/public-surface.ts", "--parse", path], { encoding: "utf8" }),
        ),
      ).toEqual(parseSurface(text));
      const sqlPath = join(dir, "grant.sql");
      writeFileSync(
        sqlPath,
        "GRANT EXECUTE ON FUNCTION public.planted(text) TO anon, authenticated;",
      );
      expect(
        execFileSync("bun", ["scripts/public-surface.ts", "--migration", path, sqlPath], {
          encoding: "utf8",
        }),
      ).toBe("");
      writeFileSync(sqlPath, "GRANT EXECUTE ON FUNCTION public.planted(text) TO PUBLIC;");
      expect(
        execFileSync("bun", ["scripts/public-surface.ts", "--migration", path, sqlPath], {
          encoding: "utf8",
        }),
      ).toContain("planted (public)");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it("SLB-7 a grant whose object a later migration drops is no offender; the same grant without the drop is (DEC-357)", () => {
    const root = mkdtempSync(join(tmpdir(), "surface-drops-"));
    try {
      const migrations = join(root, "supabase", "migrations");
      mkdirSync(migrations, { recursive: true });
      const allow = join(root, "allow.txt");
      writeFileSync(allow, "listed | anon | planted\n");
      const grant = join(migrations, "001_grant.sql");
      writeFileSync(
        grant,
        "GRANT EXECUTE ON FUNCTION public.gone_fn(uuid) TO authenticated;\n" +
          "GRANT SELECT ON public.gone_table TO anon;\n",
      );
      const judge = () =>
        execFileSync("bun", ["scripts/public-surface.ts", "--migration", allow, grant, root], {
          encoding: "utf8",
        });
      expect(judge()).toBe(`${grant}: gone_fn (authenticated)\n${grant}: gone_table (anon)\n`);
      writeFileSync(
        join(migrations, "002_drop.sql"),
        "DROP FUNCTION public.gone_fn(uuid);\nDROP TABLE public.gone_table;\n",
      );
      expect(judge()).toBe("");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
  it("SLB-8 a name listed twice is refused by name and line, in the parser and the CLI the migration guard runs (INC-443)", () => {
    const planted = "known | authenticated | read\nother | anon | read\nknown | anon | again\n";
    expect(() => parseSurface(planted)).toThrow("public surface: repeated name known on line 3");
    const root = mkdtempSync(join(tmpdir(), "surface-repeat-"));
    try {
      const path = join(root, "allowlist.txt");
      writeFileSync(path, planted);
      expect(() =>
        execFileSync("bun", ["scripts/public-surface.ts", "--parse", path], {
          encoding: "utf8",
          stdio: "pipe",
        }),
      ).toThrow("repeated name known on line 3");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
    // the real allowlist names each surface once
    const real = parseSurface(readFileSync("scripts/public-surface-allowlist.txt", "utf8"));
    expect(real.filter(({ name }) => name === "transition_listing")).toHaveLength(1);
  });
  it("SLB-10 a GRANT then a REVOKE of the same role in one file is closed; a REVOKE then a GRANT, or a REVOKE of another role, is open (INC-1262)", () => {
    const none = parseSurface("known | authenticated | read");
    const grant = "GRANT EXECUTE ON FUNCTION public.planted(uuid) TO anon, authenticated;\n";
    const revoke =
      "REVOKE ALL ON FUNCTION public.planted(uuid) FROM PUBLIC, anon, authenticated;\n";
    expect(migrationSurfaceOffenders(grant + revoke, none)).toEqual([]);
    expect(migrationSurfaceOffenders(revoke + grant, none)).toEqual([
      "planted (anon)",
      "planted (authenticated)",
    ]);
    expect(
      migrationSurfaceOffenders(
        `${grant}REVOKE EXECUTE ON FUNCTION public.planted(uuid) FROM anon;\n`,
        none,
      ),
      "only the revoked role closes",
    ).toEqual(["planted (authenticated)"]);
    expect(
      migrationSurfaceOffenders(
        `${grant}-- REVOKE ALL ON FUNCTION public.planted(uuid) FROM anon, authenticated;\n`,
        none,
      ),
      "a revoke in a comment closes nothing",
    ).toEqual(["planted (anon)", "planted (authenticated)"]);
    expect(
      migrationSurfaceOffenders(
        grant + "REVOKE EXECUTE ON FUNCTION public.other(uuid) FROM anon, authenticated;\n",
        none,
      ),
      "another object's revoke closes nothing",
    ).toEqual(["planted (anon)", "planted (authenticated)"]);
    expect(
      migrationSurfaceOffenders(
        "FOREACH f IN ARRAY ARRAY['public.planted()'] LOOP EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO anon', f); END LOOP;\n" +
          "REVOKE EXECUTE ON FUNCTION public.planted() FROM anon;\n",
        none,
      ),
      "a format-grant loop is closed by a later revoke",
    ).toEqual([]);
    // The file the self-test of check-migrations.sh reads, through the CLI.
    expect(
      migrationSurfaceOffenders(
        readFileSync("scripts/fixtures/public-grant-revoked-example.sql", "utf8"),
        none,
      ),
    ).toEqual([]);
  });
  it("refuses malformed roles and the old two-field shape", () => {
    expect(() => parseSurface("known | owner | read")).toThrow("invalid role");
    expect(() => parseSurface("known | read")).toThrow("malformed line");
  });
  it("PUBLIC covers anon and authenticated and format-grant loops keep roles", () => {
    const entries = parseSurface("known | public | pure shape");
    expect(
      migrationSurfaceOffenders(
        "GRANT EXECUTE ON FUNCTION public.known() TO anon, authenticated;",
        entries,
      ),
    ).toEqual([]);
    expect(
      migrationSurfaceOffenders(
        "FOREACH f IN ARRAY ARRAY['public.known()'] LOOP EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO anon', f); END LOOP;",
        parseSurface("known | authenticated | read"),
      ),
    ).toEqual(["known (anon)"]);
  });
});

/**
 * Cursor stage 5, lane C-2 (INC-846, INC-1439) — THE CLASS OF WHAT A SIGNED-OUT CALLER MAY RUN
 * (SLB-11, SLB-12). The real allowlist is read against the newest declarations of the migrations;
 * each rule is also proven on planted lines through the same function.
 */
const real = () => parseSurface(readFileSync("scripts/public-surface-allowlist.txt", "utf8"));
const readDeclared = (): ((name: string) => DeclaredBody) => {
  const last = lastDeclarations(process.cwd());
  return (name) => {
    const found = last.get(name);
    if (found === undefined) return { kind: "none" };
    return found.computed === true
      ? { kind: "computed" }
      : { kind: "body", code: sqlCodeOf(found.body) };
  };
};
// Reading the migrations parses the whole tree (3698 ms and 4019 ms for the two tests on CI, each
// with its own read, against the 5000 ms default): one read serves both tests, and the two tests
// that read the real tree declare the tree-scan budget the other tree censuses declare.
let declaredNewest: ((name: string) => DeclaredBody) | undefined;
const declaredByMigrations = (): ((name: string) => DeclaredBody) => {
  declaredNewest ??= readDeclared();
  return declaredNewest;
};
const plantedFunctions = (bodies: Record<string, string>): ((name: string) => DeclaredBody) => {
  return (name) => {
    const text = Object.hasOwn(bodies, name) ? bodies[name] : undefined;
    return text === undefined ? { kind: "none" } : { kind: "body", code: sqlCodeOf(text) };
  };
};

describe("the class of an anon function (INC-846, INC-1439)", () => {
  it(
    "SLB-11 every allowlist line that grants a function to anon names its class; a table, a retired line and an authenticated-only line need none",
    () => {
      expect(classProblems(real(), declaredByMigrations())).toEqual([]);
      const declared = plantedFunctions({
        no_class_fn: "SELECT 1",
        zero_bound_fn: "SELECT 1",
        public_fn: "SELECT 1",
        classed_fn: "SELECT 1",
        pure_fn: "SELECT 1",
        auth_fn: "SELECT 1",
        old_fn: "SELECT 1",
      });
      const planted = parseSurface(
        [
          "no_class_fn | anon,authenticated | a read",
          "zero_bound_fn | anon | class: bounded 0; a read",
          "public_fn | public | a read",
          "classed_fn | anon | class: bounded 50; a read",
          "pure_fn | anon | class: pure; a read",
          "auth_fn | authenticated | a read",
          "old_fn | anon,authenticated | RETIRED (planted): browser EXECUTE revoked",
          "some_table | anon | column grants",
        ].join("\n"),
      );
      expect(classProblems(planted, declared)).toEqual([
        "no_class_fn: an anon function line names no class",
        "zero_bound_fn: an anon function line names no class",
        "public_fn: an anon function line names no class",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "SLB-12 a metered line's function calls door_context or rate_gate in its newest body; a call named only in a comment does not count",
    () => {
      expect(classProblems(real(), declaredByMigrations())).toEqual([]);
      const declared = plantedFunctions({
        gated_fn: "BEGIN PERFORM public.door_context('x'); RETURN 1; END",
        limited_fn: "BEGIN PERFORM public.rate_gate('x', 'y'); RETURN 1; END",
        bare_fn: "BEGIN RETURN 1; END",
        commented_fn: "BEGIN -- PERFORM public.door_context('x');\n RETURN 1; END",
      });
      const planted = parseSurface(
        [
          "gated_fn | anon | class: metered; a read",
          "limited_fn | anon | class: metered; a read",
          "bare_fn | anon | class: metered; a read",
          "commented_fn | anon | class: metered; a read",
        ].join("\n"),
      );
      expect(classProblems(planted, declared)).toEqual([
        "bare_fn: class: metered, but its newest declaration calls neither door_context nor rate_gate",
        "commented_fn: class: metered, but its newest declaration calls neither door_context nor rate_gate",
      ]);
      expect(
        classProblems(parseSurface("late_fn | anon | class: metered; a read"), () => ({
          kind: "computed",
        })),
      ).toEqual(["late_fn: class: metered, but its newest declaration is computed"]);
    },
    TREE_SCAN_MS,
  );
});
