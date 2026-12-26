import { ownValue } from "@/lib/own-key";
import { runLeasedJob, type Admin, type JobRun, type LeasedJob } from "@/server/jobs/job-core";
import type { RunOutcome, RunResult } from "@/server/jobs/name-check-catchup";
import {
  noticeDoors,
  type ClaimedRow,
  type NoticeDoors,
  type Recorded,
} from "@/server/jobs/notice-send";
import { log } from "@/server/log";
import { wordsReader, type WordsReader } from "@/server/mail/mail-words";
import { openHref, stringFacts } from "@/server/mail/open-link";
import { sendBotMessage, telegramConfigured, type BotOutcome } from "@/server/telegram/bot";

/**
 * cursor-stage3-x3 (contract 3, DEC-694) — THE TELEGRAM SEND, the channel `telegram` of the notice
 * outbox as its own scheduled job, every minute, so a stopped e-mail provider never holds a Telegram
 * notice and the reverse. A job of the one job core; it runs only after the jobs route verified the
 * signature, and it reads the job's stored pause first.
 *
 * The claim, the record and the row's shape are the notice job's own doors (`noticeDoors`,
 * notice-send.ts); the claim answers the chat's id as the row's address. A row's message is ONE
 * FIXED SENTENCE — the event's own subject, `mail.<event>.subject` — and one button, `mail.open`, to
 * the notice's own place (CF-TG-1): no fact of the notice but its place reaches the adapter.
 *
 * A blocked bot or a gone chat ends the person's link and fails the row; "too many requests" goes
 * again after the wait the provider named, with no try counted; a refused token stops the run.
 * A log line names a row's id and its typed outcome — never a chat's id or a word.
 */
export const JOB = "telegram-send";
const PATH = "/api/public/jobs/telegram-send";
export const BATCH = 20;
export const STOP_NEW_AFTER_MS = 40_000;
const CHAT_ID = /^-?\d{1,16}$/;

export type TelegramContext = {
  origin: string;
  doors: Pick<NoticeDoors, "claim" | "record">;
  words: WordsReader;
  configured: () => boolean;
  send: typeof sendBotMessage;
  /** Ends the link of a chat the provider says is gone. */
  endChat: (chat: number, at: string) => Promise<void>;
};

type Decision =
  | { kind: "record"; what: Recorded; gone?: boolean }
  | { kind: "stop"; why: "not_configured" | "not_authorised" };

const failed = (failure: string): Decision => ({
  kind: "record",
  what: { outcome: "failed", failure },
});

/** What a row is told for each answer of the adapter; a new outcome does not compile here. */
function decisionOf(row: ClaimedRow, outcome: BotOutcome): Decision {
  switch (outcome.kind) {
    case "ok":
      return {
        kind: "record",
        // The row's and the message's ids, never the chat's.
        what: {
          outcome: "sent",
          providerId:
            outcome.messageId === null ? `tg:${row.id}` : `tg:${row.id}:${outcome.messageId}`,
        },
      };
    case "retry":
      return {
        kind: "record",
        what: {
          outcome: "retry",
          failure: outcome.why,
          ...(outcome.waitSeconds === null ? {} : { waitSeconds: outcome.waitSeconds }),
        },
      };
    case "gone":
      return { kind: "record", what: { outcome: "failed", failure: "gone" }, gone: true };
    case "missing":
    case "locked":
    case "denied":
      return failed("refused");
    case "failed":
      return failed(outcome.why);
    case "not_configured":
    case "not_authorised":
      return { kind: "stop", why: outcome.kind };
    default: {
      const unmapped: never = outcome;
      throw new Error(`telegram-send: an unmapped outcome ${JSON.stringify(unmapped)}`);
    }
  }
}

async function tryRow(row: ClaimedRow, ctx: TelegramContext): Promise<Decision> {
  if (!CHAT_ID.test(row.address)) return failed("noAddress");
  const { words } = await ctx.words.language(row.language);
  const text = ownValue(words, `mail.${row.event}.subject`);
  const label = ownValue(words, "mail.open");
  if (text === undefined || label === undefined) return failed("noWords");
  const url = openHref(ctx.origin, row.event, stringFacts(row.facts), row.audience);
  if (url === null) return { kind: "record", what: { outcome: "retry", failure: "noLink" } };
  return decisionOf(row, await ctx.send(row.address, { text, button: { label, url } }));
}

export async function telegramSendWork(
  run: JobRun,
  ctx: TelegramContext,
): Promise<{ outcome: RunOutcome; reason: string | null }> {
  if (!ctx.configured()) {
    log.info("[telegram-send] not_configured");
    return { outcome: "ok", reason: "not_configured" };
  }
  const started = run.now();
  const claimed = await ctx.doors.claim("telegram", BATCH);
  if (claimed.why !== null) {
    log.info(`[telegram-send] ${claimed.why}`);
    return { outcome: "ok", reason: claimed.why };
  }
  for (const row of claimed.rows) {
    if (run.now() - started > STOP_NEW_AFTER_MS) return { outcome: "ok", reason: "time_cap" };
    run.counts.asked += 1;
    // Taken before the call: a link made after it is not ended by this row's answer.
    const sentAt = new Date(run.now()).toISOString();
    const decision = await tryRow(row, ctx);
    if (decision.kind === "stop") {
      if (decision.why === "not_configured") return { outcome: "ok", reason: decision.why };
      run.log(`[telegram-send] ${decision.why}`);
      return { outcome: "failed", reason: decision.why };
    }
    if (decision.gone === true) await ctx.endChat(Number(row.address), sentAt);
    const recorded = await ctx.doors.record({ id: row.id, claim: row.claim }, decision.what);
    const sent = decision.what.outcome === "sent";
    if (sent) run.counts.clean += 1;
    else run.counts.unavailable += 1;
    const word =
      decision.what.outcome === "sent"
        ? "sent"
        : `${decision.what.outcome} ${decision.what.failure}`;
    if (!recorded) log.warn(`[telegram-send] ${row.id} ${word} notRecorded`);
    else if (sent) log.info(`[telegram-send] ${row.id} ${word}`);
    else log.warn(`[telegram-send] ${row.id} ${word}`);
  }
  return { outcome: "ok", reason: null };
}

export async function runTelegramSendJob(
  admin: Admin,
  run: string,
  origin: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  const job: LeasedJob = {
    job: JOB,
    path: PATH,
    pause: true,
    work: (jobRun) =>
      telegramSendWork(jobRun, {
        origin,
        doors: noticeDoors(admin),
        words: wordsReader(admin),
        configured: telegramConfigured,
        send: sendBotMessage,
        endChat: async (chat, at) => {
          const { error } = await admin.rpc("telegram_chat_end", { p_chat: chat, p_at: at });
          if (error) throw new Error(`telegram_chat_end: ${error.message}`);
        },
      }),
  };
  return runLeasedJob(job, admin, run, deps);
}
