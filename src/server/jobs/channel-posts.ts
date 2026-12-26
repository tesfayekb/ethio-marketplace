import { z } from "zod";

import { shapeEntityBundle } from "@/i18n/bundle";
import type { EntityBundleMap } from "@/i18n/entity";
import { shippedCatalogues } from "@/i18n/compiled-catalog";
import { readFailed } from "@/lib/reader-failure";
import { checkSiteChannel } from "@/server/channels/channel-check";
import {
  composePost,
  gonePost,
  POST_WORDS,
  postPhotoUrl,
  readPostDoc,
  type PostWords,
} from "@/server/channels/post-content";
import { runLeasedJob, type Admin, type JobRun, type LeasedJob } from "@/server/jobs/job-core";
import type { RunOutcome, RunResult } from "@/server/jobs/name-check-catchup";
import { log } from "@/server/log";
import { wordsReader } from "@/server/mail/mail-words";
import { anonymousClient } from "@/server/supabase/user-client";
import {
  deleteBotPost,
  editBotPost,
  sendBotPost,
  telegramConfigured,
  type BotOutcome,
} from "@/server/telegram/bot";

/**
 * cursor-stage3-x3 (contract 5, ACT-007) — THE POSTS OF OUR CHANNELS, a job of every minute of the
 * one job core. It finds the ads that went live for each channel that is on, claims what each open
 * post asks for (post, edit, mark, delete) inside the channel's posts a minute and a day
 * (`channel_posts_claim`), and makes one call for each: the pause switch `channel_posts` is read
 * before every call. No write of an ad waits for a channel.
 *
 * What a post says comes from the ad's public document alone (src/server/channels/post-content.ts).
 * A post whose call ran out of time may stand at the service, so it is never sent again. Where the
 * service no longer lets the bot delete a post, its words become "No longer available" with no
 * link. A channel that refuses the bot is asked about at once and goes off; one that answers "too
 * many requests" gets no more calls in this run. A log line names a row's id and a typed outcome.
 */
export const JOB = "channel-posts";
const PATH = "/api/public/jobs/channel-posts";
export const LIMIT = 60;
export const STOP_NEW_AFTER_MS = 40_000;

const Claimed = z.object({
  post_id: z.string(),
  channel_id: z.string(),
  next: z.enum(["post", "edit", "mark", "delete"]),
  chat_id: z.number().int(),
  message_id: z.number().int().nullable(),
  with_photo: z.boolean().nullable(),
  language: z.string(),
  listing: z.string().nullable(),
});
export type ClaimedPost = z.infer<typeof Claimed>;

const Paused = z.object({ channel_posts: z.boolean() });

export type PostRecord = {
  outcome: "done" | "gone" | "retry" | "failed" | "release";
  failure?: string;
  waitSeconds?: number;
  message?: number;
  withPhoto?: boolean;
};

export type ChannelContext = {
  origin: string;
  configured: () => boolean;
  find: () => Promise<void>;
  claim: () => Promise<ClaimedPost[]>;
  record: (post: ClaimedPost, what: PostRecord) => Promise<boolean>;
  paused: () => Promise<boolean>;
  words: (language: string) => Promise<PostWords>;
  names: (language: string) => Promise<EntityBundleMap>;
  read: typeof readPostDoc;
  photo: typeof postPhotoUrl;
  send: typeof sendBotPost;
  edit: typeof editBotPost;
  remove: typeof deleteBotPost;
  /** Asks the provider about a channel that refused a call, and stores its answer. */
  check: (channel: string) => Promise<"refused" | "stands">;
};

type Decision = { record: PostRecord } & (
  | /** No more calls for this channel in this run. */ { stop?: "channel" }
  | /** No more calls at all in this run, and why. */ {
      stop: "job";
      why: "not_configured" | "not_authorised";
    }
);

const release = (waitSeconds?: number): PostRecord => ({
  outcome: "release",
  ...(waitSeconds === undefined ? {} : { waitSeconds }),
});

/** What each answer of the adapter asks of a row; a new outcome does not compile here. */
async function decisionOf(
  row: ClaimedPost,
  outcome: BotOutcome,
  ctx: ChannelContext,
): Promise<Decision> {
  switch (outcome.kind) {
    case "ok":
      return { record: { outcome: "done" } };
    case "retry":
      // A first post that ran out of time may stand at the service: never sent again.
      if (row.next === "post" && outcome.why === "timeout")
        return { record: { outcome: "failed", failure: "timeout" } };
      return {
        record: {
          outcome: "retry",
          failure: outcome.why,
          ...(outcome.waitSeconds === null ? {} : { waitSeconds: outcome.waitSeconds }),
        },
        ...(outcome.why === "rateLimited" ? { stop: "channel" as const } : {}),
      };
    case "missing":
      return row.next === "post"
        ? { record: { outcome: "failed", failure: "refused" } }
        : { record: { outcome: "gone" } };
    case "gone":
    case "denied": {
      const channel = await ctx.check(row.channel_id);
      if (channel === "stands") {
        if (outcome.kind === "gone" && row.next !== "post") return { record: { outcome: "gone" } };
        return { record: { outcome: "failed", failure: "refused" } };
      }
      // A post that waits keeps its place; a deletion is asked for again the next day.
      if (row.next === "delete")
        return { record: { outcome: "failed", failure: "refused" }, stop: "channel" };
      return { record: release(), stop: "channel" };
    }
    case "locked":
      return { record: { outcome: "failed", failure: "refused" } };
    case "failed":
      return { record: { outcome: "failed", failure: outcome.why } };
    case "not_configured":
    case "not_authorised":
      return { record: release(), stop: "job", why: outcome.kind };
    default: {
      const unmapped: never = outcome;
      throw new Error(`channel-posts: an unmapped outcome ${JSON.stringify(unmapped)}`);
    }
  }
}

async function removePost(
  row: ClaimedPost,
  messageId: number,
  ctx: ChannelContext,
): Promise<Decision> {
  const removed = await ctx.remove(row.chat_id, messageId);
  if (removed.kind !== "locked") return decisionOf(row, removed, ctx);
  // The service keeps the message: its words go, and its link with them.
  const said = await ctx.words(row.language);
  const edited = await ctx.edit(row.chat_id, messageId, row.with_photo === true, gonePost(said));
  const decision = await decisionOf(row, edited, ctx);
  return decision.record.outcome === "done"
    ? { record: { outcome: "done", failure: "notDeleted" } }
    : decision;
}

async function tryPost(row: ClaimedPost, ctx: ChannelContext): Promise<Decision> {
  // The message already in the channel, for every ask but the first post.
  let standing: number | null = null;
  if (row.next !== "post") {
    if (row.message_id === null) return { record: { outcome: "failed", failure: "noMessage" } };
    if (row.next === "delete") return removePost(row, row.message_id, ctx);
    standing = row.message_id;
  }
  const doc = row.listing === null ? null : await ctx.read(row.listing, row.language);
  // A visitor is no longer shown the ad: the next look says what its post asks for.
  if (doc === null)
    return {
      record: row.next === "post" ? { outcome: "retry", failure: "notShown" } : release(60),
    };
  const said = await ctx.words(row.language);
  const content = composePost(
    { ...doc, sold: row.next === "mark" || doc.sold },
    said,
    await ctx.names(said.language),
    ctx.origin,
  );
  if (standing !== null) {
    const edited = await ctx.edit(row.chat_id, standing, row.with_photo === true, content);
    return decisionOf(row, edited, ctx);
  }
  const photoUrl = await ctx.photo(doc.cover);
  const sent = await ctx.send(row.chat_id, { ...content, photoUrl });
  if (sent.kind !== "ok") return decisionOf(row, sent, ctx);
  if (sent.messageId === null) return { record: { outcome: "failed", failure: "unusableAnswer" } };
  return { record: { outcome: "done", message: sent.messageId, withPhoto: photoUrl !== null } };
}

export async function channelPostsWork(
  run: JobRun,
  ctx: ChannelContext,
): Promise<{ outcome: RunOutcome; reason: string | null }> {
  if (!ctx.configured()) {
    log.info(`[${JOB}] not_configured`);
    return { outcome: "ok", reason: "not_configured" };
  }
  const started = run.now();
  await ctx.find();
  const claimed = await ctx.claim();
  const stopped = new Set<string>();
  let ended: { outcome: RunOutcome; reason: string } | null = null;

  // The first row no call was made for: all from it are given back if a read fails.
  let uncalled = 0;

  try {
    for (const [index, row] of claimed.entries()) {
      if (ended === null && run.now() - started > STOP_NEW_AFTER_MS)
        ended = { outcome: "ok", reason: "time_cap" };
      if (ended === null && (await ctx.paused())) ended = { outcome: "ok", reason: "paused" };
      if (ended !== null || stopped.has(row.channel_id)) {
        await ctx.record(row, release());
        uncalled = index + 1;
        continue;
      }
      run.counts.asked += 1;
      const decision = await tryPost(row, ctx);
      // A post that was sent is never given back: a lost record leaves it `lost`, not resent.
      uncalled = index + 1;
      const recorded = await ctx.record(row, decision.record);
      const { outcome, failure } = decision.record;
      if (outcome === "done") run.counts.clean += 1;
      else run.counts.unavailable += 1;
      const word = failure === undefined ? outcome : `${outcome} ${failure}`;
      if (!recorded) log.warn(`[${JOB}] ${row.post_id} ${word} notRecorded`);
      else if (outcome === "done") log.info(`[${JOB}] ${row.post_id} ${word}`);
      else log.warn(`[${JOB}] ${row.post_id} ${word}`);

      if (decision.stop === "channel") stopped.add(row.channel_id);
      if (decision.stop === "job") {
        run.log(`[${JOB}] ${decision.why}`);
        ended = {
          outcome: decision.why === "not_configured" ? "ok" : "failed",
          reason: decision.why,
        };
      }
    }
  } catch (error) {
    for (const row of claimed.slice(uncalled)) await ctx.record(row, release(60));
    throw error;
  }
  return ended ?? { outcome: "ok", reason: null };
}

/** The approved names of places in one language, once a run for each. */
async function namesIn(language: string): Promise<EntityBundleMap> {
  const client = anonymousClient();
  if (client === null) throw new Error("channel-posts: the public client is not configured");
  const { data, error, status } = await client.rpc("get_entity_bundle", { p_lang: language });
  if (error) throw readFailed(error, status);
  return shapeEntityBundle(data).bundle ?? {};
}

function once<V>(read: (key: string) => Promise<V>): (key: string) => Promise<V> {
  const table = new Map<string, Promise<V>>();
  return (key) => {
    const asked = table.get(key) ?? read(key);
    table.set(key, asked);
    return asked;
  };
}

function channelDoors(admin: Admin, claim: string) {
  return {
    find: async () => {
      const { error, status } = await admin.rpc("channel_posts_find", {});
      if (error) throw readFailed(error, status);
    },
    claim: async () => {
      const { data, error, status } = await admin.rpc("channel_posts_claim", {
        p_claim: claim,
        p_limit: LIMIT,
      });
      if (error) throw readFailed(error, status);
      return z.array(Claimed).parse(data);
    },
    record: async (row: ClaimedPost, what: PostRecord) => {
      const { data, error, status } = await admin.rpc("channel_post_record", {
        p_claim: claim,
        p_post: row.post_id,
        p_outcome: what.outcome,
        ...(what.failure === undefined ? {} : { p_failure: what.failure }),
        ...(what.waitSeconds === undefined ? {} : { p_wait_seconds: what.waitSeconds }),
        ...(what.message === undefined ? {} : { p_message: what.message }),
        ...(what.withPhoto === undefined ? {} : { p_with_photo: what.withPhoto }),
      });
      if (error) throw readFailed(error, status);
      return z.boolean().parse(data);
    },
    paused: async () => {
      const { data, error, status } = await admin.rpc("pause_state");
      if (error) throw readFailed(error, status);
      return Paused.parse(data).channel_posts;
    },
  };
}

export async function runChannelPostsJob(
  admin: Admin,
  run: string,
  origin: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  const words = wordsReader(admin, shippedCatalogues, POST_WORDS);
  const job: LeasedJob = {
    job: JOB,
    path: PATH,
    pause: true,
    work: (jobRun) =>
      channelPostsWork(jobRun, {
        origin,
        ...channelDoors(admin, crypto.randomUUID()),
        configured: telegramConfigured,
        words: async (language) => {
          const said = await words.language(language);
          return { language: said.code, dir: said.dir, words: said.words };
        },
        names: once(namesIn),
        read: readPostDoc,
        photo: postPhotoUrl,
        send: sendBotPost,
        edit: editBotPost,
        remove: deleteBotPost,
        check: async (channel) => {
          const answer = await checkSiteChannel(admin, channel);
          return answer.kind === "refused" || answer.kind === "noChannel" ? "refused" : "stands";
        },
      }),
  };
  return runLeasedJob(job, admin, run, deps);
}
