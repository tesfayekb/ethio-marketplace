import { z } from "zod";

import { readFailed } from "@/lib/reader-failure";
import { siteHref } from "@/lib/safe-href";
import { langCode, uuid } from "@/lib/schemas/primitives";
import { runLeasedJob, type Admin, type JobRun, type LeasedJob } from "@/server/jobs/job-core";
import type { RunOutcome, RunResult } from "@/server/jobs/name-check-catchup";
import { log } from "@/server/log";
import { linkExpiry, linkSecret, makeLinkToken, UNSUBSCRIBE_PATH } from "@/server/mail/link-token";
import { wordsReader, type WordsReader } from "@/server/mail/mail-words";
import { openHref, stringFacts } from "@/server/mail/open-link";
import { renderMail } from "@/server/mail/render";
import { fromLine, mailConfigured, sendMail, type MailOutcome } from "@/server/mail/resend";

/**
 * Stage 3 a2 (DEC-656, DEC-686, DEC-700, contract 10) — THE NOTICE SEND, the scheduled job that
 * sends what the outbox holds for a channel outside the product. A job of the one job core
 * (`runLeasedJob`, src/server/jobs/job-core.ts); it runs only after the jobs route verified the
 * signature and claimed the run (src/server/jobs/route.ts), and it reads the job's stored pause first.
 *
 *   1  no key (`mailConfigured`, which reads no network): nothing is claimed, one log line
 *   2  `notice_outbox_claim(channel, BATCH)` — the database decides each row at claim time (a
 *      stale row, a switch thrown after the notice was written, a muted kind, no confirmed address,
 *      a suppressed address) and answers the rest with the address, the language and the sender;
 *      `why` set (`noSender`, `budget`) ends the run with zero figures
 *   3  for each row: the footer's operator (a name is required: `retry` `noFooter`), the words of
 *      its language (mail-words.ts), the links (open: the notice row's own builder; off: the token of
 *      link-token.ts), `renderMail` (a missing word: `failed` `noWords`), `sendMail`
 *   4  `notice_outbox_record` writes each outcome: `sent`, `retry` (a growing delay, three tries),
 *      `failed`. The two outcomes that say nothing about a row — the key gone (`not_configured`) and
 *      the account refused (`not_authorised`) — record nothing and stop the run: the first ends it
 *      ok, the second ends it failed with one line naming the outcome (INC-1662)
 *
 * The run's figures: `asked` the rows claimed and tried, `clean` the rows sent, `unavailable` the
 * retries and failures, `imitates` none. No new send starts after 40 seconds (the ad-translation
 * job's rule): the rows not reached keep their lease and are claimed again when it passes.
 * A log line names a row's id and its typed outcome — never an address, a subject, a word or a
 * provider's text (CF-NSEND-4); the answer of the jobs route is the counts alone.
 *
 * The token of a mutable mail expires 60 days after the notice was WRITTEN (not after this try), so a
 * retry of the same row sends the same bytes and the provider's idempotency key stays valid for it.
 */
export const JOB = "notice-send";
const PATH = "/api/public/jobs/notice-send";
export const BATCH = 20;
export const STOP_NEW_AFTER_MS = 40_000;

const claimedRow = z.object({
  id: uuid,
  claim: uuid,
  address: z.string().min(3).max(320),
  language: langCode,
  event: z.string().min(1).max(60),
  audience: z.enum(["member", "staff"]),
  facts: z.record(z.string(), z.unknown()),
  may_mute: z.boolean(),
  user: uuid,
  created_at: z.string().refine((text) => !Number.isNaN(Date.parse(text))),
});
const claimAnswer = z.object({
  rows: z.array(claimedRow).max(50),
  sender: z
    .object({
      from_name: z.string().nullable(),
      from_address: z.string().nullable(),
      reply_to: z.string().nullable(),
    })
    .optional(),
  why: z.enum(["noSender", "budget"]).nullable(),
});
export type Claimed = z.infer<typeof claimAnswer>;
export type ClaimedRow = z.infer<typeof claimedRow>;

const recordAnswer = z.object({ recorded: z.boolean() }).passthrough();

/** What the outbox is told about one row, as the record function takes it. */
export type Recorded =
  | { outcome: "sent"; providerId: string }
  | { outcome: "retry" | "failed"; failure: string; waitSeconds?: number };

export type NoticeDoors = {
  claim: (channel: string, limit: number) => Promise<Claimed>;
  record: (row: { id: string; claim: string }, what: Recorded) => Promise<boolean>;
  /** The operator's name and postal address, from the legal facts in force. */
  footer: () => Promise<{ operator: string; address: string }>;
};

/** The three doors over the run's service client; an answer out of shape throws (the run fails). */
export function noticeDoors(admin: Admin): NoticeDoors {
  return {
    claim: async (channel, limit) => {
      const { data, error } = await admin.rpc("notice_outbox_claim", {
        p_channel: channel,
        p_limit: limit,
      });
      if (error) throw new Error(`notice_outbox_claim: ${error.message}`);
      const parsed = claimAnswer.safeParse(data);
      if (!parsed.success) throw new Error("notice_outbox_claim: answer out of shape");
      return parsed.data;
    },
    record: async (row, what) => {
      // The generated arguments are plain strings; the function reads the one its outcome uses
      // (the provider's id for `sent`, the failure word for the others) and ignores the other.
      const { data, error } = await admin.rpc("notice_outbox_record", {
        p_id: row.id,
        p_claim: row.claim,
        p_outcome: what.outcome,
        p_provider_id: what.outcome === "sent" ? what.providerId : "",
        p_failure: what.outcome === "sent" ? "" : what.failure,
        // cursor-stage3-x3: a wait the provider named (a Telegram "too many requests") costs no try.
        ...(what.outcome === "sent" || what.waitSeconds === undefined
          ? {}
          : { p_wait_seconds: what.waitSeconds }),
      });
      if (error) throw new Error(`notice_outbox_record: ${error.message}`);
      const parsed = recordAnswer.safeParse(data);
      if (!parsed.success) throw new Error("notice_outbox_record: answer out of shape");
      return parsed.data.recorded;
    },
    footer: async () => {
      // The singleton row of the legal settings, a plain read as the service role (premise 4).
      const { data, error, status } = await admin
        .from("legal_settings")
        .select("operator_name, operator_address")
        .limit(1);
      if (error) throw readFailed(error, status);
      const row = data?.[0];
      return { operator: row?.operator_name ?? "", address: row?.operator_address ?? "" };
    },
  };
}

/** What a run needs besides the work's own run: each can be stood in by a test. */
export type SendContext = {
  channel: string;
  /** The request's own origin, as the jobs route received it (the site's address for links). */
  origin: string;
  doors: NoticeDoors;
  words: WordsReader;
  configured: () => boolean;
  send: (mail: Parameters<typeof sendMail>[0]) => Promise<MailOutcome>;
  secret: () => string | null;
};

type Decision =
  | { kind: "sent"; providerId: string }
  | { kind: "retry" | "failed"; why: string }
  | { kind: "stop"; why: "not_configured" | "not_authorised" };

/**
 * What a row is told for each answer of the adapter: one exhaustive switch, whose default does not
 * compile when an outcome is added without a decision for the row (INC-1662).
 */
function decisionOf(outcome: MailOutcome): Decision {
  switch (outcome.kind) {
    case "sent":
      return { kind: "sent", providerId: outcome.providerId };
    case "retry":
    case "failed":
      return { kind: outcome.kind, why: outcome.why };
    case "not_configured":
    case "not_authorised":
      return { kind: "stop", why: outcome.kind };
    default: {
      const unmapped: never = outcome;
      throw new Error(`notice-send: an unmapped outcome ${JSON.stringify(unmapped)}`);
    }
  }
}

/** One row: its footer, words, links and mail, then the provider's answer as a decision. */
async function tryRow(
  row: ClaimedRow,
  sender: NonNullable<Claimed["sender"]>,
  footer: { operator: string; address: string },
  ctx: SendContext,
): Promise<Decision> {
  if (footer.operator.trim() === "") return { kind: "retry", why: "noFooter" };
  if (sender.from_address === null) return { kind: "retry", why: "noSender" };
  const language = await ctx.words.language(row.language);
  const facts = stringFacts(row.facts);
  const open = openHref(ctx.origin, row.event, facts, row.audience);
  if (open === null) return { kind: "retry", why: "noLink" };

  let off: string | null = null;
  if (row.may_mute) {
    const secret = ctx.secret();
    if (secret === null) return { kind: "retry", why: "noSecret" };
    const token = makeLinkToken(
      { user: row.user, event: row.event, channel: ctx.channel },
      linkExpiry(Date.parse(row.created_at) / 1000),
      secret,
    );
    off = siteHref(ctx.origin, `${UNSUBSCRIBE_PATH}?t=${token}`);
    if (off === null) return { kind: "retry", why: "noLink" };
  }

  const rendered = renderMail({
    event: row.event,
    audience: row.audience,
    facts,
    language: language.code,
    dir: language.dir,
    mayMute: row.may_mute,
    links: { open, off, oneClick: off },
    sender: { name: sender.from_name ?? "" },
    footer,
    words: language.words,
  });
  if ("missing" in rendered) return { kind: "failed", why: "noWords" };

  return decisionOf(
    await ctx.send({
      to: row.address,
      from: fromLine(sender.from_name, sender.from_address),
      replyTo: sender.reply_to,
      subject: rendered.subject,
      text: rendered.text,
      html: rendered.html,
      headers: rendered.headers,
      idempotencyKey: row.id,
    }),
  );
}

export async function noticeSendWork(
  run: JobRun,
  ctx: SendContext,
): Promise<{ outcome: RunOutcome; reason: string | null }> {
  if (!ctx.configured()) {
    log.info("[notice-send] not_configured");
    return { outcome: "ok", reason: "not_configured" };
  }
  const started = run.now();
  const claimed = await ctx.doors.claim(ctx.channel, BATCH);
  if (claimed.why !== null) {
    log.info(`[notice-send] ${claimed.why}`);
    return { outcome: "ok", reason: claimed.why };
  }
  if (claimed.rows.length === 0) return { outcome: "ok", reason: null };
  const sender = claimed.sender;
  if (sender === undefined) throw new Error("notice_outbox_claim: rows without a sender");
  // Read once a run, and only when there is a row to send.
  const footer = await ctx.doors.footer();

  for (const row of claimed.rows) {
    if (run.now() - started > STOP_NEW_AFTER_MS) return { outcome: "ok", reason: "time_cap" };
    run.counts.asked += 1;
    const decision = await tryRow(row, sender, footer, ctx);
    // The key went away between the check and the send (`not_configured`), or the provider refused
    // the key or the sender's domain (`not_authorised`): the account, not this mail. Nothing is
    // recorded for the row or any row after it; their leases pass and they return to the queue
    // untouched. A refused account ends the run FAILED, with one line that names the outcome (never
    // the key, never the provider's words), so the operator's health reading shows it (INC-1662).
    if (decision.kind === "stop") {
      if (decision.why === "not_configured") return { outcome: "ok", reason: decision.why };
      run.log(`[notice-send] ${decision.why}`);
      return { outcome: "failed", reason: decision.why };
    }
    // The record door sees the row's id and claim token alone: the address goes no further.
    const recorded = await ctx.doors.record(
      { id: row.id, claim: row.claim },
      decision.kind === "sent"
        ? { outcome: "sent", providerId: decision.providerId }
        : { outcome: decision.kind, failure: decision.why },
    );
    if (decision.kind === "sent") run.counts.clean += 1;
    else run.counts.unavailable += 1;
    const word = decision.kind === "sent" ? "sent" : `${decision.kind} ${decision.why}`;
    if (!recorded) log.warn(`[notice-send] ${row.id} ${word} notRecorded`);
    else if (decision.kind === "sent") log.info(`[notice-send] ${row.id} ${word}`);
    else log.warn(`[notice-send] ${row.id} ${word}`);
  }
  return { outcome: "ok", reason: null };
}

/**
 * The job. `origin` is the request's own origin as the jobs route received it
 * (`new URL(request.url).origin`); `channel` is the channel this run sends for.
 */
export async function runNoticeSendJob(
  admin: Admin,
  run: string,
  origin: string,
  channel = "email",
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  const job: LeasedJob = {
    job: JOB,
    path: PATH,
    pause: true,
    work: (jobRun) =>
      noticeSendWork(jobRun, {
        channel,
        origin,
        doors: noticeDoors(admin),
        words: wordsReader(admin),
        configured: mailConfigured,
        send: sendMail,
        secret: linkSecret,
      }),
  };
  return runLeasedJob(job, admin, run, deps);
}
