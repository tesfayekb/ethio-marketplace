import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { PublicListingDoc } from "@/features/ad-page/public-listing";
import { enMail } from "@/i18n/locales/en-mail";

const shown: { doc: unknown; reads: Array<Record<string, unknown>>; failing: boolean } = {
  doc: null,
  reads: [],
  failing: false,
};

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: () => {},
  anonymousClient: () => ({
    rpc: async (name: string, args: Record<string, unknown>) => {
      shown.reads.push({ name, ...args });
      if (name === "public_listing" && shown.failing)
        return { data: null, error: { message: "TypeError: Failed to fetch" }, status: 500 };
      return { data: name === "public_listing" ? shown.doc : {}, error: null, status: 200 };
    },
  }),
}));
vi.mock("@/server/media/links", () => ({
  signPublicPhotos: async (photos: Array<{ id: string }>) =>
    Object.fromEntries(
      photos.map((photo) => [photo.id, { card: `https://cdn.example/${photo.id}` }]),
    ),
}));

const { runChannelPostsJob, STOP_NEW_AFTER_MS } = await import("@/server/jobs/channel-posts");

/**
 * cursor-stage3-x3 (contract 5) — THE CHANNELS' POSTS over a counted fake service client and a
 * stubbed provider; the words are the compiled ones, as the job reads them. Every id, chat and
 * token is scratch, made at run time.
 */
const ORIGIN = "https://site.example";
const CHAT = -1001234;
const PHOTO = "00000000-0000-4000-8000-0000000000f1";
const PLACE = "00000000-0000-4000-8000-0000000000f2";
const id = () => crypto.randomUUID();

function document(over: Partial<PublicListingDoc> = {}): PublicListingDoc {
  return {
    public_id: "abcdefghjk",
    title: "Scratch bike",
    description: "description-canary",
    status: "active",
    is_sold: false,
    sold_at: null,
    sold_word: null,
    reserved: false,
    published_at: null,
    expires_at: null,
    renewed_at: null,
    tier: "regular",
    photos_soon: false,
    video_url: null,
    country: "XZ",
    price: {
      mode: "fixed",
      amount: 1500,
      currency: "XTS",
      period: "once",
      bp: null,
      negotiable: false,
      unit: null,
      unit_text: null,
      unit_label: null,
      was: null,
      drop_at: null,
    },
    category: null,
    attributes: {},
    definitions: [],
    photos: [{ id: PHOTO, display_order: 1, paths: {}, width: 1, height: 1 }],
    cover_photo_id: PHOTO,
    places: {
      location_id: PLACE,
      coverage: [],
      list: [
        {
          id: PLACE,
          name_en: "Scratch town",
          name_am: null,
          level: "city",
          slug: "scratch",
          country_code: "XZ",
          position: 1,
          map_visible: true,
        },
      ],
      pin: null,
      directions: "directions-canary",
      street_address: "street-canary",
    },
    seller: {
      alias: "seller-canary",
      business_name: "business-canary",
      previous_alias: null,
      member_since: null,
    },
    contact_channels: ["phone"],
    counts: { views: 0, shares: 0, saves: 0 },
    viewer: { owner: false, saved: false },
    ...over,
  };
}

type Row = Record<string, unknown> & { post_id: string; channel_id: string };
function row(over: Record<string, unknown> = {}): Row {
  return {
    post_id: id(),
    channel_id: id(),
    next: "post",
    service: "telegram",
    chat_id: CHAT,
    message_id: null,
    with_photo: null,
    language: "en",
    listing: "abcdefghjk",
    attempts: 0,
    ...over,
  };
}

let rpc: Array<{ name: string; args: Record<string, unknown> }> = [];
let rows: Row[] = [];
let calls: Array<{ method: string; body: Record<string, unknown> }> = [];
let lines: string[] = [];
let paused: boolean[] = [];
let rtl = false;
let replies: Array<{ status: number; body: object }> = [];

const sent = (messageId = 9) => ({
  status: 200,
  body: { ok: true, result: { message_id: messageId } },
});
const refusal = (status: number, description: string, parameters?: object) => ({
  status,
  body: {
    ok: false,
    error_code: status,
    description,
    ...(parameters === undefined ? {} : { parameters }),
  },
});

const admin = {
  rpc: async (name: string, args: Record<string, unknown> = {}) => {
    rpc.push({ name, args });
    const data: Record<string, unknown> = {
      job_pause_read: { paused: false },
      job_lease_take: true,
      channel_posts_find: 1,
      channel_posts_claim: rows,
      channel_post_record: true,
      get_ui_bundle_parts: {},
      pause_state: { channel_posts: name === "pause_state" ? (paused.shift() ?? false) : false },
      site_channel_target: { service: "telegram", name: "e2e_noadmin_scratch" },
      site_channel_checked: true,
    };
    return { data: data[name] ?? null, error: null, status: 200 };
  },
  from: () => ({
    select: () => {
      const chain = {
        eq: () => chain,
        limit: async () => ({ data: [{ code: "en", rtl }], error: null, status: 200 }),
      };
      return chain;
    },
  }),
};

const run = (now?: () => number) =>
  runChannelPostsJob(admin as never, "run-1", ORIGIN, now === undefined ? {} : { now });
const of = (name: string) => rpc.filter((call) => call.name === name).map((call) => call.args);
const records = () => of("channel_post_record");
const textOf = (call: { body: Record<string, unknown> } | undefined) =>
  String(call?.body["text"] ?? call?.body["caption"]);

beforeEach(() => {
  rpc = [];
  rows = [];
  calls = [];
  lines = [];
  paused = [];
  replies = [];
  rtl = false;
  shown.doc = document();
  shown.reads = [];
  shown.failing = false;
  vi.stubEnv("TELEGRAM_BOT_TOKEN", `t-${randomBytes(16).toString("hex")}`);
  vi.stubEnv("E2E_FAKE_TELEGRAM", "");
  vi.stubEnv("E2E_FAKE_TRANSLATE", "");
  vi.stubGlobal("fetch", async (url: unknown, init?: RequestInit) => {
    calls.push({
      method: String(url).split("/").pop() ?? "",
      body: JSON.parse(String(init?.body)) as Record<string, unknown>,
    });
    const reply = replies.shift() ?? sent();
    return new Response(JSON.stringify(reply.body), { status: reply.status });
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

describe("the channels' posts (cursor-stage3-x3, contract 5)", () => {
  it("SPO-1 a post is the cover photo with the ad's title, price and place, one button to its address, and nothing of the seller or a contact", async () => {
    const target = row();
    rows = [target];
    expect(await run()).toMatchObject({ outcome: "ok", asked: 1, clean: 1 });
    expect(calls).toEqual([
      {
        method: "sendPhoto",
        body: {
          chat_id: CHAT,
          photo: `https://cdn.example/${PHOTO}`,
          caption: "Scratch bike\n1,500 XTS\nScratch town",
          reply_markup: {
            inline_keyboard: [
              [{ text: enMail["mail.channel.see"], url: `${ORIGIN}/l/scratch-bike-abcdefghjk` }],
            ],
          },
        },
      },
    ]);
    expect(JSON.stringify(calls)).not.toMatch(/canary|phone/);
    expect(records()).toEqual([
      {
        p_claim: of("channel_posts_claim")[0]?.["p_claim"],
        p_post: target.post_id,
        p_outcome: "done",
        p_message: 9,
        p_with_photo: true,
      },
    ]);
    expect(of("channel_posts_find")).toHaveLength(1);
    expect(lines.join("\n")).not.toContain(String(CHAT));
  });

  it("SPO-2 a price to be asked about is said so, and an ad with no amount says no price line", async () => {
    const price = document().price;
    rows = [row()];
    shown.doc = document({ price: { ...price, mode: "contact", amount: null } });
    await run();
    expect(textOf(calls[0]).split("\n")).toHaveLength(3);
    calls = [];
    rows = [row()];
    shown.doc = document({ price: { ...price, amount: null } });
    await run();
    expect(textOf(calls[0])).toBe("Scratch bike\nScratch town");
  });

  it("SPO-3 an ad with no photo goes out as words alone, and its row says it has none", async () => {
    shown.doc = document({ photos: [], cover_photo_id: null });
    rows = [row()];
    await run();
    expect(calls.map((call) => call.method)).toEqual(["sendMessage"]);
    expect(records()).toMatchObject([{ p_outcome: "done", p_with_photo: false }]);
  });

  it("SPO-4 in a language written right to left every line starts with the right-to-left mark", async () => {
    rtl = true;
    rows = [row()];
    await run();
    const said = textOf(calls[0]).split("\n");
    expect(said).toHaveLength(3);
    expect(said.every((line) => line.startsWith("\u200F"))).toBe(true);
  });

  it("SPO-5 an edited ad's post is written anew in place, and a message gone from the channel closes its row", async () => {
    rows = [row({ next: "edit", message_id: 7, with_photo: true })];
    await run();
    expect(calls.map((call) => [call.method, call.body["message_id"]])).toEqual([
      ["editMessageCaption", 7],
    ]);
    expect(records()).toMatchObject([{ p_outcome: "done" }]);

    rpc = [];
    replies = [refusal(400, "Bad Request: message to edit not found")];
    await run();
    expect(records()).toMatchObject([{ p_outcome: "gone" }]);
  });

  it("SPO-6 a sold ad's post says Sold first and keeps its link", async () => {
    rows = [row({ next: "mark", message_id: 7, with_photo: false })];
    await run();
    expect(calls[0]?.method).toBe("editMessageText");
    expect(textOf(calls[0]).split("\n")[0]).toBe(enMail["mail.channel.sold"]);
    expect(JSON.stringify(calls[0]?.body["reply_markup"])).toContain("/l/scratch-bike-abcdefghjk");
  });

  it("SPO-7 a removed ad's post is deleted; one the service keeps says it is no longer available, with no link", async () => {
    const target = row({ next: "delete", message_id: 7, with_photo: true, listing: null });
    rows = [target];
    replies = [{ status: 200, body: { ok: true, result: true } }];
    await run();
    expect(calls.map((call) => call.method)).toEqual(["deleteMessage"]);
    expect(records()).toMatchObject([{ p_outcome: "done" }]);
    expect(shown.reads).toEqual([]);

    rpc = [];
    calls = [];
    replies = [refusal(400, "Bad Request: message can't be deleted"), sent(7)];
    await run();
    expect(calls.map((call) => call.method)).toEqual(["deleteMessage", "editMessageCaption"]);
    expect(calls[1]?.body).toMatchObject({
      caption: enMail["mail.channel.gone"],
      reply_markup: { inline_keyboard: [] },
    });
    expect(records()).toMatchObject([{ p_outcome: "done", p_failure: "notDeleted" }]);
  });

  it("SPO-8 one claim asks at most sixty; a channel over its limit gets no more calls, another goes on; past the run's time the rest is given back", async () => {
    const first = row();
    const second = row({ channel_id: first.channel_id });
    const other = row();
    rows = [first, second, other];
    replies = [refusal(429, "Too Many Requests: retry after 12", { retry_after: 12 })];
    await run();
    expect(of("channel_posts_claim")[0]).toMatchObject({ p_limit: 60 });
    expect(calls).toHaveLength(2);
    expect(records()).toMatchObject([
      { p_post: first.post_id, p_outcome: "retry", p_wait_seconds: 12 },
      { p_post: second.post_id, p_outcome: "release" },
      { p_post: other.post_id, p_outcome: "done" },
    ]);

    rpc = [];
    calls = [];
    rows = [row(), row()];
    let at = 0;
    await run(() => (at += STOP_NEW_AFTER_MS + 1));
    expect(calls).toHaveLength(0);
    expect(records()).toMatchObject([{ p_outcome: "release" }, { p_outcome: "release" }]);
  });

  it("SPO-9 the pause is read before every call and stops the run's rest; an objected person's post is deleted", async () => {
    rows = [row(), row()];
    paused = [false, true];
    expect(await run()).toMatchObject({ outcome: "ok", reason: "paused" });
    expect(of("pause_state")).toHaveLength(2);
    expect(calls).toHaveLength(1);
    expect(records()).toMatchObject([{ p_outcome: "done" }, { p_outcome: "release" }]);

    rpc = [];
    calls = [];
    paused = [];
    rows = [row({ next: "delete", message_id: 4, with_photo: false })];
    replies = [{ status: 200, body: { ok: true, result: true } }];
    await run();
    expect(calls.map((call) => call.method)).toEqual(["deleteMessage"]);
  });

  it("SPO-10 a first post that ran out of time is never sent again, and a read that fails gives back what was not called", async () => {
    rows = [row()];
    vi.stubGlobal("fetch", async () => {
      throw new DOMException("late", "TimeoutError");
    });
    await run();
    expect(records()).toMatchObject([{ p_outcome: "failed", p_failure: "timeout" }]);

    rpc = [];
    shown.failing = true;
    rows = [row(), row()];
    expect(await run()).toMatchObject({ outcome: "failed" });
    expect(records()).toMatchObject([{ p_outcome: "release" }, { p_outcome: "release" }]);
  });

  it("SPO-11 a channel that refuses the bot is asked about, goes off and keeps its waiting posts", async () => {
    const first = row();
    rows = [first, row({ channel_id: first.channel_id })];
    replies = [
      refusal(403, "Forbidden: bot is not a member of the channel chat"),
      { status: 200, body: { ok: true, result: { id: -5, type: "channel" } } },
      { status: 200, body: { ok: true, result: { id: 1 } } },
      { status: 200, body: { ok: true, result: { status: "left" } } },
    ];
    await run();
    expect(of("site_channel_checked")).toMatchObject([
      { p_channel: first.channel_id, p_chat: null, p_code: "notAdmin" },
    ]);
    expect(records()).toMatchObject([{ p_outcome: "release" }, { p_outcome: "release" }]);
    expect(calls.filter((call) => call.method === "sendPhoto")).toHaveLength(1);
  });
});
