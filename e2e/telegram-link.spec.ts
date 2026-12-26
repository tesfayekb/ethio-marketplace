import { createHash, randomBytes, randomUUID } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

import { E2E_TELEGRAM_WEBHOOK_SECRET } from "../src/server/telegram/stand-in";
import { expect, test } from "./fixtures";
import { asPerson } from "./helpers/door-callers";
import { msgPayload } from "./helpers/messages-scene";
import { freshMember } from "./helpers/screening-paths";
import { adminClient, type TestUser } from "./helpers/users";

/**
 * cursor-stage3-x3 (contracts 1 to 3) — A PERSON LINKS THE BOT, ON SCRATCH ACCOUNTS (TGL-1, TGL-3).
 *
 * The site's channel `telegram` ships off and no test turns it on (the brief's SEEDED GATES), so the
 * test plants the one-time code `telegram_link_start` would have made and the webhook takes it, by
 * the E2E build's stand-in secret. TGL-2, a message's notice leaving for the linked chat at once,
 * needs the channel on: it is the migration's proof line (file 2, proof (a) and (d)).
 */

/** A code of the shape the door makes: 32 characters of the provider's alphabet. */
const newCode = () => randomBytes(24).toString("base64url");
const newChat = () => 1_000_000_000 + (randomBytes(4).readUInt32BE(0) % 1_000_000_000);

test.describe("TELEGRAM — a person's link (stage 3, x3)", () => {
  const people: string[] = [];

  test.afterEach(async () => {
    const ids = people.splice(0);
    if (ids.length === 0) return;
    const db = adminClient();
    for (const table of ["telegram_links", "telegram_codes", "notices"] as const) {
      const gone = await db.from(table).delete().in("user_id", ids);
      if (gone.error) throw new Error(`[e2e:tgl] ${table}: ${gone.error.message}`);
    }
  });

  async function member(): Promise<TestUser> {
    const person = await freshMember();
    people.push(person.id);
    return person;
  }

  async function plantCode(person: TestUser, endsAt: Date): Promise<string> {
    const code = newCode();
    const planted = await adminClient()
      .from("telegram_codes")
      .insert({
        user_id: person.id,
        code_hash: createHash("sha256").update(`telegram:${code}`, "utf8").digest("hex"),
        ends_at: endsAt.toISOString(),
      });
    expect(planted.error, "planting the code").toBeNull();
    return code;
  }

  /** One private chat's text, as the provider sends it, signed with the stand-in's secret. */
  async function update(request: APIRequestContext, chat: number, text: string) {
    const response = await request.post("/api/public/telegram", {
      headers: { "X-Telegram-Bot-Api-Secret-Token": E2E_TELEGRAM_WEBHOOK_SECRET },
      data: {
        update_id: randomBytes(4).readUInt32BE(0),
        message: {
          chat: { id: chat, type: "private" },
          date: Math.floor(Date.now() / 1000),
          text,
        },
      },
    });
    expect(response.status(), "the webhook takes the update").toBe(200);
  }

  async function myTelegram(person: TestUser) {
    return msgPayload(await (await asPerson(person)).rpc("my_telegram"), "my_telegram");
  }

  test("TGL-1 a signed-in person links the bot: the webhook takes the code and the door says linked", async ({
    request,
  }) => {
    const person = await member();
    const caller = await asPerson(person);
    expect(await myTelegram(person), "TGL-1: not linked yet").toMatchObject({
      linked: false,
      since: null,
      open: false,
    });
    const started = await caller.rpc("telegram_link_start");
    expect(started.error, "TGL-1: the channel ships off").toContain("notOpen");

    const chat = newChat();
    const code = await plantCode(person, new Date(Date.now() + 10 * 60_000));
    await update(request, chat, `/start ${code}`);
    const linked = await myTelegram(person);
    expect(linked, "TGL-1: linked").toMatchObject({ linked: true });
    expect(typeof linked["since"], "TGL-1: since when").toBe("string");
    expect(JSON.stringify(linked), "TGL-1: the chat is never answered").not.toContain(String(chat));
  });

  test("TGL-3 unlinking ends the link and drops the row that waits for the chat", async () => {
    const person = await member();
    const db = adminClient();
    const link = await db.from("telegram_links").insert({ user_id: person.id, chat_id: newChat() });
    expect(link.error, "TGL-3: planting the link").toBeNull();
    const emitted = await db.rpc("notify_emit", {
      p_event: "listing.held",
      p_user: person.id,
      p_country: null,
      p_cause: `e2e-tgl3-${randomUUID()}`,
      p_facts: { listing: randomUUID() },
    });
    expect(emitted.error, "TGL-3: the notice").toBeNull();
    expect(emitted.data, "TGL-3: the notice was written").toBeTruthy();
    const row = await db
      .from("notice_outbox")
      .insert({ notice_id: String(emitted.data), channel: "telegram", user_id: person.id })
      .select("id")
      .single();
    expect(row.error, "TGL-3: the waiting row").toBeNull();

    const unlinked = msgPayload(
      await (await asPerson(person)).rpc("telegram_unlink"),
      "TGL-3: unlinking",
    );
    expect(unlinked, "TGL-3: it was linked").toMatchObject({ ok: true, was_linked: true });
    expect(await myTelegram(person), "TGL-3: no link").toMatchObject({ linked: false });
    const after = await db
      .from("notice_outbox")
      .select("state, last_failure")
      .eq("id", String(row.data?.id))
      .single();
    expect(after.error, "TGL-3: reading the row").toBeNull();
    expect(after.data, "TGL-3: the next one does not leave").toEqual({
      state: "skipped",
      last_failure: "unlinked",
    });
  });
});
