import { TELEGRAM_SITE } from "@/features/ad-page/contact";
import { readFailed } from "@/lib/reader-failure";
import { safeHref, type SafeHref } from "@/lib/safe-href";
import { rpc } from "@/lib/supabase-door";

import { flag, malformed, record, text } from "./notices-service";

/**
 * lovable-lx6 (item 5) — THE TELEGRAM CARD'S TWO ACTS, fetched with the card alone, which few
 * visits draw. The link's own read stays in notices-service.ts, beside the settings it answers for.
 */

/**
 * Asks for a link's address (`telegram_link_start`): the address the person opens and the instant
 * it stops working. The address carries the link's code: it is a link's target and nothing else, no
 * part of a key, a log or a drawn text. An address of any host but Telegram's is out of shape.
 */
export async function startTelegramLink(): Promise<Readonly<{ url: SafeHref; endsAt: string }>> {
  const door = "telegram_link_start";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  const url = safeHref(text(answer["url"], door));
  if (url === null || !url.startsWith(TELEGRAM_SITE)) throw malformed(door);
  return { url, endsAt: text(answer["ends_at"], door) };
}

/** Ends the person's Telegram link (`telegram_unlink`); with none standing the door still answers done. */
export async function unlinkTelegram(): Promise<void> {
  const door = "telegram_unlink";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  flag(answer["was_linked"], door);
}
