import { randomBytes } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";

import { registerWebhook } from "./telegram-webhook";

/** cursor-stage3-x3 — the operator's one call, TGA-7: what it sends and what it prints. */
const calls: Array<{ url: string; body: unknown }> = [];

afterEach(() => {
  calls.length = 0;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("the webhook's registration", () => {
  it("TGA-7 the provider is given the site's webhook address and the secret, and the printed line holds neither the token nor the secret", async () => {
    const token = `${1}:${randomBytes(24).toString("base64url")}`;
    const secret = randomBytes(24).toString("hex");
    let answer = { ok: true, result: true } as Record<string, unknown>;
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify(answer), { status: answer["ok"] === true ? 200 : 400 });
    });

    expect((await registerWebhook("https://ethio.test")).ok).toBe(false);
    vi.stubEnv("TELEGRAM_BOT_TOKEN", token);
    vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", secret);
    for (const bad of [undefined, "ethio.test", "http://ethio.test"])
      expect((await registerWebhook(bad)).ok).toBe(false);
    expect(calls).toEqual([]);

    const set = await registerWebhook("https://ethio.test");
    expect(set).toEqual({ ok: true, line: "webhook set: https://ethio.test/api/public/telegram" });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url.endsWith("/setWebhook")).toBe(true);
    expect(calls[0]?.body).toEqual({
      url: "https://ethio.test/api/public/telegram",
      secret_token: secret,
      allowed_updates: ["message", "my_chat_member"],
    });

    answer = { ok: false, error_code: 400, description: "Bad Request: bad webhook" };
    const refused = await registerWebhook("https://ethio.test");
    expect(refused).toEqual({ ok: false, line: "the provider did not take it: failed" });
    for (const line of [set.line, refused.line]) {
      expect(line).not.toContain(token);
      expect(line).not.toContain(secret);
    }
  });
});
