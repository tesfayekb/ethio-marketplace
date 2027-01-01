import { randomInt, randomUUID } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

import { expect } from "../fixtures";
import { seedScratchChain } from "./locations";
import { writeMarketFeature } from "./market-features";
import { SCRATCH_PREFIXES } from "./scratch";
import { cleanAnswer, flagAnswer, runWorkerOn } from "./screening-judge";
import {
  reapScreening,
  scratchFreshSeller,
  scratchMarket,
  screeningReap,
  seedAd,
  type ScreeningReap,
} from "./screening-paths";
import { passwordGrant } from "./session";
import { adminClient, type TestUser } from "./users";

/**
 * CURSOR STAGE 3 X1 — THE SCRATCH SCENE OF A MESSAGING TEST, MADE ONE WAY (K1).
 *
 * `messages-safety.spec.ts` (the ladder, the block, the end, the report), `messages-seller-tools.spec.ts`
 * (Away, saved replies, Seen, the public questions) and the judged outcomes of `messages-judge.spec.ts`
 * each need the same things: a scratch market open for messages, a place in it, a seller, a buyer, live
 * ads of the seller's, the send route called as a browser's client calls it, a stored message read back,
 * and everything taken away after the test. This file holds them, and nothing else.
 *
 * Every row made here is a scratch row of a scratch market or of a fresh scratch account. `reapMessaging`
 * takes away, in this order: the cases, limits and strikes of the test's people (`standing_*`,
 * `staff_cases`: a person's rows no market removal reaches), the seller tools and saved replies, then the
 * screening reap (the ads, the market with its conversations and messages, the places) — and last proves
 * that no verdict of a message or a question the test made is left (INC-1674: a verdict names no ad, so
 * the delete of its item takes it, `screening_verdicts_gone`). A step that fails throws naming itself.
 */

/** What a messaging test collects: the screening reap, the people, and the items whose verdicts must go. */
export type MessagingReap = {
  screening: ScreeningReap;
  people: string[];
  messages: string[];
  questions: string[];
};

export function messagingReap(): MessagingReap {
  return { screening: screeningReap(), people: [], messages: [], questions: [] };
}

export type MsgRow = Record<string, unknown>;

/**
 * The judge's answer for a message with nothing wrong in it: no code and risk 0 — under the second pass's
 * mark, so the first judge's answer decides and the message is a pass (the ad's clean answer, risk 0.2, is
 * over the mark: it goes to the second judge, which ends a message with a refusal that has no code).
 */
export const msgClean = () => cleanAnswer({ risk: 0 });

const isObject = (value: unknown): value is MsgRow =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** `value` as an object, or a thrown error naming `what`. */
export function msgObject(value: unknown, what: string): MsgRow {
  if (!isObject(value))
    throw new Error(`[e2e:msg] ${what}: not an object: ${JSON.stringify(value)}`);
  return value;
}

/** `value` as a list of objects, or a thrown error naming `what`. */
export function msgObjects(value: unknown, what: string): MsgRow[] {
  if (!Array.isArray(value))
    throw new Error(`[e2e:msg] ${what}: not a list: ${JSON.stringify(value)}`);
  return value.map((item) => msgObject(item, what));
}

/** `value` as a non-empty text, or a thrown error naming `what`. */
export function msgText(value: unknown, what: string): string {
  if (typeof value !== "string" || value === "")
    throw new Error(`[e2e:msg] ${what}: not a text: ${JSON.stringify(value)}`);
  return value;
}

/** A door's answer when it said yes, read whole (no error, and the payload is an object). */
export function msgPayload(call: { data: unknown; error: string | null }, what: string): MsgRow {
  if (call.error !== null) throw new Error(`[e2e:msg] ${what}: refused: ${call.error}`);
  return msgObject(call.data, what);
}

export type MsgScene = {
  market: Awaited<ReturnType<typeof scratchMarket>>;
  seller: Awaited<ReturnType<typeof scratchFreshSeller>>;
  buyer: Awaited<ReturnType<typeof scratchFreshSeller>>;
  /** The public ids of the seller's live ads. */
  ads: string[];
};

/**
 * A scratch market open for messages, a place in it, a seller and a buyer (fresh accounts, each with the
 * public name the gate asks of a sender, DEC-669) and `ads` live ads of the seller's, homed in the market.
 */
export async function msgScene(reap: MessagingReap, ads: number): Promise<MsgScene> {
  const market = await scratchMarket();
  reap.screening.markets.push(market);
  await writeMarketFeature(market.code, "messages", true);
  const seller = await scratchFreshSeller(reap.screening);
  const buyer = await scratchFreshSeller(reap.screening);
  reap.people.push(seller.id, buyer.id);
  const chain = await seedScratchChain(market.code);
  reap.screening.regions.push(String(chain.region.slug));
  const placed = { ...seller, cityId: String(chain.city.id) };
  const listed: string[] = [];
  for (let index = 0; index < ads; index += 1) {
    const id = await seedAd(reap.screening, placed, "active", { home_country_code: market.code });
    const read = await adminClient().from("listings").select("public_id").eq("id", id).single();
    expect(read.error, "reading the ad's public id").toBeNull();
    listed.push(msgText(read.data?.public_id, "the ad's public id"));
  }
  return { market, seller, buyer, ads: listed };
}

/** POST the send route as `person`, the way a browser's client does: a bearer and a JSON body. */
export async function msgSend(
  reap: MessagingReap,
  request: APIRequestContext,
  person: TestUser,
  body: MsgRow,
) {
  const token = (await passwordGrant(person.email, person.password)).access_token;
  const response = await request.post("/api/messages/send", {
    headers: { Authorization: `Bearer ${token}` },
    data: body,
  });
  const answer = msgObject(await response.json(), "the send route's answer");
  const message = answer["message"];
  if (typeof message === "string") reap.messages.push(message);
  return { status: response.status(), body: answer };
}

/** The first message of a buyer about an ad, a fresh `client_id` each time: the conversation's id and the message's. */
export async function msgFirst(
  reap: MessagingReap,
  request: APIRequestContext,
  scene: MsgScene,
  words: string,
) {
  const sent = await msgSend(reap, request, scene.buyer, {
    listing: scene.ads[0],
    client_id: randomUUID(),
    text: words,
  });
  expect(sent.status, `the first message ${JSON.stringify(sent.body)}`).toBe(200);
  return msgRead(sent.body, "the first message");
}

/** A message the route stored, read back by the conversation and the seq the route answered. */
export async function msgRead(answer: MsgRow, what: string) {
  const conversation = msgText(answer["conversation"], `${what}: the conversation`);
  const seq = answer["seq"];
  expect(typeof seq, `${what}: the seq`).toBe("number");
  const read = await adminClient()
    .from("messages")
    .select("id, state, judged_at, hidden_code, delivered_at, seq, sender_id")
    .eq("conversation_id", conversation)
    .eq("seq", Number(seq))
    .single();
  expect(read.error, `${what}: reading the stored message`).toBeNull();
  return { conversation, id: msgText(read.data?.id, `${what}: the message`), row: read.data };
}

/** The stored row of a message, read again (its state and the judge's marks as they are now). */
export async function msgNow(message: string, what: string) {
  const read = await adminClient()
    .from("messages")
    .select("id, state, judged_at, hidden_code, delivered_at, seq")
    .eq("id", message)
    .single();
  expect(read.error, `${what}: reading the stored message`).toBeNull();
  return read.data;
}

/**
 * What the judge writes for a message it let through, written on the scratch row itself: the state and the
 * time. A pass needs a market pass mark the site's closed band allows only on a lane that carries the seed
 * (messages-judge.spec.ts, A PASS NEEDS THE LANE SEED), so a test that needs a delivered message as its
 * starting point writes the judge's own result, never a verdict.
 */
export async function msgDeliver(message: string): Promise<void> {
  const written = await adminClient()
    .from("messages")
    .update({ state: "delivered", delivered_at: new Date().toISOString() })
    .eq("id", message);
  expect(written.error, "marking a scratch message delivered").toBeNull();
}

/**
 * A person's decision on a scratch message or question: a verdict row of the item's present content, as the
 * staff's decide door writes one (pass `person`). The next worker run of the item's job finds it and goes
 * straight to the apply door with no judge call (a verdict by a person is never judged twice), so the item
 * moves by the door's own law — a question passes, a pair publishes — on a backend whose pass marks ship
 * closed too. Written after the item's last change: a verdict names the content's fingerprint.
 */
export async function msgDecide(
  kind: "message" | "question",
  item: string,
  decision: "pass" | "refuse",
  code?: string,
): Promise<void> {
  const db = adminClient();
  const read = await db.rpc("screening_fingerprint", { p_kind: kind, p_item: item });
  if (read.error || typeof read.data !== "string")
    throw new Error(
      `[e2e:msg] the ${kind}'s fingerprint: ${read.error?.message ?? "no fingerprint"}`,
    );
  const planted = await db.from("screening_verdicts").insert({
    item_kind: kind,
    item_id: item,
    pass: "person",
    fingerprint: read.data,
    decision,
    rules_version: `${SCRATCH_PREFIXES.dash}msg`,
    risk: decision === "pass" ? 0 : 1,
    ...(decision === "refuse" && code !== undefined
      ? {
          codes: [{ code, box: "description", evidence: SCRATCH_PREFIXES.stem }],
        }
      : {}),
  });
  expect(planted.error, `planting a person's ${decision} on the ${kind}`).toBeNull();
}

/**
 * A message the judge hides under `code`: ONE run of the worker on the message's job (`runWorkerOn`, which
 * puts the job first in line and ends a stranded claim's lease: `jobFirst`), the judges answering with a flagged
 * answer. The run must have asked a judge (`calls`), and the message must be hidden under the code; a run
 * that leaves it otherwise fails with the worker's log. No second try and no planted verdict (INC-1678).
 */
export async function msgJudgeHide(item: string, code: string, what: string): Promise<void> {
  // The job as the run found it: a failure carries it with the worker's log (the row's state, stage, tries,
  // lease, `run_after` and claim source say whether the claim could reach it).
  const found = JSON.stringify(await msgRows([item]));
  const run = await runWorkerOn(item, () => flagAnswer(code, "description"));
  const read = `${JSON.stringify(run.logs)} found ${found}`;
  expect(run.result.outcome, `${what}: the judge run ${read}`).toBe("ok");
  expect(run.calls.length, `${what}: the run asked a judge ${read}`).toBeGreaterThan(0);
  const row = await msgNow(item, what);
  expect(row, `${what}: the judge hid it ${read}`).toMatchObject({
    state: "hidden",
    hidden_code: code,
  });
}

/**
 * The random part of a scratch message's text, LETTERS ONLY (BER-2). A run of random hex can be all digits,
 * or digits and letters mixed in one token: the rules module reads a run of seven or more digits as a phone
 * number (hidden while a strike lasts) and a mixed token beside a secret-code word as a code offered
 * (src/server/messages/rules.ts: `holdsContact`, `checkMessage`; cited only), so a text with hex in it can
 * come back changed or refused by chance. Letters alone are read as neither.
 */
export function msgNonce(length = 8): string {
  return Array.from({ length }, () => String.fromCharCode(randomInt(97, 123))).join("");
}

/** The verdicts a message holds (its decision and its codes), oldest first. */
export async function msgVerdicts(item: string, what: string) {
  const read = await adminClient()
    .from("screening_verdicts")
    .select("id, decision, pass, codes, language, rules_version")
    .eq("item_id", item)
    .order("created_at", { ascending: true });
  expect(read.error, `${what}: reading the verdicts`).toBeNull();
  return read.data ?? [];
}

/**
 * The verdict `message_fallback` reads for a message, READ and never written (INC-1685): among the verdicts
 * that name a language on the sender's messages of the conversation (`sent`, the message itself among them),
 * the message's own first, else the newest; ties by newest time, then by id, as the fallback orders them
 * (migration 20261220100000, step 2; cited only). Its language and rules version are what the proof must be
 * planted under: on a lane-seeded backend the at-once judge already gave the message its own verdict, under
 * the code's rules version; on staging it has none, so the sender's earlier one under the worker's is read.
 * `null` when no verdict of the sender names a language.
 */
export async function msgFallbackRead(message: string, sent: readonly string[], what: string) {
  const read = await adminClient()
    .from("screening_verdicts")
    .select("id, item_id, created_at, language, rules_version")
    .eq("item_kind", "message")
    .in("item_id", [...sent])
    .not("language", "is", null)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });
  expect(read.error, `${what}: reading the verdict the fallback reads`).toBeNull();
  const rows = read.data ?? [];
  // the database's order is the fallback's own; the message's own verdict, when it has one, comes first
  return rows.find((row) => row.item_id === message) ?? rows[0] ?? null;
}

/**
 * What the worker and the fallback decide on, READ and never written: for each message its state and times,
 * its job's state, stage, tries, lease, `run_after` and claim source, and its verdicts' language, rules
 * version, pass and time. A failing assertion carries it, so the log names the row that held the answer back
 * instead of a guess (INC-1678, MSJ-3). The reads' own errors are part of the answer.
 */
export async function msgRows(items: readonly string[]) {
  const db = adminClient();
  const [messages, jobs, verdicts] = await Promise.all([
    db
      .from("messages")
      .select("id, seq, sender_id, state, judged_at, delivered_at, hidden_code")
      .in("id", [...items])
      .order("seq", { ascending: true }),
    db
      .from("screening_jobs")
      .select(
        "item_id, state, stage, tries, outcome, lease_until, run_after, claim_source, applied_at",
      )
      .eq("item_kind", "message")
      .in("item_id", [...items])
      .order("created_at", { ascending: true }),
    db
      .from("screening_verdicts")
      .select("item_id, created_at, language, rules_version, pass, decision, tier")
      .eq("item_kind", "message")
      .in("item_id", [...items])
      .order("created_at", { ascending: true }),
  ]);
  return {
    now: new Date().toISOString(),
    messages: messages.error ? messages.error.message : messages.data,
    jobs: jobs.error ? jobs.error.message : jobs.data,
    verdicts: verdicts.error ? verdicts.error.message : verdicts.data,
  };
}

/**
 * `msgRows` plus what `message_fallback` reads beside them (read only): the market's two trust numbers, the
 * sender's account age and messaging-track strikes, the market's test runs, and for each language and rules
 * version a verdict of the sender's carries, whether the proof holds for it (`screening_language_proven`).
 */
export async function msgFallbackReading(
  items: readonly string[],
  sender: string,
  country: string,
) {
  const db = adminClient();
  const rows = await msgRows(items);
  const pairs = new Map<string, { language: string; rules: string }>();
  if (Array.isArray(rows.verdicts)) {
    for (const verdict of rows.verdicts) {
      if (verdict.language !== null) {
        pairs.set(`${verdict.language}|${verdict.rules_version}`, {
          language: verdict.language,
          rules: verdict.rules_version,
        });
      }
    }
  }
  const proofs = await Promise.all(
    [...pairs.entries()].map(async ([pair, { language, rules }]) => {
      const proven = await db.rpc("screening_language_proven", {
        p_language: language,
        p_country: country,
        p_rules_version: rules,
      });
      return [pair, proven.error ? proven.error.message : proven.data] as const;
    }),
  );
  const [days, count, profile, standing, runs] = await Promise.all([
    db.rpc("screening_dial", { p_dial: "message_trust_days", p_country: country }),
    db.rpc("screening_dial", { p_dial: "message_trust_count", p_country: country }),
    db.from("profiles").select("created_at").eq("user_id", sender).maybeSingle(),
    db.rpc("standing_state", { p_person: sender }),
    db
      .from("screening_test_runs")
      .select("kind, lang_code, rules_version, state, finished_at")
      .eq("country_code", country)
      .order("finished_at", { ascending: true }),
  ]);
  return {
    ...rows,
    proven: Object.fromEntries(proofs),
    trustDays: days.error ? days.error.message : days.data,
    trustCount: count.error ? count.error.message : count.data,
    senderCreatedAt: profile.error ? profile.error.message : (profile.data?.created_at ?? null),
    standing: standing.error ? standing.error.message : standing.data,
    runs: runs.error ? runs.error.message : runs.data,
  };
}

/** The persons' notices of `event`, newest last. */
export async function msgNotices(person: string, event: string, what: string) {
  const read = await adminClient()
    .from("notices")
    .select("id, facts, created_at")
    .eq("user_id", person)
    .eq("event", event)
    .order("created_at", { ascending: true });
  expect(read.error, `${what}: reading the notices`).toBeNull();
  return read.data ?? [];
}

/**
 * Takes away everything a messaging test made, then proves no verdict of its messages or questions is left.
 * Called by every test's `afterEach`.
 */
export async function reapMessaging(reap: MessagingReap): Promise<void> {
  await reapStanding(reap.people.splice(0));
  await reapScreening(reap.screening);
  await msgNoVerdicts([...reap.messages.splice(0), ...reap.questions.splice(0)]);
}

/**
 * Takes away the rows that name a person and no market: the person's cases and reports, limits, strikes,
 * saved replies, seller tools, notices and messaging settings. A scratch account's removal at the run's end would cascade them
 * too; a test that made one removes it itself (J3).
 */
export async function reapStanding(people: readonly string[]): Promise<void> {
  if (people.length === 0) return;
  const db = adminClient();
  const fail = (step: string, message: string): never => {
    throw new Error(`[e2e:msg] taking away the test's rows failed at ${step}: ${message}`);
  };
  const cases = await db.from("staff_cases").delete().in("person_id", people);
  if (cases.error) fail("the cases", cases.error.message);
  const reported = await db.from("staff_cases").delete().in("reporter_id", people);
  if (reported.error) fail("the reports", reported.error.message);
  const limits = await db.from("standing_limits").delete().in("person_id", people);
  if (limits.error) fail("the limits", limits.error.message);
  const strikes = await db.from("standing_strikes").delete().in("person_id", people);
  if (strikes.error) fail("the strikes", strikes.error.message);
  const replies = await db.from("saved_replies").delete().in("user_id", people);
  if (replies.error) fail("the saved replies", replies.error.message);
  const tools = await db.from("seller_tools").delete().in("user_id", people);
  if (tools.error) fail("the seller tools", tools.error.message);
  const notices = await db.from("notices").delete().in("user_id", people);
  if (notices.error) fail("the notices", notices.error.message);
  const prefs = await db.from("messaging_prefs").delete().in("user_id", people);
  if (prefs.error) fail("the messaging settings", prefs.error.message);
}

/** The rows the reading door wrote for one conversation, oldest first. */
export async function msgOpenings(conversation: string, what: string) {
  const read = await adminClient()
    .from("conversation_openings")
    .select("staff_id, case_id, reason")
    .eq("conversation_id", conversation)
    .order("created_at", { ascending: true });
  expect(read.error, `${what}: reading the openings`).toBeNull();
  return read.data ?? [];
}

/** The openings' log outlives its conversation, so a test that opened one takes its rows (J3). */
export async function reapOpenings(conversations: readonly string[]): Promise<void> {
  if (conversations.length === 0) return;
  const gone = await adminClient()
    .from("conversation_openings")
    .delete()
    .in("conversation_id", conversations);
  if (gone.error) throw new Error(`[e2e:msg] taking away the openings: ${gone.error.message}`);
}

/** Throws when a verdict of any of `items` (messages or questions already deleted) is still stored. */
export async function msgNoVerdicts(items: readonly string[]): Promise<void> {
  if (items.length === 0) return;
  const left = await adminClient().from("screening_verdicts").select("id").in("item_id", items);
  if (left.error)
    throw new Error(`[e2e:msg] reading the verdicts left failed: ${left.error.message}`);
  if ((left.data ?? []).length > 0)
    throw new Error(
      `[e2e:msg] taking away the test's rows left ${left.data?.length} verdict(s) of its items`,
    );
}
