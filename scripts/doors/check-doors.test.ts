import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { placeOf, TREE_SCAN_MS } from "../conformance/kit";

import { GRANT_DROPPED_FLOOR, catalogueOf, splitTopLevel, triggerEventsOf } from "./catalogue";
import {
  OWNER_LINE,
  PLANTED_CALLEE_LINE,
  PLANTED_COMPUTED_FILE,
  PLANTED_HELPER_LINE,
  PLANTED_LEAF_REFUSES,
  PLANTED_LEAF_UNREAD,
  PLANTED_LIST_LINE,
  PLANTED_LIST_OFF,
  PLANTED_LIST_THROUGH,
  PLANTED_LIVE_COLUMN_GRANTS,
  PLANTED_LIVE_GRANTS,
  PLANTED_OPEN_FILES,
  PLANTED_OPEN_LINES,
  PLANTED_POLICIES,
  PLANTED_PUBLIC_DATA_LINE,
  PLANTED_PUBLIC_ROLE_FILES,
  PLANTED_READER_LINE,
  PLANTED_ROLE_LINES,
  PLANTED_STEP_UPS,
  PLANTED_STORAGE_FILES,
  READER_SHELL_BODY,
  allow,
  liveFindings,
  plantedCallees,
  plantedCases,
  plantedDropHistory,
  plantedGrant,
  plantedListBody,
  plantedOpenRules,
  plantedReaders,
  plantedStaffRules,
  selfTest,
  staticFindings,
} from "./check-doors";
import { columnsOf, declaredColumns } from "./columns";
import {
  FINDING_KINDS,
  calleeReach,
  doorContextCall,
  judge,
  reasonPolicies,
  rowIndex,
} from "./judge";
import {
  DOOR_CLASSES,
  RESOURCE_FUNCTIONS,
  lineRuleErrors,
  parseManifest,
  scopeModeOf,
} from "./manifest";
import { liveGrants, openRuleFindings, parseOpenRules, type OpenRuleEvidence } from "./open-rules";
import {
  declaredPolicyCalls,
  declaredRoleRules,
  openRulesOf,
  policyCallsOf,
  roleRulesOf,
} from "./policies";
import {
  LIVE_OPEN_RULES_QUERY,
  LIVE_OPEN_RULES_QUERY_FILE,
  LIVE_QUERY,
  LIVE_QUERY_FILE,
  LIVE_STAFF_RULES_QUERY,
  LIVE_STAFF_RULES_QUERY_FILE,
  browserCallable,
  chunkBodiesOf,
  liveRows,
  staticRows,
  treeCallers,
  type DoorRow,
} from "./rows";
import { liveRoleRules, parseStaffRules, staffRuleFindings } from "./staff-rules";
import { declaredStepUps, stepUpsOf } from "./step-ups";

/**
 * CF-DOORS (DEC-333 / DEC-334) — the door guard proves itself, then the tree:
 * the finding kinds each fire on their planted bypass and a clean pair
 * fires nothing (DOORS-1); the manifest's grammar refuses what it must
 * (DOORS-2); the live reader answers the same rows the judge reads and refuses
 * a malformed catalogue (DOORS-3); the repository's own tree reconciles —
 * every browser-callable function has its line and every line its door, under
 * the allowlist's census lines only (DOORS-4); the live query is a file the
 * script prints verbatim, its clauses on their own lines (DOORS-5, INC-1070);
 * the live judgement reads the same tree census as the static one, so the one
 * allowlist serves both modes (DOORS-6, INC-1072), and a body the migrations
 * hand over in chunks counts as a caller in both (DOORS-7, INC-1072); a `row:` cell names a
 * column the migrations declare (DOORS-8, F1-3); a DROP + CREATE restates every role the
 * function held, judged by the file from the floor and by the result before it (DOORS-10, F1-5a); a
 * `none:` step-up cell names a permission the migrations declare without step-up (DOORS-11, F1-6a);
 * a reader off the gate is a public reader whose `public-data` holds through every body it names
 * (DOORS-12, F1-7a); a helper's `policy` reason names standing policies that call it (DOORS-13,
 * F1-7a, INC-1212); a dynamic grant on a proof's pg_temp copy is no public grant (DOORS-14, F1-7a);
 * a body on the gate keeps the shell exactly when it spends a dial (DOORS-15, F1-7c ruling 1); a
 * country, category or scope argument is read through the list rule or stands on an allowlist line
 * (DOORS-18, cursor-bundle-2, DEC-423); a line names every code its door's callees refuse, followed
 * transitively, and a chain the judge cannot read is named (DOORS-22, cursor-bundle-7c, INC-1301).
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// The tests that read the repository's own migration tree declare this limit (F1-4b, DOORS-6's
// second occurrence): the first read walks every migration file, and the tree only grows — 4.1 s on
// CI's runner at 1350b00, 6.1 to 6.8 s once F1-4a's files joined it — so the default 5 s cannot hold.
// Later reads in the same process reuse it (scripts/doors/once.ts). A test that reads no tree keeps
// the default.
const TREE_READ_MS = 20_000;

/** The losses of a history whose second file at `stamp` holds `sql` alone (no re-creation). */
function catalogueDrop(stamp: string, sql: string) {
  return catalogueOf([
    {
      file: "supabase/migrations/20260101000000_planted.sql",
      sql: `CREATE FUNCTION public.e2e_planted_owner(p_id uuid) RETURNS jsonb LANGUAGE plpgsql AS $function$ BEGIN RETURN '{}'::jsonb; END $function$;\n${plantedGrant("authenticated, service_role")}\n`,
    },
    { file: `supabase/migrations/${stamp}_planted.sql`, sql },
  ]).dropped;
}

/**
 * A row as the live catalogue's one-line definition prints it: the header with its argument names and types
 * (what the live reader reads the names from), then the body.
 */
function liveDefinitionOf(row: DoorRow): string {
  const types = splitTopLevel(row.key.slice(row.key.indexOf("(") + 1, -1));
  const args = types
    .map((type, at) => `${row.argNames?.[at] ? `${row.argNames[at]} ` : ""}${type}`)
    .join(", ");
  const body = row.body.replace(/[\t\r\n]+/g, " ");
  return `CREATE OR REPLACE FUNCTION public.${row.name}(${args}) RETURNS void AS $function$ ${body} $function$`;
}

describe("check-doors (CF-DOORS)", () => {
  it("DOORS-1 every finding kind fires on its planted fixture; the clean pair fires nothing", () => {
    expect(selfTest()).toEqual([]);
    const kinds = plantedCases().map((planted) => planted.kind);
    for (const kind of FINDING_KINDS) expect(kinds).toContain(kind);
    expect(kinds).toContain("clean");
  });

  it("DOORS-2 the manifest grammar refuses malformed and self-contradicting lines", () => {
    const bad = [
      "x(uuid) | owner | authenticated | - | - | draft | - | - | draft | -", // ten cells
      "x(uuid) | nobody | authenticated | - | - | draft | - | - | draft | - | -", // unknown class
      "x(uuid) | owner | anon,authenticated | - | - | draft | - | - | draft | - | -", // anon on an owner line
      "x(uuid) | staff | authenticated | - | row | staff_config | - | global | staff | - | -", // staff without permission
      "x(uuid) | staff | authenticated | a:b | - | staff_config | - | global | staff | - | -", // staff without step-up
      "x(uuid) | owner | authenticated | - | - | - | - | - | draft | - | -", // a door without a dial
      "x(uuid) | signed-in-reader | authenticated | - | - | draft | - | - | - | - | -", // a reader with a dial
      "x(uuid) | staff | authenticated | a:b | row | staff_config | - | - | staff | - | -", // staff without country
      "x(uuid) | helper | authenticated | - | - | - | - | - | - | - | because", // helper reason word
      "x(uuid) | owner | authenticated | - | - | draft | - | - | draft | Bad-Code | -", // malformed code
      "x(uuid) | owner | authenticated | - | - | draft | - | - | draft | - | -\nx(uuid) | owner | authenticated | - | - | draft | - | - | draft | - | -", // duplicate
    ];
    for (const text of bad) expect(parseManifest(text).errors.length, text).toBeGreaterThan(0);
    const rest = " | owner | authenticated | - | - | draft | - | - | draft | - | -";
    const badKeys = [
      "X(uuid)", // the name's rule
      "x(uuid,Text)", // an argument's rule
      "x(uuid", // no closing parenthesis
      "x(uuid,)", // an empty argument
      "x((uuid))", // a parenthesis inside the arguments
    ];
    for (const key of badKeys)
      expect(
        parseManifest(key + rest).errors.map((e) => e.what),
        key,
      ).toEqual([`malformed key ${key}`]);
    expect(parseManifest("x(uuid,text[],timestamp with time zone)" + rest).errors).toEqual([]);
    expect(
      parseManifest("x() | helper | anon,authenticated | - | - | - | - | - | - | - | policy p_read")
        .errors,
    ).toEqual([]);
    const good = parseManifest(
      "y(uuid,text) | staff | authenticated | listings:review | row | staff_moderation | listing.reviewed | row:listings.home_country_code | staff | notFound,alreadyDone | -",
    );
    expect(good.errors).toEqual([]);
    const line = good.lines.get("y(uuid,text)");
    expect(line?.codes).toEqual(["notFound", "alreadyDone"]);
    expect(line === undefined ? null : scopeModeOf(line)).toBe("match");
    expect(line === undefined ? [] : lineRuleErrors(line)).toEqual([]);
    expect(DOOR_CLASSES).toHaveLength(7);
  });

  it("DOORS-3 the live reader answers the judge's rows and refuses a malformed catalogue", () => {
    const def =
      "CREATE OR REPLACE FUNCTION public.e2e_planted_owner(p_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER AS $function$ BEGIN v_ctx := public.door_context('owner', NULL, NULL, 'draft'); RETURN jsonb_build_object('ok', true); EXCEPTION WHEN SQLSTATE 'P0D01' THEN RETURN public.door_refused('x', 'draft', SQLERRM); END $function$";
    const rows = liveRows(`e2e_planted_owner(uuid)\tv\tt\tf\tt\tf\t\t${def}\n`);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.authenticated).toBe(true);
    expect(browserCallable(rows[0] ?? { anon: false, authenticated: false })).toBe(true);
    expect(doorContextCall(rows[0]?.body ?? "")).toEqual([
      { literal: "owner" },
      null,
      null,
      { literal: "draft" },
      null,
      null,
    ]);
    const manifest = parseManifest(
      "e2e_planted_owner(uuid) | owner | authenticated | - | - | draft | - | - | draft | - | -",
    );
    expect(judge(rows, manifest)).toEqual([]);
    expect(() => liveRows("e2e_planted_owner(uuid)\tv\tt\n")).toThrow(/malformed live row/);
    expect(() => liveRows("")).toThrow(/empty/);
    expect(LIVE_QUERY).toContain("has_function_privilege('anon'");
    expect(LIVE_QUERY).toContain("pg_get_functiondef");
  });

  it(
    "DOORS-6 the live mode judges the tree census too: the tree's own catalogue as a live TSV reconciles under the same allowlist (INC-1072)",
    // Timeout: reads the migrations tree and judges its catalogue; TREE_SCAN_MS * 2 as RT-23 (INC-1394).
    { timeout: TREE_SCAN_MS * 2 },
    () => {
      // The repository's catalogue, spelt as psql -At -F tab would print it.
      const { rows } = staticRows(ROOT);
      const tsv = rows
        .map((row) =>
          [
            row.key,
            row.volatility,
            row.definer ? "t" : "f",
            row.anon ? "t" : "f",
            row.authenticated ? "t" : "f",
            row.trigger ? "t" : "f",
            (row.on ?? []).join(","),
            liveDefinitionOf(row),
          ].join("\t"),
        )
        .join("\n");
      // One live pass over the tree's rows plus a planted browser grant nothing calls (ruling 7 §3:
      // the tree census is walked once; on CI's runner two passes took 5841 ms).
      const stray =
        "e2e_planted_stray(uuid)\tv\tt\tf\tt\tf\t\tCREATE OR REPLACE FUNCTION public.e2e_planted_stray(p_id uuid) RETURNS jsonb LANGUAGE plpgsql AS $function$ BEGIN PERFORM public.door_context('owner', NULL, NULL, 'draft'); RETURN '{}'::jsonb; EXCEPTION WHEN SQLSTATE 'P0D01' THEN RETURN public.door_refused('x', 'draft', SQLERRM); END $function$\n";
      const live = liveFindings(`${tsv}\n${stray}`);
      const isStray = (finding: { key: string }) => finding.key === "e2e_planted_stray(uuid)";
      // The stray fires in live mode as it does in static mode.
      expect(live.filter(isStray).map((finding) => finding.kind)).toContain("grant-without-caller");
      // Every census allowance is a live finding too — none reads as stale (the kit throws), and
      // nothing else fires; DOORS-4 proves the same of the static mode, so the two agree. The one
      // exception is a line whose walk reaches a body a later file rebuilds at apply time: spelt
      // here from the files' text, it lacks the codes the rebuild gave it, which the smoke lane's
      // real catalogue holds.
      const index = rowIndex(rows);
      const rebuilt = new Set(
        rows.filter((row) => calleeReach(row, index).computed.length > 0).map((row) => row.key),
      );
      expect(
        allow(
          live.filter((finding) => !isStray(finding)),
          undefined,
          "live",
        )
          .filter((finding) => !(finding.kind === "class-mismatch" && rebuilt.has(finding.key)))
          .map((finding) => `${finding.kind} ${finding.key}`),
      ).toEqual([]);
    },
  );

  it(
    "DOORS-7 a body the migrations hand over in chunks (migration_text_parts) counts as a caller in the static census, as the live catalogue's assembled body does (INC-1072)",
    { timeout: TREE_READ_MS },
    () => {
      // The tree: attr_import_plan's chunk 2 calls attr_option_norm_v2 — a caller the static
      // catalogue's single-chunk row never showed (the smoke lane's live mode read census line 4
      // as stale on dc3a7162e).
      const { rows } = staticRows(ROOT);
      const callers = treeCallers(ROOT, rows);
      expect(callers("attr_option_norm_v2")).toBe(true);
      expect(
        rows.some(
          (row) =>
            row.name !== "attr_option_norm_v2" && /\battr_option_norm_v2\s*\(/.test(row.body),
        ),
      ).toBe(false);
      // Planted: a chunk whose code calls a function; a chunk that only names it in a comment.
      const root = mkdtempSync(join(tmpdir(), "doors-chunk-"));
      try {
        for (const dir of ["src", "e2e", join("supabase", "migrations")])
          mkdirSync(join(root, dir), { recursive: true });
        writeFileSync(
          join(root, "supabase", "migrations", "20990101000000_planted.sql"),
          [
            "INSERT INTO public.migration_text_parts (fn, seq, body) VALUES ('e2e_planted_assembled', 2, $chunk$",
            "    -- e2e_planted_commented(x) is only named here",
            "    v_out := public.e2e_planted_callee(v_in);",
            "$chunk$);",
          ].join("\n"),
        );
        const planted = treeCallers(root, [], { fresh: true });
        expect(planted("e2e_planted_callee")).toBe(true);
        expect(planted("e2e_planted_commented")).toBe(false);
        expect(planted("e2e_planted_assembled")).toBe(false);
        expect(
          chunkBodiesOf(
            readFileSync(
              join(root, "supabase", "migrations", "20990101000000_planted.sql"),
              "utf8",
            ),
          ).map((chunk) => chunk.name),
        ).toEqual(["e2e_planted_assembled"]);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    },
  );

  it("DOORS-9 the tree is read once per root: a second read is the first's answer, and a fresh read sees a changed root (F1-4b)", () => {
    const root = mkdtempSync(join(tmpdir(), "doors-once-"));
    try {
      for (const dir of ["src", "e2e", join("supabase", "migrations")])
        mkdirSync(join(root, dir), { recursive: true });
      const file = join(root, "supabase", "migrations", "20990101000000_planted.sql");
      const part = (callee: string) =>
        [
          "INSERT INTO public.migration_text_parts (fn, seq, body) VALUES ('e2e_planted_assembled', 2, $chunk$",
          `    v_out := public.${callee}(v_in);`,
          "$chunk$);",
        ].join("\n");
      writeFileSync(file, part("e2e_planted_first"));
      const first = treeCallers(root, []);
      expect(first("e2e_planted_first")).toBe(true);
      // The root changes; a plain read still answers from the first read (never a silent re-read).
      writeFileSync(file, part("e2e_planted_second"));
      expect(treeCallers(root, [])("e2e_planted_second")).toBe(false);
      expect(treeCallers(root, [])("e2e_planted_first")).toBe(true);
      // The explicit option asks for the changed tree, and is what later plain reads then see.
      expect(treeCallers(root, [], { fresh: true })("e2e_planted_second")).toBe(true);
      expect(treeCallers(root, [])("e2e_planted_first")).toBe(false);
      expect(staticRows(root)).toBe(staticRows(root));
      expect(staticRows(root, { fresh: true })).toBe(staticRows(root));
      expect(declaredColumns(root)).toBe(declaredColumns(root));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("DOORS-10 a DROP + CREATE restates every role the function held: the file from the floor, the result before it (F1-5a, ruling 2)", () => {
    const fired = (history: ReturnType<typeof plantedDropHistory>) =>
      history.map((loss) => `${loss.key} ${loss.role} ${loss.judge} ${loss.file}`);
    const atFloor = `${GRANT_DROPPED_FLOOR.slice(0, 8)}120000`;
    // The file's judge: a file at the floor restates authenticated only.
    expect(fired(plantedDropHistory(atFloor, plantedGrant("authenticated")))).toEqual([
      `e2e_planted_owner(uuid) service_role file supabase/migrations/${atFloor}_planted.sql`,
    ]);
    // A later file giving the role back does not excuse a file at the floor.
    expect(
      fired(
        plantedDropHistory(atFloor, plantedGrant("authenticated"), [plantedGrant("service_role")]),
      ),
    ).toHaveLength(1);
    // Good files: both roles restated; the lost role REVOKEd by name.
    expect(plantedDropHistory(atFloor, plantedGrant("authenticated, service_role"))).toEqual([]);
    expect(
      plantedDropHistory(
        atFloor,
        `${plantedGrant("authenticated")}\nREVOKE ALL ON FUNCTION public.e2e_planted_owner(uuid) FROM service_role;`,
      ),
    ).toEqual([]);
    // A drop with no re-creation in its file is not judged.
    expect(catalogueDrop(atFloor, "DROP FUNCTION public.e2e_planted_owner(uuid);")).toEqual([]);
    // The result's judge, below the floor: a loss nothing gives back fires; a loss a later
    // file gives back fires nothing.
    expect(fired(plantedDropHistory("20260601000000", plantedGrant("authenticated")))).toEqual([
      "e2e_planted_owner(uuid) service_role result supabase/migrations/20260601000000_planted.sql",
    ]);
    expect(
      plantedDropHistory("20260601000000", plantedGrant("authenticated"), [
        plantedGrant("service_role"),
      ]),
    ).toEqual([]);
    // The judge's finding names the role and the file.
    const [planted] = plantedCases().filter((c) => c.kind === "grant-dropped");
    expect(
      judge(planted?.rows ?? [], parseManifest(planted?.manifest ?? ""), {
        dropped: planted?.dropped,
      }).map((finding) => `${finding.kind} ${finding.key} (${finding.where})`),
    ).toEqual([
      "grant-dropped e2e_planted_owner(uuid) service_role (supabase/migrations/20990101000000_planted.sql:1)",
    ]);
  });

  it("DOORS-14 a dynamic grant on a proof's pg_temp copy is no public grant; any other unresolved target stays unseen (F1-7a)", () => {
    const unseenOf = (statement: string) =>
      catalogueOf([
        {
          file: "supabase/migrations/20990101000000_planted.sql",
          sql: `DO $$ DECLARE v_r record; BEGIN FOR v_r IN SELECT 'a' AS name, 'uuid' AS def LOOP ${statement}; END LOOP; END $$;\n`,
        },
      ]).unseen.map((grant) => grant.text);
    expect(
      unseenOf(
        "EXECUTE format('REVOKE ALL ON FUNCTION pg_temp.f17a_old_%s(%s) FROM PUBLIC', v_r.name, v_r.def)",
      ),
    ).toEqual([]);
    expect(
      unseenOf(
        "EXECUTE format('REVOKE ALL ON FUNCTION public.%s(%s) FROM PUBLIC', v_r.name, v_r.def)",
      ),
    ).toHaveLength(1);
    expect(
      unseenOf("EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO anon', v_r.name)"),
    ).toHaveLength(1);
  });

  it("DOORS-5 --live-query prints scripts/doors/live-query.sql as it is: whitespace-separated clauses ending in ; (INC-1070)", () => {
    const printed = execFileSync("bun", ["scripts/doors/check-doors.ts", "--live-query"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    expect(printed).toBe(readFileSync(LIVE_QUERY_FILE, "utf8"));
    expect(printed).toBe(LIVE_QUERY);
    expect(printed).toContain("\nfrom pg_proc p\n");
    expect(printed).toContain("\nwhere p.pronamespace = 'public'::regnamespace");
    expect(printed.trimEnd().endsWith(";")).toBe(true);
    // One statement: the clauses never run together once the comment lines are gone.
    const statement = printed
      .split("\n")
      .filter((line) => !line.startsWith("--"))
      .join("\n");
    expect(statement).toMatch(/^select [\s\S]*\nfrom pg_proc p\nwhere [\s\S]*\norder by 1;\n$/);
  });

  it(
    "DOORS-8 a row: cell names a column the migrations declare: the census reads tables, added and renamed columns, never a DO block's scratch table",
    { timeout: TREE_READ_MS },
    () => {
      const sql = [
        "-- CREATE TABLE public.commented (ghost text);",
        "CREATE TABLE public.e2e_planted_prices (",
        "  id uuid PRIMARY KEY,",
        "  country_code char(2) NOT NULL REFERENCES public.countries(code),",
        "  amount numeric(12, 2),",
        "  CONSTRAINT e2e_planted_prices_amount CHECK (amount > 0),",
        "  UNIQUE (country_code, amount)",
        ");",
        "ALTER TABLE public.e2e_planted_prices ADD COLUMN IF NOT EXISTS ends_at timestamptz;",
        "ALTER TABLE ONLY public.e2e_planted_prices RENAME COLUMN amount TO price;",
        "DO $ BEGIN CREATE TEMP TABLE scratch (country text); END $;",
      ].join("\n");
      expect(columnsOf(sql).sort()).toEqual([
        "e2e_planted_prices.amount",
        "e2e_planted_prices.country_code",
        "e2e_planted_prices.ends_at",
        "e2e_planted_prices.id",
        "e2e_planted_prices.price",
      ]);
      const line = (cell: string) =>
        `e2e_planted_staff(uuid) | staff | authenticated | packages:update | row | staff_config | - | row:${cell} | staff | - | -`;
      const columns = new Set(columnsOf(sql));
      const fired = (cell: string) =>
        judge([], parseManifest(line(cell)), { columns }).filter(
          (finding) => finding.kind === "row-column-unknown",
        );
      expect(fired("e2e_planted_prices.country_code")).toEqual([]);
      expect(fired("e2e_planted_prices.country").map((finding) => finding.what)).toEqual([
        "row:e2e_planted_prices.country names a column no migration declares",
      ]);
      expect(fired("scratch.country")).toHaveLength(1);
      expect(fired("commented.ghost")).toHaveLength(1);
      // The tree: every row: cell of the manifest names a declared column.
      const declared = declaredColumns(ROOT);
      expect(declared.has("package_prices.country_code")).toBe(true);
      expect(declared.has("package_prices.country")).toBe(false);
      const cells = [
        ...parseManifest(
          readFileSync(join(ROOT, "scripts", "doors", "manifest.txt"), "utf8"),
        ).lines.values(),
      ]
        .map((entry) => entry.country)
        .flatMap((country) => (country?.kind === "row" ? [country.column] : []));
      expect(cells.length).toBeGreaterThan(0);
      expect(cells.filter((column) => !declared.has(column))).toEqual([]);
    },
  );

  it(
    "DOORS-11 a none: step-up cell holds only over a permission declared without step-up: fires over listings:review, not over listings:reveal (F1-6a ruling 1, Part A)",
    { timeout: TREE_READ_MS },
    () => {
      const planted = stepUpsOf([
        { file: "supabase/migrations/20260101000000_a.sql", sql: PLANTED_STEP_UPS },
        {
          file: "supabase/migrations/20260102000000_b.sql",
          sql: [
            "UPDATE public.permissions p SET requires_step_up = true FROM public.resources r",
            "WHERE r.id = p.resource_id AND (r.name, p.action) IN (('profiles', 'update'), ('roles', 'assign'));",
            "DO $ BEGIN UPDATE public.permissions p SET requires_step_up = v_saved FROM public.resources r",
            "WHERE r.id = p.resource_id AND r.name = 'roles' AND p.action IN ('assign'); END $;",
          ].join("\n"),
        },
      ]);
      expect(planted("listings:review")).toBe(true);
      expect(planted("listings:reveal")).toBe(false);
      expect(planted("listings:view")).toBe(false);
      expect(planted("profiles:update")).toBe(true);
      expect(planted("roles:assign")).toBeNull();
      expect(planted("listings:enforce")).toBeUndefined();
      const line = (permission: string, stepUp: string) =>
        `e2e_planted_staff(uuid) | staff | authenticated | ${permission} | ${stepUp} | staff_moderation | - | global | staff | - | -`;
      const fired = (permission: string, stepUp = "none:D129") =>
        judge([], parseManifest(line(permission, stepUp)), { stepUps: planted })
          .filter((finding) => finding.kind === "opt-out-over-step-up")
          .map((finding) => finding.what);
      expect(fired("listings:review")).toEqual([
        "none:D129 over listings:review, whose declared requires_step_up is true",
      ]);
      expect(fired("listings:reveal")).toEqual([]);
      expect(fired("roles:assign")).toEqual([
        "none:D129 over roles:assign, whose declared requires_step_up is unreadable",
      ]);
      expect(fired("listings:enforce")).toHaveLength(1);
      expect(fired("listings:review", "row")).toEqual([]);
      // The tree: the flags the local proof stack reads (F1-6a census, #PERMS).
      const tree = declaredStepUps(ROOT);
      expect(tree("listings:review")).toBe(true);
      expect(tree("listings:reveal")).toBe(false);
      expect(tree("listings:enforce")).toBe(true);
      expect(tree("listings:view")).toBe(false);
      expect(tree("categories:update")).toBe(false);
      expect(tree("profiles:update")).toBe(true);
    },
  );

  it("DOORS-12 a reader off the gate is refused unless it is a public reader whose reason public-data holds through every body it names (F1-7a ruling 1, decisions 4 and 9)", () => {
    const fired = (manifest: string, rows: ReturnType<typeof plantedReaders>) =>
      judge(rows, parseManifest(manifest))
        .filter((finding) => finding.kind === "reader-off-gate")
        .map((finding) => `${finding.key} — ${finding.what}`);
    const reads = [
      "BEGIN RETURN auth.uid()::text; END",
      "SELECT auth.role()",
      "SELECT auth . jwt() ->> 'sub'",
      "SELECT current_setting('request.jwt.claims', true)",
    ];
    for (const body of reads)
      expect(fired(PLANTED_PUBLIC_DATA_LINE, plantedReaders(body)), body).toEqual([
        "e2e_planted_public(text) — public-data, yet e2e_planted_inner(text) reads its caller",
      ]);
    expect(fired(PLANTED_PUBLIC_DATA_LINE, plantedReaders("SELECT p_lang"))).toEqual([]);
    const deeper = [
      ...plantedReaders("SELECT public.e2e_planted_deep(p_lang)"),
      ...plantedReaders("SELECT 1")
        .slice(1)
        .map((inner) => ({
          ...inner,
          key: "e2e_planted_deep(text)",
          name: "e2e_planted_deep",
          body: "SELECT auth.uid()",
        })),
    ];
    expect(fired(PLANTED_PUBLIC_DATA_LINE, deeper)).toEqual([
      "e2e_planted_public(text) — public-data, yet e2e_planted_deep(text) reads its caller",
    ]);
    expect(
      fired(PLANTED_PUBLIC_DATA_LINE.replace("public-data", "-"), plantedReaders("SELECT p_lang")),
    ).toEqual([
      "e2e_planted_public(text) — a public reader off the gate carries the reason public-data",
    ]);
    const signedIn = plantedReaders("SELECT p_lang").map((planted) => ({
      ...planted,
      anon: false,
    }));
    const signedInLine = (cls: string, cells: string) =>
      `e2e_planted_public(text) | ${cls} | authenticated | ${cells} | - | - | public-data`;
    expect(fired(signedInLine("signed-in-reader", "- | - | - | - | -"), signedIn)).toEqual([
      "e2e_planted_public(text) — a signed-in-reader takes door_context",
    ]);
    expect(
      fired(signedInLine("staff-reader", "translations:manage | - | - | - | global"), signedIn),
    ).toEqual(["e2e_planted_public(text) — a staff-reader takes door_context"]);
    const gated = plantedReaders("SELECT auth.uid()").map((planted, index) =>
      index === 0
        ? { ...planted, body: "BEGIN v_ctx := public.door_context('public'); RETURN 1; END" }
        : planted,
    );
    expect(fired(PLANTED_PUBLIC_DATA_LINE.replace("public-data", "-"), gated)).toEqual([]);
  });

  it(
    "DOORS-13 a helper's policy reason names standing policies that call it: created, not dropped, calling by name (F1-7a ruling 1 decision 7, INC-1212)",
    { timeout: TREE_READ_MS },
    () => {
      const calls = policyCallsOf(PLANTED_POLICIES);
      expect(calls("e2e_planted_read", "e2e_planted_helper")).toBe(true);
      expect(calls("e2e_planted_other", "e2e_planted_helper")).toBe(false);
      expect(calls("e2e_planted_gone", "e2e_planted_helper")).toBe(false);
      expect(calls("e2e_planted_missing", "e2e_planted_helper")).toBe(false);
      const fired = (reason: string) =>
        judge(
          [
            {
              key: "e2e_planted_helper(uuid)",
              name: "e2e_planted_helper",
              volatility: "s",
              definer: true,
              anon: false,
              authenticated: true,
              trigger: false,
              body: "SELECT true",
              where: "planted",
            },
          ],
          parseManifest(PLANTED_HELPER_LINE(reason)),
          { policies: calls },
        )
          .filter((finding) => finding.kind === "helper-reason-unproven")
          .map((finding) => finding.what);
      expect(fired("policy e2e_planted_read")).toEqual([]);
      expect(fired("policy")).toEqual(["the reason policy names no policy"]);
      expect(fired("policy e2e_planted_read, e2e_planted_gone, e2e_planted_other")).toEqual([
        "no standing policy e2e_planted_gone, e2e_planted_other calls e2e_planted_helper",
      ]);
      expect(fired("invoker-chain")).toEqual([]);
      expect(reasonPolicies("policy a_read, b_read")).toEqual(["a_read", "b_read"]);
      // The tree: the helper lines left after F1-7a hold by their policies. C2b (file 6): the three public and the three
      // member read policies call listing_is_public (the one visible-ad rule) and pass it (SELECT sold_cutoff()), so both
      // helpers are named by the same six policies.
      const tree = declaredPolicyCalls(ROOT);
      expect(tree("listings_public_read", "sold_cutoff")).toBe(true);
      expect(tree("listings_public_read", "listing_is_public")).toBe(true);
      expect(tree("listings_member_read", "listing_is_public")).toBe(true);
      expect(tree("listing_photos_public_read", "listing_is_public")).toBe(true);
      expect(tree("listing_photos_member_read", "sold_cutoff")).toBe(true);
      expect(tree("listing_locations_member_read", "listing_is_public")).toBe(true);
      expect(tree("category_assets_public_read", "has_permission")).toBe(true);
      expect(tree("user_roles_read", "has_permission")).toBe(false);
      expect(tree("listings_public_read", "has_permission")).toBe(false);
    },
  );

  it("DOORS-15 a body on the gate keeps the shell exactly when it spends a dial (F1-7c ruling 1, decision 3)", () => {
    const plantedRow = (key: string, body: string, volatility: DoorRow["volatility"]): DoorRow => ({
      key,
      name: key.slice(0, key.indexOf("(")),
      body,
      volatility,
      definer: true,
      anon: false,
      authenticated: true,
      trigger: false,
      where: "planted",
    });
    const fired = (
      manifest: string,
      key: string,
      body: string,
      volatility: DoorRow["volatility"] = "v",
    ) =>
      judge([plantedRow(key, body, volatility)], parseManifest(manifest))
        .filter((finding) => finding.kind === "dial-shell-mismatch")
        .map((finding) => finding.what);
    const owner = "e2e_planted_owner(uuid)";
    const ownerLine = `${owner} | owner | authenticated | - | - | draft | - | - | draft | - | -`;
    const readerKey = "e2e_planted_reader(uuid)";
    const plainReader = "BEGIN PERFORM public.door_context('reader'); RETURN '{}'::jsonb; END";
    const shellDoor =
      "BEGIN v_ctx := public.door_context('owner', NULL, NULL, 'draft'); RETURN '{}'::jsonb; EXCEPTION WHEN SQLSTATE 'P0D01' THEN RETURN public.door_refused('x', 'draft', SQLERRM); END";
    const bareDoor =
      "BEGIN v_ctx := public.door_context('owner', NULL, NULL, 'draft'); RETURN '{}'::jsonb; END";
    expect(parseManifest(PLANTED_READER_LINE).errors).toEqual([]);
    expect(fired(PLANTED_READER_LINE, readerKey, READER_SHELL_BODY, "s")).toEqual([
      "a shell without a dial: door_context marks the call a reader",
    ]);
    expect(fired(PLANTED_READER_LINE, readerKey, plainReader, "s")).toEqual([]);
    expect(fired(ownerLine, owner, bareDoor)).toEqual([
      "a dial without the shell: door_context marks the call a door",
    ]);
    expect(fired(ownerLine, owner, shellDoor)).toEqual([]);
  });

  it("DOORS-16 the open read rules: the migrations' standing open rules are exactly open-rules.txt; --live-open-rules-query prints its file as it is", () => {
    // The reader: a policy dropped, a policy on a dropped table, a literal holding `--` — and the
    // dynamic one it cannot name.
    const planted = openRulesOf(PLANTED_OPEN_FILES);
    expect(planted.standing.map((rule) => `${rule.table} ${rule.policy} ${rule.command}`)).toEqual([
      "e2e_planted_t e2e_planted_open SELECT",
      "e2e_planted_w e2e_planted_lit SELECT",
    ]);
    expect(planted.computed).toEqual([]);
    expect(openRulesOf([...PLANTED_OPEN_FILES, PLANTED_COMPUTED_FILE]).computed).toHaveLength(1);
    // Every finding kind on its own planted fixture, and the lines judged clean.
    const kindsOf = (evidence: OpenRuleEvidence) =>
      openRuleFindings(evidence).map((finding) => finding.kind);
    const files = PLANTED_OPEN_FILES;
    expect(kindsOf(plantedOpenRules(files, PLANTED_OPEN_LINES))).toEqual([]);
    expect(kindsOf(plantedOpenRules(files, ""))).toEqual([
      "open-rule-undeclared",
      "open-rule-undeclared",
    ]);
    expect(
      kindsOf(
        plantedOpenRules(
          files,
          PLANTED_OPEN_LINES.replace("SELECT to anon,auth", "ALL to anon,auth"),
        ),
      ),
    ).toEqual(["open-rule-undeclared"]);
    expect(
      kindsOf(
        plantedOpenRules(
          files,
          `${PLANTED_OPEN_LINES}\ne2e_planted_u e2e_planted_gone | SELECT to authenticated | grants none | planted`,
        ),
      ),
    ).toEqual(["open-rule-gone"]);
    expect(
      kindsOf(plantedOpenRules([...files, PLANTED_COMPUTED_FILE], PLANTED_OPEN_LINES)),
    ).toEqual(["open-rule-computed"]);
    expect(
      kindsOf(
        plantedOpenRules(
          [...files, PLANTED_COMPUTED_FILE],
          `${PLANTED_OPEN_LINES}\ne2e_planted_x (computed) | SELECT to public | grants none | planted`,
        ),
      ),
    ).toEqual([]);
    // A malformed line is a finding, never a skipped rule.
    for (const bad of [
      "e2e_planted_t e2e_planted_open | SELECT to anon | grants none",
      "e2e_planted_t e2e_planted_open | SELECT to authenticated,anon | grants none | r",
      "e2e_planted_t e2e_planted_open | SELECT to anon | grants authenticated:SELECT anon:SELECT | r",
      "e2e_planted_t e2e_planted_open | SELECT to anon | grants anon:SELECT(b,a) | r",
      "e2e_planted_t e2e_planted_open | SELECT to anon | grants anon:DELETE(a) | r",
      "e2e_planted_t e2e_planted_open | SELECT to anon | anon:SELECT | r",
    ])
      expect(parseOpenRules(bad).errors).toHaveLength(1);
    // The repository's own file: parses clean, and --live-open-rules-query prints the query file as it is.
    expect(
      parseOpenRules(readFileSync(join(ROOT, "scripts", "doors", "open-rules.txt"), "utf8")).errors,
    ).toEqual([]);
    const printed = execFileSync(
      "bun",
      ["scripts/doors/check-doors.ts", "--live-open-rules-query"],
      {
        cwd: ROOT,
        encoding: "utf8",
      },
    );
    expect(printed).toBe(readFileSync(LIVE_OPEN_RULES_QUERY_FILE, "utf8"));
    expect(printed).toBe(LIVE_OPEN_RULES_QUERY);
    expect(printed.trimEnd().endsWith(";")).toBe(true);
    const statement = printed
      .split("\n")
      .filter((line) => !line.startsWith("--"))
      .join("\n");
    expect(statement).toMatch(/^select [\s\S]*\nfrom pg_class c\n[\s\S]*\norder by 1, 2, 3;\n$/);
    // The live answer, parsed to the file's own form.
    expect(
      liveGrants(
        `${PLANTED_LIVE_GRANTS}${PLANTED_LIVE_COLUMN_GRANTS.replace(/e2e_planted_t/g, "e2e_planted_c")}`,
      ),
    ).toEqual(
      new Map([
        ["e2e_planted_t", "anon:SELECT authenticated:SELECT"],
        ["e2e_planted_c", "anon:SELECT(a,b) authenticated:SELECT(a,b)"],
      ]),
    );
    expect(() => liveGrants("e2e_planted_t\tanon\tSELECT\n")).toThrow(/malformed/);
  });

  it("DOORS-17 a table whose browser roles hold column-level SELECT and no table-level SELECT: a `none` line fires open-rule-grants; a line listing the columns is clean (ruling 2)", () => {
    const standing = [
      "CREATE POLICY e2e_planted_open ON public.e2e_planted_t FOR SELECT TO anon, authenticated USING (true);",
    ].join("\n");
    const files = [{ file: "supabase/migrations/20260101000000_a.sql", sql: standing }];
    const line = (grants: string) =>
      `e2e_planted_t e2e_planted_open | SELECT to anon,authenticated | grants ${grants} | planted`;
    const live = PLANTED_LIVE_COLUMN_GRANTS;
    const judged = (grants: string, tsv: string) =>
      openRuleFindings(plantedOpenRules(files, line(grants), tsv)).map(
        (finding) => `${finding.kind} — ${finding.what}`,
      );
    expect(judged("none", live)).toEqual([
      "open-rule-grants — the line says grants none; the live catalogue says anon:SELECT(a,b) authenticated:SELECT(a,b)",
    ]);
    expect(judged("anon:SELECT(a,b) authenticated:SELECT(a,b)", live)).toEqual([]);
    // A table-level grant is not the column-level one, in either direction.
    expect(judged("anon:SELECT(a,b) authenticated:SELECT(a,b)", PLANTED_LIVE_GRANTS)).toHaveLength(
      1,
    );
    expect(judged("anon:SELECT authenticated:SELECT", live)).toHaveLength(1);
    // A table the live answer does not list holds nothing for the browser roles.
    expect(judged("none", "")).toEqual([]);
    // The static run never judges the grants' content, the live run does.
    expect(openRuleFindings(plantedOpenRules(files, line("none")))).toEqual([]);
    // The judge reaches the finding through `judge`, which the self-test and both modes call.
    expect(
      judge([], parseManifest(""), { openRules: plantedOpenRules(files, line("none"), live) }).map(
        (finding) => finding.kind,
      ),
    ).toEqual(["open-rule-grants"]);
  });

  it("DOORS-18 a country, category or scope argument is read through the list rule or stands on an allowlist line: a body that compares the argument itself fires filter-off-helper (cursor-bundle-2, DEC-423)", () => {
    const key = "e2e_planted_list(text[])";
    const fired = (argNames: string[] | undefined, body: string) =>
      judge(
        [
          {
            key,
            name: "e2e_planted_list",
            body,
            volatility: "v",
            definer: true,
            anon: false,
            authenticated: true,
            trigger: false,
            argNames,
            where: "planted",
          },
        ],
        parseManifest(PLANTED_LIST_LINE),
      )
        .filter((finding) => finding.kind === "filter-off-helper")
        .map((finding) => finding.what);
    const through = plantedListBody(PLANTED_LIST_THROUGH);
    const off = plantedListBody(PLANTED_LIST_OFF);
    // The planted bypass compares the argument itself: one finding, naming the argument and its kind.
    expect(fired(["p_country"], off)).toEqual([
      "p_country (country) not read through the list rule (door_filter_countries / door_filter_categories)",
    ]);
    // Read through its helper: clean, whatever else the body holds.
    expect(fired(["p_country"], through)).toEqual([]);
    // The helper takes the argument itself: a list built around it is a local form, not the rule.
    expect(
      fired(
        ["p_country"],
        plantedListBody("v_codes := public.door_filter_countries(ARRAY[p_country], 'country');"),
      ),
    ).toHaveLength(1);
    // A category is read through the category helper, never the country one.
    const category = plantedListBody(
      "v_ids := public.door_filter_categories(p_category, 'category');",
    );
    expect(fired(["p_category"], category)).toEqual([]);
    expect(fired(["p_category"], through)).toHaveLength(1);
    // Two arguments, one off: each named once, in order.
    expect(
      fired(["p_country", "p_category_id"], through).map((what) => what.split(" not read")[0]),
    ).toEqual(["p_category_id (category)"]);
    // A scope names a country or a category and has no helper: it always stands on a line.
    expect(fired(["p_scope"], through)).toHaveLength(1);
    // Arguments that filter by neither, and a row that names no arguments, are not judged.
    expect(fired(["p_tier", "p_limit", "p_offset", "p_seller"], off)).toEqual([]);
    expect(fired(undefined, off)).toEqual([]);
    // An allowance names the function, with a reason and an until (kit grammar; stale lines fail).
    const dir = mkdtempSync(join(tmpdir(), "doors-18-"));
    try {
      const list = join(dir, "allowlist.txt");
      const finding = judge(
        [
          {
            key,
            name: "e2e_planted_list",
            body: off,
            volatility: "v",
            definer: true,
            anon: false,
            authenticated: true,
            trigger: false,
            argNames: ["p_country"],
            where: "planted",
          },
        ],
        parseManifest(PLANTED_LIST_LINE),
      );
      writeFileSync(
        list,
        `filter-off-helper ${key} | planted: a value the door writes | 2099-01-01\n`,
      );
      expect(allow(finding, list)).toEqual([]);
      writeFileSync(list, `filter-off-helper e2e_planted_gone(text) | planted | 2099-01-01\n`);
      expect(() => allow(finding, list)).toThrow(/stale allowance/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    // The live catalogue's one-line definition gives the same argument names as the migrations' declaration.
    const definition =
      "CREATE OR REPLACE FUNCTION public.e2e_planted_list(p_country text[] DEFAULT NULL::text[], p_note text DEFAULT 'a, b'::text, OUT p_out integer) RETURNS jsonb LANGUAGE plpgsql AS $function$ BEGIN RETURN '{}'::jsonb; END $function$";
    const [live] = liveRows(`e2e_planted_list(text[],text)\tv\tt\tf\tt\tf\t\t${definition}\n`);
    expect(live?.argNames).toEqual(["p_country", "p_note"]);
    const declared = catalogueOf([
      {
        file: "supabase/migrations/20260101000000_planted.sql",
        sql: `CREATE FUNCTION public.e2e_planted_list(p_country text[] DEFAULT NULL, p_note text DEFAULT 'a, b') RETURNS jsonb LANGUAGE plpgsql AS $function$ BEGIN RETURN '{}'::jsonb; END $function$;\n`,
      },
    ]);
    expect(declared.functions.get("e2e_planted_list(text[],text)")?.argNames).toEqual([
      "p_country",
      "p_note",
    ]);
    // The list rule's one refusal is badValue: a door that calls it needs no literal door_refuse of its own.
    const noLiteral = plantedListBody(PLANTED_LIST_THROUGH);
    expect(
      judge(
        [
          {
            key,
            name: "e2e_planted_list",
            body: noLiteral,
            volatility: "v",
            definer: true,
            anon: false,
            authenticated: true,
            trigger: false,
            argNames: ["p_country"],
            where: "planted",
          },
        ],
        parseManifest(PLANTED_LIST_LINE.replace("| badValue |", "| - |")),
      ).map((finding) => finding.kind),
    ).toEqual(["class-mismatch"]);
  });

  it(
    "DOORS-19 the role rules: no policy of a table of schema public asks a role helper, and each one elsewhere stands on a line of staff-rules.txt (cursor-bundle-4, INC-1242)",
    { timeout: TREE_READ_MS },
    () => {
      const file = parseStaffRules(
        readFileSync(join(ROOT, "scripts", "doors", "staff-rules.txt"), "utf8"),
      );
      expect(file.errors).toEqual([]);
      const standing = declaredRoleRules(ROOT);
      // The census on the real tree: nothing but the category bucket's four rules stands, each declared.
      expect(standing.map((rule) => `${rule.table} ${rule.policy} ${rule.command}`)).toEqual([
        "storage.objects category_assets_assets_delete DELETE",
        "storage.objects category_assets_assets_insert INSERT",
        "storage.objects category_assets_assets_update UPDATE",
        "storage.objects category_assets_public_read SELECT",
      ]);
      expect(
        staffRuleFindings({ standing, file }).map((finding) => `${finding.kind} ${finding.key}`),
      ).toEqual([]);
      // Each line's reader names one line of the tree (placeOf, INC-1293), a bucket call.
      for (const line of file.lines.values()) {
        const place = placeOf(line.reader, ROOT);
        const text = readFileSync(join(ROOT, place.file), "utf8").split("\n");
        expect(text[place.line - 1] ?? "", line.reader).toMatch(
          /\bstorage\.(?:upload|list|remove)\(/,
        );
      }
    },
  );

  it("DOORS-20 each kind of the role-rule check fires on its own planted case, and a public-table rule is allowed by no line (cursor-bundle-4, INC-1242)", () => {
    // The reader: a rule of the storage schema, a policy that calls no helper, a dropped one.
    expect(
      roleRulesOf(PLANTED_STORAGE_FILES).map(
        (rule) => `${rule.table} ${rule.policy} ${rule.command}`,
      ),
    ).toEqual(["storage.objects e2e_planted_obj INSERT"]);
    const kindsOf = (files: typeof PLANTED_STORAGE_FILES, lines: string) =>
      staffRuleFindings(plantedStaffRules(files, lines)).map(
        (finding) => `${finding.kind} ${finding.key}`,
      );
    expect(kindsOf(PLANTED_STORAGE_FILES, PLANTED_ROLE_LINES)).toEqual([]);
    expect(kindsOf(PLANTED_PUBLIC_ROLE_FILES, PLANTED_ROLE_LINES)).toEqual([
      "staff-rule-on-table e2e_planted_s e2e_planted_staff",
    ]);
    expect(kindsOf(PLANTED_STORAGE_FILES, "")).toEqual([
      "staff-rule-undeclared storage.objects e2e_planted_obj",
    ]);
    expect(
      kindsOf(PLANTED_STORAGE_FILES, PLANTED_ROLE_LINES.replace("INSERT to", "UPDATE to")),
    ).toEqual(["staff-rule-undeclared storage.objects e2e_planted_obj"]);
    expect(
      kindsOf(
        PLANTED_STORAGE_FILES,
        `${PLANTED_ROLE_LINES}\nstorage.objects e2e_planted_gone | SELECT to authenticated | reader src/planted.ts#planted gone | planted`,
      ),
    ).toEqual(["staff-rule-gone storage.objects e2e_planted_gone"]);
    // A line cannot declare a public-table rule, and a malformed line is a finding, never a skipped rule.
    for (const bad of [
      "public.e2e_planted_s e2e_planted_staff | SELECT to authenticated | reader src/planted.ts#planted read | r",
      "e2e_planted_s e2e_planted_staff | SELECT to authenticated | reader src/planted.ts#planted read | r",
      "storage.objects e2e_planted_obj | INSERT to authenticated | src/planted.ts#planted read | r",
      "storage.objects e2e_planted_obj | INSERT to authenticated | reader src/planted.ts:1 | r",
      "storage.objects e2e_planted_obj | INSERT to authenticated | reader src/planted.ts | r",
      "storage.objects e2e_planted_obj | INSERT to authenticated,anon | reader src/planted.ts#planted read | r",
      "storage.objects e2e_planted_obj | INSERT to authenticated | reader src/planted.ts#planted read",
    ])
      expect(parseStaffRules(bad).errors, bad).toHaveLength(1);
    // The allowlist cannot clear a rule on a public table: the finding stays, whatever line names it.
    const dir = mkdtempSync(join(tmpdir(), "doors-staff-rules-"));
    try {
      const allowlist = join(dir, "allow.txt");
      writeFileSync(
        allowlist,
        "staff-rule-on-table e2e_planted_s e2e_planted_staff | planted | 2999-01-01\n",
      );
      const findings = staffRuleFindings(
        plantedStaffRules(PLANTED_PUBLIC_ROLE_FILES, PLANTED_ROLE_LINES),
      );
      expect(allow(findings, allowlist).map((finding) => finding.kind)).toEqual([
        "staff-rule-on-table",
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("DOORS-21 the live role rules (ACT-032): --live-staff-rules-query prints its file as it is; the standing set reads clean, and an undeclared, a vanished, a changed and a public-table rule each fire; a malformed row and a --live without its file fail", () => {
    const printed = execFileSync(
      "bun",
      ["scripts/doors/check-doors.ts", "--live-staff-rules-query"],
      {
        cwd: ROOT,
        encoding: "utf8",
      },
    );
    expect(printed).toBe(readFileSync(LIVE_STAFF_RULES_QUERY_FILE, "utf8"));
    expect(printed).toBe(LIVE_STAFF_RULES_QUERY);
    expect(printed.trimEnd().endsWith(";")).toBe(true);
    const statement = printed
      .split("\n")
      .filter((line) => !line.startsWith("--"))
      .join("\n");
    expect(statement).toMatch(
      /^select [\s\S]*\nfrom pg_policies p\nwhere [\s\S]*\norder by 1, 2, 3;\n$/,
    );
    // The live answer of the real file's rules, parsed to the census's own form.
    const file = parseStaffRules(
      readFileSync(join(ROOT, "scripts", "doors", "staff-rules.txt"), "utf8"),
    );
    expect(file.errors).toEqual([]);
    const rows = [...file.lines.values()].map((line) => {
      const [schema = "", table = ""] = line.table.split(".");
      return [schema, table, line.policy, line.command, line.roles].join("\t");
    });
    const kinds = (answer: string[]) =>
      staffRuleFindings({ standing: liveRoleRules(answer.join("\n")), file }).map(
        (finding) => `${finding.kind} ${finding.key}`,
      );
    expect(rows).toHaveLength(4);
    expect(kinds(rows)).toEqual([]);
    expect(liveRoleRules(rows.join("\n")).map((rule) => rule.table)).toEqual(
      Array(4).fill("storage.objects"),
    );
    // A rule the live catalogue holds and no line declares.
    expect(kinds([...rows, "storage\tobjects\te2e_planted_live\tINSERT\tauthenticated"])).toEqual([
      "staff-rule-undeclared storage.objects e2e_planted_live",
    ]);
    // A line whose policy the live catalogue lost.
    expect(kinds(rows.slice(1))).toEqual([
      "staff-rule-gone storage.objects category_assets_assets_delete",
    ]);
    // A policy whose command changed live.
    expect(kinds([rows[0]?.replace("\tDELETE\t", "\tALL\t") ?? "", ...rows.slice(1)])).toEqual([
      "staff-rule-undeclared storage.objects category_assets_assets_delete",
    ]);
    // A rule on a table of schema public: no line can declare it.
    expect(
      kinds([...rows, "public\te2e_planted_s\te2e_planted_staff\tSELECT\tauthenticated"]),
    ).toEqual(["staff-rule-on-table e2e_planted_s e2e_planted_staff"]);
    // A nothing-standing catalogue: every declared line is gone.
    expect(kinds([])).toHaveLength(4);
    // A row the guard cannot read judges nothing: it throws.
    for (const bad of [
      "storage\tobjects\tp\tINSERT",
      "storage\tobjects\tp\tTRUNCATE\tauthenticated",
      "Storage\tobjects\tp\tINSERT\tauthenticated",
      "storage\tobjects\t\tINSERT\tauthenticated",
      "storage\tobjects\tp\tINSERT\t",
    ])
      expect(() => liveRoleRules(bad), bad).toThrow(/live-staff-rules row 1 is malformed/);
    // --live without the third file names what it needs and judges nothing.
    const run = spawnSync("bun", ["scripts/doors/check-doors.ts", "--live", "a.tsv", "b.tsv"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    expect(run.status).not.toBe(0);
    expect(run.stderr).toContain("the live role rules' TSV path");
  });

  it(
    "DOORS-22 a line names every code its door's callees and its written tables' triggers refuse, followed transitively; a chain the judge cannot read is named (cursor-bundle-7c, INC-1301)",
    { timeout: TREE_READ_MS },
    () => {
      const findingsOf = (rows: DoorRow[], manifest: string) =>
        judge(rows, parseManifest(manifest)).map((finding) => `${finding.kind} ${finding.key}`);
      // Two calls deep: the leaf's code reaches the door, and the line that lacks it fails.
      const walked = plantedCallees(PLANTED_LEAF_REFUSES);
      const door = walked[0] as DoorRow;
      expect(findingsOf(walked, PLANTED_CALLEE_LINE)).toEqual([]);
      expect(findingsOf(walked, PLANTED_CALLEE_LINE.replace("| calleeCode |", "| - |"))).toEqual([
        "callee-code-missing e2e_planted_owner(uuid) calleeCode",
      ]);
      expect(
        judge(walked, parseManifest(PLANTED_CALLEE_LINE.replace("| calleeCode |", "| - |")))[0]
          ?.what,
      ).toBe("e2e_planted_leaf(uuid) refuses calleeCode, which the line lacks");
      // A listed code neither the body nor a callee refuses is the line's error.
      expect(
        findingsOf(walked, PLANTED_CALLEE_LINE.replace("| calleeCode |", "| calleeCode,gone |")),
      ).toEqual(["class-mismatch e2e_planted_owner(uuid)"]);
      // A leaf whose refusal has no literal code is named, never skipped.
      expect(
        findingsOf(
          plantedCallees(PLANTED_LEAF_UNREAD),
          PLANTED_CALLEE_LINE.replace("| calleeCode |", "| - |"),
        ),
      ).toEqual(["callee-unread e2e_planted_owner(uuid)"]);
      // The gate is not followed: door_context's refusals are the shared gate codes.
      const gate = {
        ...door,
        key: "door_context(text)",
        name: "door_context",
        body: "BEGIN PERFORM public.door_refuse('notSignedIn'); END",
        authenticated: false,
      };
      expect(calleeReach(door, rowIndex([door, gate])).codes.size).toBe(0);
      // A door that hands its work to its own overload reaches that overload's callees.
      const bare = {
        ...door,
        key: "e2e_planted_owner()",
        body: "BEGIN RETURN public.e2e_planted_owner(NULL::uuid); END",
      };
      const overloads = [bare, ...walked];
      expect([...calleeReach(bare, rowIndex(overloads)).codes]).toEqual([
        ["calleeCode", ["e2e_planted_leaf(uuid)"]],
      ]);
      // The live catalogue's one-line definitions walk the same way: the header names no call.
      const live = liveRows(
        walked
          .map(
            (row) =>
              `${row.key}\tv\tt\tf\t${row.authenticated ? "t" : "f"}\tf\t${(row.on ?? []).join(",")}\t${liveDefinitionOf(row)}`,
          )
          .join("\n"),
      );
      expect([...calleeReach(live[0] as DoorRow, rowIndex(live)).codes.keys()]).toEqual([
        "calleeCode",
      ]);
      // The tree: both export doors answer their helper's unknownCategory (manifest :41 and :42).
      const { rows } = staticRows(ROOT);
      const index = rowIndex(rows);
      for (const key of ["admin_export_attributes()", "admin_export_attributes(text)"]) {
        const row = rows.find((candidate) => candidate.key === key);
        expect(row, key).toBeDefined();
        expect(calleeReach(row as DoorRow, index).codes.get("unknownCategory"), key).toEqual([
          "attr_export_payload(text)",
        ]);
      }
      // Ruling 1, decision 3: a write reaches the triggers on its table, and their codes are the line's.
      const guard: DoorRow = {
        ...door,
        key: "e2e_planted_guard()",
        name: "e2e_planted_guard",
        trigger: true,
        authenticated: false,
        on: ["e2e_planted_t"],
        body: "BEGIN PERFORM public.door_refuse('calleeCode'); RETURN NEW; END",
      };
      const writer = {
        ...door,
        body: door.body.replace(
          "RETURN public.e2e_planted_core(p_id);",
          "UPDATE public.e2e_planted_t SET a = 1; RETURN '{}'::jsonb;",
        ),
      };
      expect(writer.body).not.toBe(door.body);
      expect(findingsOf([writer, guard], PLANTED_CALLEE_LINE)).toEqual([]);
      expect(
        findingsOf([writer, guard], PLANTED_CALLEE_LINE.replace("| calleeCode |", "| - |")),
      ).toEqual(["callee-code-missing e2e_planted_owner(uuid) calleeCode"]);
      // A write to another schema's table of the same name, or a mere read, runs no trigger here.
      for (const body of [
        "BEGIN UPDATE storage.e2e_planted_t SET a = 1; END",
        "BEGIN PERFORM 1 FROM public.e2e_planted_t; END",
      ])
        expect(calleeReach({ ...door, body }, rowIndex([guard])).codes.size, body).toBe(0);
      // The catalogue binds a trigger of schema public, forgets a dropped one, and reads no proof's.
      const triggerSql = [
        "CREATE FUNCTION public.g() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NEW; END $$;",
        "CREATE TRIGGER g_on_t BEFORE INSERT OR UPDATE ON public.t FOR EACH ROW EXECUTE FUNCTION public.g();",
        "CREATE TRIGGER g_on_o AFTER INSERT ON storage.objects FOR EACH ROW EXECUTE FUNCTION public.g();",
        "DO $p$ BEGIN EXECUTE 'CREATE TRIGGER p BEFORE INSERT ON public.u FOR EACH ROW EXECUTE FUNCTION public.g()'; END $p$;",
      ].join("\n");
      expect(catalogueOf([{ file: "a.sql", sql: triggerSql }]).functions.get("g()")?.on).toEqual([
        "t",
      ]);
      expect(
        catalogueOf([
          { file: "a.sql", sql: triggerSql },
          { file: "b.sql", sql: "DROP TRIGGER IF EXISTS g_on_t ON public.t;" },
        ]).functions.get("g()")?.on,
      ).toBeUndefined();
      expect(triggerEventsOf(triggerSql).map((event) => event.table)).toEqual(["t"]);
      // A body a later file rebuilds by EXECUTE format (DEC-383) is marked; a plain redeclaration clears it.
      const plain =
        "CREATE FUNCTION public.h(p jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$ BEGIN RETURN p; END $$;";
      const rebuild =
        "DO $x$ BEGIN EXECUTE format('CREATE OR REPLACE FUNCTION public.h(%s) RETURNS jsonb LANGUAGE plpgsql AS $b$%s$b$', 'p jsonb', 'BEGIN RETURN p; END'); END $x$;";
      const computedOf = (sqls: string[]) =>
        catalogueOf(sqls.map((sql, at) => ({ file: `${at}.sql`, sql }))).functions.get("h(jsonb)")
          ?.computed;
      expect(computedOf([plain, rebuild])).toBe(true);
      expect(computedOf([plain, rebuild, plain])).toBeUndefined();
      // The static judge leaves a listed code a rebuilt callee may answer to the live catalogue.
      const rebuilt = walked.map((row) =>
        row.key === "e2e_planted_leaf(uuid)" ? { ...row, computed: true } : row,
      );
      const extra = PLANTED_CALLEE_LINE.replace("| calleeCode |", "| calleeCode,gone |");
      expect(findingsOf(rebuilt, extra)).toEqual([]);
      expect(findingsOf(walked, extra)).toEqual(["class-mismatch e2e_planted_owner(uuid)"]);
      // The tree: a door that writes locations answers its ancestry trigger's codes.
      const upsert = rows.find((candidate) => candidate.name === "admin_upsert_location");
      expect(upsert).toBeDefined();
      expect(calleeReach(upsert as DoorRow, index).codes.get("crossCountry")).toEqual([
        "locations_ancestry_guard()",
      ]);
      expect(rows.find((candidate) => candidate.name === "loc_import_plan")?.computed).toBe(true);
    },
  );

  it("DOORS-24 a browser-callable body that joins user_roles to role_permissions itself fires permission-join-off-core; a body that asks the role core, or names one table, does not (cursor bundle C2a)", () => {
    const fired = (body: string) =>
      judge(
        [
          {
            key: "e2e_planted_owner(uuid)",
            name: "e2e_planted_owner",
            body,
            volatility: "v",
            definer: true,
            anon: false,
            authenticated: true,
            trigger: false,
            where: "planted",
          },
        ],
        parseManifest(OWNER_LINE),
      )
        .filter((finding) => finding.kind === "permission-join-off-core")
        .map((finding) => finding.key);
    const body = (read: string) =>
      `BEGIN v_ctx := public.door_context('owner', NULL, NULL, 'draft'); ${read} RETURN jsonb_build_object('ok', true); EXCEPTION WHEN SQLSTATE 'P0D01' THEN RETURN public.door_refused('x', 'draft', SQLERRM); END`;
    // The planted bypass: the join itself.
    expect(
      fired(
        body(
          "PERFORM 1 FROM public.user_roles ur JOIN public.role_permissions rp ON rp.role_id = ur.role_id;",
        ),
      ),
    ).toEqual(["e2e_planted_owner(uuid)"]);
    // The role core, and a body that names one of the two tables, are clean.
    expect(fired(body("PERFORM public.has_permission_core(auth.uid(), 'a', 'b');"))).toEqual([]);
    expect(fired(body("PERFORM 1 FROM public.user_roles WHERE user_id = auth.uid();"))).toEqual([]);
    // An allowlist line keeps it; a stale one fails (kit grammar).
    const finding = {
      kind: "permission-join-off-core" as const,
      key: "e2e_planted_owner(uuid)",
      what: "planted",
      where: "planted",
    };
    const dir = mkdtempSync(join(tmpdir(), "doors-join-"));
    try {
      const list = join(dir, "allow.txt");
      writeFileSync(list, `permission-join-off-core ${finding.key} | planted | INC-1387\n`);
      expect(allow([finding], list)).toEqual([]);
      expect(() => allow([], list)).toThrow(/stale allowance/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // The planted bodies of DOORS-25 and DOORS-26 are the shapes the tree holds: the role editor's reads of one
  // role's rows (admin_get_role, admin_list_roles_detailed, admin_delete_role) and get_my_permissions' old walk.
  const joinFired = (body: string) =>
    judge(
      [
        {
          key: "e2e_planted_owner(uuid)",
          name: "e2e_planted_owner",
          body,
          volatility: "v",
          definer: true,
          anon: false,
          authenticated: true,
          trigger: false,
          where: "planted",
        },
      ],
      parseManifest(OWNER_LINE),
    )
      .filter((finding) => finding.kind === "permission-join-off-core")
      .map((finding) => finding.key);
  const joinBody = (read: string) =>
    `BEGIN v_ctx := public.door_context('owner', NULL, NULL, 'draft'); ${read} RETURN jsonb_build_object('ok', true); EXCEPTION WHEN SQLSTATE 'P0D01' THEN RETURN public.door_refused('x', 'draft', SQLERRM); END`;

  it("DOORS-25 a role editor's read of one role's own members and grants, matched by role_id with no caller, does not fire permission-join-off-core (cursor bundle C4, INC-1387)", () => {
    // The role's own member count and its own grants (admin_list_roles_detailed, admin_get_role).
    expect(
      joinFired(
        joinBody(
          "PERFORM (SELECT count(*) FROM public.user_roles ur WHERE ur.role_id = p_role_id), (SELECT count(*) FROM public.role_permissions rp WHERE rp.role_id = p_role_id);",
        ),
      ),
    ).toEqual([]);
    // The role's delete: members refuse it, its own grants go (admin_delete_role).
    expect(
      joinFired(
        joinBody(
          "IF EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.role_id = p_role_id) THEN RETURN NULL; END IF; DELETE FROM public.role_permissions WHERE role_id = p_role_id;",
        ),
      ),
    ).toEqual([]);
  });

  it("DOORS-26 a body that walks get_role_hierarchy for the caller, or ties user_roles to role_permissions for a person, fires permission-join-off-core (cursor bundle C4, INC-1387)", () => {
    // The old get_my_permissions: the caller's roles through the hierarchy.
    expect(
      joinFired(
        joinBody(
          "PERFORM 1 FROM public.user_roles ur JOIN public.role_permissions rp ON rp.role_id IN (SELECT public.get_role_hierarchy(ur.role_id)) WHERE ur.user_id = v_ctx.uid;",
        ),
      ),
    ).toEqual(["e2e_planted_owner(uuid)"]);
    // The hierarchy walk alone decides it, caller named or not.
    expect(
      joinFired(
        joinBody(
          "PERFORM (SELECT count(*) FROM public.user_roles), (SELECT count(*) FROM public.role_permissions rp WHERE rp.role_id IN (SELECT public.get_role_hierarchy(p_role_id)));",
        ),
      ),
    ).toEqual(["e2e_planted_owner(uuid)"]);
    // A person named on the role table: the caller's grants by their own join.
    expect(
      joinFired(
        joinBody(
          "PERFORM 1 FROM public.user_roles ur, public.role_permissions rp WHERE ur.user_id = auth.uid() AND rp.role_id = ur.role_id;",
        ),
      ),
    ).toEqual(["e2e_planted_owner(uuid)"]);
    // The role core is the answer, never a finding.
    expect(joinFired(joinBody("PERFORM public.has_permission_core(v_ctx.uid, 'a', 'b');"))).toEqual(
      [],
    );
  });

  it("DOORS-29 the allowances are one list over a folder's files; a key on two files and a line in the replaced file fail (cursor-stage3-x4, INC-1754)", () => {
    const planted = (key: string) => ({
      kind: "permission-join-off-core" as const,
      key,
      what: "planted",
      where: "planted",
    });
    const line = (key: string) => `permission-join-off-core ${key} | planted | INC-1387\n`;
    const dir = mkdtempSync(join(tmpdir(), "doors-29-"));
    try {
      const folder = join(dir, "allowances");
      const retired = join(dir, "check-doors-allowlist.txt");
      mkdirSync(folder);
      writeFileSync(join(folder, "one-allowlist.txt"), line("e2e_planted_a(uuid)"));
      writeFileSync(join(folder, "two-allowlist.txt"), line("e2e_planted_b(uuid)"));
      writeFileSync(retired, "# moved to the folder\n");
      const findings = [planted("e2e_planted_a(uuid)"), planted("e2e_planted_b(uuid)")];
      expect(allow(findings, folder, "static", retired)).toEqual([]);
      expect(() => allow(findings.slice(0, 1), folder, "static", retired)).toThrow(/stale/);
      writeFileSync(retired, line("e2e_planted_a(uuid)"));
      expect(() => allow(findings, folder, "static", retired)).toThrow(/replaced by the folder/);
      writeFileSync(retired, "");
      writeFileSync(join(folder, "two-allowlist.txt"), line("e2e_planted_a(uuid)"));
      expect(() => allow(findings, folder, "static", retired)).toThrow(/duplicate key/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("DOORS-28 a door on its row's resource names every resource in order, asks it of a known function alone and opts out of no step-up (cursor-stage3-x2)", () => {
    const line = (permission: string, stepUp = "row") =>
      `e2e_planted_staff(uuid) | staff | authenticated | ${permission} | ${stepUp} | staff_moderation | - | global | staff | - | -`;
    const fired = (permission: string, resource: string, action = "work") =>
      judge(
        [
          {
            key: "e2e_planted_staff(uuid)",
            name: "e2e_planted_staff",
            body: `BEGIN PERFORM public.door_context('staff', ${resource}, '${action}', 'staff_moderation', NULL, 'global'); RETURN jsonb_build_object('ok', true); EXCEPTION WHEN SQLSTATE 'P0D01' THEN RETURN public.door_refused('x', 'draft', SQLERRM); END`,
            volatility: "v",
            definer: true,
            anon: false,
            authenticated: true,
            trigger: false,
            where: "planted",
          },
        ],
        parseManifest(line(permission)),
      )
        .filter((finding) => finding.kind === "class-mismatch")
        .map((finding) => finding.what);
    const DESKS = "legal_requests+privacy_requests+support:work";
    // the grammar: two or more resources, each once, in order, one action
    const parsed = parseManifest(line(DESKS));
    expect(parsed.errors).toEqual([]);
    const read = parsed.lines.get("e2e_planted_staff(uuid)");
    expect(read?.rowResources).toEqual(["legal_requests", "privacy_requests", "support"]);
    expect(read?.permission).toEqual({ resource: "legal_requests", action: "work" });
    expect(
      parseManifest(line("support:work")).lines.get("e2e_planted_staff(uuid)")?.rowResources,
    ).toEqual([]);
    for (const bad of [
      "support+legal_requests:work",
      "support+support:work",
      "support+:work",
      "+support:work",
      "legal_requests+support:view+work",
      "legal_requests+support",
    ])
      expect(parseManifest(line(bad)).errors.length, bad).toBeGreaterThan(0);
    // no such line opts out of a step-up: each permission's own row decides
    expect(JSON.stringify(parseManifest(line(DESKS, "none:DEC-1")).errors)).toContain(
      "opts out of no step-up",
    );
    // the judge: the known function of this very set, on one name, with the line's action
    expect(fired(DESKS, "public.staff_desk_resource(v_desk)")).toEqual([]);
    expect(fired(DESKS, "public.staff_desk_resource(v_case.desk)")).toEqual([]);
    for (const [resource, asked] of [
      ["public.ai_review_resource(v_desk)", "screening+standing"],
      ["public.e2e_other_resource(v_desk)", "no known function"],
      ["'support'", "no known function"],
      ["p_resource", "no known function"],
      ["coalesce(p_resource, public.staff_desk_resource(v_desk))", "no known function"],
    ] as const)
      expect(fired(DESKS, resource), resource).toEqual([
        `door_context asks its row's resource of ${asked}:work for ${DESKS}`,
      ]);
    expect(fired(DESKS, "public.staff_desk_resource(v_desk)", "view")).toEqual([
      `door_context asks its row's resource of legal_requests+privacy_requests+support:view for ${DESKS}`,
    ]);
    // a line of one resource never passes with a function's answer
    expect(fired("support:work", "public.staff_desk_resource(v_desk)")).not.toEqual([]);

    // RESOURCE_FUNCTIONS is what the migrations say: the desks that hold letters, and the review's own CASE
    const folder = join(ROOT, "supabase", "migrations");
    const sql = readdirSync(folder)
      .filter((file) => file.endsWith(".sql"))
      .sort()
      .map((file) => readFileSync(join(folder, file), "utf8"))
      .join("\n");
    const desks = [...sql.matchAll(/INSERT INTO public\.staff_desks\s*\([^)]*\)\s*VALUES([^;]*);/g)]
      .flatMap((hit) => [...(hit[1] ?? "").matchAll(/\('\w+', '(\w+)', true,/g)])
      .map((hit) => hit[1])
      .sort();
    expect(RESOURCE_FUNCTIONS["staff_desk_resource"]).toEqual(desks);
    const review = [
      ...sql.matchAll(
        /CREATE (?:OR REPLACE )?FUNCTION public\.ai_review_resource\([^$]*AS (\$\w*\$)([\s\S]*?)\1/g,
      ),
    ].at(-1)?.[2];
    expect(RESOURCE_FUNCTIONS["ai_review_resource"]).toEqual(
      [...(review ?? "").matchAll(/(?:THEN|ELSE) '(\w+)'/g)].map((hit) => hit[1]).sort(),
    );
    // not vacuous: doors of the tree carry the form, by both functions' sets
    const real = parseManifest(
      readFileSync(join(ROOT, "scripts", "doors", "manifest.txt"), "utf8"),
    );
    const sets = new Set(
      [...real.lines.values()]
        .filter((entry) => entry.rowResources.length > 0)
        .map((entry) => entry.rowResources.join("+")),
    );
    expect([...sets].sort()).toEqual(
      Object.values(RESOURCE_FUNCTIONS)
        .map((set) => set.join("+"))
        .sort(),
    );
  });

  it("DOORS-27 an add-or-edit line (<resource>:create+update) reads every staff door_context: create first, update after; any other line makes one call (cursor-bundle-c10 C2)", () => {
    const line = (permission: string, cls = "staff") =>
      `e2e_planted_staff(uuid) | ${cls} | authenticated | ${permission} | row | staff_moderation | - | global | staff | - | -`;
    const call = (action: string) =>
      `PERFORM public.door_context('staff', 'listings', '${action}', 'staff_moderation', NULL, 'global');`;
    const body = (...calls: string[]) =>
      `BEGIN ${calls.join(" IF true THEN NULL; END IF; ")} RETURN jsonb_build_object('ok', true); EXCEPTION WHEN SQLSTATE 'P0D01' THEN RETURN public.door_refused('x', 'draft', SQLERRM); END`;
    const fired = (permission: string, text: string) =>
      judge(
        [
          {
            key: "e2e_planted_staff(uuid)",
            name: "e2e_planted_staff",
            body: text,
            volatility: "v",
            definer: true,
            anon: false,
            authenticated: true,
            trigger: false,
            where: "planted",
          },
        ],
        parseManifest(line(permission)),
      )
        .filter((finding) => finding.kind === "class-mismatch")
        .map((finding) => finding.what);
    // the grammar: exactly <resource>:create+update, one resource, staff only
    const parsed = parseManifest(line("listings:create+update"));
    expect(parsed.errors).toEqual([]);
    expect(parsed.lines.get("e2e_planted_staff(uuid)")?.permission).toEqual({
      resource: "listings",
      action: "create",
    });
    expect(parsed.lines.get("e2e_planted_staff(uuid)")?.alsoUpdate).toBe(true);
    for (const bad of [
      "listings:update+create",
      "listings:create+update+delete",
      "listings:delete+update",
      "listings:create+update:x",
      "listings+update",
    ])
      expect(parseManifest(line(bad)).errors.length, bad).toBeGreaterThan(0);
    expect(
      parseManifest(line("listings:view+update", "staff-reader")).errors.length,
    ).toBeGreaterThan(0);
    // the judge: create first, update in every other
    expect(fired("listings:create+update", body(call("create"), call("update")))).toEqual([]);
    expect(
      fired("listings:create+update", body(call("create"), call("update"), call("update"))),
    ).toEqual([]);
    expect(fired("listings:create+update", body(call("create")))).toEqual([
      "a create+update line's body has only one staff door_context",
    ]);
    expect(fired("listings:create+update", body(call("create"), call("delete")))).toEqual([
      "staff door_context 2 asks listings:delete for the line's listings:update",
    ]);
    // the first call asks create: an update first is the first-call rule's finding
    expect(fired("listings:create+update", body(call("update"), call("update")))).toEqual([
      "door_context permission listings:update for listings:create",
    ]);
    // a line without +update has one staff call; a second is a mismatch, and a comment's call is no call
    expect(fired("listings:create", body(call("create")))).toEqual([]);
    expect(fired("listings:create", body(call("create"), call("update")))).toEqual([
      "a line without +update whose body has a second staff door_context",
    ]);
    expect(
      fired(
        "listings:create",
        `-- door_context('staff', 'listings', 'update', 'staff_moderation', NULL, 'global')\n${body(call("create"))}`,
      ),
    ).toEqual([]);
    // the four add-or-edit doors of the tree carry the form
    const real = parseManifest(
      readFileSync(join(ROOT, "scripts", "doors", "manifest.txt"), "utf8"),
    );
    const also = [...real.lines.values()]
      .filter((l) => l.alsoUpdate)
      .map((l) => l.name)
      .sort();
    expect(also).toEqual([
      "admin_upsert_attribute",
      "admin_upsert_country",
      "admin_upsert_language",
      "admin_upsert_location",
    ]);
  });

  it(
    "DOORS-4 the repository's tree reconciles: every browser-callable function has its line, every line its door",
    { timeout: TREE_READ_MS },
    () => {
      const findings = allow(staticFindings(ROOT));
      expect(findings.map((finding) => `${finding.kind} ${finding.key} — ${finding.what}`)).toEqual(
        [],
      );
      const { rows } = staticRows(ROOT);
      const doors = rows.filter((row) => !row.trigger && browserCallable(row));
      const manifest = parseManifest(
        readFileSync(join(ROOT, "scripts", "doors", "manifest.txt"), "utf8"),
      );
      expect(manifest.errors).toEqual([]);
      expect(manifest.lines.size).toBe(doors.length);
      console.log(
        `[doors] ${manifest.lines.size} manifest lines, ${doors.length} browser-callable functions`,
      );
    },
  );
});
