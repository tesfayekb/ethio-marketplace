import { randomUUID } from "node:crypto";

import type { Locator, Page } from "@playwright/test";

import { en } from "../src/i18n/locales/en";
import { expect, test } from "./fixtures";
import { pageDoor } from "./helpers/door-callers";
import { failRead } from "./helpers/failing-read";
import { destroyCategoryBranch, seedCategoryBranch } from "./helpers/posting";
import { isCardTwin } from "./helpers/layout";
import { whilePageLives } from "./helpers/route-guard";
import { reapRoles } from "./helpers/screening-moves";
import { signInStaff } from "./helpers/staff-factor";
import { totpStep } from "./helpers/totp";
import {
  afterTotpStep,
  awaitGuardedOutcome,
  gotoReady,
  signInJobSuperAdmin,
  staleStepUpOnClient,
  stepUpIfPrompted,
} from "./helpers/ui";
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

/** The first line of a file of everyday words. */
const HEADER = "category_slug,language,word,fit,market,note";

const reads = ["admin_search_rules", "admin_search_languages"] as const;

test.describe("the search's rules (cursor-s5-c)", () => {
  const roles: string[] = [];
  const branches: string[][] = [];
  let words: string[] = [];

  test.afterEach(async () => {
    // a branch takes its categories' words with it
    for (const branch of branches.splice(0)) await destroyCategoryBranch(branch);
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

  test("SRU-3 the categories' everyday words: staff who may only look read them and write none; staff who may change them have a file judged, refused whole for one bad row, written, read back and one word taken away", async ({
    page,
  }) => {
    const { parent, leaf } = await seedCategoryBranch();
    branches.push([parent.slug, leaf.slug]);
    const word = `sru${letters()}`;
    const row = { category_slug: leaf.slug, language: "en", word, fit: "main" };
    const held = async () => {
      const { data, error } = await adminClient()
        .from("category_words")
        .select("id, word, fit, market, source")
        .eq("category_id", leaf.id);
      if (error) throw new Error(error.message);
      return data;
    };
    const set = (rows: unknown[], apply: boolean) =>
      pageDoor(page, "admin_category_words_set", { p_rows: rows, p_apply: apply });
    const answered = async (asked: ReturnType<typeof set>) => {
      const { data, error } = await asked;
      if (error !== null) throw new Error(`SRU-3: ${error}`);
      return data;
    };
    const nobody = "00000000-0000-4000-8000-000000000000";

    await staff(page, ["view"]);
    expect((await pageDoor(page, "admin_category_words")).error).toBeNull();
    expect((await set([row], true)).error).toBe("permissionDenied");
    expect((await pageDoor(page, "admin_category_word_clear", { p_id: nobody })).error).toBe(
      "permissionDenied",
    );

    await staff(page, ["view", "manage"]);
    expect(await answered(set([row, { ...row, language: "zz" }], true))).toMatchObject({
      applied: false,
      refused: [{ row: 2, reason: "unknownLanguage" }],
    });
    expect(await answered(set([row], false))).toMatchObject({ add: 1, applied: false });
    expect(await held()).toEqual([]);
    expect(await answered(set([row], true))).toMatchObject({ add: 1, applied: true });
    expect(await answered(set([row], true))).toMatchObject({ add: 0, change: 0, same: 1 });
    const [kept] = await held();
    expect(kept).toMatchObject({ word, fit: "main", market: null, source: "curator" });
    expect(
      await answered(pageDoor(page, "admin_category_words", { p_word: word.toUpperCase() })),
    ).toMatchObject({ rows: [{ id: kept?.id, categoryId: leaf.id, word }], next: null });
    await answered(pageDoor(page, "admin_category_word_clear", { p_id: kept?.id }));
    expect(await held()).toEqual([]);
  });
});

/**
 * STAGE 5, LANE L5B2 (DEC-948) — ADMIN › CATALOG › SEARCH AS STAFF MEET IT (search-page.tsx). The
 * names a test writes are its own words, removed in afterEach. A letter, a number and a language's
 * preparation are every visitor's at once, so ASP-2 lets no such write leave the browser: the door's
 * answer is stood in and what the page sends is read (the doors themselves are SRU-1 and SRU-2, and
 * the migration's proof). Truth is the service client's.
 */
test.describe("ADMIN SEARCH", () => {
  const roles: string[] = [];
  const branches: string[][] = [];
  let words: string[] = [];

  test.afterEach(async () => {
    // a branch takes its categories' words with it
    for (const branch of branches.splice(0)) await destroyCategoryBranch(branch);
    if (words.length > 0) {
      const gone = await adminClient().from("search_aliases").delete().in("term", words);
      expect(gone.error, "ASP: the names' cleanup").toBeNull();
    }
    words = [];
    await reapRoles(roles);
  });

  async function openConsole(page: Page) {
    await gotoReady(page, "/admin/search");
    await expect(page.getByTestId("search-numbers")).toBeVisible({ timeout: 20000 });
  }

  /** The twin of a block's table this width draws (it keeps cards through `lg`). */
  function drawn(page: Page, block: string): Locator {
    const section = page.getByTestId(`search-${block}`);
    return isCardTwin(page, 1024)
      ? section.getByTestId("data-table-cards")
      : section.locator("table");
  }

  async function names(term: string) {
    const { data, error } = await adminClient()
      .from("search_aliases")
      .select("id, term, alias")
      .eq("term", term);
    if (error) throw new Error(`[e2e:asp] the names of ${term}: ${error.message}`);
    return data;
  }

  test("ASP-1 the page opens from the menu's Catalog group; two names are added after the second sign-in, once: a blank and a name of two words are refused in words, Cancel writes nothing, the same pair again is refused; the box finds the pair, Remove asks first and takes it away, and one another person removed says so uf:A48.1 uf:A48.5 uf:A48.6 uf:A48.7 uf:A48.8 uf:A48.17", async ({
    page,
  }) => {
    const word = `asp${letters()}`;
    words.push(word);
    const { secret } = await signInJobSuperAdmin(page);
    const spentStep = totpStep();
    await openConsole(page);
    await expect(page.getByTestId("search-header")).toContainText(en["admin.section.search.title"]);

    const dialog = page.getByTestId("search-name-dialog");
    const submit = dialog.getByTestId("search-name-dialog-submit");
    const said = dialog.getByTestId("search-name-dialog-error");
    await page.getByTestId("search-names-add").click();
    await submit.click();
    await expect(dialog.getByTestId("form-field-refusal")).toHaveText([
      en["post.refusal.required"],
      en["post.refusal.required"],
    ]);
    await dialog.getByTestId("search-name-dialog-term").fill(word);
    await dialog.getByTestId("search-name-dialog-other").fill(`${word}b`);
    await dialog.getByTestId("search-name-dialog-cancel").click();
    await expect(dialog).toHaveCount(0);
    expect(await names(word), "ASP-1: Cancel wrote the pair").toEqual([]);

    await page.getByTestId("search-names-add").click();
    await dialog.getByTestId("search-name-dialog-term").fill(word);
    await dialog.getByTestId("search-name-dialog-other").fill("two words");
    await staleStepUpOnClient(page);
    await submit.click();
    await expect(page.getByTestId("step-up-modal")).toBeVisible({ timeout: 20000 });
    expect(await names(word), "ASP-1: written before the second sign-in").toEqual([]);
    await afterTotpStep(spentStep);
    await stepUpIfPrompted(page, secret, { typed: true });
    await expect(said).toHaveText(en["admin.search.names.error.oneWord"]);
    await dialog.getByTestId("search-name-dialog-other").fill(`${word}b`);
    await submit.click();
    await awaitGuardedOutcome(page, secret, {
      poll: async () => (await names(word)).length === 1,
      describe: "the two names written",
    });
    await expect(dialog).toHaveCount(0);
    await expect(page.getByTestId("search-notice")).toHaveText(en["admin.search.names.saved"]);
    const [row] = await names(word);
    expect(row).toMatchObject({ term: word, alias: `${word}b` });

    await page.getByTestId("search-names-add").click();
    await dialog.getByTestId("search-name-dialog-term").fill(`${word}b`);
    await dialog.getByTestId("search-name-dialog-other").fill(word);
    await submit.click();
    await awaitGuardedOutcome(page, secret, said);
    await expect(said).toHaveText(en["admin.search.names.error.pairExists"]);
    await dialog.getByTestId("search-name-dialog-cancel").click();

    await page.getByTestId("search-names-find").fill(`${word}b`);
    const list = drawn(page, "names");
    // a row's own id on the table; its card's ends in -card (data-table.tsx)
    const mine = `search-name-${row?.id}${isCardTwin(page, 1024) ? "-card" : ""}`;
    await expect(list.getByTestId(mine)).toHaveCount(1);
    await page.getByTestId("search-names-find").fill(`${word}zz`);
    await expect(page.getByTestId("search-names-empty").filter({ visible: true })).toHaveText(
      en["admin.search.noneFound"],
    );
    await page.getByTestId("search-names-find").fill(word);

    const remove = page.getByTestId("search-name-remove");
    const removing = list.getByTestId(`search-name-actions-${row?.id}-delete`);
    await removing.click();
    await expect(remove).toContainText(`${word}b`);
    await remove.getByTestId("search-name-remove-cancel").click();
    await expect(remove).toHaveCount(0);
    expect(await names(word), "ASP-1: Cancel removed the pair").toHaveLength(1);
    await removing.click();
    // another person takes the pair away while the question stands
    const gone = await adminClient().from("search_aliases").delete().eq("term", word);
    expect(gone.error).toBeNull();
    await remove.getByTestId("search-name-remove-submit").click();
    const refusal = remove.getByTestId("search-name-remove-error");
    await awaitGuardedOutcome(page, secret, refusal);
    await expect(refusal).toHaveText(en["admin.search.names.error.gone"]);
    await expect(removing).toHaveCount(0);

    const again = await adminClient()
      .from("search_aliases")
      .insert({ term: word, alias: `${word}c`, term_norm: word, alias_norm: `${word}c` })
      .select("id")
      .single();
    expect(again.error, "ASP-1: the second pair").toBeNull();
    await openConsole(page);
    await page.getByTestId("search-names-find").fill(word);
    await list.getByTestId(`search-name-actions-${again.data?.id}-delete`).click();
    await remove.getByTestId("search-name-remove-submit").click();
    await awaitGuardedOutcome(page, secret, {
      poll: async () => (await names(word)).length === 0,
      describe: "the two names removed",
    });
    await expect(remove).toHaveCount(0);
    await expect(page.getByTestId("search-notice")).toHaveText(en["admin.search.names.removed"]);
  });

  test("ASP-2 a letter, a number and a language's ads: each dialog refuses what cannot be sent, Cancel sends nothing, a good answer is sent once in the door's own shape, a refusal is said in words and the dialog stays uf:A48.3 uf:A48.4 uf:A48.9 uf:A48.10 uf:A48.11 uf:A48.12 uf:A48.14 uf:A48.15", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    // what each door was sent, and the refusal it gives until the test takes it away
    const sent: Array<[string, unknown]> = [];
    const refuse = new Map<string, string>();
    await page.route(
      (url) => /\/rpc\/admin_search_(fold_set|fold_clear|number_set|prepare)$/.test(url.pathname),
      whilePageLives(async (route) => {
        const door = new URL(route.request().url()).pathname.split("/").pop() ?? "";
        sent.push([door, route.request().postDataJSON()]);
        const code = refuse.get(door);
        await route.fulfill(
          code === undefined
            ? { json: { ok: true, queued: 2, more: false } }
            : { status: 400, json: { code: "P0D01", message: code, details: null, hint: null } },
        );
      }),
    );
    // a language of this test's own, that may be prepared whatever this database holds
    const scratch = {
      code: "qz",
      nameEn: "Scratch",
      nameNative: "Scratch",
      public: true,
      mayPrepare: true,
      held: 0,
      ready: 0,
      waiting: 0,
    };
    await page.route(
      (url) => url.pathname.endsWith("/rpc/admin_search_languages"),
      whilePageLives(async (route) => {
        const response = await route.fetch();
        const real = (await response.json()) as { ads: number; languages: unknown[] };
        await route.fulfill({
          response,
          json: { ...real, languages: [scratch, ...real.languages] },
        });
      }),
    );
    await openConsole(page);
    const say = async (dialog: string, door: string, code: string, words: string) => {
      refuse.set(door, code);
      await page.getByTestId(`${dialog}-submit`).click();
      const line = page.getByTestId(`${dialog}-error`);
      await awaitGuardedOutcome(page, secret, line);
      await expect(line).toHaveText(words);
      await expect(page.getByTestId(dialog)).toBeVisible();
      refuse.delete(door);
      sent.length = 0;
    };
    const go = async (dialog: string, done: string) => {
      await page.getByTestId(`${dialog}-submit`).click();
      await awaitGuardedOutcome(page, secret, {
        poll: async () => (await page.getByTestId(dialog).count()) === 0,
        describe: `${dialog} closed`,
      });
      await expect(page.getByTestId("search-notice")).toHaveText(done);
      return sent.splice(0);
    };

    // a letter: Tifinagh, whose rows no migration writes
    const letter = "search-letter-dialog";
    await page.getByTestId("search-letters-add").click();
    await page.getByTestId(`${letter}-from`).fill("ⴰⴱ");
    await page.getByTestId(`${letter}-to`).fill("ⴱ");
    await page.getByTestId(`${letter}-submit`).click();
    await expect(page.getByTestId(`${letter}-error`)).toHaveText(
      en["admin.search.letters.error.badValue"].replace("{max}", "200"),
    );
    await page.getByTestId(`${letter}-cancel`).click();
    expect(sent, "ASP-2: a letter sent before a good answer").toEqual([]);
    await page.getByTestId("search-letters-add").click();
    await page.getByTestId(`${letter}-from`).fill("ⴰ");
    await page.getByTestId(`${letter}-to`).fill("ⴱ");
    await say(letter, "admin_search_fold_set", "foldChain", en["admin.search.letters.error.chain"]);
    expect(await go(letter, en["admin.search.letters.saved"])).toEqual([
      ["admin_search_fold_set", { p_from: "ⴰ", p_to: "ⴱ", p_script: "tifinagh", p_note: "" }],
    ]);

    // the box finds a stored letter by itself; its row asks before it takes it away
    const { data: stored, error } = await adminClient()
      .from("search_folds")
      .select("from_char, to_char")
      .order("from_char")
      .limit(1)
      .single();
    expect(error, "ASP-2: the stored letters").toBeNull();
    const from = stored?.from_char ?? "";
    await page.getByTestId("search-letters-find").fill(from);
    const code = (from.codePointAt(0) ?? 0).toString(16);
    await drawn(page, "letters").getByTestId(`search-letter-actions-${code}-delete`).click();
    await expect(page.getByTestId("search-letter-remove")).toContainText(from);
    expect(await go("search-letter-remove", en["admin.search.letters.removed"])).toEqual([
      ["admin_search_fold_clear", { p_from: from }],
    ]);

    // a number, inside the bounds its row holds
    const number = "search-number-dialog";
    const change = drawn(page, "numbers").getByTestId(
      "search-number-actions-fuzzy_candidates-edit",
    );
    await change.click();
    await page.getByTestId(`${number}-value`).fill("11");
    await page.getByTestId(`${number}-submit`).click();
    await expect(page.getByTestId(`${number}-error`)).toContainText("10");
    expect(sent, "ASP-2: a number sent past its bounds").toEqual([]);
    await page.getByTestId(`${number}-value`).fill("4");
    await say(
      number,
      "admin_search_number_set",
      "nothingChanged",
      en["admin.search.numbers.error.nothingChanged"],
    );
    expect(await go(number, en["admin.search.numbers.saved"])).toEqual([
      ["admin_search_number_set", { p_key: "fuzzy_candidates", p_value: 4 }],
    ]);

    // the ads of a language
    const prepare = "search-language-prepare";
    const actions = drawn(page, "languages").getByTestId("search-language-actions-qz-more");
    await actions.click();
    await page.getByTestId("search-language-actions-qz-more-prepare").click();
    await expect(page.getByTestId(prepare)).toContainText("Scratch");
    await page.getByTestId(`${prepare}-cancel`).click();
    expect(sent, "ASP-2: Cancel prepared").toEqual([]);
    await actions.click();
    await page.getByTestId("search-language-actions-qz-more-prepare").click();
    await say(
      prepare,
      "admin_search_prepare",
      "nothingChanged",
      en["admin.search.languages.error.nothingLeft"],
    );
    expect(
      await go(
        prepare,
        en["admin.search.languages.prepared"]
          .replace("{language}", "Scratch")
          .replace("{count}", "2"),
      ),
    ).toEqual([["admin_search_prepare", { p_language: "qz" }]]);
  });

  test("ASP-4 a file of everyday words: another file is refused in words, a refused line is named and nothing of its file is saved, a good file says what it does and is saved after the second sign-in; the box finds the word with its category, and Remove asks first and takes it away uf:A48.18 uf:A48.19 uf:A48.20 uf:A48.21 uf:A48.22", async ({
    page,
  }) => {
    const { parent, leaf } = await seedCategoryBranch();
    branches.push([parent.slug, leaf.slug]);
    const word = `asp${letters()}`;
    const held = async () => {
      const { data, error } = await adminClient()
        .from("category_words")
        .select("id, word, lang, fit, market")
        .eq("category_id", leaf.id);
      if (error) throw new Error(`[e2e:asp] the category's words: ${error.message}`);
      return data;
    };
    const { secret } = await signInJobSuperAdmin(page);
    const spentStep = totpStep();
    await openConsole(page);
    const choose = async (rows: readonly string[], header = HEADER) => {
      const opened = page.waitForEvent("filechooser");
      await page.getByTestId("search-words-upload").click();
      await (
        await opened
      ).setFiles({
        name: "words.csv",
        mimeType: "text/csv",
        buffer: Buffer.from([header, ...rows].join("\n")),
      });
    };
    const good = `${leaf.slug},en,${word},main,,`;
    const dialog = page.getByTestId("search-words-dialog");
    const said = dialog.getByTestId("search-words-dialog-error");

    await choose(["1,2"], "a,b");
    await expect(page.getByTestId("search-words-problem")).toHaveText(
      en["admin.search.words.error.badFile"],
    );

    await staleStepUpOnClient(page);
    await choose([good, `${leaf.slug},zz,${word},main,,`]);
    await expect(page.getByTestId("step-up-modal")).toBeVisible({ timeout: 20000 });
    await afterTotpStep(spentStep);
    await stepUpIfPrompted(page, secret, { typed: true });
    await expect(dialog.getByTestId("search-words-refused")).toContainText(
      en["admin.search.words.row.unknownLanguage"],
      { timeout: 20000 },
    );
    await dialog.getByTestId("search-words-dialog-submit").click();
    await expect(said).toHaveText(en["admin.search.words.error.refused"]);
    await dialog.getByTestId("search-words-dialog-cancel").click();
    await expect(dialog).toHaveCount(0);
    expect(await held(), "ASP-4: a refused file was saved").toEqual([]);

    await choose([good]);
    await awaitGuardedOutcome(page, secret, dialog);
    await expect(dialog).toContainText(
      en["admin.search.words.judged.body"]
        .replace("{add}", "1")
        .replace("{change}", "0")
        .replace("{same}", "0"),
    );
    expect(await held(), "ASP-4: saved before Save was pressed").toEqual([]);
    await dialog.getByTestId("search-words-dialog-submit").click();
    await awaitGuardedOutcome(page, secret, {
      poll: async () => (await held()).length === 1,
      describe: "the everyday word written",
    });
    await expect(dialog).toHaveCount(0);
    await expect(page.getByTestId("search-notice")).toHaveText(en["admin.search.words.saved"]);
    const [row] = await held();
    expect(row).toMatchObject({ word, lang: "en", fit: "main", market: null });

    const list = drawn(page, "words");
    const mine = list.getByTestId(`search-word-${row?.id}${isCardTwin(page, 1024) ? "-card" : ""}`);
    await page.getByTestId("search-words-find").fill(word);
    await expect(mine).toContainText(word);
    await expect(mine).toContainText(en["admin.search.words.market.every"]);
    await page.getByTestId("search-words-find").fill(`${word}zz`);
    await expect(page.getByTestId("search-words-empty").filter({ visible: true })).toHaveText(
      en["admin.search.noneFound"],
    );
    await page.getByTestId("search-words-find").fill(word);

    const remove = page.getByTestId("search-word-remove");
    const removing = list.getByTestId(`search-word-actions-${row?.id}-delete`);
    await removing.click();
    await expect(remove).toContainText(word);
    await remove.getByTestId("search-word-remove-cancel").click();
    await expect(remove).toHaveCount(0);
    expect(await held(), "ASP-4: Cancel removed the word").toHaveLength(1);
    await removing.click();
    await remove.getByTestId("search-word-remove-submit").click();
    await awaitGuardedOutcome(page, secret, {
      poll: async () => (await held()).length === 0,
      describe: "the everyday word removed",
    });
    await expect(remove).toHaveCount(0);
    await expect(page.getByTestId("search-notice")).toHaveText(en["admin.search.words.removed"]);
    await expect(removing).toHaveCount(0);
  });

  test("ASP-3 staff who may only look see the five tables and no verb; a failed read is its own block's, the languages stand, and Retry reads; staff without the permission are not shown the page uf:A48.1 uf:A48.16", async ({
    page,
  }) => {
    // a fresh database holds no everyday word, and a list without a row draws no table
    const { parent, leaf } = await seedCategoryBranch();
    branches.push([parent.slug, leaf.slug]);
    const put = await adminClient()
      .from("category_words")
      .insert({
        category_id: leaf.id,
        lang: "en",
        word: `asp${letters()}`,
        fit: "main",
        source: "curator",
      });
    expect(put.error, "ASP-3: its own everyday word").toBeNull();
    const viewer = await leaseUser();
    await grantScratchRole(
      viewer.id,
      [
        ["admin_panel", "access"],
        ["search", "view"],
      ],
      roles,
    );
    await signInStaff(page, viewer);
    const read = await failRead(page, "/rest/v1/rpc/admin_search_rules");
    await gotoReady(page, "/admin/search");
    // the page's reader asks again by itself before it says so
    await expect(page.getByTestId("search-error")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("search-languages-ads")).toBeVisible();
    read.on = false;
    await page.getByTestId("search-error-retry").click();
    for (const block of ["languages", "words", "names", "letters", "numbers"])
      await expect(drawn(page, block), block).toBeVisible({ timeout: 20000 });
    await expect(page.locator('[data-testid^="search-"][data-testid*="-actions-"]')).toHaveCount(0);
    await expect(page.getByTestId("search-words-upload")).toHaveCount(0);
    await expect(page.getByTestId("search-names-add")).toHaveCount(0);
    await expect(page.getByTestId("search-letters-add")).toHaveCount(0);

    const other = await leaseUser();
    await grantScratchRole(
      other.id,
      [
        ["admin_panel", "access"],
        ["listings", "view"],
      ],
      roles,
    );
    await signInStaff(page, other);
    await gotoReady(page, "/admin/search");
    await expect(page.getByTestId("admin-section-search")).toHaveCount(0);
  });
});
