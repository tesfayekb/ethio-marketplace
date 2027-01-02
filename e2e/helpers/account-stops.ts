import { randomBytes } from "node:crypto";
import type { PipelineMarket } from "./screening-moves";
import { deadlineFetch } from "./deadline-fetch";
import { SCRATCH_USER_DOMAIN } from "./scratch";
import { publishableKey, supabaseUrl } from "./session";
import { adminClient, recordAccount } from "./users";

/**
 * Cursor s2f1 — the reads and scratch writes of the report and account specs: a scratch market's own
 * switch, a scratch ad's reports and a scratch person's notices, actions and removal, and the three
 * calls of the Auth service a stopped person makes. Every write is a scratch row's; no site dial or
 * switch is written.
 */

function fail(step: string, message: string): never {
  throw new Error(`[e2e:stops] ${step} failed: ${message}`);
}

/** The scratch market's own `auto_decide.listing` row at `value`, inserted or turned. */
export async function switchMarket(market: PipelineMarket, value: 0 | 1): Promise<void> {
  const db = adminClient();
  const turned = await db
    .from("screening_dials")
    .update({ value })
    .eq("dial", "auto_decide.listing")
    .eq("country_code", market.code)
    .select("dial");
  if (turned.error) fail(`turning the switch of ${market.code}`, turned.error.message);
  if (turned.data?.length === 1) return;
  const planted = await db.from("screening_dials").insert({
    dial: "auto_decide.listing",
    country_code: market.code,
    value,
    floor: 0,
    ceiling: 1,
    is_switch: true,
    sealed: true,
  });
  if (planted.error) fail(`the switch of ${market.code}`, planted.error.message);
}

export async function publicIdOf(listingId: string): Promise<string> {
  const read = await adminClient()
    .from("listings")
    .select("public_id")
    .eq("id", listingId)
    .single();
  if (read.error || !read.data?.public_id) fail("reading a public id", read.error?.message ?? "");
  return read.data.public_id;
}

export async function reportsOf(listingId: string) {
  const read = await adminClient()
    .from("listing_reports")
    .select("id, reporter_id, reason, status, outcome")
    .eq("listing_id", listingId)
    .order("created_at")
    .order("id");
  if (read.error) fail("reading the reports", read.error.message);
  return read.data ?? [];
}

/** Each notice of `person`: its event and its facts. */
export async function accountNoticesOf(person: string) {
  const read = await adminClient()
    .from("notices")
    .select("event, facts")
    .eq("user_id", person)
    .order("created_at")
    .order("id");
  if (read.error) fail("reading the notices", read.error.message);
  return read.data ?? [];
}

export async function actionsOf(person: string) {
  const read = await adminClient()
    .from("account_actions")
    .select("id, kind, reason, ends_at, ended_at, appeal_case_id, created_at")
    .eq("person_id", person)
    .order("created_at")
    .order("id");
  if (read.error) fail("reading the actions", read.error.message);
  return read.data ?? [];
}

export async function accountStatusOf(person: string): Promise<string> {
  const read = await adminClient()
    .from("profiles")
    .select("account_status")
    .eq("user_id", person)
    .single();
  if (read.error) fail("reading the account status", read.error.message);
  return String(read.data?.account_status);
}

/**
 * Everything a stop leaves on the scratch persons, before their accounts go: the actions (their ban
 * marks with them), the cases, the under-18 close's rows and the erasure queue's.
 */
export async function clearStops(persons: readonly string[]): Promise<void> {
  if (persons.length === 0) return;
  const db = adminClient();
  const ids = [...persons];
  const steps = [
    ["the actions", () => db.from("account_actions").delete().in("person_id", ids)],
    ["the cases", () => db.from("staff_cases").delete().in("person_id", ids)],
    ["the erasure queue", () => db.from("erasure_queue").delete().in("person_id", ids)],
    ["the pauses", () => db.from("minor_pauses").delete().in("person_id", ids)],
    ["the age checks", () => db.from("age_checks").delete().in("person_id", ids)],
  ] as const;
  for (const [what, step] of steps) {
    const answer = await step();
    if (answer.error) fail(`removing ${what}`, answer.error.message);
  }
}

/**
 * A mail domain of one test's own whose addresses ignore dots, so that two spellings name one box.
 * Never the scratch domain itself: its addresses share a `+` form, which would join every scratch
 * account to one mark. The row and its accounts go in the test's own `finally`.
 */
export async function scratchMailbox() {
  const db = adminClient();
  const tag = randomBytes(6).toString("hex").replace(/[0-9]/g, "z");
  const domain = `s2f1-${tag}${SCRATCH_USER_DOMAIN.replace("@", ".")}`;
  const planted = await db
    .from("mailbox_providers")
    .insert({ domain, mail_domain: domain, ignores_dots: true, ignores_plus: false });
  if (planted.error) fail("planting the scratch mail domain", planted.error.message);
  return {
    domain,
    tag,
    remove: async () => {
      const removed = await db.from("mailbox_providers").delete().eq("domain", domain);
      if (removed.error) fail("removing the scratch mail domain", removed.error.message);
    },
  };
}

/** A confirmed scratch account at `email`, reaped with the run's own fresh accounts. */
export async function createAt(email: string) {
  const password = `Pw-${randomBytes(18).toString("base64url")}`;
  const made = await adminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  const id = made.data?.user?.id;
  if (made.error || !id) fail("creating the account", made.error?.message ?? "no id");
  recordAccount("fresh", id);
  return { id, email, password, displayName: email.split("@")[0] ?? email };
}

/** Removes the accounts of a scratch mail domain, which the run's own sweep does not reach. */
export async function removeAccounts(ids: readonly string[]): Promise<void> {
  for (const id of ids) {
    const removed = await adminClient().auth.admin.deleteUser(id);
    if (removed.error) fail(`removing the account ${id}`, removed.error.message);
  }
}

/** The one open case of `kind` about `person`. */
export async function openCasesOf(person: string, kind: "account" | "ban_return") {
  const read = await adminClient()
    .from("staff_cases")
    .select("id, state")
    .eq("person_id", person)
    .eq("kind", kind)
    .neq("state", "closed");
  if (read.error) fail("reading the cases", read.error.message);
  return read.data ?? [];
}

export type AuthAnswer = { ok: boolean; status: number; body: string };

/** One call of the Auth service as the app's browser makes it. */
export async function authCall(
  method: "POST" | "PUT",
  path: string,
  body: Record<string, unknown>,
  token?: string,
): Promise<AuthAnswer> {
  const response = await deadlineFetch(`${supabaseUrl()}/auth/v1/${path}`, {
    method,
    headers: {
      apikey: publishableKey(),
      "Content-Type": "application/json",
      ...(token === undefined ? {} : { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });
  return { ok: response.ok, status: response.status, body: await response.text() };
}
