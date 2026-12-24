import { randomBytes } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createClient } from "@supabase/supabase-js";

import { planAttributeReap, type ReapRow } from "./helpers/attribute-reap-plan";
import { chunkByLength } from "./helpers/chunk-by-length";
import { planLanguageReap } from "./helpers/language-reap-plan";
import { destroyLegalChain } from "./helpers/legal-scratch";
import { deadlineFetch } from "./helpers/deadline-fetch";
import { retryingFetch } from "./helpers/net-retry";
import { planScopedBaseReap, type ScopedBaseHolder } from "./helpers/scoped-base-roles";
import { removeScratchMarketRows } from "./helpers/scratch-market-rows";
import migrationPreflight from "../scripts/e2e-migration-preflight";
import { totp } from "./helpers/totp";
import { mintEmail } from "./helpers/users";
import { madeJpeg } from "./helpers/photos";
import { assertAppTargetsStaging } from "./helpers/app-target";
import {
  FENCE_PREFIXES,
  likeAnywhere,
  likePrefix,
  SCRATCH_PREFIXES,
  SCRATCH_USER_DOMAIN,
} from "./helpers/scratch";
import { staleEnKeys, type EnRow } from "../scripts/en-baseline-heal";
import { readAllPages } from "../src/lib/read-all-pages";
import { errorText } from "../src/lib/error-text";

const HERE = dirname(fileURLToPath(import.meta.url));
export const STATE_FILE = join(HERE, ".state", "test-user.json");

const PROD_REF = "zwmvxvzzvjvtdcfcwiuf";
const STAGING_REF = "jatpuhfdjfzctjipklmk";

/**
 * FENCE LANGUAGE (INC-097d). Sweep-class specs (the global AI bulk) operate in
 * a language nobody else works in, so a by-design global operation can never
 * touch a sibling test's seeded rows. Declared here because both the specs that
 * use it and this reaper must agree on the codes. `zxx` (ISO 639-2 "no
 * linguistic content"), not the literal `e2e`: /api/translate validates
 * target_lang against /^[a-z]{2,8}(-[a-z]{2,8})?$/, which rejects the digit.
 *
 * U4g-6 (INC-101) — ONE FENCE PER GLOBAL-SWEEP TEST: TR-12's AI bulk and
 * TR-19's approve-all are BOTH sweeps, so the approve sweep gets `zxy`.
 *
 * U4g-25 (INC-115b) — FENCES CARRY THE PROJECT AXIS: a sweep test running on
 * two viewports is TWO sweeps. Desktop's approve-all swept mobile's freshly
 * seeded rows inside the shared `zxy` (mobile saw reviewable=0, 2 of 4 keys).
 * Every fence is therefore region-suffixed per Playwright project.
 *
 * U4g-26 (INC-115c) — THE SUBTAG MINIMUM IS TWO LETTERS: the route's
 * ^[a-z]{2,8}(-[a-z]{2,8})?$ rejects a one-letter region, so `zxx-m` was
 * refused and TR-12's bulk never produced a summary. Suffixes are `mo` / `de`
 * (and any fallback is padded to at least two letters): `zxx-mo` / `zxx-de`,
 * `zxy-mo` / `zxy-de`. The reaper's prefixes are unchanged — it matches by
 * prefix, so a longer suffix is still swept.
 */
export { FENCE_PREFIXES };

export type FenceKind = keyof typeof FENCE_PREFIXES;

/** Every fence prefix, so the reaper can never miss a suffixed variant. */
export const FENCE_PREFIX_LIST = Object.values(FENCE_PREFIXES);

/**
 * The project axis, reduced to a region subtag of 2–8 letters (INC-115c):
 * anything shorter is not a legal subtag and the translate route refuses it.
 */
export function fenceProjectSuffix(project: string): string {
  const letters = project.toLowerCase().replace(/[^a-z]/g, "");
  if (letters.startsWith("mobile")) return "mo";
  if (letters.startsWith("desktop")) return "de";
  return (letters || "xx").padEnd(2, "x").slice(0, 8);
}

/** The fence code a given sweep kind uses inside a given Playwright project. */
export function fenceLang(kind: FenceKind, project: string): string {
  return `${FENCE_PREFIXES[kind]}-${fenceProjectSuffix(project)}`;
}

/**
 * L4 (DEC-038) — a POOLED super admin: an identity with one enrolled+verified
 * TOTP factor, minted once in setup and borrowed by non-enrolment admin tests
 * through `signInJobSuperAdmin` (e2e/helpers/ui.ts). Tests whose SUBJECT is
 * enrolment or unenrolment keep minting their own identity.
 *
 * L5c (DEC-041 amended) — IDENTITY PER WORKER, SESSION PER TEST. One pooled
 * identity per Playwright worker slot (INC-168: a session shared across
 * concurrent tests is revoked out from under its siblings), and NO session is
 * persisted here at all (INC-169: a stored challenge/session goes stale and
 * surfaces as "verification expired"). Each test signs its own identity in and
 * verifies its own code, in node, at acquire time.
 */
export type E2ESuperAdmin = {
  id: string;
  email: string;
  password: string;
  displayName: string;
  /** Base32 TOTP secret — sign-in verify and step-up prompts use it. */
  secret: string;
  /** The verified factor id, so a test can elevate to AAL2 in node. */
  factorId: string;
  /** The worker slot this identity belongs to (test.info().parallelIndex). */
  slot: number;
};

/** The persisted-session shape @supabase/supabase-js writes to localStorage. */
export type E2EPooledSession = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  expires_at: number;
  user: Record<string, unknown>;
};

export type E2EUser = {
  id: string;
  email: string;
  password: string;
  displayName: string;
  /**
   * Persisted so THIS process's teardown can scope deletions to its own
   * fixtures (INC-080). Parallel shards share GITHUB_RUN_ID, so the run id
   * alone is not an ownership boundary.
   */
  processId: string;
  /**
   * L5c — ONE POOLED IDENTITY PER WORKER SLOT. Index i belongs to the test
   * whose `test.info().parallelIndex` is i; no two concurrent tests ever share
   * an identity (INC-168). No session is stored: each test mints its own.
   */
  superAdmins?: E2ESuperAdmin[];
  /** DEC-097 (c) — start of this process's run window for the sign-in count. */
  startedAt?: string;
};

let cachedProcessId: string | null = null;

/**
 * Ownership boundary for E2E fixtures (INC-080). Every parallel test process
 * (each CI shard, the smoke tier, a local run) gets its own id, so teardown
 * can delete exactly what it minted and nothing a sibling process owns.
 */
export function processId(): string {
  if (cachedProcessId) return cachedProcessId;
  const run = process.env["GITHUB_RUN_ID"] ?? `local${randomBytes(3).toString("hex")}`;
  const shard = process.env["E2E_SHARD"] ?? "solo";
  cachedProcessId = `${run}-${shard}`;
  return cachedProcessId;
}

/**
 * Reserved, non-deliverable namespace — sweepable, never a real address.
 *
 * ID SCHEME (INC-080 final): `testEmail` is now a THIN ALIAS of `mintEmail`, so
 * no spec can construct a colliding address. `mintEmail` adds the worker tag and
 * a random suffix on top of PROCESS_ID, which is what parallel Playwright
 * workers inside ONE job need (they share PROCESS_ID and each restart any
 * counter at 1). The legacy `id` parameter is ignored: ownership always comes
 * from `processId()`, so teardown's `+${PROCESS_ID}-` filter still matches.
 */
export function testEmail(_id: string, n: number): string {
  return mintEmail(n);
}

export function adminClient() {
  const url = process.env["E2E_SUPABASE_URL"];
  const serviceRoleKey = process.env["E2E_SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !serviceRoleKey) {
    throw new Error(
      "E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY must be set (staging project only).",
    );
  }
  if (url.includes(PROD_REF)) {
    throw new Error("Refusing to run E2E against ethio-prod. Point E2E_SUPABASE_URL at staging.");
  }
  return createClient(url, serviceRoleKey, {
    // DEC-104 — a dropped call (fetch threw, no response) is retried.
    global: { fetch: retryingFetch },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** INC-808 — retain the auth error's class and status, even when its message is "{}". */
export function authErrorText(error: unknown): string {
  if (!error || typeof error !== "object") return "no error object";
  const value = error as { name?: unknown; status?: unknown; message?: unknown };
  const name = typeof value.name === "string" ? value.name : error.constructor.name;
  const status = typeof value.status === "number" && value.status > 0 ? ` ${value.status}` : "";
  return `${name}${status}: ${String(value.message ?? "")}`;
}

/**
 * DEC-036 — every user id in the reserved, non-deliverable e2e namespace
 * (`e2e+*@ethio-e2e.invalid`, the same namespace the teardown guards). The
 * maintenance sweep scopes its audit deletes to these ids so a real account's
 * audit trail can never be touched.
 */
export async function listE2EUserIds(
  supabase: ReturnType<typeof adminClient>,
  liveUserIds?: Set<string>,
): Promise<string[]> {
  const ids: string[] = [];
  // DEC-077 part 2 — the page cap is a runaway guard, not a census bound:
  // a caller collecting liveUserIds needs EVERY user, so running out of pages
  // before a short page throws instead of silently truncating the live set.
  for (let page = 1; ; page += 1) {
    if (page > 500) throw new Error("[e2e:setup] listUsers exceeded 500 pages (100,000 users)");
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error)
      throw new Error(`[e2e:setup] listUsers page ${page} failed: ${authErrorText(error)}`);
    const users = data?.users ?? [];
    for (const user of users) {
      liveUserIds?.add(user.id);
      if (
        user.email?.startsWith(SCRATCH_PREFIXES.user) &&
        user.email.endsWith(SCRATCH_USER_DOMAIN)
      ) {
        ids.push(user.id);
      }
    }
    if (users.length < 200) break;
  }
  return ids;
}

/**
 * INC-1584 (Stage 2 b9) — SCRATCH TARGET LANGUAGES. `scratchTarget` (e2e/helpers/ad-translation.ts)
 * writes a public, AI-approved language and removes it in `afterEach`; a run killed between the two
 * leaves it in the public list every page reads. A language made before `cutoff` (an hour ago)
 * cannot belong to a live run. One cannot be removed while a translation is held in it
 * (`listing_translations.language` has no ON DELETE), so the stale languages' translation rows go
 * first: rows of a language no real catalogue holds, never an ad. The language's jobs go with it
 * (ON DELETE CASCADE). A failure is LOGGED and never the setup's: this is residue, not state (the
 * sweeps around it throw), and the next run tries again. Answers how many languages it removed.
 */
async function reapStaleScratchLanguages(
  supabase: ReturnType<typeof adminClient>,
  cutoff: string,
): Promise<number> {
  const { data: rows, error: readError } = await supabase
    .from("languages")
    .select("code, name_en, created_at")
    .like("name_en", likePrefix(SCRATCH_PREFIXES.languageName))
    .lt("created_at", cutoff);
  if (readError) {
    console.log(`[e2e:setup] reading the stale scratch languages failed: ${readError.message}`);
    return 0;
  }
  let removed = 0;
  for (const code of planLanguageReap(rows ?? [], cutoff)) {
    const { error: heldError } = await supabase
      .from("listing_translations")
      .delete()
      .eq("language", code);
    if (heldError) {
      console.log(`[e2e:setup] reaping the translations in ${code} failed: ${heldError.message}`);
      continue;
    }
    const { error: languageError } = await supabase.from("languages").delete().eq("code", code);
    if (languageError) {
      console.log(
        `[e2e:setup] reaping the scratch language ${code} failed: ${languageError.message}`,
      );
      continue;
    }
    removed += 1;
  }
  return removed;
}

/**
 * INC-1590 — a stale scratch market's base `user` role rows scoped to it, which `user_roles_protect`
 * refuses to delete while their account exists: the scratch staff ACCOUNT goes, and its role row
 * with it, before the market's remover runs. The plan (e2e/helpers/scoped-base-roles.ts) removes an
 * account whose e-mail is in the scratch namespace only; a person's account (or one that cannot be
 * read) throws, naming it, and nothing is removed for it. Throws on any failure (the market sweep's
 * own rule). Answers how many accounts it removed.
 */
async function removeScopedBaseHolders(
  supabase: ReturnType<typeof adminClient>,
  code: string,
): Promise<number> {
  const held = await supabase
    .from("user_roles")
    .select("user_id, roles!inner(name)")
    .eq("scope_country", code)
    .eq("roles.name", "user");
  if (held.error) {
    throw new Error(`[e2e:setup] reading the base roles scoped to ${code}: ${held.error.message}`);
  }
  const holders: ScopedBaseHolder[] = [];
  for (const row of held.data ?? []) {
    const account = await supabase.auth.admin.getUserById(row.user_id);
    if (account.error) {
      throw new Error(
        `[e2e:setup] reading the account ${row.user_id} of ${code}: ${authErrorText(account.error)}`,
      );
    }
    holders.push({ userId: row.user_id, email: account.data.user?.email });
  }
  const plan = planScopedBaseReap(holders);
  if (plan.refused.length > 0) {
    throw new Error(
      `[e2e:setup] scratch market ${code} holds the base role of ${plan.refused.join(", ")}, not a scratch account: never removed`,
    );
  }
  for (const id of plan.accounts) {
    const { error } = await supabase.auth.admin.deleteUser(id);
    if (error) {
      throw new Error(
        `[e2e:setup] removing the scratch account ${id} of ${code}: ${authErrorText(error)}`,
      );
    }
  }
  return plan.accounts.length;
}

/** The anon-facing key GoTrue's REST surface requires on every call. */
export function authApiKey(): string {
  const key =
    process.env["E2E_SUPABASE_PUBLISHABLE_KEY"] ?? process.env["E2E_SUPABASE_SERVICE_ROLE_KEY"];
  if (!key) throw new Error("[e2e:setup] no Supabase key available for the GoTrue REST surface.");
  return key;
}

export function authBaseUrl(): string {
  const url = process.env["E2E_SUPABASE_URL"];
  if (!url) throw new Error("[e2e:setup] E2E_SUPABASE_URL is not set.");
  return `${url.replace(/\/+$/, "")}/auth/v1`;
}

export async function authFetch(
  path: string,
  init: { method: string; body?: unknown; accessToken?: string },
): Promise<Record<string, unknown>> {
  const response = await deadlineFetch(`${authBaseUrl()}${path}`, {
    method: init.method,
    headers: {
      "content-type": "application/json",
      apikey: authApiKey(),
      ...(init.accessToken ? { authorization: `Bearer ${init.accessToken}` } : {}),
    },
    ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`[e2e:setup] ${init.method} ${path} failed (${response.status}): ${text}`);
  }
  return text ? (JSON.parse(text) as Record<string, unknown>) : {};
}

/** A TOTP factor the auth server enrolled: its id and its base32 secret. */
export type EnrolledTotp = { factorId: string; secret: string };

/**
 * INC-1326 — THE ONE ENROLMENT BODY. Enrols a TOTP factor for the holder of `accessToken` through
 * the auth server's factor endpoint (the app's own, as its client calls it) and narrows the answer:
 * an answer with no id or no secret throws with the caller's `label`. The secret is read once, held
 * by the caller, and never printed (the error names no secret). The pool's mint and the staff
 * helper both enrol here; a third caller imports it (CF-HELPERS-13).
 */
export async function enrolTotpFactor(
  accessToken: string,
  friendlyName: string,
  label: string,
): Promise<EnrolledTotp> {
  const enrolled = await authFetch("/factors", {
    method: "POST",
    accessToken,
    body: { factor_type: "totp", friendly_name: friendlyName },
  });
  const factorId = enrolled["id"];
  const totpAnswer: unknown = enrolled["totp"];
  const secret =
    typeof totpAnswer === "object" && totpAnswer !== null && "secret" in totpAnswer
      ? totpAnswer.secret
      : undefined;
  if (typeof factorId !== "string" || typeof secret !== "string" || secret.length < 10) {
    throw new Error(`[e2e:setup] ${label}: the TOTP enrolment returned no factor id or secret.`);
  }
  return { factorId, secret };
}

/** Reads one claim out of a JWT payload without verifying it (test-side only). */
export function jwtClaim(token: string, claim: string): unknown {
  const payload = token.split(".")[1];
  if (!payload) return undefined;
  const normalised = payload.replace(/-/g, "+").replace(/_/g, "/");
  const json = Buffer.from(normalised, "base64").toString("utf8");
  return (JSON.parse(json) as Record<string, unknown>)[claim];
}

/** Narrows a GoTrue token response to the persisted-session shape, or throws. */
function asPooledSession(body: Record<string, unknown>): E2EPooledSession {
  const accessToken = body["access_token"];
  const refreshToken = body["refresh_token"];
  if (typeof accessToken !== "string" || typeof refreshToken !== "string") {
    throw new Error("[e2e:setup] GoTrue returned no session tokens for the pool.");
  }
  const expiresIn = typeof body["expires_in"] === "number" ? body["expires_in"] : 3600;
  const expiresAt =
    typeof body["expires_at"] === "number"
      ? body["expires_at"]
      : Math.floor(Date.now() / 1000) + expiresIn;
  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    token_type: typeof body["token_type"] === "string" ? body["token_type"] : "bearer",
    expires_in: expiresIn,
    expires_at: expiresAt,
    user: (body["user"] as Record<string, unknown> | undefined) ?? {},
  };
}

/**
 * L4 (DEC-038) / L5c — mint ONE pooled super admin for a worker slot and enrol
 * its ONE TOTP factor, through the same GoTrue MFA endpoints the app's client
 * uses (enrol → challenge → verify). Fails loudly: a half-made pool identity
 * would surface later as an inexplicable permission or step-up failure in an
 * unrelated test. The verify session is asserted AAL2 and then discarded —
 * every test mints its own session at acquire time (INC-169).
 */
async function mintPooledSuperAdmin(
  supabase: ReturnType<typeof adminClient>,
  slot: number,
): Promise<E2ESuperAdmin> {
  const email = mintEmail(2 + slot);
  const password = `Pw-${randomBytes(18).toString("base64url")}`;

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { country_guess: "ET" },
  });
  if (error || !data?.user?.id) {
    throw new Error(
      `[e2e:setup] pooled super admin create failed for ${email}: ${error ? authErrorText(error) : "no user id"}`,
    );
  }
  const id = data.user.id;

  const { data: role, error: roleError } = await supabase
    .from("roles")
    .select("id")
    .eq("name", "super_admin")
    .maybeSingle();
  if (roleError || !role) {
    throw new Error(`[e2e:setup] role super_admin not found: ${roleError?.message ?? "no row"}`);
  }
  const { error: grantError } = await supabase
    .from("user_roles")
    .insert({ user_id: id, role_id: role.id, scope_type: "global" });
  if (grantError) {
    throw new Error(`[e2e:setup] granting super_admin to the pool failed: ${grantError.message}`);
  }

  const grant = await authFetch("/token?grant_type=password", {
    method: "POST",
    body: { email, password },
  });
  const accessToken = grant["access_token"];
  if (typeof accessToken !== "string") {
    throw new Error("[e2e:setup] pooled super admin password grant returned no access token.");
  }

  const { factorId, secret } = await enrolTotpFactor(
    accessToken,
    `e2e-pool-${processId()}`,
    `pooled slot ${slot}`,
  );

  const challenge = await authFetch(`/factors/${factorId}/challenge`, {
    method: "POST",
    accessToken,
  });
  const challengeId = challenge["id"];
  if (typeof challengeId !== "string") {
    throw new Error("[e2e:setup] TOTP challenge returned no id.");
  }
  // L5c — the verify response proves the factor works; it is NOT persisted.
  // A session stored here would be shared by concurrent tests (INC-168) and
  // would age past the challenge window before use (INC-169).
  const verifyBody = await authFetch(`/factors/${factorId}/verify`, {
    method: "POST",
    accessToken,
    body: { challenge_id: challengeId, code: totp(secret) },
  });
  const proof = asPooledSession(verifyBody);
  const level = jwtClaim(proof.access_token, "aal");
  if (level !== "aal2") {
    throw new Error(`[e2e:setup] pooled slot ${slot} is not aal2 after verify (aal = ${level}).`);
  }
  console.log(`[e2e:setup] pooled slot ${slot} verify currentLevel = aal2 (session discarded)`);

  // L4b PART A — VERIFIED, OR FAIL LOUDLY. A pool whose factor is still
  // `unverified` looks fine here and detonates much later as an inexplicable
  // step-up failure inside an unrelated test, so the contract is asserted
  // through the admin API and an unverified pool is NEVER written to state.
  const { data: factors, error: factorError } = await supabase.auth.admin.mfa.listFactors({
    userId: id,
  });
  if (factorError) {
    throw new Error(`[e2e:setup] pooled factor read failed: ${authErrorText(factorError)}`);
  }
  const totpFactors = (factors?.factors ?? []).filter((f) => f.factor_type === "totp");
  const verified = totpFactors.filter((f) => f.status === "verified");
  if (totpFactors.length !== 1 || verified.length !== 1 || verified[0]!.id !== factorId) {
    throw new Error(
      `[e2e:setup] pooled super admin ${id} does not carry exactly one VERIFIED totp factor. ` +
        `Expected ${factorId}; got ${JSON.stringify(
          (factors?.factors ?? []).map((f) => ({
            id: f.id,
            type: f.factor_type,
            status: f.status,
          })),
        )}`,
    );
  }
  console.log(`[e2e:setup] pooled factor ${factorId} status = verified (1 totp factor)`);

  return {
    id,
    email,
    password,
    displayName: email.split("@")[0]!,
    secret,
    factorId,
    slot,
  };
}

/**
 * GSK-1 — whether the service key is set, and nothing else: no length and no part of it, so a
 * log never describes the key's shape (the length of a key says which kind it is).
 */
export function serviceKeyLine(key: string | undefined): string {
  return `[e2e:setup] E2E_SUPABASE_SERVICE_ROLE_KEY present = ${(key ?? "") !== ""}`;
}

export default async function globalSetup() {
  // 0. Migration parity (INC-074): staging must carry the newest local migration,
  //    or the suite fails once with the filename instead of N cryptic reds.
  await migrationPreflight();

  // 1. Loud, non-sensitive preflight. URL is not secret; the key never is printed.
  const url = process.env["E2E_SUPABASE_URL"] ?? "";
  console.log(`[e2e:setup] E2E_SUPABASE_URL = ${url || "(unset)"}`);
  console.log(serviceKeyLine(process.env["E2E_SUPABASE_SERVICE_ROLE_KEY"]));
  const localBackend = process.env["E2E_LOCAL_BACKEND"] === "1";
  const targetOk = localBackend ? url === "https://127.0.0.1:31321" : url.includes(STAGING_REF);
  if (localBackend && targetOk) {
    console.log("[e2e:setup] target is the temporary local backend (D228) = true");
  } else {
    console.log(
      `[e2e:setup] target ref is staging (${STAGING_REF}) = ${url.includes(STAGING_REF)}`,
    );
  }
  if (!targetOk) {
    throw new Error(
      `[e2e:setup] E2E_SUPABASE_URL does not point at ethio-staging (${STAGING_REF}). Got: ${url || "(unset)"}`,
    );
  }
  // INC-464 / DEC-146 — the app under test, not only the service client.
  assertAppTargetsStaging(process.env, STAGING_REF);
  console.log("[e2e:setup] app target is staging = true");

  const supabase = adminClient();
  const runStartedAt = new Date().toISOString();
  // DEC-097 (c) — a fresh account ledger per run (one suite per lane at a time).
  rmSync(join(dirname(STATE_FILE), "accounts.log"), { force: true });

  const currentProcessId = processId();
  console.log(`[e2e:setup] PROCESS_ID = ${currentProcessId}`);
  const email = testEmail(currentProcessId, 1);
  const password =
    process.env["E2E_USER_PASSWORD"] ?? `Pw-${randomBytes(18).toString("base64url")}`;

  // 2. Create — any error or missing id fails the job HERE.
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { country_guess: "ET" },
  });
  if (error || !data?.user?.id) {
    throw new Error(
      `[e2e:setup] admin.createUser failed for ${email}: ${error ? authErrorText(error) : "no user id returned"}`,
    );
  }
  const userId = data.user.id;
  console.log(`[e2e:setup] created user ${userId} (${email})`);

  // 3. Read the user back and prove it is confirmed.
  const { data: readBack, error: readError } = await supabase.auth.admin.getUserById(userId);
  if (readError || !readBack?.user) {
    throw new Error(
      `[e2e:setup] user ${userId} not found after create: ${readError ? authErrorText(readError) : "no user returned"}`,
    );
  }
  if (!readBack.user.email_confirmed_at) {
    throw new Error(
      `[e2e:setup] user ${userId} exists but email_confirmed_at is not set — sign-in would fail.`,
    );
  }
  console.log(`[e2e:setup] verified user confirmed at ${readBack.user.email_confirmed_at}`);

  // 4. We do NOT poll the RLS-protected profiles table here. The admin Auth client uses the
  //    sb_secret_ key, which is not the Postgres service_role role that bypasses RLS, so a
  //    direct PostgREST read would be denied. The handle_new_user trigger's row creation is
  //    already deny-proved in P1-a (scripts/deny-tests/phase1-identity.md, D1–D7). The actual
  //    E2E test exercises the profile read through the correct owner-authenticated path.

  // 5. Only now hand credentials to the spec.
  // handle_new_user() derives display_name from the local part of the email.
  // L4 (DEC-038) — THE IDENTITY POOL. Before L4 every admin test minted its own
  // super admin AND enrolled a TOTP factor through the UI (~170 enrollments per
  // run). The pool collapses that to a handful of enrollments per job.
  //
  // L5c (DEC-041 amended) — ONE IDENTITY PER WORKER SLOT. A single job-wide
  // identity was borrowed by every worker at once: GoTrue's refresh/verify on
  // one worker revoked the token another worker was mid-request with (INC-168),
  // and the one stored session aged past the challenge window (INC-169). The
  // pool is now an ARRAY, indexed by `test.info().parallelIndex`, so concurrent
  // tests never share an identity. Identities are minted with `mintEmail` (J1)
  // and namespaced job × worker, so teardown's `+${PROCESS_ID}-` ownership
  // filter already reaps every one of them (same pattern, confirmed).
  const workerSlots = Math.max(1, Number(process.env["E2E_WORKERS"] ?? 2) || 1);
  const superAdmins: E2ESuperAdmin[] = [];
  for (let slot = 0; slot < workerSlots; slot += 1) {
    const minted = await mintPooledSuperAdmin(supabase, slot);
    console.log(
      `[e2e:setup] pooled super admin slot ${slot}: ${minted.id} ` +
        `(${minted.email}, factor ${minted.factorId})`,
    );
    superAdmins.push(minted);
  }
  console.log(
    `[e2e:setup] identity pool size = ${superAdmins.length} (E2E_WORKERS=${workerSlots})`,
  );

  const user: E2EUser = {
    id: userId,
    email,
    password,
    displayName: email.split("@")[0]!,
    processId: currentProcessId,
    superAdmins,
    startedAt: runStartedAt,
  };

  mkdirSync(dirname(STATE_FILE), { recursive: true });
  writeFileSync(STATE_FILE, JSON.stringify(user), "utf8");

  // INC-175 / INC-493 (DEC-160) — EN BASELINE HEAL, IN EVERY SETUP.
  // Staging is an automation-only DB whose only editors are tests, so the
  // compiled EN catalog is the truth of record; a drifted or unapproved `en`
  // row is set back to the exact baseline admin_sync_ui_keys writes. This runs
  // BEFORE the maintenance gate, whatever E2E_SHARD is, so no lane starts its
  // tests against an old English text. One read per REST page (ordered by key),
  // compared in memory by the pure staleEnKeys; only differing rows are
  // written. Scratch keys and Amharic are never touched. An incomplete probe
  // logs and does not fail the setup.
  {
    const healStartedAt = performance.now();
    const compiledEn = (await import("../src/i18n/locales/en")).default as Record<string, string>;
    let healed = 0;
    let probeError: string | null = null;
    try {
      const enRows = await readAllPages<EnRow>(
        (after, limit) => {
          let query = supabase
            .from("ui_translations")
            .select("key,value,status")
            .eq("lang_code", "en")
            .order("key", { ascending: true })
            .limit(limit);
          if (after !== null) query = query.gt("key", after);
          return query as unknown as PromiseLike<{ data: EnRow[] | null; error: unknown }>;
        },
        (row) => row.key,
      );
      for (const key of staleEnKeys(compiledEn, enRows)) {
        const { error: healError } = await supabase
          .from("ui_translations")
          .update({
            value: compiledEn[key],
            status: "approved",
            machine: false,
            flagged: false,
            flag_note: null,
            origin: "sync",
          })
          .eq("lang_code", "en")
          .eq("key", key);
        if (healError) {
          console.log(`[e2e:setup] EN baseline heal failed for ${key}: ${healError.message}`);
          continue;
        }
        healed += 1;
      }
    } catch (error) {
      probeError = errorText(error);
      console.log(`[e2e:setup] EN baseline probe unavailable: ${probeError}`);
    }
    const healMs = Math.round(performance.now() - healStartedAt);
    console.log(
      `[e2e:setup] healed ${healed} stale EN rows (INC-175; ${
        probeError === null ? "probe complete" : `probe INCOMPLETE: ${probeError}`
      }; ${healMs} ms)`,
    );
  }

  // 5b. STAB-SETUP (DEC-036 amendment) — ONE OWNER FOR MAINTENANCE.
  //     Every sharded job used to run the full reaper + prune + storage sweep +
  //     tripwire at t=0, so N jobs hammered the same staging tables at the same
  //     instant (the thundering herd behind the 57014 statement timeouts).
  //     One owner per backend (DEC-369): lane 1 owns the pass on a temporary
  //     backend; the nightly's first run owns it on staging; E2E_MAINTENANCE=1 is
  //     the owner's mark. Every other job logs the skip and proceeds straight to
  //     its own minted user. An `e2e:local` run sets `local` and skips unless it
  //     sets the mark (DEC-142). The TEARDOWN is untouched.
  const maintenanceOwner =
    (process.env["E2E_SHARD"] ?? "1") === "1" || process.env["E2E_MAINTENANCE"] === "1";
  if (!maintenanceOwner) {
    console.log(`[e2e:setup] maintenance skipped (owner: shard 1)`);
    console.log(`[e2e:setup] state written; setup complete`);
    return;
  }

  // 6. Reap the fixture graveyard (INC-096g): a mid-test death leaves scratch
  //    rows behind.
  //    DEC-036 — the window is THREE HOURS (was 24h, then 1h): same-day
  //    pileups die young; Pro's headroom makes 3h safe for a live run.
  const cutoff = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
  let reaped = 0;
  const { data: staleRevisions, error: revisionError } = await supabase
    .from("ui_translation_revisions")
    .delete()
    .like("key", likePrefix(SCRATCH_PREFIXES.translationKey))
    .lt("changed_at", cutoff)
    .select("id");
  if (revisionError) {
    throw new Error(`[e2e:setup] reaping stale scratch revisions failed: ${revisionError.message}`);
  }
  reaped += staleRevisions?.length ?? 0;
  const { data: staleRows, error: rowError } = await supabase
    .from("ui_translations")
    .delete()
    .like("key", likePrefix(SCRATCH_PREFIXES.translationKey))
    .lt("updated_at", cutoff)
    .select("key");
  if (rowError) {
    throw new Error(`[e2e:setup] reaping stale scratch translations failed: ${rowError.message}`);
  }
  reaped += staleRows?.length ?? 0;

  // INC-097d — FENCE SURFACES also leave residue when a run dies mid-test:
  // the fence language's rows, and TR-14's scratch locations (with their
  // entity translations). Anything older than an hour cannot belong to a live
  // run, so it is reaped here rather than left to meet the next fixture.
  // INC-115b — fences are now per-project (`zxx-m`, `zxy-d`, …), so the reaper
  // deletes by PREFIX rather than by an enumerated code list.
  for (const prefix of FENCE_PREFIX_LIST) {
    const { data: staleFenceRevisions, error: fenceRevisionError } = await supabase
      .from("ui_translation_revisions")
      .delete()
      .like("lang_code", likePrefix(prefix))
      .lt("changed_at", cutoff)
      .select("id");
    if (fenceRevisionError) {
      throw new Error(`[e2e:setup] reaping fence revisions failed: ${fenceRevisionError.message}`);
    }
    reaped += staleFenceRevisions?.length ?? 0;
    const { data: staleFenceRows, error: fenceRowError } = await supabase
      .from("ui_translations")
      .delete()
      .like("lang_code", likePrefix(prefix))
      .lt("updated_at", cutoff)
      .select("key");
    if (fenceRowError) {
      throw new Error(`[e2e:setup] reaping fence translations failed: ${fenceRowError.message}`);
    }
    reaped += staleFenceRows?.length ?? 0;

    // INC-119c — the Data sweep writes ENTITY rows in the fence language too
    // (one per category/location). They must not outlive their hour either,
    // or the next run's fence universe is pre-translated.
    const { data: staleFenceEntities, error: fenceEntityError } = await supabase
      .from("entity_translations")
      .delete()
      .like("lang_code", likePrefix(prefix))
      .lt("updated_at", cutoff)
      .select("entity_id");
    if (fenceEntityError) {
      throw new Error(
        `[e2e:setup] reaping fence entity translations failed: ${fenceEntityError.message}`,
      );
    }
    reaped += staleFenceEntities?.length ?? 0;
  }

  // INC-1584 — scratch ad-translation languages a killed run left, an hour old or more.
  const staleLanguages = await reapStaleScratchLanguages(
    supabase,
    new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  );
  console.log(`[e2e:setup] reaped ${staleLanguages} stale scratch language(s)`);

  /**
   * DEC-062 REAPER DELTA (LOCATIONS ERA L2a) — three corrections, delete-only,
   * nothing outside the `e2e-` prefix touched:
   *
   *  1. THE PREDICATE IS THE SLUG. `name_en LIKE 'E2E-Scratch-%'` was a SUBSET
   *     of the fixture law: J1 namespaces the SLUG, and a row created through
   *     the console carries the scratch token as its name only by convention.
   *     `slug LIKE 'e2e-%'` is the law itself.
   *  2. DEEPEST FIRST. The ancestry guard refuses to delete a parent while a
   *     child stands, so a nested scratch chain (region → city → sub-city) used
   *     to fail on its own children. Rows are ordered by level rank, sub-city
   *     to country, before they are deleted.
   *  3. THE REVISION LEDGER. L1b writes `location_import_revisions` rows keyed
   *     by the slash path; a scratch path leaves ledger rows behind. Any batch
   *     whose `entity_key` carries an `e2e-` segment, older than the cutoff, is
   *     deleted AFTER the rows it described.
   */
  const LEVEL_RANK: Record<string, number> = {
    sub_city: 0,
    city: 1,
    region: 2,
    country: 3,
  };
  const { data: staleLocations, error: locationError } = await supabase
    .from("locations")
    .select("id, level, slug")
    .like("slug", likePrefix(SCRATCH_PREFIXES.dash))
    .lt("created_at", cutoff);
  if (locationError) {
    throw new Error(`[e2e:setup] listing stale scratch locations failed: ${locationError.message}`);
  }
  const deepestFirst = [...(staleLocations ?? [])].sort(
    (a, b) => (LEVEL_RANK[a.level] ?? 9) - (LEVEL_RANK[b.level] ?? 9),
  );
  for (const row of deepestFirst) {
    const { error: translationError } = await supabase
      .from("entity_translations")
      .delete()
      .eq("entity_type", "location")
      .eq("entity_id", row.id);
    if (translationError) {
      throw new Error(
        `[e2e:setup] reaping entity translations for ${row.id} failed: ${translationError.message}`,
      );
    }
    const { error: deleteError } = await supabase.from("locations").delete().eq("id", row.id);
    if (deleteError) {
      throw new Error(
        `[e2e:setup] reaping scratch location ${row.id} failed: ${deleteError.message}`,
      );
    }
    reaped += 1;
  }

  /**
   * DEC-062 EXTENSION (LOCATIONS ERA L2b-C1) — SCRATCH MARKETS. A country row
   * whose CODE is in the ISO 3166-1 user-assigned ranges (QM–QZ, XA–XZ) AND
   * whose name carries the `E2E-Scratch-` prefix is a fixture: no real ISO
   * country is user-assigned, so a real market can never match. Its places (the
   * anchor last) and its rail-order rows go before the row itself. Delete-only.
   */
  const USER_ASSIGNED = /^(Q[M-Z]|X[A-Z])$/;
  const { data: staleCountries, error: staleCountryError } = await supabase
    .from("countries")
    .select("code, name_en, created_at")
    .like("name_en", likePrefix(SCRATCH_PREFIXES.countryName))
    .lt("created_at", cutoff);
  if (staleCountryError) {
    throw new Error(
      `[e2e:setup] listing stale scratch countries failed: ${staleCountryError.message}`,
    );
  }
  // R-LT13 — an OPEN scratch market is reaped exactly like a closed one (the
  // roster sorts open markets FIRST, so one survivor displaces a real row), and
  // every child handle is checked: the rail order and the roles scoped to it
  // used to be deleted without reading their error.
  for (const row of staleCountries ?? []) {
    if (!USER_ASSIGNED.test(row.code)) continue;
    const closed = await supabase
      .from("countries")
      .update({ is_active: false })
      .eq("code", row.code);
    if (closed.error) {
      throw new Error(
        `[e2e:setup] closing scratch country ${row.code} failed: ${closed.error.message}`,
      );
    }
    // INC-1590: a scratch staff account that kept its base role scoped to the market goes first.
    reaped += await removeScopedBaseHolders(supabase, row.code);
    // INC-1475: every row that holds the market's registry row in place goes first, by the one remover
    // (its places, rail order, scoped roles, ads, texts, settings and screening rows).
    reaped += await removeScratchMarketRows(supabase, row.code);
    const { error: countryError } = await supabase.from("countries").delete().eq("code", row.code);
    if (countryError) {
      throw new Error(
        `[e2e:setup] reaping scratch country ${row.code} failed: ${countryError.message}`,
      );
    }
    reaped += 1;
  }

  const { data: staleImportRevisions, error: importRevisionError } = await supabase
    .from("location_import_revisions")
    .delete()
    .like("entity_key", likeAnywhere(SCRATCH_PREFIXES.dash))
    .lt("created_at", cutoff)
    .select("id");
  if (importRevisionError) {
    throw new Error(
      `[e2e:setup] reaping scratch location import revisions failed: ${importRevisionError.message}`,
    );
  }
  reaped += staleImportRevisions?.length ?? 0;

  // INC-1334 — ERROR REPORTS: the staff Errors specs (ERB-1, ERB-2) and the sender spec (ER-1, ER-2)
  // seed `error_reports` rows whose message carries their tag, and a run that died before its
  // afterEach left them behind. They are found by the tag and `created_at` only: ERB-1 dates its
  // rows three days back, so `seen_at` says nothing about a row's age and is never read.
  for (const tag of [SCRATCH_PREFIXES.errorReportStaff, SCRATCH_PREFIXES.errorReportSender]) {
    const { data: staleReports, error: reportError } = await supabase
      .from("error_reports")
      .delete()
      .like("message", likeAnywhere(tag))
      .lt("created_at", cutoff)
      .select("id");
    if (reportError) {
      throw new Error(`[e2e:setup] reaping scratch error reports failed: ${reportError.message}`);
    }
    reaped += staleReports?.length ?? 0;
  }

  // INC-1566 — THE STORAGE PURGE QUEUE: a scratch photo row's deletion queues its file (a key of the
  // scratch prefix, often an object that never existed), and the purge job (every five minutes, a
  // missing file counts as deleted) drops each queued row. A row of that key older than the cutoff that
  // the job never tried (`attempts` 0) stands on a backend where no job runs; it is dropped here. A row
  // the job tried and failed (`attempts` above 0) is the job's to retry, so its file is never stranded.
  const { data: staleQueue, error: queueError } = await supabase
    .from("storage_purges")
    .delete()
    .like("key", likePrefix(SCRATCH_PREFIXES.dash))
    .eq("attempts", 0)
    .lt("created_at", cutoff)
    .select("id");
  if (queueError) {
    throw new Error(`[e2e:setup] reaping the scratch purge queue failed: ${queueError.message}`);
  }
  reaped += staleQueue?.length ?? 0;

  // INC-1334 (G41) — SCRATCH LEGAL DOCUMENTS: a kind with the scratch prefix, older than the cutoff,
  // goes with its acceptances, notices and versions through the helper's one removal (the keys are
  // RESTRICT, so the order is its law). A real kind never carries the prefix, and the helper
  // refuses one that does not.
  const { data: staleLegalDocuments, error: legalDocumentError } = await supabase
    .from("legal_documents")
    .select("id")
    .like("kind", likePrefix(SCRATCH_PREFIXES.dash))
    .lt("created_at", cutoff);
  if (legalDocumentError) {
    throw new Error(
      `[e2e:setup] listing stale scratch legal documents failed: ${legalDocumentError.message}`,
    );
  }
  const staleLegalIds = (staleLegalDocuments ?? []).map((row) => row.id);
  await destroyLegalChain("setup", { documentIds: staleLegalIds });
  reaped += staleLegalIds.length;

  // INC-114 — SCRATCH ROLES were never reaped. PostgREST caps a read at 1000
  // rows, so an accumulated graveyard of `e2e-%` roles hid newly created ones
  // from RP-2's list (its dump showed dataLength=1000). The reaper law now
  // covers every scratch entity type, not just translations.
  // INC-1104 — `grantScratchRole` names its roles `e2e_scratch_role_…`, which
  // `e2e-%` never matched (`-` is literal in LIKE): both prefixes are swept.
  const staleRoleIds: string[] = [];
  for (const prefix of [SCRATCH_PREFIXES.dash, SCRATCH_PREFIXES.role]) {
    const { data: staleRoles, error: staleRoleError } = await supabase
      .from("roles")
      .select("id")
      .like("name", likePrefix(prefix))
      .lt("created_at", cutoff);
    if (staleRoleError) {
      throw new Error(`[e2e:setup] listing stale scratch roles failed: ${staleRoleError.message}`);
    }
    staleRoleIds.push(...(staleRoles ?? []).map((row) => row.id));
  }
  for (const roleBatch of chunkByLength(staleRoleIds)) {
    // Dependents first: a role with grants or members cannot be deleted.
    const { error: permError } = await supabase
      .from("role_permissions")
      .delete()
      .in("role_id", roleBatch);
    if (permError) {
      throw new Error(`[e2e:setup] reaping scratch role permissions failed: ${permError.message}`);
    }
    const { error: memberError } = await supabase
      .from("user_roles")
      .delete()
      .in("role_id", roleBatch);
    if (memberError) {
      throw new Error(`[e2e:setup] reaping scratch role members failed: ${memberError.message}`);
    }
    const { error: roleDeleteError } = await supabase.from("roles").delete().in("id", roleBatch);
    if (roleDeleteError) {
      throw new Error(`[e2e:setup] reaping scratch roles failed: ${roleDeleteError.message}`);
    }
  }
  console.log(`[e2e:setup] reaped ${staleRoleIds.length} stale scratch role(s)`);

  // STAB-H PART B (INC-165) — SCRATCH LISTINGS. seedActiveListing() writes a
  // real `status: 'active'` row; a mid-test death leaves it in the public feed
  // (and blocks its category's reaping below). Two independent handles, either
  // of which convicts a row: an e2e seller (users minted in the reserved
  // '@ethio-e2e.invalid' namespace, whose display_name is the local part) or
  // the scratch title prefix.
  const { data: e2eSellers, error: e2eSellerError } = await supabase
    .from("profiles")
    .select("user_id")
    .like("display_name", likePrefix(SCRATCH_PREFIXES.user));
  if (e2eSellerError) {
    throw new Error(`[e2e:setup] listing e2e sellers failed: ${e2eSellerError.message}`);
  }
  // The seller list grows with every run, and one `or(seller_id.in.(…))`
  // carrying every id eventually exceeds what PostgREST accepts on the query
  // string (400 Bad Request). The two convictions are therefore reaped
  // separately, and the seller conviction in batches.
  const sellerIds = (e2eSellers ?? []).map((row) => row.user_id);
  let reapedListingCount = 0;
  const reapedListings: { id: string; seller_id: string }[] = [];
  const { data: reapedByTitle, error: listingError } = await supabase
    .from("listings")
    .delete()
    .lt("created_at", cutoff)
    .like("title", likePrefix(SCRATCH_PREFIXES.categoryListing))
    .select("id, seller_id");
  if (listingError) {
    throw new Error(`[e2e:setup] reaping scratch listings failed: ${listingError.message}`);
  }
  reapedListingCount += (reapedByTitle ?? []).length;
  reapedListings.push(...(reapedByTitle ?? []));
  for (const sellerBatch of chunkByLength(sellerIds)) {
    const { data: reapedBySeller, error: sellerListingError } = await supabase
      .from("listings")
      .delete()
      .lt("created_at", cutoff)
      .in("seller_id", sellerBatch)
      .select("id, seller_id");
    if (sellerListingError) {
      throw new Error(`[e2e:setup] reaping scratch listings failed: ${sellerListingError.message}`);
    }
    reapedListingCount += (reapedBySeller ?? []).length;
    reapedListings.push(...(reapedBySeller ?? []));
  }
  console.log(`[e2e:setup] reaped ${reapedListingCount} stale scratch listing(s)`);

  // DEC-077 — PHOTO STORAGE REAPER (INC-278). Key law (src/server/media/storage.ts):
  // default/<seller_id>/<listing_id>/<photo_id>/<variant>.<ext> in `listing-photos`.
  // Every storage error throws; a live non-e2e user's folder is never touched.
  // DEC-077 part 2 — every list pages by offset until a short page.
  const PHOTO_BUCKET = "listing-photos";
  const photoStorage = supabase.storage.from(PHOTO_BUCKET);
  const listPhotoDir = async (prefix: string): Promise<string[]> => {
    const names: string[] = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await photoStorage.list(prefix, { limit: 1000, offset });
      if (error)
        throw new Error(`[e2e:setup] listing ${PHOTO_BUCKET}/${prefix} failed: ${error.message}`);
      const page = data ?? [];
      names.push(...page.map((entry) => entry.name));
      if (page.length < 1000) break;
    }
    return names;
  };
  const listingObjects = async (prefix: string): Promise<string[]> => {
    const paths: string[] = [];
    for (const photoDir of await listPhotoDir(prefix)) {
      for (const file of await listPhotoDir(`${prefix}/${photoDir}`)) {
        paths.push(`${prefix}/${photoDir}/${file}`);
      }
    }
    return paths;
  };
  const purgeListingPrefix = async (prefix: string): Promise<number> => {
    const paths = await listingObjects(prefix);
    for (let index = 0; index < paths.length; index += 100) {
      const { error } = await photoStorage.remove(paths.slice(index, index + 100));
      if (error)
        throw new Error(`[e2e:setup] removing photos under ${prefix} failed: ${error.message}`);
    }
    const left = await listingObjects(prefix);
    if (left.length > 0) {
      throw new Error(`[e2e:setup] ${left.length} photo object(s) survived under ${prefix}`);
    }
    return paths.length;
  };
  // DEC-077 part 2 — PROOF on every shard-1 run: the delete path must remove a
  // known object. An unreachable bucket fails the upload, and that throws.
  const proof = `${SCRATCH_PREFIXES.dash}proof`;
  const proofPrefix = `default/${proof}-${processId()}/${proof}-listing`;
  // INC-1112: the bucket takes JPEG, PNG and WebP only (M7), so the proof is a real photo.
  const { error: proofUploadError } = await photoStorage.upload(
    `${proofPrefix}/${proof}-photo/card.jpg`,
    madeJpeg(11, 11),
    { upsert: true, contentType: "image/jpeg" },
  );
  if (proofUploadError) {
    throw new Error(`[e2e:setup] photo reaper proof upload failed: ${proofUploadError.message}`);
  }
  const proofRemoved = await purgeListingPrefix(proofPrefix);
  const proofLeft = await listingObjects(proofPrefix);
  if (proofRemoved !== 1 || proofLeft.length !== 0) {
    throw new Error(
      `[e2e:setup] photo reaper proof failed: removed ${proofRemoved} (expected 1), ${proofLeft.length} left`,
    );
  }
  console.log(`[e2e:setup] photo reaper proof: ok`);

  const e2eSellerSet = new Set(sellerIds);
  let photoObjectsRemoved = 0;
  for (const row of reapedListings) {
    if (!e2eSellerSet.has(row.seller_id)) continue;
    photoObjectsRemoved += await purgeListingPrefix(`default/${row.seller_id}/${row.id}`);
  }
  // Backlog, storage-side (DEC-077 part 2): enumerate the bucket's seller
  // folders, not the live e2e sellers — a reaped user's listing rows cascade
  // away (ON DELETE CASCADE from auth.users) while its objects stay behind.
  //   not a live user      → orphan-user folder: purge every listing folder;
  //   a live e2e seller    → purge listing folders whose listing is gone;
  //   a live non-e2e user  → kept, never touched.
  // Bound: 5,000 objects per run; the next run continues.
  const BACKLOG_OBJECT_BOUND = 5000;
  const liveUserIds = new Set<string>();
  await listE2EUserIds(supabase, liveUserIds);
  if (liveUserIds.size === 0) {
    throw new Error("[e2e:setup] photo backlog: listUsers returned no users; refusing to purge");
  }
  let backlogObjectsRemoved = 0;
  let orphanUserFolders = 0;
  let orphanListingFolders = 0;
  let keptSellers = 0;
  let moreRemain = false;
  const sellerFolders = await listPhotoDir("default");
  console.log(`[e2e:setup] photo backlog: ${sellerFolders.length} top-level seller folder(s)`);
  backlog: for (const sellerFolder of sellerFolders) {
    // The proof folder is already empty; any other e2e-proof residue is ours.
    const isOrphan = !liveUserIds.has(sellerFolder);
    if (!isOrphan && !e2eSellerSet.has(sellerFolder)) {
      keptSellers += 1;
      continue;
    }
    const folders = await listPhotoDir(`default/${sellerFolder}`);
    let targets = folders;
    if (!isOrphan) {
      const aliveIds = new Set<string>();
      const uuidFolders = folders.filter((name) => /^[0-9a-f-]{36}$/i.test(name));
      for (const folderBatch of chunkByLength(uuidFolders)) {
        const { data: alive, error: aliveError } = await supabase
          .from("listings")
          .select("id")
          .in("id", folderBatch);
        if (aliveError)
          throw new Error(
            `[e2e:setup] reading listings for the photo backlog failed: ${aliveError.message}`,
          );
        for (const row of alive ?? []) aliveIds.add(row.id);
      }
      targets = folders.filter((folder) => !aliveIds.has(folder));
    }
    let purgedHere = 0;
    for (const folder of targets) {
      if (backlogObjectsRemoved >= BACKLOG_OBJECT_BOUND) {
        moreRemain = true;
        break backlog;
      }
      backlogObjectsRemoved += await purgeListingPrefix(`default/${sellerFolder}/${folder}`);
      purgedHere += 1;
      if (!isOrphan) orphanListingFolders += 1;
    }
    if (isOrphan && purgedHere > 0) orphanUserFolders += 1;
  }
  photoObjectsRemoved += backlogObjectsRemoved;
  if (moreRemain) {
    console.log(
      `[e2e:setup] photo backlog bound reached (${BACKLOG_OBJECT_BOUND} objects); more remain for the next run`,
    );
  }
  console.log(
    `[e2e:setup] photo objects removed: ${photoObjectsRemoved} under ${reapedListings.length} reaped listing(s); orphan-user folders: ${orphanUserFolders}; orphan listing folders: ${orphanListingFolders}; kept (live sellers): ${keptSellers}; more remain: ${moreRemain ? "yes" : "no"}`,
  );

  // DEC-031 — SCRATCH CATEGORIES. C2-UI's console creates real tree rows;
  // an unreaped graveyard would both hide new rows behind PostgREST's
  // 1000-row cap and pollute the browse tree.
  // INC-276 — the reaper matched only `e2e-cat-%`, so every other seeder's
  // prefix (`e2e-post-`, `e2e-feed-`, `e2e-link-`, `e2e-cfc-`, …) accumulated
  // (589 on staging). It now covers EVERY `e2e-` slug older than an hour,
  // paged past the 1000-row cap and deleted in id batches of 100 (a long
  // `in.(…)` overflows the query string). Dependents without ON DELETE
  // CASCADE go first: listings in those categories, both pointer ends, legacy
  // category_attributes, translations. Links, exclusions and the rail order
  // cascade with the category.
  const categoryCutoff = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const staleCategoryIds: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data: page, error: staleCategoryError } = await supabase
      .from("categories")
      .select("id")
      .like("slug", likePrefix(SCRATCH_PREFIXES.dash))
      .lt("created_at", categoryCutoff)
      .order("id")
      .range(from, from + 999);
    if (staleCategoryError) {
      throw new Error(
        `[e2e:setup] listing stale scratch categories failed: ${staleCategoryError.message}`,
      );
    }
    staleCategoryIds.push(...(page ?? []).map((row) => row.id));
    if ((page ?? []).length < 1000) break;
  }
  const reapCategoryBatch = async (ids: string[]): Promise<void> => {
    const list = ids.join(",");
    const steps: Array<[string, () => PromiseLike<{ error: { message: string } | null }>]> = [
      ["listings", () => supabase.from("listings").delete().in("category_id", ids)],
      [
        "pointers",
        () =>
          supabase
            .from("category_tree_pointers")
            .delete()
            .or(`child_id.in.(${list}),parent_id.in.(${list})`),
      ],
      [
        "legacy attributes",
        () => supabase.from("category_attributes").delete().in("category_id", ids),
      ],
      [
        "translations",
        () =>
          supabase
            .from("entity_translations")
            .delete()
            .eq("entity_type", "category")
            .in("entity_id", ids),
      ],
      ["categories", () => supabase.from("categories").delete().in("id", ids)],
    ];
    for (const [what, run] of steps) {
      const { error } = await run();
      if (error)
        throw new Error(`[e2e:setup] reaping scratch category ${what} failed: ${error.message}`);
    }
  };
  // The pointer step names each batch twice (child_id and parent_id): half the cap.
  for (const categoryBatch of chunkByLength(staleCategoryIds, 2000)) {
    await reapCategoryBatch(categoryBatch);
  }
  console.log(`[e2e:setup] reaped ${staleCategoryIds.length} stale scratch categor(ies)`);

  // INC-458 / DEC-142 — SCRATCH ATTRIBUTE DEFINITIONS. Rows keyed `e2e_` or
  // `e2e-`, or with either directly after a hyphen (INC-463), older than the 3h
  // fixture window (planAttributeReap selects; any other key is never chosen).
  // Order per batch: links (ON DELETE
  // RESTRICT) → translations (no foreign key) → definitions, dependant first.
  const attributeRows: ReapRow[] = [];
  for (let after: string | null = null; ; ) {
    let query = supabase
      .from("attributes")
      .select("id, attr_key, created_at, depends_on")
      .order("attr_key")
      .limit(1000);
    if (after !== null) query = query.gt("attr_key", after);
    const { data: page, error: attributeListError } = await query;
    if (attributeListError) {
      throw new Error(
        `[e2e:setup] listing attribute definitions failed: ${attributeListError.message}`,
      );
    }
    attributeRows.push(...((page ?? []) as ReapRow[]));
    if ((page ?? []).length < 1000) break;
    after = (page ?? [])[(page ?? []).length - 1]!.attr_key;
  }
  const attributePlan = planAttributeReap(attributeRows, cutoff);
  for (const attributeBatch of chunkByLength(attributePlan.ids)) {
    const steps: Array<[string, () => PromiseLike<{ error: { message: string } | null }>]> = [
      [
        "links",
        () => supabase.from("category_attribute_links").delete().in("attribute_id", attributeBatch),
      ],
      [
        "translations",
        () =>
          supabase
            .from("entity_translations")
            .delete()
            .eq("entity_type", "attribute")
            .in("entity_id", attributeBatch),
      ],
      ["definitions", () => supabase.from("attributes").delete().in("id", attributeBatch)],
    ];
    for (const [what, run] of steps) {
      const { error } = await run();
      if (error)
        throw new Error(`[e2e:setup] reaping scratch attribute ${what} failed: ${error.message}`);
    }
  }
  console.log(
    `[e2e:setup] reaped ${attributePlan.ids.length} stale scratch attribute definition(s); kept ${attributePlan.kept}`,
  );

  // DEC-036 PART B.2 — STAGING MAINTENANCE SWEEP (staging only by
  // construction: adminClient() refuses any URL but ethio-staging). Two
  // classes the fixture reapers never covered:
  //   (a) audit_log rows whose actor is an e2e user — the audit table is
  //       append-only for the app, so without this sweep it grows without
  //       bound and slows every gated read.
  //   (b) category-assets objects belonging to e2e-created categories, older
  //       than the 3h fixture window — destroyCategory never touches storage,
  //       and a mid-test death orphans the folder entirely.
  //
  // L2 (DEC-037, fixes INC-159): the direct DELETE was refused by the
  // append-only trigger for EVERY role, so this sweep pruned nothing. It now
  // goes through the one maintenance door, `maintenance_prune_audit`
  // (service_role only, bounded to the actor list AND the cutoff), and the
  // window is 24 HOURS — a staging audit trail older than a day is residue.
  const auditCutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const e2eUserIds = await listE2EUserIds(supabase);
  let prunedAudit = 0;
  for (let index = 0; index < e2eUserIds.length; index += 200) {
    const batch = e2eUserIds.slice(index, index + 200);
    const { data: pruned, error: pruneError } = await supabase.rpc("maintenance_prune_audit", {
      p_cutoff: auditCutoff,
      p_actor_ids: batch,
    });
    if (pruneError) {
      throw new Error(`[e2e:setup] audit maintenance failed: ${pruneError.message}`);
    }
    prunedAudit += Number(pruned ?? 0);
  }
  // INC-274 — the actor-list door above misses rows whose e2e author was
  // already reaped (3,257 distinct vanished actors on staging) and rows about
  // e2e-named entities. The bounded e2e door removes both, 20k rows a call,
  // until a call removes nothing. Orphan-actor rows are opted in here only:
  // adminClient() refuses every URL but staging.
  for (let round = 0; round < 50; round += 1) {
    const { data: pruned, error: pruneError } = await supabase.rpc("maintenance_prune_e2e_audit", {
      p_cutoff: auditCutoff,
      p_include_orphans: true,
      p_batch: 20000,
    });
    if (pruneError) {
      throw new Error(`[e2e:setup] e2e audit retention failed: ${pruneError.message}`);
    }
    const count = Number(pruned ?? 0);
    prunedAudit += count;
    if (count === 0) break;
  }

  const { data: e2eCategories, error: e2eCategoryError } = await supabase
    .from("categories")
    .select("id")
    .like("slug", likePrefix(SCRATCH_PREFIXES.category));
  if (e2eCategoryError) {
    throw new Error(
      `[e2e:setup] listing e2e categories for the storage sweep failed: ${e2eCategoryError.message}`,
    );
  }
  let prunedObjects = 0;
  for (const category of e2eCategories ?? []) {
    const { data: objects, error: listError } = await supabase.storage
      .from("category-assets")
      .list(category.id);
    if (listError) {
      throw new Error(
        `[e2e:setup] listing category-assets/${category.id} failed: ${listError.message}`,
      );
    }
    const stalePaths = (objects ?? [])
      .filter((entry) => Date.parse(entry.created_at ?? "") < Date.parse(cutoff))
      .map((entry) => `${category.id}/${entry.name}`);
    if (stalePaths.length > 0) {
      const { error: removeError } = await supabase.storage
        .from("category-assets")
        .remove(stalePaths);
      if (removeError) {
        throw new Error(`[e2e:setup] storage maintenance failed: ${removeError.message}`);
      }
      prunedObjects += stalePaths.length;
    }
  }
  console.log(`[e2e:maintenance] pruned ${prunedAudit} audit rows, ${prunedObjects} objects`);

  // INC-158 — RATIFIED-AM TRIPWIRE. Evidence only, never fatal: every ACTIVE
  // non-e2e category must carry an APPROVED Amharic name. When one stops doing
  // so, the exact run that caused it is timestamped and its test list is the
  // conviction.
  const { data: activeCategories, error: ratifiedError } = await supabase
    .from("categories")
    .select("id,slug")
    .eq("is_active", true)
    .not("slug", "like", likePrefix(SCRATCH_PREFIXES.dash));
  if (ratifiedError) {
    console.log(`[e2e:maintenance] ratified-am probe unavailable: ${ratifiedError.message}`);
  } else {
    const rows = activeCategories ?? [];
    const translated = new Set<string>();
    const ids = rows.map((row) => row.id);
    for (const idBatch of chunkByLength(ids)) {
      const { data: approved, error: translationError } = await supabase
        .from("entity_translations")
        .select("entity_id")
        .eq("entity_type", "category")
        .eq("field", "name")
        .eq("lang_code", "am")
        .eq("status", "approved")
        .in("entity_id", idBatch);
      if (translationError) {
        console.log(`[e2e:maintenance] ratified-am probe unavailable: ${translationError.message}`);
        translated.clear();
        break;
      }
      for (const row of approved ?? []) translated.add(row.entity_id as string);
    }
    const gaps = rows.filter((row) => !translated.has(row.id)).map((row) => row.slug);
    if (gaps.length === 0) {
      console.log(`[e2e:maintenance] ratified-am intact`);
    } else {
      console.log(`[e2e:maintenance] RATIFIED-AM GAP: ${gaps.length} rows: ${gaps.join(", ")}`);
    }
  }

  console.log(`[e2e:setup] reaped ${reaped} stale scratch rows`);

  console.log(`[e2e:setup] state written; setup complete`);
}
