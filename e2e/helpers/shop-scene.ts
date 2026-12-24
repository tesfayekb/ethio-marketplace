import { expect } from "../fixtures";
import { doorAnswer } from "./door-answer";
import { asPerson } from "./door-callers";
import { writeMarketFeature } from "./market-features";
import { msgText, type MessagingReap, type MsgScene } from "./messages-scene";
import { scratchFreshSeller } from "./screening-paths";
import { asStaff } from "./staff-factor";
import { adminClient, type TestUser } from "./users";

/**
 * CURSOR STAGE 3 X2 — A SHOP ON THE MESSAGING SCENE, MADE ONE WAY (K1), for `shops.spec.ts` and
 * `shops-deny.spec.ts`. The scene's seller opens the shop in the scene's scratch market (the market's
 * `shops` feature on, the seller's home there, a verified authenticator: the members' doors ask it);
 * an agent is a fresh account that makes its own join code. `reapShops` takes away what the market's
 * removal would not: the shops (their people and activity go with them), the codes, and the owners'
 * home country, set back before the scratch market goes.
 */

/** A shop's owner, signed in with the second factor, and the shop's id. */
export type Shop = { id: string; owner: Awaited<ReturnType<typeof asStaff>> };

export type ShopReap = { owners: string[]; people: string[] };

export function shopReap(): ShopReap {
  return { owners: [], people: [] };
}

async function homeOf(person: string, country: string): Promise<void> {
  const db = adminClient();
  for (const table of ["user_directory", "profiles"] as const) {
    const written = await db
      .from(table)
      .update({ home_country_code: country })
      .eq("user_id", person);
    if (written.error) throw new Error(`[e2e:shop] the ${table} home: ${written.error.message}`);
  }
}

/** The scene's seller opens a shop in the scene's market. */
export async function openShop(shops: ShopReap, scene: MsgScene): Promise<Shop> {
  await writeMarketFeature(scene.market.code, "shops", true);
  shops.owners.push(scene.seller.id);
  await homeOf(scene.seller.id, scene.market.code);
  const owner = await asStaff(scene.seller);
  const opened = doorAnswer(await owner.rpc("shop_open"), "opening the shop");
  return { id: msgText(opened["shop"], "the shop"), owner };
}

/** A fresh account's join code, as its own holder makes it. */
export async function joinCode(person: TestUser): Promise<string> {
  const made = doorAnswer(await (await asPerson(person)).rpc("join_code_make"), "a join code");
  return msgText(made["code"], "the join code");
}

/** A fresh account (with a public name) the owner adds to the shop as an agent by its join code. */
export async function addAgent(
  reap: MessagingReap,
  shops: ShopReap,
  shop: Shop,
): Promise<TestUser> {
  const agent = await scratchFreshSeller(reap.screening);
  reap.people.push(agent.id);
  shops.people.push(agent.id);
  const added = doorAnswer(
    await shop.owner.rpc("shop_member_add", {
      p_shop: shop.id,
      p_code: await joinCode(agent),
      p_role: "agent",
    }),
    "adding the agent",
  );
  expect(added["member"], "the added member is the code's holder").toBe(agent.id);
  return agent;
}

export async function reapShops(shops: ShopReap): Promise<void> {
  const db = adminClient();
  const owners = shops.owners.splice(0);
  const people = shops.people.splice(0);
  if (people.length > 0) {
    const codes = await db.from("join_codes").delete().in("user_id", people);
    if (codes.error) throw new Error(`[e2e:shop] taking away the codes: ${codes.error.message}`);
  }
  if (owners.length === 0) return;
  const gone = await db.from("shops").delete().in("owner_id", owners);
  if (gone.error) throw new Error(`[e2e:shop] taking away the shops: ${gone.error.message}`);
  for (const owner of owners) await homeOf(owner, "ET");
}
