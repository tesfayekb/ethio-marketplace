import { randomUUID } from "node:crypto";

import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { pageDoor } from "./helpers/door-callers";
import { reapRoles } from "./helpers/screening-moves";
import { signInStaff } from "./helpers/staff-factor";
import { adminClient, grantScratchRole, leaseUser } from "./helpers/users";

/**
 * STAGE 5, LANE C5C — THE SEARCH'S RULES IN STAFF'S HANDS: the doors of the admin Search page (its
 * screen is lane L5B's), asked from a signed-in browser. A letter's rule and a number are every
 * visitor's at once and a changed letter rebuilds the category finder, so no test here writes one:
 * the migration's own proof does, under a rollback. The names written are this test's own words.
 */

/** A word of this test alone: letters only, as a name of one word is. */
const letters = () =>
  randomUUID()
    .replace(/-/g, "")
    .replace(/\d/g, (digit) => "ghijkmnopr"[Number(digit)] ?? "")
    .slice(0, 12);

const reads = ["admin_search_rules", "admin_search_languages"] as const;

test.describe("the search's rules (cursor-s5-c)", () => {
  const roles: string[] = [];
  let words: string[] = [];

  test.afterEach(async () => {
    if (words.length > 0) {
      const gone = await adminClient().from("search_aliases").delete().in("term", words);
      expect(gone.error, "SRU: the names' cleanup").toBeNull();
    }
    words = [];
    await reapRoles(roles);
  });

  const staff = async (page: Page, actions: readonly string[]) => {
    const user = await leaseUser();
    const search = actions.map((action): [string, string] => ["search", action]);
    await grantScratchRole(user.id, [["admin_panel", "access"], ...search], roles);
    await signInStaff(page, user);
    return user;
  };
  const names = async (term: string) => {
    const { data, error } = await adminClient()
      .from("search_aliases")
      .select("id, term, alias")
      .eq("term", term);
    if (error) throw new Error(error.message);
    return data;
  };

  test("SRU-1 staff without the permission are refused all eight doors; staff who may only look read both and are refused the six writes, and nothing is written", async ({
    page,
  }) => {
    const word = `sru${letters()}`;
    words.push(word);
    const writes: Array<[string, Record<string, unknown>]> = [
      ["admin_search_fold_set", { p_from: "ⴰ", p_to: "ⴱ", p_script: "scratch", p_note: null }],
      ["admin_search_fold_clear", { p_from: "ⴰ" }],
      ["admin_search_name_set", { p_term: word, p_other: `${word}b` }],
      ["admin_search_name_clear", { p_id: "00000000-0000-4000-8000-000000000000" }],
      ["admin_search_number_set", { p_key: "no-such-number", p_value: 1 }],
      ["admin_search_prepare", { p_language: "zz" }],
    ];
    await staff(page, []);
    for (const door of reads)
      expect((await pageDoor(page, door)).error, `SRU-1 no permission: ${door}`).toBe(
        "permissionDenied",
      );
    for (const [door, args] of writes)
      expect((await pageDoor(page, door, args)).error, `SRU-1 no permission: ${door}`).toBe(
        "permissionDenied",
      );

    await staff(page, ["view"]);
    const rules = await pageDoor(page, "admin_search_rules");
    expect(rules.error).toBeNull();
    expect(Object.keys(rules.data as object).sort()).toEqual([
      "folds",
      "names",
      "numbers",
      "version",
      "waiting",
    ]);
    const languages = await pageDoor(page, "admin_search_languages");
    expect(languages.error).toBeNull();
    expect(Object.keys(languages.data as object).sort()).toEqual(["ads", "languages"]);
    for (const [door, args] of writes)
      expect((await pageDoor(page, door, args)).error, `SRU-1 the viewer: ${door}`).toBe(
        "permissionDenied",
      );
    expect(await names(word)).toEqual([]);
  });

  test("SRU-2 staff who may change them add two names of one thing and take them away; a pair that exists, a name of two words, a letter, a number and a language out of bounds are each refused by code", async ({
    page,
  }) => {
    const word = `sru${letters()}`;
    words.push(word, `${word}B`);
    await staff(page, ["view", "manage"]);
    const said = async (door: string, args: Record<string, unknown>) =>
      (await pageDoor(page, door, args)).error;

    const set = await pageDoor(page, "admin_search_name_set", {
      p_term: word,
      p_other: `${word}b`,
    });
    expect(set.error).toBeNull();
    const [row] = await names(word);
    expect(row).toMatchObject({ term: word, alias: `${word}b` });
    expect(set.data).toMatchObject({ ok: true, id: row?.id });
    expect(await said("admin_search_name_set", { p_term: `${word}B`, p_other: word })).toBe(
      "pairExists",
    );
    expect(await said("admin_search_name_set", { p_term: word, p_other: "two words" })).toBe(
      "oneWord",
    );
    expect(await said("admin_search_name_set", { p_term: word, p_other: word })).toBe("sameWord");
    expect(await names(`${word}B`)).toEqual([]);

    expect(
      await said("admin_search_fold_set", {
        p_from: "ab",
        p_to: "c",
        p_script: "latin",
        p_note: null,
      }),
    ).toBe("badValue");
    expect(await said("admin_search_fold_clear", { p_from: "ⴰ" })).toBe("nothingChanged");
    expect(await said("admin_search_number_set", { p_key: "no-such-number", p_value: 1 })).toBe(
      "badValue",
    );
    expect(await said("admin_search_prepare", { p_language: "zz" })).toBe("languageNotReady");

    expect((await pageDoor(page, "admin_search_name_clear", { p_id: row?.id })).error).toBeNull();
    expect(await names(word)).toEqual([]);
    expect(await said("admin_search_name_clear", { p_id: row?.id })).toBe("nothingChanged");
    const { data: trail, error } = await adminClient()
      .from("audit_log")
      .select("action")
      .eq("entity_type", "search_rule")
      .eq("entity_id", row?.id ?? "");
    expect(error).toBeNull();
    expect((trail ?? []).map((line) => line.action).sort()).toEqual([
      "search.name.clear",
      "search.name.set",
    ]);
  });
});
