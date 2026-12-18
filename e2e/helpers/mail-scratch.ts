import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";

import { linkExpiry, makeLinkToken } from "../../src/server/mail/link-token";
import { E2E_LINK_SECRET, E2E_WEBHOOK_SECRET } from "../../src/server/mail/stand-in";
import { likePrefix, SCRATCH_PREFIXES } from "./scratch";
import { adminClient } from "./users";

/**
 * CURSOR STAGE 3 A2 — THE MAIL SENDER'S SCRATCH ROWS AND SIGNED CALLS, made one way for the browser
 * spec `e2e/mail-sender.spec.ts` (MSD-10..14).
 *
 * What a test makes: one scratch stream (a sender, or none), one scratch channel on it, and one
 * `notice_event_channels` row joining a REAL member event to that channel with `may_mute` true. No
 * row of `notice_events` is written: the whole-table readers of other specs (NTC-10 reads the table
 * against the events file, NCT-4 reads every member event's channels) would see a scratch event for
 * as long as it stood. The scratch channel is OFF but for the instants a test emits or claims, so a
 * member's `my_notice_prefs` lists it only then; every other step runs with it off. The real
 * channel `email` and every real event keep their switches: no test changes one (G27).
 *
 * What a test signs: the delivery route's body with the E2E build's own webhook secret and the off
 * link's token with its own link secret (both are public test values of this repository, read from
 * `src/server/mail/stand-in.ts`; the build answers with them only when the E2E flag is set).
 *
 * Reaping: `reapMailScratch` removes a test's own rows (outbox rows of the channel, the notices it
 * told, the join row, the channel, the stream, the suppressions of its addresses); `sweepStaleMail`
 * removes any scratch stream or channel older than an hour, left by a run that never reached its
 * teardown. The scratch users go with the harness's own sweep.
 */

/** The real member event every scratch join row names (it is only referenced, never changed). */
export const MAIL_EVENT = "listing.held";
const EVENT_CHANNELS = "notice_event_channels";

export type MailScratch = { stream: string; channel: string };

function fail(step: string, message: string): never {
  throw new Error(`[e2e:mail] ${step} failed: ${message}`);
}

/** The text `rpc` and `from` calls answer with when they failed; null when they did not. */
function problem(error: { message: string } | null): string | null {
  return error === null ? null : error.message;
}

/** A scratch stream and channel (the channel off), joined to the real event with `may_mute` true. */
export async function makeMailScratch(options: { sender: boolean }): Promise<MailScratch> {
  const service = adminClient();
  const tag = randomBytes(5).toString("hex");
  const stream = `${SCRATCH_PREFIXES.underscore}ms_${tag}`;
  const channel = `${SCRATCH_PREFIXES.underscore}mc_${tag}`;
  const made = await service.from("mail_streams").insert({
    stream,
    kind: "transactional",
    from_name: options.sender ? "E2E Desk" : null,
    from_address: options.sender ? "desk@example.test" : null,
    reply_to: null,
    daily_budget: 100,
  });
  const failedStream = problem(made.error);
  if (failedStream !== null) fail("making the stream", failedStream);
  const joined = await service.from("notice_channels").insert({ channel, enabled: false, stream });
  const failedChannel = problem(joined.error);
  if (failedChannel !== null) fail("making the channel", failedChannel);
  const row = await service
    .from(EVENT_CHANNELS)
    .insert({ event: MAIL_EVENT, channel, may_mute: true, enabled: true });
  const failedJoin = problem(row.error);
  if (failedJoin !== null) fail("joining the event", failedJoin);
  return { stream, channel };
}

/** The scratch channel on or off; a test turns it on for the instants it emits or claims. */
export async function setChannel(channel: string, enabled: boolean): Promise<void> {
  const changed = await adminClient()
    .from("notice_channels")
    .update({ enabled })
    .eq("channel", channel);
  const failed = problem(changed.error);
  if (failed !== null) fail(`switching the channel ${enabled ? "on" : "off"}`, failed);
}

/**
 * The real event told to a scratch person, with the scratch channel on only for the emit: answers the
 * notice's id (null when the emit wrote nothing). `cause` is unique for each call.
 */
export async function emitHeld(
  scratch: MailScratch,
  userId: string,
  cause: string,
): Promise<string | null> {
  await setChannel(scratch.channel, true);
  try {
    const answered = await adminClient().rpc("notify_emit", {
      p_event: MAIL_EVENT,
      p_user: userId,
      p_country: null,
      p_cause: cause,
      p_facts: { listing: randomUUID() },
    });
    const failed = problem(answered.error);
    if (failed !== null) fail("emitting the event", failed);
    return typeof answered.data === "string" ? answered.data : null;
  } finally {
    await setChannel(scratch.channel, false);
  }
}

/** The scratch channel's outbox rows, oldest first. */
export async function outboxOf(scratch: MailScratch): Promise<
  Array<{
    id: string;
    user_id: string;
    state: string;
    last_failure: string | null;
    provider_id: string | null;
    address_hash: string | null;
    delivered_at: string | null;
  }>
> {
  const read = await adminClient()
    .from("notice_outbox")
    .select("id, user_id, state, last_failure, provider_id, address_hash, delivered_at")
    .eq("channel", scratch.channel)
    .order("created_at", { ascending: true });
  const failed = problem(read.error);
  if (failed !== null) fail("reading the outbox", failed);
  return Array.isArray(read.data) ? read.data : [];
}

/** The claim with the scratch channel on for the call alone. */
export async function claimScratch(scratch: MailScratch, limit = 20): Promise<unknown> {
  await setChannel(scratch.channel, true);
  try {
    const answered = await adminClient().rpc("notice_outbox_claim", {
      p_channel: scratch.channel,
      p_limit: limit,
    });
    const failed = problem(answered.error);
    if (failed !== null) fail("claiming", failed);
    return answered.data;
  } finally {
    await setChannel(scratch.channel, false);
  }
}

/** The hash the database keeps of an address (lower-cased, trimmed, SHA-256, hex). */
export function addressHash(address: string): string {
  return createHash("sha256").update(address.trim().toLowerCase(), "utf8").digest("hex");
}

/** How many suppression rows hold the hash. */
export async function suppressionCount(hash: string): Promise<number> {
  const read = await adminClient()
    .from("mail_suppressions")
    .select("address_hash", { count: "exact", head: true })
    .eq("address_hash", hash);
  const failed = problem(read.error);
  if (failed !== null) fail("counting suppressions", failed);
  if (read.count === null) fail("counting suppressions", "the read answered no count");
  return read.count;
}

/** A delivery report's body and its signature headers, signed as the provider signs (Svix). */
export function signedReport(
  report: Record<string, unknown>,
  options: { secret?: string; at?: number } = {},
): { body: string; headers: Record<string, string> } {
  const body = JSON.stringify(report);
  const id = `msg_${randomBytes(8).toString("hex")}`;
  const timestamp = String(options.at ?? Math.floor(Date.now() / 1000));
  const secret = options.secret ?? E2E_WEBHOOK_SECRET;
  const key = Buffer.from(secret.slice("whsec_".length), "base64");
  const signature = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest("base64");
  return {
    body,
    headers: {
      "content-type": "application/json",
      "svix-id": id,
      "svix-timestamp": timestamp,
      "svix-signature": `v1,${signature}`,
    },
  };
}

/** A delivery report of `type` for a provider id, in the provider's shape (no address, no subject). */
export function reportOf(
  type: string,
  providerId: string,
  more: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    type,
    created_at: new Date().toISOString(),
    data: { email_id: providerId, ...more },
  };
}

/** An off link's token for a person, an event and a channel, valid for the usual sixty days. */
export function offToken(userId: string, event: string, channel: string): string {
  return makeLinkToken(
    { user: userId, event, channel },
    linkExpiry(Math.floor(Date.now() / 1000)),
    E2E_LINK_SECRET,
  );
}

/** Removes a test's own rows, children first: the outbox, the notices told, the join, the channel, the stream. */
export async function reapMailScratch(
  scratch: MailScratch,
  hashes: readonly string[] = [],
): Promise<void> {
  const service = adminClient();
  const steps: Array<[string, PromiseLike<{ error: { message: string } | null }>]> = [
    ["the outbox", service.from("notice_outbox").delete().eq("channel", scratch.channel)],
    [
      "the suppressions",
      hashes.length === 0
        ? Promise.resolve({ error: null })
        : service
            .from("mail_suppressions")
            .delete()
            .in("address_hash", [...hashes]),
    ],
    [
      "the join",
      service.from(EVENT_CHANNELS).delete().eq("event", MAIL_EVENT).eq("channel", scratch.channel),
    ],
    ["the channel", service.from("notice_channels").delete().eq("channel", scratch.channel)],
    ["the stream", service.from("mail_streams").delete().eq("stream", scratch.stream)],
  ];
  const failures: string[] = [];
  for (const [what, step] of steps) {
    const done = await step;
    const failed = problem(done.error);
    if (failed !== null) failures.push(`${what}: ${failed}`);
  }
  if (failures.length > 0) fail("reaping", failures.join("; "));
}

/** Removes a scratch channel's rows, and its stream, when a run left them more than an hour ago. */
export async function sweepStaleMail(): Promise<void> {
  const service = adminClient();
  const before = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const stale = await service
    .from("notice_channels")
    .select("channel, stream")
    .like("channel", likePrefix(SCRATCH_PREFIXES.underscore))
    .lt("created_at", before);
  const failed = problem(stale.error);
  if (failed !== null) fail("reading stale channels", failed);
  for (const row of stale.data ?? []) {
    await reapMailScratch({ stream: String(row.stream), channel: String(row.channel) });
  }
}
