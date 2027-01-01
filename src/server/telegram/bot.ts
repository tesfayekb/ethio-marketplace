import { z } from "zod";

import { telegramStandIn } from "@/server/telegram/stand-in";
import { isDeadline, upstream } from "@/server/upstream";

/**
 * cursor-stage3-x3 (contracts 3 to 5) — THE TELEGRAM ADAPTER, the one file that names the provider's
 * host and the secret `TELEGRAM_BOT_TOKEN` (CF-TG-3). Every call goes through `upstream` with a
 * deadline; the token is part of the address, which `upstream` never logs, and no error of a call is
 * ever logged or passed on.
 *
 * Every answer is mapped to a typed outcome. The provider's `description` is read only to tell the
 * cases apart (its `error_code` may change, its own pages say) and is never logged, stored or
 * returned. The strings below are the server's own (github.com/tdlib/telegram-bot-api, Client.cpp,
 * read on 26 Dec 2026); the answer's shape is core.telegram.org/bots/api#making-requests.
 */
const HOST = "https://api.telegram.org";
const DEADLINE_MS = 10_000;
/** A photo is fetched by the provider from our address before it answers. */
const PHOTO_DEADLINE_MS = 15_000;
/** The longest wait a "too many requests" answer is believed for. */
const MAX_WAIT_SECONDS = 86_400;

/** The provider's own bounds (core.telegram.org/bots/api: sendMessage, sendPhoto). */
export const TEXT_MAX = 4096;
export const CAPTION_MAX = 1024;

export type BotRetry = {
  kind: "retry";
  why: "timeout" | "unavailable" | "rateLimited";
  waitSeconds: number | null;
};

/**
 * Every answer of a call in one closed list. `gone`: the chat is gone or the bot is blocked there.
 * `missing`: the message is not there. `locked`: the message can no longer be changed or deleted.
 * `denied`: the bot lacks a right in a channel. `not_configured` (no token) and `not_authorised`
 * (the token refused) say nothing about one message.
 */
export type BotFailure =
  | BotRetry
  | { kind: "gone" }
  | { kind: "missing" }
  | { kind: "locked" }
  | { kind: "denied" }
  | { kind: "failed"; why: "refused" | "unusableAnswer" }
  | { kind: "not_configured" }
  | { kind: "not_authorised" };

/** A message sent or changed: its id there (null when the provider answers no message). */
export type BotOutcome = { kind: "ok"; messageId: number | null } | BotFailure;

/** One button under a message: its words and the address it opens. */
export type BotButton = { label: string; url: string };

export type BotContent = { text: string; button: BotButton | null };

type Reply = { kind: "answer"; result: unknown } | { kind: "unchanged" } | BotFailure;

const answerShape = z.object({
  ok: z.boolean(),
  result: z.unknown().optional(),
  description: z.string().optional(),
  parameters: z.object({ retry_after: z.number().int().optional() }).passthrough().optional(),
});

function botToken(): string {
  return (process.env["TELEGRAM_BOT_TOKEN"] ?? "").trim();
}

/** Asked first by each job, and it reads no network: is there a bot to call with? */
export function telegramConfigured(): boolean {
  return botToken() !== "" || telegramStandIn();
}

function waitOf(seconds: number | undefined): number | null {
  if (seconds === undefined || seconds < 1) return null;
  return Math.min(seconds, MAX_WAIT_SECONDS);
}

/** An answer that is not `ok`, by its status first and its words where the status does not say. */
function refusal(status: number, answer: z.infer<typeof answerShape> | null): Reply {
  // A token of a wrong form is answered 404 "Not Found", a revoked one 401: the account, not a message.
  if (status === 401 || status === 404) return { kind: "not_authorised" };
  if (status === 429) {
    return {
      kind: "retry",
      why: "rateLimited",
      waitSeconds: waitOf(answer?.parameters?.retry_after),
    };
  }
  if (status >= 500) return { kind: "retry", why: "unavailable", waitSeconds: null };
  if (status === 403) return { kind: "gone" };
  const said = (answer?.description ?? "").toLowerCase();
  if (said.includes("chat not found")) return { kind: "gone" };
  if (said.includes("message is not modified")) return { kind: "unchanged" };
  if (said.includes("message to edit not found") || said.includes("message to delete not found")) {
    return { kind: "missing" };
  }
  if (said.includes("message can't be deleted") || said.includes("message can't be edited")) {
    return { kind: "locked" };
  }
  if (said.includes("not enough rights") || said.includes("administrator rights")) {
    return { kind: "denied" };
  }
  return { kind: "failed", why: "refused" };
}

/** The stand-in's id of a channel the bot does not manage. */
const STAND_IN_NOT_ADMIN = -1;

/** E2E only: the webhook address last given to the stand-in in this process; "" when none. */
let standInWebhook = "";

/**
 * E2E only: nothing is called. A channel whose public name holds "noadmin" answers as one the bot
 * does not manage, so a test reaches that refusal; every other call succeeds.
 */
function standIn(method: string, body: Readonly<Record<string, unknown>>): Reply {
  const answer = (result: unknown): Reply => ({ kind: "answer", result });
  if (method === "setWebhook") {
    standInWebhook = String(body["url"]);
    return answer(true);
  }
  if (method === "getWebhookInfo") return answer({ url: standInWebhook });
  if (method === "getMe") return answer({ id: 1 });
  if (method === "getChat") {
    const name = String(body["chat_id"]);
    let id = 0;
    for (const letter of name) id = (id * 31 + letter.charCodeAt(0)) % 1_000_000_000;
    return answer({
      id: name.includes("noadmin") ? STAND_IN_NOT_ADMIN : -1_000_000_000_000 - id,
      type: "channel",
    });
  }
  if (method === "getChatMember") {
    const admin = body["chat_id"] !== STAND_IN_NOT_ADMIN;
    return answer({
      status: admin ? "administrator" : "member",
      can_post_messages: admin,
      can_edit_messages: admin,
      can_delete_messages: admin,
    });
  }
  if (method === "deleteMessage") return answer(true);
  const given = body["message_id"];
  const messageId = typeof given === "number" ? given : null;
  return answer({ message_id: messageId ?? (Date.now() % 2_000_000_000) + 1 });
}

async function call(
  method: string,
  body: Readonly<Record<string, unknown>>,
  timeoutMs: number = DEADLINE_MS,
): Promise<Reply> {
  if (telegramStandIn()) return standIn(method, body);
  const token = botToken();
  if (token === "") return { kind: "not_configured" };

  let response: Response | undefined;
  let parsed: z.infer<typeof answerShape> | null = null;
  try {
    response = await upstream(
      `${HOST}/bot${token}/${method}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
      { timeoutMs, label: `telegram ${method}` },
    );
    const read = answerShape.safeParse(JSON.parse(await response.text()));
    parsed = read.success ? read.data : null;
  } catch (error) {
    // A body that is not JSON (a gateway's own page) leaves the status to decide, below.
    if (!(error instanceof SyntaxError)) {
      return {
        kind: "retry",
        why: isDeadline(error) ? "timeout" : "unavailable",
        waitSeconds: null,
      };
    }
  }
  if (response === undefined) return { kind: "failed", why: "unusableAnswer" };
  if (response.ok && parsed?.ok === true) return { kind: "answer", result: parsed.result };
  if (response.ok) return { kind: "failed", why: "unusableAnswer" };
  return refusal(response.status, parsed);
}

const messageShape = z.object({ message_id: z.number().int().positive() });

function sentOutcome(reply: Reply): BotOutcome {
  if (reply.kind === "unchanged") return { kind: "ok", messageId: null };
  if (reply.kind !== "answer") return reply;
  const message = messageShape.safeParse(reply.result);
  return message.success
    ? { kind: "ok", messageId: message.data.message_id }
    : { kind: "failed", why: "unusableAnswer" };
}

function markup(button: BotButton | null): Record<string, unknown> {
  // An empty keyboard takes a button away when a message is changed.
  return {
    reply_markup: {
      inline_keyboard: button === null ? [] : [[{ text: button.label, url: button.url }]],
    },
  };
}

/** Text alone, with no preview of any address: the button is the one way out of a message. */
function textBody(content: BotContent): Record<string, unknown> {
  return {
    text: content.text.slice(0, TEXT_MAX),
    link_preview_options: { is_disabled: true },
    ...markup(content.button),
  };
}

export async function sendBotMessage(
  chat: number | string,
  content: BotContent,
): Promise<BotOutcome> {
  return sentOutcome(await call("sendMessage", { chat_id: chat, ...textBody(content) }));
}

/** A post: the photo with its words as the caption, or the words alone when there is no photo. */
export async function sendBotPost(
  chat: number,
  content: BotContent & { photoUrl: string | null },
): Promise<BotOutcome> {
  if (content.photoUrl === null) return sendBotMessage(chat, content);
  return sentOutcome(
    await call(
      "sendPhoto",
      {
        chat_id: chat,
        photo: content.photoUrl,
        caption: content.text.slice(0, CAPTION_MAX),
        ...markup(content.button),
      },
      PHOTO_DEADLINE_MS,
    ),
  );
}

export async function editBotPost(
  chat: number,
  messageId: number,
  withPhoto: boolean,
  content: BotContent,
): Promise<BotOutcome> {
  const target = { chat_id: chat, message_id: messageId };
  return sentOutcome(
    withPhoto
      ? await call("editMessageCaption", {
          ...target,
          caption: content.text.slice(0, CAPTION_MAX),
          ...markup(content.button),
        })
      : await call("editMessageText", { ...target, ...textBody(content) }),
  );
}

export async function deleteBotPost(chat: number, messageId: number): Promise<BotOutcome> {
  const reply = await call("deleteMessage", { chat_id: chat, message_id: messageId });
  if (reply.kind === "answer") return { kind: "ok", messageId: null };
  return sentOutcome(reply);
}

/** Why a channel cannot be used; each passes the column's `check_code` form. */
export type ChannelRefusal =
  | "notFound"
  | "notChannel"
  | "notAdmin"
  | "cannotPost"
  | "cannotEdit"
  | "cannotDelete";

export type ChannelCheck =
  | { kind: "ok"; chatId: number }
  | { kind: "refused"; code: ChannelRefusal }
  | BotRetry
  | { kind: "not_configured" }
  | { kind: "not_authorised" }
  | { kind: "failed"; why: "refused" | "unusableAnswer" };

const chatShape = z.object({ id: z.number().int(), type: z.string() });
const meShape = z.object({ id: z.number().int().positive() });
const memberShape = z.object({
  status: z.string(),
  can_post_messages: z.boolean().optional(),
  can_edit_messages: z.boolean().optional(),
  can_delete_messages: z.boolean().optional(),
});

/** An answer about a channel that says the bot has no place there. */
function channelFailure(reply: Exclude<Reply, { kind: "answer" }>): ChannelCheck {
  if (reply.kind === "gone" || reply.kind === "denied")
    return { kind: "refused", code: "notAdmin" };
  if (reply.kind === "missing" || reply.kind === "locked" || reply.kind === "unchanged") {
    return { kind: "failed", why: "unusableAnswer" };
  }
  return reply;
}

/**
 * May the bot post, edit and delete in the channel `name` (its public name)? Three reads: the chat,
 * the bot itself and its membership there.
 */
export async function checkChannel(name: string): Promise<ChannelCheck> {
  const chatReply = await call("getChat", { chat_id: `@${name}` });
  if (chatReply.kind !== "answer") {
    return chatReply.kind === "gone"
      ? { kind: "refused", code: "notFound" }
      : channelFailure(chatReply);
  }
  const chat = chatShape.safeParse(chatReply.result);
  if (!chat.success) return { kind: "failed", why: "unusableAnswer" };
  if (chat.data.type !== "channel") return { kind: "refused", code: "notChannel" };

  const meReply = await call("getMe", {});
  if (meReply.kind !== "answer") return channelFailure(meReply);
  const me = meShape.safeParse(meReply.result);
  if (!me.success) return { kind: "failed", why: "unusableAnswer" };

  const memberReply = await call("getChatMember", { chat_id: chat.data.id, user_id: me.data.id });
  if (memberReply.kind !== "answer") return channelFailure(memberReply);
  const member = memberShape.safeParse(memberReply.result);
  if (!member.success) return { kind: "failed", why: "unusableAnswer" };
  if (member.data.status !== "administrator") return { kind: "refused", code: "notAdmin" };
  if (member.data.can_post_messages !== true) return { kind: "refused", code: "cannotPost" };
  if (member.data.can_edit_messages !== true) return { kind: "refused", code: "cannotEdit" };
  if (member.data.can_delete_messages !== true) return { kind: "refused", code: "cannotDelete" };
  return { kind: "ok", chatId: chat.data.id };
}

/**
 * The webhook's one registration: the provider is told our address and the secret it sends back in
 * every call's header, and asked for messages and the bot's own membership changes alone. Called by
 * webhook-register.ts alone (CF-TG-4), which the staff route of Admin, Our channels and the
 * operator's script (scripts/notices/telegram-webhook.ts) run.
 */
export async function setBotWebhook(url: string, secret: string): Promise<"ok" | Reply["kind"]> {
  const reply = await call("setWebhook", {
    url,
    secret_token: secret,
    allowed_updates: ["message", "my_chat_member"],
  });
  return reply.kind === "answer" && reply.result === true ? "ok" : reply.kind;
}

const webhookShape = z.object({ url: z.string() });

/** The webhook address the provider holds, "" when it holds none. */
export async function botWebhookAddress(): Promise<{ kind: "ok"; url: string } | BotFailure> {
  const reply = await call("getWebhookInfo", {});
  if (reply.kind === "unchanged") return { kind: "failed", why: "unusableAnswer" };
  if (reply.kind !== "answer") return reply;
  const held = webhookShape.safeParse(reply.result);
  return held.success
    ? { kind: "ok", url: held.data.url }
    : { kind: "failed", why: "unusableAnswer" };
}
