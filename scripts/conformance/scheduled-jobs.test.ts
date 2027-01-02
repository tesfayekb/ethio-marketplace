import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";

import { readAllowlist, TREE_SCAN_MS, walkFiles } from "./kit";
import {
  cronState,
  everySeconds,
  jobFindings,
  listedTables,
  literalJobUses,
  readTree,
  registryCores,
  registryRows,
  unguardedRowCores,
  type Tree,
} from "./scheduled-jobs";

/**
 * Cursor bundle C2a, Part B — THE SCHEDULED JOBS. Every cron line has a registry row with the same
 * interval and runs the registry's runner; no body or CHECK names a job by a literal list. Each rule is
 * proven on a planted bypass through the same functions.
 */

const GOOD: Tree = {
  cron: new Map([
    ["alpha-sweep", { schedule: "*/5 * * * *", command: "SELECT public.job_run('alpha-sweep')" }],
    ["beta-route", { schedule: "*/15 * * * *", command: "SELECT public.job_call('beta-route')" }],
  ]),
  registry: new Map([
    ["alpha-sweep", { kind: "sql", every: 300 }],
    ["beta-route", { kind: "route", every: 900 }],
  ]),
  bodies: new Map([
    [
      "job_call",
      "BEGIN IF NOT EXISTS (SELECT 1 FROM public.scheduled_jobs) THEN RETURN; END IF; END",
    ],
  ]),
  listed: [],
};

describe("the scheduled jobs (Cursor bundle C2a, Part B)", () => {
  it(
    "CF-JOBS-1 the tree: every cron line is a registry row's, every row has a line, no literal list remains",
    () => {
      const tree = readTree(process.cwd());
      expect(jobFindings(tree)).toEqual([]);
      // The census is not blind: thirty-four jobs, twenty-three of them run through job_run (eleven are route jobs).
      expect([...tree.registry.keys()].sort()).toEqual([
        "ad-translation-run",
        "ai-calls-prune",
        "ai-credit-review",
        "case-close",
        "cases-prune",
        "catalog-find-sweep",
        "channel-posts",
        "conversations-erase",
        "desk-learn",
        "error-reports-prune",
        "facet-sizes",
        "feed-index-check",
        "find-refresh",
        "fx-apply",
        "fx-fetch",
        "job-runs-prune",
        "listing-expiry-sweep",
        "minor-close",
        "name-check-catchup",
        "name-folds-rebuild",
        "notice-send",
        "notices-prune",
        "rate-limits-prune",
        "saved-match",
        "saved-news",
        "screening-run",
        "screening-test-run",
        "search-terms",
        "search-words",
        "seller-away-return",
        "seller-name-sweep",
        "storage-purge",
        "suspension-end",
        "telegram-send",
      ]);
      expect(
        [...tree.cron.values()].filter((cron) => cron.command.includes("job_run(")).length,
      ).toBe(23);
    },
    TREE_SCAN_MS,
  );

  it("CF-JOBS-2 a cron line with no registry row, a row with no line, another interval or another runner is named", () => {
    expect(jobFindings(GOOD)).toEqual([]);
    const extra: Tree = {
      ...GOOD,
      cron: new Map([
        ...GOOD.cron,
        ["gamma", { schedule: "7 * * * *", command: "SELECT public.job_run('gamma')" }],
      ]),
    };
    expect(jobFindings(extra)).toEqual(["cron line gamma has no registry row"]);
    const bare: Tree = { ...GOOD, cron: new Map([...GOOD.cron].slice(0, 1)) };
    expect(jobFindings(bare)).toEqual(["registry row beta-route has no cron line"]);
    const slow: Tree = {
      ...GOOD,
      cron: new Map([
        ["alpha-sweep", { schedule: "7 * * * *", command: "SELECT public.job_run('alpha-sweep')" }],
        ...[...GOOD.cron].slice(1),
      ]),
    };
    expect(jobFindings(slow)).toEqual([
      "cron line alpha-sweep: every 3600 s, the registry says 300",
    ]);
    const direct: Tree = {
      ...GOOD,
      cron: new Map([
        ["alpha-sweep", { schedule: "*/5 * * * *", command: "SELECT public.alpha_core()" }],
        ...[...GOOD.cron].slice(1),
      ]),
    };
    expect(jobFindings(direct)).toEqual([
      'cron line alpha-sweep: runs "SELECT public.alpha_core()", not "SELECT public.job_run(\'alpha-sweep\')"',
    ]);
  });

  it("CF-JOBS-3 a body that lists a registered job by literal, and a table whose CHECK still lists jobs, are named", () => {
    const names = new Set(["name-check-catchup", "alpha-sweep"]);
    expect(literalJobUses("IF p_job NOT IN ('name-check-catchup') THEN", names)).toEqual([
      "name-check-catchup",
    ]);
    expect(literalJobUses("IF p_job IN ('x', 'alpha-sweep') THEN", names)).toEqual(["alpha-sweep"]);
    expect(literalJobUses("WHERE job = 'name-check-catchup'", names)).toEqual([
      "name-check-catchup",
    ]);
    expect(literalJobUses("WHERE s.job = p_job AND s.kind = 'route'", names)).toEqual([]);
    const planted: Tree = {
      ...GOOD,
      bodies: new Map([
        ["job_pause_set", "BEGIN IF p_job NOT IN ('beta-route') THEN RETURN; END IF; END"],
      ]),
      listed: ["job_leases"],
    };
    expect(jobFindings(planted)).toEqual([
      "job_pause_set: names the job beta-route by a literal",
      "job_leases: a CHECK still holds a literal list of jobs",
    ]);
  });

  it("CF-JOBS-4 the readers: cron lines in a DO block or a dollar-quoted command, a drop, the registry's seed and a CHECK's drop", () => {
    const files = [
      {
        name: "001.sql",
        sql: [
          "SELECT cron.schedule('one', '*/5 * * * *', 'SELECT public.a()');",
          "SELECT cron.schedule('two', '41 4 * * *', $cmd$SELECT public.job_call('two')$cmd$);",
          "-- SELECT cron.schedule('ghost', '* * * * *', 'SELECT 1');",
          "CREATE TABLE public.job_runs (\n  job text NOT NULL CHECK (job IN ('two')),\n  ts integer\n);",
        ].join("\n"),
      },
      {
        name: "002.sql",
        sql: [
          "DO $d$ BEGIN",
          "  PERFORM cron.unschedule('one');",
          "  PERFORM cron.schedule('one', '*/5 * * * *', 'SELECT public.job_run(''one'')');",
          "END $d$;",
          "SELECT cron.unschedule('two');",
          "INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('one', 'sql', 'a', 300), ('three', 'route', NULL, 900);",
          "DO $p$ BEGIN INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('scratch', 'sql', 'a', 60); END $p$;",
        ].join("\n"),
      },
    ];
    expect([...cronState(files)]).toEqual([
      ["one", { schedule: "*/5 * * * *", command: "SELECT public.job_run('one')" }],
    ]);
    expect([...registryRows(files)]).toEqual([
      ["one", { kind: "sql", every: 300 }],
      ["three", { kind: "route", every: 900 }],
    ]);
    expect(listedTables(files.slice(0, 1))).toEqual(["job_runs"]);
    expect(
      listedTables([
        ...files,
        { name: "003.sql", sql: "ALTER TABLE public.job_runs DROP CONSTRAINT job_runs_job_check;" },
      ]),
    ).toEqual([]);
    expect(everySeconds("*/5 * * * *")).toBe(300);
    expect(everySeconds("17 * * * *")).toBe(3600);
    expect(everySeconds("43 3 * * *")).toBe(86400);
    expect(everySeconds("0 0 * * 1")).toBeNull();
  });

  it(
    "CF-JOB-ROWS-1 the tree: a sql job's core that writes for each row holds that write in the row's own block and counts the failed rows",
    () => {
      const root = process.cwd();
      const files = walkFiles([join(root, "supabase", "migrations")], { ext: ["sql"] })
        .sort((a, b) => basename(a).localeCompare(basename(b)))
        .map((file) => ({ name: basename(file), sql: readFileSync(file, "utf8") }));
      const bodies = readTree(root).bodies;
      const found = unguardedRowCores(bodies, registryCores(files).values());
      const allowed = readAllowlist("scripts/conformance/job-rows-allowlist.txt", found);
      expect(found.filter((name) => !allowed.has(name))).toEqual([]);
      // The census is not blind: the two cores that hold each row in its own block are read and pass.
      for (const name of ["conversations_erase_core", "minor_close_core"]) {
        const open = (bodies.get(name) ?? "").replace(/EXCEPTION WHEN OTHERS THEN/, "");
        expect(unguardedRowCores(new Map([[name, open]]), [name]), name).toEqual([name]);
        expect(found, name).not.toContain(name);
      }
    },
    TREE_SCAN_MS,
  );

  it("CF-JOB-ROWS-2 planted: a loop that writes with no block of its own, and one whose only block is in an inner loop, are named", () => {
    const core = (loop: string, answer = "jsonb_build_object('failed', v_failed)") =>
      new Map([["planted_core", `BEGIN ${loop} RETURN ${answer}; END`]]);
    const named = (bodies: Map<string, string>) => unguardedRowCores(bodies, ["planted_core"]);
    const held =
      "FOR v_id IN SELECT id FROM public.t LOOP BEGIN DELETE FROM public.t WHERE id = v_id; EXCEPTION WHEN OTHERS THEN v_failed := v_failed + 1; END; END LOOP;";
    expect(named(core(held))).toEqual([]);
    expect(named(core(held, "v_count"))).toEqual(["planted_core"]);
    expect(named(core("FOR v_id IN SELECT 1 LOOP UPDATE public.t SET a = 1; END LOOP;"))).toEqual([
      "planted_core",
    ]);
    expect(
      named(core("FOREACH v_id IN ARRAY v LOOP PERFORM public.thing(v_id); END LOOP;")),
    ).toEqual(["planted_core"]);
    expect(
      named(
        core(
          "FOR v_p IN SELECT 1 LOOP FOR v_a IN SELECT 1 LOOP BEGIN DELETE FROM public.t; EXCEPTION WHEN OTHERS THEN NULL; END; END LOOP; END LOOP;",
        ),
      ),
    ).toEqual(["planted_core"]);
    expect(
      named(
        core(
          "FOR v_p IN SELECT 1 LOOP BEGIN FOR v_a IN SELECT 1 LOOP DELETE FROM public.t; END LOOP; EXCEPTION WHEN OTHERS THEN NULL; END; END LOOP;",
        ),
      ),
    ).toEqual([]);
    // a case's END is not a block's, a raised exception is no handler, a locking read is no write
    expect(
      named(
        core(
          "FOR v_id IN SELECT 1 LOOP BEGIN PERFORM 1 FROM public.t FOR UPDATE SKIP LOCKED; UPDATE public.t x SET a = CASE WHEN a THEN 1 END; RAISE EXCEPTION 'x'; END; END LOOP;",
        ),
      ),
    ).toEqual(["planted_core"]);
    // a wrapper's work is read in the core it hands it to
    expect(
      unguardedRowCores(
        new Map([
          ["planted", "SELECT public.planted_core(NULL)"],
          ["planted_core", "BEGIN LOOP DELETE FROM public.t; END LOOP; END"],
        ]),
        ["planted"],
      ),
    ).toEqual(["planted_core"]);
  });
});
