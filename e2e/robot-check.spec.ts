import type { APIRequestContext } from "@playwright/test";

import { expect, test } from "./fixtures";
import { addressKeyOf, passKeyOf } from "./helpers/address-key";
import { rand } from "./helpers/posting";
import { inOneWindow } from "./helpers/rate-window";
import { adminClient } from "./helpers/users";

/**
 * Cursor stage 5 (R5T, DEC-880) — THE ROBOT CHECK AT A VISITOR'S LIMIT (RBT-1..RBT-3), through its
 * routes and signed out. The E2E build's stand-in is the verifier: the one token `e2e-pass` passes
 * and nobody is called (src/server/robot-check.server.ts). Each test meters on its own address
 * (`x-e2e-catalog-find-key`); afterEach removes that address's counters and every pass's.
 */
const SITE_KEY = "1x00000000000000000000AA";
const PASS = "__Host-pass";

test.describe("ROBOT CHECK", () => {
  const keys: string[] = [];

  test.afterEach(async () => {
    const db = adminClient();
    for (const key of keys.splice(0)) {
      const removed = await db.from("rate_limits").delete().eq("key", key);
      expect(removed.error, "RBT counter cleanup").toBeNull();
    }
  });

  /** A test's own address: every request of the test names it in its own headers. */
  function own(): string {
    const tag = `e2e-rbt-${rand()}`;
    keys.push(addressKeyOf(tag));
    return tag;
  }

  /** Asks for a pass with `token`; a pass given is remembered for cleanup. */
  async function ask(request: APIRequestContext, tag: string, token: unknown) {
    const answer = await request.post("/api/robot-check", {
      headers: { "x-e2e-catalog-find-key": tag },
      data: { token },
    });
    const cookie = answer.headers()["set-cookie"] ?? "";
    const value = cookie.startsWith(`${PASS}=`)
      ? cookie.slice(PASS.length + 1, cookie.indexOf(";"))
      : null;
    if (value !== null) {
      const claims = JSON.parse(
        Buffer.from(value.split(".")[0] ?? "", "base64url").toString("utf8"),
      ) as { i: string };
      keys.push(passKeyOf(claims.i), passKeyOf(claims.i, "typing"));
    }
    return { answer, cookie, value };
  }

  /** The address past its hourly searches: the next one from it is over the limit. */
  async function spendSearches(tag: string, name: string) {
    await inOneWindow(3600, 20_000, name);
    const hour = 3_600_000;
    const counter = await adminClient()
      .from("rate_limits")
      .upsert(
        {
          key: addressKeyOf(tag),
          action: "search:address",
          window_start: new Date(Math.floor(Date.now() / hour) * hour).toISOString(),
          // far past any configured limit; only this test's own address
          count: 1_000_000,
        },
        { onConflict: "key,action,window_start" },
      );
    expect(counter.error, `${name}: the counter could not be set`).toBeNull();
  }

  test("RBT-1 the check's route: the site key is public; a passed token earns a pass kept from scripts; a refused token and a body out of shape earn nothing", async ({
    request,
  }) => {
    const tag = own();
    const read = await request.get("/api/robot-check", {
      headers: { "x-e2e-catalog-find-key": tag },
    });
    expect(read.status()).toBe(200);
    expect(await read.json()).toEqual({ siteKey: SITE_KEY });

    const passed = await ask(request, tag, "e2e-pass");
    expect(passed.answer.status()).toBe(200);
    expect(await passed.answer.json()).toEqual({ ok: true });
    expect(passed.answer.headers()["cache-control"]).toBe("no-store");
    expect(passed.cookie).toMatch(
      /^__Host-pass=[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+; Max-Age=86400; Path=\/; HttpOnly; Secure; SameSite=Lax$/,
    );

    const refused = await ask(request, tag, "not-the-token");
    expect(refused.answer.status()).toBe(403);
    expect(await refused.answer.json()).toEqual({ error: "robotCheckFailed" });
    expect(refused.value).toBeNull();

    const shapeless = await ask(request, tag, "");
    expect(shapeless.answer.status()).toBe(400);
    expect(shapeless.value).toBeNull();
  });

  test("RBT-2 at the search's limit a caller whose screen draws the box is asked for the check, and every other caller is refused as before", async ({
    request,
  }) => {
    const tag = own();
    await spendSearches(tag, "RBT-2");
    const asked = await request.get("/api/search?q=car", {
      headers: { "x-e2e-catalog-find-key": tag, "x-robot-check": "1" },
    });
    expect(asked.status()).toBe(429);
    expect(await asked.json()).toMatchObject({ error: "robotCheck", siteKey: SITE_KEY });
    expect(asked.headers()["cache-control"]).toBe("no-store");

    const plain = await request.get("/api/search?q=car", {
      headers: { "x-e2e-catalog-find-key": tag },
    });
    expect(plain.status()).toBe(429);
    const refusal = (await plain.json()) as Record<string, unknown>;
    expect(refusal["error"]).toBe("rateLimited");
    expect(refusal["siteKey"]).toBeUndefined();
  });

  test("RBT-3 with a pass the visitor reads again and is counted alone: the address's spent count no longer refuses it", async ({
    request,
  }) => {
    const tag = own();
    await spendSearches(tag, "RBT-3");
    const { value } = await ask(request, tag, "e2e-pass");
    expect(value, "RBT-3: no pass was given").not.toBeNull();
    const read = await request.get("/api/search?q=car", {
      headers: {
        "x-e2e-catalog-find-key": tag,
        "x-robot-check": "1",
        cookie: `${PASS}=${value}`,
      },
    });
    expect(read.status()).toBe(200);

    const claims = JSON.parse(
      Buffer.from(String(value).split(".")[0] ?? "", "base64url").toString("utf8"),
    ) as { i: string };
    const counted = await adminClient()
      .from("rate_limits")
      .select("count")
      .eq("key", passKeyOf(claims.i))
      .eq("action", "search:address");
    expect(counted.error).toBeNull();
    expect(counted.data).toEqual([{ count: 1 }]);

    // INC-2061: a door that takes a hash alone takes a pass's key too (the category finder, both reads)
    for (const path of [
      "/api/catalog/find?q=car&lang=en",
      "/api/catalog/find?q=car&lang=en&for=typing",
    ]) {
      const found = await request.get(path, {
        headers: { "x-e2e-catalog-find-key": tag, cookie: `${PASS}=${value}` },
      });
      expect(found.status(), `RBT-3: ${path} with a pass`).toBe(200);
    }

    // another first character is always another mac (six whole bits of it)
    const [body = "", mac = ""] = String(value).split(".");
    const changed = `${mac.startsWith("A") ? "B" : "A"}${mac.slice(1)}`;
    const forged = await request.get("/api/search?q=car", {
      headers: {
        "x-e2e-catalog-find-key": tag,
        cookie: `${PASS}=${body}.${changed}`,
      },
    });
    expect(forged.status()).toBe(429);
  });
});
