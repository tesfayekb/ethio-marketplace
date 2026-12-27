import { beforeEach, describe, expect, it, vi } from "vitest";
import { providerError } from "@/test/provider-errors";

import { ReaderError } from "@/lib/reader-failure";
import { refusalCode } from "@/lib/refusal";

const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));

import { MATRIX_ANSWER } from "@/features/admin-notices/matrix-answer.fixture";

import { memberPage, staffPage } from "./notice-fixture";
import {
  markSeen,
  readAdminNotices,
  readNoticePrefs,
  readPanelNotices,
  readTelegram,
  readUnseen,
  setNoticePref,
} from "./notices-service";
import { startTelegramLink, unlinkTelegram } from "./telegram-service";

const ok = (data: unknown) => ({ data, error: null });
const refused = (reason: string) => ({
  data: null,
  error: { message: reason, code: "P0D01", details: null, hint: null },
});

beforeEach(() => state.rpc.mockReset());

/**
 * The door's own rows: `my_panel_notices` answers nine keys a row — id, event, group, priority,
 * facts, country, created_at, seen, listing — and an Admin row's listing is null. The parser reads
 * these; the typed screen fixture keeps the keys a screen draws. The values beside the fixture's
 * (LS3A ruling 3, I1) are captured on ethio-staging on 2026-12-16: every stored notice there is a
 * changed setting with group `staff`, priority `routine`, panel `admin`, country null and one fact
 * (the action), which the fixture's last row is. Every other row is COMPOSED: its group and
 * priority are its own event's line of the captured matrix (matrix-answer.fixture.ts), and a
 * member row's country is null, the one country the capture holds.
 */
const kindOf = (event: string) => {
  const kind = MATRIX_ANSWER.events.find((entry) => entry.event === event);
  if (kind === undefined) throw new Error(`the captured matrix has no ${event}`);
  return { group: kind.group, priority: kind.priority };
};
const memberRow = (item: (typeof memberPage.items)[number]) => ({
  ...item,
  ...kindOf(item.event),
  country: null,
});
const adminRow = (item: (typeof staffPage.items)[number]) => ({
  ...item,
  ...kindOf(item.event),
  listing: null,
});
const memberAnswer = { ...memberPage, items: memberPage.items.map(memberRow) };
const adminAnswer = { ...staffPage, items: staffPage.items.map(adminRow) };

describe("the notices' service (Stage 3, LS3A: the panel doors)", () => {
  it("NSV-1 readPanelNotices asks my_panel_notices for a member panel's page, and for the next page after an id", async () => {
    state.rpc.mockResolvedValue(ok(memberAnswer));
    expect(await readPanelNotices("selling")).toEqual(memberPage);
    expect(state.rpc).toHaveBeenLastCalledWith("my_panel_notices", {
      p_panel: "selling",
      p_limit: 20,
    });
    await readPanelNotices("account", 3, "00000000-0000-4000-8000-000000000099");
    expect(state.rpc).toHaveBeenLastCalledWith("my_panel_notices", {
      p_panel: "account",
      p_limit: 3,
      p_before: "00000000-0000-4000-8000-000000000099",
    });
  });

  it("NSV-2 readAdminNotices asks my_panel_notices for the admin panel and keeps each row's market", async () => {
    state.rpc.mockResolvedValue(ok(adminAnswer));
    const page = await readAdminNotices(20, null);
    expect(state.rpc).toHaveBeenLastCalledWith("my_panel_notices", {
      p_panel: "admin",
      p_limit: 20,
    });
    // The fixture's last row is the notice written for no market: its country reads null, the rest read "ET".
    expect(page.items.map((item) => item.country)).toEqual([
      ...staffPage.items.slice(0, -1).map(() => "ET"),
      null,
    ]);
    expect(page.next).toBeNull();
    // A country that is neither null nor a string — a number, or no key at all — is still malformed.
    const [row] = adminAnswer.items;
    if (row === undefined) throw new Error("fixture empty");
    const noCountry = {
      id: row.id,
      event: row.event,
      facts: row.facts,
      created_at: row.created_at,
      seen: row.seen,
      group: row.group,
      priority: row.priority,
      listing: row.listing,
    };
    for (const answered of [{ ...row, country: 7 }, noCountry]) {
      state.rpc.mockResolvedValue(ok({ items: [answered], next: null, unseen: 0 }));
      const error = await readAdminNotices(20, null).catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(ReaderError);
      expect((error as ReaderError).failure.class).toBe("malformed");
    }
  });

  it("NSV-3 an answer out of shape is a malformed ReaderError, never a half-read row", async () => {
    const [first] = memberAnswer.items;
    for (const data of [
      null,
      { items: "x", next: null, unseen: 0 },
      { items: [], next: 5, unseen: 0 },
      { items: [], next: null, unseen: -1 },
      { items: [{ ...first, seen: "no" }], next: null, unseen: 0 },
      { items: [{ ...first, facts: { listing: 7 } }], next: null, unseen: 0 },
      { items: [{ ...first, listing: { id: "a" } }], next: null, unseen: 0 },
    ]) {
      state.rpc.mockResolvedValue(ok(data));
      const error = await readPanelNotices("selling").catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(ReaderError);
      expect((error as ReaderError).failure.class).toBe("malformed");
    }
  });

  it("NSV-4 a refusal (notSignedIn, badValue) reaches the screen as a ReaderError the refusal reader reads", async () => {
    for (const reason of ["notSignedIn", "badValue"]) {
      state.rpc.mockResolvedValue(refused(reason));
      const error = await readPanelNotices("account").catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(ReaderError);
      expect(refusalCode(error)).toBe(reason);
    }
  });

  it("NSV-5 readUnseen reads one count for each panel with the unread messages of each member panel beside it, and a null Admin count for a person who reads no staff notice", async () => {
    const panels = (
      account: unknown,
      selling: unknown,
      admin: unknown,
      messages: readonly [unknown, unknown] = [0, 0],
    ) => ({
      panels: {
        account: { notices: account, messages: messages[0] },
        selling: { notices: selling, messages: messages[1] },
        admin: admin === null ? null : { notices: admin },
      },
    });
    state.rpc.mockResolvedValue(ok(panels(7, 2, null, [3, 100])));
    expect(await readUnseen()).toEqual({
      account: 7,
      selling: 2,
      admin: null,
      messages: { account: 3, selling: 100 },
    });
    expect(state.rpc).toHaveBeenLastCalledWith("my_unseen", undefined);
    state.rpc.mockResolvedValue(ok(panels(0, 100, 3)));
    expect(await readUnseen()).toEqual({
      account: 0,
      selling: 100,
      admin: 3,
      messages: { account: 0, selling: 0 },
    });
    for (const data of [
      panels("7", 0, null),
      panels(1, -1, null),
      panels(1, 1, null, [undefined, 0]),
      panels(1, 1, null, [0, "2"]),
      { panels: null },
      {},
    ]) {
      state.rpc.mockResolvedValue(ok(data));
      await expect(readUnseen()).rejects.toBeInstanceOf(ReaderError);
    }
  });

  it("NSV-6 markSeen names its panel; the door's returned refusal is a ReaderError too", async () => {
    state.rpc.mockResolvedValue(ok({ seen_at: "2026-12-12T11:00:00Z" }));
    await markSeen("admin");
    expect(state.rpc).toHaveBeenLastCalledWith("my_panel_seen", { p_panel: "admin" });
    state.rpc.mockResolvedValue(
      ok({
        ok: false,
        code: "P0D01",
        message: "rateLimited:notice_seen",
        refusals: [{ reason: "rateLimited", detail: "notice_seen" }],
      }),
    );
    const error = await markSeen("selling").catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ReaderError);
    expect(refusalCode(error)).toBe("rateLimited");
  });

  it("NSV-7 readNoticePrefs reads each event's channels and the staff switch; a null staff stays null; an answer out of shape is malformed", async () => {
    const event = {
      event: "listing.refused",
      group: "ads",
      priority: "important",
      panel: "selling",
      channels: [{ channel: "email", on: true, may_mute: false }],
    };
    state.rpc.mockResolvedValue(ok({ events: [event], staff: null }));
    expect(await readNoticePrefs()).toEqual({
      events: [
        {
          event: "listing.refused",
          panel: "selling",
          channels: [{ channel: "email", on: true, mayMute: false }],
        },
      ],
      staff: null,
    });
    expect(state.rpc).toHaveBeenLastCalledWith("my_notice_prefs", undefined);
    state.rpc.mockResolvedValue(
      ok({ events: [], staff: { channels: [{ channel: "email", on: false }] } }),
    );
    expect(await readNoticePrefs()).toEqual({
      events: [],
      staff: { channels: [{ channel: "email", on: false, mayMute: true }] },
    });
    for (const data of [
      null,
      { events: "x", staff: null },
      {
        events: [{ ...event, channels: [{ channel: "email", on: "yes", may_mute: true }] }],
        staff: null,
      },
      { events: [], staff: { channels: "x" } },
    ]) {
      state.rpc.mockResolvedValue(ok(data));
      const error = await readNoticePrefs().catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(ReaderError);
      expect((error as ReaderError).failure.class).toBe("malformed");
    }
  });

  it("NSV-8 setNoticePref names the event, the channel and the state; notEditable reaches the screen as a ReaderError", async () => {
    state.rpc.mockResolvedValue(ok({ event: "staff", channel: "email", on: false }));
    await setNoticePref("staff", "email", false);
    expect(state.rpc).toHaveBeenLastCalledWith("my_notice_pref_set", {
      p_event: "staff",
      p_channel: "email",
      p_on: false,
    });
    state.rpc.mockResolvedValue(refused("notEditable"));
    const error = await setNoticePref("listing.refused", "email", false).catch(
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(ReaderError);
    expect(refusalCode(error)).toBe("notEditable");
  });

  it("NSV-9 readTelegram asks my_telegram and reads the link key by key; a site with no Telegram channel row is not open; an answer out of shape is malformed", async () => {
    state.rpc.mockResolvedValue(
      ok({ linked: true, since: "2026-12-20T08:00:00+00:00", bot: "scratch_bot", open: true }),
    );
    expect(await readTelegram()).toEqual({
      linked: true,
      since: "2026-12-20T08:00:00+00:00",
      bot: "scratch_bot",
      open: true,
    });
    expect(state.rpc).toHaveBeenLastCalledWith("my_telegram", undefined);
    state.rpc.mockResolvedValue(ok({ linked: false, since: null, bot: null, open: null }));
    expect(await readTelegram()).toEqual({ linked: false, since: null, bot: null, open: false });
    for (const data of [null, [], { linked: "yes", since: null, bot: null, open: true }]) {
      state.rpc.mockResolvedValue(ok(data));
      const error = await readTelegram().catch((caught: unknown) => caught);
      expect((error as ReaderError).failure.class).toBe("malformed");
    }
    state.rpc.mockResolvedValue(refused("notSignedIn"));
    expect(refusalCode(await readTelegram().catch((caught: unknown) => caught))).toBe(
      "notSignedIn",
    );
  });

  it("NSV-10 startTelegramLink answers the address and when it stops working; an address of another host is malformed; a returned refusal is the door's own", async () => {
    state.rpc.mockResolvedValue(
      ok({
        ok: true,
        url: "https://t.me/scratch_bot?start=scratch-code",
        ends_at: "2026-12-27T12:30:00+00:00",
      }),
    );
    expect(await startTelegramLink()).toEqual({
      url: "https://t.me/scratch_bot?start=scratch-code",
      endsAt: "2026-12-27T12:30:00+00:00",
    });
    expect(state.rpc).toHaveBeenLastCalledWith("telegram_link_start", undefined);
    for (const url of [
      "https://t.me.example.test/scratch_bot?start=x",
      "http://t.me/scratch_bot?start=x",
      "javascript:alert(1)",
      "//t.me/scratch_bot",
    ]) {
      state.rpc.mockResolvedValue(ok({ ok: true, url, ends_at: "2026-12-27T12:30:00+00:00" }));
      const error = await startTelegramLink().catch((caught: unknown) => caught);
      expect((error as ReaderError).failure.class, url).toBe("malformed");
    }
    // A returned refusal, key by key as `door_refused` builds it.
    state.rpc.mockResolvedValue(
      ok({
        ok: false,
        code: "P0D01",
        message: "notOpen",
        details: null,
        hint: null,
        refusals: [{ reason: "notOpen" }],
      }),
    );
    expect(refusalCode(await startTelegramLink().catch((caught: unknown) => caught))).toBe(
      "notOpen",
    );
  });

  it("NSV-11 unlinkTelegram asks telegram_unlink and is done whether or not a link stood; a failed call is a ReaderError", async () => {
    for (const was of [true, false]) {
      state.rpc.mockResolvedValue(ok({ ok: true, was_linked: was }));
      await expect(unlinkTelegram()).resolves.toBeUndefined();
    }
    expect(state.rpc).toHaveBeenLastCalledWith("telegram_unlink", undefined);
    state.rpc.mockResolvedValue({ data: null, error: providerError("TypeError") });
    await expect(unlinkTelegram()).rejects.toBeInstanceOf(ReaderError);
  });
});
