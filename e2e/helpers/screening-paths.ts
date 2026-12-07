import { destroyCountry, scratchCountryCode, seedCountry } from "./countries";
import { doorAnswer } from "./door-answer";
import { asPerson, type RestCaller } from "./door-callers";
import { seedListingRow } from "./listing-seed";
import { destroyLocation, seedScratchChain } from "./locations";
import {
  destroyCategoryBranch,
  destroyListingsOf,
  leaseSeller,
  RUN,
  rand,
  seedCategoryBranch,
} from "./posting";
import { SCRATCH_PREFIXES } from "./scratch";
import {
  homeIn,
  pipelineMove,
  reapRoles,
  type PipelineMarket,
  type Reviewer,
} from "./screening-moves";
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
 *
 * CURSOR STAGE 2 B1 (DEC-567, DEC-584) — THE SCREENING FIXTURES, MADE ONE WAY. At the foot of this
 * file: a scratch seller with a place (`scratchSeller`), a scratch ad of it (`seedAd`), the ad the
 * worker held (`heldAd`), the ad it refused (`refusedAd`) and the refused ad's appeal waiting for a
 * person (`asked`). Each takes the caller's `ScreeningReap` and puts what it makes into it BEFORE the
 * step that can fail, so the caller's `afterEach` (`reapScreening`, the spec's own order) removes
 * a fixture a later step left half made. A step that fails throws with its name (`fail`); the
 * door assertions a test makes on its way stay in the test.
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

/**
 * What a test's screening fixtures leave to remove: the sellers whose ads go, the markets (each with
 * its switch), the scratch roles, the places and the category branches a seller stands on.
 */
export type ScreeningReap = {
  sellers: string[];
  markets: PipelineMarket[];
  roles: string[];
  regions: string[];
  branches: string[][];
};

/** An empty collector, one per test file (the caller's `afterEach` empties it by `reapScreening`). */
export function screeningReap(): ScreeningReap {
  return { sellers: [], markets: [], roles: [], regions: [], branches: [] };
}

/**
 * Removes everything a collector holds, in this order: the sellers' ads; the markets (each one's
 * switch first, after the ads homed in it); the roles; the places; the category branches.
 */
export async function reapScreening(reap: ScreeningReap): Promise<void> {
  for (const sellerId of reap.sellers.splice(0)) await destroyListingsOf(sellerId);
  for (const market of reap.markets.splice(0)) await market.remove();
  await reapRoles(reap.roles);
  for (const slug of reap.regions.splice(0)) await destroyLocation(slug);
  for (const branch of reap.branches.splice(0)) await destroyCategoryBranch(branch);
}

/** Puts `item` in the list once: a fixture that is handed a seller or a market the caller made. */
function keep<T>(list: T[], item: T): void {
  if (!list.includes(item)) list.push(item);
}

/** A seller with the category branch and the place its ads stand on; all of it is the collector's. */
export async function withPlace<T extends { id: string }>(reap: ScreeningReap, seller: T) {
  keep(reap.sellers, seller.id);
  const { parent, leaf } = await seedCategoryBranch();
  reap.branches.push([String(parent.slug), String(leaf.slug)]);
  const chain = await seedScratchChain("ET");
  reap.regions.push(String(chain.region.slug));
  return { ...seller, leafId: String(leaf.id), cityId: String(chain.city.id) };
}

/** A scratch seller with a public name, its own category branch and its own place (a pooled lease). */
export async function scratchSeller(reap: ScreeningReap) {
  return withPlace(reap, await leaseSeller({ alias: true, named: true }));
}

/** The same seller on a fresh account, not a pooled lease: a test leases at most two (EL-4). */
export async function scratchFreshSeller(reap: ScreeningReap) {
  return withPlace(reap, await freshSeller());
}

export type ScreeningSeller = Awaited<ReturnType<typeof scratchSeller>>;

/**
 * A scratch ad of the seller in `status`, with its place; extra columns ride in `more`. It is the
 * seller's, and the seller is the collector's: the seller's ads go first.
 */
export async function seedAd(
  reap: ScreeningReap,
  seller: ScreeningSeller,
  status: string,
  more: Record<string, unknown> = {},
): Promise<string> {
  keep(reap.sellers, seller.id);
  const live = status === "active";
  const published = new Date(Date.now() - 20 * 86_400_000).toISOString();
  const row = await seedListingRow(
    {
      category_id: seller.leafId,
      seller_id: seller.id,
      location_id: seller.cityId,
      home_country_code: "ET",
      title: `E2E screening ${RUN.replace(/[0-9]/g, "x")} ${rand().replace(/[0-9]/g, "q")}`,
      description: "e2e scratch listing for the screening pipeline",
      attributes: {},
      price_mode: "fixed",
      price_amount: 100,
      price_currency: "ETB",
      price_period: "once",
      price_set_at: published,
      contact_pref: { messages: true },
      status,
      // No level word (CF-LEVEL-1): the one seeder gives the ad the baseline level (`regular` today).
      published_at: live ? published : null,
      published_first_at: live ? published : null,
      expires_at: live ? new Date(Date.now() + 10 * 86_400_000).toISOString() : null,
      ...more,
    },
    { tag: "scp", beyondFreeSlots: "level" },
  );
  const located = await adminClient()
    .from("listing_locations")
    .insert({ listing_id: row.id, location_id: seller.cityId, position: 1 });
  if (located.error) fail("giving the ad its coverage", located.error.message);
  return String(row.id);
}

/** An ad of the seller, homed in the market, that the worker held (the severe code is a real one: a read-only row). */
export async function heldAd(
  reap: ScreeningReap,
  seller: ScreeningSeller,
  market: PipelineMarket,
): Promise<string> {
  keep(reap.markets, market);
  const ad = await seedAd(reap, seller, "screening");
  await homeIn(ad, market);
  const moved = await pipelineMove(ad, "hold");
  if (!moved.applied)
    fail("the hold", `not applied (${moved.error ?? moved.reason ?? "no reason"})`);
  return ad;
}

/** An ad of the seller, homed in the market, that the worker refused (on the codes, when there are any). */
export async function refusedAd(
  reap: ScreeningReap,
  seller: ScreeningSeller,
  market: PipelineMarket,
  flagged: ReadonlyArray<{ code: string; box: string }> = [],
): Promise<string> {
  keep(reap.markets, market);
  const ad = await seedAd(reap, seller, "screening");
  await homeIn(ad, market);
  const moved = await pipelineMove(ad, "refuse", flagged);
  if (!moved.applied)
    fail("the refusal", `not applied (${moved.error ?? moved.reason ?? "no reason"})`);
  return ad;
}

/** The sentence a fixture's seller appeals with. */
export const APPEAL_SENTENCE = "e2e scratch sentence";

/**
 * A refused ad whose first appeal the second AI upheld, and the seller's ask: the level-2 row, waiting
 * for a person. Answers the seller's caller, the ad and both appeals' ids. The door refusals a test
 * asserts on the way (`appealNotSettled`, `notYourAppeal`, `appealNotForPerson`, `alreadyAsked`) are
 * the test's: here each door must say yes, and a refusal throws naming the door.
 */
export async function asked(
  reap: ScreeningReap,
  seller: ScreeningSeller,
  market: PipelineMarket,
  flagged: ReadonlyArray<{ code: string; box: string }>,
): Promise<{ me: RestCaller; ad: string; first: string; level2: string }> {
  const me = await asPerson(seller);
  const ad = await refusedAd(reap, seller, market, flagged);
  doorAnswer(
    await me.rpc("appeal_listing", { p_listing: ad, p_sentence: APPEAL_SENTENCE }),
    "appeal_listing",
  );
  const first = (await appealsOf(ad)).find((row) => row.level === 1);
  if (first === undefined) fail("the seller's first appeal", "no level-1 appeal on the ad");
  await plantUpheldAnswer(ad, String(first.id));
  const ask = doorAnswer(
    await me.rpc("appeal_to_person", { p_appeal: first.id }),
    "appeal_to_person",
  );
  if (ask["level"] !== 2) fail("appeal_to_person", `answered level ${String(ask["level"])}, not 2`);
  const second = (await appealsOf(ad)).find((row) => row.level === 2);
  if (second === undefined) fail("the seller's ask", "no level-2 appeal on the ad");
  return { me, ad, first: String(first.id), level2: String(second.id) };
}

/**
 * Pull request B, part 2 — what the screening specs read of an ad: its jobs, oldest first; its verdicts,
 * oldest first; and the columns of its row the pipeline and the pin door may move.
 */
export async function jobsOf(listingId: string) {
  const { data, error } = await adminClient()
    .from("screening_jobs")
    .select("id, state, stage, outcome, fingerprint")
    .eq("item_id", listingId)
    .order("created_at", { ascending: true });
  if (error) fail("reading the ad's jobs", error.message);
  return data ?? [];
}

export async function verdictsOf(listingId: string) {
  const { data, error } = await adminClient()
    .from("screening_verdicts")
    .select("id, pass, decision, fingerprint, rules_version, codes")
    .eq("item_id", listingId)
    .order("created_at", { ascending: true });
  if (error) fail("reading the ad's verdicts", error.message);
  return data ?? [];
}

export async function listingRow(listingId: string) {
  const { data, error } = await adminClient()
    .from("listings")
    .select("status, street_address, directions, pin_lat, pin_lng, updated_at")
    .eq("id", listingId)
    .single();
  if (error) fail("reading the ad's row", error.message);
  return data;
}
