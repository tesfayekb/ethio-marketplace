import { randomUUID } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

import { expect, test } from "./fixtures";
import { asPerson, type RestCaller } from "./helpers/door-callers";
import { doorAnswer } from "./helpers/door-answer";
import {
  messagingReap,
  msgDeliver,
  msgFirst,
  msgNonce,
  msgOpenings,
  msgScene,
  msgSend,
  reapMessaging,
  type MessagingReap,
  type MsgScene,
} from "./helpers/messages-scene";
import { scratchFreshSeller } from "./helpers/screening-paths";
import { addAgent, joinCode, openShop, reapShops, shopReap } from "./helpers/shop-scene";
import { adminClient, type TestUser } from "./helpers/users";

/**
 * CURSOR STAGE 3 X2 — WHAT A SHOP'S ROLES DO NOT OPEN, ON SCRATCH ROWS (SHN-1..4). Each refusal is
 * read in the call's error (these are shell doors, door-answer.ts) and followed by a read that proves
 * nothing was written.
 */

test.describe("SHOPS — refusals: a removed member, an agent, another shop, the staff's doors (stage 3, x2)", () => {
  const reap = messagingReap();
  const shops = shopReap();

  test.afterEach(async () => {
    await reapShops(shops);
    await reapMessaging(reap);
  });

  async function refused(
    caller: RestCaller,
    door: string,
    args: Record<string, unknown>,
    code: string,
    what: string,
  ) {
    const call = await caller.rpc(door, args);
    expect(call.data, `${what}: a refusal carries no answer`).toBeNull();
    expect(call.error, `${what}: refused ${code}`).toContain(code);
  }

  async function messagesIn(conversation: string, what: string) {
    const read = await adminClient()
      .from("messages")
      .select("id")
      .eq("conversation_id", conversation);
    expect(read.error, `${what}: counting the messages`).toBeNull();
    return (read.data ?? []).length;
  }

  async function membersOf(shop: string, what: string) {
    const read = await adminClient()
      .from("shop_people")
      .select("user_id, role")
      .eq("shop_id", shop);
    expect(read.error, `${what}: reading the members`).toBeNull();
    return (read.data ?? []).map((row) => `${row.user_id}:${row.role}`).sort();
  }

  /** A shop on a scene with one agent and one buyer's delivered message. */
  async function staffed(reapOf: MessagingReap, request: APIRequestContext) {
    const scene: MsgScene = await msgScene(reapOf, 1);
    const shop = await openShop(shops, scene);
    const agent: TestUser = await addAgent(reapOf, shops, shop);
    const first = await msgFirst(reapOf, request, scene, `Is it still there? ${msgNonce()}`);
    await msgDeliver(first.id);
    return { scene, shop, agent, conversation: first.conversation };
  }

  test("SHN-1 a removed member is refused on the next call", async ({ request }) => {
    const { shop, agent, conversation } = await staffed(reap, request);
    const caller = await asPerson(agent);
    // the positive control: a member reads the shop's conversations
    const before = await caller.rpc("shop_conversations", { p_shop: shop.id, p_filter: "all" });
    expect(before.error, "SHN-1: a member reads").toBeNull();

    doorAnswer(
      await shop.owner.rpc("shop_member_remove", { p_shop: shop.id, p_member: agent.id }),
      "SHN-1: removing",
    );
    const count = await messagesIn(conversation, "SHN-1");
    await refused(
      caller,
      "shop_conversations",
      { p_shop: shop.id, p_filter: "all" },
      "shopNotFound",
      "SHN-1: the shop",
    );
    await refused(
      caller,
      "conversation_messages",
      { p_conversation: conversation, p_after_seq: 0, p_limit: 20 },
      "conversationNotFound",
      "SHN-1: the conversation",
    );
    const sent = await msgSend(reap, request, agent, {
      conversation,
      client_id: randomUUID(),
      text: `Still here ${msgNonce()}`,
    });
    expect(sent, "SHN-1: a send").toEqual({
      status: 404,
      body: { error: "conversationNotFound" },
    });
    expect(await messagesIn(conversation, "SHN-1"), "SHN-1: nothing stored").toBe(count);
  });

  test("SHN-2 an agent is refused the members' doors", async ({ request }) => {
    const { scene, shop, agent } = await staffed(reap, request);
    const stranger = await scratchFreshSeller(reap.screening);
    reap.people.push(stranger.id);
    shops.people.push(stranger.id);
    const code = await joinCode(stranger);
    const members = await membersOf(shop.id, "SHN-2");
    const caller = await asPerson(agent);

    await refused(
      caller,
      "shop_member_add",
      { p_shop: shop.id, p_code: code, p_role: "agent" },
      "permissionDenied",
      "SHN-2: adding",
    );
    await refused(
      caller,
      "shop_member_remove",
      { p_shop: shop.id, p_member: scene.seller.id },
      "permissionDenied",
      "SHN-2: removing",
    );
    await refused(
      caller,
      "shop_member_role_set",
      { p_shop: shop.id, p_member: agent.id, p_role: "manager" },
      "permissionDenied",
      "SHN-2: a role",
    );
    await refused(
      caller,
      "shop_state_set",
      { p_shop: shop.id, p_open: false },
      "permissionDenied",
      "SHN-2: closing",
    );

    expect(await membersOf(shop.id, "SHN-2"), "SHN-2: the members stand").toEqual(members);
    const state = await adminClient().from("shops").select("state").eq("id", shop.id).single();
    expect(state.error, "SHN-2: reading the shop").toBeNull();
    expect(state.data?.state, "SHN-2: the shop is still open").toBe("open");
    const held = await adminClient()
      .from("join_codes")
      .select("user_id")
      .eq("user_id", stranger.id);
    expect(held.error, "SHN-2: reading the code").toBeNull();
    expect(held.data, "SHN-2: the code was not spent").toHaveLength(1);
  });

  test("SHN-3 a member of one shop is refused another's conversation", async ({ request }) => {
    const one = await staffed(reap, request);
    const other = await staffed(reap, request);
    const caller = await asPerson(one.agent);
    const count = await messagesIn(other.conversation, "SHN-3");

    await refused(
      caller,
      "conversation_messages",
      { p_conversation: other.conversation, p_after_seq: 0, p_limit: 20 },
      "conversationNotFound",
      "SHN-3: reading",
    );
    await refused(
      caller,
      "conversation_assign",
      { p_conversation: other.conversation, p_member: one.agent.id },
      "conversationNotFound",
      "SHN-3: taking",
    );
    await refused(
      caller,
      "shop_conversations",
      { p_shop: other.shop.id, p_filter: "all" },
      "shopNotFound",
      "SHN-3: the other shop",
    );
    const sent = await msgSend(reap, request, one.agent, {
      conversation: other.conversation,
      client_id: randomUUID(),
      text: `Hello ${msgNonce()}`,
    });
    expect(sent, "SHN-3: a send").toEqual({
      status: 404,
      body: { error: "conversationNotFound" },
    });
    expect(await messagesIn(other.conversation, "SHN-3"), "SHN-3: nothing stored").toBe(count);
  });

  test(
    "SEC3-B1 a shop's two-step is the session's: a password session is refused, a verified one passes, and no factor is named apart",
    {
      tag: "@private-identity",
    },
    async () => {
      const scene: MsgScene = await msgScene(reap, 1);
      const shop = await openShop(shops, scene);
      const stranger = await scratchFreshSeller(reap.screening);
      reap.people.push(stranger.id);
      shops.people.push(stranger.id);
      const code = await joinCode(stranger);
      const members = await membersOf(shop.id, "SEC3-B1");
      const add = { p_shop: shop.id, p_code: code, p_role: "agent" };

      // A verified factor, and a session that did not use it.
      const password = await asPerson(scene.seller, { fresh: true });
      const atSession = await password.rpc("shop_member_add", add);
      expect(atSession.data, "SEC3-B1: a refusal carries no answer").toBeNull();
      expect(atSession.error, "SEC3-B1: the session's level").toMatch(/^twoStepRequired:session/);

      // The same owner at the second level reads the members' door.
      const ready = await shop.owner.rpc("shop_activity", { p_shop: shop.id });
      expect(ready.error, "SEC3-B1: a verified session reads the activity").toBeNull();

      // No verified factor at all.
      const factors = await adminClient().auth.admin.mfa.listFactors({ userId: scene.seller.id });
      expect(factors.error, "SEC3-B1: reading the factors").toBeNull();
      for (const factor of factors.data?.factors ?? []) {
        const gone = await adminClient().auth.admin.mfa.deleteFactor({
          userId: scene.seller.id,
          id: factor.id,
        });
        expect(gone.error, "SEC3-B1: taking the factor away").toBeNull();
      }
      const bare = await asPerson(scene.seller, { fresh: true });
      const atNone = await bare.rpc("shop_member_add", add);
      expect(atNone.data, "SEC3-B1: a refusal carries no answer").toBeNull();
      expect(atNone.error, "SEC3-B1: no factor").toMatch(/^twoStepRequired(?!:)/);

      expect(await membersOf(shop.id, "SEC3-B1"), "SEC3-B1: nobody was added").toEqual(members);
      const held = await adminClient()
        .from("join_codes")
        .select("user_id")
        .eq("user_id", stranger.id);
      expect(held.error, "SEC3-B1: reading the code").toBeNull();
      expect(held.data, "SEC3-B1: the code was not spent").toHaveLength(1);
    },
  );

  test("SHN-4 no shop role opens a staff door", async ({ request }) => {
    const { shop, agent, conversation } = await staffed(reap, request);
    const reason = "A scratch reason for the test";
    for (const [who, caller] of [
      ["the owner", shop.owner],
      ["the agent", await asPerson(agent)],
    ] as const) {
      await refused(caller, "admin_conversations", {}, "permissionDenied", `SHN-4 ${who}: list`);
      await refused(
        caller,
        "admin_conversation_open",
        { p_conversation: conversation, p_reason: reason },
        "permissionDenied",
        `SHN-4 ${who}: open`,
      );
      await refused(
        caller,
        "admin_cases",
        { p_desk: "support" },
        "permissionDenied",
        `SHN-4 ${who}: the desk`,
      );
    }
    expect(await msgOpenings(conversation, "SHN-4"), "SHN-4: nothing logged").toEqual([]);
  });
});
