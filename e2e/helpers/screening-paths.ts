import { destroyCountry, scratchCountryCode, seedCountry } from "./countries";
import { asPerson, type RestCaller } from "./door-callers";
import { SCRATCH_PREFIXES } from "./scratch";
import type { PipelineMarket, Reviewer } from "./screening-moves";
import { asStaff } from "./staff-factor";
import { adminClient, createUser, grantScratchRole, type Permission, type TestUser } from "./users";

/**
 * CURSOR STAGE 2 A4 (Part E) — THE PATHS THE SCREENS' DOORS ARE TESTED ON.
 *
 * `screening-moves.ts` holds the two ways a test moves an ad out of review. This file holds what the
 * doors of Part 4 need beside them, and nothing else (K1): a scratch person who holds exactly the
 * permissions a test names, in two sessions (signed in without a second factor, and with one); a
 * scratch market whose switch is OFF (a row of no dial is a market that decides nothing); a scratch
 * market's own row of a dial or of the policy list; the verdict and the closed first appeal that
 * stand where the second AI's judge will stand; and the refusals a test needs on record.
 *
 * Every row made here is a scratch row of a scratch market: `destroyCountry` removes the market's
 * dial rows, policy codes and appeals first (INC-1475, e2e/helpers/scratch-market-rows.ts), and the
 * scratch roles go through `reapRoles`. No row of the site's own dials is written or read, and no
 * private dial's number is read from a row this file did not plant.
 */

/** A scratch person: one signed in with no second factor, one that used it, and the account's id. */
export type Staffer = { id: string; signedIn: RestCaller; staff: Reviewer };

/**
 * A scratch person who holds exactly `wanted`, whose role the caller reaps. A fresh account, not
 * a pooled lease (EL-4: a test leases at most two); the teardown sweep reaps it.
 */
export async function scratchStaffer(
  reap: string[],
  wanted: readonly Permission[],
): Promise<Staffer> {
  const person = await createUser({ confirmed: true });
  await grantScratchRole(person.id, wanted, reap);
  return { id: person.id, signedIn: await asPerson(person), staff: await asStaff(person) };
}

/** A signed-out member on a fresh account (no pooled lease; the teardown sweep reaps it). */
export async function freshMember(): Promise<TestUser> {
  return createUser({ confirmed: true });
}

/** A seller on a fresh account: home country confirmed, a name and a public alias, as `leaseSeller` gives. */
export async function freshSeller(): Promise<TestUser> {
  const user = await createUser({ confirmed: true });
  const fact = { home_country_code: "ET", country_source: "user_confirmed" };
  for (const table of ["user_directory", "profiles"] as const) {
    const { error } = await adminClient().from(table).update(fact).eq("user_id", user.id);
    if (error) fail("confirming the home country", error.message);
  }
  const alias = `eseller_${Math.random().toString(36).slice(2, 10).replace(/[0-9]/g, "q")}`;
  const named = await adminClient()
    .from("profiles")
    .update({ first_name: "Abebe", last_name: "Kebede", seller_alias: alias })
    .eq("user_id", user.id);
  if (named.error) fail("naming the seller", named.error.message);
  return user;
}

function fail(step: string, message: string): never {
  throw new Error(`[e2e:paths] ${step} failed: ${message}`);
}

/** A scratch market that decides nothing (no row of its own: it reads the site's switch). */
export async function scratchMarket(): Promise<PipelineMarket> {
  const code = await scratchCountryCode();
  await seedCountry(code);
  return { code, remove: () => destroyCountry(code) };
}

/** A scratch market's own row of a dial, inside the limits it names (the table checks them). */
export async function plantMarketDial(
  market: PipelineMarket,
  dial: string,
  limits: { value: number; floor: number; ceiling: number },
): Promise<void> {
  const planted = await adminClient().from("screening_dials").insert({
    dial,
    country_code: market.code,
    value: limits.value,
    floor: limits.floor,
    ceiling: limits.ceiling,
    is_switch: false,
    sealed: true,
  });
  if (planted.error) fail(`the ${dial} row of ${market.code}`, planted.error.message);
}

/**
 * A scratch policy code of a scratch market: its name starts `e2e_`, so the reaper reads it too. A code
 * that `refuses` something has a meaning, so the worker's claim lists it for the judges; one with none
 * (the default) is only a code.
 */
export async function plantPolicyCode(
  market: PipelineMarket,
  kind: "severe" | "rule" | "fixable",
  active = true,
  refuses = "",
): Promise<string> {
  const code = `${SCRATCH_PREFIXES.underscore}${kind}_${Math.random().toString(36).slice(2, 8)}`;
  const planted = await adminClient()
    .from("screening_policy")
    .insert({ code, kind, country_code: market.code, active, refuses });
  if (planted.error) fail(`the policy code ${code}`, planted.error.message);
  return code;
}

async function fingerprintOf(listingId: string): Promise<string> {
  const read = await adminClient().rpc("screening_fingerprint", {
    p_kind: "listing",
    p_item: listingId,
  });
  if (read.error || typeof read.data !== "string") {
    fail("screening_fingerprint", read.error?.message ?? "no fingerprint");
  }
  return read.data;
}

/**
 * A verdict row of the ad's present content, as the second AI's judge will write it (an insert);
 * `at` dates it (a refusal the appeal window has passed).
 */
export async function plantVerdict(
  listingId: string,
  pass: "second" | "appeal" | "person",
  decision: "refuse" | "pass" | "reduce",
  at?: string,
): Promise<string> {
  const planted = await adminClient()
    .from("screening_verdicts")
    .insert({
      item_kind: "listing",
      item_id: listingId,
      listing_id: listingId,
      pass,
      fingerprint: await fingerprintOf(listingId),
      decision,
      rules_version: `${SCRATCH_PREFIXES.dash}paths`,
      risk: 1,
      ...(at === undefined ? {} : { created_at: at }),
    })
    .select("id")
    .single();
  if (planted.error) fail(`planting the ${pass} verdict`, planted.error.message);
  return String(planted.data.id);
}

/**
 * `count` refusals of the given pass on record for the ad's present content. The tries limit counts the
 * day's `refuse` verdicts of every pass but a person's.
 */
export async function plantRefusals(
  listingId: string,
  count: number,
  pass: "second" | "person" = "second",
): Promise<void> {
  for (let n = 0; n < count; n += 1) await plantVerdict(listingId, pass, "refuse");
}

/** The ad's appeals, oldest first. */
export async function appealsOf(listingId: string) {
  const { data, error } = await adminClient()
    .from("screening_appeals")
    .select("id, level, state, sentence, answer_verdict_id, verdict_id, appellant_id")
    .eq("listing_id", listingId)
    .order("level", { ascending: true });
  if (error) fail("reading the appeals", error.message);
  return data ?? [];
}

/**
 * Where the judge's door will stand: the second AI's answer to the ad's first appeal is a verdict (pass
 * `appeal`, decision `refuse`, for the same content), and the first appeal is closed `upheld` with it
 * through `screening_appeal_close_core`. Answers the verdict's id. The seller's ask follows.
 */
export async function plantUpheldAnswer(listingId: string, appealId: string): Promise<string> {
  const verdict = await plantVerdict(listingId, "appeal", "refuse");
  const closed = await adminClient().rpc("screening_appeal_close_core", {
    p_appeal: appealId,
    p_state: "upheld",
    p_answer_verdict: verdict,
  });
  if (closed.error) fail("screening_appeal_close_core", closed.error.message);
  return verdict;
}
