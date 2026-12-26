import { createFileRoute } from "@tanstack/react-router";

import { DIALS } from "@/lib/dials";
import { ownValue } from "@/lib/own-key";
import { clientError, ok } from "@/server/answer";
import { hashAddress } from "@/server/catalog-find.server";
import { spend } from "@/server/dials";
import type { Admin } from "@/server/jobs/job-core";
import { log } from "@/server/log";
import { wordsReader } from "@/server/mail/mail-words";
import { defineRoute, type RouteContext } from "@/server/route";
import { sendBotMessage } from "@/server/telegram/bot";
import { readUpdate, SECRET_HEADER, secretMatches, type BotAsk } from "@/server/telegram/update";
import { telegramWebhookSecret } from "@/server/telegram/webhook-secret";

/**
 * cursor-stage3-x3 (contract 2, DEC-673) — POST /api/public/telegram: the bot's webhook. No session;
 * the provider's secret header is the only caller check, compared in constant time before a word of
 * the body is read; a wrong, missing or unset secret is one constant 401.
 *
 *   1  `raw: true`, 64 KiB — the mechanism answers 413 over the ceiling before the text is read
 *   2  the secret header (update.ts, `secretMatches`)
 *   3  only a private chat's text and the bot's own membership change there are read; every other
 *      call answers 200 with nothing done
 *   4  the dial `telegram_chat` for one chat (hashed), silent over it
 *   5  `/start <code>` links (`telegram_link_take`), `/start` says where to link, `/stop` and a
 *      blocked bot end the link (`telegram_chat_end`), any other text gets one fixed sentence
 *
 * The answers are our own sentences (`mail.bot.…`) in the language the database names for the chat.
 * No answer of the route and no log line holds a chat's id or a word it was sent. A failed database
 * call throws, so the provider sends the update again; the database side answers the same update
 * the same way. A reply the provider refuses is logged by its kind and not tried again.
 */
export const TELEGRAM_PATH = "/api/public/telegram";
/** The ceiling of one update, checked by the route mechanism before the text is read. */
const UPDATE_BYTES = 65_536;

const taken = (): Response => ok({ ok: true });

type Reply = "linked" | "dead_code" | "start" | "stopped" | "other";

async function reply(admin: Admin, chat: number, language: string, which: Reply): Promise<void> {
  const { words } = await wordsReader(admin).language(language);
  const text = ownValue(words, `mail.bot.${which}`);
  if (text === undefined) {
    log.error(`[telegram] reply ${which} noWords`);
    return;
  }
  const sent = await sendBotMessage(chat, { text, button: null });
  if (sent.kind === "ok") return;
  log.warn(`[telegram] reply ${sent.kind}`);
  if (sent.kind === "gone") await endChat(admin, chat, new Date().toISOString());
}

async function endChat(admin: Admin, chat: number, at: string): Promise<string> {
  const { data, error } = await admin.rpc("telegram_chat_end", { p_chat: chat, p_at: at });
  if (error) throw new Error(`telegram_chat_end: ${error.message}`);
  return languageOf(data, "telegram_chat_end");
}

/** The `language` of a door's answer; anything else is a failed call. */
function languageOf(data: unknown, door: string): string {
  const language =
    typeof data === "object" && data !== null
      ? (data as { language?: unknown }).language
      : undefined;
  if (typeof language !== "string") throw new Error(`${door}: answer out of shape`);
  return language;
}

async function answerAsk(admin: Admin, ask: Exclude<BotAsk, { kind: "nothing" }>): Promise<void> {
  if (ask.kind === "gone") {
    await endChat(admin, ask.chat, ask.at);
    return;
  }
  if (ask.kind === "stop") {
    await reply(admin, ask.chat, await endChat(admin, ask.chat, ask.at), "stopped");
    return;
  }
  if (ask.kind === "code") {
    const { data, error } = await admin.rpc("telegram_link_take", {
      p_code: ask.code,
      p_chat: ask.chat,
    });
    if (error) throw new Error(`telegram_link_take: ${error.message}`);
    const linked = (data as { linked?: unknown } | null)?.linked === true;
    await reply(
      admin,
      ask.chat,
      languageOf(data, "telegram_link_take"),
      linked ? "linked" : "dead_code",
    );
    return;
  }
  const { data, error } = await admin.rpc("telegram_chat_language", { p_chat: ask.chat });
  if (error) throw new Error(`telegram_chat_language: ${error.message}`);
  if (typeof data !== "string") throw new Error("telegram_chat_language: answer out of shape");
  await reply(admin, ask.chat, data, ask.kind);
}

export async function telegramHandler(
  ctx: RouteContext<unknown, unknown, unknown>,
): Promise<Response> {
  const secret = telegramWebhookSecret();
  if (!secretMatches(secret, ctx.request.headers.get(SECRET_HEADER))) {
    log.warn(`[telegram] refused ${secret === null ? "noSecret" : "badSecret"}`);
    return clientError("unauthorized", 401);
  }
  const ask = readUpdate(ctx.raw ?? "");
  if (ask.kind === "nothing") return taken();
  const verdict = await spend(DIALS.telegramChat, hashAddress(`telegram:${ask.chat}`));
  if (!verdict.allowed) return taken();
  await answerAsk(await ctx.service(), ask);
  return taken();
}

export const Route = createFileRoute("/api/public/telegram")({
  server: {
    handlers: {
      POST: defineRoute({
        path: TELEGRAM_PATH,
        auth: "none",
        raw: true,
        limits: { bodyBytes: UPDATE_BYTES },
        handler: telegramHandler,
      }),
    },
  },
});
