import { describe, expect, it } from "vitest";

import {
  NOTICE_SETTINGS_PATH,
  noticeSettingsDrawn,
  noticeSettingsPageOf,
  noticeSettingsShown,
  panelHasNoticeSettings,
} from "./notice-settings-rows";
import { STAFF_NOTICE_KINDS } from "./notice-words";
import type { NoticePrefs } from "./notices-service";

/**
 * LS3B (DEC-702) — where each panel's notice settings live and what a Settings page's section
 * holds: the one rule the section and the link both read.
 */
const email = { channel: "email", on: true, mayMute: true };
const MEMBER: NoticePrefs = {
  events: [
    { event: "listing.held", panel: "selling", channels: [email] },
    { event: "listing.refused", panel: "selling", channels: [] },
  ],
  staff: null,
};
const STAFF: NoticePrefs = { ...MEMBER, staff: { channels: [email] } };
const WITH_ACCOUNT: NoticePrefs = {
  events: [...MEMBER.events, { event: "later.event", panel: "account", channels: [] }],
  staff: null,
};

describe("where each panel's notice settings live (DEC-702)", () => {
  it("NSR-1 the Admin panel's own kinds live in My settings, never in Admin; each member panel's in its own page", () => {
    expect(noticeSettingsPageOf("admin")).toBe("account");
    expect(noticeSettingsPageOf("account")).toBe("account");
    expect(noticeSettingsPageOf("selling")).toBe("selling");
    expect(NOTICE_SETTINGS_PATH).toEqual({
      account: "/settings",
      selling: "/my-listings/settings",
    });
    expect(Object.values(NOTICE_SETTINGS_PATH).filter((path) => path.startsWith("/admin"))).toEqual(
      [],
    );
  });

  it("NSR-2 Seller settings holds the door's Seller events in the door's order, and never the Staff work group", () => {
    for (const read of [MEMBER, STAFF]) {
      const shown = noticeSettingsShown(read, "selling");
      expect(shown.rows).toEqual([
        { event: "listing.held", channels: [email] },
        { event: "listing.refused", channels: [] },
      ]);
      expect(shown.staffWork).toBeNull();
      expect(noticeSettingsDrawn(shown)).toBe(true);
    }
  });

  it("NSR-3 My settings holds the Account events and, while staff is not null, the Staff work group: the staff switch's channels and every staff kind of the client's list", () => {
    const member = noticeSettingsShown(MEMBER, "account");
    expect(member).toEqual({ rows: [], staffWork: null });
    expect(noticeSettingsDrawn(member)).toBe(false);

    const staff = noticeSettingsShown(STAFF, "account");
    expect(staff.rows).toEqual([]);
    expect(staff.staffWork?.channels).toEqual([email]);
    expect(staff.staffWork?.rows).toEqual(
      STAFF_NOTICE_KINDS.map((event) => ({ event, channels: [] })),
    );
    expect(STAFF_NOTICE_KINDS.length).toBeGreaterThan(0);
    expect(noticeSettingsDrawn(staff)).toBe(true);

    // Staff with no channel on still has the group: the kinds are drawn with the in-app cell.
    const quiet = noticeSettingsShown({ events: [], staff: { channels: [] } }, "account");
    expect(quiet.staffWork?.channels).toEqual([]);
    expect(noticeSettingsDrawn(quiet)).toBe(true);

    const account = noticeSettingsShown(WITH_ACCOUNT, "account");
    expect(account.rows).toEqual([{ event: "later.event", channels: [] }]);
    expect(account.staffWork).toBeNull();
    expect(noticeSettingsDrawn(account)).toBe(true);
  });

  it("NSR-4 a panel's link is drawn while its Settings page has rows for it: Seller always, Account by an Account kind alone, Admin by the staff answer alone", () => {
    for (const read of [MEMBER, STAFF, WITH_ACCOUNT])
      expect(panelHasNoticeSettings(read, "selling")).toBe(true);
    expect(panelHasNoticeSettings(MEMBER, "account")).toBe(false);
    expect(panelHasNoticeSettings(STAFF, "account")).toBe(false);
    expect(panelHasNoticeSettings(WITH_ACCOUNT, "account")).toBe(true);
    expect(panelHasNoticeSettings(MEMBER, "admin")).toBe(false);
    expect(panelHasNoticeSettings(WITH_ACCOUNT, "admin")).toBe(false);
    expect(panelHasNoticeSettings(STAFF, "admin")).toBe(true);
    // Whenever a panel's link is drawn, its page's section is drawn too.
    for (const read of [MEMBER, STAFF, WITH_ACCOUNT])
      for (const panel of ["account", "selling", "admin"] as const)
        if (panelHasNoticeSettings(read, panel))
          expect(noticeSettingsDrawn(noticeSettingsShown(read, noticeSettingsPageOf(panel)))).toBe(
            true,
          );
  });
});
