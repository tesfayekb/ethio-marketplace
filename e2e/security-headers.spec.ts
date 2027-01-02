import { createHash } from "node:crypto";

import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { adPageFixtures } from "./helpers/ad-page";
import {
  bearerOf,
  destroyListingsOf,
  destroyPostableCategory,
  leaseSeller,
  postRoute,
  rand,
  seedPostableCategory,
  stopPageBeforePurge,
} from "./helpers/posting";
import { purgeListingObjects } from "./helpers/photos";
import { expectPicturesFit } from "./helpers/pictures";
import { gotoReady, signInJobSuperAdmin, signInViaSession } from "./helpers/ui";
import { adminClient } from "./helpers/users";
import { listingPath } from "../src/features/ad-page/address";
import { RAIL_INIT_SCRIPT } from "../src/providers/rail-state";

/**
 * Cursor bundle C1, fix A — EVERY RESPONSE CARRIES THE SECURITY HEADERS, read on the built server.
 *
 * CSP-1 reads every header on a page answer and on a route answer, and that every script a page
 * draws inline is one the policy names (the request's nonce, or the rail script's hash). CSP-2
 * opens each page class under the policy with a `securitypolicyviolation` listener and counts the
 * browser's refusals. CSP-3 proves the listener on a planted inline script the policy refuses.
 *
 * A dev server sends no policy by design (its own tooling needs inline scripts and a socket), so
 * the spec runs on the built server only (`E2E_SERVE_BUILT`: `e2e:local` and every CI lane set it).
 * J-audit: CSP-1 and CSP-3 write nothing; CSP-2's scratch seller, ad, category and draft are made
 * for the test and reaped in afterEach.
 */

test.skip(
  process.env["E2E_SERVE_BUILT"] === undefined,
  "a dev server sends no policy by design; the built server is the one judged",
);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const FIXED_HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "strict-transport-security": "max-age=31536000",
  "permissions-policy": "geolocation=(self), camera=(), microphone=(), payment=(), usb=()",
  "x-frame-options": "DENY",
};

function directive(policy: string, name: string): string[] {
  const found = policy.split("; ").find((part) => part.startsWith(`${name} `));
  return found === undefined ? [] : found.slice(name.length + 1).split(" ");
}

/**
 * Every inline script of a page's HTML the policy does not name: no nonce, no hash. The HTML is
 * read by the browser's own parser (`DOMParser` builds a document and runs nothing), never by a
 * pattern, so a tag written in any case or with any spacing is found as the browser finds it.
 */
async function unnamedInlineScripts(page: Page, html: string, policy: string): Promise<string[]> {
  const nonce = /'nonce-([^']+)'/.exec(policy)?.[1] ?? "";
  const scripts = await page.evaluate((markup) => {
    const parsed = new DOMParser().parseFromString(markup, "text/html");
    return Array.from(parsed.querySelectorAll("script"), (script) => ({
      src: script.hasAttribute("src"),
      type: script.getAttribute("type") ?? "",
      nonce: script.getAttribute("nonce") ?? "",
      text: script.textContent ?? "",
    }));
  }, html);
  const unnamed: string[] = [];
  for (const script of scripts) {
    if (script.src) continue;
    // a data block (the ad's structured data) is never run, so the policy does not judge it
    if (script.type === "application/ld+json") continue;
    if (nonce !== "" && script.nonce === nonce) continue;
    const hash = `'sha256-${createHash("sha256").update(script.text).digest("base64")}'`;
    if (policy.includes(hash)) continue;
    unnamed.push(script.text.slice(0, 80));
  }
  return unnamed;
}

/** Arms the page: every document records each policy refusal in `window.__policyRefusals`. */
async function listenForRefusals(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const refusals: string[] = [];
    Reflect.set(window, "__policyRefusals", refusals);
    document.addEventListener("securitypolicyviolation", (event) => {
      refusals.push(
        `${event.violatedDirective} blocked=${event.blockedURI} at=${event.sourceFile}:${event.lineNumber} sample=${event.sample}`,
      );
    });
  });
}

async function refusalsOf(page: Page): Promise<string[]> {
  const raw: unknown = await page.evaluate(() => Reflect.get(window, "__policyRefusals"));
  return Array.isArray(raw) ? raw.map(String) : [];
}

test.describe("SECURITY HEADERS — every response (cursor bundle C1, fix A)", () => {
  test("CSP-1 a page answer and a route answer carry every header; every inline script of the page is named by its policy", async ({
    page,
  }) => {
    const first = await page.request.get("/");
    expect(first.status()).toBe(200);
    const headers = first.headers();
    for (const [name, value] of Object.entries(FIXED_HEADERS))
      expect(headers[name], `/ ${name}`).toBe(value);
    expect(headers["x-request-id"], "/ x-request-id").toMatch(UUID);
    const policy = headers["content-security-policy"] ?? "";
    expect(directive(policy, "default-src"), "default-src").toEqual(["'self'"]);
    expect(directive(policy, "script-src")).toContain("'self'");
    expect(directive(policy, "script-src").some((source) => source.startsWith("'nonce-"))).toBe(
      true,
    );
    const rail = `'sha256-${createHash("sha256").update(RAIL_INIT_SCRIPT).digest("base64")}'`;
    expect(directive(policy, "script-src"), "the rail script's hash").toContain(rail);
    // R5T (DEC-880): the robot check's frame and script come from its one origin; no other frame.
    expect(directive(policy, "frame-src"), "frame-src").toEqual([
      "https://challenges.cloudflare.com",
    ]);
    expect(directive(policy, "script-src"), "the robot check's origin").toContain(
      "https://challenges.cloudflare.com",
    );
    expect(directive(policy, "object-src"), "object-src").toEqual(["'none'"]);
    expect(directive(policy, "frame-ancestors")).toEqual(["'none'"]);
    expect(policy).not.toMatch(/(^|[\s;])\*(?=[\s;]|$)/);
    expect(policy).not.toContain("'unsafe-eval'");
    expect(
      await unnamedInlineScripts(page, await first.text(), policy),
      "inline scripts the policy refuses",
    ).toEqual([]);

    // each request has its own id and its own nonce
    const second = await page.request.get("/terms");
    expect(second.headers()["x-request-id"]).toMatch(UUID);
    expect(second.headers()["x-request-id"]).not.toBe(headers["x-request-id"]);
    expect(second.headers()["content-security-policy"]).not.toBe(policy);
    expect(
      await unnamedInlineScripts(
        page,
        await second.text(),
        second.headers()["content-security-policy"] ?? "",
      ),
    ).toEqual([]);

    // a route's answer is not a page: every header, and a closed policy
    const route = await page.request.get("/api/categories/tree");
    expect(route.status()).toBe(200);
    const routeHeaders = route.headers();
    for (const [name, value] of Object.entries(FIXED_HEADERS))
      expect(routeHeaders[name], `route ${name}`).toBe(value);
    expect(routeHeaders["x-request-id"]).toMatch(UUID);
    expect(routeHeaders["content-security-policy"]).toBe(
      "default-src 'none'; frame-ancestors 'none'",
    );
  });

  test.describe("CSP-2 the pages open under the policy with no refusal", () => {
    const sellers: string[] = [];
    const objects: { userId: string; listingId: string }[] = [];
    const categories: string[] = [];
    const ads = adPageFixtures();

    test.afterEach(async ({ page }) => {
      await stopPageBeforePurge(page);
      try {
        for (const ref of objects.splice(0)) await purgeListingObjects(ref.userId, ref.listingId);
        for (const sellerId of sellers.splice(0)) await destroyListingsOf(sellerId);
        for (const slug of categories.splice(0)) await destroyPostableCategory(slug);
      } finally {
        await ads.cleanup();
      }
    });

    async function expectNoRefusal(page: Page, what: string): Promise<void> {
      expect(await refusalsOf(page), `${what}: the browser refused`).toEqual([]);
    }

    test("CSP-2 the home page, a category page, an ad's page, the sign-in page, the post wizard's map step and a staff page", async ({
      page,
    }) => {
      test.setTimeout(150_000);
      await listenForRefusals(page);

      await gotoReady(page, "/");
      await expectNoRefusal(page, "the home page");

      // read-only: the first real category, never edited (J2)
      const category = await adminClient()
        .from("categories")
        .select("slug")
        .eq("is_active", true)
        .order("display_order")
        .limit(1)
        .single();
      expect(category.error, "reading a category").toBeNull();
      await gotoReady(page, `/c/${String(category.data?.slug)}`);
      await expectNoRefusal(page, "a category page");

      const seller = await ads.scratchSeller();
      const ad = await ads.seed(seller, "active", { pin: true });
      await ads.seedPhotos(ad.id, 1);
      const publicId = await ads.publicIdOf(ad.id);
      await gotoReady(page, listingPath(ad.title, publicId));
      await expect(page.getByTestId("ad-page")).toBeVisible();
      await expectPicturesFit(page, page.getByTestId("gallery-main"));
      await expectNoRefusal(page, "an ad's page");

      await gotoReady(page, "/auth");
      await expectNoRefusal(page, "the sign-in page");

      const poster = await leaseSeller();
      sellers.push(poster.id);
      await signInViaSession(page, poster.email, poster.password);
      const leaf = await seedPostableCategory();
      categories.push(leaf.slug);
      const token = await bearerOf(page);
      const draft = await postRoute(
        page,
        "/api/listings/draft",
        {
          listingId: null,
          step: 5,
          categoryId: leaf.id,
          title: `e2e csp ${rand()}`,
          description: "e2e csp listing description",
          attributes: {},
          priceMode: "free",
        },
        { token, country: "ET" },
      );
      expect(draft.payload["ok"], `step-5 draft refused: ${JSON.stringify(draft.payload)}`).toBe(
        true,
      );
      const listingId = String(draft.payload["listing_id"] ?? "");
      expect(listingId, "no draft id").not.toBe("");
      objects.push({ userId: poster.id, listingId });
      await gotoReady(page, `/post/${listingId}`);
      await expect(page.getByTestId("post-step-6")).toBeVisible({ timeout: 20_000 });
      await page.getByTestId("post-where-pin-open").click();
      await expect(page.getByTestId("post-pin-map")).toHaveAttribute("data-ready", "1", {
        timeout: 20_000,
      });
      await expectNoRefusal(page, "the post wizard's map step");

      await signInJobSuperAdmin(page);
      await gotoReady(page, "/admin");
      await expect(page).toHaveURL(/\/admin$/);
      await expectNoRefusal(page, "a staff page");
    });
  });

  test("CSP-3 the listener is proven: an inline script with no nonce is refused and recorded, and does not run", async ({
    page,
  }) => {
    await listenForRefusals(page);
    await gotoReady(page, "/");
    expect(await refusalsOf(page), "the page itself drew with no refusal").toEqual([]);

    await page.evaluate(() => {
      const planted = document.createElement("script");
      planted.textContent = 'Reflect.set(window, "__planted", true);';
      document.head.append(planted);
    });

    await expect.poll(async () => refusalsOf(page)).toHaveLength(1);
    expect((await refusalsOf(page))[0]).toMatch(/^script-src/);
    expect(await page.evaluate(() => Reflect.get(window, "__planted"))).toBeUndefined();
  });
});
