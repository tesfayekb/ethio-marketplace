/**
 * Migration-parity preflight (INC-074, U1f-3).
 *
 * Runs BEFORE Playwright. Proves that the staging database carries the newest
 * local migration, so a missing RPC fails once, loudly, with the filename —
 * instead of twelve cryptic test reds.
 *
 * ENVIRONMENT ASYMMETRY (U1f-3 root cause): supabase_migrations.schema_migrations
 * exists only where the migration TOOL ran (ethio-prod). ethio-staging is applied
 * by hand through the SQL editor, which writes no ledger at all. The ledger is
 * therefore public.migration_marks — every migration's last statement inserts its
 * own 14-digit version (self-marking law, docs/governance/migrations.md), so the
 * ledger is identical on both environments.
 *
 * Mechanism (in order):
 *   1. Ledger (primary): public.e2e_migration_ledger(), a SECURITY DEFINER
 *      function executable by service_role ONLY, returning the marks in order.
 *   2. Fallback probe (DEGRADED, announced loudly via ::warning and the CI step
 *      summary): used ONLY when the RPC itself is absent — i.e. the ledger
 *      migration has not been applied to staging yet. Parses the newest local
 *      migration for the objects it declares (CREATE [OR REPLACE] FUNCTION /
 *      CREATE TABLE) and checks them against staging. Seed-only migrations are
 *      invisible to this mode; it never claims otherwise.
 *
 * INC-1428 — THE KEY PROOF. Before anything is read from staging, every stored
 * copy of a staging key is proven with one bounded request (10 s): the
 * publishable key by the auth service's public settings read, the service key
 * by the ledger call below. A refused copy is named by its variable
 * (`STAGING KEY REFUSED: <variable> — …`); an unanswered request is
 * `STAGING UNREACHABLE: …`, never a verdict about a key; a refused service key
 * never reaches the degraded notice. Docs: docs/features/ci-guards.md.
 *
 * Modes:
 *   (default)  prove the keys, then fail non-zero when staging is behind.
 *   --keys     prove the keys and nothing else (the nightly's first step).
 *   --dry      print applied-vs-local for the operator; always exit 0.
 */

import { appendFileSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { errorText } from "../src/lib/error-text";

const HERE = dirname(fileURLToPath(import.meta.url));
const REAL_MIGRATIONS_DIR = join(HERE, "..", "supabase", "migrations");
const REAL_MARK_ALLOWLIST = join(HERE, "migration-mark-allowlist.txt");
/**
 * DEC-054: the only knob the --self-test mode turns. It points the SAME reader
 * and the SAME healer logic at fixture directories; nothing about healedMark
 * changes.
 */
let MIGRATIONS_DIR = REAL_MIGRATIONS_DIR;
let MARK_ALLOWLIST_FILE = REAL_MARK_ALLOWLIST;
const PROD_REF = "zwmvxvzzvjvtdcfcwiuf";

type Probe = { kind: "function" | "table"; name: string };

export function localMigrations(): string[] {
  return readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
}

function versionOf(filename: string): string {
  return filename.split("_")[0] ?? "";
}

/**
 * INC-094 — DECLARED-MARK LAW. A migration cannot contain its own filename
 * stamp: the tool assigns that stamp when it writes the file, after the SQL is
 * authored, and the file cannot be edited afterwards. Parity is therefore keyed
 * on the mark the file DECLARES — the newest 14-digit literal in one of its
 * `INSERT INTO public.migration_marks` statements — falling back to the
 * filename stamp for the older files where the two coincide.
 */
export function declaredMark(filename: string): string {
  const sql = readFileSync(join(MIGRATIONS_DIR, filename), "utf8");
  const marks = [...sql.matchAll(/migration_marks[^;]*?'(\d{14})'/gi)].map((m) => m[1]!);
  const own = marks.length === 0 ? versionOf(filename) : marks.sort()[marks.length - 1]!;
  return healedMark(own);
}

/**
 * DEC-022 HEALER LAW. A file cannot be edited after it is written, so a mark
 * that violates monotonicity is corrected by a LATER migration that REWRITES
 * the ledger row (`UPDATE public.migration_marks SET version = '<new>' WHERE
 * version = '<old>'`). Parity must therefore compare against the healed value,
 * not the literal the older file declares — otherwise a healed environment
 * reads as "behind" forever. The remap is read from the migrations themselves,
 * so it needs no allowlist upkeep, and is applied transitively.
 */
let healMap: Map<string, string> | null = null;

function healRemaps(): Map<string, string> {
  if (healMap) return healMap;
  const map = new Map<string, string>();
  const re =
    /update\s+(?:public\.)?migration_marks\s+set\s+version\s*=\s*'(\d{14})'\s+where\s+version\s*=\s*'(\d{14})'/gi;
  for (const file of localMigrations()) {
    const sql = readFileSync(join(MIGRATIONS_DIR, file), "utf8");
    for (const m of sql.matchAll(re)) map.set(m[2]!, m[1]!);
  }
  healMap = map;
  return map;
}

function healedMark(mark: string): string {
  const map = healRemaps();
  let current = mark;
  const seen = new Set<string>([current]);
  while (map.has(current)) {
    const next = map.get(current)!;
    if (seen.has(next)) break;
    seen.add(next);
    current = next;
  }
  return current;
}

/**
 * INC-094: compare on the DECLARED mark (healed per DEC-022), never the
 * filename stamp. Extracted so --self-test exercises the very same comparison
 * the staging run uses.
 */
export function missingAgainstLedger(local: string[], applied: string[]): string[] {
  const appliedSet = new Set(applied);
  return local.filter((f) => !acceptableMarks(f).some((mark) => appliedSet.has(mark)));
}

/**
 * DEC-022 allowlisted files may be healed by a later migration that INSERTS the
 * immutable file's timestamp into the ledger. In that case either the original
 * declared mark or the approved filename mark proves application. The allowlist
 * remains the authority; arbitrary filename marks are never accepted.
 */
function acceptableMarks(filename: string): string[] {
  const marks = new Set<string>([declaredMark(filename)]);
  let allowlist = "";
  try {
    allowlist = readFileSync(MARK_ALLOWLIST_FILE, "utf8");
  } catch {
    return [...marks];
  }
  const listed = allowlist.split("\n").some((line) => {
    const [name] = line.split("|");
    return name?.trim() === filename;
  });
  if (listed) marks.add(versionOf(filename));
  return [...marks];
}

/** The staging address; the production reference is refused before any request (both keys, INC-1428). */
function stagingUrl(env: NodeJS.ProcessEnv): string {
  const url = env["E2E_SUPABASE_URL"] ?? "";
  if (!url) {
    throw new Error("[e2e:preflight] E2E_SUPABASE_URL must be set (staging only).");
  }
  if (url.includes(PROD_REF)) {
    throw new Error(
      "[e2e:preflight] Refusing to probe ethio-prod. Point E2E_SUPABASE_URL at staging.",
    );
  }
  return url;
}

function serviceClient(): { client: SupabaseClient; url: string } {
  const url = stagingUrl(process.env);
  const key = process.env["E2E_SUPABASE_SERVICE_ROLE_KEY"] ?? "";
  if (!key) {
    throw new Error("[e2e:preflight] E2E_SUPABASE_SERVICE_ROLE_KEY must be set (staging only).");
  }
  return {
    url,
    client: createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }),
  };
}

/* ------------------------------------------------------------------------- *
 * INC-1428 — THE KEY PROOF. One entry of STAGING_KEYS per stored copy of a
 * staging key: its variable, the request that proves it, and what an accepting
 * answer looks like. A later key joins by one entry; the verdict, the lines and
 * the exit code are shared.
 * ------------------------------------------------------------------------- */

/** One request, one deadline (INC-1428 behaviour 1). */
export const KEY_DEADLINE_MS = 10_000;

/** What the person holding a refused copy must do (the one sentence of the line). */
const KEY_REPLACE = "replace the copy this run holds with a live key";

/** The ledger's answer, kept so the parity check reads it without a second call. */
export type LedgerAnswer = {
  status: number;
  rows: string[] | null;
  error: { message: string; code: string } | null;
};

/** What a key's request came back with: an answer, or why there was none. */
export type KeyAnswer =
  | { kind: "answered"; status: number; body: string }
  | { kind: "failed"; what: string };

export type KeyVerdict =
  | { kind: "holds" }
  | { kind: "refused"; status: number | null; message: string }
  | { kind: "unreachable"; what: string };

export type KeyProof = {
  variable: string;
  /** Names the request in an "unreachable" line. */
  request: string;
  /** Which statuses prove the key: the gateway let it through. */
  accepts: (status: number) => boolean;
  ask: (url: string, key: string, kept: { ledger: LedgerAnswer | null }) => Promise<KeyAnswer>;
};

const REFUSAL_STATUSES: readonly number[] = [401, 403];
const REFUSAL_THING = /\b(?:api ?key|key|token|jwt)\b/i;
const REFUSAL_STATE = /\b(?:unregistered|invalid|expired)\b/i;
const SECRET_SHAPES: readonly RegExp[] = [
  /sb_(?:publishable|secret)_[A-Za-z0-9_-]+/g,
  /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/g,
];

/** The message field of an answer's JSON body; a body that is no JSON object has none. */
function messageOf(body: string): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    // Not JSON (a gateway's plain text or a page): it has no message field, and no line quotes it.
    return "";
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return "";
  const fields = new Map(Object.entries(parsed));
  for (const name of ["message", "msg", "error_description", "error"]) {
    const value = fields.get(name);
    if (typeof value === "string" && value.trim() !== "") return value;
  }
  return "";
}

/**
 * The only part of a body any line may carry: its message, a key's shape or any held
 * value masked, control characters gone, at most 120 characters (INC-1428 behaviour 5).
 */
function printable(message: string, secrets: readonly string[]): string {
  let text = message;
  for (const secret of secrets) if (secret.length >= 8) text = text.split(secret).join("[masked]");
  for (const shape of SECRET_SHAPES) text = text.replace(shape, "[masked]");
  return text
    .replace(/\p{Cc}+/gu, " ")
    .replace(/ {2,}/g, " ")
    .trim()
    .slice(0, 120);
}

/** True when a 401/403 body names the key or the token as unregistered, invalid or expired. */
function refusesKey(status: number, body: string): boolean {
  if (!REFUSAL_STATUSES.includes(status)) return false;
  const message = messageOf(body);
  const text = message === "" ? body : message;
  return REFUSAL_THING.test(text) && REFUSAL_STATE.test(text);
}

/**
 * THE VERDICT (INC-1428 behaviour 2) — one pure function over a status and a body.
 * `accepts` says which statuses prove the key for the request asked (the settings read
 * answers 200; the ledger call answers anything the gateway lets through, 200 or the
 * function's own absence). `secrets` are the values this run holds, masked if echoed.
 */
export function keyVerdict(
  status: number,
  body: string,
  accepts: (status: number) => boolean = (s) => s === 200,
  secrets: readonly string[] = [],
): KeyVerdict {
  if (refusesKey(status, body)) {
    const said = printable(messageOf(body), secrets);
    return { kind: "refused", status, message: said === "" ? "no message" : said };
  }
  if (status >= 500) return { kind: "unreachable", what: `answered ${status}` };
  if (accepts(status)) return { kind: "holds" };
  return { kind: "unreachable", what: `answered ${status}, which says nothing about the key` };
}

/** An unset or empty variable: the same refusal, with no answer to quote. */
export function unsetVerdict(): KeyVerdict {
  return { kind: "refused", status: null, message: "unset" };
}

/** The one line a verdict says, or null when the key holds. */
export function keyLine(entry: KeyProof, verdict: KeyVerdict): string | null {
  if (verdict.kind === "holds") return null;
  if (verdict.kind === "unreachable") {
    return `STAGING UNREACHABLE: the ${entry.request} (${entry.variable}) ${verdict.what}`;
  }
  const answered =
    verdict.status === null
      ? "(unset)"
      : `ethio-staging answered ${verdict.status} (${verdict.message})`;
  return `STAGING KEY REFUSED: ${entry.variable} — ${answered}; ${KEY_REPLACE}`;
}

/** Why a request got no answer: the deadline, or a transport failure named by its error's code. */
function noAnswer(name: string, code: string): string {
  if (name === "TimeoutError" || name === "AbortError") {
    return `ran past its ${KEY_DEADLINE_MS / 1000} s deadline`;
  }
  return /^[A-Z][A-Z0-9_]{2,40}$/.test(code)
    ? `did not reach ethio-staging (${code})`
    : "did not reach ethio-staging";
}

export function failedAnswer(err: unknown): KeyAnswer {
  const fields = new Map(typeof err === "object" && err !== null ? Object.entries(err) : []);
  const name = typeof fields.get("name") === "string" ? String(fields.get("name")) : "";
  const code = typeof fields.get("code") === "string" ? String(fields.get("code")) : "";
  return { kind: "failed", what: noAnswer(name, code) };
}

/** Every request this preflight sends to staging carries the deadline. */
const deadlineFetch = (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) =>
  fetch(input, { ...init, signal: AbortSignal.timeout(KEY_DEADLINE_MS) });

async function askSettings(url: string, key: string): Promise<KeyAnswer> {
  try {
    const res = await fetch(`${url.replace(/\/+$/, "")}/auth/v1/settings`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(KEY_DEADLINE_MS),
    });
    return { kind: "answered", status: res.status, body: (await res.text()).slice(0, 4096) };
  } catch (err) {
    return failedAnswer(err);
  }
}

/** The ledger call (the one the parity check makes), kept for that check. */
async function askLedger(
  url: string,
  key: string,
  kept: { ledger: LedgerAnswer | null },
): Promise<KeyAnswer> {
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: deadlineFetch },
  });
  const { data, error, status } = await client.rpc("e2e_migration_ledger");
  if (error && status === 0) {
    // postgrest-js answers a thrown fetch as status 0 with the error's "Name: text".
    return failedAnswer({ name: error.message.split(":")[0], code: error.code });
  }
  kept.ledger = {
    status,
    rows: !error && Array.isArray(data) ? data.map((v: unknown) => String(v)).sort() : null,
    error: error ? { message: error.message, code: error.code } : null,
  };
  return {
    kind: "answered",
    status,
    body: error ? JSON.stringify({ message: error.message, code: error.code }) : "",
  };
}

export const STAGING_KEYS: readonly KeyProof[] = [
  {
    variable: "E2E_SUPABASE_PUBLISHABLE_KEY",
    request: "settings read",
    accepts: (status) => status === 200,
    ask: (url, key) => askSettings(url, key),
  },
  {
    variable: "E2E_SUPABASE_SERVICE_ROLE_KEY",
    request: "ledger call",
    accepts: (status) => status < 500,
    ask: askLedger,
  },
];

export type KeyProofResult = { lines: string[]; ledger: LedgerAnswer | null };

/** How one key's request is made; the tests hand in captured answers in its place. */
export type AskKey = (
  entry: KeyProof,
  url: string,
  key: string,
  kept: { ledger: LedgerAnswer | null },
) => Promise<KeyAnswer>;

const askStaging: AskKey = (entry, url, key, kept) => entry.ask(url, key, kept);

/**
 * Proves every entry of STAGING_KEYS against `env`'s address (the production reference is
 * refused first), the requests side by side. Returns one line per key that does not hold.
 * `only` names the variables to prove when a caller holds a part of them (the Feed bench
 * holds the service key alone); a name that is not an entry is an error, never a skip.
 */
export async function proveKeys(
  env: NodeJS.ProcessEnv,
  ask: AskKey = askStaging,
  only: readonly string[] = STAGING_KEYS.map((entry) => entry.variable),
): Promise<KeyProofResult> {
  const url = stagingUrl(env);
  const entries = only.map(entryOf);
  const secrets = STAGING_KEYS.map((entry) => env[entry.variable] ?? "");
  const kept: { ledger: LedgerAnswer | null } = { ledger: null };
  const verdicts = await Promise.all(
    entries.map(async (entry): Promise<KeyVerdict> => {
      const key = env[entry.variable] ?? "";
      if (key === "") return unsetVerdict();
      const answer = await ask(entry, url, key, kept);
      if (answer.kind === "failed") return { kind: "unreachable", what: answer.what };
      return keyVerdict(answer.status, answer.body, entry.accepts, secrets);
    }),
  );
  const lines: string[] = [];
  entries.forEach((entry, index) => {
    const verdict = verdicts[index];
    const line = verdict === undefined ? null : keyLine(entry, verdict);
    if (line !== null) lines.push(line);
  });
  return { lines, ledger: lines.length === 0 ? kept.ledger : null };
}

/** The annotation form of each line (a `::error::` line the run's page shows). */
function annotateKeyFailures(lines: readonly string[]): void {
  for (const line of lines) console.error(`::error::${line}`);
}

/** `--keys`: the proof alone. Returns the exit code. */
export async function keysOnly(
  env: NodeJS.ProcessEnv = process.env,
  ask: AskKey = askStaging,
): Promise<number> {
  const { lines } = await proveKeys(env, ask);
  if (lines.length > 0) {
    for (const line of lines) console.error(line);
    annotateKeyFailures(lines);
    return 1;
  }
  console.log(keysHoldLine());
  return 0;
}

/** What a run that proved its keys says: the variables' names, never a value. */
function keysHoldLine(): string {
  return `[e2e:preflight] staging keys hold: ${STAGING_KEYS.map((entry) => entry.variable).join(", ")}.`;
}

/** Loud degraded-mode notice: stderr ::warning + the CI step summary. */
function degraded(reason: string): void {
  const line = `PREFLIGHT DEGRADED: object-probe only (seed-only migrations invisible) — ${reason}`;
  console.error(`::warning::${line}`);
  const summary = process.env["GITHUB_STEP_SUMMARY"];
  if (summary) {
    try {
      appendFileSync(summary, `\n> **${line}**\n`);
    } catch (err) {
      console.error(`[e2e:preflight] could not write the step summary: ${errorText(err)}`);
    }
  }
}

/**
 * LEDGER-FIRST RULE (U1c/U1f-2/U1f-3): the ledger is THE mechanism — the only
 * path that detects seed-only migrations. It is public.migration_marks, read
 * through public.e2e_migration_ledger(), a definer function executable by
 * service_role ONLY.
 *
 * Returns null only when the RPC itself is unavailable (the ledger migration has
 * not been applied to staging); the caller then declares degraded mode loudly
 * rather than claiming a check it never made.
 */
const LEDGER_MIGRATION = "20260817054246 (public.migration_marks + e2e_migration_ledger)";

/**
 * INC-1428: the ledger answer is the one the key proof already asked for. A refused service
 * key or an unanswered request never gets here (the proof stopped the run); what is left
 * is the function's own absence, or any other ledger answer that is not a list (an error
 * that is no refusal): the two causes of the degraded notice.
 */
export function appliedVersionsFromLedger(ledger: LedgerAnswer): string[] | null {
  if (ledger.error || !ledger.rows) {
    degraded(
      `${ledger.error?.message ?? "ledger RPC returned no rows"} — apply ${LEDGER_MIGRATION} to ethio-staging first`,
    );
    return null;
  }

  return ledger.rows;
}

/** Objects declared by a migration file, used by the fallback probe. */
export function declaredObjects(sql: string): Probe[] {
  const probes: Probe[] = [];
  const fnRe = /create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?"?([a-z0-9_]+)"?/gi;
  const tableRe = /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?"?([a-z0-9_]+)"?/gi;
  for (const m of sql.matchAll(fnRe)) probes.push({ kind: "function", name: m[1]!.toLowerCase() });
  for (const m of sql.matchAll(tableRe)) probes.push({ kind: "table", name: m[1]!.toLowerCase() });
  const seen = new Set<string>();
  return probes.filter((p) => {
    const key = `${p.kind}:${p.name}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** True when the object exists on staging. Missing-object error codes are the signal. */
async function objectExists(client: SupabaseClient, probe: Probe): Promise<boolean> {
  if (probe.kind === "table") {
    const { error } = await client.from(probe.name).select("*").limit(0);
    if (!error) return true;
    return !(error.code === "42P01" || /does not exist/i.test(error.message));
  }
  const { error } = await client.rpc(probe.name, {});
  if (!error) return true;
  // PGRST202 covers BOTH "no such function" and "exists but different
  // arguments". PostgREST distinguishes them in the hint: when the name exists
  // it suggests the real signature. A named suggestion means PRESENT.
  const hint = (error as { hint?: string | null }).hint ?? "";
  if (hint.toLowerCase().includes(probe.name)) return true;
  return !(error.code === "PGRST202" || /could not find the function/i.test(error.message));
}

export default async function migrationPreflight(dry = false): Promise<void> {
  // INC-1428: the keys are proven before anything else is read from staging.
  const proof = await proveKeys(process.env);
  if (proof.lines.length > 0) {
    // The annotation here; the plain lines are the thrown error's message, which the
    // command line (and Playwright's global setup) prints once.
    annotateKeyFailures(proof.lines);
    throw new Error(proof.lines.join("\n"));
  }
  if (proof.ledger === null) {
    throw new Error("[e2e:preflight] the key proof kept no ledger answer");
  }
  console.log(keysHoldLine());
  const local = localMigrations();
  if (local.length === 0) {
    console.log("[e2e:preflight] no local migrations; nothing to check.");
    return;
  }
  const newest = local[local.length - 1]!;
  const { client } = serviceClient();

  const applied = appliedVersionsFromLedger(proof.ledger);
  let missing: string[] = [];
  let mechanism: string;

  if (applied) {
    mechanism = "public.e2e_migration_ledger() definer RPC (public.migration_marks)";

    missing = missingAgainstLedger(local, applied);
    if (dry) {
      console.log(`[e2e:preflight] mechanism: ${mechanism}`);
      console.log(`[e2e:preflight] applied on staging (${applied.length}): ${applied.join(", ")}`);
      console.log(
        `[e2e:preflight] local files (${local.length}): ${local
          .map((f) => `${versionOf(f)}→${declaredMark(f)}`)
          .join(", ")}`,
      );
    }
  } else {
    mechanism =
      "declared-object probe of the newest local migration (FALLBACK — seed-only migrations are invisible to it)";
    const probes = declaredObjects(readFileSync(join(MIGRATIONS_DIR, newest), "utf8"));
    const absent: string[] = [];
    for (const probe of probes) {
      if (!(await objectExists(client, probe))) absent.push(`${probe.kind} ${probe.name}`);
    }
    if (dry) {
      console.log(`[e2e:preflight] mechanism: ${mechanism} (ledger RPC unavailable)`);

      console.log(`[e2e:preflight] newest local migration: ${newest}`);
      console.log(
        `[e2e:preflight] probed objects: ${probes.map((p) => `${p.kind} ${p.name}`).join(", ") || "(none)"}`,
      );
      console.log(`[e2e:preflight] absent on staging: ${absent.join(", ") || "(none)"}`);
    }
    if (absent.length > 0) missing = [newest];
  }

  if (dry) {
    console.log(`[e2e:preflight] --dry: ${missing.length} migration(s) missing on staging.`);
    return;
  }

  if (missing.length > 0) {
    const newestMissing = missing[missing.length - 1]!;
    console.error(`STAGING BEHIND: apply ${newestMissing} to ethio-staging before E2E can pass`);
    console.error(`[e2e:preflight] mechanism: ${mechanism}`);
    console.error("[e2e:preflight] missing migration file(s):");
    for (const file of missing) console.error(`  - ${file}`);
    throw new Error(`STAGING BEHIND: apply ${newestMissing} to ethio-staging before E2E can pass`);
  }

  console.log(`[e2e:preflight] migration parity OK via ${mechanism} (newest: ${newest}).`);
  if (!applied) {
    degraded(
      `parity was proved by the object probe, not the ledger — apply ${LEDGER_MIGRATION} to ethio-staging`,
    );
  }
}

/* ------------------------------------------------------------------------- *
 * DEC-054 — SELF-TEST. A guard that has never been shown to fail on bad input
 * is not trusted. This mode points the real reader and the real healer logic at
 * authored fixture migrations under scripts/fixtures/migration-healer/ and
 * asserts the missing-count both ways round: the healed value is the truth, the
 * literal is not. No network, no real ledger.
 * ------------------------------------------------------------------------- */

const FIXTURES_DIR = join(HERE, "fixtures", "migration-healer");

type SelfTestCase = {
  name: string;
  dir: string;
  ledger: string[];
  expectMissing: string[];
};

/** Marks a fixture set declares BEFORE any healer remap is applied. */
function literalMarks(dir: string): Set<string> {
  const out = new Set<string>();
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql"))) {
    const sql = readFileSync(join(dir, file), "utf8");
    for (const m of sql.matchAll(
      /insert\s+into\s+(?:public\.)?migration_marks[^;]*?'(\d{14})'/gi,
    )) {
      out.add(m[1]!);
    }
  }
  return out;
}

function pointAtFixtureDir(dir: string): void {
  MIGRATIONS_DIR = dir;
  MARK_ALLOWLIST_FILE = join(dir, "migration-mark-allowlist.txt");
  healMap = null; // recompute the remap from the fixture set
}

export function selfTest(): number {
  const cases: SelfTestCase[] = [
    {
      name: "a. healed — ledger holds the healed value → 0 missing",
      dir: "healed",
      ledger: ["20260101000000", "20260102000000"],
      expectMissing: [],
    },
    {
      name: "a. healed — ledger holds the stale literal → 1 missing (bad input)",
      dir: "healed",
      ledger: ["20250101000000", "20260102000000"],
      expectMissing: ["20260101000000_a-declares-below-stamp.sql"],
    },
    {
      name: "b. unhealed — ledger holds neither → 1 missing (bad input)",
      dir: "unhealed",
      ledger: [],
      expectMissing: ["20260101000000_a-declares-below-stamp.sql"],
    },
    {
      name: "b. unhealed — ledger holds the literal, no healer → 0 missing",
      dir: "unhealed",
      ledger: ["20250101000000"],
      expectMissing: [],
    },
    {
      name: "c. transitive — ledger holds Y → 0 missing",
      dir: "transitive",
      ledger: ["20260103000000", "20260102000000", "20260104000000"],
      expectMissing: [],
    },
    {
      name: "c. transitive — ledger holds the intermediate X → 1 missing (bad input)",
      dir: "transitive",
      ledger: ["20260101000000", "20260102000000", "20260104000000"],
      expectMissing: ["20260101000000_a-declares-below-stamp.sql"],
    },
    {
      name: "d. unknown old mark — healer ignored, literal stands → 0 missing",
      dir: "unknown-old-mark",
      ledger: ["20250101000000", "20260102000000"],
      expectMissing: [],
    },
    {
      name: "e. allowlisted insert healer — filename mark → 0 missing",
      dir: "allowlisted-insert",
      ledger: ["20260101000000", "20260102000000"],
      expectMissing: [],
    },
    {
      name: "e. allowlisted insert healer — neither mark → 1 missing (bad input)",
      dir: "allowlisted-insert",
      ledger: ["20260102000000"],
      expectMissing: ["20260101000000_a-declares-below-stamp.sql"],
    },
  ];

  let failures = 0;
  for (const c of cases) {
    const dir = join(FIXTURES_DIR, c.dir);
    pointAtFixtureDir(dir);
    const missing = missingAgainstLedger(localMigrations(), c.ledger);
    const ok =
      missing.length === c.expectMissing.length &&
      c.expectMissing.every((f) => missing.includes(f));
    if (!ok) failures += 1;
    console.log(
      `${ok ? "OK  " : "FAIL"} ${c.name} — expected [${c.expectMissing.join(", ") || "none"}], got [${
        missing.join(", ") || "none"
      }]`,
    );
  }

  // Case d also demands a WARNING: a remap whose old mark no fixture declares
  // is announced, never silently applied.
  const unknownDir = join(FIXTURES_DIR, "unknown-old-mark");
  pointAtFixtureDir(unknownDir);
  const declared = literalMarks(unknownDir);
  const orphans = [...healRemaps().keys()].filter((old) => !declared.has(old));
  if (orphans.length === 0) {
    failures += 1;
    console.log("FAIL d. unknown old mark — expected an orphan remap to warn about, found none");
  } else {
    for (const old of orphans) {
      console.log(
        `WARN d. healer names an old mark no migration declares: '${old}' → '${healRemaps().get(old)}' (ignored)`,
      );
    }
    console.log("OK   d. unknown old mark — orphan remap warned and not applied");
  }

  MIGRATIONS_DIR = REAL_MIGRATIONS_DIR;
  MARK_ALLOWLIST_FILE = REAL_MARK_ALLOWLIST;
  healMap = null;

  const keyCases = keySelfTest();
  failures += keyCases.failures;

  if (failures > 0) {
    console.error(`[e2e:preflight] --self-test FAILED: ${failures} case(s).`);
    return 1;
  }
  console.log(
    `[e2e:preflight] --self-test OK: ${cases.length + 1 + keyCases.count} case(s) passed.`,
  );
  return 0;
}

/* ------------------------------------------------------------------------- *
 * INC-1428 — the key proof's self-test: the verdict is shown to fail on bad
 * input, over the answers ethio-staging gave to random keys
 * (scripts/fixtures/staging-key-answers/). No network.
 * ------------------------------------------------------------------------- */

const KEY_ANSWERS_FILE = join(HERE, "fixtures", "staging-key-answers", "answers.json");

export type CapturedAnswers = {
  keyShape: string;
  settingsRead: { status: number; body: string };
  ledgerCallRaw: { status: number; body: string };
}[];

function answerOf(value: unknown): { status: number; body: string } {
  const fields = new Map(typeof value === "object" && value !== null ? Object.entries(value) : []);
  const status = fields.get("status");
  const body = fields.get("body");
  if (typeof status !== "number" || typeof body !== "string") {
    throw new Error("[e2e:preflight] a captured key answer lacks its status or body");
  }
  return { status, body };
}

/** The captured answers, read through a shape guard; a malformed file is an error, never a skip. */
export function capturedKeyAnswers(file: string = KEY_ANSWERS_FILE): CapturedAnswers {
  const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
  const answers = new Map(
    typeof parsed === "object" && parsed !== null ? Object.entries(parsed) : [],
  ).get("answers");
  if (!Array.isArray(answers) || answers.length === 0) {
    throw new Error("[e2e:preflight] the captured key answers file holds no answers");
  }
  return answers.map((entry: unknown) => {
    const fields = new Map(
      typeof entry === "object" && entry !== null ? Object.entries(entry) : [],
    );
    const shape = fields.get("keyShape");
    if (typeof shape !== "string")
      throw new Error("[e2e:preflight] a captured answer has no key shape");
    return {
      keyShape: shape,
      settingsRead: answerOf(fields.get("settingsRead")),
      ledgerCallRaw: answerOf(fields.get("ledgerCallRaw")),
    };
  });
}

function entryOf(variable: string): KeyProof {
  const entry = STAGING_KEYS.find((candidate) => candidate.variable === variable);
  if (!entry) throw new Error(`[e2e:preflight] no key proof for ${variable}`);
  return entry;
}

function keySelfTest(): { count: number; failures: number } {
  const publishable = entryOf("E2E_SUPABASE_PUBLISHABLE_KEY");
  const service = entryOf("E2E_SUPABASE_SERVICE_ROLE_KEY");
  const lineOf = (entry: KeyProof, status: number, body: string) =>
    keyLine(entry, keyVerdict(status, body, entry.accepts));
  const cases: { name: string; got: string | null; want: (line: string | null) => boolean }[] = [];
  for (const answer of capturedKeyAnswers()) {
    const refusedBy = (entry: KeyProof, status: number, body: string) => ({
      got: lineOf(entry, status, body),
      want: (line: string | null) =>
        line !== null &&
        line.startsWith(
          `STAGING KEY REFUSED: ${entry.variable} — ethio-staging answered ${status} (`,
        ),
    });
    cases.push({
      name: `f. key proof — a ${answer.keyShape} the settings read refuses is named by its variable`,
      ...refusedBy(publishable, answer.settingsRead.status, answer.settingsRead.body),
    });
    cases.push({
      name: `f. key proof — a ${answer.keyShape} the ledger call refuses is named by its variable`,
      ...refusedBy(service, answer.ledgerCallRaw.status, answer.ledgerCallRaw.body),
    });
  }
  cases.push(
    {
      name: "f. key proof — a 200 settings read holds (bad input must not read as a refusal)",
      got: lineOf(publishable, 200, "{}"),
      want: (line) => line === null,
    },
    {
      name: "f. key proof — a 503 is STAGING UNREACHABLE, never a verdict on the key",
      got: lineOf(publishable, 503, ""),
      want: (line) => line !== null && line.startsWith("STAGING UNREACHABLE: "),
    },
    {
      name: "f. key proof — a missing ledger function (404) is no refusal: the degraded notice's cause",
      got: lineOf(service, 404, '{"code":"PGRST202","message":"Could not find the function"}'),
      want: (line) => line === null,
    },
    {
      name: "f. key proof — an unset variable is named with (unset)",
      got: keyLine(publishable, unsetVerdict()),
      want: (line) =>
        line === `STAGING KEY REFUSED: ${publishable.variable} — (unset); ${KEY_REPLACE}`,
    },
  );
  let failures = 0;
  for (const c of cases) {
    const ok = c.want(c.got);
    if (!ok) failures += 1;
    console.log(`${ok ? "OK  " : "FAIL"} ${c.name}`);
  }
  return { count: cases.length, failures };
}

// Direct CLI invocation: `bun scripts/e2e-migration-preflight.ts [--dry|--keys|--self-test]`
if (process.argv[1] && process.argv[1].includes("e2e-migration-preflight")) {
  if (process.argv.includes("--self-test")) {
    process.exit(selfTest());
  }
  if (process.argv.includes("--keys")) {
    keysOnly().then(
      (code) => process.exit(code),
      (err: unknown) => {
        console.error(errorText(err));
        process.exit(1);
      },
    );
  } else {
    runPreflight();
  }
}

function runPreflight(): void {
  migrationPreflight(process.argv.includes("--dry")).catch((err: unknown) => {
    console.error(errorText(err));
    process.exit(1);
  });
}
