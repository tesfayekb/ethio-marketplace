import { randomUUID } from "node:crypto";

import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asPerson, type RestCaller } from "./helpers/door-callers";
import {
  messagingReap,
  msgDeliver,
  msgFirst,
  msgNonce,
  msgObject,
  msgObjects,
  msgPayload,
  msgRead,
  msgScene,
  msgSend,
  msgText,
  reapMessaging,
} from "./helpers/messages-scene";
import { addAgent, openShop, reapShops, shopReap, type Shop } from "./helpers/shop-scene";
import { adminClient, type TestUser } from "./helpers/users";

/**
 * CURSOR STAGE 3 X2 — SHOPS WITH MEMBERS, ON SCRATCH ROWS (SHP-1..3): a scratch market with messages
 * and shops on, its seller's shop, agents added by their own join codes. The doors are called as each
 * person, the messages sent through the send route; `afterEach` takes the shop and the scene away.
 */

test.describe("SHOPS — an owner, agents and the buyers they answer (stage 3, x2)", () => {
  const reap = messagingReap();
  const shops = shopReap();

  test.afterEach(async () => {
    await reapShops(shops);
    await reapMessaging(reap);
  });

  /** The shop's conversations under one tab, as `caller` reads them. */
  async function tabOf(caller: RestCaller, shop: Shop, filter: string, what: string) {
    const answer = msgPayload(
      await caller.rpc("shop_conversations", { p_shop: shop.id, p_filter: filter }),
      what,
    );
    return msgObjects(answer["rows"], `${what}: the rows`);
  }

  async function readBy(person: TestUser, conversation: string, what: string) {
    return msgPayload(
      await (
        await asPerson(person)
      ).rpc("conversation_messages", {
        p_conversation: conversation,
        p_after_seq: 0,
        p_limit: 100,
      }),
      what,
    );
  }

  async function assigneeOf(conversation: string, what: string) {
    const read = await adminClient()
      .from("conversations")
      .select("assignee_id")
      .eq("id", conversation)
      .single();
    expect(read.error, `${what}: reading the conversation`).toBeNull();
    return read.data?.assignee_id ?? null;
  }

  test("SHP-1 an owner opens a shop and adds an agent by a join code", async () => {
    const scene = await msgScene(reap, 1);
    const shop = await openShop(shops, scene);
    const agent = await addAgent(reap, shops, shop);

    const members = msgObjects(
      msgPayload(await shop.owner.rpc("shop_members", { p_shop: shop.id }), "SHP-1")["rows"],
      "SHP-1: the members",
    );
    expect(
      members.map((row) => `${String(row["member"])}:${String(row["role"])}`),
      "SHP-1: the owner and the agent",
    ).toEqual([`${scene.seller.id}:owner`, `${agent.id}:agent`]);

    const mine = msgObjects(
      msgPayload(await (await asPerson(agent)).rpc("my_shops"), "SHP-1: the agent's shops")["rows"],
      "SHP-1: the agent's shops",
    );
    expect(mine, "SHP-1: the agent holds the shop as an agent").toMatchObject([
      { id: shop.id, role: "agent", state: "open" },
    ]);
    const codes = await adminClient().from("join_codes").select("user_id").eq("user_id", agent.id);
    expect(codes.error, "SHP-1: reading the codes").toBeNull();
    expect(codes.data, "SHP-1: the code ended with its use").toEqual([]);
  });

  test("SHP-2 the agent reads and answers a buyer and the buyer sees the shop's name alone", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const shop = await openShop(shops, scene);
    const agent = await addAgent(reap, shops, shop);

    const words = `Is it still there? ${msgNonce()}`;
    const first = await msgFirst(reap, request, scene, words);
    await msgDeliver(first.id);
    const agentRead = await readBy(agent, first.conversation, "SHP-2: the agent reads");
    expect(
      msgObjects(agentRead["messages"], "SHP-2: the agent's read"),
      "SHP-2: the agent reads the buyer's words",
    ).toMatchObject([{ mine: false, body: words }]);

    const reply = `Yes, come and see it ${msgNonce()}`;
    const sent = await msgSend(reap, request, agent, {
      conversation: first.conversation,
      client_id: randomUUID(),
      text: reply,
    });
    expect(sent.status, `SHP-2: the agent answers ${JSON.stringify(sent.body)}`).toBe(200);
    await msgDeliver((await msgRead(sent.body, "SHP-2")).id);

    const profiles = await adminClient()
      .from("profiles")
      .select("user_id, seller_alias")
      .in("user_id", [scene.seller.id, agent.id]);
    expect(profiles.error, "SHP-2: reading the public names").toBeNull();
    const alias = (person: string) =>
      msgText(
        profiles.data?.find((row) => row.user_id === person)?.seller_alias,
        "SHP-2: a public name",
      );

    const buyerRead = await readBy(scene.buyer, first.conversation, "SHP-2: the buyer reads");
    expect(
      msgObject(buyerRead["head"], "SHP-2: the head")["other_name"],
      "SHP-2: the buyer reads the shop's name",
    ).toBe(alias(scene.seller.id));
    const lines = msgObjects(buyerRead["messages"], "SHP-2: the buyer's read");
    expect(lines, "SHP-2: the answer reads as any of the shop's").toMatchObject([
      { mine: true, body: words },
      { mine: false, body: reply },
    ]);
    expect(Object.keys(lines[1] ?? {}), "SHP-2: no member is named to the buyer").not.toContain(
      "member",
    );
    const whole = JSON.stringify(buyerRead);
    expect(whole, "SHP-2: no id of the agent").not.toContain(agent.id);
    expect(whole, "SHP-2: no public name of the agent").not.toContain(alias(agent.id));
  });

  test("SHP-3 the first reply takes the conversation and a hand-on moves it", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const shop = await openShop(shops, scene);
    const first = await addAgent(reap, shops, shop);
    const second = await addAgent(reap, shops, shop);
    const opened = await msgFirst(reap, request, scene, `Is it still there? ${msgNonce()}`);
    await msgDeliver(opened.id);
    const conversation = opened.conversation;
    const holds = (rows: Record<string, unknown>[]) =>
      rows.some((row) => row["conversation"] === conversation);

    expect(await assigneeOf(conversation, "SHP-3"), "SHP-3: nobody has it yet").toBeNull();
    expect(
      holds(await tabOf(shop.owner, shop, "unassigned", "SHP-3: unassigned")),
      "SHP-3: it waits in the unassigned tab",
    ).toBe(true);

    const sent = await msgSend(reap, request, first, {
      conversation,
      client_id: randomUUID(),
      text: `Yes ${msgNonce()}`,
    });
    expect(sent.status, `SHP-3: the first reply ${JSON.stringify(sent.body)}`).toBe(200);
    expect(await assigneeOf(conversation, "SHP-3"), "SHP-3: the replier has it").toBe(first.id);
    const taker = await asPerson(first);
    expect(holds(await tabOf(taker, shop, "mine", "SHP-3: mine")), "SHP-3: in their tab").toBe(
      true,
    );

    doorAnswer(
      await taker.rpc("conversation_assign", {
        p_conversation: conversation,
        p_member: second.id,
      }),
      "SHP-3: the hand-on",
    );
    expect(await assigneeOf(conversation, "SHP-3"), "SHP-3: the other has it").toBe(second.id);
    expect(holds(await tabOf(taker, shop, "mine", "SHP-3: mine after")), "SHP-3: gone").toBe(false);
    expect(
      holds(await tabOf(await asPerson(second), shop, "mine", "SHP-3: theirs")),
      "SHP-3: in the other's tab",
    ).toBe(true);
  });
});
