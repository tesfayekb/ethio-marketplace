import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";
import { readFailed } from "@/lib/reader-failure";
import type { DoorArgs } from "@/lib/supabase-door";
import type { Admin } from "@/server/jobs/job-core";
import { checkChannel, type ChannelCheck } from "@/server/telegram/bot";

/**
 * cursor-stage3-x3 (contract 4) — MAY THE BOT WRITE IN ONE OF OUR CHANNELS, asked of the provider
 * and stored: the check route's answer, and the post job's when a channel refuses a call. A good
 * answer stores the channel's id there; a refusal ends the check and switches the channel off
 * (`site_channel_checked`). An answer that says nothing about the channel stores nothing.
 */
const Target = z.object({ service: z.literal("telegram"), name: z.string().min(1) }).nullable();

type CheckedArgs = Database["public"]["Functions"]["site_channel_checked"]["Args"];

export type ChannelChecked = { kind: "noChannel" } | ChannelCheck;

export async function checkSiteChannel(
  admin: Admin,
  channel: string,
  ask: typeof checkChannel = checkChannel,
): Promise<ChannelChecked> {
  const target = await admin.rpc("site_channel_target", { p_channel: channel });
  if (target.error) throw readFailed(target.error, target.status);
  const found = Target.parse(target.data);
  if (found === null) return { kind: "noChannel" };

  const answer = await ask(found.name);
  if (answer.kind !== "ok" && answer.kind !== "refused") return answer;
  const args: DoorArgs<"site_channel_checked"> = {
    p_channel: channel,
    p_name: found.name,
    p_chat: answer.kind === "ok" ? answer.chatId : null,
    p_code: answer.kind === "ok" ? null : answer.code,
  };
  const stored = await admin.rpc("site_channel_checked", args as CheckedArgs);
  if (stored.error) throw readFailed(stored.error, stored.status);
  return answer;
}
