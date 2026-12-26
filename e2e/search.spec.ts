import { createHash } from "node:crypto";
import type { APIRequestContext } from "@playwright/test";

import { expect, test } from "./fixtures";
import { seedListingRow } from "./helpers/listing-seed";
import { destroyLocation, seedScratchChain } from "./helpers/locations";
import {
  RUN,
  destroyCategoryBranch,
  leaseSeller,
  rand,
  seedCategoryBranch,
} from "./helpers/posting";
import { inOneWindow } from "./helpers/rate-window";
import { adminClient } from "./helpers/users";

/**
 * Cursor stage 5 (C5B, contract 7) — THE SEARCH THROUGH ITS ROUTE (SRCH-1..SRCH-6, SDN-1..SDN-3), signed
 * out, on scratch ads in a scratch category of a scratch city. Each test's searches meter on its own address
 * (`x-e2e-catalog-find-key`); afterEach removes that address's counters and the test's rows. The search's
 * page is lane L5B's; the engine's own reach is judged by scripts/search-quality.
 */

type SearchBody = {
  cards?: Array<{ id: string }>;
  next?: string | null;
  find?: { f: unknown[] };
  words?: Array<{ typed: string; kind: string }>;
  corrected?: string | null;
  usedQuery?: string;
  relaxed?: boolean;
  count?: number | null;
  error?: string;
};

const addressKeyOf = (tag: string) => createHash("sha256").update(`e2e:${tag}`).digest("hex");
/** Letters alone: a word a search reads whole, and no phone number to a content rule. */
const word = (start: string) =>
  `${start}${rand().replace(/\d/g, (digit) => "ghijkmnopr".charAt(Number(digit)))}`.slice(0, 14);

test.describe("SEARCH ROUTE", () => {
  const regions: string[] = [];
  const branches: string[][] = [];
  const addresses: string[] = [];

  test.afterEach(async () => {
    const db = adminClient();
    for (const branch of branches.splice(0)) await destroyCategoryBranch(branch);
    for (const slug of regions.splice(0)) await destroyLocation(slug);
    for (const address of addresses.splice(0)) {
      const removed = await db.from("rate_limits").delete().eq("key", address);
      expect(removed.error, "SRCH counter cleanup").toBeNull();
    }
  });

  async function scene() {
    const seller = await leaseSeller();
    const { parent, leaf } = await seedCategoryBranch();
    branches.push([parent.slug, leaf.slug]);
    const chain = await seedScratchChain("ET");
    regions.push(chain.region.slug);
    const tag = `e2e-srch-${rand()}`;
    addresses.push(addressKeyOf(tag));
    return { seller, leaf: leaf.id, place: chain.city.id, tag };
  }
  type Scene = Awaited<ReturnType<typeof scene>>;

  let minute = 0;
  /** One ad of the scene, published a minute earlier than the one before. */
  async function ad(
    seed: Scene,
    title: string,
    fields: { status?: string; tier?: string; amount?: number } = {},
  ): Promise<string> {
    minute += 1;
    const status = fields.status ?? "active";
    const row = await seedListingRow(
      {
        category_id: seed.leaf,
        seller_id: seed.seller.id,
        location_id: seed.place,
        home_country_code: "ET",
        title: `${title} e2e-srch-${RUN}`,
        description: "e2e scratch listing for the search route",
        status,
        published_at:
          status === "draft" ? null : new Date(Date.now() - minute * 60_000).toISOString(),
        price_mode: "fixed",
        price_amount: fields.amount ?? 10,
        price_currency: "USD",
        attributes: {},
        ...(fields.tier === undefined ? {} : { tier: fields.tier }),
      },
      { tag: "srch", beyondFreeSlots: "level" },
    );
    return row.id;
  }

  async function ask(
    request: APIRequestContext,
    seed: Scene,
    q: string,
    params: Record<string, string> = {},
    path: "/api/search" | "/api/feed/count" = "/api/search",
  ) {
    const query = new URLSearchParams({ q, category: seed.leaf, place: seed.place, ...params });
    const response = await request.get(`${path}?${query.toString()}`, {
      headers: { "x-e2e-catalog-find-key": seed.tag },
    });
    return { status: response.status(), body: (await response.json()) as SearchBody };
  }
  const idsOf = (body: SearchBody) => (body.cards ?? []).map((card) => card.id);

  /** The words entered in the word list, as its job would, so a reading or a misspelling of them is known. */
  async function countWords(...words: string[]) {
    const { error } = await adminClient().rpc(
      "search_terms_rebuild" as never,
      { p_only: words } as never,
    );
    expect(error, "SRCH word list").toBeNull();
  }

  test("SRCH-1 an ad is found by a word of its title the moment it is posted, and by its new word alone once it is edited", async ({
    request,
  }) => {
    const seed = await scene();
    const [first, second] = [word("zel"), word("qua")];
    const id = await ad(seed, first);
    await ad(seed, word("oth"));
    const found = await ask(request, seed, first.toUpperCase());
    expect(found.status).toBe(200);
    expect(idsOf(found.body)).toEqual([id]);
    expect(found.body).toMatchObject({
      words: [{ typed: first, kind: "exact" }],
      corrected: null,
      relaxed: false,
      find: { f: [] },
    });
    const edited = await adminClient().from("listings").update({ title: second }).eq("id", id);
    expect(edited.error).toBeNull();
    expect(idsOf((await ask(request, seed, second)).body)).toEqual([id]);
    expect(idsOf((await ask(request, seed, first)).body)).toEqual([]);
  });

  test("SRCH-2 an Amharic word finds an ad titled in it however its letters are typed, in the singular, and in Latin letters", async ({
    request,
  }) => {
    const seed = await scene();
    const id = await ad(seed, "ሐዲስ ፋኖሶች");
    await countWords("ሐዲስ", "ፋኖሶች", "ፋኖስ");
    for (const typed of ["ፋኖሶች", "ፋኖስ", "ሀዲስ", "የፋኖስ", "fanos"]) {
      expect(idsOf((await ask(request, seed, typed)).body), typed).toEqual([id]);
    }
  });

  test("SRCH-3 a misspelling answers the ad and says what it used", async ({ request }) => {
    const seed = await scene();
    const right = word("zeltronik");
    const id = await ad(seed, right);
    await countWords(right);
    const wrong = `${right.slice(0, 5)}${right.slice(6)}`;
    const r = await ask(request, seed, wrong);
    expect(idsOf(r.body)).toEqual([id]);
    expect(r.body.corrected).toBe(right);
  });

  test("SRCH-4 a matching Premium ad leads a newer Regular one; Newest puts the newer first; the pages meet with no repeat", async ({
    request,
  }) => {
    const seed = await scene();
    const shared = word("zel");
    const newer = await ad(seed, shared);
    const premium = await ad(seed, shared, { tier: "premium" });
    expect(idsOf((await ask(request, seed, shared)).body)).toEqual([premium, newer]);
    expect(idsOf((await ask(request, seed, shared, { sort: "new" })).body)).toEqual([
      newer,
      premium,
    ]);
    const one = await ask(request, seed, shared, { size: "1" });
    const two = await ask(request, seed, shared, { size: "1", after: one.body.next ?? "" });
    expect([...idsOf(one.body), ...idsOf(two.body)]).toEqual([premium, newer]);
  });

  test("SRCH-5 a filter narrows the results, and the count answers the same words and filter", async ({
    request,
  }) => {
    const seed = await scene();
    const shared = word("zel");
    const cheap = await ad(seed, shared, { amount: 10 });
    await ad(seed, shared, { amount: 900 });
    const price = { cur: "USD", pmax: "100" };
    expect(idsOf((await ask(request, seed, shared, price)).body)).toEqual([cheap]);
    expect((await ask(request, seed, shared, price, "/api/feed/count")).body.count).toBe(1);
    expect((await ask(request, seed, shared, {}, "/api/feed/count")).body.count).toBe(2);
  });

  test("SRCH-6 with a word nothing holds the other words answer and say so; with none at all the page is empty", async ({
    request,
  }) => {
    const seed = await scene();
    const known = word("zel");
    const id = await ad(seed, known);
    const some = await ask(request, seed, `${known} qqxvwz`);
    expect(idsOf(some.body)).toEqual([id]);
    expect(some.body).toMatchObject({ relaxed: true, usedQuery: known });
    const none = await ask(request, seed, "qqxvwz");
    expect([none.status, idsOf(none.body)]).toEqual([200, []]);
  });

  test("SRH-1 a text written as a query, a statement or a pattern is read as plain words: no answer but an empty page, and a ninth word is not asked", async ({
    request,
  }) => {
    const seed = await scene();
    const known = word("zel");
    const id = await ad(seed, known);
    // the start of the ad's own word, marked as a query would mark it, and words the ad does not hold
    for (const hostile of [
      `${known.slice(0, 5)}:*`,
      `!${known.slice(0, 5)}`,
      "qqxvwz' OR 'a'='a",
      "qqxvwz'); DROP TABLE countries; --",
      "(((qqxvwz <-> & | !",
      'qqxvwz\\ "%_',
    ]) {
      const r = await ask(request, seed, hostile);
      expect([r.status, idsOf(r.body), r.body.error], hostile).toEqual([200, [], undefined]);
    }
    // the ad's own word with the marks around it is still that word
    expect(idsOf((await ask(request, seed, `"${known}" & (${known})`)).body)).toEqual([id]);
    // eight distinct words are read; a ninth is not asked, so nothing had to give way for it
    const eight = Array.from({ length: 8 }, () => word(""));
    const all = await ad(seed, eight.join(" "));
    const long = await ask(request, seed, `${eight.join(" ")} qqxvwz`);
    expect([long.status, idsOf(long.body)]).toEqual([200, [all]]);
    expect(long.body.relaxed).toBe(false);
    expect((long.body.words ?? []).map((read) => read.typed)).toEqual(eight);
  });

  test("SDN-1 a draft, a removed and a screening ad are found by none of their words and are in no count", async ({
    request,
  }) => {
    const seed = await scene();
    const shared = word("zel");
    const live = await ad(seed, shared);
    for (const status of ["draft", "removed", "screening"]) await ad(seed, shared, { status });
    expect(idsOf((await ask(request, seed, shared)).body)).toEqual([live]);
    expect((await ask(request, seed, shared, {}, "/api/feed/count")).body.count).toBe(1);
  });

  test("SDN-2 past the address's searchAddress limit a search answers 429 rateLimited with no card", async ({
    request,
  }) => {
    const seed = await scene();
    const known = word("zel");
    await ad(seed, known);
    await inOneWindow(3600, 20_000, "SDN-2");
    const hour = 3_600_000;
    const counter = await adminClient()
      .from("rate_limits")
      .upsert(
        {
          key: addressKeyOf(seed.tag),
          action: "search:address",
          window_start: new Date(Math.floor(Date.now() / hour) * hour).toISOString(),
          // far past any configured limit; only this test's own address
          count: 1_000_000,
        },
        { onConflict: "key,action,window_start" },
      );
    expect(counter.error, "SDN-2: the counter could not be set").toBeNull();
    const r = await ask(request, seed, known);
    expect(r.status).toBe(429);
    expect(r.body).toMatchObject({ error: "rateLimited" });
    expect(r.body.cards).toBeUndefined();
  });

  test("SDN-3 an empty text, one of 81 characters, a bad cursor and a bad size are each refused by name", async ({
    request,
  }) => {
    const seed = await scene();
    const bad: Array<[string, Record<string, string>, string]> = [
      [" ", {}, "badQuery"],
      ["a".repeat(81), {}, "badQuery"],
      ["lamp", { after: Buffer.from('{"s":1,"i":"x"}').toString("base64url") }, "badCursor"],
      ["lamp", { size: "0" }, "badSize"],
    ];
    for (const [q, params, code] of bad) {
      const r = await ask(request, seed, q, params);
      expect([r.status, r.body.error], code).toEqual([400, code]);
    }
  });
});
