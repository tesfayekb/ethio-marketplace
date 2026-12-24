import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import {
  messagingReap,
  msgFirst,
  msgNonce,
  msgObjects,
  msgOpenings,
  msgPayload,
  msgScene,
  reapMessaging,
  reapOpenings,
} from "./helpers/messages-scene";
import { scratchStaffer } from "./helpers/screening-paths";

/**
 * CURSOR STAGE 3 X2 — THE STAFF'S READING DOOR, ON SCRATCH ROWS (SRC-1..4, DEC-684): a list with no
 * words, an opening only with a reason and a log row before the text, and a refusal that logs nothing.
 */

test.describe("STAFF — reading a conversation (stage 3, x2)", () => {
  const reap = messagingReap();
  const opened: string[] = [];

  test.afterEach(async () => {
    await reapOpenings(opened.splice(0));
    await reapMessaging(reap);
  });

  /** A buyer's message on a scratch scene, and a staff member who holds exactly `permissions`. */
  async function scene(
    request: Parameters<typeof msgFirst>[1],
    permissions: Parameters<typeof scratchStaffer>[1],
  ) {
    const made = await msgScene(reap, 1);
    const words = `Is it still there? ${msgNonce()}`;
    const first = await msgFirst(reap, request, made, words);
    opened.push(first.conversation);
    const staffer = await scratchStaffer(reap.screening.roles, permissions);
    return { ...made, words, conversation: first.conversation, staffer };
  }

  const READER = [
    ["conversations", "view"],
    ["conversations", "read"],
  ] as const;

  test("SRC-1 the list shows no text", async ({ request }) => {
    const { buyer, words, conversation, staffer } = await scene(request, READER);
    const list = msgPayload(
      await staffer.staff.rpc("admin_conversations", { p_person: buyer.id }),
      "SRC-1: the list",
    );
    expect(
      msgObjects(list["rows"], "SRC-1: the rows"),
      "SRC-1: the conversation is listed with its count",
    ).toMatchObject([{ id: conversation, messages: 1 }]);
    expect(JSON.stringify(list), "SRC-1: no word of it").not.toContain(words);
    expect(await msgOpenings(conversation, "SRC-1"), "SRC-1: a list opens nothing").toEqual([]);
  });

  test("SRC-2 an opening without a reason is refused and logs nothing", async ({ request }) => {
    const { conversation, staffer } = await scene(request, READER);
    for (const [what, given] of [
      ["no reason", null],
      ["a short one", "short"],
    ] as const) {
      const call = await staffer.staff.rpc("admin_conversation_open", {
        p_conversation: conversation,
        p_reason: given,
      });
      expect(call.data, "SRC-2: a refusal carries no text").toBeNull();
      expect(call.error, `SRC-2: ${what}`).toContain("reasonRequired");
    }
    expect(await msgOpenings(conversation, "SRC-2"), "SRC-2: nothing logged").toEqual([]);
  });

  test("SRC-3 an opening with one answers the text and writes one log row", async ({ request }) => {
    const { words, conversation, staffer } = await scene(request, READER);
    const reason = "A scratch reason for the test";
    const answer = doorAnswer(
      await staffer.staff.rpc("admin_conversation_open", {
        p_conversation: conversation,
        p_reason: reason,
      }),
      "SRC-3",
    );
    expect(msgObjects(answer["messages"], "SRC-3: the messages"), "SRC-3: the words").toMatchObject(
      [{ seq: 1, side: "buyer", text: words }],
    );
    expect(await msgOpenings(conversation, "SRC-3"), "SRC-3: one row").toEqual([
      { staff_id: staffer.id, case_id: null, reason },
    ]);
  });

  test("SRC-4 a staff member without the permission is refused", async ({ request }) => {
    const { conversation, staffer } = await scene(request, [["conversations", "view"]]);
    const other = await scratchStaffer(reap.screening.roles, [["support", "view"]]);
    const open = await staffer.staff.rpc("admin_conversation_open", {
      p_conversation: conversation,
      p_reason: "A scratch reason for the test",
    });
    expect(open.data, "SRC-4: no text").toBeNull();
    expect(open.error, "SRC-4: seeing the list is not reading").toContain("permissionDenied");
    const list = await other.staff.rpc("admin_conversations", {});
    expect(list.data, "SRC-4: no list").toBeNull();
    expect(list.error, "SRC-4: another desk's staff").toContain("permissionDenied");
    expect(await msgOpenings(conversation, "SRC-4"), "SRC-4: nothing logged").toEqual([]);
  });
});
