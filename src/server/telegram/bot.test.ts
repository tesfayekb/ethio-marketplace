import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  checkChannel,
  deleteBotPost,
  editBotPost,
  sendBotMessage,
  sendBotPost,
  telegramConfigured,
} from "./bot";

/**
 * cursor-stage3-x3 (contracts 3 to 5) — THE TELEGRAM ADAPTER's mapping.
 *
 * The fixtures are the provider's own answers, read on 26 Dec 2026:
 *   SHAPE  https://core.telegram.org/bots/api#making-requests — `ok`, `result`, `error_code`,
 *          `description`, `parameters.retry_after`
 *   WORDS  https://github.com/tdlib/telegram-bot-api/blob/master/telegram-bot-api/Client.cpp — the
 *          descriptions the provider's server writes
 */
const error = (status: number, description: string, parameters?: object): Response =>
  new Response(
    JSON.stringify({
      ok: false,
      error_code: status,
      description,
      ...(parameters === undefined ? {} : { parameters }),
    }),
    { status },
  );
const okay = (result: unknown): Response =>
  new Response(JSON.stringify({ ok: true, result }), { status: 200 });
const MESSAGE = { message_id: 42, date: 1766750000, chat: { id: 777, type: "private" } };

let token = "";
let lines: string[] = [];
type Call = { url: string; body: unknown; signal: unknown };
let calls: Call[] = [];

function stubFetch(handler: (method: string) => Promise<Response>): void {
  vi.stubGlobal("fetch", async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({
      url: String(url),
      body: JSON.parse(String(init?.body)),
      signal: init?.signal,
    });
    return handler(String(url).split("/").pop() ?? "");
  });
}

beforeEach(() => {
  token = `t-${crypto.randomUUID()}`;
  calls = [];
  lines = [];
  vi.stubEnv("TELEGRAM_BOT_TOKEN", token);
  vi.stubEnv("E2E_FAKE_TELEGRAM", "");
  vi.stubEnv("E2E_FAKE_TRANSLATE", "");
  for (const level of ["info", "warn", "error"] as const) {
    vi.spyOn(console, level).mockImplementation((...parts: unknown[]) => {
      lines.push(parts.map((part) => String(part)).join(" "));
    });
  }
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the Telegram adapter (cursor-stage3-x3)", () => {
  it("TGA-1 a message and a post are sent as the provider documents them and answer the message's id", async () => {
    stubFetch(async () => okay(MESSAGE));
    const button = { label: "Open", url: "https://ethio.com/x" };
    expect(await sendBotMessage("777", { text: "Hello", button })).toEqual({
      kind: "ok",
      messageId: 42,
    });
    expect(await sendBotPost(-100, { text: "Ad", button, photoUrl: "https://p/1" })).toEqual({
      kind: "ok",
      messageId: 42,
    });
    expect(calls.map((c) => c.url)).toEqual([
      `https://api.telegram.org/bot${token}/sendMessage`,
      `https://api.telegram.org/bot${token}/sendPhoto`,
    ]);
    const keyboard = { inline_keyboard: [[{ text: "Open", url: "https://ethio.com/x" }]] };
    expect(calls[0]?.body).toEqual({
      chat_id: "777",
      text: "Hello",
      link_preview_options: { is_disabled: true },
      reply_markup: keyboard,
    });
    expect(calls[1]?.body).toEqual({
      chat_id: -100,
      photo: "https://p/1",
      caption: "Ad",
      reply_markup: keyboard,
    });
    for (const call of calls) expect(call.signal).toBeInstanceOf(AbortSignal);
  });

  it("TGA-2 too many requests is a retry after the time the provider names, and a server's fault a retry with none", async () => {
    stubFetch(async () => error(429, "Too Many Requests: retry after 34", { retry_after: 34 }));
    expect(await sendBotMessage("777", { text: "x", button: null })).toEqual({
      kind: "retry",
      why: "rateLimited",
      waitSeconds: 34,
    });
    stubFetch(async () => new Response("<html>bad gateway</html>", { status: 502 }));
    expect(await sendBotMessage("777", { text: "x", button: null })).toEqual({
      kind: "retry",
      why: "unavailable",
      waitSeconds: null,
    });
  });

  it("TGA-3 a blocked bot or a gone chat ends the chat; a refused token is the account's fault; no token calls nothing", async () => {
    for (const [status, description] of [
      [403, "Forbidden: bot was blocked by the user"],
      [403, "Forbidden: user is deactivated"],
      [400, "Bad Request: chat not found"],
    ] as const) {
      stubFetch(async () => error(status, description));
      expect(await sendBotMessage("777", { text: "x", button: null })).toEqual({ kind: "gone" });
    }
    for (const [status, description] of [
      [401, "Unauthorized"],
      [404, "Not Found"],
    ] as const) {
      stubFetch(async () => error(status, description));
      expect(await sendBotMessage("777", { text: "x", button: null })).toEqual({
        kind: "not_authorised",
      });
    }
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "  ");
    calls = [];
    expect(telegramConfigured()).toBe(false);
    expect(await sendBotMessage("777", { text: "x", button: null })).toEqual({
      kind: "not_configured",
    });
    expect(calls).toEqual([]);
  });

  it("TGA-4 a change that changes nothing is done; a message gone, or past changing, is told apart from a refusal", async () => {
    const same =
      "Bad Request: message is not modified: specified new message content and reply markup are exactly the same as a current content and reply markup of the message";
    stubFetch(async () => error(400, same));
    expect(await editBotPost(-100, 5, true, { text: "x", button: null })).toEqual({
      kind: "ok",
      messageId: null,
    });
    stubFetch(async () => error(400, "Bad Request: message to delete not found"));
    expect(await deleteBotPost(-100, 5)).toEqual({ kind: "missing" });
    stubFetch(async () => error(400, "Bad Request: message can't be deleted"));
    expect(await deleteBotPost(-100, 5)).toEqual({ kind: "locked" });
    stubFetch(async () => error(400, "Bad Request: wrong file identifier/HTTP URL specified"));
    expect(await sendBotPost(-100, { text: "x", button: null, photoUrl: "https://p" })).toEqual({
      kind: "failed",
      why: "refused",
    });
    stubFetch(async () => okay(true));
    expect(await deleteBotPost(-100, 5)).toEqual({ kind: "ok", messageId: null });
    calls = [];
    await editBotPost(-100, 5, false, { text: "y", button: null });
    expect(calls[0]?.body).toEqual({
      chat_id: -100,
      message_id: 5,
      text: "y",
      link_preview_options: { is_disabled: true },
      reply_markup: { inline_keyboard: [] },
    });
  });

  it("TGA-5 a deadline and a lost connection are retries, each named", async () => {
    stubFetch(async () => {
      throw Object.assign(new Error("aborted"), { name: "TimeoutError" });
    });
    expect(await sendBotMessage("777", { text: "x", button: null })).toEqual({
      kind: "retry",
      why: "timeout",
      waitSeconds: null,
    });
    stubFetch(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await sendBotMessage("777", { text: "x", button: null })).toEqual({
      kind: "retry",
      why: "unavailable",
      waitSeconds: null,
    });
  });

  it("TGA-6 the token is in no log line and no outcome, whatever the provider answers, and a channel is checked by three reads", async () => {
    const answers = [
      async () => error(401, `Unauthorized ${token}`),
      async () => error(429, "Too Many Requests: retry after 1", { retry_after: 1 }),
      async () => new Response(token, { status: 500 }),
      async () => {
        throw new Error(`https://api.telegram.org/bot${token}/sendMessage failed`);
      },
    ];
    const outcomes: unknown[] = [];
    for (const answer of answers) {
      stubFetch(answer);
      outcomes.push(await sendBotMessage("777", { text: "x", button: null }));
    }
    expect(lines.length).toBeGreaterThan(0);
    expect(JSON.stringify(outcomes)).not.toContain(token);
    expect(lines.join("\n")).not.toContain(token);

    const rights = { can_post_messages: true, can_edit_messages: true, can_delete_messages: true };
    const channel = (member: object) => async (method: string) => {
      if (method === "getChat") return okay({ id: -1001, type: "channel" });
      if (method === "getMe") return okay({ id: 9, is_bot: true });
      return okay(member);
    };
    calls = [];
    stubFetch(channel({ status: "administrator", ...rights }));
    expect(await checkChannel("ethio_test")).toEqual({ kind: "ok", chatId: -1001 });
    expect(calls.map((c) => c.body)).toEqual([
      { chat_id: "@ethio_test" },
      {},
      { chat_id: -1001, user_id: 9 },
    ]);
    stubFetch(channel({ status: "administrator", ...rights, can_delete_messages: false }));
    expect(await checkChannel("ethio_test")).toEqual({ kind: "refused", code: "cannotDelete" });
    stubFetch(channel({ status: "left" }));
    expect(await checkChannel("ethio_test")).toEqual({ kind: "refused", code: "notAdmin" });
    stubFetch(async () => error(400, "Bad Request: chat not found"));
    expect(await checkChannel("ethio_test")).toEqual({ kind: "refused", code: "notFound" });
    stubFetch(async () => okay({ id: -5, type: "supergroup" }));
    expect(await checkChannel("ethio_test")).toEqual({ kind: "refused", code: "notChannel" });
  });
});
