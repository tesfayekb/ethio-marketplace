import type { Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "./fixtures";
import { gotoReady, signInViaSession } from "./helpers/ui";
import { adminClient } from "./helpers/users";
import { seedListingRow, updateListingRow } from "./helpers/listing-seed";
import { destroyLocation, seedScratchChain, seedSingleOptionMarket } from "./helpers/locations";
import { destroyCountry, scratchCountryCode, seedCountry } from "./helpers/countries";
import { doorAnswer } from "./helpers/door-answer";
import {
  bearerOf,
  completeDraft,
  destroyListingsOf,
  destroyPostableCategory,
  destroySpecSet,
  leaseSeller,
  postRoute,
  rand,
  seedPostableCategory,
  seedSpecSet,
} from "./helpers/posting";

// Bundle 7 C5: scratch catalogue only, leased sellers, route writes and DB truth.
const DRAFT = "/api/listings/draft";
test.describe("POSTING ROUTES — catalogue changes", () => {
  const sellers: string[] = [];
  const categories: string[] = [];
  const definitions: string[] = [];
  const places: string[] = [];
  const markets: string[] = [];
  test.afterEach(async () => {
    const leased = sellers.splice(0);
    for (const id of leased) await destroyListingsOf(id);
    // A saved seller place points at a scratch place: remove it first (J3).
    for (const id of leased) {
      const gone = await adminClient().from("seller_places").delete().eq("user_id", id);
      if (gone.error) throw new Error(`seller_places cleanup ${id}: ${gone.error.message}`);
    }
    for (const slug of places.splice(0)) await destroyLocation(slug);
    await destroySpecSet(definitions.splice(0));
    for (const slug of categories.splice(0)) await destroyPostableCategory(slug);
    // Last: a scope above names a scratch market only on rows now removed.
    for (const code of markets.splice(0)) await destroyCountry(code);
  });

  async function seller(page: Page) {
    const user = await leaseSeller({ named: true });
    sellers.push(user.id);
    // A lease may hold old scratch ads: remove them before seeding this test.
    await destroyListingsOf(user.id);
    await signInViaSession(page, user.email, user.password);
    await gotoReady(page, "/");
    return { user, token: await bearerOf(page) };
  }
  async function category() {
    const row = await seedPostableCategory();
    categories.push(row.slug);
    return row;
  }
  async function setup(page: Page) {
    const identity = await seller(page);
    const cat = await category();
    const specs = await seedSpecSet(cat.id);
    definitions.push(
      specs.text.attrKey,
      specs.number.attrKey,
      specs.bool.attrKey,
      specs.select.attrKey,
      specs.multi.attrKey,
    );
    return { ...identity, cat, specs };
  }
  async function save(page: Page, token: string, body: Record<string, unknown>) {
    const answer = await postRoute(page, DRAFT, body, { token, country: "ET" });
    expect(answer.status, JSON.stringify(answer.payload)).toBe(200);
    return answer.payload;
  }
  async function attrs(id: string) {
    const answer = await adminClient().from("listings").select("attributes").eq("id", id).single();
    expect(answer.error).toBeNull();
    return answer.data!.attributes;
  }
  async function replaceAttrs(id: string, attributes: Record<string, unknown>) {
    const answer = await adminClient().from("listings").update({ attributes }).eq("id", id);
    expect(answer.error).toBeNull();
  }
  function body(categoryId: string, attributes: Record<string, unknown>, step = 3) {
    return {
      categoryId,
      attributes,
      step,
      title: "e2e catalogue ad",
      description: "e2e catalogue body",
      priceMode: "fixed",
      priceAmount: 100,
      priceCurrency: "ETB",
      pricePeriod: "once",
    };
  }
  async function rpc(page: Page, name: string, args: Record<string, unknown> = {}) {
    return page.evaluate(
      async ({ name, args }) => {
        const client = (
          window as unknown as {
            __ethioSupabase: {
              rpc: (
                name: string,
                args: Record<string, unknown>,
              ) => Promise<{ data: unknown; error: { message: string } | null }>;
            };
          }
        ).__ethioSupabase;
        const result = await client.rpc(name, args);
        return { data: result.data, error: result.error?.message ?? null };
      },
      { name, args },
    );
  }

  test("PR-34 removed held question is released by autosave and strict route save", async ({
    page,
  }) => {
    const { token, cat, specs } = await setup(page);
    const held = { [specs.text.attrKey]: "held answer" };
    const first = await save(page, token, body(cat.id, held));
    expect(first["ok"], JSON.stringify(first)).toBe(true);
    const id = String(first["listing_id"]);
    const unlinked = await adminClient()
      .from("category_attribute_links")
      .delete()
      .eq("category_id", cat.id)
      .eq("attribute_id", specs.text.id);
    expect(unlinked.error).toBeNull();
    // Restore prior separately for each mode so neither proves an empty prior.
    const answers = [];
    for (const step of [3, 4]) {
      await replaceAttrs(id, held);
      const answer = await save(page, token, { ...body(cat.id, held, step), listingId: id });
      answers.push({ step, answer, stored: await attrs(id) });
    }
    for (const result of answers) {
      expect(result.answer["ok"], `step ${result.step}: ${JSON.stringify(result.answer)}`).toBe(
        true,
      );
      expect(result.stored).not.toHaveProperty(specs.text.attrKey);
    }
  });

  test("PR-35 removed held option is released; a required strict question asks again", async ({
    page,
  }) => {
    const { token, cat, specs } = await setup(page);
    const held = {
      [specs.text.attrKey]: "held answer",
      [specs.select.attrKey]: specs.optionValues[0],
    };
    const first = await save(page, token, body(cat.id, held));
    expect(first["ok"], JSON.stringify(first)).toBe(true);
    const id = String(first["listing_id"]);
    const removed = await adminClient()
      .from("attributes")
      .update({ options: [{ value: specs.optionValues[1], label_en: "Kept", active: true }] })
      .eq("id", specs.select.id);
    expect(removed.error).toBeNull();
    const optional = [];
    for (const step of [3, 4]) {
      await replaceAttrs(id, held);
      const answer = await save(page, token, { ...body(cat.id, held, step), listingId: id });
      optional.push({ step, answer, stored: await attrs(id) });
    }
    await replaceAttrs(id, held);
    const requiredLink = await adminClient()
      .from("category_attribute_links")
      .update({ is_required: true })
      .eq("category_id", cat.id)
      .eq("attribute_id", specs.select.id);
    expect(requiredLink.error).toBeNull();
    const required = await save(page, token, { ...body(cat.id, held, 4), listingId: id });
    expect
      .soft(required["refusals"], JSON.stringify(required))
      .toEqual([{ attr_key: specs.select.attrKey, reason: "required" }]);
    for (const result of optional) {
      expect
        .soft(result.answer["ok"], `step ${result.step}: ${JSON.stringify(result.answer)}`)
        .toBe(true);
      expect.soft(result.stored).not.toHaveProperty(specs.select.attrKey);
    }
  });

  test("PR-36 new unknown key and new unknown option remain refused", async ({ page }) => {
    const { token, cat, specs } = await setup(page);
    const held = { [specs.text.attrKey]: "held answer" };
    const first = await save(page, token, body(cat.id, held));
    expect(first["ok"], JSON.stringify(first)).toBe(true);
    const id = String(first["listing_id"]);
    for (const [attributes, reason, key] of [
      [{ ...held, e2e_never_held: "new" }, "unknownAttribute", "e2e_never_held"],
      [
        { ...held, [specs.select.attrKey]: "e2e_never_offered" },
        "unknownOption",
        specs.select.attrKey,
      ],
    ] as const) {
      const answer = await save(page, token, { ...body(cat.id, attributes), listingId: id });
      expect(answer["ok"]).toBe(false);
      expect(answer["refusals"]).toEqual(
        expect.arrayContaining([expect.objectContaining({ attr_key: key, reason })]),
      );
      expect(await attrs(id)).toEqual(held);
    }
  });

  // Bundle 7 D5 (INC-479) — the door lets go ONCE: the save after a removal
  // passes and the row stops holding the answer; the SAME body again is refused.
  test("PR-40 a removed question or option is let go once, then the same body is refused", async ({
    page,
  }) => {
    const { token, cat, specs } = await setup(page);
    const heldText = { [specs.text.attrKey]: "held answer" };
    const first = await save(page, token, body(cat.id, heldText));
    expect(first["ok"], JSON.stringify(first)).toBe(true);
    const id = String(first["listing_id"]);
    const unlinked = await adminClient()
      .from("category_attribute_links")
      .delete()
      .eq("category_id", cat.id)
      .eq("attribute_id", specs.text.id);
    expect(unlinked.error).toBeNull();
    const released = await save(page, token, { ...body(cat.id, heldText), listingId: id });
    expect(released["ok"], JSON.stringify(released)).toBe(true);
    expect(await attrs(id)).not.toHaveProperty(specs.text.attrKey);
    const before = await attrs(id);
    const again = await save(page, token, { ...body(cat.id, heldText), listingId: id });
    expect(again["ok"], JSON.stringify(again)).toBe(false);
    expect(again["refusals"]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ attr_key: specs.text.attrKey, reason: "unknownAttribute" }),
      ]),
    );
    expect(await attrs(id)).toEqual(before);

    const removedValue = specs.optionValues[0];
    const heldOption = { [specs.select.attrKey]: removedValue };
    const optionSaved = await save(page, token, { ...body(cat.id, heldOption), listingId: id });
    expect(optionSaved["ok"], JSON.stringify(optionSaved)).toBe(true);
    const removed = await adminClient()
      .from("attributes")
      .update({ options: [{ value: specs.optionValues[1], label_en: "Kept", active: true }] })
      .eq("id", specs.select.id);
    expect(removed.error).toBeNull();
    const optionReleased = await save(page, token, { ...body(cat.id, heldOption), listingId: id });
    expect(optionReleased["ok"], JSON.stringify(optionReleased)).toBe(true);
    expect(await attrs(id)).not.toHaveProperty(specs.select.attrKey);
    const beforeOption = await attrs(id);
    const optionAgain = await save(page, token, { ...body(cat.id, heldOption), listingId: id });
    expect(optionAgain["ok"], JSON.stringify(optionAgain)).toBe(false);
    expect(optionAgain["refusals"]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          attr_key: specs.select.attrKey,
          reason: "unknownOption",
          detail: removedValue,
        }),
      ]),
    );
    expect(await attrs(id)).toEqual(beforeOption);
  });

  // Bundle 8 B3 (INC-477) — the door enforces a chosen option's `allowed` list:
  // one value chosen for a picker narrows the siblings it names; lists meet at
  // their intersection; a list answer narrows nothing; a stored combination that
  // this save leaves as it was is kept.
  test("PR-41 the door refuses an answer the chosen options do not allow", async ({ page }) => {
    const { token } = await seller(page);
    const stem = `e2e_alw_${rand()}`;
    let count = 0;
    const option = (value: string, allowed?: Record<string, string[]>) => ({
      value,
      label_en: `${value} label`,
      label_am: `${value} ምልክት`,
      active: true,
      ...(allowed === undefined ? {} : { allowed }),
    });
    async function define(type: string, options?: unknown[]) {
      count += 1;
      const key = `${stem}_${count}`;
      definitions.push(key);
      const row = await adminClient()
        .from("attributes")
        .insert({
          attr_key: key,
          name_en: key,
          name_am: `${key} ጥያቄ`,
          attr_type: type,
          ...(type === "number" ? { min_bound: "1", max_bound: "999", decimals: 0 } : {}),
          ...(options === undefined ? {} : { options }),
        })
        .select("id")
        .single();
      expect(row.error, `seeding ${key}`).toBeNull();
      return { id: String(row.data!.id), key };
    }
    async function leaf(defs: { id: string }[]) {
      const cat = await category();
      const links = await adminClient()
        .from("category_attribute_links")
        .insert(
          defs.map((def, index) => ({
            category_id: cat.id,
            attribute_id: def.id,
            is_required: false,
            display_order: index + 1,
          })),
        );
      expect(links.error).toBeNull();
      return cat;
    }
    const judge = (categoryId: string, attributes: Record<string, unknown>, listingId?: string) =>
      save(page, token, {
        ...body(categoryId, attributes),
        ...(listingId === undefined ? {} : { listingId }),
      });
    function refusedAt(
      label: string,
      answer: Record<string, unknown>,
      key: string,
      detail: string,
    ) {
      expect.soft(answer["ok"], `${label}: ${JSON.stringify(answer)}`).toBe(false);
      expect
        .soft(answer["refusals"], `${label}: ${JSON.stringify(answer)}`)
        .toEqual(
          expect.arrayContaining([
            expect.objectContaining({ attr_key: key, reason: "optionNotAllowed", detail }),
          ]),
        );
    }
    function accepted(label: string, answer: Record<string, unknown>) {
      expect.soft(answer["ok"], `${label}: ${JSON.stringify(answer)}`).toBe(true);
    }

    // Cases 1, 2, 6 and 7: parent P narrows child C to [a]; T is free to change.
    const c = await define("single_select", [option("a"), option("b"), option("other")]);
    const p = await define("single_select", [
      option("p1", { [c.key]: ["a"] }),
      option("p2", { [c.key]: ["a"] }),
    ]);
    const tq = await define("number");
    const first = await leaf([p, c, tq]);
    refusedAt("case 1", await judge(first.id, { [p.key]: "p1", [c.key]: "b" }), c.key, "b");
    const two = await judge(first.id, { [p.key]: "p1", [c.key]: "a", [tq.key]: 5 });
    accepted("case 2", two);
    refusedAt(
      "case 7",
      await judge(first.id, { [p.key]: "p1", [c.key]: { value: "other", text: "handmade" } }),
      c.key,
      "other",
    );

    // Case 6: the test writes its own row so it already holds P = p1, C = b.
    const id = String(two["listing_id"]);
    await replaceAttrs(id, { [p.key]: "p1", [c.key]: "b", [tq.key]: 5 });
    accepted(
      "case 6 kept",
      await judge(first.id, { [p.key]: "p1", [c.key]: "b", [tq.key]: 6 }, id),
    );
    refusedAt(
      "case 6 changed",
      await judge(first.id, { [p.key]: "p2", [c.key]: "b", [tq.key]: 6 }, id),
      c.key,
      "b",
    );

    // Case 3: two contributors meet at their intersection, [b].
    const c3 = await define("single_select", [option("a"), option("b"), option("c")]);
    const p3 = await define("single_select", [option("p1", { [c3.key]: ["a", "b"] })]);
    const q3 = await define("single_select", [option("q1", { [c3.key]: ["b", "c"] })]);
    const third = await leaf([p3, q3, c3]);
    refusedAt(
      "case 3 a",
      await judge(third.id, { [p3.key]: "p1", [q3.key]: "q1", [c3.key]: "a" }),
      c3.key,
      "a",
    );
    accepted("case 3 b", await judge(third.id, { [p3.key]: "p1", [q3.key]: "q1", [c3.key]: "b" }));

    // Case 4: a multi_select child is judged element by element.
    const m = await define("multi_select", [option("x"), option("y"), option("z")]);
    const p4 = await define("single_select", [option("p1", { [m.key]: ["x", "y"] })]);
    const fourth = await leaf([p4, m]);
    refusedAt(
      "case 4 xz",
      await judge(fourth.id, { [p4.key]: "p1", [m.key]: ["x", "z"] }),
      m.key,
      "z",
    );
    accepted("case 4 xy", await judge(fourth.id, { [p4.key]: "p1", [m.key]: ["x", "y"] }));

    // Case 5: a list answer contributes nothing.
    const c5 = await define("single_select", [option("a"), option("b")]);
    const r = await define("multi_select", [option("r1", { [c5.key]: ["a"] })]);
    const fifth = await leaf([r, c5]);
    accepted("case 5", await judge(fifth.id, { [r.key]: ["r1"], [c5.key]: "b" }));
  });

  test("PR-42 the door reads a padded answer as the value it stores", async ({ page }) => {
    const { token } = await seller(page);
    const stem = `e2e_trm_${rand()}`;
    let count = 0;
    const option = (value: string, extra: Record<string, unknown> = {}) => ({
      value,
      label_en: `${value} label`,
      label_am: `${value} ምልክት`,
      active: true,
      ...extra,
    });
    async function define(type: string, options?: unknown[]) {
      count += 1;
      const key = `${stem}_${count}`;
      definitions.push(key);
      const row = await adminClient()
        .from("attributes")
        .insert({
          attr_key: key,
          name_en: key,
          name_am: `${key} ጥያቄ`,
          attr_type: type,
          ...(type === "number" ? { min_bound: "1", max_bound: "999", decimals: 0 } : {}),
          ...(options === undefined ? {} : { options }),
        })
        .select("id")
        .single();
      expect(row.error, `seeding ${key}`).toBeNull();
      return { id: String(row.data!.id), key };
    }
    type LinkDef = { id: string; required?: boolean; visibleWhen?: Record<string, unknown> };
    async function leaf(defs: LinkDef[]) {
      const cat = await category();
      const links = await adminClient()
        .from("category_attribute_links")
        .insert(
          defs.map((def, index) => ({
            category_id: cat.id,
            attribute_id: def.id,
            is_required: def.required === true,
            display_order: index + 1,
            ...(def.visibleWhen === undefined ? {} : { visible_when: def.visibleWhen }),
          })),
        );
      expect(links.error).toBeNull();
      return cat;
    }
    const judge = (categoryId: string, attributes: Record<string, unknown>) =>
      save(page, token, body(categoryId, attributes));
    function refusedAt(
      label: string,
      answer: Record<string, unknown>,
      key: string,
      reason: string,
      detail?: string,
    ) {
      expect.soft(answer["ok"], `${label}: ${JSON.stringify(answer)}`).toBe(false);
      expect.soft(answer["refusals"], `${label}: ${JSON.stringify(answer)}`).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            attr_key: key,
            reason,
            ...(detail === undefined ? {} : { detail }),
          }),
        ]),
      );
    }

    // (1) `allowed`: p1 allows C = [a].
    const c = await define("single_select", [option("a"), option("b")]);
    const p = await define("single_select", [option("p1", { allowed: { [c.key]: ["a"] } })]);
    const one = await leaf([{ id: p.id }, { id: c.id }]);
    // (2) bounds: p1 sets T's max to 10.
    const t2 = await define("number");
    const p2 = await define("single_select", [option("p1", { bounds: { [t2.key]: { max: 10 } } })]);
    const two = await leaf([{ id: p2.id }, { id: t2.id }]);
    // (3) show-when: W is asked only when P is p1, and is then required.
    const p3 = await define("single_select", [option("p1"), option("p2")]);
    const w = await define("text");
    const three = await leaf([
      { id: p3.id },
      { id: w.id, required: true, visibleWhen: { key: p3.key, in: ["p1"] } },
    ]);
    // (4) a list: r1 sets T's max to 10.
    const t4 = await define("number");
    const r = await define("multi_select", [option("r1", { bounds: { [t4.key]: { max: 10 } } })]);
    const four = await leaf([{ id: r.id }, { id: t4.id }]);

    for (const pad of [" ", ""]) {
      const tag = pad === "" ? "(5) unpadded" : "padded";
      const v = (value: string) => `${pad}${value}${pad}`;
      refusedAt(
        `${tag} (1)`,
        await judge(one.id, { [p.key]: v("p1"), [c.key]: "b" }),
        c.key,
        "optionNotAllowed",
        "b",
      );
      refusedAt(
        `${tag} (2)`,
        await judge(two.id, { [p2.key]: v("p1"), [t2.key]: 50 }),
        t2.key,
        "outOfBounds",
        "1..10",
      );
      refusedAt(`${tag} (3)`, await judge(three.id, { [p3.key]: v("p1") }), w.key, "required");
      refusedAt(
        `${tag} (4)`,
        await judge(four.id, { [r.key]: [v("r1")], [t4.key]: 50 }),
        t4.key,
        "outOfBounds",
        "1..10",
      );
    }

    // (6) with (1)'s definitions: a padded p1 and C = a is accepted and stored trimmed.
    const six = await judge(one.id, { [p.key]: " p1 ", [c.key]: "a" });
    expect.soft(six["ok"], `(6): ${JSON.stringify(six)}`).toBe(true);
    const stored = (await attrs(String(six["listing_id"]))) as Record<string, unknown>;
    expect(stored[p.key], `(6) stored: ${JSON.stringify(stored)}`).toBe("p1");
  });

  async function placeDraft(page: Page) {
    const identity = await seller(page);
    const cat = await category();
    // ONE scratch chain: its city and its sub-city are one city and one region
    // by the door's own count, inside the free plan (D0).
    const chain = await seedScratchChain("ET");
    places.push(chain.region.slug);
    const a = { city: chain.city };
    const b = { city: chain.subCity };
    // Step 7: these tests need no review judgment, so no public name is asked (D0).
    const draft = completeDraft({
      categoryId: cat.id,
      cityId: a.city.id,
      title: "e2e ordered places",
      step: 7,
    });
    return { ...identity, cat, a, b, draft };
  }
  async function storedPlaces(id: string) {
    const result = await adminClient()
      .from("listing_locations")
      .select("id, location_id, position")
      .eq("listing_id", id)
      .order("position");
    expect(result.error).toBeNull();
    return result.data!;
  }
  test("PR-37 coverage first appearance is stored once, renumbered in either order", async ({
    page,
  }) => {
    const { user, token, a, b, draft } = await placeDraft(page);
    let id: string | undefined;
    for (const order of [
      [a.city.id, b.city.id, a.city.id],
      [b.city.id, a.city.id, b.city.id],
    ]) {
      const answer = await save(page, token, { ...draft, listingId: id, coverage: order });
      expect(answer["ok"], JSON.stringify(answer)).toBe(true);
      id = String(answer["listing_id"]);
      expect(
        (await storedPlaces(id)).map(({ location_id, position }) => ({ location_id, position })),
      ).toEqual([
        { location_id: order[0], position: 1 },
        { location_id: order[1], position: 2 },
      ]);
    }
    // Fallback must obey position even when created_at says the opposite.
    const rows = await storedPlaces(id!);
    for (const row of rows) {
      const changed = await adminClient()
        .from("listing_locations")
        .update({
          created_at: row.position === 1 ? "2026-10-06T12:00:00Z" : "2026-10-05T12:00:00Z",
        })
        .eq("id", row.id);
      expect(changed.error).toBeNull();
    }
    const cleared = await adminClient()
      .from("listings")
      .update({ location_id: null })
      .eq("id", id!);
    expect(cleared.error).toBeNull();
    const saved = await rpc(page, "save_seller_place", { p_listing_id: id });
    expect(saved.error).toBeNull();
    expect(saved.data).toEqual({ ok: true });
    const place = await adminClient()
      .from("seller_places")
      .select("location_id")
      .eq("user_id", user.id)
      .single();
    expect(place.error).toBeNull();
    expect(place.data!.location_id).toBe(b.city.id);
  });

  test("PR-38 owner's client cannot insert, update or delete coverage; the route can", async ({
    page,
  }) => {
    const { token, a, b, draft } = await placeDraft(page);
    const first = await save(page, token, draft);
    expect(first["ok"], JSON.stringify(first)).toBe(true);
    const id = String(first["listing_id"]);
    const row = (await storedPlaces(id))[0]!;
    const userClient = createClient(
      process.env["E2E_SUPABASE_URL"]!,
      process.env["E2E_SUPABASE_PUBLISHABLE_KEY"]!,
      {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false },
      },
    );
    for (const attempt of [
      () =>
        userClient
          .from("listing_locations")
          .insert({ listing_id: id, location_id: b.city.id, position: 2 }),
      () => userClient.from("listing_locations").update({ position: 2 }).eq("id", row.id),
      () => userClient.from("listing_locations").delete().eq("id", row.id),
    ])
      expect((await attempt()).error).not.toBeNull();
    expect(await storedPlaces(id)).toEqual([row]);
    const answer = await save(page, token, {
      ...draft,
      listingId: id,
      coverage: [b.city.id, a.city.id],
    });
    expect(answer["ok"], JSON.stringify(answer)).toBe(true);
    expect((await storedPlaces(id)).map((entry) => entry.location_id)).toEqual([
      b.city.id,
      a.city.id,
    ]);
  });

  test("PR-39 recent categories are caller-only published leaves in count/date/id order", async ({
    page,
  }) => {
    const { user } = await seller(page);
    const other = await leaseSeller();
    sellers.push(other.id);
    await destroyListingsOf(other.id);
    const cats = await Promise.all(Array.from({ length: 8 }, () => category()));
    const [x, y, draftOnly, closed, inactive, foreign, tied, older] = cats;
    const time = "2026-10-06T12:00:00Z";
    const seed = async (categoryId: string, sellerId: string, published: string | null) => {
      // D318 — the one seeder (listing-seed.ts); a draft without a place is never counted.
      await seedListingRow(
        {
          seller_id: sellerId,
          category_id: categoryId,
          title: "e2e recent category",
          description: "e2e scratch ad",
          status: "draft",
          location_id: null,
          attributes: {},
          published_first_at: published,
          home_country_code: "ET",
        },
        { tag: "prc" },
      );
    };
    await seed(x!.id, user.id, time);
    await seed(x!.id, user.id, time);
    await seed(y!.id, user.id, time);
    await seed(tied!.id, user.id, time);
    await seed(older!.id, user.id, "2026-10-05T12:00:00Z");
    await seed(draftOnly!.id, user.id, null);
    await seed(closed!.id, user.id, time);
    await seed(inactive!.id, user.id, time);
    await seed(foreign!.id, other.id, time);
    expect(
      (
        await adminClient()
          .from("categories")
          .update({ allow_listings: false })
          .eq("id", closed!.id)
      ).error,
    ).toBeNull();
    expect(
      (await adminClient().from("categories").update({ is_active: false }).eq("id", inactive!.id))
        .error,
    ).toBeNull();
    const result = await rpc(page, "my_recent_categories");
    expect(result.error).toBeNull();
    expect(result.data).toEqual({
      categories: [
        { id: x!.id, ads: 2 },
        ...[y!.id, tied!.id].sort().map((id) => ({ id, ads: 1 })),
        { id: older!.id, ads: 1 },
      ],
    });
    await destroyListingsOf(other.id);
    await seed(draftOnly!.id, other.id, null);
    await signInViaSession(page, other.email, other.password);
    expect(await rpc(page, "my_recent_categories")).toEqual({
      data: { categories: [] },
      error: null,
    });
    const anon = createClient(
      process.env["E2E_SUPABASE_URL"]!,
      process.env["E2E_SUPABASE_PUBLISHABLE_KEY"]!,
      {
        auth: { persistSession: false },
      },
    );
    expect((await anon.rpc("my_recent_categories")).error).not.toBeNull();
  });

  // cursor wider-market core: the catalogue by market, on scratch rows and
  // scratch markets alone; a scope names only a scratch market.

  /** A planned scratch market: enough for a scope to name it. */
  async function market() {
    const code = await scratchCountryCode();
    markets.push(code);
    await seedCountry(code);
    return code;
  }
  type Scope = { only: string[] } | { except: string[] };
  async function scopeCategory(id: string, market_scope: Scope) {
    const answer = await adminClient()
      .from("categories")
      .update({ market_scope })
      .eq("id", id)
      .select("id");
    expect(answer.error).toBeNull();
    expect(answer.data).toHaveLength(1);
  }
  async function scopeLink(categoryId: string, attributeId: string, market_scope: Scope) {
    const answer = await adminClient()
      .from("category_attribute_links")
      .update({ market_scope })
      .eq("category_id", categoryId)
      .eq("attribute_id", attributeId)
      .select("id");
    expect(answer.error).toBeNull();
    expect(answer.data).toHaveLength(1);
  }

  test("CMS-1 the tree route leaves a market's hidden category out with its child", async ({
    page,
  }) => {
    const [here, there] = [await market(), await market()];
    const parent = await category();
    const child = await category();
    const pointer = await adminClient().from("category_tree_pointers").insert({
      parent_id: parent.id,
      child_id: child.id,
      display_order: 1,
      is_primary: true,
    });
    expect(pointer.error).toBeNull();
    await scopeCategory(parent.id, { only: [there] });
    const ids = [parent.id, child.id];
    const served = async (query: string) => {
      const response = await page.request.get(`/api/categories/tree${query}`);
      expect(response.status(), query).toBe(200);
      const tree = (await response.json()) as {
        nodes: { id: string }[];
        pointers: { child_id: string; parent_id: string | null }[];
      };
      return {
        nodes: tree.nodes.map((node) => node.id).filter((id) => ids.includes(id)),
        edges: tree.pointers.filter(
          ({ child_id, parent_id }) => ids.includes(child_id) || ids.includes(parent_id ?? ""),
        ).length,
      };
    };
    expect(await served(`?market=${here}`)).toEqual({ nodes: [], edges: 0 });
    for (const query of ["", `?market=${there}`]) {
      const whole = await served(query);
      expect(whole.nodes.sort(), query).toEqual([...ids].sort());
      expect(whole.edges, query).toBeGreaterThanOrEqual(1);
    }
    const bad = await page.request.get(`/api/categories/tree?market=${here.toLowerCase()}`);
    expect(bad.status()).toBe(400);
  });

  test("CMS-2 the schema door refuses a hidden category and leaves a scoped question out", async ({
    page,
  }) => {
    const here = await market();
    const there = await market();
    const { cat, specs } = await setup(page);
    const hidden = await category();
    await scopeCategory(hidden.id, { only: [there] });
    await scopeLink(cat.id, specs.number.id, { except: [here] });

    const refused = await rpc(page, "get_posting_schema", {
      p_category_id: hidden.id,
      p_market: here,
    });
    expect(refused.error).toContain("categoryNotInMarket");

    const keys = async (args: Record<string, unknown>) => {
      const answer = await rpc(page, "get_posting_schema", {
        p_category_id: cat.id,
        ...args,
      });
      expect(answer.error).toBeNull();
      const schema = answer.data as { attributes: { attr_key: string }[] };
      return schema.attributes.map((entry) => entry.attr_key);
    };
    const every = await keys({});
    expect(every).toContain(specs.number.attrKey);
    expect(await keys({ p_market: there })).toEqual(every);
    expect(await keys({ p_market: here })).toEqual(
      every.filter((key) => key !== specs.number.attrKey),
    );
  });

  test("CMS-3 the options route narrows by market and never serves one market's list to another", async ({
    page,
  }) => {
    const here = await market();
    const there = await market();
    const { token, specs } = await setup(page);
    const [scoped, open] = specs.optionValues;
    if (scoped === undefined || open === undefined) {
      throw new Error("the spec set holds two options");
    }
    const option = (value: string) => ({
      value,
      label_en: `${value} label`,
      label_am: `${value} ምልክት`,
      active: true,
    });
    const changed = await adminClient()
      .from("attributes")
      .update({
        options: [{ ...option(scoped), markets: { only: [there] } }, option(open)],
      })
      .eq("id", specs.select.id);
    expect(changed.error).toBeNull();

    const ask = async (query: string, tag?: string) => {
      const response = await page.request.get(
        `/api/attributes/${specs.select.id}/options${query}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            ...(tag === undefined ? {} : { "If-None-Match": tag }),
          },
        },
      );
      expect(response.status(), query).toBe(200);
      const list = (await response.json()) as { options: { value: string }[] };
      return {
        values: list.options.map((entry) => entry.value),
        tag: response.headers()["etag"] ?? "",
      };
    };
    const narrow = await ask(`?market=${here}`);
    expect(narrow.values).toEqual([open]);
    // Another market's tag never answers 304 for this one.
    const wide = await ask(`?market=${there}`, narrow.tag);
    expect(wide.values).toEqual([scoped, open]);
    expect(wide.tag).not.toBe(narrow.tag);
    expect((await ask("")).values).toEqual([scoped, open]);
    expect((await ask(`?market=${here}`)).values).toEqual([open]);
  });

  /** An open scratch market with one city, for a draft's place. */
  async function placedMarket() {
    const made = await seedSingleOptionMarket();
    markets.push(made.code);
    return made;
  }

  test("CMS-4 a draft is judged by the markets of its places", async ({ page }) => {
    const { token } = await seller(page);
    const offered = await placedMarket();
    const elsewhere = await placedMarket();
    const cat = await category();
    await scopeCategory(cat.id, { only: [offered.code] });
    const draft = (cityId: string) =>
      completeDraft({
        categoryId: cat.id,
        cityId,
        title: "e2e market draft",
        step: 7,
      });
    const refused = await save(page, token, draft(elsewhere.city.id));
    expect(refused["ok"], JSON.stringify(refused)).toBe(false);
    expect(refused["refusals"]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          field: "category_id",
          reason: "categoryNotInMarket",
          detail: elsewhere.code,
        }),
      ]),
    );
    const passed = await save(page, token, draft(offered.city.id));
    expect(passed["ok"], JSON.stringify(passed)).toBe(true);
  });

  test("CMS-5 a posted ad keeps its category and answers through a title edit", async ({
    page,
  }) => {
    const there = await market();
    const { token, cat, specs } = await setup(page);
    const home = await placedMarket();
    const answers = {
      [specs.text.attrKey]: "held answer",
      [specs.number.attrKey]: 5,
    };
    const draft = {
      ...completeDraft({
        categoryId: cat.id,
        cityId: home.city.id,
        title: "e2e posted before the scope",
        step: 7,
      }),
      attributes: answers,
    };
    const first = await save(page, token, draft);
    expect(first["ok"], JSON.stringify(first)).toBe(true);
    const id = String(first["listing_id"]);
    const posted = await updateListingRow(
      id,
      { status: "active", published_first_at: new Date().toISOString() },
      { tag: "cms" },
    );
    expect(posted).not.toBeNull();
    // Both scoped away from the ad's market after it was posted.
    await scopeCategory(cat.id, { only: [there] });
    await scopeLink(cat.id, specs.number.id, { only: [there] });

    const edited = await rpc(page, "edit_my_listing", {
      p_listing_id: id,
      p_changes: { title: "e2e posted ad retitled" },
    });
    doorAnswer(edited, "edit");
    const row = await adminClient()
      .from("listings")
      .select("category_id, attributes, title")
      .eq("id", id)
      .single();
    expect(row.error).toBeNull();
    expect(row.data).toEqual({
      category_id: cat.id,
      attributes: answers,
      title: "e2e posted ad retitled",
    });
    // The scope is in force: a new ad of the same choices is refused.
    const fresh = await save(page, token, draft);
    expect(fresh["refusals"], JSON.stringify(fresh)).toEqual(
      expect.arrayContaining([expect.objectContaining({ reason: "categoryNotInMarket" })]),
    );
  });

  type ScratchOption = {
    value: string;
    label_en: string;
    parent?: string;
    markets?: { only: string[] };
  };
  const option = (value: string, more: Partial<ScratchOption> = {}): ScratchOption => ({
    value,
    label_en: `${value} label`,
    ...more,
  });

  /** A scratch single choice with its own options, linked to one category. */
  async function question(
    categoryId: string,
    options: ScratchOption[],
    link: { display_order: number; is_required?: boolean; example_use?: string },
    dependsOn: string | null = null,
  ) {
    const key = `e2e_exm_${rand()}`;
    definitions.push(key);
    const made = await adminClient()
      .from("attributes")
      .insert({
        attr_key: key,
        name_en: key,
        attr_type: "single_select",
        options,
        depends_on: dependsOn,
      })
      .select("id")
      .single();
    expect(made.error, `seeding ${key}`).toBeNull();
    if (!made.data) throw new Error(`no row answered for ${key}`);
    const id = String(made.data.id);
    const linked = await adminClient()
      .from("category_attribute_links")
      .insert({ category_id: categoryId, attribute_id: id, ...link })
      .select("id")
      .single();
    expect(linked.error, `linking ${key}`).toBeNull();
    if (!linked.data) throw new Error(`no link answered for ${key}`);
    return { id, key, linkId: String(linked.data.id) };
  }

  test("CMS-6 the examples route answers a market's lines from each leading question", async ({
    page,
  }) => {
    const here = await market();
    const there = await market();
    const first = await category();
    const led = await category();
    const rest = await category();
    const lone = await category();
    const caught = await adminClient()
      .from("categories")
      .update({ is_catchall: true })
      .eq("id", rest.id)
      .select("id");
    expect(caught.error).toBeNull();
    expect(caught.data).toHaveLength(1);

    const firstQuestion = await question(
      first.id,
      [option("a1"), option("a2", { markets: { only: [there] } }), option("a3")],
      { display_order: 1 },
    );
    await question(first.id, [option("z1"), option("z2")], { display_order: 2 });
    await question(led.id, [option("b1"), option("b2")], { display_order: 1 });
    const leading = await question(led.id, [option("c1"), option("c2")], {
      display_order: 2,
      example_use: "lead",
    });
    const restQuestion = await question(rest.id, [option("d1"), option("d2")], {
      display_order: 1,
    });
    const loneQuestion = await question(
      lone.id,
      [option("e1"), option("e2", { markets: { only: [there] } })],
      { display_order: 1 },
    );

    // Five callers of a market with no held answer: each is answered the same.
    const answers = await Promise.all(
      Array.from({ length: 5 }, () => page.request.get(`/api/categories/examples?market=${here}`)),
    );
    const bodies = await Promise.all(answers.map((answer) => answer.text()));
    expect(
      answers.map((answer) => answer.status()),
      bodies.join("\n").slice(0, 2000),
    ).toEqual([200, 200, 200, 200, 200]);
    expect(new Set(bodies).size).toBe(1);
    const { lines } = JSON.parse(bodies[0] ?? "") as {
      lines: Record<string, { label_en: string }[]>;
    };
    const labels = (id: string) => lines[id]?.map((entry) => entry.label_en);
    expect(labels(first.id)).toEqual(["a1 label", "a3 label"]);
    expect(labels(led.id)).toEqual(["c1 label", "c2 label"]);
    expect(labels(rest.id)).toBeUndefined();
    expect(labels(lone.id)).toBeUndefined();

    // The rule for one category, asked by itself: a line stands exactly where it
    // names a question with two answers to show (a catch-all has no line).
    const shown = new Map([
      [firstQuestion.linkId, 2],
      [leading.linkId, 2],
      [restQuestion.linkId, 2],
      [loneQuestion.linkId, 1],
    ]);
    for (const [cat, expected, catchAll] of [
      [first, firstQuestion, false],
      [led, leading, false],
      [rest, restQuestion, true],
      [lone, loneQuestion, false],
    ] as const) {
      const rule = await adminClient().rpc("category_example_question", {
        p_category_id: cat.id,
        p_market: here,
      });
      expect(rule.error, cat.slug).toBeNull();
      expect(rule.data, cat.slug).toBe(expected.linkId);
      expect(cat.id in lines, cat.slug).toBe(!catchAll && (shown.get(expected.linkId) ?? 0) >= 2);
    }
  });

  test("CMS-7 a required question whose parent is scoped away from a market is not asked there", async ({
    page,
  }) => {
    const here = await placedMarket();
    const elsewhere = await placedMarket();
    const { token } = await seller(page);
    const cat = await category();
    const parent = await question(cat.id, [option("p1"), option("p2")], { display_order: 1 });
    const child = await question(
      cat.id,
      [option("q1", { parent: "p1" }), option("q2", { parent: "p2" })],
      { display_order: 2, is_required: true },
      parent.id,
    );
    await scopeLink(cat.id, parent.id, { except: [here.code] });

    const askedAt = async (p_market: string) => {
      const answer = await rpc(page, "get_posting_schema", { p_category_id: cat.id, p_market });
      expect(answer.error).toBeNull();
      const schema = answer.data as { attributes: { attr_key: string }[] };
      return schema.attributes.map((entry) => entry.attr_key).sort();
    };
    expect(await askedAt(here.code)).toEqual([]);
    expect(await askedAt(elsewhere.code)).toEqual([parent.key, child.key].sort());

    const draft = (cityId: string) =>
      completeDraft({ categoryId: cat.id, cityId, title: "e2e child question draft", step: 7 });
    // Where both are asked the child is required.
    const refused = await save(page, token, {
      ...draft(elsewhere.city.id),
      attributes: { [parent.key]: "p1" },
    });
    expect(refused["refusals"], JSON.stringify(refused)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ attr_key: child.key, reason: "required" }),
      ]),
    );
    const saved = await save(page, token, draft(here.city.id));
    expect(saved["ok"], JSON.stringify(saved)).toBe(true);
  });
});
