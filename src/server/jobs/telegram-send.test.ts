import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { enMail } from "@/i18n/locales/en-mail";

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: () => {},
}));

const { runTelegramSendJob } = await import("@/server/jobs/telegram-send");

/**
 * cursor-stage3-x3 (contract 3) — THE TELEGRAM SEND over a counted fake service client and a stubbed
 * provider; the words are the compiled ones, as the job reads them. Every id and token is scratch.
 */
const ORIGIN = "https://site.example";
const CHAT = "700000123";
const id = () => crypto.randomUUID();

type Row = Record<string, unknown> & { id: string };
function row(over: Record<string, unknown> = {}): Row {
  return {
    id: id(),
    claim: id(),
    address: CHAT,
    language: "en",
    event: "messages.received_buying",
    audience: "member",
    facts: { conversation: "00000000-0000-4000-8000-0000000000e1", title: "title-canary" },
    may_mute: true,
    user: id(),
    created_at: new Date().toISOString(),
    ...over,
  };
}

let rpc: Array<{ name: string; args: Record<string, unknown> }> = [];
let rows: Row[] = [];
let sends: Array<Record<string, unknown>> = [];
let lines: string[] = [];

const admin = {
  rpc: async (name: string, args: Record<string, unknown> = {}) => {
    rpc.push({ name, args });
    const data: Record<string, unknown> = {
      job_pause_read: { paused: false },
      job_lease_take: true,
      notice_outbox_claim: {
        rows,
        sender: { from_name: "Bot", from_address: "scratch_bot", reply_to: null },
        why: null,
      },
      notice_outbox_record: { recorded: true },
      get_ui_bundle_parts: {},
      telegram_chat_end: { ended: true, language: "en" },
    };
    return { data: data[name] ?? null, error: null, status: 200 };
  },
  from: () => ({
    select: () => {
      const chain = {
        eq: () => chain,
        limit: async () => ({ data: [{ code: "en", rtl: false }], error: null, status: 200 }),
      };
      return chain;
    },
  }),
};

const run = () => runTelegramSendJob(admin as never, "run-1", ORIGIN);
const of = (name: string) => rpc.filter((call) => call.name === name).map((call) => call.args);

function answer(status: number, body: object): void {
  vi.stubGlobal("fetch", async (_url: unknown, init?: RequestInit) => {
    sends.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
    return new Response(JSON.stringify(body), { status });
  });
}

beforeEach(() => {
  rpc = [];
  rows = [];
  sends = [];
  lines = [];
  vi.stubEnv("TELEGRAM_BOT_TOKEN", `t-${randomBytes(16).toString("hex")}`);
  vi.stubEnv("RESEND_API_KEY", "");
  vi.stubEnv("E2E_FAKE_TELEGRAM", "");
  vi.stubEnv("E2E_FAKE_TRANSLATE", "");
  answer(200, { ok: true, result: { message_id: 9 } });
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

describe("the Telegram send job (cursor-stage3-x3, contract 3)", () => {
  it("TGN-1 a notice is one fixed sentence and one button to its own place, with no other fact of it; the row is sent with the message's id and no chat's", async () => {
    const target = row();
    rows = [target];
    expect(await run()).toMatchObject({ outcome: "ok", asked: 1, clean: 1 });
    expect(sends).toEqual([
      {
        chat_id: CHAT,
        text: enMail["mail.messages.received_buying.subject"],
        link_preview_options: { is_disabled: true },
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: enMail["mail.open"],
                url: `${ORIGIN}/account/messages?c=00000000-0000-4000-8000-0000000000e1`,
              },
            ],
          ],
        },
      },
    ]);
    expect(of("notice_outbox_record")).toEqual([
      {
        p_id: target.id,
        p_claim: target.claim,
        p_outcome: "sent",
        p_provider_id: `tg:${target.id}:9`,
        p_failure: "",
      },
    ]);
    expect(lines.join("\n")).not.toContain(CHAT);
  });

  it("TGN-2 a blocked bot ends the person's link and fails the row; too many requests goes again after the named wait; an event with no words is failed unsent", async () => {
    rows = [row()];
    answer(403, {
      ok: false,
      error_code: 403,
      description: "Forbidden: bot was blocked by the user",
    });
    await run();
    expect(of("telegram_chat_end")).toMatchObject([{ p_chat: Number(CHAT) }]);
    expect(of("notice_outbox_record")).toMatchObject([{ p_outcome: "failed", p_failure: "gone" }]);

    rpc = [];
    answer(429, {
      ok: false,
      error_code: 429,
      description: "Too Many Requests: retry after 30",
      parameters: { retry_after: 30 },
    });
    await run();
    expect(of("notice_outbox_record")).toMatchObject([
      { p_outcome: "retry", p_failure: "rateLimited", p_wait_seconds: 30 },
    ]);
    expect(of("telegram_chat_end")).toEqual([]);

    rpc = [];
    sends = [];
    rows = [row({ event: "no.such.event" })];
    await run();
    expect(sends).toEqual([]);
    expect(of("notice_outbox_record")).toMatchObject([
      { p_outcome: "failed", p_failure: "noWords" },
    ]);
  });

  it("TGN-3 a refused token stops the run as failed with nothing recorded and no second send", async () => {
    rows = [row(), row()];
    answer(401, { ok: false, error_code: 401, description: "Unauthorized" });
    expect(await run()).toMatchObject({ outcome: "failed", reason: "not_authorised" });
    expect(sends).toHaveLength(1);
    expect(of("notice_outbox_record")).toEqual([]);
  });

  it("TGN-4 the channel runs on its own: its own job and claim, sending with no e-mail provider set; with no bot token it claims nothing", async () => {
    rows = [row()];
    expect(await run()).toMatchObject({ clean: 1 });
    expect(of("job_pause_read")).toEqual([{ p_job: "telegram-send" }]);
    expect(of("notice_outbox_claim")).toEqual([{ p_channel: "telegram", p_limit: 20 }]);

    rpc = [];
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "");
    expect(await run()).toMatchObject({ outcome: "ok", reason: "not_configured" });
    expect(of("notice_outbox_claim")).toEqual([]);
  });
});
