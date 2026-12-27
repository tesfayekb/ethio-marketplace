import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import {
  messagingReap,
  msgFirst,
  msgNonce,
  msgObjects,
  msgPayload,
  msgScene,
  msgText,
  reapMessaging,
} from "./helpers/messages-scene";
import { scratchStaffer } from "./helpers/screening-paths";
import { adminClient } from "./helpers/users";

/**
 * cursor-stage3-x3 (contract 6, CF-HOLD-1) — STAFF KEEP A CONVERSATION, ON SCRATCH ROWS (RHB-1).
 */

test.describe("RECORDS — a hold on a conversation (stage 3, x3)", () => {
  const reap = messagingReap();
  const conversations: string[] = [];

  test.afterEach(async () => {
    const ids = conversations.splice(0);
    if (ids.length > 0) {
      const gone = await adminClient().from("record_holds").delete().in("item_id", ids);
      if (gone.error) throw new Error(`[e2e:rhb] the holds: ${gone.error.message}`);
    }
    await reapMessaging(reap);
  });

  async function staff(wanted: ReadonlyArray<readonly [string, string]>) {
    const all = [...wanted, ["admin_panel", "access"] as const];
    return (await scratchStaffer(reap.screening.roles, all)).staff;
  }

  test("RHB-1 staff hold a conversation with a reason and release it, and a staff member without legal_requests:work is refused", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const talk = await msgFirst(reap, request, scene, `Still for sale ${msgNonce()}?`);
    conversations.push(talk.conversation);
    const worker = await staff([
      ["legal_requests", "view"],
      ["legal_requests", "work"],
    ]);
    const viewer = await staff([["legal_requests", "view"]]);
    const reason = "A scratch request to keep this conversation, for the test";
    const held = async () => {
      const read = await adminClient().rpc("record_held", {
        p_kind: "conversation",
        p_id: talk.conversation,
      });
      expect(read.error, "RHB-1: asking whether it is held").toBeNull();
      return read.data;
    };
    const set = (caller: typeof worker) =>
      caller.rpc("admin_hold_set", {
        p_kind: "conversation",
        p_id: talk.conversation,
        p_reason: reason,
      });
    expect(await held(), "RHB-1: not held yet").toBe(false);
    expect((await set(viewer)).error, "RHB-1: without work").toContain("permissionDenied");

    const hold = msgText(doorAnswer(await set(worker), "RHB-1: holding")["id"], "the hold");
    expect(await held(), "RHB-1: held").toBe(true);
    const listed = async (open: boolean) =>
      msgObjects(
        msgPayload(await viewer.rpc("admin_holds", { p_open: open }), "RHB-1: the holds")["rows"],
        "the holds",
      ).filter((row) => row["item"] === talk.conversation);
    expect(await listed(true), "RHB-1: listed with its reason").toEqual([
      expect.objectContaining({ id: hold, kind: "conversation", reason }),
    ]);

    const release = { p_hold: hold, p_reason: reason };
    const refused = await viewer.rpc("admin_hold_release", release);
    expect(refused.error, "RHB-1: releasing without work").toContain("permissionDenied");
    doorAnswer(await worker.rpc("admin_hold_release", release), "RHB-1: releasing");
    expect(await listed(true), "RHB-1: released").toEqual([]);
    expect(await held(), "RHB-1: no longer held").toBe(false);
    expect(await listed(false), "RHB-1: its row stays").toEqual([
      expect.objectContaining({ id: hold, release_reason: reason }),
    ]);
  });
});
