import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { codeOf, readAllowlist, TREE_SCAN_MS, walkFiles } from "./kit";
import { lastDeclarations } from "./migration-reader";

vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * CF-UNCALLED-1 — A FUNCTION THAT WRITES HAS A CALLER THAT IS NO TEST (INC-2006: `fx_store` kept the
 * day's exchange rates and nothing called it but the tests, which planted their own; prices were never
 * compared on the site and every check was green). Read: the last declaration of every database function
 * whose body inserts, updates or deletes. It passes when its name stands in the application's code
 * (src/, no test and no generated file), in another function's body, or in a statement of the
 * migrations that runs it (a trigger, a schedule, a policy). The rest are lines of
 * uncalled-writers-allowlist.txt with a reason and an end. It MISSES a caller that never runs.
 *
 * INC-2045 — A BODY THE FILES DO NOT HOLD IS READ AS A WRITER. A function whose newest declaration is
 * built at run time (a computed insertion into its live body) has no text here to read, and the census
 * left it out: a writer redeclared that way dropped out of this check in silence. Such a function is
 * now held to the same rule by its name alone, as if it wrote; a reader among them that nothing calls
 * takes its line in the allowlist with that reason.
 */
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const ALLOWLIST = join(HERE, "uncalled-writers-allowlist.txt");
const WRITES =
  /\b(?:INSERT\s+INTO|UPDATE\s+(?:ONLY\s+)?[a-z_."]+(?:\s+(?:AS\s+)?[a-z_]+)?\s+SET|DELETE\s+FROM)\b/i;
const GENERATED = /\.generated\.ts$|integrations\/supabase\/types\.ts$/;

type Body = { name: string; body: string; computed?: boolean };

/** The writers that no given text names, but their own body and the statements that declare or grant them. */
export function uncalledWriters(bodies: Body[], app: string, runs: string): string[] {
  const wordsOf = (text: string) => new Set(text.match(/\w+/g) ?? []);
  const outside = [wordsOf(app), wordsOf(runs)];
  const inBodies = bodies.map(({ name, body }) => ({ of: name, words: wordsOf(body) }));
  return bodies
    .filter(({ name, body, computed }) => {
      if (computed !== true && !WRITES.test(body)) return false;
      return (
        !outside.some((words) => words.has(name)) &&
        !inBodies.some(({ of, words }) => of !== name && words.has(name))
      );
    })
    .map(({ name }) => name)
    .sort();
}

/** The statements of the migrations that run a function by name: a trigger, a policy, a schedule, a job's row. */
export function runningStatements(files: { sql: string }[]): string {
  const found: string[] = [];
  for (const { sql } of files) {
    for (const [text] of sql.matchAll(/\bEXECUTE\s+(?:FUNCTION|PROCEDURE)\s+[\w."]+/gi))
      found.push(text);
    for (const [text] of sql.matchAll(/\bcron\.schedule\([^;]*/gi)) found.push(text);
    for (const [text] of sql.matchAll(
      /\b(?:INSERT\s+INTO|UPDATE)\s+(?:public\.)?scheduled_jobs\b[^;]*/gi,
    ))
      found.push(text);
    for (const [text] of sql.matchAll(/\bCREATE\s+POLICY\b[^;]*/gi)) found.push(text);
  }
  return found.join("\n");
}

const appText = () =>
  walkFiles([join(ROOT, "src")], { ext: ["ts", "tsx"], skipTests: true })
    .filter((file) => !GENERATED.test(file))
    .map((file) => codeOf(readFileSync(file, "utf8")))
    .join("\n");

describe("a function that writes is called by something that is no test (INC-2006)", () => {
  it("CF-UNCALLED-1 every writer of the newest declarations has a caller in the application, in another function or in a statement that runs it, or its line", () => {
    const files = walkFiles([join(ROOT, "supabase/migrations")], { ext: ["sql"] }).map((file) => ({
      sql: readFileSync(file, "utf8"),
    }));
    const bodies = [...lastDeclarations(ROOT)].map(([name, declared]) => ({
      name,
      body: declared.body,
      computed: declared.computed === true,
    }));
    expect(bodies.length).toBeGreaterThan(400);
    // INC-2045: the run-time bodies are in the census, so this number may only be read, never be zero by a filter
    expect(bodies.filter((entry) => entry.computed).length).toBeGreaterThan(0);
    const found = uncalledWriters(bodies, appText(), runningStatements(files));
    const allowed = readAllowlist(ALLOWLIST, found);
    expect(found.filter((name) => !allowed.has(name))).toEqual([]);
  });

  it("CF-UNCALLED-2 planted: a writer named by a test alone is found; one the application, another function, a trigger, a schedule or a job's row names is not, nor is a reader", () => {
    const write = "BEGIN INSERT INTO public.t VALUES (1); END";
    const bodies = [
      { name: "kept_alone", body: `${write} -- kept_alone` },
      { name: "kept_app", body: write },
      { name: "kept_inner", body: "UPDATE public.t AS x SET a = 1" },
      { name: "outer_fn", body: "PERFORM public.kept_inner()" },
      { name: "kept_trigger", body: write },
      { name: "kept_cron", body: "DELETE FROM public.t" },
      { name: "kept_job", body: write },
      { name: "only_reads", body: "SELECT 1 FROM public.t FOR UPDATE" },
    ];
    const runs = runningStatements([
      {
        sql: "CREATE TRIGGER a AFTER INSERT ON t FOR EACH ROW EXECUTE FUNCTION public.kept_trigger();",
      },
      { sql: "SELECT cron.schedule('x', '1 * * * *', 'SELECT public.kept_cron()');" },
      { sql: "INSERT INTO public.scheduled_jobs (job, core) VALUES ('j', 'kept_job');" },
      { sql: "DO $$ BEGIN PERFORM public.kept_alone(); END $$;" },
    ]);
    expect(uncalledWriters(bodies, 'rpc("kept_app")', runs)).toEqual(["kept_alone"]);
  });

  it("CF-UNCALLED-3 planted (INC-2045): a body built at run time is held by its name alone: found when nothing names it, passed when the application does", () => {
    const bodies = [
      { name: "built_alone", body: "", computed: true },
      { name: "built_called", body: "", computed: true },
      { name: "empty_reader", body: "" },
    ];
    expect(uncalledWriters(bodies, 'rpc("built_called")', "")).toEqual(["built_alone"]);
  });
});
