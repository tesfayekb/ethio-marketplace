import { type Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { am } from "../src/i18n/locales/am";
import { en } from "../src/i18n/locales/en";
import { GENERAL_REASON, sellerWords } from "../src/features/screening/seller-words";
import { doorAnswer } from "./helpers/door-answer";
import { asAnonymous, asPerson } from "./helpers/door-callers";
import { statusOf, stopPageBeforePurge } from "./helpers/posting";
import { openPipelineMarket } from "./helpers/screening-moves";
import {
  APPEAL_SENTENCE,
  appealsOf,
  heldAd,
  plantUpheldAnswer,
  reapScreening,
  refusedAd,
  scratchMarket,
  scratchSeller,
  screeningReap,
  seedAd,
} from "./helpers/screening-paths";
import { gotoReady, signInViaSession, switchLanguage } from "./helpers/ui";
import { adminClient } from "./helpers/users";

/**
 * Lovable stage 2, part C — THE SELLER'S SCREENING RESULT, THE APPEAL AND THE REASONS PAGE (SSD-1..SSD-5).
 *
 * Every ad, seller, place and market is a scratch row made by the shared screening fixtures
 * (`openPipelineMarket`, `scratchSeller`, `refusedAd`, `heldAd`) and removed in afterEach by
 * `reapScreening` (J3, G27). Each decision is planted in the test's own scratch market, whose switch
 * of automatic decisions is on; no real market's switch or dial is written. The flagged code is the
 * seeded fixable `contact_in_text`, read and never written. Rows are found by test id and words (G28).
 * No test changes shared screening state, so none runs alone.
 *
 * SPD-6 (part D, D4): a price-only save of a live ad goes live at once and posts nothing; a title save
 * sends the ad to review and posts once to `/api/listings/screen`, answered ok. The judges ship off
 * (INC-1526), so the test reads the route's answer and the ad's status, never a judgement.

 *
 * SAK-1 (part E, E2): under an upheld first appeal the seller asks a person at 360; the line then
 * says a person will decide, and the ad holds a level-1 upheld and a level-2 open appeal. The upheld
 * answer is planted the moment before the press, inside any window, as SRA-1 does.
 */

const FLAGGED = [{ code: "contact_in_text", box: "title" }] as const;

function wordsOf(code: string) {
  const words = sellerWords(code);
  if (words === null) throw new Error(`[e2e:ssd] ${code} has no seller's words`);
  return words;
}

async function openAd(page: Page, listingId: string) {
  await gotoReady(page, `/my-listings/${listingId}`);
  await expect(page.getByTestId("my-listing-result")).toBeVisible({ timeout: 20_000 });
}

test.describe("MY LISTINGS — the seller's screening result, the appeal and the reasons page (stage 2, part C)", () => {
  const screening = screeningReap();

  test.afterEach(async ({ page }) => {
    await stopPageBeforePurge(page);
    await reapScreening(screening);
  });

  test("SSD-1 a refused ad's panel shows its reason, its fix, who decided and Fix it, which opens the title's control with the focus at 360", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const market = await openPipelineMarket();
    screening.markets.push(market);
    const seller = await scratchSeller(screening);
    const ad = await refusedAd(screening, seller, market, FLAGGED);
    await signInViaSession(page, seller.email, seller.password);
    await openAd(page, ad);

    const words = wordsOf("contact_in_text");
    const reason = page.getByTestId("my-listing-reason").filter({ hasText: en[words.reason] });
    await expect(reason).toHaveCount(1);
    await expect(reason).toContainText(en[words.fix]);
    await expect(page.getByTestId("my-listing-result-by")).toHaveText(
      en["myListings.result.byAutomatic"],
    );
    const fixIt = reason.getByTestId("my-listing-fix-it");
    await expect(fixIt).toHaveText(en["myListings.result.fixIt"]);
    await fixIt.click();
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === `/my-listings/${ad}/edit` && url.searchParams.get("box") === "title",
      { timeout: 20_000 },
    );
    await expect(
      page.locator("#post-title"),
      "SSD-1: the title's control holds the focus",
    ).toBeFocused({
      timeout: 20_000,
    });
  });

  test("SSD-2 Appeal sends one sentence, the panel then says the appeal is open with no second Appeal, and one level-1 appeal is on record", async ({
    page,
  }) => {
    const market = await openPipelineMarket();
    screening.markets.push(market);
    const seller = await scratchSeller(screening);
    const ad = await refusedAd(screening, seller, market, FLAGGED);
    await signInViaSession(page, seller.email, seller.password);
    await openAd(page, ad);

    await page.getByTestId("my-listing-appeal-open").click();
    await page.getByTestId("my-listing-appeal-sentence").fill(APPEAL_SENTENCE);
    await page.getByTestId("my-listing-appeal-send").click();
    const state = page.getByTestId("my-listing-appeal-state");
    await expect(state).toHaveAttribute("data-state", "open", { timeout: 20_000 });
    await expect(state).toHaveText(en["myListings.appeal.stateOpen"]);
    await expect(page.getByTestId("my-listing-appeal-open")).toHaveCount(0);

    const appeals = await appealsOf(ad);
    expect(
      appeals.map((row) => [row.level, row.sentence]),
      "SSD-2: one level-1 appeal with the sentence",
    ).toEqual([[1, APPEAL_SENTENCE]]);
  });

  test("SSD-3 an appeal the seller's own session sent first makes Send answer alreadyAppealed in words, keeping the sentence, and Read again shows it open", async ({
    page,
  }) => {
    const market = await openPipelineMarket();
    screening.markets.push(market);
    const seller = await scratchSeller(screening);
    const ad = await refusedAd(screening, seller, market, FLAGGED);
    await signInViaSession(page, seller.email, seller.password);
    await openAd(page, ad);

    await page.getByTestId("my-listing-appeal-open").click();
    const sentence = page.getByTestId("my-listing-appeal-sentence");
    await sentence.fill(APPEAL_SENTENCE);

    const me = await asPerson(seller);
    doorAnswer(
      await me.rpc("appeal_listing", { p_listing: ad, p_sentence: APPEAL_SENTENCE }),
      "appeal_listing",
    );
    const second = await me.rpc("appeal_listing", {
      p_listing: ad,
      p_sentence: APPEAL_SENTENCE,
    });
    expect(second.error, "SSD-3: the door's second appeal").toBe("alreadyAppealed");
    expect(second.data, "SSD-3: the refused door answers no success payload").toBeNull();

    await page.getByTestId("my-listing-appeal-send").click();
    const refusal = page.getByTestId("my-listing-appeal-refusal");
    await expect(refusal).toContainText(en["myListings.appeal.refusal.alreadyAppealed"], {
      timeout: 20_000,
    });
    await expect(sentence, "SSD-3: the refused send keeps the sentence").toHaveValue(
      APPEAL_SENTENCE,
    );
    await refusal.getByTestId("my-listing-appeal-read-again").click();
    await expect(page.getByTestId("my-listing-appeal-state")).toHaveAttribute(
      "data-state",
      "open",
      { timeout: 20_000 },
    );
    expect((await appealsOf(ad)).length, "SSD-3: still one appeal").toBe(1);
  });

  test("SSD-4 a held ad's panel says only that a person reviews it: no reason, no code, no Appeal, no Fix it", async ({
    page,
  }) => {
    const market = await openPipelineMarket();
    screening.markets.push(market);
    const seller = await scratchSeller(screening);
    const ad = await heldAd(screening, seller, market);
    await signInViaSession(page, seller.email, seller.password);
    await gotoReady(page, `/my-listings/${ad}`);

    await expect(page.getByTestId("my-listing-result-held")).toHaveText(
      en["myListings.result.held"],
      { timeout: 20_000 },
    );
    await expect(page.getByTestId("my-listing-result")).toHaveCount(0);
    await expect(page.getByTestId("my-listing-reason")).toHaveCount(0);
    await expect(page.getByTestId("my-listing-appeal-open")).toHaveCount(0);
    await expect(page.getByTestId("my-listing-fix-it")).toHaveCount(0);
  });

  test("SSD-5 /why-refused for a visitor draws its title, the rules then the fixes, each answered code with its two lines and no severe code, at 360, 768 and 1280 in English and Amharic", async ({
    page,
  }) => {
    const answer = await (await asAnonymous()).rpc("screening_reasons");
    expect(answer.error, "SSD-5: the public reader").toBeNull();
    const rows = Array.isArray(answer.data) ? answer.data : [];
    const reasons = rows.flatMap((row: unknown) => {
      if (row === null || typeof row !== "object") return [];
      const code = Reflect.get(row, "code");
      const kind = Reflect.get(row, "kind");
      return typeof code === "string" && typeof kind === "string" ? [{ code, kind }] : [];
    });
    expect(reasons.length, "SSD-5: the reader answers codes").toBeGreaterThan(0);
    expect(
      reasons.every((row) => row.kind === "rule" || row.kind === "fixable"),
      "SSD-5: the public reader answers rule and fixable codes only",
    ).toBe(true);
    const severe = await adminClient().from("screening_policy").select("code").eq("kind", "severe");
    expect(severe.error, "SSD-5: reading the severe codes").toBeNull();
    const severeKeys = (severe.data ?? []).flatMap((row) => {
      const words = sellerWords(String(row.code));
      return words === null ? [] : [words.reason, words.fix];
    });

    for (const [lang, catalog] of [
      ["en", en],
      ["am", am],
    ] as const) {
      await gotoReady(page, "/why-refused");
      if (lang === "am") await switchLanguage(page, "am");
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          catalog["whyRefused.title"],
        );
        const rules = page.getByTestId("why-refused-rules");
        const fixable = page.getByTestId("why-refused-fixable");
        await expect(rules).toContainText(catalog["whyRefused.rules"], { timeout: 20_000 });
        await expect(fixable).toContainText(catalog["whyRefused.fixable"]);
        const order = await page
          .locator('[data-testid="why-refused-rules"], [data-testid="why-refused-fixable"]')
          .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-testid")));
        expect(order, `SSD-5 ${lang} ${width}: the rules, then the fixes`).toEqual([
          "why-refused-rules",
          "why-refused-fixable",
        ]);
        for (const row of reasons) {
          const words = sellerWords(row.code);
          const group = row.kind === "rule" ? rules : fixable;
          const reasonKey = words?.reason ?? GENERAL_REASON;
          const alike = reasons.filter(
            (other) =>
              other.kind === row.kind &&
              (sellerWords(other.code)?.reason ?? GENERAL_REASON) === reasonKey,
          ).length;
          const drawn = group
            .getByTestId("why-refused-reason")
            .filter({ hasText: catalog[reasonKey] });
          await expect(drawn, `SSD-5 ${lang} ${width}: ${row.code}`).toHaveCount(alike);
          if (words !== null)
            await expect(drawn.filter({ hasText: catalog[words.fix] })).toHaveCount(alike);
        }
        for (const key of severeKeys)
          await expect(page.getByText(catalog[key], { exact: true })).toHaveCount(0);
      }
    }
  });

  test("SPD-6 a price-only save of a live ad posts no screening start; a title save posts one, answered ok, and the ad is in screening", async ({
    page,
  }) => {
    const market = await scratchMarket();
    screening.markets.push(market);
    const seller = await scratchSeller(screening);
    const ad = await seedAd(screening, seller, "active", { home_country_code: market.code });
    const starts: string[] = [];
    page.on("request", (request) => {
      if (request.method() === "POST" && new URL(request.url()).pathname === "/api/listings/screen")
        starts.push(request.postData() ?? "");
    });
    await signInViaSession(page, seller.email, seller.password);
    await gotoReady(page, `/my-listings/${ad}/edit`);
    await expect(page.getByTestId("post-review")).toBeVisible({ timeout: 20_000 });

    await page.locator('[data-testid="post-review-edit"][data-step="4"]').click();
    await expect(page.getByTestId("post-step-4")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("post-price-amount").fill("90");
    await page.getByTestId("post-next").click();
    await expect(page.getByTestId("post-edit-notice")).toHaveText(en["myListings.editBox.done"], {
      timeout: 20_000,
    });
    expect(await statusOf(ad), "SPD-6: a price-only save goes live at once").toBe("active");
    expect(starts, "SPD-6: a price-only save posts no start").toEqual([]);

    await page.locator('[data-testid="post-review-edit"][data-step="5"]').click();
    await expect(page.getByTestId("post-step-5")).toBeVisible({ timeout: 20_000 });
    const answered = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        new URL(response.url()).pathname === "/api/listings/screen",
      { timeout: 30_000 },
    );
    await page.getByTestId("post-title").fill(`E2E SPD-6 new words ${Date.now().toString(36)}`);
    await page.getByTestId("post-next").click();
    await expect(page.getByTestId("post-edit-notice")).toHaveText(
      en["myListings.editBox.doneReview"],
      { timeout: 20_000 },
    );
    const response = await answered;
    expect(response.status(), "SPD-6: the start's answer").toBe(200);
    expect(await response.json(), "SPD-6: the start answers ok").toMatchObject({ ok: true });
    expect(
      starts.map((body): unknown => JSON.parse(body)),
      "SPD-6: one start, naming only the ad",
    ).toEqual([{ listingId: ad }]);
    expect(await statusOf(ad), "SPD-6: the title save sent the ad to review").toBe("screening");
  });

  test("SAK-1 Ask a person under an upheld first appeal is confirmed at 360; the line says a person will decide and the appeals read level 1 upheld, level 2 open", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const market = await openPipelineMarket();
    screening.markets.push(market);
    const seller = await scratchSeller(screening);
    const ad = await refusedAd(screening, seller, market, FLAGGED);
    const me = await asPerson(seller);
    doorAnswer(
      await me.rpc("appeal_listing", { p_listing: ad, p_sentence: APPEAL_SENTENCE }),
      "appeal_listing",
    );
    const first = (await appealsOf(ad)).find((row) => row.level === 1);
    expect(first, "SAK-1: the seller's first appeal").toBeDefined();
    await plantUpheldAnswer(ad, String(first?.id));
    await signInViaSession(page, seller.email, seller.password);
    await openAd(page, ad);

    await expect(page.getByTestId("my-listing-ask-help")).toHaveText(en["myListings.ask.help"]);
    await page.getByTestId("my-listing-ask-open").click();
    const confirm = page.getByTestId("my-listing-ask-confirm");
    await expect(confirm).toContainText(en["myListings.ask.confirmTitle"]);
    await confirm.getByTestId("my-listing-ask-yes").click();
    await expect(page.getByTestId("my-listing-appeal-state")).toHaveText(
      en["myListings.ask.done"],
      {
        timeout: 20_000,
      },
    );
    await expect(page.getByTestId("my-listing-ask-open")).toHaveCount(0);
    expect(
      (await appealsOf(ad)).map((row) => [row.level, row.state]),
      "SAK-1: level 1 upheld, level 2 open",
    ).toEqual([
      [1, "upheld"],
      [2, "open"],
    ]);
  });
});
