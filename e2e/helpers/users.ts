import { randomBytes, randomInt } from "node:crypto";

import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

import { expect, test } from "@playwright/test";

import { adminClient, authErrorText, authFetch, processId, STATE_FILE } from "../global-setup";
import { chunkByLength } from "./chunk-by-length";
import { SCRATCH_PREFIXES, SCRATCH_USER_DOMAIN } from "./scratch";
import { errorText } from "../../src/lib/error-text";

export { adminClient } from "../global-setup";

export type TestUser = {
  id: string;
  email: string;
  password: string;
  displayName: string;
};

/**
 * Per-worker mint counter (INC-080 addendum). ONE job may run N workers
 * (Playwright projects x parallelism) that all share PROCESS_ID and each
 * restart this counter at 1 — ids must be unique per WORKER, not per job.
 * Uniqueness therefore comes from the worker tag + a random suffix; the
 * counter is only a readability aid.
 */
let minted = 1;

function workerTag(): string {
  return process.env["TEST_WORKER_INDEX"] ?? String(process.pid);
}

/**
 * Fixture identity is unique by construction: PROCESS_ID (ownership) + worker
 * tag + counter + 6 random base36 chars. Teardown still filters on
 * `+${PROCESS_ID}-`, which this shape preserves.
 */
export function mintEmail(n: number): string {
  const rand6 = randomBytes(8)
    .toString("base64url")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase()
    .slice(0, 6);
  return `${SCRATCH_PREFIXES.user}${processId()}-${workerTag()}-${n}-${rand6}${SCRATCH_USER_DOMAIN}`;
}

function baseUrl(): string {
  return process.env["E2E_BASE_URL"] ?? "http://127.0.0.1:4173";
}

/**
 * Mints a user in the reserved '@ethio-e2e.invalid' namespace so the
 * teardown sweep can always reap it. Fails loudly — never returns a
 * half-made user.
 */
export async function createUser({ confirmed }: { confirmed: boolean }): Promise<TestUser> {
  const supabase = adminClient();
  minted += 1;
  const email = mintEmail(minted);
  const password = `Pw-${randomBytes(18).toString("base64url")}`;

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: confirmed,
    user_metadata: { country_guess: "ET" },
  });
  if (error || !data?.user?.id) {
    throw new Error(
      `[e2e:users] admin.createUser failed for ${email}: ${error ? authErrorText(error) : "no user id returned"}`,
    );
  }

  recordAccount("fresh", data.user.id);
  // handle_new_user() derives display_name from the local part of the email.
  return { id: data.user.id, email, password, displayName: email.split("@")[0]! };
}

/**
 * Mints a real signup confirmation link without sending mail. Depends on the
 * staging project allow-listing <baseURL>/auth/callback as a redirect URL.
 */
export async function mintConfirmationLink(user: {
  email: string;
  password: string;
}): Promise<string> {
  const supabase = adminClient();
  const { data, error } = await supabase.auth.admin.generateLink({
    type: "signup",
    email: user.email,
    password: user.password,
    options: { redirectTo: `${baseUrl()}/auth/callback` },
  });
  const link = data?.properties?.action_link;
  if (error || !link) {
    throw new Error(
      `[e2e:users] generateLink failed for ${user.email}: ${error ? authErrorText(error) : "no action_link returned"}`,
    );
  }
  return link;
}

/**
 * Mints a real password-recovery link without sending mail (P1-g). Depends on
 * the staging project allow-listing <baseURL>/auth/reset as a redirect URL.
 */
export async function mintRecoveryLink(email: string): Promise<string> {
  const supabase = adminClient();
  const { data, error } = await supabase.auth.admin.generateLink({
    type: "recovery",
    email,
    options: { redirectTo: `${baseUrl()}/auth/reset` },
  });
  const link = data?.properties?.action_link;
  if (error || !link) {
    throw new Error(
      `[e2e:users] recovery generateLink failed for ${email}: ${error ? authErrorText(error) : "no action_link returned"}`,
    );
  }
  return link;
}

/** Providers currently linked to a user, straight from the admin API. */
export async function identityProviders(userId: string): Promise<string[]> {
  const supabase = adminClient();
  const { data, error } = await supabase.auth.admin.getUserById(userId);
  if (error || !data?.user) {
    throw new Error(`[e2e:users] getUserById failed: ${error ? authErrorText(error) : "no user"}`);
  }
  return (data.user.identities ?? []).map((identity) => identity.provider).sort();
}

/* ------------------------------------------------------------------------- */
/* DEC-097 — THE E2E ACCOUNT POOL (staging only).                             */
/* ------------------------------------------------------------------------- */

/** Accounts per worker slot a single test may lease at once (actor + helpers). */
export const POOL_SEATS_PER_SLOT = 10;

/**
 * Lanes never share accounts: one per CI shard, one for the nightly, one for
 * local runs. `E2E_POOL_LANE` overrides (the nightly config sets it).
 * CI lanes alternate by run-number parity (`s<shard>a` / `s<shard>b`), so a run
 * and the cancelled run before it never lease the same accounts.
 */
export function poolLane(): string {
  const explicit = process.env["E2E_POOL_LANE"];
  if (explicit) return explicit.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (process.env["CI"]) {
    const shard = (process.env["E2E_SHARD"] ?? "solo").replace(/[^a-z0-9]/gi, "").toLowerCase();
    const runNumber = Number(process.env["GITHUB_RUN_NUMBER"] ?? "0");
    const parity = Number.isFinite(runNumber) && runNumber % 2 === 1 ? "b" : "a";
    return `s${shard}${parity}`;
  }
  return "local";
}

export function poolEmail(lane: string, seat: number): string {
  return `e2e-pool-${lane}-${String(seat).padStart(3, "0")}@ethio-e2e.invalid`;
}

/** Ledger read by teardown for the "accounts signed in this run" line. */
export function accountLedgerFile(): string {
  return join(dirname(STATE_FILE), "accounts.log");
}

export function recordAccount(kind: "pool" | "fresh", id: string): void {
  try {
    mkdirSync(dirname(STATE_FILE), { recursive: true });
    appendFileSync(accountLedgerFile(), `${kind} ${id}\n`, "utf8");
  } catch (error) {
    console.warn(`[e2e:pool] WARNING could not record ${kind} account ${id}: ${errorText(error)}`);
  }
}

let seatTestId = "";
let seatCursor = 0;

function nextSeat(): number {
  let parallelIndex = 0;
  let testId = "outside-test";
  try {
    const info = test.info();
    parallelIndex = info.parallelIndex;
    testId = info.testId;
  } catch {
    // A helper outside a running test leases seat 0 of slot 0.
  }
  if (testId !== seatTestId) {
    seatTestId = testId;
    seatCursor = 0;
  }
  if (seatCursor >= POOL_SEATS_PER_SLOT) {
    throw new Error(`[e2e:pool] a test leased more than ${POOL_SEATS_PER_SLOT} accounts.`);
  }
  const seat = parallelIndex * POOL_SEATS_PER_SLOT + seatCursor;
  seatCursor += 1;
  return seat;
}

const seatIds = new Map<string, string>();

async function ensurePoolAccount(email: string, password: string): Promise<string> {
  const supabase = adminClient();
  const known = seatIds.get(email);
  if (known) return known;

  // Recovery links resolve an existing user without creating one or sending mail.
  const found = await supabase.auth.admin.generateLink({ type: "recovery", email });
  if (!found.error && found.data?.user?.id) {
    seatIds.set(email, found.data.user.id);
    return found.data.user.id;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { country_guess: "ET" },
  });
  if (error || !data?.user?.id) {
    throw new Error(
      `[e2e:pool] creating pool account ${email} failed: ${error ? authErrorText(error) : "no user id"}` +
        (found.error ? ` (lookup: ${authErrorText(found.error)})` : ""),
    );
  }
  seatIds.set(email, data.user.id);
  return data.user.id;
}

/**
 * Returns a pooled account to the state handle_new_user() leaves a fresh one
 * in: no listings, no extra roles, no factors, no sessions, default profile.
 * Fails loudly — a half-reset account would leak state into the next test.
 */
async function reapPoolAccount(id: string, email: string, password: string): Promise<void> {
  const supabase = adminClient();
  const fail = (step: string, message: string) => {
    throw new Error(`[e2e:pool] reaping ${email} (${step}) failed: ${message}`);
  };

  // INC-377 counter census: rate_limits keyed by user id (upload, geocode,
  // draft, assist, identity, post) and by listing id (assist:listing). The
  // import preview budget lives in server memory (src/server/imports/gate.ts)
  // and catalog_find is keyed by a hashed address — neither is per-account in
  // the database, so tests that exhaust them mint fresh (DEC-097 class i).
  const owned = await supabase.from("listings").select("id").eq("seller_id", id);
  if (owned.error) fail("listing ids", owned.error.message);
  const listingIds = (owned.data ?? []).map((row) => row.id);
  for (const listingBatch of chunkByLength(listingIds)) {
    const listingMeters = await supabase.from("rate_limits").delete().in("key", listingBatch);
    if (listingMeters.error) fail("listing rate limits", listingMeters.error.message);
  }
  const listings = await supabase.from("listings").delete().eq("seller_id", id);
  if (listings.error) fail("listings", listings.error.message);
  const limits = await supabase.from("rate_limits").delete().eq("key", id);
  if (limits.error) fail("rate limits", limits.error.message);
  const overrides = await supabase.from("rate_overrides").delete().eq("user_id", id);
  if (overrides.error) fail("rate overrides", overrides.error.message);
  const reveals = await supabase.from("contact_reveals").delete().eq("viewer_id", id);
  if (reveals.error) fail("contact reveals", reveals.error.message);
  // Bundle 19 turn 12a (M3) — the saves a lease made never carry into the next.
  const saved = await supabase.from("saved_listings").delete().eq("user_id", id);
  if (saved.error) fail("saved listings", saved.error.message);
  // cursor-s5-d — the searches a lease saved never carry into the next (their hits go with them).
  const searches = await supabase.from("saved_searches").delete().eq("user_id", id);
  if (searches.error) fail("saved searches", searches.error.message);
  // Bundle 19 turn 13a (M4) — reports made by this account never carry into a new lease.
  const reports = await supabase.from("listing_reports").delete().eq("reporter_id", id);
  if (reports.error) fail("listing reports", reports.error.message);
  // Bundle 19 turn 11 (M5) — the sellers-cap flags a day of reveals raised.
  const flags = await supabase.from("reveal_flags").delete().eq("viewer_id", id);
  if (flags.error) fail("reveal flags", flags.error.message);
  const aliases = await supabase.from("alias_history").delete().eq("user_id", id);
  if (aliases.error) fail("alias history", aliases.error.message);
  const places = await supabase.from("seller_places").delete().eq("user_id", id);
  if (places.error) fail("seller places", places.error.message);
  // N1b-3a (INC-989) — a lease's name checks never carry into the next: a held
  // ('imitates') row left by an aborted run would hide a later test's name.
  const checks = await supabase.from("name_checks").delete().eq("profile_id", id);
  if (checks.error) fail("name checks", checks.error.message);
  // Bundle 22 (Stage 1) turn 1 — a lease's legal acceptances and legal e-mails never carry into the next.
  const accepts = await supabase.from("legal_acceptances").delete().eq("user_id", id);
  if (accepts.error) fail("legal acceptances", accepts.error.message);
  const legalNotices = await supabase.from("legal_notices").delete().eq("user_id", id);
  if (legalNotices.error) fail("legal notices", legalNotices.error.message);
  // cursor-s2f1 — a stop of the lease never carries into the next (its ban marks go with it).
  const stops = await supabase.from("account_actions").delete().eq("person_id", id);
  if (stops.error) fail("account actions", stops.error.message);
  // INC-1677 — the ladder's rows the pipeline wrote for this account (a refused ad of the lease: its strike, its
  // limit and the case for staff) never carry into the next lease. The cases and the limits go before the strikes.
  const cases = await supabase.from("staff_cases").delete().eq("person_id", id);
  if (cases.error) fail("staff cases", cases.error.message);
  const reported = await supabase.from("staff_cases").delete().eq("reporter_id", id);
  if (reported.error) fail("staff cases (reporter)", reported.error.message);
  const strikeLimits = await supabase.from("standing_limits").delete().eq("person_id", id);
  if (strikeLimits.error) fail("standing limits", strikeLimits.error.message);
  const strikes = await supabase.from("standing_strikes").delete().eq("person_id", id);
  if (strikes.error) fail("standing strikes", strikes.error.message);

  const base = await supabase.from("roles").select("id").eq("name", "user").single();
  if (base.error || !base.data) fail("base role", base.error?.message ?? "no row");
  const roles = await supabase
    .from("user_roles")
    .delete()
    .eq("user_id", id)
    .neq("role_id", base.data!.id);
  if (roles.error) fail("roles", roles.error.message);
  // DEC-099 (INC-380): every RESET table in pool-reset-map.ts is handled here.
  const languages = await supabase.from("translator_languages").delete().eq("user_id", id);
  if (languages.error) fail("translator languages", languages.error.message);
  const endedAt = new Date().toISOString();
  for (const column of ["actor_id", "target_id"] as const) {
    const ended = await supabase
      .from("impersonation_sessions")
      .update({ ended_at: endedAt, ended_reason: "e2e_pool_reset" })
      .eq(column, id)
      .is("ended_at", null);
    if (ended.error) fail(`impersonation (${column})`, ended.error.message);
  }
  const revisions = await supabase.from("listing_revisions").delete().eq("seller_id", id);
  if (revisions.error) fail("listing revisions", revisions.error.message);
  // L1b — an admin's notices to the account as a seller (they also cascade with its listings).
  const notices = await supabase.from("seller_notices").delete().eq("seller_id", id);
  if (notices.error) fail("seller notices", notices.error.message);
  const held = await supabase
    .from("user_roles")
    .select("id")
    .eq("user_id", id)
    .eq("role_id", base.data!.id);
  if (held.error) fail("base role read", held.error.message);
  if ((held.data ?? []).length === 0) {
    const grant = await supabase
      .from("user_roles")
      .insert({ user_id: id, role_id: base.data!.id, scope_type: "global" });
    if (grant.error) fail("base role grant", grant.error.message);
  }

  const localPart = email.split("@")[0]!;
  const profile = await supabase
    .from("profiles")
    .update({
      home_country_code: "ET",
      country_source: "ip_guess",
      display_name: localPart,
      avatar_url: null,
      preferred_language: null,
      viewing_location: null,
      viewing_location_id: null,
      viewing_location_at: null,
      notification_prefs: {},
      contact_prefs: {},
      seller_alias: null,
      contact_phone: null,
      show_phone: false,
      contact_telegram: null,
      show_telegram: false,
      contact_whatsapp: false,
      default_post_location_id: null,
      account_status: "active",
      status_changed_at: null,
      status_reason: null,
      seller_type: "person",
      business_name: null,
      first_name: null,
      last_name: null,
    })
    .eq("user_id", id);
  if (profile.error) fail("profile", profile.error.message);
  const directory = await supabase
    .from("user_directory")
    .update({
      home_country_code: "ET",
      country_source: "ip_guess",
      handle: null,
      account_status: "active",
      observed_country_code: null,
      observed_at: null,
      standing: {},
    })
    .eq("user_id", id);
  if (directory.error) fail("directory", directory.error.message);

  const factors = await supabase.auth.admin.mfa.listFactors({ userId: id });
  if (factors.error) fail("factors", authErrorText(factors.error));
  for (const factor of factors.data?.factors ?? []) {
    const removed = await supabase.auth.admin.mfa.deleteFactor({ id: factor.id, userId: id });
    if (removed.error) fail("factor delete", authErrorText(removed.error));
  }

  const updated = await supabase.auth.admin.updateUserById(id, {
    password,
    email,
    email_confirm: true,
    ban_duration: "none",
    user_metadata: { country_guess: "ET" },
    app_metadata: {},
  });
  if (updated.error) fail("password", authErrorText(updated.error));

  // Revoke every session the previous holder left behind.
  const grantAnswer = await authFetch("/token?grant_type=password", {
    method: "POST",
    body: { email, password },
  });
  const token = grantAnswer["access_token"];
  if (typeof token !== "string") fail("session", "password grant returned no access token");
  await authFetch("/logout?scope=global", { method: "POST", accessToken: token as string });
}

/**
 * Leases a confirmed, signed-out, clean account for this worker slot. Use it
 * wherever a test only needs "a signed-in user"; tests that need a brand-new
 * identity keep `createUser`. Roles a test grants are removed at the next lease.
 */
export async function leaseUser(): Promise<TestUser> {
  const email = poolEmail(poolLane(), nextSeat());
  const password = `Pw-${randomBytes(18).toString("base64url")}`;
  const id = await ensurePoolAccount(email, password);
  await reapPoolAccount(id, email, password);
  recordAccount("pool", id);
  return { id, email, password, displayName: email.split("@")[0]! };
}

/**
 * INC-1049 (P-1c turn d) — THE ONE ROLE GRANT for a scratch or leased user,
 * via the service role: a plain INSERT into user_roles. Its UNIQUE is
 * (user_id, role_id, scope_type, scope_country), so an onConflict list that
 * omits scope_country is not a valid conflict target; every fixture user is
 * freshly minted or reaped at lease, so a plain insert never collides. No spec
 * keeps a copy (housekeeping turn 2, CF-HELPERS-1).
 */
export async function grantRole(userId: string, roleName: string) {
  const supabase = adminClient();
  const { data: role, error: roleError } = await supabase
    .from("roles")
    .select("id")
    .eq("name", roleName)
    .single();
  if (roleError || !role) {
    throw new Error(`[e2e:users] role ${roleName} not found: ${roleError?.message ?? "no row"}`);
  }
  const { error } = await supabase
    .from("user_roles")
    .insert({ user_id: userId, role_id: role.id, scope_type: "global" });
  if (error) throw new Error(`[e2e:users] granting ${roleName} failed: ${error.message}`);
}

/** A permission as `[resource, action]` (`["listings", "view"]`). */
export type Permission = readonly [resource: string, action: string];

/** A permissions row joined to its resource, narrowed by shape: its id and `resource:action`. */
function permissionOf(row: unknown): { id: string; key: string } | null {
  if (typeof row !== "object" || row === null) return null;
  if (!("id" in row) || typeof row.id !== "string") return null;
  if (!("action" in row) || typeof row.action !== "string") return null;
  if (!("resources" in row)) return null;
  const joined = row.resources;
  if (typeof joined !== "object" || joined === null || !("name" in joined)) return null;
  if (typeof joined.name !== "string") return null;
  return { id: row.id, key: `${joined.name}:${row.action}` };
}

function scratchLetters(): string {
  return Array.from({ length: 8 }, () => String.fromCharCode(randomInt(97, 123))).join("");
}

/**
 * Housekeeping turn 2 (INC-1049, ruling 1 Q4) — THE ONE SCRATCH ROLE, via the
 * service role: a role `e2e_scratch_role_<letters>` holding exactly `wanted`
 * (each pair must exist once), assigned to `userId` globally. Its id is added
 * to the spec's `reap` list the moment the role exists, so a later failure
 * still reaps it; the spec's own teardown deletes its user_roles,
 * role_permissions and roles rows. Answers the role's id.
 */
export async function grantScratchRole(
  userId: string,
  wanted: readonly Permission[],
  reap: string[] | Set<string>,
): Promise<string> {
  const supabase = adminClient();
  const name = `${SCRATCH_PREFIXES.role}${scratchLetters()}`;
  const { data: role, error: roleError } = await supabase
    .from("roles")
    .insert({ name, display_name: name, priority: 1 })
    .select("id")
    .single();
  const roleId: unknown = role?.id;
  if (roleError || typeof roleId !== "string") {
    throw new Error(`[e2e:users] scratch role failed: ${roleError?.message ?? "no row"}`);
  }
  if (Array.isArray(reap)) reap.push(roleId);
  else reap.add(roleId);
  const { data: rows, error: readError } = await supabase
    .from("permissions")
    .select("id, action, resources!inner(name)")
    .in("resources.name", [...new Set(wanted.map(([resource]) => resource))]);
  if (readError) throw new Error(`[e2e:users] permission read failed: ${readError.message}`);
  const keys = wanted.map(([resource, action]) => `${resource}:${action}`);
  const picked = (Array.isArray(rows) ? rows : [])
    .map(permissionOf)
    .filter((row): row is { id: string; key: string } => row !== null && keys.includes(row.key));
  expect(
    picked.map((row) => row.key).sort(),
    `[e2e:users] expected exactly ${keys.join(", ")}`,
  ).toEqual([...keys].sort());
  const granted = await supabase
    .from("role_permissions")
    .insert(picked.map((row) => ({ role_id: roleId, permission_id: row.id })));
  if (granted.error) throw new Error(`[e2e:users] grant failed: ${granted.error.message}`);
  const assigned = await supabase
    .from("user_roles")
    .insert({ user_id: userId, role_id: roleId, scope_type: "global" });
  if (assigned.error) {
    throw new Error(`[e2e:users] assignment failed: ${assigned.error.message}`);
  }
  return roleId;
}

/**
 * INC-428 — a fixture that uses a fixed slot clears its own stale leftovers
 * first. A cancelled run's scratch user can still hold a reserved handle
 * (teardown never ran; the nightly sweep waits 24h). This releases `alias`
 * from SCRATCH accounts only (e2e+…@ethio-e2e.invalid, never a pool seat or a
 * real account), with their alias_history rows for it. Returns the released
 * user ids for the test's trail.
 *
 * INC-598 — WHICH HOLDER IS STALE. A scratch account minted by ANOTHER CI run
 * (its address carries that run's id, `mintEmail`) is released at once: a run
 * cancelled by a newer push never ran its `finally`, and AU-12 on the next run,
 * minutes later, was refused "already taken" by its account (run 38407106478,
 * after run 38406458515 was cancelled). The ten-minute guard now applies only
 * to an account of THIS run, which could still be a sibling's in use.
 */
export async function releaseStaleScratchAlias(alias: string): Promise<string[]> {
  const supabase = adminClient();
  const fold = alias.toLowerCase();
  const cutoff = Date.now() - 10 * 60 * 1000;
  // `processId()` is "<run>-<shard>": this run's accounts start with "e2e+<run>-".
  const thisRun = `${SCRATCH_PREFIXES.user}${processId().split("-")[0]}-`;
  const holders = new Set<string>();
  const profiles = await supabase.from("profiles").select("user_id").ilike("seller_alias", fold);
  if (profiles.error) throw new Error(`[e2e:alias] holder read failed: ${profiles.error.message}`);
  const history = await supabase.from("alias_history").select("user_id").eq("alias_fold", fold);
  if (history.error) throw new Error(`[e2e:alias] history read failed: ${history.error.message}`);
  for (const row of [...(profiles.data ?? []), ...(history.data ?? [])]) holders.add(row.user_id);

  const released: string[] = [];
  /** INC-598 — every holder left in place, with why, so a refusal names its holder. */
  const kept: string[] = [];
  for (const id of holders) {
    const { data, error } = await supabase.auth.admin.getUserById(id);
    if (error || !data?.user) {
      kept.push(`${id} (unreadable: ${error ? authErrorText(error) : "no user"})`);
      continue;
    }
    const email = data.user.email ?? "";
    const scratch = email.startsWith(SCRATCH_PREFIXES.user) && email.endsWith(SCRATCH_USER_DOMAIN);
    const created = Date.parse(data.user.created_at ?? "");
    const otherRun = !email.startsWith(thisRun);
    if (!scratch) {
      kept.push(`${id} (not a scratch account)`);
      continue;
    }
    if (!otherRun && (!Number.isFinite(created) || created >= cutoff)) {
      kept.push(`${id} (this run, under ten minutes old)`);
      continue;
    }
    const cleared = await supabase
      .from("profiles")
      .update({ seller_alias: null })
      .eq("user_id", id)
      .ilike("seller_alias", fold);
    if (cleared.error)
      throw new Error(`[e2e:alias] clearing ${id} failed: ${cleared.error.message}`);
    const rows = await supabase
      .from("alias_history")
      .delete()
      .eq("user_id", id)
      .eq("alias_fold", fold);
    if (rows.error)
      throw new Error(`[e2e:alias] history delete ${id} failed: ${rows.error.message}`);
    released.push(id);
  }
  if (released.length > 0) {
    console.log(
      `[e2e:alias] released "${alias}" from stale scratch account(s) ${released.join(", ")}`,
    );
  }
  if (kept.length > 0) {
    console.log(`[e2e:alias] "${alias}" is still held by ${kept.join(", ")}`);
  }
  return released;
}
