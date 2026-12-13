import { photoRowsOf, reasons, uploadPhoto } from "./helpers/photos";
import { type Page } from "@playwright/test";

import { en } from "../src/i18n/locales/en";
import { expect, test } from "./fixtures";

import {
  activeCityOf,
  bearerOf,
  completeDraft,
  destroyListingsOf,
  destroyPostableCategory,
  leaseSeller,
  postRoute,
  rand,
  seedPostableCategory,
  statusOf,
} from "./helpers/posting";
import { anonRpc } from "./helpers/session";
import { asAnonymous, asPerson } from "./helpers/door-callers";
import { gotoReady, signInViaSession, signInJobSuperAdmin, signOutViaUi } from "./helpers/ui";
import { listingPath } from "../src/features/ad-page/address";
import { adminClient, leaseUser } from "./helpers/users";
import { levelAboveBaseline, updateListingRow } from "./helpers/listing-seed";
import { doorAnswer } from "./helpers/door-answer";
import { destroyLegalChain, seedLegalDocument, seedLegalVersion } from "./helpers/legal-scratch";
import { destroyCountry, scratchCountryCode, seedCountry } from "./helpers/countries";
import { SCRATCH_KEY } from "./helpers/scratch";
import { errorText } from "../src/lib/error-text";

/**
 * Bundle 22 (Stage 1), turn 4 — THE PUBLISHING STATEMENT AND ITS CERTIFICATION (LG-15..LG-18, LGC-1..LGC-3).
 *
 * A statement for a listing is a scratch document of kind e2e-pub-<the listing id without dashes>; an owed
 * acceptance is a scratch document of kind e2e-acc-<the listing id without dashes>. Neither exists on
 * production, and no test creates a document of a real kind (G27). Every row is found by its own id (G28);
 * cleanup in afterEach: certifications, acceptances, versions, documents, then the seller's listings and the
 * scratch category (J3). At most two leased accounts a test (DEC-174).
 */

type Row = Record<string, unknown>;
const DRAFT = "/api/listings/draft";
const PUBLISH = "/api/listings/publish";

const hex = (listingId: string) => listingId.replaceAll("-", "");

/** The rows a test made, removed in afterEach in the brief's order (J3). */
type Scratch = {
  sellers: string[];
  categories: string[];
  listings: string[];
  documents: string[];
  versions: string[];
  reveals: { viewerId: string; listingId: string }[];
  photoListings: { sellerId: string; listingId: string }[];
  /** Scratch package_prices rows (LG-33): removed before the listings they priced. */
  prices: string[];
  /** Scratch markets (LG-15): a country document names a market; removed after its documents. */
  markets: string[];
};
function scratch(): Scratch {
  return {
    sellers: [],
    categories: [],
    listings: [],
    documents: [],
    versions: [],
    reveals: [],
    prices: [],
    photoListings: [],
    markets: [],
  };
}
async function destroy(s: Scratch) {
  const supabase = adminClient();
  for (const reveal of s.reveals) {
    const { error } = await supabase
      .from("contact_reveals")
      .delete()
      .eq("viewer_id", reveal.viewerId)
      .eq("listing_id", reveal.listingId);
    await assertRevealCleanup(error);
  }
  const failures: string[] = [];
  const step = (label: string, error: { message: string } | null) => {
    if (error) failures.push(`${label}: ${error.message}`);
  };
  for (const photo of s.photoListings) {
    const bucket = supabase.storage.from("listing-photos");
    const prefix = `default/${photo.sellerId}/${photo.listingId}`;
    const dirs = await bucket.list(prefix, { limit: 100 });
    step("photo directories", dirs.error);
    const keys: string[] = [];
    for (const dir of dirs.data ?? []) {
      const files = await bucket.list(`${prefix}/${dir.name}`, { limit: 100 });
      step("photo objects", files.error);
      for (const file of files.data ?? []) keys.push(`${prefix}/${dir.name}/${file.name}`);
    }
    if (keys.length) step("photo objects removed", (await bucket.remove(keys)).error);
  }
  if (s.prices.length > 0)
    step("prices", (await supabase.from("package_prices").delete().in("id", s.prices)).error);
  if (s.listings.length > 0)
    step(
      "certifications",
      (await supabase.from("listing_certifications").delete().in("listing_id", s.listings)).error,
    );
  try {
    await destroyLegalChain("certify", { documentIds: s.documents, versionIds: s.versions });
  } catch (error) {
    failures.push(errorText(error));
  }
  // The documents are gone, so the markets they named can go (J3: destroyCountry throws on failure).
  for (const code of s.markets) {
    try {
      await destroyCountry(code);
    } catch (error) {
      failures.push(errorText(error));
    }
  }
  for (const seller of s.sellers) await destroyListingsOf(seller);
  for (const slug of s.categories) await destroyPostableCategory(slug);
  if (failures.length > 0) throw new Error(`[e2e:certify] cleanup failed: ${failures.join("; ")}`);
}

/** A scratch document of `kind` with its v1 in force (the service client's direct write, J3). */
async function seedDocument(s: Scratch, kind: string, country: string | null, body: string) {
  const documentId = await seedLegalDocument("certify", kind, country);
  s.documents.push(documentId);
  const version = await seedLegalVersion("certify", {
    document_id: documentId,
    version: 1,
    status: "published",
    label: `e2e ${rand()}`,
    body_en: body,
    body_am: body,
    changelog: "first version",
    material: false,
    effective_at: new Date(Date.now() - 60_000).toISOString(),
    published_at: new Date(Date.now() - 60_000).toISOString(),
    settings_snapshot: {},
  });
  s.versions.push(version.id);
  return { id: version.id, label: version.label };
}

async function assertRevealCleanup(error: { message: string } | null) {
  if (error) throw new Error(`[e2e:certify] reveal cleanup: ${error.message}`);
}

/**
 * A scratch market for a country document that is not the ad's (LG-15): `legal_documents` is keyed to
 * `markets` (cursor bundle C2b, Part B), so a real country that is no market there cannot name one.
 */
async function scratchMarketCode(s: Scratch): Promise<string> {
  const code = await scratchCountryCode();
  await seedCountry(code);
  s.markets.push(code);
  return code;
}

/** LG-21 — a new in-force version of this test's own document. */
async function seedSecondVersion(s: Scratch, documentId: string, body: string) {
  const version = await seedLegalVersion("certify", {
    document_id: documentId,
    version: 2,
    status: "published",
    label: `e2e ${rand()}`,
    body_en: body,
    body_am: body,
    changelog: "second version",
    material: false,
    effective_at: new Date(Date.now() - 60_000).toISOString(),
    published_at: new Date(Date.now() - 60_000).toISOString(),
    settings_snapshot: {},
  });
  s.versions.push(version.id);
  return version.id;
}

/** A named, ET-confirmed seller signed in on the page, with a scratch category. */
async function sellerOnPage(page: Page, s: Scratch) {
  const seller = await leaseSeller({ named: true, alias: true });
  s.sellers.push(seller.id);
  for (const glob of ["**/api/listings/**", "**/api/geo"]) {
    await page.route(glob, async (route) => {
      await route.continue({ headers: { ...route.request().headers(), "cf-ipcountry": "ET" } });
    });
  }
  await signInViaSession(page, seller.email, seller.password);
  await gotoReady(page, "/");
  const category = await seedPostableCategory();
  s.categories.push(category.slug);
  const city = await activeCityOf("ET");
  return { seller, categoryId: category.id as string, cityId: city.id as string };
}

/** A complete step-8 draft of the seller, through the draft route. */
async function draftOf(page: Page, s: Scratch, categoryId: string, cityId: string) {
  const token = await bearerOf(page);
  const draft = await postRoute(
    page,
    DRAFT,
    completeDraft({ categoryId, cityId, title: `e2e certify ${rand()}` }),
    { token, country: "ET" },
  );
  expect(draft.payload["ok"], `draft refused: ${JSON.stringify(draft.payload)}`).toBe(true);
  const listingId = String(draft.payload["listing_id"] ?? "");
  expect(listingId, "no draft id").not.toBe("");
  s.listings.push(listingId);
  return listingId;
}

async function certificationsOf(listingId: string): Promise<Row[]> {
  const { data, error } = await adminClient()
    .from("listing_certifications")
    .select("action, version_ids, countries, language, home_country_code, user_id")
    .eq("listing_id", listingId)
    .order("certified_at", { ascending: true });
  if (error) throw new Error(`[e2e:certify] reading certifications: ${error.message}`);
  return (data ?? []) as Row[];
}

/** The service client moves a listing to a state the seller doors start from (J3: its own rows only). */
async function makeState(listingId: string, status: "active" | "expired") {
  const day = 24 * 60 * 60 * 1000;
  await updateListingRow(
    listingId,
    status === "active"
      ? {
          status,
          published_at: new Date(Date.now() - day).toISOString(),
          expires_at: new Date(Date.now() + 10 * day).toISOString(),
        }
      : {
          status,
          published_at: new Date(Date.now() - 40 * day).toISOString(),
          expires_at: new Date(Date.now() - day).toISOString(),
        },
    { tag: "certify" },
  );
}

async function renewAllowed(): Promise<void> {
  const { data, error } = await adminClient()
    .from("listing_policy")
    .select("renew_allowed")
    .maybeSingle();
  if (error) throw new Error(`[e2e:certify] reading the renew setting: ${error.message}`);
  if ((data as Row | null)?.["renew_allowed"] !== true)
    throw new Error("staging's renew setting is off — this test never writes it");
}

const sorted = (ids: unknown) => [...((ids as string[]) ?? [])].sort();

/** Complete row truth, including order/stamps and revisions, not a displayed summary. */
async function guardedTruth(listingId: string) {
  const client = adminClient();
  const listing = await client.from("listings").select("*").eq("id", listingId).single();
  const photos = await client
    .from("listing_photos")
    .select("*")
    .eq("listing_id", listingId)
    .order("id");
  const revisions = await client
    .from("listing_revisions")
    .select("*")
    .eq("listing_id", listingId)
    .order("id");
  if (listing.error || photos.error || revisions.error || !listing.data)
    throw new Error(
      `[e2e:certify] guarded truth: ${listing.error?.message ?? photos.error?.message ?? revisions.error?.message}`,
    );
  return { listing: listing.data, photos: photos.data ?? [], revisions: revisions.data ?? [] };
}

/**
 * The levels' rank table and the feed queue's rows for one ad (P-2 (a): a refused door leaves both
 * as they were). The ranks are keyed to the real levels: LG-33 makes no level of its own, and
 * other tests' scratch levels, added and removed while it runs, are left out (INC-1136).
 */
async function rankTruth(listingId: string) {
  const client = adminClient();
  const ranks = await client.from("level_ranks").select("key, feed_rank").order("key");
  const queued = await client
    .from("feed_reindex_queue")
    .select("listing_id")
    .eq("listing_id", listingId);
  if (ranks.error || queued.error)
    throw new Error(`[e2e:certify] rank truth: ${ranks.error?.message ?? queued.error?.message}`);
  return {
    ranks: (ranks.data ?? []).filter((row) => !SCRATCH_KEY.test(row.key)),
    queued: queued.data ?? [],
  };
}

/**
 * LG-33's prices: the seeded self-serve level above the ad's level and the seeded self-serve reach
 * above the ad's market's included reach, each priced for the ad's country by a scratch
 * package_prices row (J3; removed in afterEach), so set_listing_level / set_listing_reach pass
 * every check before their write. Real catalogue rows are read, never changed.
 */
async function offeredAbove(s: Scratch, listingId: string) {
  const client = adminClient();
  const ad = await client
    .from("listings")
    .select("tier, price_currency, locations!inner(country_code)")
    .eq("id", listingId)
    .single();
  if (ad.error || !ad.data) throw new Error(`[e2e:certify] ad read: ${ad.error?.message}`);
  const row = ad.data as unknown as {
    tier: string;
    price_currency: string;
    locations: { country_code: string };
  };
  const country = row.locations.country_code;
  const market = await client
    .from("market_settings")
    .select("country_code, included_reach")
    .or(`country_code.eq.${country},country_code.is.null`);
  if (market.error) throw new Error(`[e2e:certify] market read: ${market.error.message}`);
  const included =
    (market.data ?? []).find((m) => m["country_code"] === country)?.["included_reach"] ??
    (market.data ?? []).find((m) => m["country_code"] === null)?.["included_reach"];
  if (typeof included !== "string") throw new Error("[e2e:certify] no market row");
  const sortOf = async (key: string) => {
    const { data, error } = await client
      .from("listing_packages")
      .select("sort")
      .eq("key", key)
      .single();
    if (error || !data) throw new Error(`[e2e:certify] package ${key}: ${error?.message}`);
    return data["sort"] as number;
  };
  const above = async (kind: "level" | "reach", sort: number) => {
    const { data, error } = await client
      .from("listing_packages")
      .select("key")
      .eq("kind", kind)
      .eq("enabled", true)
      .eq("self_serve", true)
      .gt("sort", sort)
      .order("sort")
      .limit(1);
    if (error || !data?.[0]) throw new Error(`[e2e:certify] no ${kind} above ${sort}`);
    return data[0]["key"] as string;
  };
  const level = await above("level", await sortOf(row.tier));
  const reach = await above("reach", await sortOf(included));
  const priced = await client
    .from("package_prices")
    .insert(
      [level, reach].map((key) => ({
        package_key: key,
        country_code: country,
        amount: 0,
        currency: row.price_currency,
        credit_cost: 0,
        valid_from: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      })),
    )
    .select("id");
  if (priced.error) throw new Error(`[e2e:certify] price seed: ${priced.error.message}`);
  for (const price of priced.data ?? []) s.prices.push(price["id"] as string);
  return { level, reach };
}

/** Photos are uploaded while draft; all storage objects remain tracked after a row is removed. */
async function twoPhotos(page: Page, s: Scratch, sellerId: string, listingId: string) {
  s.photoListings.push({ sellerId, listingId });
  const token = await bearerOf(page);
  for (let i = 0; i < 2; i++) {
    const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
    expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
  }
  const photos = await photoRowsOf(listingId);
  expect(photos).toHaveLength(2);
  const first = photos[0];
  const second = photos[1];
  if (!first || !second) throw new Error("[e2e:certify] two photos missing");
  return { first: first.id, second: second.id };
}

// F1-1 (DEC-335): set_listing_price is retired; a price changes through edit_my_listing's keys.
const priceArgs = (listingId: string, amount: number) => ({
  p_listing_id: listingId,
  p_changes: {
    price_mode: "fixed",
    price_amount: amount,
    price_currency: "ETB",
    price_period: "once",
  },
});
const pinArgs = (listingId: string) => ({
  p_listing_id: listingId,
  p_lat: 9.012345,
  p_lng: 38.765432,
  p_precision: "exact",
  p_street: "e2e scratch street",
  p_zoom: 15,
  p_directions: "e2e scratch gate",
});

test.describe("Legal certification", () => {
  let s: Scratch;
  test.beforeEach(() => {
    s = scratch();
  });
  test.afterEach(async () => {
    await destroy(s);
  });

  test("LG-15 my_listing_certification lists the statements for all countries and the ad's countries, never another country's; another seller is refused", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const kind = `e2e-pub-${hex(listingId)}`;
    const global = await seedDocument(s, kind, null, "Global statement");
    const et = await seedDocument(s, kind, "ET", "Ethiopia statement");
    await seedDocument(s, kind, await scratchMarketCode(s), "Another country statement");

    const me = await asPerson(seller);
    const answer = await me.rpc("my_listing_certification", { p_listing_id: listingId });
    expect(answer.error).toBeNull();
    const body = answer.data as { statements: Row[]; acceptance_pending: boolean };
    expect(body.statements.map((row) => row["version_id"])).toEqual([global.id, et.id]);
    expect(body.statements.map((row) => row["country_code"])).toEqual([null, "ET"]);
    expect(body.acceptance_pending).toBe(false);

    const other = await leaseSeller();
    s.sellers.push(other.id);
    const refused = await (
      await asPerson(other)
    ).rpc("my_listing_certification", {
      p_listing_id: listingId,
    });
    // F1-7a — the reader is on the gate: another seller's ad is the code `notYourListing`.
    expect(refused.error).toContain("notYourListing");
  });

  test("LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const kind = `e2e-pub-${hex(listingId)}`;
    const global = await seedDocument(s, kind, null, "Global statement");
    const et = await seedDocument(s, kind, "ET", "Ethiopia statement");
    const me = await asPerson(seller);

    const bare = await me.rpc("publish_listing", { p_listing_id: listingId });
    expect(bare.error).toContain("certificationRequired");
    expect(await statusOf(listingId)).toBe("draft");

    const missing = await me.rpc("publish_listing", {
      p_listing_id: listingId,
      p_certified: [global.id],
      p_language: "en",
    });
    expect(missing.error).toContain("certificationRequired");
    expect(await statusOf(listingId)).toBe("draft");

    const ok = await me.rpc("publish_listing", {
      p_listing_id: listingId,
      p_certified: [et.id, global.id],
      p_language: "en",
    });
    expect(doorAnswer(ok, "publish_listing")["status"]).toBe("screening");
    const rows = await certificationsOf(listingId);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.["action"]).toBe("publish");
    expect(sorted(rows[0]?.["version_ids"])).toEqual([global.id, et.id].sort());
    expect(rows[0]?.["countries"]).toEqual(["ET"]);
    expect(rows[0]?.["language"]).toBe("en");
    expect(rows[0]?.["home_country_code"]).toBe("ET");
    expect(rows[0]?.["user_id"]).toBe(seller.id);

    const plain = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    const published = await postRoute(
      page,
      PUBLISH,
      { listingId: plain },
      { token, country: "ET" },
    );
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    expect(await certificationsOf(plain)).toHaveLength(0);
  });

  test("LG-17 an owed acceptance refuses a certified publish until it is accepted", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const statement = await seedDocument(s, `e2e-pub-${hex(listingId)}`, null, "Statement");
    const owed = await seedDocument(s, `e2e-acc-${hex(listingId)}`, null, "Terms to accept");
    const me = await asPerson(seller);
    const args = { p_listing_id: listingId, p_certified: [statement.id], p_language: "en" };

    const refused = await me.rpc("publish_listing", args);
    expect(refused.error).toContain("acceptanceRequired");
    expect(await statusOf(listingId)).toBe("draft");

    const accepted = await me.rpc("accept_legal", {
      p_version_ids: [owed.id],
      p_language: "en",
      p_adult: true,
    });
    expect(accepted.error, JSON.stringify(accepted)).toBeNull();
    const ok = await me.rpc("publish_listing", args);
    doorAnswer(ok, "publish_listing");
    expect(await statusOf(listingId)).toBe("screening");
  });

  test("LG-18 edit_my_listing and renew_listing refuse without the certification and record it with it", async ({
    page,
  }) => {
    await renewAllowed();
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const me = await asPerson(seller);

    const live = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    const first = await postRoute(page, PUBLISH, { listingId: live }, { token, country: "ET" });
    expect(first.payload["status"], JSON.stringify(first.payload)).toBe("screening");
    await makeState(live, "active");
    const liveStatement = await seedDocument(s, `e2e-pub-${hex(live)}`, null, "Statement");
    const changes = { title: `e2e certify edited ${rand()}` };
    const bareEdit = await me.rpc("edit_my_listing", { p_listing_id: live, p_changes: changes });
    expect(bareEdit.error).toContain("certificationRequired");
    const edited = await me.rpc("edit_my_listing", {
      p_listing_id: live,
      p_changes: changes,
      p_certified: [liveStatement.id],
      p_language: "en",
    });
    expect(edited.error, JSON.stringify(edited)).toBeNull();
    expect((edited.data as Row)["ok"]).toBe(true);
    expect((await certificationsOf(live)).map((row) => row["action"])).toEqual(["edit"]);

    const old = await draftOf(page, s, categoryId, cityId);
    const second = await postRoute(page, PUBLISH, { listingId: old }, { token, country: "ET" });
    expect(second.payload["status"], JSON.stringify(second.payload)).toBe("screening");
    await makeState(old, "expired");
    const oldStatement = await seedDocument(s, `e2e-pub-${hex(old)}`, null, "Statement");
    const bareRenew = await me.rpc("renew_listing", { p_listing_id: old });
    expect(bareRenew.error).toContain("certificationRequired");
    expect(await statusOf(old)).toBe("expired");
    const renewed = await me.rpc("renew_listing", {
      p_listing_id: old,
      p_certified: [oldStatement.id],
      p_language: "en",
    });
    expect(renewed.error, JSON.stringify(renewed)).toBeNull();
    expect((renewed.data as Row)["ok"]).toBe(true);
    expect((await certificationsOf(old)).map((row) => row["action"])).toEqual(["renew"]);
  });

  test("LGC-1 the review step shows the statement as a link with one tick, Publish is closed until it; a draft with no statement shows today's line", async ({
    page,
  }) => {
    const { categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const statementText = `Statement ${rand()}`;
    const global = await seedDocument(s, `e2e-pub-${hex(listingId)}`, null, statementText);

    await gotoReady(page, `/post/${listingId}`);
    const block = page.getByTestId("certify-block");
    await expect(block).toBeVisible({ timeout: 20_000 });
    // D235: one inline link carries every applying statement, not a link per statement.
    await expect(block).not.toContainText(statementText);
    const links = block.getByTestId("agree-link");
    await expect(links).toHaveCount(1);
    await expect(links.nth(0)).toHaveAttribute("href", "/legal/publishing");
    await expect(links.nth(0)).toHaveAttribute("data-role", "publishing");
    await expect(links.nth(0)).toHaveText("publishing statement");
    // Add a country statement before the certification: the same single link now carries both.
    const country = await seedDocument(
      s,
      `e2e-pub-${hex(listingId)}`,
      "ET",
      `Country ${statementText}`,
    );
    await gotoReady(page, `/post/${listingId}`);
    await expect(links).toHaveCount(1);
    await expect(links.nth(0)).toHaveAttribute("href", "/legal/publishing?country=ET");
    await expect(page.getByTestId("post-publish-statement")).toHaveCount(0);
    const publish = page.getByTestId("post-publish");
    // D231: drawn closed, never disabled; a tap refuses at the tick and sends nothing.
    await expect(publish).toBeEnabled();
    await expect(publish).toHaveAttribute("data-closed", "1");
    await publish.click();
    await expect(page.getByTestId("certify-tick")).toHaveAttribute("aria-invalid", "true");
    await expect(block.getByTestId("agree-message")).toHaveText(en["legal.agree.required"]);
    await expect(block.getByTestId("agree-to-document")).toHaveAttribute("data-refused", "1");
    expect(await statusOf(listingId), "LGC-1: a closed Publish published").toBe("draft");
    expect(await certificationsOf(listingId), "LGC-1: a closed Publish certified").toEqual([]);
    await page.getByTestId("certify-tick").click();
    await expect(publish).not.toHaveAttribute("data-closed", "1");
    await publish.click();
    await expect(page.getByTestId("post-in-review")).toBeVisible({ timeout: 20_000 });
    await expect.poll(async () => (await certificationsOf(listingId)).length).toBe(1);
    const certified = await certificationsOf(listingId);
    expect(certified[0]?.version_ids).toEqual(expect.arrayContaining([global.id, country.id]));
    expect(certified[0]?.version_ids).toHaveLength(2);

    const plain = await draftOf(page, s, categoryId, cityId);
    await gotoReady(page, `/post/${plain}`);
    await expect(page.getByTestId("post-publish-statement")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("post-publish")).toBeEnabled();
    await expect(page.getByTestId("certify-block")).toHaveCount(0);
  });

  test("LGC-2 Renew in My listings shows the statement; confirm waits for the tick and records the renewal", async ({
    page,
  }) => {
    await renewAllowed();
    const { categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    const published = await postRoute(page, PUBLISH, { listingId }, { token, country: "ET" });
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    await makeState(listingId, "expired");
    await seedDocument(s, `e2e-pub-${hex(listingId)}`, null, `Statement ${rand()}`);

    await gotoReady(page, `/my-listings/${listingId}`);
    await page.getByTestId("my-listing-action-renew").click();
    const dialog = page.getByTestId("certify-confirm");
    await expect(dialog).toBeVisible({ timeout: 20_000 });
    await expect(dialog.getByTestId("certify-block")).toBeVisible();
    const yes = dialog.getByTestId("certify-confirm-yes");
    // Turn 32 (D231): Yes is drawn closed; a tap refuses at the tick and renews nothing.
    await expect(yes).toBeEnabled();
    await expect(yes).toHaveAttribute("data-closed", "1");
    await yes.click();
    await expect(dialog.getByTestId("certify-tick")).toHaveAttribute("aria-invalid", "true");
    await expect(dialog.getByTestId("agree-message")).toHaveText(en["legal.agree.required"]);
    expect(await statusOf(listingId), "LGC-2: a closed Yes renewed").toBe("expired");
    await dialog.getByTestId("certify-tick").click();
    await expect(yes).not.toHaveAttribute("data-closed", "1");
    await yes.click();
    await expect.poll(() => statusOf(listingId), { timeout: 20_000 }).toBe("active");
    expect((await certificationsOf(listingId)).map((row) => row["action"])).toEqual(["renew"]);
  });

  test("LGC-3 the staff card lists an ad's certification with the statement's name; an ad with none says so", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const certified = await draftOf(page, s, categoryId, cityId);
    const statement = await seedDocument(s, `e2e-pub-${hex(certified)}`, null, "Statement");
    const plain = await draftOf(page, s, categoryId, cityId);
    const me = await asPerson(seller);
    const ok = await me.rpc("publish_listing", {
      p_listing_id: certified,
      p_certified: [statement.id],
      p_language: "en",
    });
    doorAnswer(ok, "publish_listing");
    const token = await bearerOf(page);
    const second = await postRoute(page, PUBLISH, { listingId: plain }, { token, country: "ET" });
    expect(second.payload["status"], JSON.stringify(second.payload)).toBe("screening");

    await page.context().clearCookies();
    await signInJobSuperAdmin(page);
    await gotoReady(page, `/admin/listings/${certified}`);
    await expect(page.getByTestId("listing-certification")).toHaveCount(1, { timeout: 20_000 });
    const row = page.locator('[data-testid="listing-certification"][data-action="publish"]');
    await expect(row).toHaveCount(1);
    await expect(row).toContainText(statement.label);

    await gotoReady(page, `/admin/listings/${plain}`);
    await expect(page.getByTestId("listing-certifications-none")).toBeVisible({
      timeout: 20_000,
    });
  });

  test("LGC-4 bulk Renew renews the ads no statement applies to and names the one that needs it; nothing is certified", async ({
    page,
  }) => {
    const width = page.viewportSize()?.width ?? 0;
    test.skip(width < 768, "ticks exist from 768 only (D128)");
    await renewAllowed();
    const { categoryId, cityId } = await sellerOnPage(page, s);
    const a = await draftOf(page, s, categoryId, cityId);
    const b = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    for (const listingId of [a, b]) {
      const published = await postRoute(page, PUBLISH, { listingId }, { token, country: "ET" });
      expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
      await makeState(listingId, "expired");
    }
    const { data: stored, error } = await adminClient()
      .from("listings")
      .select("title")
      .eq("id", a)
      .single();
    if (error || !stored) throw new Error(`[e2e:certify] reading A's title: ${error?.message}`);
    const titleA = String((stored as Row)["title"]);
    await seedDocument(s, `e2e-pub-${hex(a)}`, null, `Statement ${rand()}`);

    await gotoReady(page, "/my-listings");
    await page.getByTestId("my-listings-group-closed").click();
    for (const id of [a, b]) {
      const tick = page.getByTestId(
        width >= 1280 ? `my-listing-${id}-select-cell` : `my-listing-${id}-select`,
      );
      await expect(tick).toBeVisible({ timeout: 15_000 });
      await tick.click();
    }
    await page.getByTestId("data-table-selection").getByTestId("my-listings-bulk-renew").click();
    await page.getByTestId("my-listings-confirm-yes").click();
    const expected = `${en["myListings.bulk.done"].replace("{count}", "1")} ${en[
      "myListings.bulk.needsStatement"
    ].replace("{titles}", titleA)}`;
    await expect(page.getByTestId("my-listings-notice")).toHaveText(expected, {
      timeout: 20_000,
    });
    await expect.poll(() => statusOf(b), { timeout: 20_000 }).toBe("active");
    await expect.poll(() => statusOf(a), { timeout: 20_000 }).toBe("expired");
    expect(await certificationsOf(a)).toHaveLength(0);
    expect(await certificationsOf(b)).toHaveLength(0);
  });
  test("LG-19 a photo added to a published ad needs the certification; a draft's photo does not", async ({
    page,
  }) => {
    const { categoryId, cityId } = await sellerOnPage(page, s);
    const a = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    const published = await postRoute(page, PUBLISH, { listingId: a }, { token, country: "ET" });
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    await makeState(a, "active");
    const statement = await seedDocument(s, `e2e-pub-${hex(a)}`, null, "Statement");
    const bare = await uploadPhoto(page, { listingId: a, token, cover: { name: "gps.jpg" } });
    expect(bare.status).toBe(409);
    expect(reasons(bare.payload)).toEqual([{ field: "legal", reason: "certificationRequired" }]);
    expect(await photoRowsOf(a)).toHaveLength(0);
    const accepted = await uploadPhoto(page, {
      listingId: a,
      token,
      cover: { name: "gps.jpg" },
      certified: [statement.id],
      language: "en",
    });
    expect(accepted.payload["ok"], JSON.stringify(accepted.payload)).toBe(true);
    expect(await photoRowsOf(a)).toHaveLength(1);
    expect((await certificationsOf(a)).map((row) => row["action"])).toEqual(["edit"]);
    const b = await draftOf(page, s, categoryId, cityId);
    await seedDocument(s, `e2e-pub-${hex(b)}`, null, "Draft statement");
    const draftPhoto = await uploadPhoto(page, {
      listingId: b,
      token,
      cover: { name: "gps.jpg" },
    });
    expect(draftPhoto.payload["ok"], JSON.stringify(draftPhoto.payload)).toBe(true);
    expect(await photoRowsOf(b)).toHaveLength(1);
    expect(await certificationsOf(b)).toHaveLength(0);
  });

  test("LG-20 the contact reveal answers acceptanceRequired to a viewer who owes an acceptance; the owner still sees his own", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    const published = await postRoute(page, PUBLISH, { listingId }, { token, country: "ET" });
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    await makeState(listingId, "active");
    const stored = await adminClient()
      .from("listings")
      .update({ contact_pref: { phone: { show: true, value: "+251911000001" } } })
      .eq("id", listingId)
      .select("public_id")
      .single();
    if (stored.error || !stored.data)
      throw new Error(`[e2e:certify] contact seed: ${stored.error?.message}`);
    const args = { p_public_id: String((stored.data as Row)["public_id"]) };
    const buyerPerson = await leaseUser();
    s.reveals.push({ viewerId: buyerPerson.id, listingId });
    const buyer = await asPerson(buyerPerson);
    const first = await buyer.rpc("reveal_listing_contact", args);
    expect(first.error).toBeNull();
    expect((first.data as Row)["ok"]).toBe(true);
    await seedDocument(s, `e2e-acc-${hex(listingId)}`, null, "Terms to accept");
    const refused = await buyer.rpc("reveal_listing_contact", args);
    // F1-5b — the refusal is the shell's code, the transport's error, with no data.
    expect(refused.error).toBe("acceptanceRequired");
    expect(refused.data).toBeNull();
    const owner = await (await asPerson(seller)).rpc("reveal_listing_contact", args);
    expect(owner.error).toBeNull();
    expect((owner.data as Row)["ok"]).toBe(true);
  });

  test("LG-21 the statement is certified once per ad: edits, renewals and photos ask again only for a new version", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const a = await draftOf(page, s, categoryId, cityId);
    const v1 = await seedDocument(s, `e2e-pub-${hex(a)}`, null, "Statement one");
    const documentId = s.documents.at(-1);
    if (!documentId) throw new Error("[e2e:certify] missing scratch document");
    const token = await bearerOf(page);
    const published = await postRoute(
      page,
      PUBLISH,
      { listingId: a, certified: [v1.id], language: "en" },
      { token, country: "ET" },
    );
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    expect((await certificationsOf(a)).map((row) => row["action"])).toEqual(["publish"]);
    await makeState(a, "active");
    const me = await asPerson(seller);
    const read = await me.rpc("my_listing_certification", { p_listing_id: a });
    expect(read.error).toBeNull();
    expect((read.data as { statements: Row[] }).statements).toEqual([]);
    const edited = await me.rpc("edit_my_listing", {
      p_listing_id: a,
      p_changes: { title: `e2e once ${rand()}` },
    });
    expect(edited.error, JSON.stringify(edited)).toBeNull();
    expect((edited.data as Row)["ok"]).toBe(true);
    expect((await certificationsOf(a)).map((row) => row["action"])).toEqual(["publish"]);
    await makeState(a, "active");
    const v2 = await seedSecondVersion(s, documentId, "Statement two");
    const changed = await me.rpc("my_listing_certification", { p_listing_id: a });
    expect(changed.error).toBeNull();
    expect(
      (changed.data as { statements: Row[] }).statements.map((row) => row["version_id"]),
    ).toEqual([v2]);
    const changes = { title: `e2e once changed ${rand()}` };
    const bare = await me.rpc("edit_my_listing", { p_listing_id: a, p_changes: changes });
    expect(bare.error).toContain("certificationRequired");
    const certified = await me.rpc("edit_my_listing", {
      p_listing_id: a,
      p_changes: changes,
      p_certified: [v2],
      p_language: "en",
    });
    expect(certified.error, JSON.stringify(certified)).toBeNull();
    expect((certified.data as Row)["ok"]).toBe(true);
    expect((await certificationsOf(a)).map((row) => row["action"])).toEqual(["publish", "edit"]);
  });

  test("LG-22 the sold ad's shown days are the legal setting: the public read follows sold_cutoff()", async ({
    page,
  }) => {
    const settings = await adminClient()
      .from("legal_settings")
      .select("sold_visible_days")
      .eq("id", true)
      .single();
    if (settings.error || !settings.data)
      throw new Error(`[e2e:certify] sold setting read: ${settings.error?.message}`);
    const days = settings.data.sold_visible_days;
    expect(Number.isInteger(days) && days >= 1 && days <= 365).toBe(true);
    const anonymous = await asAnonymous();
    const anonRead = (fn: string, args: Record<string, unknown> = {}) => anonymous.rpc(fn, args);
    const settingAnswer = await anonRead("sold_visible_days");
    expect(settingAnswer.error).toBeNull();
    expect(settingAnswer.data).toBe(days);
    const { categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    const published = await postRoute(page, PUBLISH, { listingId }, { token, country: "ET" });
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    await makeState(listingId, "active");
    const sold = await updateListingRow(
      listingId,
      { status: "sold", sold_at: new Date(Date.now() - (days - 1) * 86_400_000).toISOString() },
      { tag: "certify", select: "public_id" },
    );
    if (!sold) throw new Error("[e2e:certify] sold row seed: no row");
    const soldPublicId = String(sold["public_id"]);
    const args = { p_public_id: soldPublicId };
    const visible = await anonRead("public_listing", args);
    expect(visible.error).toBeNull();
    expect(visible.data).not.toBeNull();
    expect((visible.data as Row)["public_id"]).toBe(soldPublicId);
    const older = await adminClient()
      .from("listings")
      .update({ sold_at: new Date(Date.now() - (days + 1) * 86_400_000).toISOString() })
      .eq("id", listingId);
    if (older.error) throw new Error(`[e2e:certify] older sold row: ${older.error.message}`);
    const hidden = await anonRead("public_listing", args);
    expect(hidden.error).toBeNull();
    expect(hidden.data).toBeNull();
  });

  test("LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing is written while refused", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    const published = await postRoute(page, PUBLISH, { listingId }, { token, country: "ET" });
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    await makeState(listingId, "active");
    const owed = await seedDocument(s, `e2e-acc-${hex(listingId)}`, null, "Terms to accept");
    const me = await asPerson(seller);
    const read = async () => {
      const listing = await adminClient().from("listings").select("*").eq("id", listingId).single();
      const revisions = await adminClient()
        .from("listing_revisions")
        .select("*")
        .eq("listing_id", listingId)
        .order("id");
      if (listing.error || revisions.error)
        throw new Error(
          `[e2e:certify] edit truth: ${listing.error?.message ?? revisions.error?.message}`,
        );
      return { listing: listing.data, revisions: revisions.data };
    };
    const before = await read();
    const title = `e2e acceptance edited ${rand()}`;
    const args = { p_listing_id: listingId, p_changes: { title } };
    const refused = await me.rpc("edit_my_listing", args);
    expect(refused.error).toContain("acceptanceRequired");
    expect(await read()).toEqual(before);
    const accepted = await me.rpc("accept_legal", {
      p_version_ids: [owed.id],
      p_language: "en",
      p_adult: true,
    });
    expect(accepted.error, JSON.stringify(accepted)).toBeNull();
    const edited = await me.rpc("edit_my_listing", args);
    expect(edited.error, JSON.stringify(edited)).toBeNull();
    expect((edited.data as Row)["ok"]).toBe(true);
    expect((await read()).listing?.title).toBe(title);
  });

  test("LG-26 an owed acceptance refuses renew_listing until it is accepted", async ({ page }) => {
    await renewAllowed();
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    const published = await postRoute(page, PUBLISH, { listingId }, { token, country: "ET" });
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    await makeState(listingId, "expired");
    const owed = await seedDocument(s, `e2e-acc-${hex(listingId)}`, null, "Terms to accept");
    const me = await asPerson(seller);
    const read = async () => {
      const result = await adminClient()
        .from("listings")
        .select("status, expires_at")
        .eq("id", listingId)
        .single();
      if (result.error || !result.data)
        throw new Error(`[e2e:certify] renew truth: ${result.error?.message}`);
      return result.data;
    };
    const before = await read();
    const refused = await me.rpc("renew_listing", { p_listing_id: listingId });
    expect(refused.error).toContain("acceptanceRequired");
    expect(await read()).toEqual(before);
    const accepted = await me.rpc("accept_legal", {
      p_version_ids: [owed.id],
      p_language: "en",
      p_adult: true,
    });
    expect(accepted.error, JSON.stringify(accepted)).toBeNull();
    const renewed = await me.rpc("renew_listing", { p_listing_id: listingId });
    expect(renewed.error, JSON.stringify(renewed)).toBeNull();
    expect((renewed.data as Row)["ok"]).toBe(true);
    const after = await read();
    expect(after.status).toBe("active");
    expect(Date.parse(after.expires_at ?? "")).toBeGreaterThan(Date.now());
  });

  test("LG-27 an owed acceptance refuses a photo added to a published ad; no photo row is written", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    s.photoListings.push({ sellerId: seller.id, listingId });
    const token = await bearerOf(page);
    const published = await postRoute(page, PUBLISH, { listingId }, { token, country: "ET" });
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    await makeState(listingId, "active");
    const owed = await seedDocument(s, `e2e-acc-${hex(listingId)}`, null, "Terms to accept");
    const me = await asPerson(seller);
    const before = await photoRowsOf(listingId);
    const refused = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
    expect(refused.status).toBe(409);
    expect(reasons(refused.payload)).toEqual([{ field: "legal", reason: "acceptanceRequired" }]);
    expect(await photoRowsOf(listingId)).toEqual(before);
    const accepted = await me.rpc("accept_legal", {
      p_version_ids: [owed.id],
      p_language: "en",
      p_adult: true,
    });
    expect(accepted.error, JSON.stringify(accepted)).toBeNull();
    const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
    expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
    expect(await photoRowsOf(listingId)).toHaveLength(before.length + 1);
  });

  test("LG-28 while an acceptance is owed, the table guard refuses the seller's own changes to a live ad and nothing is written", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const me = await asPerson(seller);
    const live = await draftOf(page, s, categoryId, cityId);
    const photos = await twoPhotos(page, s, seller.id, live);
    const publish = await me.rpc("publish_listing", { p_listing_id: live });
    doorAnswer(publish, "publish_listing");
    await makeState(live, "active");
    const owed = await seedDocument(s, `e2e-acc-${hex(live)}`, null, "Terms to accept");
    const before = await guardedTruth(live);
    const calls: { fn: string; args: Record<string, unknown> }[] = [
      { fn: "edit_my_listing", args: priceArgs(live, 90) },
      // INC-1468 — an ad that is not a draft takes no new typed place line (the door refuses it as
      // notEditable); a cleared line is not typed text (DEC-554), so this call sends none.
      {
        fn: "set_listing_pin",
        args: { ...pinArgs(live), p_street: null, p_directions: null },
      },
      { fn: "set_listing_reserved", args: { p_listing_id: live, p_reserved: true } },
      {
        fn: "set_listing_photos_soon",
        args: { p_listing_id: live, p_on: !before.listing.photos_soon },
      },
      { fn: "set_cover_photo", args: { p_listing_id: live, p_photo_id: photos.second } },
      {
        fn: "move_listing_photo",
        args: { p_listing_id: live, p_photo_id: photos.second, p_position: 0 },
      },
      {
        // F1-1 (DEC-335): edit_listing is retired; the words change through the same door.
        fn: "edit_my_listing",
        args: {
          p_listing_id: live,
          p_changes: { title: `E2E edited listing ${rand().replace(/[0-9]/g, "q")}` },
        },
      },
    ];
    for (const call of calls) {
      const refused = await me.rpc(call.fn, call.args);
      expect(refused.error, `${call.fn}: ${JSON.stringify(refused)}`).toContain(
        "acceptanceRequired",
      );
      expect(await guardedTruth(live), call.fn).toEqual(before);
    }
    // F1-1 (DEC-335): relist_listing is retired; the sold ad's relist case leaves with it.
    const closed = await draftOf(page, s, categoryId, cityId);
    const closedPublish = await me.rpc("publish_listing", { p_listing_id: closed });
    doorAnswer(closedPublish, "publish_listing");
    await makeState(closed, "active");
    const close = await me.rpc("transition_listing", {
      p_listing_id: closed,
      p_new_status: "closed",
    });
    expect(close.error, JSON.stringify(close)).toBeNull();
    await seedDocument(s, `e2e-acc-${hex(closed)}`, null, "Terms to accept");
    const closedBefore = await guardedTruth(closed);
    const reopen = await me.rpc("transition_listing", {
      p_listing_id: closed,
      p_new_status: "active",
    });
    expect(reopen.error, JSON.stringify(reopen)).toContain("acceptanceRequired");
    expect(await guardedTruth(closed)).toEqual(closedBefore);
    expect(await statusOf(closed)).toBe("closed");

    const accepted = await me.rpc("accept_legal", {
      p_version_ids: [owed.id],
      p_language: "en",
      p_adult: true,
    });
    expect(accepted.error, JSON.stringify(accepted)).toBeNull();
    const changed = await me.rpc("edit_my_listing", priceArgs(live, 90));
    expect(changed.error, JSON.stringify(changed)).toBeNull();
    expect((await guardedTruth(live)).listing.price_amount).toBe(90);
  });

  test("LG-33 while an acceptance is owed, the level, reach and resume doors reach their write and the table guard refuses it; nothing is written, the feed's rank and queue untouched", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const me = await asPerson(seller);
    const live = await draftOf(page, s, categoryId, cityId);
    const publish = await me.rpc("publish_listing", { p_listing_id: live });
    doorAnswer(publish, "publish_listing");
    await makeState(live, "active");
    await seedDocument(s, `e2e-acc-${hex(live)}`, null, "Terms to accept");
    // Each door passes notOffered only with a price in the ad's market: one scratch row for the
    // seeded level above the ad's and one for the seeded reach above the market's included reach,
    // written by the service client (J3) so the door reaches its UPDATE and the guard answers there.
    const offered = await offeredAbove(s, live);
    const before = await guardedTruth(live);
    const feedBefore = await rankTruth(live);
    const level = await me.rpc("set_listing_level", {
      p_listing_id: live,
      p_level_key: offered.level,
    });
    expect(level.error, `set_listing_level: ${JSON.stringify(level)}`).toContain(
      "acceptanceRequired",
    );
    expect(await guardedTruth(live), "set_listing_level").toEqual(before);
    const reach = await me.rpc("set_listing_reach", {
      p_listing_id: live,
      p_reach_key: offered.reach,
    });
    expect(reach.error, `set_listing_reach: ${JSON.stringify(reach)}`).toContain(
      "acceptanceRequired",
    );
    expect(await guardedTruth(live), "set_listing_reach").toEqual(before);
    // Paused by the service client as the sweep pauses (DEC-328): the time it had left kept; the
    // owner's resume is a step up from paused to live, held while the acceptance is owed.
    await updateListingRow(
      live,
      {
        status: "paused",
        resume_status: "active",
        clock_kept: true,
        kept_remaining: "5 days",
      },
      { tag: "certify" },
    );
    const pausedBefore = await guardedTruth(live);
    const resume = await me.rpc("resume_listing", { p_listing_id: live });
    expect(resume.error, `resume_listing: ${JSON.stringify(resume)}`).toContain(
      "acceptanceRequired",
    );
    expect(await guardedTruth(live), "resume_listing").toEqual(pausedBefore);
    expect(await statusOf(live)).toBe("paused");
    expect(await rankTruth(live)).toEqual(feedBefore);
  });

  test("LG-29 taking an ad down is never held: while an acceptance is owed the seller marks one ad sold, closes one, removes one, and removes a photo", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const me = await asPerson(seller);
    const ads: { id: string; version: string }[] = [];
    let photoPair: { first: string; second: string } | undefined;
    for (let i = 0; i < 4; i++) {
      const id = await draftOf(page, s, categoryId, cityId);
      if (i === 2 || i === 3) {
        const pair = await twoPhotos(page, s, seller.id, id);
        if (i === 3) photoPair = pair;
      }
      // D318 (INC-1061) — the seller holds three free slots; the fourth ad carries the
      // level above the baseline while it is still a draft (a draft is not counted), so
      // the seller's own door publishes it.
      if (i === 3)
        await updateListingRow(id, { tier: await levelAboveBaseline() }, { tag: "certify" });
      const published = await me.rpc("publish_listing", { p_listing_id: id });
      doorAnswer(published, "publish_listing");
      await makeState(id, "active");
      const owed = await seedDocument(s, `e2e-acc-${hex(id)}`, null, "Terms to accept");
      ads.push({ id, version: owed.id });
    }
    const [sold, closed, removed, photoAd] = ads;
    if (!sold || !closed || !removed || !photoAd || !photoPair)
      throw new Error("[e2e:certify] takedown fixtures missing");
    const calls = [
      { fn: "mark_sold", args: { p_listing_id: sold.id }, id: sold.id, status: "sold" },
      {
        fn: "transition_listing",
        args: { p_listing_id: closed.id, p_new_status: "closed" },
        id: closed.id,
        status: "closed",
      },
      {
        fn: "transition_listing",
        args: { p_listing_id: removed.id, p_new_status: "removed" },
        id: removed.id,
        status: "removed",
      },
    ];
    for (const call of calls) {
      const answer = await me.rpc(call.fn, call.args);
      expect(answer.error, JSON.stringify(answer)).toBeNull();
      expect(await statusOf(call.id)).toBe(call.status);
    }
    const removedPhoto = await me.rpc("remove_listing_photo", {
      p_listing_id: photoAd.id,
      p_photo_id: photoPair.first,
    });
    expect(removedPhoto.error, JSON.stringify(removedPhoto)).toBeNull();
    const truth = await guardedTruth(photoAd.id);
    expect(truth.photos.map((row) => row.id)).toEqual([photoPair.second]);
    expect(truth.listing.cover_photo_id).toBe(photoPair.second);
    for (const ad of ads) {
      const accepted = await adminClient()
        .from("legal_acceptances")
        .select("id")
        .eq("version_id", ad.version)
        .eq("user_id", seller.id);
      if (accepted.error)
        throw new Error(`[e2e:certify] takedown acceptance truth: ${accepted.error.message}`);
      expect(accepted.data).toEqual([]);
    }
  });

  test("LG-30 a draft stays the seller's own while an acceptance is owed: its pin, photos-soon, cover and a draft save change", async ({
    page,
  }) => {
    const { seller, categoryId, cityId } = await sellerOnPage(page, s);
    const id = await draftOf(page, s, categoryId, cityId);
    const photos = await twoPhotos(page, s, seller.id, id);
    await seedDocument(s, `e2e-acc-${hex(id)}`, null, "Terms to accept");
    const me = await asPerson(seller);
    const pin = await me.rpc("set_listing_pin", pinArgs(id));
    expect(pin.error, JSON.stringify(pin)).toBeNull();
    expect((pin.data as Row)["ok"]).toBe(true);
    const pinned = await guardedTruth(id);
    expect(pinned.listing.status).toBe("draft");
    expect(Number(pinned.listing.pin_lat)).toBe(9.012345);
    expect(Number(pinned.listing.pin_lng)).toBe(38.765432);
    expect(pinned.listing.pin_zoom).toBe(15);

    const photosSoon = !pinned.listing.photos_soon;
    const promise = await me.rpc("set_listing_photos_soon", {
      p_listing_id: id,
      p_on: photosSoon,
    });
    expect(promise.error, JSON.stringify(promise)).toBeNull();
    expect((promise.data as Row)["ok"]).toBe(true);
    const promised = await guardedTruth(id);
    expect(promised.listing.status).toBe("draft");
    expect(promised.listing.photos_soon).toBe(photosSoon);

    const cover = await me.rpc("set_cover_photo", {
      p_listing_id: id,
      p_photo_id: photos.second,
    });
    expect(cover.error, JSON.stringify(cover)).toBeNull();
    expect((cover.data as Row)["ok"]).toBe(true);
    const truth = await guardedTruth(id);
    expect(truth.listing.status).toBe("draft");
    expect(truth.listing.cover_photo_id).toBe(photos.second);
    expect(truth.photos.find((row) => row.id === photos.second)?.display_order).toBe(0);
    expect(truth.photos.find((row) => row.id === photos.first)?.display_order).toBe(1);

    const title = `e2e draft save ${rand()}`;
    // S353: the draft-save door, using AU-5's argument names, not the live-price door.
    const saved = await me.rpc("submit_listing", {
      p_listing_id: id,
      p_step: 8,
      p_category_id: categoryId,
      p_title: title,
      p_description: truth.listing.description,
      p_video_url: truth.listing.video_url,
      p_attributes: truth.listing.attributes,
      p_price_mode: truth.listing.price_mode,
      p_price_amount: truth.listing.price_amount,
      p_price_currency: truth.listing.price_currency,
      p_price_period: truth.listing.price_period,
      p_poster_expires_at: truth.listing.poster_expires_at,
      p_coverage: [cityId],
      p_contact_pref: truth.listing.contact_pref,
    });
    expect(saved.error, JSON.stringify(saved)).toBeNull();
    expect((saved.data as Row)["ok"]).toBe(true);
    const savedTruth = await guardedTruth(id);
    expect(savedTruth.listing.id).toBe(id);
    expect(savedTruth.listing.status).toBe("draft");
    expect(savedTruth.listing.title).toBe(title);
    const pending = await me.rpc("my_listing_certification", { p_listing_id: id });
    expect(pending.error, JSON.stringify(pending)).toBeNull();
    expect((pending.data as Row)["acceptance_pending"]).toBe(true);
  });

  test("LG-31 the seller's public name waits for the acceptance", async ({ page }) => {
    const { seller } = await sellerOnPage(page, s);
    const me = await asPerson(seller);
    const read = async () => {
      const result = await adminClient()
        .from("profiles")
        .select("seller_alias, seller_type")
        .eq("user_id", seller.id)
        .single();
      if (result.error || !result.data)
        throw new Error(`[e2e:certify] seller name truth: ${result.error?.message}`);
      return result.data;
    };
    const before = await read();
    const owed = await seedDocument(s, `e2e-acc-u${hex(seller.id)}`, null, "Terms to accept");
    const alias = `e2eacc${hex(seller.id).replace(/[0-9]/g, "q").slice(0, 16)}${rand().replace(/[0-9]/g, "q")}`;
    const refused = await me.rpc("save_posting_identity", {
      p_alias: alias,
      p_seller_type: "person",
    });
    expect(refused.error, JSON.stringify(refused)).toContain("acceptanceRequired");
    expect(await read()).toEqual(before);
    const unchanged = await me.rpc("save_posting_identity", {
      p_alias: before.seller_alias,
      p_seller_type: before.seller_type,
    });
    expect(unchanged.error, JSON.stringify(unchanged)).toBeNull();
    expect((unchanged.data as Row)["ok"]).toBe(true);
    expect(await read()).toEqual(before);
    const accepted = await me.rpc("accept_legal", {
      p_version_ids: [owed.id],
      p_language: "en",
      p_adult: true,
    });
    expect(accepted.error, JSON.stringify(accepted)).toBeNull();
    const changed = await me.rpc("save_posting_identity", {
      p_alias: alias,
      p_seller_type: "person",
    });
    expect(changed.error, JSON.stringify(changed)).toBeNull();
    expect((changed.data as Row)["ok"]).toBe(true);
    expect((await read()).seller_alias).toBe(alias);
  });

  test("LGC-5 the photos step of a seller's edit waits for the statement", async ({ page }) => {
    const { categoryId, cityId } = await sellerOnPage(page, s);
    const a = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    const published = await postRoute(page, PUBLISH, { listingId: a }, { token, country: "ET" });
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    await makeState(a, "active");
    await seedDocument(s, `e2e-pub-${hex(a)}`, null, "Statement");
    await gotoReady(page, `/my-listings/${a}/edit`);
    await expect(page.getByTestId("post-review")).toBeVisible();
    await page.locator('[data-testid="post-review-edit"][data-step="2"]').click();
    await expect(page.getByTestId("post-step-2")).toBeVisible();
    await expect(page.getByTestId("post-photos-add")).toBeDisabled();
    await expect(page.getByTestId("post-photos-certify-wait")).toBeVisible();
    await page.getByTestId("certify-tick").click();
    await expect(page.getByTestId("post-photos-add")).toBeEnabled();
    await expect(page.getByTestId("post-photos-certify-wait")).toHaveCount(0);
  });

  test("LGC-6 a publishing statement is for signed-in people: the doors refuse a visitor, the page sends one to sign in, and a seller reads the global statement and the country's (D236, M24)", async ({
    page,
  }) => {
    // Scratch statements only (G27): the test's own e2e-pub- kind is read by the same loader path as
    // /legal/publishing, with and without ?country=.
    const kind = `e2e-pub-lgc6${rand()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")}`.slice(0, 44);
    const globalText = `Global statement ${rand()}`;
    const countryText = `Country statement ${rand()}`;
    await seedDocument(s, kind, null, globalText);
    await seedDocument(s, kind, "ET", countryText);

    // (a) The doors refuse a visitor (M24); a public scratch kind still answers.
    // F1-7a — both readers are on the gate, which the visitor reaches (the grant is no longer the
    // refusal): the gate raises its own code `notSignedIn` (SQLSTATE P0D01 in the body), and since
    // F1-7c (INC-1213) a reader's refusal answers its code's status, 401, not 500. Status, SQLSTATE
    // and message are what a real run answers.
    for (const fn of ["legal_in_force", "legal_scheduled"]) {
      const refused = await anonRpc(fn, { p_kind: kind });
      expect(refused.status, fn).toBe(401);
      expect(refused.body, fn).toMatchObject({ code: "P0D01", message: "notSignedIn" });
    }
    const publicKind = await anonRpc("legal_in_force", { p_kind: "e2e-lgc6-public" });
    expect(publicKind.status).toBe(200);

    // (b) The page sends a visitor to sign in with the way back; the statement is never shown.
    await gotoReady(page, `/legal/publishing?kind=${kind}&country=ET`);
    await expect(page).toHaveURL(/\/auth\?/);
    expect(new URL(page.url()).searchParams.get("return")).toBe(
      `/legal/publishing?country=ET&kind=${kind}`,
    );
    await expect(page.getByText(globalText)).toHaveCount(0);

    // (c) A seller reads the global statement and the country's, as today.
    await sellerOnPage(page, s);
    await gotoReady(page, `/legal/publishing?kind=${kind}`);
    await expect(page.getByTestId("legal-public-meta")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("legal-public-page")).toContainText(globalText);
    await expect(page.getByTestId("legal-fallback-note")).toHaveCount(0);
    await expect(page.getByTestId("legal-public-country")).toHaveCount(0);

    await gotoReady(page, `/legal/publishing?kind=${kind}&country=ET`);
    await expect(page.getByTestId("legal-public-page")).toContainText(globalText);
    await expect(page.getByTestId("legal-public-page")).toContainText(countryText);
    await expect(page.getByTestId("legal-public-country")).toHaveText(
      en["legal.certify.forCountry"].replace("{country}", "Ethiopia"),
    );

    await gotoReady(page, `/legal/publishing?kind=${kind}&country=zz`);
    await expect(page.getByTestId("legal-public-page")).toContainText(globalText);
    await expect(page.getByTestId("legal-public-country")).toHaveCount(0);
    await expect(page.getByTestId("legal-public-page")).not.toContainText(countryText);

    // (d) The real kind's page carries its title.
    await gotoReady(page, "/legal/publishing");
    await expect(page.getByTestId("legal-public-page")).toBeVisible();
    await expect(page).toHaveTitle(/^(?:\(\d{1,2}\+?\) )?Publishing statement — ethio\.com$/);
  });

  test("LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9", async ({
    page,
  }) => {
    const { categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const token = await bearerOf(page);
    const published = await postRoute(page, PUBLISH, { listingId }, { token, country: "ET" });
    expect(published.payload["status"], JSON.stringify(published.payload)).toBe("screening");
    await makeState(listingId, "active");
    const stored = await adminClient()
      .from("listings")
      .update({ contact_pref: { phone: { show: true, value: "+251911000001" } } })
      .eq("id", listingId)
      .select("public_id, title")
      .single();
    if (stored.error || !stored.data)
      throw new Error(`[e2e:certify] contact seed: ${stored.error?.message}`);
    const ad = listingPath(String(stored.data["title"]), String(stored.data["public_id"]));
    await signOutViaUi(page);
    const buyer = await leaseUser();
    s.reveals.push({ viewerId: buyer.id, listingId });
    await signInViaSession(page, buyer.email, buyer.password);
    await gotoReady(page, ad);
    await expect(page.getByTestId("listing-contact-show")).toBeVisible();

    const kind = `e2e-acc-${hex(listingId)}`;
    await seedDocument(s, kind, null, "Terms to accept");
    await page.evaluate((owed) => Object.assign(window, { __ethioLegalKinds: [owed] }), kind);
    const answered = page.waitForResponse((r) => r.url().includes("/rpc/reveal_listing_contact"));
    await page.getByTestId("listing-contact-show").click();
    expect(await (await answered).text()).toContain("acceptanceRequired");
    await page.waitForURL((url) => url.pathname === "/legal/accept", { timeout: 15_000 });
    expect(new URL(page.url()).searchParams.get("next")).toBe(ad);
    await page.getByTestId("legal-accept-tick").click();
    await page.getByTestId("legal-accept-submit").click();
    await page.waitForURL((url) => url.pathname === ad, { timeout: 15_000 });
    // DEC-196 — the return never reveals by itself: the person presses Show contact again.
    await expect(page.getByTestId("listing-contact-show")).toBeVisible();
    await expect(page.getByTestId("listing-contact-phone")).toHaveCount(0);
    await page.getByTestId("listing-contact-show").click();
    await expect(page.getByTestId("listing-contact-phone")).toHaveText("+251911000001");
  });

  test("LGC-8 Publish refused for an owed acceptance goes to the acceptance with the draft as next; back on the draft, a second Publish sends it to review uf:S7s8.9", async ({
    page,
  }) => {
    const { categoryId, cityId } = await sellerOnPage(page, s);
    const listingId = await draftOf(page, s, categoryId, cityId);
    const kind = `e2e-acc-${hex(listingId)}`;
    await seedDocument(s, kind, null, "Terms to accept");
    await gotoReady(page, `/post/${listingId}`);
    const publish = page.getByTestId("post-publish");
    await expect(publish).toBeEnabled({ timeout: 20_000 });
    await page.evaluate((owed) => Object.assign(window, { __ethioLegalKinds: [owed] }), kind);
    const answered = page.waitForResponse((r) => new URL(r.url()).pathname === PUBLISH);
    await publish.click();
    expect(await (await answered).text()).toContain("acceptanceRequired");
    await page.waitForURL((url) => url.pathname === "/legal/accept", { timeout: 15_000 });
    expect(new URL(page.url()).searchParams.get("next")).toBe(`/post/${listingId}`);
    expect(await statusOf(listingId), "LGC-8: a refused publish published").toBe("draft");
    await page.getByTestId("legal-accept-tick").click();
    await page.getByTestId("legal-accept-submit").click();
    await page.waitForURL((url) => url.pathname === `/post/${listingId}`, { timeout: 15_000 });
    await expect(publish).toBeEnabled({ timeout: 20_000 });
    expect(await statusOf(listingId), "LGC-8: the return published by itself").toBe("draft");
    await publish.click();
    await expect(page.getByTestId("post-in-review")).toBeVisible({ timeout: 20_000 });
    expect(await statusOf(listingId)).toBe("screening");
  });

  test("LG-34 a scratch market holding a scratch document with one published version is removed by destroyCountry alone: the country, the document and the version read absent", async () => {
    const supabase = adminClient();
    // The market is registered for afterEach's destroyCountry (a no-op when the removal below
    // succeeded); the document and the version are NOT: no destroyLegalChain call names them.
    const code = await scratchMarketCode(s);
    const documentId = await seedLegalDocument("certify", `e2e-mkt-${rand()}`, code);
    const version = await seedLegalVersion("certify", {
      document_id: documentId,
      version: 1,
      status: "published",
      label: `e2e ${rand()}`,
      body_en: "Market statement",
      body_am: "Market statement",
      changelog: "first version",
      material: false,
      effective_at: new Date(Date.now() - 60_000).toISOString(),
      published_at: new Date(Date.now() - 60_000).toISOString(),
      settings_snapshot: {},
    });
    const held = await supabase.from("legal_documents").select("id").eq("id", documentId);
    expect(held.error).toBeNull();
    expect(held.data?.length, "the market holds its document before the removal").toBe(1);

    await destroyCountry(code);

    const country = await supabase.from("countries").select("code").eq("code", code);
    const document = await supabase.from("legal_documents").select("id").eq("id", documentId);
    const versions = await supabase.from("legal_versions").select("id").eq("id", version.id);
    for (const [what, answer] of [
      ["country", country],
      ["document", document],
      ["version", versions],
    ] as const) {
      expect(answer.error, what).toBeNull();
      expect(answer.data ?? [], `the ${what} reads absent`).toEqual([]);
    }
  });
});
