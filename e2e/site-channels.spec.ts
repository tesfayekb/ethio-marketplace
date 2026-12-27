import { randomInt, randomUUID } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

import { shippedCatalogues } from "../src/i18n/compiled-catalog";
import { POST_WORDS, postPhotoUrl, readPostDoc } from "../src/server/channels/post-content";
import { channelPostsWork, type ClaimedPost } from "../src/server/jobs/channel-posts";
import { wordsReader } from "../src/server/mail/mail-words";
import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asBearer, asPerson } from "./helpers/door-callers";
import { seedScratchChain } from "./helpers/locations";
import { msgText } from "./helpers/messages-scene";
import {
  reapScreening,
  scratchFreshSeller,
  scratchMarket,
  screeningReap,
  seedAd,
} from "./helpers/screening-paths";
import { staffSession } from "./helpers/staff-factor";
import { adminClient, createUser, grantScratchRole } from "./helpers/users";

/**
 * cursor-stage3-x3 (contracts 4 and 5, ACT-007) — OUR CHANNELS, ON SCRATCH ROWS (SCB-1, SCB-2).
 *
 * The channel is a scratch row of a scratch market; the site has none and no test makes one that
 * outlives it. The check route asks the E2E build's stand-in. The posting is the job's own work
 * (`channelPostsWork`) over its doors, kept to the test's channel, with a recording adapter in
 * place of the provider.
 */

type Call = { kind: "send" | "edit" | "delete"; chat: number; text: string };

test.describe("CHANNELS — the staff doors and the posts (stage 3, x3)", () => {
  const reap = screeningReap();
  const channels: string[] = [];

  test.afterEach(async () => {
    const db = adminClient();
    const ids = channels.splice(0);
    if (ids.length > 0) {
      const posts = await db.from("channel_posts").delete().in("channel_id", ids);
      if (posts.error) throw new Error(`[e2e:scb] the posts: ${posts.error.message}`);
      const gone = await db.from("site_channels").delete().in("id", ids);
      if (gone.error) throw new Error(`[e2e:scb] the channels: ${gone.error.message}`);
    }
    await reapScreening(reap);
  });

  async function staff(wanted: ReadonlyArray<readonly [string, string]>) {
    const person = await createUser({ confirmed: true });
    const all = [...wanted, ["admin_panel", "access"] as const];
    await grantScratchRole(person.id, all, reap.roles);
    const session = await staffSession(person);
    return { token: session.access_token, userId: person.id, ...asBearer(session.access_token) };
  }

  const channelName = () =>
    `e2e_ch_${Array.from({ length: 8 }, () => String.fromCharCode(randomInt(97, 123))).join("")}`;

  const check = (request: APIRequestContext, token: string, id: string) =>
    request.post("/api/admin/site-channels/check", {
      headers: { Authorization: `Bearer ${token}` },
      data: { id },
    });

  /** One run of the job's work over one channel, with a recording adapter. */
  async function run(channel: string, calls: Call[]) {
    const admin = adminClient();
    const claim = randomUUID();
    const words = wordsReader(admin, shippedCatalogues, POST_WORDS);
    return channelPostsWork(
      {
        admin,
        log: () => {},
        now: Date.now,
        counts: { asked: 0, clean: 0, imitates: 0, unavailable: 0 },
      },
      {
        origin: "https://e2e.invalid",
        configured: () => true,
        find: async () => {
          const found = await admin.rpc("channel_posts_find", { p_only: [channel] });
          expect(found.error, "finding the ads").toBeNull();
        },
        claim: async () => {
          const claimed = await admin.rpc("channel_posts_claim", {
            p_claim: claim,
            p_limit: 60,
            p_only: [channel],
          });
          expect(claimed.error, "claiming").toBeNull();
          return (claimed.data ?? []) as ClaimedPost[];
        },
        record: async (row, what) => {
          const recorded = await admin.rpc("channel_post_record", {
            p_claim: claim,
            p_post: row.post_id,
            p_outcome: what.outcome,
            ...(what.failure === undefined ? {} : { p_failure: what.failure }),
            ...(what.message === undefined ? {} : { p_message: what.message }),
            ...(what.withPhoto === undefined ? {} : { p_with_photo: what.withPhoto }),
          });
          expect(recorded.error, "recording").toBeNull();
          return Boolean(recorded.data);
        },
        paused: async () => false,
        words: async (language) => {
          const said = await words.language(language);
          return { language: said.code, dir: said.dir, words: said.words };
        },
        names: async () => ({}),
        read: readPostDoc,
        photo: postPhotoUrl,
        send: async (chat, content) => {
          calls.push({ kind: "send", chat, text: content.text });
          return { kind: "ok", messageId: 7 };
        },
        edit: async (chat, _message, _photo, content) => {
          calls.push({ kind: "edit", chat, text: content.text });
          return { kind: "ok", messageId: 7 };
        },
        remove: async (chat) => {
          calls.push({ kind: "delete", chat, text: "" });
          return { kind: "ok", messageId: null };
        },
        check: async () => "stands",
      },
    );
  }

  /** The feed's queue drained until the ad stands in it, or has left it. */
  async function indexed(listing: string, there: boolean) {
    await expect
      .poll(async () => {
        const swept = await adminClient().rpc("feed_reindex_sweep", { p_limit: 500 });
        expect(swept.error, "draining the queue").toBeNull();
        const read = await adminClient()
          .from("feed_index")
          .select("listing_id", { count: "exact", head: true })
          .eq("listing_id", listing);
        expect(read.error, "reading the index").toBeNull();
        return (read.count ?? 0) > 0;
      })
      .toBe(there);
  }

  test("SCB-1 staff add a channel, check it and switch it on: a live ad is posted once, a sale marks the post and removal deletes it", async ({
    request,
  }) => {
    const market = await scratchMarket();
    reap.markets.push(market);
    const seller = await scratchFreshSeller(reap);
    const chain = await seedScratchChain(market.code);
    reap.regions.push(String(chain.region.slug));
    const manager = await staff([
      ["services", "view"],
      ["services", "manage"],
    ]);
    const name = channelName();
    const set = (id: string | null, on: boolean) =>
      manager.rpc("admin_site_channel_set", {
        p_id: id,
        p_name: name,
        p_country: market.code,
        p_category: null,
        p_place: null,
        p_language: "en",
        p_on: on,
      });
    const channel = msgText(
      doorAnswer(await set(null, false), "SCB-1: adding")["id"],
      "the channel",
    );
    channels.push(channel);
    expect((await set(channel, true)).error, "SCB-1: unchecked").toContain("channelNotChecked");

    const checked = await check(request, manager.token, channel);
    expect(checked.status(), "SCB-1: the check").toBe(200);
    expect(await checked.json(), "SCB-1: the bot may post there").toMatchObject({ checked: true });
    doorAnswer(await set(channel, true), "SCB-1: switched on");

    const opened = await adminClient()
      .from("site_channels")
      .select("posts_from")
      .eq("id", channel)
      .single();
    expect(opened.error, "SCB-1: when the channel began").toBeNull();
    const now = new Date(Date.parse(String(opened.data?.posts_from)) + 1_000).toISOString();
    const ad = await seedAd(reap, { ...seller, cityId: String(chain.city.id) }, "active", {
      home_country_code: market.code,
      published_at: now,
      published_first_at: now,
    });
    await indexed(ad, true);
    const calls: Call[] = [];
    await run(channel, calls);
    await run(channel, calls);
    const posted = calls.filter((call) => call.kind === "send");
    expect(posted, "SCB-1: posted once").toHaveLength(1);
    const title = await adminClient().from("listings").select("title").eq("id", ad).single();
    expect(posted[0]?.text, "SCB-1: the ad's title").toContain(String(title.data?.title));

    const caller = await asPerson(seller);
    const sold = await caller.rpc("transition_listing", {
      p_listing_id: ad,
      p_new_status: "sold",
    });
    expect(sold.error, "SCB-1: selling").toBeNull();
    await indexed(ad, true);
    await run(channel, calls);
    expect(
      calls.filter((call) => call.kind === "edit"),
      "SCB-1: marked",
    ).toHaveLength(1);

    const removed = await caller.rpc("transition_listing", {
      p_listing_id: ad,
      p_new_status: "removed",
    });
    expect(removed.error, "SCB-1: removing").toBeNull();
    await indexed(ad, false);
    await run(channel, calls);
    expect(
      calls.filter((call) => call.kind === "delete"),
      "SCB-1: deleted",
    ).toHaveLength(1);
    const post = await adminClient()
      .from("channel_posts")
      .select("state")
      .eq("channel_id", channel)
      .eq("listing_id", ad)
      .single();
    expect(post.error, "SCB-1: reading the post").toBeNull();
    expect(post.data?.state, "SCB-1: the row says removed").toBe("removed");
  });

  test("SCB-2 a staff member without the permission is refused each door and the check", async ({
    request,
  }) => {
    const market = await scratchMarket();
    reap.markets.push(market);
    const viewer = await staff([["services", "view"]]);
    const other = await staff([["support", "view"]]);
    const args = {
      p_id: null,
      p_name: channelName(),
      p_country: market.code,
      p_category: null,
      p_place: null,
      p_language: "en",
      p_on: false,
    };
    const refusals = [
      await viewer.rpc("admin_site_channel_set", args),
      await other.rpc("admin_site_channels"),
      await other.rpc("admin_site_channel_posts", { p_channel: randomUUID() }),
      await other.rpc("admin_channel_objection_set", {
        p_person: viewer.userId,
        p_on: true,
        p_reason: "A scratch reason for the test",
      }),
    ];
    for (const call of refusals) {
      expect(call.data, "SCB-2: no answer").toBeNull();
      expect(call.error, "SCB-2: refused").toContain("permissionDenied");
    }
    const checked = await check(request, viewer.token, randomUUID());
    expect(checked.status(), "SCB-2: the check").toBe(403);
    const made = await adminClient()
      .from("site_channels")
      .select("id", { count: "exact", head: true })
      .eq("country_code", market.code);
    expect(made.error, "SCB-2: reading the channels").toBeNull();
    expect(made.count, "SCB-2: nothing was made").toBe(0);
  });
});
