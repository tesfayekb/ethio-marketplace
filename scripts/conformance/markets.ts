import { readFileSync } from "node:fs";
import { join } from "node:path";

import { readAllowlist, walkFiles } from "./kit";
import { lastDeclarations } from "./migration-reader";
import { migrationSources, schemaState, statementsOf, type SchemaState } from "./schema-state";

/**
 * Cursor bundle C2b, Part A — THE MARKET REGISTRY'S CENSUS. A market's settings are one row
 * (`public.markets`), read by `market_partition` (service role only), listed for staff by
 * `admin_markets` and changed by `admin_set_market`. This reads the migrations' last state: the
 * table has its columns and is born closed (row-level security, four deny policies, no browser
 * grant), the three functions exist with their grants and their manifest and public-surface lines,
 * and no function body or TypeScript file outside `src/server/media/` names a storage partition by
 * literal (a market's partition is data, never code: DEC-252).
 */

export const MARKET_COLUMNS = [
  "country_code",
  "status",
  "data_region",
  "storage_partition",
  "legal_entity",
  "default_language",
  "time_zone",
  "messaging_open",
  "opened_at",
  "changed_by",
  "created_at",
  "updated_at",
];

/** The function, its argument types, and the roles its last GRANT names (and no other). */
export const MARKET_FUNCTIONS: ReadonlyArray<{
  name: string;
  args: string;
  roles: readonly string[];
  manifest: boolean;
}> = [
  { name: "market_partition", args: "text", roles: ["service_role"], manifest: false },
  { name: "admin_markets", args: "", roles: ["authenticated", "service_role"], manifest: true },
  {
    name: "admin_set_market",
    args: "text,jsonb",
    roles: ["authenticated", "service_role"],
    manifest: true,
  },
];

const BROWSER_ROLES = ["PUBLIC", "anon", "authenticated"];

/** The roles a `GRANT`/`REVOKE` names, split. */
function rolesOf(list: string): string[] {
  return list
    .split(",")
    .map((role) => role.trim().replace(/^"|"$/g, ""))
    .map((role) => (role.toUpperCase() === "PUBLIC" ? "PUBLIC" : role))
    .filter((role) => role !== "");
}

const GRANT_STATEMENT =
  /^GRANT\s+.*?\s+ON\s+(FUNCTION\s+|TABLE\s+)?(?:public\.)?"?([A-Za-z_]\w*)"?\s*(?:\(([^)]*)\))?\s+TO\s+(.*?)(?:\s+WITH\s+GRANT\s+OPTION)?$/i;
const REVOKE_STATEMENT =
  /^REVOKE\s+.*?\s+ON\s+(FUNCTION\s+|TABLE\s+)?(?:public\.)?"?([A-Za-z_]\w*)"?\s*(?:\(([^)]*)\))?\s+FROM\s+(.*?)(?:\s+(?:CASCADE|RESTRICT))?$/i;
const FUNCTION_LIFE =
  /^(CREATE|DROP)\s+FUNCTION\s+(?:IF\s+EXISTS\s+)?(?:public\.)?"?([A-Za-z_]\w*)"?\s*\(/i;

/**
 * The roles that hold a privilege on `object` after every statement, replayed: `object` is
 * `FUNCTION public.name(args)` or `TABLE public.name` (a table's `GRANT … ON public.name` also reads).
 */
export function grantsOn(sources: Array<{ sql: string }>, object: string): Set<string> {
  const held = new Set<string>();
  const [kind = "", target = ""] = object.split(/\s+/);
  const isFunction = kind === "FUNCTION";
  const name = target.replace(/^public\./, "").replace(/\(.*$/, "");
  const args = /\(([^)]*)\)/.exec(target)?.[1]?.replace(/\s+/g, "") ?? "";
  const about = (match: RegExpExecArray | null): string | undefined => {
    if (match === null || match[2] !== name) return undefined;
    const explicit = (match[1] ?? "").trim().toUpperCase();
    if (isFunction !== (explicit === "FUNCTION")) return undefined;
    if (isFunction && (match[3] ?? "").replace(/\s+/g, "") !== args) return undefined;
    return match[4];
  };
  // A function is born executable by PUBLIC (a plain CREATE; a redeclaration keeps its grants); a
  // table here is born with no browser grant (the platform's default privileges are the migration
  // guard's to read).
  for (const { sql } of sources)
    for (const statement of statementsOf(sql)) {
      const life = FUNCTION_LIFE.exec(statement);
      if (isFunction && life !== null && life[2] === name) {
        if (life[1]?.toUpperCase() === "CREATE") held.add("PUBLIC");
        else held.clear();
      }
      const granted = about(GRANT_STATEMENT.exec(statement));
      if (granted !== undefined) for (const role of rolesOf(granted)) held.add(role);
      const revoked = about(REVOKE_STATEMENT.exec(statement));
      if (revoked !== undefined) for (const role of rolesOf(revoked)) held.delete(role);
    }
  return held;
}

/** The registry table: its columns, its row-level security and its four deny policies. */
export function tableProblems(state: SchemaState): string[] {
  const table = state.tables.get("markets");
  if (table === undefined) return ["public.markets does not exist"];
  const problems: string[] = [];
  const columns = [...table.columns.keys()];
  for (const name of MARKET_COLUMNS)
    if (!columns.includes(name)) problems.push(`markets lacks the column ${name}`);
  for (const name of columns)
    if (!MARKET_COLUMNS.includes(name))
      problems.push(`markets holds the column ${name}, which no line names`);
  if (!table.rls) problems.push("markets has no row-level security");
  const policies = state.policies.filter((policy) => policy.table === "markets");
  const commands = policies.map((policy) => policy.command).sort();
  if (commands.join(",") !== "DELETE,INSERT,SELECT,UPDATE")
    problems.push(
      `markets holds the policies ${commands.join(",")}, not one deny policy per command`,
    );
  for (const policy of policies)
    if (
      !/\b(?:USING|CHECK)\s*\(\s*false\s*\)/i.test(policy.text) ||
      policy.roles.sort().join(",") !== "anon,authenticated"
    )
      problems.push(`the policy ${policy.name} is not a deny for anon and authenticated`);
  return problems;
}

/** One function: it is declared, and its last grants are exactly the roles it names. */
export function functionProblems(
  fn: (typeof MARKET_FUNCTIONS)[number],
  declared: boolean,
  held: Set<string>,
): string[] {
  const problems: string[] = [];
  if (!declared) problems.push(`${fn.name} has no declaration`);
  for (const role of BROWSER_ROLES)
    if (!fn.roles.includes(role) && held.has(role))
      problems.push(`${fn.name} is executable by ${role}`);
  for (const role of fn.roles)
    if (!held.has(role)) problems.push(`${fn.name} is not executable by ${role}`);
  return problems;
}

const PARTITION_NAMED =
  /(?<![A-Za-z])partition(?![A-Za-z])[^;]{0,80}(?:'default'|"default")|(?:'default'|"default")[^;]{0,80}(?<![A-Za-z])partition(?![A-Za-z])/i;

/** The function bodies (last declarations) that name a storage partition by literal. */
export function bodyPartitionLiterals(bodies: Map<string, string>): string[] {
  return [...bodies].filter(([, body]) => PARTITION_NAMED.test(body)).map(([name]) => name);
}

/** The files of `src/` outside `src/server/media/` (tests excluded) that name a partition by literal. */
export function sourcePartitionLiterals(root: string): string[] {
  const files = walkFiles([join(root, "src")], { ext: ["ts", "tsx"], skipTests: true });
  return files
    .map((file) =>
      file
        .slice(root.length + 1)
        .split("\\")
        .join("/"),
    )
    .filter(
      (file) => !file.startsWith("src/server/media/") && !file.startsWith("src/integrations/"),
    )
    .filter((file) => PARTITION_NAMED.test(readFileSync(join(root, file), "utf8")));
}

export function marketFindings(root: string, allowlistPath: string): string[] {
  const sources = migrationSources(root);
  const state = schemaState(root);
  const last = lastDeclarations(root);
  const problems = [...tableProblems(state)];
  const held = grantsOn(sources, "TABLE public.markets");
  for (const role of BROWSER_ROLES)
    if (held.has(role)) problems.push(`markets is granted to ${role}`);
  const manifest = readFileSync(join(root, "scripts", "doors", "manifest.txt"), "utf8");
  const surface = readFileSync(join(root, "scripts", "public-surface-allowlist.txt"), "utf8");
  for (const fn of MARKET_FUNCTIONS) {
    problems.push(
      ...functionProblems(
        fn,
        last.has(fn.name),
        grantsOn(sources, `FUNCTION public.${fn.name}(${fn.args})`),
      ),
    );
    if (fn.manifest) {
      if (!manifest.split("\n").some((line) => line.startsWith(`${fn.name}(${fn.args}) |`)))
        problems.push(`${fn.name} has no line in scripts/doors/manifest.txt`);
      if (!surface.split("\n").some((line) => line.startsWith(`${fn.name} |`)))
        problems.push(`${fn.name} has no line in scripts/public-surface-allowlist.txt`);
    }
  }
  const bodies = new Map<string, string>();
  for (const [name, declaration] of last) bodies.set(name, declaration.body);
  const found = [
    ...bodyPartitionLiterals(bodies).map((name) => `function#${name}`),
    ...sourcePartitionLiterals(root).map((file) => `file#${file}`),
  ];
  const allowed = readAllowlist(allowlistPath, found);
  for (const key of found)
    if (!allowed.has(key)) problems.push(`${key} names a storage partition by literal`);
  return problems;
}
