import { readFile } from "node:fs/promises";

import { expect, test } from "./fixtures";
import { chooseFilter, chooseInList } from "./helpers/filters";

import { en } from "../src/i18n/locales/en";
import { FENCE_PREFIX_LIST } from "./global-setup";
import { fillOf, isRedFill } from "./helpers/colors";
import {
  describeStringsPage,
  describeSwitcher,
  expectNoHorizontalOverflow,
  gotoReady,
  stepUpIfPrompted,
  waitForHydration,
  signInJobSuperAdmin,
} from "./helpers/ui";
import { doorAnswer } from "./helpers/door-answer";
import { pageDoor } from "./helpers/door-callers";
import { asStaff, staffSession } from "./helpers/staff-factor";
import { adminClient, grantScratchRole, leaseUser, type Permission } from "./helpers/users";
import {
  langRow,
  actionsOf,
  langMenuItem,
  stringRow,
  surfaceControl,
  expansionControl,
  slug,
  scratchAxes,
  scratchKey,
  SCRATCH_PREFIX,
  bulkFence,
  approveFence,
  ensureFenceLanguage,
  seedScratchKey,
  reapScratchKey,
  dumpRevisions,
  serializeRevisions,
} from "./helpers/translations";
import { fromCsv, fromXliff } from "../src/features/admin/translations/io-formats";
import { isPseudo, PSEUDO_LANG } from "../src/features/admin/translations/pseudo";
import { errorText } from "../src/lib/error-text";
/**
 * Phases U4f/U4g/U4i — publication gate, bulk approval, roster order, orphans,
 * export/import and pseudo-localization.
 *
 * L1 (DEC-037): split out of admin-translations.spec.ts with its titles, tags
 * and fixture identities unchanged (INC-159 shard balance).
 *//**
 * U4f (INC-098) — THE PUBLICATION GATE GOVERNS CHOICE, NOT ONLY DATA.
 *
 * The switcher's options must EQUAL the gate's own list (the `languages` public
 * SELECT: enabled_public OR is_base, ordered by sort), the admin-only fence
 * language must never appear, and a forced non-public `?lang=` must render the
 * base language. No real language is toggled by this test: it reads the gate
 * and asserts the UI agrees with it.
 */
test.describe("U4f — publication gate governs language choice", () => {
  test(
    "TR-17: switcher options equal the DB public list; a non-public ?lang falls back",
    { tag: "@global-state" },
    async ({ page }) => {
      test.info().annotations.push({ type: "global-state", description: "INC-117" });
      const supabase = adminClient();
      const { data, error } = await supabase
        .from("languages")
        .select("code, sort")
        .or("enabled_public.eq.true,is_base.eq.true")
        .order("sort", { ascending: true });
      if (error || !data)
        throw new Error(`[e2e:u4f] public language read failed: ${error?.message}`);
      // U4g-30 (INC-117) — FENCES ARE TRANSIENT TEST STATE. A concurrent TR-22
      // publishes its own fence for the duration of its run, so the fence code
      // can appear in the DB list, in the rendered options, or in only one of
      // them depending on when each side was read. It is filtered out of BOTH
      // sides before the set comparison; real languages alone are compared.
      const withoutFences = (codes: string[]) =>
        codes.filter((code) => !FENCE_PREFIX_LIST.some((prefix) => code.startsWith(prefix))).sort();
      // U4g — roster order is now operator-editable (TR-20 moves rows), so the
      // switcher is compared as a SET; ORDER is TR-20's own assertion.
      const expected = withoutFences(data.map((row) => row.code as string));
      expect(expected.length, "the gate must publish at least the base language").toBeGreaterThan(
        0,
      );

      await gotoReady(page, "/");
      await page.getByTestId("language-switcher").click();
      await expect
        .poll(
          async () =>
            withoutFences(
              await page
                .locator("[data-testid^='language-option-']")
                .evaluateAll((nodes) =>
                  nodes.map((n) =>
                    (n.getAttribute("data-testid") ?? "").replace("language-option-", ""),
                  ),
                ),
            ),
          { timeout: 15000, message: "switcher options never matched the gate's public list" },
        )
        .toEqual(expected)
        // U4g-21 (INC-113): a gate-list mismatch dumps the provider snapshot.
        .catch(async (error: unknown) => {
          throw new Error(`${errorText(error)}\n\n${await describeSwitcher(page)}`);
        });
      await page.keyboard.press("Escape");

      // A forced non-public code is refused: the runtime renders the base language.
      await gotoReady(page, "/?lang=om");
      await expect(page.locator("html")).toHaveAttribute("lang", "en", { timeout: 15000 });
    },
  );
});

/**
 * U4g — BULK APPROVAL, ROSTER ORDER, ORPHANED KEYS.
 *
 * Every mutating case works inside the fence language (INC-097d): approve-all
 * and key sync are SWEEPS by construction, so they may only sweep a surface no
 * other spec — and no operator — depends on.
 */
test.describe("U4g bulk approval, order and orphans", () => {
  /**
   * INC-1367 — WHAT A TEST SEEDS IS NAMED WHEN IT IS MADE AND REMOVED IN A HOOK. A `finally` inside
   * a test body does not run when the body's own timeout stops it; an `afterEach` does (J3). Each
   * list is the keys of one shape of removal, emptied by the hook below in the order the tests'
   * own `finally` blocks removed them: a key's revisions and its row, a companion row, a key never
   * created, a fence's seeded chrome rows, a scratch language with its rows.
   */
  const revisedKeys: string[] = [];
  const companionKeys: string[] = [];
  const ghostKeys: string[] = [];
  const fenceSeeds: Array<{ fence: string; keys: string[] }> = [];
  const scratchLanguages: Array<{ code: string; keys: string[] }> = [];
  /** TR-46 and TR-47: the leased staff account and its scratch roles, removed in the hook (J3). */
  const kitUsers: string[] = [];
  const kitRoles: string[] = [];
  /** TR-49: the base texts it planted (a sample needs 200), removed in batches in the hook (J3). */
  const plantedBase: string[] = [];
  test.afterEach(async () => {
    test.setTimeout(60_000);
    const supabase = adminClient();
    const planted = plantedBase.splice(0);
    for (let at = 0; at < planted.length; at += 100) {
      const batch = planted.slice(at, at + 100);
      await supabase.from("ui_translation_revisions").delete().in("key", batch);
      await supabase.from("ui_translations").delete().in("key", batch);
    }
    for (const key of revisedKeys.splice(0)) {
      await supabase.from("ui_translation_revisions").delete().eq("key", key);
      await reapScratchKey(key);
    }
    for (const own of companionKeys.splice(0)) await reapScratchKey(own);
    for (const ghost of ghostKeys.splice(0))
      await adminClient().from("ui_translations").delete().eq("key", ghost);
    for (const { fence, keys } of fenceSeeds.splice(0))
      await supabase.from("ui_translations").delete().eq("lang_code", fence).in("key", keys);
    for (const { code, keys } of scratchLanguages.splice(0)) {
      // Idempotent residue sweep: the flow under test normally did all of this.
      for (const key of keys) {
        await supabase.from("ui_translation_revisions").delete().eq("key", key);
        await supabase.from("ui_translations").delete().eq("key", key);
      }
      await supabase.from("languages").delete().eq("code", code);
    }
    for (const userId of kitUsers.splice(0)) {
      await supabase.from("translator_languages").delete().eq("user_id", userId);
    }
    for (const roleId of kitRoles.splice(0)) {
      await supabase.from("user_roles").delete().eq("role_id", roleId);
      await supabase.from("role_permissions").delete().eq("role_id", roleId);
      await supabase.from("roles").delete().eq("id", roleId);
    }
  });

  /** A stamp of a task that answered, as a verdict hands it and a switch holds it (stage 2, T4). */
  type AiStamp = { task: string; version: number; model: string };

  /** The stamps a verdict's note names (`tasks`), each read by shape; a note without them fails the test. */
  function stampsOf(note: unknown): AiStamp[] {
    const tasks =
      typeof note === "object" && note !== null && !Array.isArray(note)
        ? Object.entries(note).find(([name]) => name === "tasks")?.[1]
        : undefined;
    if (!Array.isArray(tasks) || tasks.length === 0)
      throw new Error(`[e2e:stage2-t4] a note with no stamps: ${JSON.stringify(note)}`);
    return tasks.map((entry): AiStamp => {
      if (typeof entry !== "object" || entry === null) throw new Error("[e2e:stage2-t4] a stamp");
      const fields = Object.fromEntries(Object.entries(entry));
      const { task, version, model } = fields;
      if (typeof task !== "string" || typeof version !== "number" || typeof model !== "string")
        throw new Error(`[e2e:stage2-t4] a stamp of the wrong shape: ${JSON.stringify(entry)}`);
      return { task, version, model };
    });
  }

  /** The row of `languages` that names the switch: its flag, its stamps and its closing time. */
  async function switchOf(code: string) {
    const { data, error } = await adminClient()
      .from("languages")
      .select("ai_approval, ai_approval_tasks, ai_approval_shut_at")
      .eq("code", code)
      .single();
    if (error) throw new Error(`[e2e:stage2-t4] switch read failed: ${error.message}`);
    return data;
  }

  /**
   * A scratch language of this test's own (J1), registered for the hook; `ai_approval` set by the harness's service client only.
   * `lettersOnly` writes each digit of the suffix as the letter of the same place in the alphabet's first ten
   * (a for 0 … j for 9): the translate route takes `^[a-z]{2,8}(-[a-z]{2,8})?$` as a language, and a digit refuses it.
   */
  async function kitLanguage(
    tag: string,
    aiApproval: boolean,
    lettersOnly = false,
    stamps: readonly AiStamp[] | null = null,
  ) {
    // A switch that is on holds the stamps of the pair it was opened under (stage 2, T4: DEC-582).
    if (aiApproval && (stamps === null || stamps.length === 0))
      throw new Error(`[e2e:stage2-t4] ${tag}: a language opened with no stamps`);
    const raw = scratchAxes(tag)
      .replace(/[^a-z0-9]/gi, "")
      .toLowerCase()
      .slice(-8);
    const suffix = lettersOnly
      ? raw.replace(/[0-9]/g, (digit) => String.fromCharCode(97 + Number(digit)))
      : raw;
    const code = `zzq-${suffix}`;
    const entry = { code, keys: [] as string[] };
    scratchLanguages.push(entry);
    const { error } = await adminClient()
      .from("languages")
      .upsert(
        {
          code,
          name_en: `E2E Scratch ${code}`,
          name_native: "E2E",
          enabled_admin: true,
          enabled_public: false,
          ai_approval: aiApproval,
          ai_approval_tasks:
            aiApproval && stamps !== null ? stamps.map((stamp) => ({ ...stamp })) : null,
        },
        { onConflict: "code" },
      );
    if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
    return entry;
  }

  /** The leased staff account holds exactly `wanted` from now on: its earlier scratch role is unassigned, a new one granted. */
  async function holdsOnly(userId: string, wanted: readonly Permission[]) {
    const { error } =
      kitRoles.length > 0
        ? await adminClient()
            .from("user_roles")
            .delete()
            .eq("user_id", userId)
            .in("role_id", kitRoles)
        : { error: null };
    if (error)
      throw new Error(`[e2e:stage2-t2] unassigning the earlier role failed: ${error.message}`);
    if (wanted.length > 0) await grantScratchRole(userId, wanted, kitRoles);
  }

  /** A staff reader's answer: no error, an object (a reader answers its data, not an envelope). */
  function readOf(call: { data: unknown; error: unknown }, what: string): Record<string, unknown> {
    const { data, error } = call;
    if (error) throw new Error(`[e2e:stage2-t2] ${what}: ${errorText(error)}`);
    if (typeof data !== "object" || data === null || Array.isArray(data))
      throw new Error(`[e2e:stage2-t2] ${what}: no object answer: ${JSON.stringify(data)}`);
    return Object.fromEntries(Object.entries(data));
  }

  /** A door answer's list at `name`, each item narrowed to an object. */
  function itemsOf(answer: Record<string, unknown>, name: string): Array<Record<string, unknown>> {
    const list = answer[name];
    if (!Array.isArray(list))
      throw new Error(`[e2e:stage2-t2] no list ${name}: ${JSON.stringify(answer)}`);
    return list.filter(
      (item): item is Record<string, unknown> => typeof item === "object" && item !== null,
    );
  }

  test("TR-19 approve-all approves reviewed rows and skips flagged ones @global-state", async ({
    page,
  }) => {
    test.info().annotations.push({ type: "global-state", description: "INC-117" });
    test.setTimeout(120_000);

    const fence = approveFence();
    await ensureFenceLanguage(fence);
    // U4g-6 (INC-101): approve-all is a SWEEP — it owns its own fence so it can
    // never approve TR-12's pending rows in the shared one.
    const supabase = adminClient();
    const base = scratchKey("tr19");
    const reviewed = [`${base}.a`, `${base}.b`, `${base}.c`];
    const flagged = `${base}.flagged`;
    const keys = [...reviewed, flagged];
    revisedKeys.push(...keys);
    for (const key of keys) await seedScratchKey(key, `Approve source ${key}`, fence);
    // Three machine rows waiting for review, one flagged row that must survive.
    const { error: seedError } = await supabase.from("ui_translations").upsert(
      [
        ...reviewed.map((key) => ({
          key,
          lang_code: fence,
          value: `⟪${fence}⟫ pending`,
          status: "machine",
          machine: true,
          flagged: false,
        })),
        {
          key: flagged,
          lang_code: fence,
          value: `⟪${fence}⟫ broken`,
          status: "machine",
          machine: true,
          flagged: true,
          flag_note: "placeholder mismatch",
        },
      ],
      { onConflict: "key,lang_code" },
    );
    if (seedError) throw new Error(`[e2e:u4g] TR-19 seeding failed: ${seedError.message}`);

    // U4g-20 (INC-112) — NAMED PHASES (J-law). The previous shape was one
    // anonymous 120s budget: the report carried a footer-only snapshot and
    // no indication of which interaction stalled. Every step below owns a
    // budget strictly shorter than the test's, and rethrows with the shared
    // describeStringsPage dump (route + query cache + testid presence).
    const step = async (name: string, body: () => Promise<void>) =>
      test.step(name, async () => {
        try {
          await body();
        } catch (error) {
          throw new Error(
            `${errorText(error)}\n\n[INC-112] phase: ${name}\n${await describeStringsPage(page)}`,
          );
        }
      });

    let secret = "";
    await step("TR-19 sign-in", async () => {
      const signed = await signInJobSuperAdmin(page);
      secret = signed.secret;
    });

    await step("TR-19 open fence page", async () => {
      // INC-182 (J7) — ANCHOR ON THE SEEDED ROWS, NOT ON PAGE ONE. The fence
      // catalog is a thousand keys deep, so four freshly seeded rows are on
      // no first page by construction. The list's search lives in the URL
      // (`?q=`), so the page is OPENED already narrowed to this test's own
      // scratch prefix: no debounce race, and a reload keeps the anchor.
      await gotoReady(page, `/admin/translations/${fence}?q=${encodeURIComponent(base)}`);
      await expect(page.getByTestId("approve-all-bar")).toBeVisible({ timeout: 20000 });
    });

    await step("TR-19 seed check", async () => {
      // Every seeded row is written BEFORE the page is opened (above), and
      // the page's own rows query must have SEEN all four before the sweep
      // runs — otherwise "approved nothing" is indistinguishable from "never
      // loaded". The poll reloads once per turn (keeping `?q=`) so a query
      // cached before the seed cannot stick.
      await expect
        .poll(
          async () => {
            const present = await Promise.all(
              keys.map((key) => stringRow(page, slug(key)).count()),
            );
            const seen = present.filter((count) => count > 0).length;
            if (seen < keys.length) await page.reload({ waitUntil: "domcontentloaded" });
            return seen;
          },
          {
            timeout: 30000,
            message: "the strings list never rendered all four seeded TR-19 rows",
          },
        )
        .toBe(keys.length);
      // The sweep is server-side over the whole language, so it is started
      // from the narrowed view the seeded rows are provably in.
      await expect(page.getByTestId("approve-all-start")).toBeEnabled({ timeout: 20000 });
    });

    await step("TR-19 approve-all start", async () => {
      await page.getByTestId("approve-all-start").click({ timeout: 15000 });
    });

    await step("TR-19 confirm", async () => {
      await expect(page.getByTestId("approve-all-confirm")).toBeVisible({ timeout: 15000 });
      await page.getByTestId("approve-all-confirm-run").click({ timeout: 15000 });
    });

    await step("TR-19 step-up", async () => {
      await stepUpIfPrompted(page, secret);
    });

    await step("TR-19 summary", async () => {
      await expect(page.getByTestId("approve-all-summary")).toBeVisible({ timeout: 30000 });
    });

    await step("TR-19 poll DB truth", async () => {
      // DB truth per key (J4): reviewed → approved, flagged → untouched.
      for (const key of reviewed) {
        await expect
          .poll(
            async () => {
              const { data, error } = await supabase
                .from("ui_translations")
                .select("status, approved_by")
                .eq("key", key)
                .eq("lang_code", fence)
                .maybeSingle();
              if (error) throw new Error(`[e2e:u4g] read failed for ${key}: ${error.message}`);
              return `${data?.status ?? "none"}|${data?.approved_by === null ? "noactor" : "actor"}`;
            },
            { timeout: 20000, message: `TR-19 ${key} never became approved` },
          )
          .toBe("approved|actor");

        // The approval captured its own revision (one per approved row).
        let dump = "unread";
        await expect
          .poll(
            async () => {
              const revisions = await dumpRevisions(key, fence, "[e2e:u4g]");
              dump = serializeRevisions(revisions);
              return revisions.filter((row) => row.action === "approve").length;
            },
            { timeout: 20000, message: `TR-19 expected one approve revision for ${key}` },
          )
          .toBe(1)
          .catch(async (error: unknown) => {
            throw new Error(
              `[e2e:u4g] TR-19 revision mismatch for ${key}:\n${dump}\n` + `(${errorText(error)})`,
            );
          });
      }

      const { data: flaggedRow } = await supabase
        .from("ui_translations")
        .select("status, flagged")
        .eq("key", flagged)
        .eq("lang_code", fence)
        .maybeSingle();
      expect(
        `${flaggedRow?.status ?? "none"}|${String(flaggedRow?.flagged)}`,
        "a flagged row is skipped, never approved",
      ).toBe("machine|true");
    });
  });

  /**
   * U4g-28 (INC-115e) — GLOBAL-ORDER MUTATIONS RUN IN ONE PROJECT. The roster
   * is a SINGLE global list, not a per-project surface: two projects moving the
   * same fence concurrently race on one row, and an absolute index assertion is
   * then false through no fault of the feature. Move semantics therefore run on
   * desktop-1280 only, and they assert RELATIVE order (the fence lands directly
   * above its former upper neighbour). Mobile keeps TR-20m: controls present
   * and enabled, no move.
   */
  test("TR-20 roster order is operator-editable and persists @global-state", async ({ page }) => {
    test.info().annotations.push({ type: "global-state", description: "INC-117" });

    test.skip(
      test.info().project.name !== "desktop-1280",
      "global order is a single list — one project mutates it",
    );
    test.setTimeout(120_000);

    const fence = bulkFence();
    await ensureFenceLanguage(fence);
    const supabase = adminClient();
    const { data: before, error: beforeError } = await supabase
      .from("languages")
      .select("code, sort")
      .order("sort", { ascending: true });
    if (beforeError || !before) {
      throw new Error(`[e2e:u4g] roster read failed: ${beforeError?.message}`);
    }
    const original = before.map((row) => row.code as string);

    // U4g-3 (INC-099b) — order by (sort, code), the app's ordering law; sort
    // alone was ambiguous while every row shared sort = 0.
    // J-law: a poll budget must be STRICTLY shorter than the test budget
    // (30s polls inside a 120s test) so a mismatch asserts with values
    // instead of consuming the test and reporting only a timeout.
    const rosterCodes = async (): Promise<string[]> => {
      const { data } = await supabase
        .from("languages")
        .select("code, sort")
        .order("sort", { ascending: true })
        .order("code", { ascending: true });
      return (data ?? []).map((row) => row.code as string);
    };
    const positionOf = async (code: string) => (await rosterCodes()).indexOf(code);
    /**
     * RELATIVE order (INC-115e): the offset from the fence to its censused
     * neighbour. -1 means the fence sits directly ABOVE the neighbour, +1
     * directly below. A sibling row moving elsewhere in the list cannot change
     * this, where an absolute index would.
     */
    const offsetTo = async (neighbour: string) => {
      const codes = await rosterCodes();
      return codes.indexOf(fence) - codes.indexOf(neighbour);
    };

    try {
      // U4g-6 (INC-101) — NAMED PHASES (J-law): a stall must name the phase it
      // stalled in, so the next report reads "sign-in" / "roster" / "move up"
      // instead of one anonymous 120s timeout.
      const secret = await test.step("TR-20 sign-in", async () => {
        const signed = await signInJobSuperAdmin(page);
        return signed.secret;
      });

      let neighbour = "";
      await test.step("TR-20 roster visible", async () => {
        // U4g-10 (INC-103) — PRECONDITION, not a weakened assertion: the base
        // language is pinned first, so a fence sitting directly beneath it has
        // a legitimately disabled "up" control (Playwright would then wait out
        // the whole budget on the click). Park the fence at the end first.
        // U4g-12 (INC-105) — J-law: FIXTURE WRITES ARE TABLE WRITES. Parking is
        // setup, not the behaviour under test, so it writes `sort` directly on
        // public.languages with the service client instead of borrowing the
        // gated RPC (which would also demand step-up and audit a fake action).
        if ((await positionOf(fence)) <= 1) {
          const { data } = await supabase
            .from("languages")
            .select("code, sort")
            .order("sort", { ascending: true })
            .order("code", { ascending: true });
          const rows = data ?? [];
          const maxSort = rows.reduce((top, row) => Math.max(top, (row.sort as number) ?? 0), 0);
          const { error } = await supabase
            .from("languages")
            .update({ sort: maxSort + 1 })
            .eq("code", fence);
          if (error) throw new Error(`[e2e:u4g] parking the fence failed: ${error.message}`);
        }
        await gotoReady(page, "/admin/translations");
        await expect(langRow(page, fence)).toBeVisible({ timeout: 20000 });
        const codes = await rosterCodes();
        const at = codes.indexOf(fence);
        expect(at, "the fence must be parked with a row above it").toBeGreaterThan(0);
        neighbour = codes[at - 1]!;
      });

      // U4g-15 (INC-106c) — the three sub-phases are named SEPARATELY: click,
      // step-up, poll. A stall now reports which one consumed the budget; a
      // strict-mode or actionability stall lives in "click" and never even
      // reaches the poll's own 30s budget (that is what the earlier anonymous
      // 120s timeout actually was).
      await test.step("TR-20 move up", async () => {
        await test.step("TR-20 move up · click", async () => {
          // Bundle 11 G3d (DEC-170) — the order moves live in the row's three-dots menu.
          const up = await langMenuItem(page, fence, "up");
          await expect(up, "the fence's up control must be enabled before the move").toBeEnabled({
            timeout: 20000,
          });
          await up.click({ timeout: 15000 });
        });
        await test.step("TR-20 move up · step-up", async () => {
          await stepUpIfPrompted(page, secret);
        });
        await test.step("TR-20 move up · poll", async () => {
          await expect
            .poll(() => offsetTo(neighbour), {
              timeout: 30000,
              message: "moving up never placed the fence above its former upper neighbour",
            })
            .toBe(-1);
        });
      });

      await test.step("TR-20 move down", async () => {
        await test.step("TR-20 move down · click", async () => {
          const down = await langMenuItem(page, fence, "down");
          await expect(down, "the fence's down control must be enabled").toBeEnabled({
            timeout: 20000,
          });
          await down.click({ timeout: 15000 });
        });
        await test.step("TR-20 move down · step-up", async () => {
          await stepUpIfPrompted(page, secret);
        });
        await test.step("TR-20 move down · poll", async () => {
          await expect
            .poll(() => offsetTo(neighbour), {
              timeout: 30000,
              message: "moving down never restored the fence below its neighbour",
            })
            .toBe(1);
        });
      });
    } finally {
      // The roster is shared runtime: put the censused order back verbatim.
      await supabase
        .rpc("admin_set_language_order", { p_codes: original })
        .then(async ({ error }) => {
          if (error) {
            for (const [index, code] of original.entries()) {
              await supabase
                .from("languages")
                .update({ sort: index * 10 })
                .eq("code", code);
            }
          }
        });
    }
  });

  /**
   * TR-20m (U4g-28, INC-115e) — the MOBILE half of the move surface. It proves
   * the reorder controls exist and are actionable at 360px WITHOUT mutating the
   * single global roster (that is TR-20's business, on desktop only).
   */
  test("TR-20m mobile exposes both reorder controls for the parked fence", async ({ page }) => {
    test.skip(
      test.info().project.name === "desktop-1280",
      "global order is a single list — one project mutates it",
    );
    test.setTimeout(120_000);
    const fence = bulkFence();
    await ensureFenceLanguage(fence);
    const supabase = adminClient();

    // Park the fence away from the pinned base language so its "up" control is
    // legitimately enabled. A fixture write is a table write (INC-105).
    const { data: rows } = await supabase
      .from("languages")
      .select("code, sort")
      .order("sort", { ascending: true })
      .order("code", { ascending: true });
    const codes = (rows ?? []).map((row) => row.code as string);
    if (codes.indexOf(fence) <= 1) {
      const maxSort = (rows ?? []).reduce(
        (top, row) => Math.max(top, (row.sort as number) ?? 0),
        0,
      );
      const { error } = await supabase
        .from("languages")
        .update({ sort: maxSort + 1 })
        .eq("code", fence);
      if (error) throw new Error(`[e2e:u4g] TR-20m parking the fence failed: ${error.message}`);
    }

    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations");
    await expect(langRow(page, fence)).toBeVisible({ timeout: 20000 });

    // Bundle 11 G3d (DEC-170) — the card's three-dots (its top corner) hold the moves.
    const up = await langMenuItem(page, fence, "up");
    const down = page.getByTestId(`lang-actions-${fence}-more-down`);
    await expect(up, "mobile must expose the up control").toBeVisible({ timeout: 20000 });
    await expect(down, "mobile must expose the down control").toBeVisible({ timeout: 20000 });
    await expect(up, "the parked fence's up control must be enabled").toBeEnabled({
      timeout: 20000,
    });
    await page.keyboard.press("Escape");
  });

  test(
    "TR-21 a key missing from the synced catalog is orphaned and excluded",
    { tag: "@global-state" },
    async ({ page }) => {
      test.info().annotations.push({ type: "global-state", description: "INC-117" });
      test.setTimeout(120_000);
      const fence = bulkFence();
      await ensureFenceLanguage(fence);
      const supabase = adminClient();
      const key = scratchKey("tr21");
      revisedKeys.push(key);
      await seedScratchKey(key, "Orphan source", fence);
      // sync may only orphan sync-origin keys — INC-105. The seed is a TABLE
      // write through the service client, stamped with the origin the sweep owns.
      {
        const { error } = await supabase
          .from("ui_translations")
          .update({ origin: "sync" })
          .eq("key", key);
        if (error) throw new Error(`[e2e:u4g] stamping ${key} origin failed: ${error.message}`);
      }

      // INC-099 (J-law): fixture reads are TABLE reads through the service
      // client. The gated RPC is the app's seam, never the test's oracle.
      const statOf = async (field: "total" | "orphaned") => {
        const { count, error } = await supabase
          .from("ui_translations")
          .select("key", { count: "exact", head: true })
          .eq("lang_code", fence)
          .eq("orphaned", field === "orphaned");
        if (error) throw new Error(`[e2e:u4g] stats table read failed: ${error.message}`);
        return Number(count ?? 0);
      };

      const { secret } = await signInJobSuperAdmin(page);
      await gotoReady(page, `/admin/translations/${fence}`);

      // The compiled catalog never contains a scratch key, so the console's own
      // sync is exactly the "payload lacking this key" the law describes.
      const orphanedBefore = await statOf("orphaned");
      await gotoReady(page, "/admin/translations");
      await page.getByTestId("translations-sync-run").click();
      await stepUpIfPrompted(page, secret);
      await expect(page.getByTestId("translations-sync-done")).toBeVisible({ timeout: 60000 });
      // Siblings may fence-seed concurrently, so the count is asserted as a
      // floor; the per-key flag below is the exact truth (J4).
      await expect
        .poll(() => statOf("orphaned"), {
          timeout: 60000,
          message: "the sync never marked the absent key orphaned",
        })
        .toBeGreaterThan(orphanedBefore - 1);

      const { data: orphanRow } = await supabase
        .from("ui_translations")
        .select("orphaned")
        .eq("key", key)
        .eq("lang_code", fence)
        .maybeSingle();
      expect(orphanRow?.orphaned, "the absent key carries the orphan flag").toBe(true);

      // Coverage excludes it, and the console shows it behind its own chip.
      await gotoReady(page, `/admin/translations/${fence}`);
      // Lovable bundle 3 (DEC-419) — the orphaned set is a choice of the status row's list
      // in the Filters panel.
      await page.getByTestId("strings-filters").click();
      await page.getByTestId("strings-filters-panel").getByTestId("strings-status-filter").click();
      await expect(page.getByTestId("strings-status-filter-orphaned")).toContainText(/\d/);
      await chooseFilter(page, "strings-filters", "strings-status-filter", "orphaned");
      await page.getByTestId("strings-search").fill(key);
      await expect(stringRow(page, slug(key))).toBeVisible({ timeout: 20000 });

      // Re-inserting the key into the catalog view clears the flag (the RPC's
      // own contract): a direct re-sync would need the key in the compiled
      // catalog, so the restoration is proven through the writer's flag reset.
      const { error: restoreError } = await supabase
        .from("ui_translations")
        .update({ orphaned: false })
        .eq("key", key);
      if (restoreError) throw new Error(`[e2e:u4g] restore failed: ${restoreError.message}`);
      await expect
        .poll(() => statOf("total"), {
          timeout: 30000,
          message: "the restored key never returned to the live catalog",
        })
        .toBeGreaterThan(0);
    },
  );

  /**
   * TR-22 (INC-107) — A PUBLISHED LANGUAGE NEVER REQUIRES A COMPILED FILE.
   *
   * The fence language has no `src/i18n/locales/zxx.ts` and never will: it is
   * a DATABASE-only language, exactly the shape an operator creates in the
   * console. Publishing it used to crash every visitor who selected it (the
   * compiled-loader registry was indexed unguarded). The compiled layer for
   * such a language is `{}`, so the chain is compiled.en ▸ {} ▸ DB[zxx].
   *
   * J-laws: the fence stays admin-only outside this test — `enabled_public` is
   * raised HERE and lowered in `finally`. The seeded values are DETERMINISTIC
   * (never axes-stamped) so two projects running this case concurrently write
   * the same bytes and cannot race each other's assertions. The writes are
   * TABLE writes through the service client; the gated RPC is the app's seam.
   */
  test("TR-22 a published DB-only language renders with no compiled catalog @global-state", async ({
    page,
    clientErrors,
  }) => {
    test.info().annotations.push({ type: "global-state", description: "INC-117" });
    test.setTimeout(120_000);

    const supabase = adminClient();
    const fence = bulkFence();
    await ensureFenceLanguage(fence);

    // Three REAL chrome keys, translated inside the fence only. `zxx` is a
    // language no operator and no other spec renders, so these rows are not a
    // mutation of a shared catalog surface (J2/J3).
    const SEEDED = {
      "app.name": "zxx-brand",
      "auth.signIn": "zxx-sign-in",
      "language.label": "zxx-language",
    } as const;
    // Deliberately NOT seeded: the feed heading must fall back to English. With no
    // place chosen the heading is "All listings" (D127).
    const unseededHeading = en["nav.allListings"];

    const publishFence = async (enabled: boolean) => {
      const { error } = await supabase
        .from("languages")
        .update({ enabled_public: enabled })
        .eq("code", fence);
      if (error)
        throw new Error(`[e2e:u4g-17] fence enabled_public=${enabled} failed: ${error.message}`);
    };

    fenceSeeds.push({ fence, keys: Object.keys(SEEDED) });
    try {
      const { error } = await supabase.from("ui_translations").upsert(
        Object.entries(SEEDED).map(([key, value]) => ({
          key,
          lang_code: fence,
          value,
          status: "approved",
          machine: false,
        })),
        { onConflict: "key,lang_code" },
      );
      if (error) throw new Error(`[e2e:u4g-17] fence seeding failed: ${error.message}`);
      await publishFence(true);

      // 1. The gate's own list now carries the fence, so the switcher lists it.
      await gotoReady(page, "/");
      await page.getByTestId("language-switcher").click();
      const option = page.getByTestId(`language-option-${fence}`);
      await expect(option, "the published fence language is missing from the switcher")
        .toBeVisible({ timeout: 20000 })
        // U4g-21 (INC-113): publication must survive a reload — if the option
        // is absent, the dump says whether the gate list arrived and what it
        // held (a cached gate list is the failure this catches).
        .catch(async (error: unknown) => {
          throw new Error(`${errorText(error)}\n\n${await describeSwitcher(page)}`);
        });

      // 2. Selecting it must RENDER, not crash: the readiness contract is the
      //    oracle (INC-085f), and the page keeps its hydrated marker.
      await option.click();
      await expect(page.locator("html")).toHaveAttribute("lang", fence, { timeout: 20000 });
      await expect(page.locator("html")).toHaveAttribute("data-app-ready", "1");
      await waitForHydration(page);

      // 3. The seeded keys render their fence values. U4g-29 (INC-116): the
      //    anchor must be visible at BOTH viewports — the wordmark (`app.name`)
      //    is `md+` only, so the sign-in link and the switcher's aria-label are
      //    the assertions. `app.name` stays seeded (the header still resolves
      //    it) but is never the oracle.
      await expect(
        page.getByRole("link", { name: SEEDED["auth.signIn"] }),
        "the seeded sign-in key did not render its DB value",
      ).toBeVisible({ timeout: 20000 });
      await expect(page.getByTestId("language-switcher")).toHaveAttribute(
        "aria-label",
        SEEDED["language.label"],
      );

      // 4. … and an UNSEEDED key still renders English: a missing compiled
      //    layer is empty, never a hole in the layer beneath (INC-095/INC-107).
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(unseededHeading);
      await expectNoHorizontalOverflow(page);

      // 5. No browser-side throw at any point (law F4 — a crash is never
      //    allowed to hide behind a page that happens to paint).
      expect(
        clientErrors.filter((line) => line.startsWith("pageerror")),
        "the DB-only language threw in the browser",
      ).toEqual([]);
    } finally {
      await publishFence(false);
    }
  });

  /**
   * Turn C6 (INC-568) — a language's stable keys (no `e2e.scratch.` key), read
   * through the service client by key, a thousand at a time (the data API's
   * row cap), never by position.
   */
  async function stableKeys(lang: string): Promise<Set<string>> {
    const keys = new Set<string>();
    let after: string | null = null;
    for (;;) {
      let query = adminClient()
        .from("ui_translations")
        .select("key")
        .eq("lang_code", lang)
        .not("key", "like", `${SCRATCH_PREFIX}%`)
        .order("key")
        .limit(1000);
      if (after !== null) query = query.gt("key", after);
      const { data, error } = await query;
      if (error) throw new Error(`[e2e:u4i] TR-29 reading ${lang}'s keys failed: ${error.message}`);
      const page = (data ?? []).map((row) => row.key as string);
      for (const k of page) keys.add(k);
      if (page.length < 1000) return keys;
      after = page[page.length - 1]!;
    }
  }

  /**
   * TR-29 (U4i ⑤) — EXPORT → EDIT → IMPORT, the offline-translator round trip.
   *
   * Walk: seed an axes-namespaced scratch key in this project's BULK FENCE,
   * export the fence's catalog as CSV from the browser, rewrite that exact CSV
   * with a translation for the scratch key plus one key that does NOT exist,
   * import it, and assert DATABASE truth per key (J4): the real key lands
   * `edited|false` with the imported value, the invented key is SKIPPED — the
   * importer counts unknown keys, it never invents them.
   *
   * The export is read through the download itself (real bytes, not a mocked
   * blob), so the CSV writer and the CSV reader are proven against each other
   * end to end rather than only in the unit round-trip test.
   */
  test("TR-29 the catalog exports as CSV and a translated CSV imports back", async ({ page }) => {
    test.setTimeout(120_000);
    const fence = bulkFence();
    await ensureFenceLanguage(fence);
    const key = scratchKey("tr29") + "-io";
    const ghost = scratchKey("tr29") + "-ghost-never-created";
    const source = `Round trip source ${key}`;
    const imported = `⟪io⟫ ${key}`;
    revisedKeys.push(key);
    ghostKeys.push(ghost);
    await seedScratchKey(key, source, fence);
    // INC-580 — two more keys of this test's own: with `key`, the positive control of
    // the "nothing dropped" check below, which the fence's other rows cannot be.
    const companions = [`${key}-b`, `${key}-c`];
    companionKeys.push(...companions);
    for (const own of companions) await seedScratchKey(own, `Round trip source ${own}`, fence);
    const { secret } = await signInJobSuperAdmin(page);
    await gotoReady(page, `/admin/translations/${fence}`);
    // Seed-before-navigate (J7) still needs the list to prove it SEES the row
    // before the export button's bytes mean anything.
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, slug(key))).toBeVisible({ timeout: 20000 });
    await page.getByTestId("strings-search").fill("");

    // Turn C6 (INC-568) — the fence's stable keys before the click (see below).
    const before = await stableKeys(fence);
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 30000 }),
      page.getByTestId("strings-export-csv").click(),
    ]);
    const exportedPath = await download.path();
    const exported = await readFile(exportedPath, "utf8");
    if (!exported.includes(key)) {
      throw new Error(
        `[e2e:u4i] TR-29 the CSV export omitted ${key}. First 500 bytes:\n${exported.slice(0, 500)}`,
      );
    }

    /**
     * U4i-4 (a) ADDENDUM — EXPORT IS CATALOG-SCOPED (INC-123), judged by KEY.
     *
     * Bundle 11 turn C6 (INC-568, INC-345) — the fence language is shared:
     * other tests add and remove their scratch rows in it, and another job's
     * setup clears its rows older than an hour, so a count read after the
     * download judged a moving roster (G28's class, INC-437) — and the export
     * itself paged by position, so a write between two pages repeated a row
     * (2,252 against 2,251 on 2fb73b85). The export now reads by key; this
     * test reads the file with the app's own CSV reader (a quoted line break
     * stays inside its row) and judges it against the stable keys the
     * database held before the click AND after the download: no key twice,
     * every key present throughout in the file, nothing in the file that the
     * language held at neither reading, and this test's own key once.
     */
    const after = await stableKeys(fence);
    const parsed = fromCsv(exported);
    expect(parsed.malformed, "TR-29: the export wrote a row its own reader cannot read").toBe(0);
    const fileKeys = parsed.rows.map((r) => r.key);
    const seen = new Set<string>();
    const repeated = fileKeys.filter((k) => (seen.has(k) ? true : (seen.add(k), false)));
    expect(repeated, "TR-29: a key appears twice in the export").toEqual([]);
    /**
     * INC-580 — the fence's other rows are not this test's: each run's setup reaps
     * fence rows older than an hour (e2e/global-setup.ts), so after a quiet hour
     * the language holds none of them (run 38307275746). This check reads whatever
     * the language held at both readings; its positive control is this test's own
     * three keys, seeded before the click and each in the file once (below).
     */
    const throughout = [...before].filter((k) => after.has(k));
    const dropped = throughout.filter((k) => !seen.has(k));
    expect(dropped, "TR-29: the export dropped rows present throughout").toEqual([]);
    const stray = fileKeys.filter(
      (k) => !k.startsWith(SCRATCH_PREFIX) && !before.has(k) && !after.has(k),
    );
    expect(stray, "TR-29: the export holds a row the language held at neither reading").toEqual([]);
    for (const own of [key, ...companions]) {
      expect(
        fileKeys.filter((k) => k === own),
        `TR-29 exported its own key ${own} once`,
      ).toHaveLength(1);
    }

    // The operator's edit, expressed as the file they would send back.
    const csv = ["key,source,translation", `${key},"${source}","${imported}"`, `${ghost},"x","y"`]
      .join("\r\n")
      .concat("\r\n");
    await page.getByTestId("strings-import-input").setInputFiles({
      name: `${fence}.csv`,
      mimeType: "text/csv",
      buffer: Buffer.from(csv, "utf8"),
    });
    await stepUpIfPrompted(page, secret);
    // VISIBILITY only — the localized summary is never the count (J4).
    await expect(page.getByTestId("strings-transfer-summary")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("strings-transfer-error")).toHaveCount(0);

    await expect
      .poll(
        async () => {
          const { data, error } = await adminClient()
            .from("ui_translations")
            .select("value, status, machine")
            .eq("key", key)
            .eq("lang_code", fence)
            .maybeSingle();
          if (error) throw new Error(`[e2e:u4i] TR-29 read failed: ${error.message}`);
          if (!data) return "missing";
          return `${data.value}|${data.status}|${String(data.machine)}`;
        },
        { timeout: 20000, message: `the CSV import never landed for ${key}` },
      )
      .toBe(`${imported}|edited|false`);

    const { data: ghostRows, error: ghostError } = await adminClient()
      .from("ui_translations")
      .select("key")
      .eq("key", ghost);
    if (ghostError) throw new Error(`[e2e:u4i] TR-29 ghost read failed: ${ghostError.message}`);
    expect(ghostRows ?? [], "the importer invented a key that has no base row").toEqual([]);

    /**
     * U4i-3 (d) ADDENDUM — IMPORTS ARE IDEMPOTENT (INC-122). The row is
     * approved by fiat, then the SAME untouched file is imported again: a
     * round trip that changed nothing must write nothing, so the approval
     * survives and no new revision is captured.
     */
    const { error: approveError } = await adminClient()
      .from("ui_translations")
      .update({ status: "approved" })
      .eq("key", key)
      .eq("lang_code", fence);
    if (approveError) throw new Error(`[e2e:u4i] TR-29 approve failed: ${approveError.message}`);
    const { count: revisionsBefore, error: countError } = await adminClient()
      .from("ui_translation_revisions")
      .select("id", { count: "exact", head: true })
      .eq("key", key)
      .eq("lang_code", fence);
    if (countError) throw new Error(`[e2e:u4i] TR-29 revision count failed: ${countError.message}`);

    await gotoReady(page, `/admin/translations/${fence}`);
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, slug(key))).toBeVisible({ timeout: 20000 });
    await page.getByTestId("strings-search").fill("");
    await page.getByTestId("strings-import-input").setInputFiles({
      name: `${fence}.csv`,
      mimeType: "text/csv",
      buffer: Buffer.from(csv, "utf8"),
    });
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("strings-transfer-summary")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("strings-transfer-error")).toHaveCount(0);

    const { data: afterRow, error: afterError } = await adminClient()
      .from("ui_translations")
      .select("value, status")
      .eq("key", key)
      .eq("lang_code", fence)
      .maybeSingle();
    if (afterError) throw new Error(`[e2e:u4i] TR-29 re-import read failed: ${afterError.message}`);
    expect(
      `${afterRow?.value}|${afterRow?.status}`,
      "an untouched re-import demoted an approved row",
    ).toBe(`${imported}|approved`);
    const { count: revisionsAfter, error: afterCountError } = await adminClient()
      .from("ui_translation_revisions")
      .select("id", { count: "exact", head: true })
      .eq("key", key)
      .eq("lang_code", fence);
    if (afterCountError)
      throw new Error(`[e2e:u4i] TR-29 revision recount failed: ${afterCountError.message}`);
    expect(revisionsAfter ?? 0, "an untouched re-import captured a revision").toBe(
      revisionsBefore ?? 0,
    );

    /**
     * U4i-6 (b) ADDENDUM — IDEMPOTENCY IS SERVER LAW (INC-124). The same
     * value with a trailing newline DEFEATS the client comparator, so the row
     * really reaches `admin_import_translations`. The writer normalizes
     * trailing whitespace on both sides and refuses to write: the approval
     * survives and still no revision is captured. Only a true value change
     * demotes.
     */
    const noisyCsv = ["key,source,translation", `${key},"${source}","${imported}\n"`]
      .join("\r\n")
      .concat("\r\n");
    await page.getByTestId("strings-import-input").setInputFiles({
      name: `${fence}-noisy.csv`,
      mimeType: "text/csv",
      buffer: Buffer.from(noisyCsv, "utf8"),
    });
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("strings-transfer-summary")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("strings-transfer-error")).toHaveCount(0);

    const { data: noisyRow, error: noisyError } = await adminClient()
      .from("ui_translations")
      .select("value, status")
      .eq("key", key)
      .eq("lang_code", fence)
      .maybeSingle();
    if (noisyError) throw new Error(`[e2e:u4i6] TR-29 noisy read failed: ${noisyError.message}`);
    expect(
      `${noisyRow?.value}|${noisyRow?.status}`,
      "a whitespace-only re-import demoted an approved row (server no-op law)",
    ).toBe(`${imported}|approved`);
    const { count: noisyRevisions, error: noisyCountError } = await adminClient()
      .from("ui_translation_revisions")
      .select("id", { count: "exact", head: true })
      .eq("key", key)
      .eq("lang_code", fence);
    if (noisyCountError)
      throw new Error(`[e2e:u4i6] TR-29 noisy recount failed: ${noisyCountError.message}`);
    expect(noisyRevisions ?? 0, "a whitespace-only re-import captured a revision").toBe(
      revisionsBefore ?? 0,
    );
  });

  /**
   * TR-32 (U4i-7) — AN IMPORT IS A TRANSACTION YOU CAN TAKE BACK (INC-125).
   *
   * Inside this project's BULK FENCE (J2), two axes-namespaced scratch keys are
   * seeded with a prior value and a prior STATUS (one approved, one edited), a
   * CSV changes both, and the summary's `data-batch` carries the run's batch id.
   * Undo restores value AND status per key — read with the service client (J4),
   * never from the rendered counts. Then a second import is partly overwritten
   * by a later edit: undo restores the untouched row and reports the other as
   * conflicted, leaving the later work exactly as it stands.
   */
  test("TR-32 an import is undoable while nothing has touched the rows", async ({ page }) => {
    test.setTimeout(150_000);
    const fence = bulkFence();
    await ensureFenceLanguage(fence);
    const keyA = scratchKey("tr32") + "-a";
    const keyB = scratchKey("tr32") + "-b";
    const priorA = `⟪undo⟫ prior A ${keyA}`;
    const priorB = `⟪undo⟫ prior B ${keyB}`;
    revisedKeys.push(keyA, keyB);
    await seedScratchKey(keyA, `Undo source ${keyA}`, fence);
    await seedScratchKey(keyB, `Undo source ${keyB}`, fence);

    const readRow = async (key: string) => {
      const { data, error } = await adminClient()
        .from("ui_translations")
        .select("value, status")
        .eq("key", key)
        .eq("lang_code", fence)
        .maybeSingle();
      if (error) throw new Error(`[e2e:u4i7] TR-32 read failed for ${key}: ${error.message}`);
      return `${data?.value ?? "missing"}|${data?.status ?? "missing"}`;
    };

    const importCsv = async (secret: string, rows: [string, string][], name: string) => {
      const csv = ["key,source,translation"]
        .concat(rows.map(([key, value]) => `${key},"src","${value}"`))
        .join("\r\n")
        .concat("\r\n");
      await page.getByTestId("strings-import-input").setInputFiles({
        name,
        mimeType: "text/csv",
        buffer: Buffer.from(csv, "utf8"),
      });
      await stepUpIfPrompted(page, secret);
      const summary = page.getByTestId("strings-transfer-summary");
      await expect(summary).toBeVisible({ timeout: 30000 });
      await expect(page.getByTestId("strings-transfer-error")).toHaveCount(0);
      // The batch id is the SERVER's, surfaced on the summary the operator sees.
      await expect(page.getByTestId("strings-import-undo")).toBeVisible({ timeout: 20000 });
      const batch = await summary.getAttribute("data-batch");
      expect(batch, "the import summary carried no batch id").toBeTruthy();
      return batch as string;
    };

    const { secret } = await signInJobSuperAdmin(page);
    // PRIOR STATE, seeded before navigating (J7): the approval is what an undo
    // has to bring back — a restore that loses the status is not a restore.
    const { error: seedError } = await adminClient()
      .from("ui_translations")
      .upsert(
        [
          { key: keyA, lang_code: fence, value: priorA, status: "approved", machine: false },
          { key: keyB, lang_code: fence, value: priorB, status: "edited", machine: false },
        ],
        { onConflict: "key,lang_code" },
      );
    if (seedError) throw new Error(`[e2e:u4i7] TR-32 seed failed: ${seedError.message}`);

    await gotoReady(page, `/admin/translations/${fence}`);
    await page.getByTestId("strings-search").fill(keyA);
    await expect(stringRow(page, slug(keyA))).toBeVisible({ timeout: 20000 });
    await page.getByTestId("strings-search").fill("");

    const batch = await importCsv(
      secret,
      [
        [keyA, `⟪undo⟫ imported A`],
        [keyB, `⟪undo⟫ imported B`],
      ],
      `${fence}-undo.csv`,
    );
    expect(batch.length, "the batch id is not a uuid").toBeGreaterThan(30);
    await expect
      .poll(async () => `${await readRow(keyA)}::${await readRow(keyB)}`, {
        timeout: 20000,
        message: "the import never landed for both keys",
      })
      .toBe(`⟪undo⟫ imported A|edited::⟪undo⟫ imported B|edited`);

    await page.getByTestId("strings-import-undo").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("strings-undo-result")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("strings-transfer-error")).toHaveCount(0);
    await expect
      .poll(async () => `${await readRow(keyA)}::${await readRow(keyB)}`, {
        timeout: 20000,
        message: "the undo did not restore both rows to their exact prior value and status",
      })
      .toBe(`${priorA}|approved::${priorB}|edited`);

    // CONFLICT — later work is never overwritten.
    await gotoReady(page, `/admin/translations/${fence}`);
    await page.getByTestId("strings-search").fill(keyA);
    await expect(stringRow(page, slug(keyA))).toBeVisible({ timeout: 20000 });
    await page.getByTestId("strings-search").fill("");
    await importCsv(
      secret,
      [
        [keyA, `⟪undo⟫ second A`],
        [keyB, `⟪undo⟫ second B`],
      ],
      `${fence}-undo-2.csv`,
    );
    await expect
      .poll(async () => await readRow(keyB), {
        timeout: 20000,
        message: "the second import never landed",
      })
      .toBe(`⟪undo⟫ second B|edited`);

    const later = `⟪undo⟫ later hand edit ${keyB}`;
    const { error: laterError } = await adminClient()
      .from("ui_translations")
      .update({ value: later })
      .eq("key", keyB)
      .eq("lang_code", fence);
    if (laterError) throw new Error(`[e2e:u4i7] TR-32 later edit failed: ${laterError.message}`);

    await page.getByTestId("strings-import-undo").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("strings-undo-result")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("strings-transfer-error")).toHaveCount(0);
    await expect
      .poll(async () => `${await readRow(keyA)}::${await readRow(keyB)}`, {
        timeout: 20000,
        message: "the conflicted undo did not restore exactly one row",
      })
      .toBe(`${priorA}|approved::${later}|edited`);
  });

  /**
   * TR-31 (U4i-4 (b)) — DELETING A LANGUAGE, typed confirm and all four tables.
   *
   * NOT @global-state (J6): the language is created by this test, named across
   * every parallelism axis (run × shard × project × worker), touched by nobody
   * else and deleted by the flow under test — so it runs in the matrix.
   *
   * Walk: service-create the scratch language admin-only, seed two UI rows in
   * it, then drive the OPERATOR's path — roster → "Delete language…" → typed
   * code → step-up → confirm — and assert DB truth per table (J4): the roster
   * row is gone and all four tables hold zero rows for the code.
   */
  test("TR-31 a scratch language deletes with a typed confirm and leaves no rows", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const supabase = adminClient();
    // 2–8 alnum subtag, every axis inside it (J1).
    const suffix = `${scratchAxes("tr31")}`
      .replace(/[^a-z0-9]/gi, "")
      .toLowerCase()
      .slice(-8);
    const code = `zzq-${suffix}`;
    const keys = [`${scratchKey("tr31")}-d1`, `${scratchKey("tr31")}-d2`];
    scratchLanguages.push({ code, keys });

    const { error: langError } = await supabase.from("languages").upsert(
      {
        code,
        name_en: `E2E Scratch ${code}`,
        name_native: "E2E",
        enabled_admin: true,
        enabled_public: false,
      },
      { onConflict: "code" },
    );
    if (langError) throw new Error(`[e2e:u4i4] TR-31 language create failed: ${langError.message}`);
    for (const key of keys) await seedScratchKey(key, `Delete source ${key}`, code);

    const { secret } = await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations");
    // Seed-before-navigate (J7): the roster must SHOW the row before the
    // delete flow's assertions mean anything.
    await expect(langRow(page, code)).toBeVisible({ timeout: 20000 });

    // U4i-5 (1) — the roster renders the delete control ONCE PER TWIN via the
    // primitive's single rowActions slot (same law as INC-106b), so a bare
    // `lang-delete-…` resolves to two elements. Every row action routes
    // through the viewport-aware twin helper (J5).
    // Bundle 11 G3d (DEC-170) — the row's red Delete (RowActions).
    await actionsOf(page, `lang-row-${code}`).getByTestId(`lang-actions-${code}-delete`).click();
    await expect(page.getByTestId(`lang-delete-counts-${code}`)).toBeVisible({ timeout: 20000 });
    const submit = page.getByTestId(`lang-delete-submit-${code}`);
    // The gate itself: nothing is armed until the code is typed.
    await expect(submit).toBeDisabled();
    await page.getByTestId(`lang-delete-confirm-${code}`).fill(code);
    await expect(submit).toBeEnabled();
    // Bundle 11 A3 (G29, the Reject-red class) — the button that confirms
    // the destruction is drawn red.
    await expect
      .poll(async () => isRedFill(await fillOf(submit)), {
        message: "TR-31: the delete confirmation is not red",
      })
      .toBe(true);
    await submit.click();

    /**
     * U4i-6 (a) ADDENDUM — STEP-UP OWNS THE TOP LAYER (INC-124). When the
     * gate opens it must be USABLE while the delete dialog stays open
     * beneath: the code input is visible AND holds focus. If the session is
     * already AAL2 no gate opens — a legitimate outcome, so the assertions
     * are conditional on the modal appearing (the helper below covers both).
     */
    const stepUp = page.getByTestId("step-up-modal");
    const armed = await stepUp
      .waitFor({ state: "visible", timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    if (armed) {
      await expect(page.getByTestId("step-up-code")).toBeVisible();
      await expect(page.getByTestId("step-up-code")).toBeFocused();
      await expect(page.getByTestId(`lang-delete-counts-${code}`)).toBeVisible();
    }
    await stepUpIfPrompted(page, secret);

    await expect(langRow(page, code)).toHaveCount(0, { timeout: 30000 });

    for (const table of [
      "ui_translations",
      "entity_translations",
      "ui_translation_revisions",
      "translator_languages",
    ] as const) {
      await expect
        .poll(
          async () => {
            const { count, error } = await supabase
              .from(table)
              .select("lang_code", { count: "exact", head: true })
              .eq("lang_code", code);
            if (error) throw new Error(`[e2e:u4i4] TR-31 ${table} read failed: ${error.message}`);
            return count ?? 0;
          },
          { timeout: 20000, message: `${table} still holds rows for ${code}` },
        )
        .toBe(0);
    }
    const { data: languagesRow, error: langReadError } = await supabase
      .from("languages")
      .select("code")
      .eq("code", code)
      .maybeSingle();
    if (langReadError)
      throw new Error(`[e2e:u4i4] TR-31 language read failed: ${langReadError.message}`);
    expect(languagesRow, "the languages row survived its own deletion").toBeNull();
  });

  /**
   * TR-46 (stage 2, T2) — THE KIT'S DOORS through the app's own connection.
   *
   * One leased staff account holds, in turn, exactly one thing (a scratch role each, swapped by
   * `holdsOnly`; J9 allows two pooled accounts a test and this needs one): translations:manage
   * writes, translations:view reads the kit, translations:machine reads the pipeline's kit inside
   * its assigned language, and nothing is refused by every door. Both languages and every row are
   * this test's own and go in the hook (J3).
   */
  test("TR-46 the kit's doors answer a manager, a viewer and a machine holder, and refuse the rest", async () => {
    test.setTimeout(180_000);
    const supabase = adminClient();
    const own = await kitLanguage("tr46a", false);
    const elsewhere = await kitLanguage("tr46b", false);
    const lang = own.code;
    const user = await leaseUser();
    kitUsers.push(user.id);
    const stem = `e2e-kit-${scratchAxes("tr46")}`;
    const [source, imported, keepOnly, bad] = [`${stem}-a`, `${stem}-b`, `${stem}-c`, `${stem}-d`];

    const termRow = async (src: string) => {
      const { data, error } = await supabase
        .from("translation_terms")
        .select("id, kind, target, active")
        .eq("lang_code", lang)
        .eq("source", src);
      if (error) throw new Error(`[e2e:stage2-t2] TR-46 term read failed: ${error.message}`);
      return data;
    };

    // ---- a manager: add, change, retire, restore, import with one bad item, write and empty the guide
    await holdsOnly(user.id, [["translations", "manage"]]);
    let staff = await asStaff(user);
    const added = doorAnswer(
      await staff.rpc("admin_set_translation_term", {
        p_lang: lang,
        p_item: { kind: "term", source, target: "first" },
      }),
      "TR-46 add",
    );
    expect(added["result"]).toBe("added");
    const termId = String(added["id"]);
    expect(await termRow(source)).toEqual([
      { id: termId, kind: "term", target: "first", active: true },
    ]);
    // an Add never overwrites: the door's raised refusal is the transport's error
    const second = await staff.rpc("admin_set_translation_term", {
      p_lang: lang,
      p_item: { kind: "term", source, target: "again" },
    });
    expect(second.error).toContain("termExists");
    const put = async (item: Record<string, unknown>, what: string) =>
      doorAnswer(
        await staff.rpc("admin_set_translation_term", { p_lang: lang, p_item: item }),
        what,
      );
    expect(
      (await put({ id: termId, kind: "term", source, target: "second" }, "TR-46 change"))["result"],
    ).toBe("changed");
    expect((await termRow(source))?.[0]?.target).toBe("second");
    expect(
      (
        await put(
          { id: termId, kind: "term", source, target: "second", active: false },
          "TR-46 retire",
        )
      )["result"],
    ).toBe("changed");
    expect((await termRow(source))?.[0]?.active).toBe(false);
    expect(
      (
        await put(
          { id: termId, kind: "term", source, target: "second", active: true },
          "TR-46 restore",
        )
      )["result"],
    ).toBe("changed");
    expect((await termRow(source))?.[0]?.active).toBe(true);

    // a file with one bad item: the other two are written, the bad one is listed by its place
    const file = doorAnswer(
      await staff.rpc("admin_import_translation_terms", {
        p_lang: lang,
        p_items: [
          { kind: "term", source: imported, target: "from file" },
          { kind: "term", source: bad },
          { kind: "keep", source: keepOnly },
        ],
      }),
      "TR-46 import",
    );
    expect([file["added"], file["changed"], file["unchanged"], file["refusedCount"]]).toEqual([
      2, 0, 0, 1,
    ]);
    const refused = itemsOf(file, "refused");
    expect(refused).toHaveLength(1);
    expect([refused[0]?.["place"], refused[0]?.["code"], refused[0]?.["detail"]]).toEqual([
      2,
      "required",
      "target",
    ]);
    expect(await termRow(bad)).toEqual([]);
    expect((await termRow(imported))?.[0]?.target).toBe("from file");
    expect((await termRow(keepOnly))?.[0]?.kind).toBe("keep");

    doorAnswer(
      await staff.rpc("admin_set_translation_style", { p_lang: lang, p_guide: "Plain and short." }),
      "TR-46 guide",
    );
    const guideOf = async () => {
      const { data, error } = await supabase
        .from("translation_style")
        .select("guide")
        .eq("lang_code", lang);
      if (error) throw new Error(`[e2e:stage2-t2] TR-46 guide read failed: ${error.message}`);
      return data;
    };
    expect(await guideOf()).toEqual([{ guide: "Plain and short." }]);
    doorAnswer(
      await staff.rpc("admin_set_translation_style", { p_lang: lang, p_guide: "   " }),
      "TR-46 empty guide",
    );
    expect(await guideOf()).toEqual([]);
    doorAnswer(
      await staff.rpc("admin_set_translation_style", { p_lang: lang, p_guide: "Plain and short." }),
      "TR-46 guide again",
    );

    // ---- a viewer reads the kit: the guide and every entry, the retired ones too
    await holdsOnly(user.id, [["translations", "view"]]);
    staff = await asStaff(user);
    const kit = readOf(await staff.rpc("admin_translation_kit", { p_lang: lang }), "TR-46 the kit");
    expect(kit["guide"]).toBe("Plain and short.");
    const sources = itemsOf(kit, "terms").map((row) => row["source"]);
    expect(sources).toEqual(expect.arrayContaining([source, imported, keepOnly]));

    // ---- a holder of machine translation: the pipeline's kit inside the assigned language, refused outside it
    await holdsOnly(user.id, [["translations", "machine"]]);
    const { error: assignError } = await supabase
      .from("translator_languages")
      .insert({ user_id: user.id, lang_code: lang });
    if (assignError)
      throw new Error(`[e2e:stage2-t2] TR-46 assignment failed: ${assignError.message}`);
    staff = await asStaff(user);
    const pipeline = readOf(
      await staff.rpc("admin_translation_pipeline_kit", { p_lang: lang, p_keys: [] }),
      "TR-46 the pipeline's kit",
    );
    expect(pipeline["guide"]).toBe("Plain and short.");
    expect(itemsOf(pipeline, "terms").map((row) => row["source"])).toEqual(
      expect.arrayContaining([source, imported]),
    );
    expect(itemsOf(pipeline, "keep").map((row) => row["source"])).toEqual([keepOnly]);
    const outside = await staff.rpc("admin_translation_pipeline_kit", {
      p_lang: elsewhere.code,
      p_keys: [],
    });
    expect(outside.error).toContain("permissionDenied");

    // ---- staff with none of it: every door refuses and nothing is written
    await holdsOnly(user.id, []);
    staff = await asStaff(user);
    const before = JSON.stringify({ terms: await termRow(source), guide: await guideOf() });
    const kitAudit = async () => {
      const { count, error } = await supabase
        .from("audit_log")
        .select("id", { count: "exact", head: true })
        .eq("actor_id", user.id)
        .in("action", ["translation.term", "translation.terms_import", "translation.style"]);
      if (error) throw new Error(`[e2e:stage2-t2] TR-46 audit read failed: ${error.message}`);
      return count;
    };
    const auditBefore = await kitAudit();
    const refusals = [
      await staff.rpc("admin_set_translation_term", {
        p_lang: lang,
        p_item: { kind: "term", source: bad, target: "no" },
      }),
      await staff.rpc("admin_import_translation_terms", {
        p_lang: lang,
        p_items: [{ kind: "keep", source: bad }],
      }),
      await staff.rpc("admin_set_translation_style", { p_lang: lang, p_guide: "No." }),
      await staff.rpc("admin_translation_kit", { p_lang: lang }),
      await staff.rpc("admin_translation_pipeline_kit", { p_lang: lang, p_keys: [] }),
    ];
    for (const refusal of refusals) expect(refusal.error).toContain("permissionDenied");
    expect(await termRow(bad)).toEqual([]);
    expect(JSON.stringify({ terms: await termRow(source), guide: await guideOf() })).toBe(before);
    expect(await kitAudit()).toBe(auditBefore);
  });

  /**
   * TR-47 (stage 2, T2) — THE VERDICT through PostgREST.
   *
   * `ui_translation_verdict` is the service role's function: as the service role a machine text
   * the checks passed is approved in a scratch language whose switch is on and held in one whose
   * switch is off, and a text changed since the checks ran is stale. A person's approval then
   * reads as a person's; an import over an approved text and its undo restore the mark. A
   * signed-in staff member cannot run the function. The two languages and every row are this
   * test's own (J1) and are removed in the hook (J3); `languages.ai_approval` is set by the
   * harness's service client on the scratch language only, never on a real one.
   */
  test("TR-47 the verdict approves where the switch is on, holds where it is off, and is the service role's alone", async () => {
    test.setTimeout(180_000);
    const supabase = adminClient();
    // The stamps the verdicts below are handed: the switch is opened under them (stage 2, T4).
    const stamps: AiStamp[] = [{ task: "translation", version: 1, model: "e2e-scratch" }];
    const on = await kitLanguage("tr47a", true, false, stamps);
    const off = await kitLanguage("tr47b", false);
    const user = await leaseUser();
    kitUsers.push(user.id);
    await holdsOnly(user.id, [
      ["translations", "view"],
      ["translations", "update"],
      ["translations", "approve"],
      ["translations", "machine"],
      ["translations", "manage"],
    ]);
    const staff = await asStaff(user);
    const own = scratchKey("tr47");
    const keys = {
      approved: `${own}-approved`,
      held: `${own}-held`,
      stale: `${own}-stale`,
      imported: `${own}-imported`,
      closed: `${own}-closed`,
    };
    on.keys.push(keys.approved, keys.stale, keys.imported, keys.closed);
    off.keys.push(keys.held);
    for (const key of [keys.approved, keys.stale, keys.imported, keys.closed])
      await seedScratchKey(key, `Base ${key}`, on.code);
    await seedScratchKey(keys.held, `Base ${keys.held}`, off.code);

    const rowOf = async (key: string, lang: string) => {
      const { data, error } = await supabase
        .from("ui_translations")
        .select("value, status, machine, approved_by, approved_kind, ai_approved_value, ai_note")
        .eq("key", key)
        .eq("lang_code", lang)
        .single();
      if (error) throw new Error(`[e2e:stage2-t2] TR-47 row read failed: ${error.message}`);
      return data;
    };
    const machineText = async (key: string, lang: string, value: string) =>
      doorAnswer(
        await staff.rpc("admin_machine_translation", { p_key: key, p_lang: lang, p_value: value }),
        `TR-47 machine write ${key}`,
      );
    const verdict = (key: string, lang: string, value: string) => ({
      p_key: key,
      p_lang: lang,
      p_value: value,
      // the English text the scratch key was seeded with (stage 2, T3: the database answers stale unless it is its own)
      p_source: `Base ${key}`,
      p_codes: [] as string[],
      p_review: "ok",
      p_tasks: stamps,
      p_actor: user.id,
    });
    const verdictOf = async (key: string, lang: string, value: string) => {
      const { data, error } = await supabase.rpc(
        "ui_translation_verdict",
        verdict(key, lang, value),
      );
      if (error) throw new Error(`[e2e:stage2-t2] TR-47 verdict failed: ${error.message}`);
      return data;
    };

    // the switch is on: the checks approve the machine text; it is not a person's approval
    await machineText(keys.approved, on.code, "Checked text");
    expect(await verdictOf(keys.approved, on.code, "Checked text")).toBe("approved");
    expect(await rowOf(keys.approved, on.code)).toMatchObject({
      status: "approved",
      machine: true,
      approved_by: null,
      approved_kind: "ai",
      ai_approved_value: "Checked text",
    });

    // the switch is off: the same checks hold the text for a person
    await machineText(keys.held, off.code, "Held text");
    expect(await verdictOf(keys.held, off.code, "Held text")).toBe("passed");
    expect(await rowOf(keys.held, off.code)).toMatchObject({
      status: "machine",
      approved_by: null,
      approved_kind: null,
      ai_approved_value: null,
    });

    // a text changed since the checks ran is stale and nothing is approved
    await machineText(keys.stale, on.code, "Text one");
    await machineText(keys.stale, on.code, "Text two");
    expect(await verdictOf(keys.stale, on.code, "Text one")).toBe("stale");
    expect(await rowOf(keys.stale, on.code)).toMatchObject({
      value: "Text two",
      status: "machine",
      approved_kind: null,
    });

    // a person's approval of the text the checks approved reads as a person's
    doorAnswer(
      await staff.rpc("admin_set_translation_status", {
        p_key: keys.approved,
        p_lang: on.code,
        p_action: "approve",
      }),
      "TR-47 person's approval",
    );
    expect(await rowOf(keys.approved, on.code)).toMatchObject({
      approved_by: user.id,
      approved_kind: "person",
      ai_approved_value: null,
    });

    // an import over an approved text, then its undo, restores the mark
    await machineText(keys.imported, on.code, "Before import");
    expect(await verdictOf(keys.imported, on.code, "Before import")).toBe("approved");
    const file = readOf(
      await staff.rpc("admin_import_translations", {
        p_lang: on.code,
        p_items: [{ key: keys.imported, value: "Imported text" }],
      }),
      "TR-47 import",
    );
    expect(file["imported"]).toBe(1);
    expect(await rowOf(keys.imported, on.code)).toMatchObject({
      value: "Imported text",
      status: "edited",
      machine: false,
      approved_kind: null,
      ai_note: null,
    });
    const undone = readOf(
      await staff.rpc("admin_undo_import", { p_batch: String(file["batch_id"]) }),
      "TR-47 undo",
    );
    expect(undone["restored"]).toBe(1);
    expect(await rowOf(keys.imported, on.code)).toMatchObject({
      value: "Before import",
      status: "approved",
      machine: true,
      approved_by: null,
      approved_kind: "ai",
      ai_approved_value: "Before import",
    });

    // a signed-in staff member cannot run the function, and the row stays as it was
    await machineText(keys.closed, on.code, "Closed text");
    const refused = await staff.rpc(
      "ui_translation_verdict",
      verdict(keys.closed, on.code, "Closed text"),
    );
    expect(refused.error).not.toBeNull();
    expect(await rowOf(keys.closed, on.code)).toMatchObject({
      status: "machine",
      approved_kind: null,
      ai_note: null,
    });
  });

  /**
   * TR-48 (stage 2, T3) — THE ROUTE'S VERDICTS through the app.
   *
   * `POST /api/translate`, called as a signed-in staff member whose scratch role holds
   * `translations:machine` for the two scratch languages and nothing else (a test that opened the
   * admin area would also hold `admin_panel:access`), with the stand-ins of the E2E build: a clean
   * text is approved by the checks where the language's AI approval is on, with no approver, and
   * stays a machine text that passed where it is off; a text the stand-in breaks is held with the
   * code placeholders; a text the stand-in's review faults is held with the review meaning; a text
   * whose English text in the request is not the database's is written as a machine text and its
   * outcome is stale. The answer's outcomes are the rows': each is read back with the harness's
   * client. Both languages (letters only: the route's language shape) and every row are this test's
   * own (J1) and go in the hook (J3).
   */
  test("TR-48 the route's verdicts through the app: approved by the checks, held on a code or a review fault, passed where the switch is off, stale on another English text", async ({
    request,
  }) => {
    test.setTimeout(180_000);
    const supabase = adminClient();
    // Both start with the switch off: `on` is opened below, under the stamps a press runs on.
    const on = await kitLanguage("tr48a", false, true);
    const off = await kitLanguage("tr48b", false, true);
    const user = await leaseUser();
    kitUsers.push(user.id);
    await holdsOnly(user.id, [["translations", "machine"]]);
    for (const language of [on, off]) {
      const { error } = await supabase
        .from("translator_languages")
        .insert({ user_id: user.id, lang_code: language.code });
      if (error) throw new Error(`[e2e:stage2-t3] TR-48 assignment failed: ${error.message}`);
    }
    const token = (await staffSession(user)).access_token;

    const own = scratchKey("tr48");
    const keys = {
      clean: `${own}-clean`,
      broken: `${own}-broken`,
      faulty: `${own}-faulty`,
      off: `${own}-off`,
      stale: `${own}-stale`,
    };
    const english = {
      clean: "Save the draft",
      broken: "Hello {count} items E2EBREAK",
      faulty: "E2EREVIEW Keep going",
      off: "Save the draft",
      stale: "Delete the draft",
    };
    on.keys.push(keys.clean, keys.broken, keys.faulty, keys.stale);
    off.keys.push(keys.off);
    for (const name of ["clean", "broken", "faulty", "stale"] as const)
      await seedScratchKey(keys[name], english[name], on.code);
    await seedScratchKey(keys.off, english.off, off.code);

    type Outcome = { key: string; outcome: string; codes: string[]; review: string | null };
    const press = async (lang: string, items: { key: string; source: string }[]) => {
      const response = await request.post("/api/translate", {
        headers: { Authorization: `Bearer ${token}` },
        data: { scope: "ui", target_lang: lang, items },
      });
      expect(response.status(), `TR-48 the press in ${lang}`).toBe(200);
      const body: unknown = await response.json();
      if (typeof body !== "object" || body === null || !("outcomes" in body))
        throw new Error(
          `[e2e:stage2-t3] TR-48: no outcomes in the answer: ${JSON.stringify(body)}`,
        );
      const { outcomes, failed, done } = body as {
        outcomes: Outcome[];
        failed: unknown[];
        done: number;
      };
      return { outcomes, failed, done };
    };
    const rowOf = async (key: string, lang: string) => {
      const { data, error } = await supabase
        .from("ui_translations")
        .select("value, status, machine, approved_by, approved_kind, ai_note")
        .eq("key", key)
        .eq("lang_code", lang)
        .single();
      if (error) throw new Error(`[e2e:stage2-t3] TR-48 row read failed: ${error.message}`);
      return data;
    };

    // the switch is off: the same clean text is a machine text that passed, for a person to approve;
    // pressed first, because the stamps a press runs on are written in the note of the text it wrote
    const second = await press(off.code, [{ key: keys.off, source: english.off }]);
    expect(second.outcomes).toEqual([
      { key: keys.off, outcome: "passed", codes: [], review: "ok" },
    ]);
    const offRow = await rowOf(keys.off, off.code);
    expect(offRow).toMatchObject({
      status: "machine",
      machine: true,
      approved_kind: null,
      ai_note: { passed: true, codes: [], review: "ok" },
    });
    // the other language is opened under those stamps (stage 2, T4: a switch holds the stamps it was opened under)
    const runOn = stampsOf(offRow.ai_note);
    const { error: openError } = await supabase
      .from("languages")
      .update({ ai_approval: true, ai_approval_tasks: runOn.map((stamp) => ({ ...stamp })) })
      .eq("code", on.code);
    if (openError)
      throw new Error(`[e2e:stage2-t4] TR-48 opening ${on.code} failed: ${openError.message}`);

    // the switch is on: a clean text, a broken one, a faulted one, and one whose English text moved on
    const first = await press(on.code, [
      { key: keys.clean, source: english.clean },
      { key: keys.broken, source: english.broken },
      { key: keys.faulty, source: english.faulty },
      { key: keys.stale, source: `${english.stale}!` },
    ]);
    expect(first.done).toBe(4);
    expect(first.failed).toEqual([]);
    expect(first.outcomes).toEqual([
      { key: keys.clean, outcome: "approved", codes: [], review: "ok" },
      { key: keys.broken, outcome: "held", codes: ["placeholders"], review: null },
      { key: keys.faulty, outcome: "held", codes: [], review: "meaning" },
      { key: keys.stale, outcome: "stale", codes: [], review: "ok" },
    ]);
    expect(await rowOf(keys.clean, on.code)).toMatchObject({
      status: "approved",
      machine: true,
      approved_by: null,
      approved_kind: "ai",
    });
    expect(await rowOf(keys.broken, on.code)).toMatchObject({
      status: "machine",
      approved_kind: null,
      ai_note: { passed: false, codes: ["placeholders"] },
    });
    expect(await rowOf(keys.faulty, on.code)).toMatchObject({
      status: "machine",
      approved_kind: null,
      ai_note: { passed: false, codes: [], review: "meaning" },
    });
    expect(await rowOf(keys.stale, on.code)).toMatchObject({
      status: "machine",
      machine: true,
      approved_kind: null,
      ai_note: null,
    });
  });

  /**
   * TR-50 (lane CTA) — TRANSLATE AGAIN through the app: a text that stands is replaced only by a
   * better one.
   *
   * The caller holds `translations:machine` for one scratch language and nothing else. Two approved
   * texts stand. While the language's AI approval is off a press leaves both, each `approvalOff`, and
   * the rows read as they were. Under an open switch the stand-in comparison names the first of two
   * different texts the better one, and the new text is first for the first item and second for the
   * second: the first text is replaced and approved with no approver, the second is kept as it stood.
   * A catalogue name sent with an English text that is not the catalogue's is left as `changed` and
   * no row is written (the real category is read, never written). The language and every row are this
   * test's own (J1) and go in the hook (J3).
   */
  test("TR-50 translate again through the app: approved texts are left while the AI approval is off, a better new text replaces the one that stands, the other is kept, and a name whose English moved is left", async ({
    request,
  }) => {
    test.setTimeout(180_000);
    const supabase = adminClient();
    const language = await kitLanguage("tr50", false, true);
    const user = await leaseUser();
    kitUsers.push(user.id);
    await holdsOnly(user.id, [["translations", "machine"]]);
    const { error: assignError } = await supabase
      .from("translator_languages")
      .insert({ user_id: user.id, lang_code: language.code });
    if (assignError) throw new Error(`[e2e:cta] TR-50 assignment failed: ${assignError.message}`);
    const token = (await staffSession(user)).access_token;

    const own = scratchKey("tr50");
    const texts = [
      { key: `${own}-a`, source: "Save the draft", old: "TR-50 old words, one" },
      { key: `${own}-b`, source: "Delete the draft", old: "TR-50 old words, two" },
    ] as const;
    const probe = { key: `${own}-probe`, source: "Open the draft" };
    language.keys.push(probe.key, ...texts.map((text) => text.key));
    await seedScratchKey(probe.key, probe.source, language.code);
    for (const text of texts) {
      await seedScratchKey(text.key, text.source, language.code);
      const { error } = await supabase
        .from("ui_translations")
        .update({ value: text.old, status: "approved", machine: true })
        .eq("key", text.key)
        .eq("lang_code", language.code);
      if (error) throw new Error(`[e2e:cta] TR-50 seed failed: ${error.message}`);
    }
    const press = async (data: Record<string, unknown>) => {
      const response = await request.post("/api/translate", {
        headers: { Authorization: `Bearer ${token}` },
        data: { target_lang: language.code, ...data },
      });
      expect(response.status(), "TR-50 the press").toBe(200);
      return (await response.json()) as Record<string, unknown>;
    };
    const rowOf = async (key: string) => {
      const { data, error } = await supabase
        .from("ui_translations")
        .select("value, status, approved_by, approved_kind, ai_note")
        .eq("key", key)
        .eq("lang_code", language.code)
        .single();
      if (error) throw new Error(`[e2e:cta] TR-50 row read failed: ${error.message}`);
      return data;
    };
    const items = texts.map(({ key, source }) => ({ key, source }));
    const again = { person: false };

    // the switch is off: both approved texts are left and stand as they stood
    const closed = await press({ items, again });
    expect(closed).toMatchObject({ done: 0, failed: [], outcomes: [] });
    expect(closed["left"]).toEqual(
      texts.map(({ key }) => ({ key, why: "approvalOff", codes: [], review: null })),
    );
    for (const text of texts)
      expect(await rowOf(text.key)).toMatchObject({ value: text.old, status: "approved" });

    // the switch is opened under the stamps an ordinary press writes in its note
    await press({ items: [probe] });
    const runOn = stampsOf((await rowOf(probe.key)).ai_note);
    const { error: openError } = await supabase
      .from("languages")
      .update({ ai_approval: true, ai_approval_tasks: runOn.map((stamp) => ({ ...stamp })) })
      .eq("code", language.code);
    if (openError) throw new Error(`[e2e:cta] TR-50 opening failed: ${openError.message}`);

    const open = await press({ items, again });
    expect(open).toMatchObject({
      done: 1,
      failed: [],
      outcomes: [{ key: texts[0].key, outcome: "approved", codes: [], review: "ok" }],
      left: [{ key: texts[1].key, why: "kept", codes: [], review: "ok" }],
    });
    const replaced = await rowOf(texts[0].key);
    expect(replaced).toMatchObject({ status: "approved", approved_by: null, approved_kind: "ai" });
    expect(replaced.value).not.toBe(texts[0].old);
    expect(await rowOf(texts[1].key)).toMatchObject({ value: texts[1].old, status: "approved" });

    // a catalogue name: read with its English by the one function, and left because the request's differs
    const { data: category, error: categoryError } = await supabase
      .from("categories")
      .select("id")
      .limit(1)
      .single();
    if (categoryError) throw new Error(`[e2e:cta] TR-50 category: ${categoryError.message}`);
    const name = {
      key: `category:${category.id}`,
      source: `${own} is no category's name`,
      type: "category",
      id: category.id,
      field: "name",
    };
    expect(await press({ scope: "entity", items: [name], again })).toMatchObject({
      done: 0,
      failed: [],
      left: [{ key: name.key, why: "changed", codes: [], review: null }],
    });
  });

  /**
   * TR-51 (cursor-stage2-scr, T1, INC-1954) — A FIRST SAVE HAS ITS HISTORY. A scratch key with the
   * base text and no row for this test's own scratch language: the console lists rows only, so the
   * first text goes through the console's own save door from the signed-in page, and the approval
   * is pressed on the console. The history then holds one `save` whose earlier state is
   * `untranslated`, with no earlier value and not a machine's.
   */
  test("TR-51 a person's first text of a key with no row is approved on the console, and its history holds the save", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const language = await kitLanguage("tr51", false);
    const key = `${scratchKey("tr51")}.first`;
    language.keys.push(key);
    const supabase = adminClient();
    const seeded = await supabase
      .from("ui_translations")
      .insert({ key, lang_code: "en", value: "First text", status: "approved", machine: false });
    if (seeded.error) throw new Error(`[e2e:scr] TR-51 seed failed: ${seeded.error.message}`);
    const held = async () => {
      const { data, error } = await supabase
        .from("ui_translation_revisions")
        .select("action, prev_status, prev_value, prev_machine")
        .eq("key", key)
        .eq("lang_code", language.code)
        .eq("action", "save");
      if (error) throw new Error(`[e2e:scr] TR-51 history read failed: ${error.message}`);
      return data;
    };
    expect(await held(), "TR-51: a history before any save").toEqual([]);

    const { secret } = await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin");
    doorAnswer(
      await pageDoor(page, "admin_save_translation", {
        p_key: key,
        p_lang: language.code,
        p_value: "⟪tr51⟫ first",
      }),
      "TR-51 the first save",
    );

    await gotoReady(page, `/admin/translations/${language.code}?q=${encodeURIComponent(key)}`);
    const id = slug(key);
    await expect(stringRow(page, id)).toBeVisible({ timeout: 20_000 });
    await surfaceControl(page, `string-actions-${id}-edit`).click();
    await expansionControl(page, id, "string-approve").click();
    await stepUpIfPrompted(page, secret);
    await expect
      .poll(
        async () => {
          const { data, error } = await supabase
            .from("ui_translations")
            .select("status")
            .eq("key", key)
            .eq("lang_code", language.code)
            .single();
          if (error) throw new Error(`[e2e:scr] TR-51 row read failed: ${error.message}`);
          return data.status;
        },
        { timeout: 20_000 },
      )
      .toBe("approved");

    expect(await held()).toEqual([
      { action: "save", prev_status: "untranslated", prev_value: null, prev_machine: false },
    ]);
  });

  /**
   * TR-49 (stage 2, T4) — A LANGUAGE'S TEST AND ITS SWITCH through the app.
   *
   * A staff member whose scratch role holds `translations:manage` and `translations:machine` and
   * nothing else (it opens no page, so it needs no `admin_panel:access`), assigned to a scratch
   * language of letters only, runs the test: `POST /api/translate-test` with no run starts it and
   * does the first 25 texts, the same call with the run goes on until the state is not `running`.
   * The database counts and judges: the run's `counts` are read back from its items as the test
   * counts them, and the state is what `translation_test_bar` gives for them (the bar's numbers
   * are the database's alone). The sample is drawn from every base text on the backend, so a run
   * is `passed` here only where every sampled text is this test's own; the test plants base texts
   * of its own when the backend holds too few for a sample, and removes them in the hook (J3).
   * One text of a person is written for a sampled key not yet recorded, the very text the
   * stand-in translator writes for it, so the comparison finds one text the same as a person's.
   * The switch's door then opens the switch under what passed (or refuses a failed run and the
   * harness opens it under the run's stamps, as TR-47 does), a press approves a clean text with
   * no approver, and the first press under other stamps closes the switch. The press dial is
   * spent once for each call and once for each press, inside the dial for a leased account.
   * The language and every row are this test's own (J1) and go in the hook (J3).
   */
  test("TR-49 a language's test and its switch through the app: a manager's test of a scratch language runs to its end call by call, the database's count decides it, the switch opens under what passed, a press approves a clean text with no approver, and the first press under other stamps closes the switch @global-state", async ({
    request,
  }, testInfo) => {
    test.setTimeout(420_000);
    const supabase = adminClient();
    const language = await kitLanguage("tr49", false, true);
    const user = await leaseUser();
    kitUsers.push(user.id);
    await holdsOnly(user.id, [
      ["translations", "manage"],
      ["translations", "machine"],
    ]);
    {
      const { error } = await supabase
        .from("translator_languages")
        .insert({ user_id: user.id, lang_code: language.code });
      if (error) throw new Error(`[e2e:stage2-t4] TR-49 assignment failed: ${error.message}`);
    }
    const staff = await asStaff(user);
    const token = (await staffSession(user)).access_token;
    const own = scratchKey("tr49");

    // ---- the base texts: this test's own, when the backend holds too few for a sample
    const baseOf = async (withPlaceholder: boolean) => {
      const read = supabase
        .from("ui_translations")
        .select("key", { count: "exact", head: true })
        .eq("lang_code", "en")
        .eq("orphaned", false);
      const { count, error } = withPlaceholder
        ? await read.like("value", "%{%}%")
        : await read.not("value", "like", "%{%}%");
      if (error) throw new Error(`[e2e:stage2-t4] TR-49 base count failed: ${error.message}`);
      return count ?? 0;
    };
    const plant = async (shortOf: number, withPlaceholder: boolean) => {
      const rows = Array.from({ length: Math.max(0, shortOf) }, (_, index) => {
        const key = `${own}-base-${withPlaceholder ? "p" : "t"}${index}`;
        plantedBase.push(key);
        return {
          key,
          lang_code: "en",
          value: withPlaceholder
            ? `Your plan keeps {count} places free for the draft numbered ${index}`
            : `The saved draft numbered ${index} is ready to publish whenever you are`,
          status: "approved",
          machine: false,
        };
      });
      for (let at = 0; at < rows.length; at += 100) {
        const { error } = await supabase
          .from("ui_translations")
          .upsert(rows.slice(at, at + 100), { onConflict: "key,lang_code" });
        if (error) throw new Error(`[e2e:stage2-t4] TR-49 planting failed: ${error.message}`);
      }
    };
    await plant(50 - (await baseOf(true)), true);
    await plant(150 - (await baseOf(false)), false);

    // ---- the calls: no run starts it, the run goes on
    type Answer = {
      run: string;
      state: string;
      done: number;
      total: number;
      counts: Record<string, unknown> | null;
    };
    const call = async (run?: string): Promise<Answer> => {
      const response = await request.post("/api/translate-test", {
        headers: { Authorization: `Bearer ${token}` },
        data: run === undefined ? { lang: language.code } : { lang: language.code, run },
        timeout: 150_000,
      });
      const text = await response.text();
      expect(response.status(), `TR-49 the test's call: ${text}`).toBe(200);
      const body: unknown = JSON.parse(text);
      if (typeof body !== "object" || body === null || Array.isArray(body))
        throw new Error(`[e2e:stage2-t4] TR-49: no answer object: ${text}`);
      const fields = Object.fromEntries(Object.entries(body));
      const { run: runId, state, done, total, counts } = fields;
      if (
        typeof runId !== "string" ||
        typeof state !== "string" ||
        typeof done !== "number" ||
        typeof total !== "number"
      )
        throw new Error(`[e2e:stage2-t4] TR-49: the answer is not the shape: ${text}`);
      const counted =
        typeof counts === "object" && counts !== null && !Array.isArray(counts)
          ? Object.fromEntries(Object.entries(counts))
          : null;
      return { run: runId, state, done, total, counts: counted };
    };
    const itemsOfRun = async (run: string) => {
      const { data, error } = await supabase
        .from("translation_test_items")
        .select("n, key, source, with_value, codes, review, same, versus, recorded_at")
        .eq("run_id", run)
        .order("n");
      if (error) throw new Error(`[e2e:stage2-t4] TR-49 items read failed: ${error.message}`);
      return data;
    };

    const first = await call();
    expect([first.state, first.done]).toEqual(["running", 25]);
    const run = first.run;

    // a text of a person for a sampled key not yet recorded: the stand-in translator's own text for it
    const pick = (await itemsOfRun(run)).find(
      (item) =>
        item.recorded_at === null &&
        !item.with_value &&
        item.source === item.source.trim() &&
        !item.source.includes("E2E"),
    );
    if (pick === undefined) throw new Error("[e2e:stage2-t4] TR-49: no plain text left to set");
    {
      const { error } = await supabase.from("ui_translations").upsert(
        {
          key: pick.key,
          lang_code: language.code,
          value: `\u27ea${language.code}\u27eb ${pick.source}`,
          status: "approved",
          machine: false,
          approved_by: user.id,
        },
        { onConflict: "key,lang_code" },
      );
      if (error) throw new Error(`[e2e:stage2-t4] TR-49 person's text failed: ${error.message}`);
      // `approved_kind` is the database's own reading of the row: an approver makes it a person's
      const { data, error: readError } = await supabase
        .from("ui_translations")
        .select("approved_kind")
        .eq("key", pick.key)
        .eq("lang_code", language.code)
        .single();
      if (readError) throw new Error(`[e2e:stage2-t4] TR-49 person's row: ${readError.message}`);
      expect(data.approved_kind).toBe("person");
    }

    // ---- the run to its end
    let answer = first;
    for (let calls = 1; answer.state === "running"; calls += 1) {
      if (calls > 12) throw new Error("[e2e:stage2-t4] TR-49: the run does not end");
      const before = answer.done;
      answer = await call(run);
      expect(answer.run).toBe(run);
      if (answer.state === "running") expect(answer.done).toBe(before + 25);
    }
    expect(["passed", "failed"]).toContain(answer.state);

    // ---- the database's count decides it
    const rows = await itemsOfRun(run);
    expect(rows.map((item) => item.recorded_at !== null)).toEqual(rows.map(() => true));
    const clean = rows.filter((item) => item.codes !== null && item.codes.length === 0);
    const counted = {
      total: rows.length,
      clean: clean.length,
      review_ok: clean.filter((item) => item.review === "ok").length,
      same_ok: clean.filter((item) => item.same === true).length,
      ai_better: rows.filter((item) => item.versus === "aiBetter").length,
      same_as_person: rows.filter((item) => item.versus === "same").length,
      person_better: rows.filter((item) => item.versus === "personBetter").length,
    };
    expect(answer.counts).toMatchObject(counted);
    expect(counted.same_as_person).toBe(1);
    const bar = await supabase.rpc("translation_test_bar", {
      p_total: counted.total,
      p_clean: counted.clean,
      p_review_ok: counted.review_ok,
      p_same: counted.same_ok,
    });
    if (bar.error) throw new Error(`[e2e:stage2-t4] TR-49 bar failed: ${bar.error.message}`);
    // INC-1512: the run passes or fails by the database's bar, so the test records which half it
    // exercised (CF-BRANCH-1) and the report names it
    testInfo.annotations.push({
      type: "branch",
      description: `TR-49 the bar's verdict on the run: ${bar.data === true ? "passed" : "failed"}`,
    });
    expect(answer.state).toBe(bar.data === true ? "passed" : "failed");
    // where every sampled text is this test's own, nothing is held against the stand-ins
    if (rows.every((item) => item.key.startsWith(`${own}-base-`)))
      expect(answer.state).toBe("passed");
    const { data: runRow, error: runError } = await supabase
      .from("translation_test_runs")
      .select("state, translator, reviewer")
      .eq("id", run)
      .single();
    if (runError) throw new Error(`[e2e:stage2-t4] TR-49 run read failed: ${runError.message}`);
    expect(runRow.state).toBe(answer.state);
    const pair = [runRow.translator, runRow.reviewer];
    // the run's two stamps, read by shape: the translator's and the reviewer's
    const [translator, reviewer] = stampsOf({ tasks: pair });
    if (translator === undefined || reviewer === undefined)
      throw new Error("[e2e:stage2-t4] TR-49: the run holds no pair");
    expect([translator.task, reviewer.task]).toEqual(["site_translation", "translation_review"]);

    // ---- the switch's door, as the caller
    const asked = await staff.rpc("admin_set_language_ai_approval", {
      p_lang: language.code,
      p_on: true,
    });
    if (answer.state === "passed") {
      expect(doorAnswer(asked, "TR-49 the switch after a pass")).toMatchObject({ on: true });
      expect(await switchOf(language.code)).toMatchObject({
        ai_approval: true,
        ai_approval_tasks: pair,
      });
    } else {
      // a raised refusal is the transport's error: the code and its detail
      expect(errorText(asked.error)).toContain("testNotPassed:failed");
      const { error } = await supabase
        .from("languages")
        .update({ ai_approval: true, ai_approval_tasks: pair })
        .eq("code", language.code);
      if (error) throw new Error(`[e2e:stage2-t4] TR-49 opening failed: ${error.message}`);
    }

    // ---- a press of a clean text is approved with no approver
    const press = async (key: string, source: string) => {
      const response = await request.post("/api/translate", {
        headers: { Authorization: `Bearer ${token}` },
        data: { scope: "ui", target_lang: language.code, items: [{ key, source }] },
      });
      expect(response.status(), `TR-49 the press of ${key}`).toBe(200);
      const body: unknown = await response.json();
      if (typeof body !== "object" || body === null || !("outcomes" in body))
        throw new Error(
          `[e2e:stage2-t4] TR-49: no outcomes in the answer: ${JSON.stringify(body)}`,
        );
      return body.outcomes;
    };
    const rowOf = async (key: string) => {
      const { data, error } = await supabase
        .from("ui_translations")
        .select("status, machine, approved_by, approved_kind")
        .eq("key", key)
        .eq("lang_code", language.code)
        .single();
      if (error) throw new Error(`[e2e:stage2-t4] TR-49 row read failed: ${error.message}`);
      return data;
    };
    const keys = { clean: `${own}-clean`, second: `${own}-second` };
    language.keys.push(keys.clean, keys.second);
    await seedScratchKey(keys.clean, "Save the draft", language.code);
    await seedScratchKey(keys.second, "Close the window", language.code);
    expect(await press(keys.clean, "Save the draft")).toEqual([
      { key: keys.clean, outcome: "approved", codes: [], review: "ok" },
    ]);
    expect(await rowOf(keys.clean)).toMatchObject({
      status: "approved",
      machine: true,
      approved_by: null,
      approved_kind: "ai",
    });

    // ---- the first press under other stamps closes the switch: the reviewer's version moved on
    {
      const { error } = await supabase
        .from("languages")
        .update({ ai_approval_tasks: [translator, { ...reviewer, version: reviewer.version + 1 }] })
        .eq("code", language.code);
      if (error) throw new Error(`[e2e:stage2-t4] TR-49 re-stamping failed: ${error.message}`);
    }
    expect(await press(keys.second, "Close the window")).toEqual([
      { key: keys.second, outcome: "passed", codes: [], review: "ok" },
    ]);
    expect(await switchOf(language.code)).toMatchObject({
      ai_approval: false,
      ai_approval_tasks: null,
    });
    expect((await switchOf(language.code)).ai_approval_shut_at).not.toBeNull();
    const again = await staff.rpc("admin_set_language_ai_approval", {
      p_lang: language.code,
      p_on: true,
    });
    expect(errorText(again.error)).toContain(
      answer.state === "passed" ? "testNotPassed:outdated" : "testNotPassed:failed",
    );
  });

  /**
   * TR-30 (U4i ⑦) — PSEUDO-LOCALIZATION, and the publication refusal.
   *
   * This test fills the RESERVED `zxa` language for the whole base catalog, so
   * it is global state by construction (J6): it runs in ONE project and carries
   * the @global-state quarantine tag (INC-117). `zxa` is not a fence — it is a
   * product surface with a server rule of its own — so it is left in place
   * afterwards exactly as the operator would leave it, admin-only.
   *
   * Two halves:
   *  A. every filled row is `machine`, unapproved, pseudo-bracketed (⟪…⟫) and LONGER than
   *     its source (the whole point: it shows truncation before a real
   *     translation exists);
   *  B. the roster REFUSES to publish `zxa` — the server rule, not a hidden
   *     button — and the language stays unpublished in the database.
   */
  test(
    "TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state",
    { tag: "@global-state" },
    async ({ page }) => {
      test.skip(
        test.info().project.name !== "desktop-1280",
        "J6: zxa is global state — one project only",
      );
      test.info().annotations.push({
        type: "global-state",
        description: "INC-117 quarantined global-state test",
      });
      test.setTimeout(300_000);

      const { secret } = await signInJobSuperAdmin(page);
      // A key whose EN source exists for certain: the probe is a REAL catalog
      // key, read-only to this spec (J2) — pseudo rows live in zxa alone.
      const probe = "admin.translations.title";

      // U4i-3 (e): the pseudo tool lives on the Languages roster and confirms.
      await gotoReady(page, "/admin/translations");
      await page.getByTestId("pseudo-generate").click();
      await page.getByTestId("pseudo-generate-confirm-action").click();
      await stepUpIfPrompted(page, secret);
      await expect(page.getByTestId("strings-pseudo-summary")).toBeVisible({ timeout: 240_000 });
      await expect(page.getByTestId("strings-pseudo-error")).toHaveCount(0);

      const { data: baseRow, error: baseError } = await adminClient()
        .from("ui_translations")
        .select("value")
        .eq("key", probe)
        .eq("lang_code", "en")
        .maybeSingle();
      if (baseError) throw new Error(`[e2e:u4i] TR-30 base read failed: ${baseError.message}`);
      const baseValue = baseRow?.value ?? "";
      expect(baseValue, `[e2e:u4i] TR-30 probe key ${probe} has no EN source`).not.toBe("");

      await expect
        .poll(
          async () => {
            const { data, error } = await adminClient()
              .from("ui_translations")
              .select("value, status, machine")
              .eq("key", probe)
              .eq("lang_code", PSEUDO_LANG)
              .maybeSingle();
            if (error) throw new Error(`[e2e:u4i] TR-30 pseudo read failed: ${error.message}`);
            if (!data) return "missing";
            const value = data.value ?? "";
            return [
              data.status,
              String(data.machine),
              String(isPseudo(value)),
              String(value.length > baseValue.length),
            ].join("|");
          },
          { timeout: 30000, message: `pseudo text never landed for ${probe}` },
        )
        .toBe("machine|true|true|true");

      // B. THE REFUSAL. The roster's publish control is the operator's only
      //    path, and the server rule stands behind it.
      // INC-1608 — the switch's state is decided by the roster's coverage read (`blocked`,
      // languages-page.tsx): it draws enabled until that read has answered and then goes dead for
      // this language. The branch is taken on the state the page reaches after its own read, never
      // on one sample of the switch right after it drew: the read's answer is awaited (registered
      // before the page's navigation makes the call), then the coverage it drew.
      const statsRead = page.waitForResponse(
        (response) =>
          response.url().includes("/rest/v1/rpc/admin_translation_stats") &&
          response.request().method() === "POST",
        { timeout: 30_000 },
      );
      await gotoReady(page, "/admin/translations");
      // INC-182 (J5) — the roster renders BOTH twins, so the publish switch
      // exists twice: it is read through the viewport's own row, never bare.
      const publish = langRow(page, PSEUDO_LANG).getByTestId(`lang-public-${PSEUDO_LANG}`);
      await expect(publish).toBeVisible({ timeout: 20000 });
      expect(
        (await statsRead).ok(),
        "TR-30: the roster's own admin_translation_stats read answered",
      ).toBe(true);
      await expect(
        langRow(page, PSEUDO_LANG).getByTestId(`lang-coverage-${PSEUDO_LANG}`),
        "TR-30: the roster drew the language's coverage from that read",
      ).toContainText(/\d/, { timeout: 20000 });
      if (await publish.isEnabled()) {
        test.info().annotations.push({
          type: "branch",
          description:
            "the switch stayed enabled after its coverage read: the door refuses the click",
        });
        await publish.click();
        await stepUpIfPrompted(page, secret);
        await expect(page.getByTestId("lang-flags-error")).toBeVisible({ timeout: 20000 });
      } else {
        test.info().annotations.push({
          type: "branch",
          description: "the switch went dead after its coverage read: its gate line says why",
        });
        // Disabled is a legal refusal too, but only WITH its stated reason.
        await expect(
          langRow(page, PSEUDO_LANG).getByTestId(`lang-public-gate-${PSEUDO_LANG}`),
        ).toBeVisible();
      }

      const { data: lang, error: langError } = await adminClient()
        .from("languages")
        .select("enabled_public, enabled_admin")
        .eq("code", PSEUDO_LANG)
        .maybeSingle();
      if (langError) throw new Error(`[e2e:u4i] TR-30 language read failed: ${langError.message}`);
      expect(lang?.enabled_public, "zxa reached the public switcher").toBe(false);
      expect(lang?.enabled_admin).toBe(true);
    },
  );

  /** TR-44's scratch key: removed in a hook, which a body timeout does not skip (J3). */
  const ownKeys: string[] = [];
  test.afterEach(async () => {
    for (const key of ownKeys.splice(0)) await reapScratchKey(key);
  });

  test("TR-44 the catalog downloads as XLIFF: its file names the language pair and holds this test's key with its source and translation uf:A14.9", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const fence = bulkFence();
    await ensureFenceLanguage(fence);
    const key = `${scratchKey("tr44")}-xlf`;
    const source = `XLIFF source ${key}`;
    const translated = `⟪xlf⟫ ${key}`;
    ownKeys.push(key);
    await seedScratchKey(key, source, fence);
    const written = await adminClient()
      .from("ui_translations")
      .update({ value: translated, status: "edited" })
      .eq("key", key)
      .eq("lang_code", fence);
    if (written.error) throw new Error(`[e2e:u4i] TR-44 seeding failed: ${written.error.message}`);
    await signInJobSuperAdmin(page);
    await gotoReady(page, `/admin/translations/${fence}`);
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, slug(key))).toBeVisible({ timeout: 20000 });
    await page.getByTestId("strings-search").fill("");

    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 30000 }),
      page.getByTestId("strings-export-xliff").click(),
    ]);
    expect(download.suggestedFilename()).toMatch(new RegExp(`^${fence}-interface-\\d{8}\\.xlf$`));
    const text = await readFile(await download.path(), "utf8");
    expect(text).toContain(`source-language="en" target-language="${fence}"`);
    const parsed = fromXliff(text);
    expect(parsed.malformed, "TR-44: the export wrote a unit its own reader cannot read").toBe(0);
    expect(parsed.rows.filter((unit) => unit.key === key)).toEqual([
      expect.objectContaining({ key, value: translated }),
    ]);
    expect(text).toContain(source);
  });

  test.describe("U4g a language added by hand", { tag: "@global-state" }, () => {
    /** TR-45's language: removed in a hook the serial tag also covers (J3, DEC-378 a). */
    const ownLanguages: string[] = [];
    test.afterEach(async () => {
      for (const code of ownLanguages.splice(0)) {
        const removed = await adminClient().from("languages").delete().eq("code", code);
        expect(removed.error, "[e2e:u4i] TR-45 reap failed").toBeNull();
      }
    });

    test(
      "TR-45 a language added by hand saves its code, names, right-to-left and countries through the second factor uf:A13.6",
      { tag: "@global-state" },
      async ({ page }) => {
        test.skip(
          test.info().project.name !== "desktop-1280",
          "the language roster is a single global list — one project mutates it",
        );
        test.info().annotations.push({ type: "global-state", description: "INC-117" });
        test.setTimeout(120_000);
        const supabase = adminClient();
        const suffix = scratchAxes("tr45")
          .replace(/[^a-z0-9]/gi, "")
          .toLowerCase()
          .slice(-8);
        const code = `zzm-${suffix}`;
        ownLanguages.push(code);
        const { secret } = await signInJobSuperAdmin(page);
        await gotoReady(page, "/admin/translations");
        await expect(page.getByTestId("translations-add-picker")).toBeVisible({ timeout: 20000 });
        await page.getByTestId("translations-add-manual").click();
        await page.getByTestId("translations-add-code").fill(code);
        await page.getByTestId("translations-add-name-en").fill(`E2E Manual ${code}`);
        await page.getByTestId("translations-add-name-native").fill("E2E");
        await page.getByTestId("translations-add-rtl").click();
        await expect(page.getByTestId("translations-add-rtl")).toHaveAttribute(
          "aria-checked",
          "true",
        );
        await chooseInList(page, "translations-add-country", "ET", { multiple: true });
        await page.getByTestId("translations-add-submit").click();
        await stepUpIfPrompted(page, secret);
        await expect(page.getByTestId("translations-add-saved")).toBeVisible({ timeout: 20000 });

        const { data, error } = await supabase
          .from("languages")
          .select("name_en, name_native, rtl, country_codes")
          .eq("code", code)
          .maybeSingle();
        if (error) throw new Error(`[e2e:u4i] TR-45 language read failed: ${error.message}`);
        expect(data).toEqual({
          name_en: `E2E Manual ${code}`,
          name_native: "E2E",
          rtl: true,
          country_codes: ["ET"],
        });
        await expect(langRow(page, code)).toBeVisible({ timeout: 20000 });
      },
    );
  });
});
