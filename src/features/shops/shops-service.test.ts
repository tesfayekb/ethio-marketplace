import { PROVIDER_ERRORS } from "@/test/provider-errors";
import { beforeEach, expect, it, vi } from "vitest";
import { ReaderError } from "@/lib/reader-failure";
const call = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase-door", () => ({ rpc: call }));
import {
  readMyShops,
  makeJoinCode,
  readShopMembers,
  readShopActivity,
  openShop,
  addShopMember,
  previewShopMember,
  setShopMemberRole,
  removeShopMember,
  leaveShop,
  setShopState,
} from "./shops-service";
beforeEach(() => call.mockReset());
const answer = (data: unknown) => call.mockResolvedValue({ data, error: null });
it("SHP-S1 my_shops reads every returned right and unknown role/state without guessing", async () => {
  answer({
    rows: [
      {
        id: "s",
        name: null,
        role: "future",
        state: "future",
        rights: ["messages", "later"],
        unread: 3,
      },
    ],
    can_open: false,
  });
  expect(await readMyShops()).toEqual({
    rows: [
      {
        id: "s",
        name: null,
        role: "future",
        state: "future",
        rights: ["messages", "later"],
        unread: 3,
      },
    ],
    can_open: false,
  });
});
it("SHP-S2 all malformed and refused reads throw typed failures", async () => {
  for (const data of [
    null,
    { rows: [] },
    {
      rows: [{ id: "s", name: null, role: "agent", state: "open", rights: [7], unread: 0 }],
      can_open: true,
    },
    { ok: false, message: "shopNotFound", code: "P0D01" },
  ]) {
    answer(data);
    await expect(readMyShops()).rejects.toBeInstanceOf(ReaderError);
  }
  call.mockResolvedValue({ data: null, error: PROVIDER_ERRORS.TypeError });
  await expect(readShopMembers("s")).rejects.toBeInstanceOf(ReaderError);
});
it("SHP-S3 codes are read only by an explicit write; all write answers are verified", async () => {
  answer({ ok: true, code: "ABCDEFGH", ends_at: "2026-12-26T00:00:00Z" });
  expect(await makeJoinCode()).toEqual({ code: "ABCDEFGH", ends_at: "2026-12-26T00:00:00Z" });
  answer({ ok: true, shop: "s" });
  expect(await openShop()).toBe("s");
  answer({ ok: true, name: null });
  expect(await previewShopMember("s", "code")).toBeNull();
  answer({ ok: true, member: "m", role: "agent" });
  expect(await addShopMember("s", "code", "agent")).toEqual({ member: "m", role: "agent" });
  answer({ ok: true, role: "manager" });
  expect(await setShopMemberRole("s", "m", "manager")).toBe("manager");
  answer({ ok: true });
  await removeShopMember("s", "m");
  await leaveShop("s");
  answer({ ok: true, state: "closed" });
  expect(await setShopState("s", false)).toBe("closed");
  expect(call).toHaveBeenCalledWith("shop_member_add", {
    p_shop: "s",
    p_code: "code",
    p_role: "agent",
  });
});
it("SHP-S4 activity preserves null people and advances by the returned time/id pair", async () => {
  const row = {
    id: "a",
    kind: "opened",
    at: "2026-12-25T12:00:00Z",
    actor: null,
    byStaff: false,
    member: null,
    role: null,
    role_before: null,
    conversation: null,
  };
  // lovable-lx6 (item 8): the door's own `by_staff` is the row's fact; a row without it is no staff act.
  const { byStaff: _fact, ...raw } = row;
  answer({ rows: [{ ...raw, by_staff: true }], more: false });
  expect((await readShopActivity("s", null)).items).toEqual([{ ...row, byStaff: true }]);
  answer({ rows: [raw], more: false });
  expect((await readShopActivity("s", null)).items).toEqual([row]);
  answer({ rows: [row], more: true });
  expect(await readShopActivity("s", "2026-12-25T13:00:00Z|b")).toEqual({
    items: [row],
    next: `${row.at}|a`,
  });
  expect(call).toHaveBeenCalledWith("shop_activity", {
    p_shop: "s",
    p_before: "2026-12-25T13:00:00Z",
    p_before_id: "b",
    p_limit: 20,
  });
});
