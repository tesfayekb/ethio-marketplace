import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { registerWebhook, webhookConnected } from "./webhook-register";

/**
 * cursor-stage3-x3 — the webhook's one registration, TGA-7: what it sends and what it answers (moved
 * here with the function by cursor-stage3-set1). The provider is stubbed; none is called.
 */
const calls: Array<{ url: string; body: unknown }> = [];

beforeEach(() => {
  vi.stubEnv("E2E_FAKE_TELEGRAM", "");
  vi.stubEnv("E2E_FAKE_TRANSLATE", "");
});

afterEach(() => {
  calls.length = 0;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function provider(answer: () => { status: number; body: Record<string, unknown> }): void {
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)) });
    const { status, body } = answer();
    return new Response(JSON.stringify(body), { status });
  });
}

const fakeToken = () => `${1}:${randomBytes(24).toString("base64url")}`;

describe("the webhook's registration", () => {
  it("TGA-7 the provider is given the site's webhook address and the secret, and the printed line holds neither the token nor the secret", async () => {
    const token = fakeToken();
    const secret = randomBytes(24).toString("hex");
    let answer = { ok: true, result: true } as Record<string, unknown>;
    provider(() => ({ status: answer["ok"] === true ? 200 : 400, body: answer }));

    expect((await registerWebhook("https://ethio.test")).ok).toBe(false);
    vi.stubEnv("TELEGRAM_BOT_TOKEN", token);
    vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", secret);
    for (const bad of [undefined, "ethio.test", "http://ethio.test"])
      expect((await registerWebhook(bad)).ok).toBe(false);
    expect(calls).toEqual([]);

    const set = await registerWebhook("https://ethio.test");
    expect(set).toEqual({
      ok: true,
      line: "webhook set: https://ethio.test/api/public/telegram",
      code: null,
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url.endsWith("/setWebhook")).toBe(true);
    expect(calls[0]?.body).toEqual({
      url: "https://ethio.test/api/public/telegram",
      secret_token: secret,
      allowed_updates: ["message", "my_chat_member"],
    });

    answer = { ok: false, error_code: 400, description: "Bad Request: bad webhook" };
    const refused = await registerWebhook("https://ethio.test");
    expect(refused).toEqual({
      ok: false,
      line: "the provider did not take it: failed",
      code: "providerRefused",
    });
    for (const line of [set.line, refused.line]) {
      expect(line).not.toContain(token);
      expect(line).not.toContain(secret);
    }
  });

  it("SET1-1 each failure has one of three codes; the held address is compared with the origin's own", async () => {
    expect((await registerWebhook("https://ethio.test")).code).toBe("notConfigured");
    vi.stubEnv("TELEGRAM_BOT_TOKEN", fakeToken());
    vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", `${randomBytes(12).toString("hex")} spaced`);
    expect((await registerWebhook("https://ethio.test")).code).toBe("notConfigured");
    expect(calls).toEqual([]);

    vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", randomBytes(24).toString("hex"));
    let reply = { status: 503, body: {} as Record<string, unknown> };
    provider(() => reply);
    expect((await registerWebhook("https://ethio.test")).code).toBe("providerUnavailable");
    expect(await webhookConnected("https://ethio.test")).toEqual({
      connected: false,
      failure: "retry",
    });
    reply = { status: 401, body: { ok: false, error_code: 401 } };
    expect((await registerWebhook("https://ethio.test")).code).toBe("providerRefused");

    const held = "https://ethio.test/api/public/telegram";
    reply = { status: 200, body: { ok: true, result: { url: held } } };
    expect(await webhookConnected("https://ethio.test")).toEqual({
      connected: true,
      failure: null,
    });
    expect(calls.at(-1)?.url.endsWith("/getWebhookInfo")).toBe(true);
    expect(await webhookConnected("https://other.test")).toEqual({
      connected: false,
      failure: null,
    });
    reply = { status: 200, body: { ok: true, result: { url: "" } } };
    expect((await webhookConnected("https://ethio.test")).connected).toBe(false);
  });
});
