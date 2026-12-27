import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";
import { enMail } from "@/i18n/locales/en-mail";

/**
 * cursor-stage3-x3 (contract 2) — THE BOT'S WEBHOOK, on the model of mail-events.test.ts. The service
 * client and the provider are counted, so each refusal and each ignored call is proven to have read,
 * written and sent nothing; the secret, the token and every id are made at run time.
 */
const state = {
  rpc: [] as Array<{ name: string; args: Record<string, unknown> }>,
  allowed: true,
  linked: true,
  ended: true,
  routeErrors: [] as string[],
  sends: [] as Array<{ chat_id: unknown; text: unknown }>,
};

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: (_path: string, error: unknown) => {
    state.routeErrors.push(errorText(error));
  },
}));
vi.mock("@/integrations/supabase/client.server", () => {
  const answerOf: Record<string, () => unknown> = {
    consume_rate_limit: () => ({ allowed: state.allowed }),
    telegram_link_take: () => ({ linked: state.linked, language: "en" }),
    telegram_chat_end: () => ({ ended: state.ended, language: "en" }),
    telegram_chat_language: () => "en",
    get_ui_bundle_parts: () => ({}),
  };
  const table = () => ({
    select: () => ({
      eq: () => ({
        limit: async () => ({ data: [{ code: "en", rtl: false }], error: null, status: 200 }),
      }),
    }),
  });
  return {
    supabaseAdmin: {
      rpc: async (name: string, args: Record<string, unknown>) => {
        state.rpc.push({ name, args });
        return { data: answerOf[name]?.() ?? null, error: null, status: 200 };
      },
      from: table,
    },
  };
});

const { Route } = await import("@/routes/api/public/telegram");
const { TELEGRAM_PATH } = await import("@/server/telegram/update");

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
const POST = (Route.options as { server: { handlers: { POST: Handler } } }).server.handlers.POST;

const SECRET = randomBytes(24).toString("hex");
const CHAT = 700_000_000 + Math.floor(Math.random() * 1_000_000);
const CODE = randomBytes(24).toString("base64url").slice(0, 32);
const AT = 1_766_750_000;

const message = (text: string, type = "private") => ({
  update_id: 1,
  message: { chat: { id: CHAT, type }, date: AT, text },
});

type Send = { body?: string; secret?: string | null };
async function send(update: unknown, over: Send = {}): Promise<Response> {
  const secret = over.secret === undefined ? SECRET : over.secret;
  return POST({
    request: new Request(`http://local${TELEGRAM_PATH}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(secret === null ? {} : { "x-telegram-bot-api-secret-token": secret }),
      },
      body: over.body ?? JSON.stringify(update),
    }),
    params: {},
  });
}

const doors = () => state.rpc.filter((c) => c.name.startsWith("telegram_")).map((c) => c.name);
let lines: string[] = [];

beforeEach(() => {
  state.rpc = [];
  state.allowed = true;
  state.linked = true;
  state.ended = true;
  state.routeErrors = [];
  state.sends = [];
  lines = [];
  vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", SECRET);
  vi.stubEnv("TELEGRAM_BOT_TOKEN", `t-${randomBytes(16).toString("hex")}`);
  vi.stubEnv("E2E_FAKE_TELEGRAM", "");
  vi.stubEnv("E2E_FAKE_TRANSLATE", "");
  vi.stubGlobal("fetch", async (_url: unknown, init?: RequestInit) => {
    state.sends.push(JSON.parse(String(init?.body)) as { chat_id: unknown; text: unknown });
    return new Response(JSON.stringify({ ok: true, result: { message_id: 1 } }));
  });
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

const nothingDone = () => {
  expect(state.rpc).toEqual([]);
  expect(state.sends).toEqual([]);
};

describe("the bot's webhook (cursor-stage3-x3, contract 2)", () => {
  it("TGW-1 no header, a wrong one and no secret answer the one 401 with nothing read, written or sent", async () => {
    const answers = [
      await send(message("/stop"), { secret: null }),
      await send(message("/stop"), { secret: `${SECRET}x` }),
    ];
    vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", "");
    answers.push(await send(message("/stop")));
    const bodies = await Promise.all(answers.map((a) => a.text()));
    expect(answers.map((a) => a.status)).toEqual([401, 401, 401]);
    expect(new Set(bodies).size).toBe(1);
    nothingDone();
  });

  it("TGW-2 a body over the ceiling is refused and nothing is done", async () => {
    const response = await send(null, { body: JSON.stringify({ filler: "x".repeat(70_000) }) });
    expect(response.status).toBe(413);
    nothingDone();
  });

  it("TGW-3 a code links the chat and says so; a used or ended code says the link no longer works", async () => {
    expect((await send(message(`/start ${CODE}`))).status).toBe(200);
    state.linked = false;
    await send(message(`/start ${CODE}`));
    const takes = state.rpc.filter((c) => c.name === "telegram_link_take");
    expect(takes.map((c) => c.args)).toEqual([
      { p_code: CODE, p_chat: CHAT },
      { p_code: CODE, p_chat: CHAT },
    ]);
    expect(state.sends.map((s) => s.text)).toEqual([
      enMail["mail.bot.linked"],
      enMail["mail.bot.dead_code"],
    ]);
  });

  it("TGW-4 /start alone says where to link; /stop ends the link and says so", async () => {
    await send(message("/start"));
    await send(message("/stop"));
    expect(doors()).toEqual(["telegram_chat_language", "telegram_chat_end"]);
    expect(state.rpc.find((c) => c.name === "telegram_chat_end")?.args).toEqual({
      p_chat: CHAT,
      p_at: new Date(AT * 1000).toISOString(),
    });
    expect(state.sends.map((s) => s.text)).toEqual([
      enMail["mail.bot.start"],
      enMail["mail.bot.stopped"],
    ]);
  });

  it("TGW-5 the bot blocked ends the link and is answered with no message", async () => {
    const update = {
      update_id: 2,
      my_chat_member: {
        chat: { id: CHAT, type: "private" },
        date: AT,
        new_chat_member: { status: "kicked" },
      },
    };
    expect((await send(update)).status).toBe(200);
    expect(doors()).toEqual(["telegram_chat_end"]);
    expect(state.sends).toEqual([]);
  });

  it("TGW-6 a group's message, a channel post, an edit, an unblock, a photo and a body that is no update are taken with nothing done", async () => {
    for (const update of [
      message(`/start ${CODE}`, "group"),
      { update_id: 3, channel_post: { chat: { id: CHAT, type: "channel" }, date: AT, text: "x" } },
      {
        update_id: 4,
        edited_message: { chat: { id: CHAT, type: "private" }, date: AT, text: "x" },
      },
      {
        update_id: 5,
        my_chat_member: {
          chat: { id: CHAT, type: "private" },
          date: AT,
          new_chat_member: { status: "member" },
        },
      },
      { update_id: 6, message: { chat: { id: CHAT, type: "private" }, date: AT, photo: [] } },
      { nothing: true },
    ]) {
      expect((await send(update)).status).toBe(200);
    }
    expect((await send(null, { body: "{" })).status).toBe(200);
    nothingDone();
  });

  it("TGW-7 other words get the one fixed sentence; over the chat's dial a call is taken and nothing is done; the same update twice asks the database the same", async () => {
    await send(message("hello, is anyone there?"));
    expect(state.sends.map((s) => s.text)).toEqual([enMail["mail.bot.other"]]);
    state.allowed = false;
    state.sends = [];
    state.rpc = [];
    expect((await send(message("/stop"))).status).toBe(200);
    expect(state.rpc.map((c) => c.name)).toEqual(["consume_rate_limit"]);
    expect(state.rpc[0]?.args).toMatchObject({ p_action: "telegram:chat", p_limit: 20 });
    expect(state.sends).toEqual([]);
    state.allowed = true;
    state.rpc = [];
    await send(message("/stop"));
    await send(message("/stop"));
    const ends = state.rpc.filter((c) => c.name === "telegram_chat_end");
    expect(ends[0]?.args).toEqual(ends[1]?.args);
  });

  it("TGW-8 no log line, no answer and no dial key holds the chat's id or a word it was sent", async () => {
    const words = `canary-${randomBytes(6).toString("hex")}`;
    const answers = [await send(message(words)), await send(message(`/start ${CODE}`))];
    vi.stubGlobal("fetch", async () => new Response("{}", { status: 500 }));
    answers.push(await send(message(words)));
    const said = [
      ...(await Promise.all(answers.map((a) => a.text()))),
      ...lines,
      ...state.routeErrors,
      ...state.rpc.filter((c) => c.name === "consume_rate_limit").map((c) => String(c.args.p_key)),
    ].join("\n");
    expect(lines.some((line) => line.includes("[telegram] reply retry"))).toBe(true);
    for (const secret of [String(CHAT), words, CODE, SECRET]) expect(said).not.toContain(secret);
  });
});
