import { createHash, randomBytes } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

import { E2E_TELEGRAM_WEBHOOK_SECRET } from "../src/server/telegram/stand-in";
import { expect, test } from "./fixtures";
import { asAnonymous, asPerson } from "./helpers/door-callers";
import { msgPayload } from "./helpers/messages-scene";
import { freshMember } from "./helpers/screening-paths";
import { adminClient, type TestUser } from "./helpers/users";

/**
 * cursor-stage3-x3 (contracts 1 and 2) — WHO MAY NOT LINK, AND WHAT ANOTHER PERSON'S DOORS SAY
 * (TGD-1, TGD-2). Codes are planted as `telegram_link_start` would store them; the webhook takes
 * them by the E2E build's stand-in secret.
 */

const newCode = () => randomBytes(24).toString("base64url");
const newChat = () => 1_000_000_000 + (randomBytes(4).readUInt32BE(0) % 1_000_000_000);

test.describe("TELEGRAM — what links nobody (stage 3, x3)", () => {
  const people: string[] = [];

  test.afterEach(async () => {
    const ids = people.splice(0);
    if (ids.length === 0) return;
    const db = adminClient();
    for (const table of ["telegram_links", "telegram_codes"] as const) {
      const gone = await db.from(table).delete().in("user_id", ids);
      if (gone.error) throw new Error(`[e2e:tgd] ${table}: ${gone.error.message}`);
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

  async function start(request: APIRequestContext, chat: number, code: string) {
    const response = await request.post("/api/public/telegram", {
      headers: { "X-Telegram-Bot-Api-Secret-Token": E2E_TELEGRAM_WEBHOOK_SECRET },
      data: {
        update_id: randomBytes(4).readUInt32BE(0),
        message: {
          chat: { id: chat, type: "private" },
          date: Math.floor(Date.now() / 1000),
          text: `/start ${code}`,
        },
      },
    });
    expect(response.status(), "the webhook answers the same").toBe(200);
  }

  async function chatsOf(person: TestUser): Promise<number[]> {
    const read = await adminClient()
      .from("telegram_links")
      .select("chat_id")
      .eq("user_id", person.id);
    expect(read.error, "reading the link").toBeNull();
    return (read.data ?? []).map((row) => Number(row.chat_id));
  }

  async function linkedChat(chat: number): Promise<number> {
    const read = await adminClient()
      .from("telegram_links")
      .select("user_id", { count: "exact", head: true })
      .eq("chat_id", chat);
    expect(read.error, "reading the chat").toBeNull();
    return read.count ?? -1;
  }

  test("TGD-1 a used, an ended and an invented code each link nobody", async ({ request }) => {
    const person = await member();
    const invented = newChat();
    await start(request, invented, newCode());
    expect(await linkedChat(invented), "TGD-1: an invented code").toBe(0);

    const ended = newChat();
    await start(request, ended, await plantCode(person, new Date(Date.now() - 60_000)));
    expect(await linkedChat(ended), "TGD-1: an ended code").toBe(0);
    expect(await chatsOf(person), "TGD-1: no link").toEqual([]);

    await adminClient().from("telegram_codes").delete().eq("user_id", person.id);
    const code = await plantCode(person, new Date(Date.now() + 10 * 60_000));
    const first = newChat();
    await start(request, first, code);
    expect(await chatsOf(person), "TGD-1: the code links once").toEqual([first]);
    const second = newChat();
    await start(request, second, code);
    expect(await linkedChat(second), "TGD-1: a used code").toBe(0);
    expect(await chatsOf(person), "TGD-1: the first chat stands").toEqual([first]);
  });

  test("TGD-2 one person's doors answer nothing of another's link", async () => {
    const owner = await member();
    const other = await member();
    const chat = newChat();
    const link = await adminClient()
      .from("telegram_links")
      .insert({ user_id: owner.id, chat_id: chat });
    expect(link.error, "TGD-2: planting the link").toBeNull();

    const caller = await asPerson(other);
    const mine = msgPayload(await caller.rpc("my_telegram"), "TGD-2: my_telegram");
    expect(mine, "TGD-2: theirs says nothing of it").toMatchObject({ linked: false, since: null });
    expect(
      msgPayload(await caller.rpc("telegram_unlink"), "TGD-2: unlinking"),
      "TGD-2: nothing to end",
    ).toMatchObject({ ok: true, was_linked: false });
    const rows = await caller.rest("telegram_links?select=chat_id");
    expect(rows.error, "TGD-2: the table is closed").not.toBeNull();
    const anonymous = await asAnonymous();
    expect((await anonymous.rpc("my_telegram")).error, "TGD-2: a visitor").not.toBeNull();
    expect(await chatsOf(owner), "TGD-2: the link stands").toEqual([chat]);
  });
});
