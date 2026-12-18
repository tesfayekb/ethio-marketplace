import type { NoticePanel } from "@/config/panels.types";

import { STAFF_NOTICE_KINDS } from "./notice-words";
import type { NoticeChannelPref, NoticePrefs } from "./notices-service";

/**
 * LS3B (DEC-702) — WHERE EACH PANEL'S NOTICE SETTINGS LIVE, AND WHAT A SETTINGS PAGE'S SECTION
 * HOLDS: the one rule the section (notice-settings.tsx) and the link from a Notifications page
 * (notice-settings-link.tsx) both read, so the link is drawn exactly while its section has rows.
 *
 * A person's own settings live in the panel they belong to, and nothing personal lives in Admin:
 * My settings (/settings) holds the Account panel's kinds and, while the person reads staff notices
 * (the door answers `staff` not null), the group "Staff work": the door's one staff switch and the
 * staff kinds of the client's list (the door answers no staff event). Seller settings holds the
 * Seller Centre's kinds.
 */
export type NoticeSettingsPage = Exclude<NoticePanel, "admin">;

/** A kind of notice, as a row of the section: its event and the channels the door lists for it. */
export type NoticeSettingsRow = { event: string; channels: readonly NoticeChannelPref[] };

/** What a Settings page's section draws out of the door's answer. */
export type NoticeSettingsShown = {
  rows: NoticeSettingsRow[];
  /** The Staff work group (My settings alone): the staff switch's channels and the staff kinds. */
  staffWork: { channels: readonly NoticeChannelPref[]; rows: NoticeSettingsRow[] } | null;
};

/** The Settings page that holds a panel's own kinds: the Admin panel's are in My settings. */
const PAGE_OF = {
  account: "account",
  selling: "selling",
  admin: "account",
} as const satisfies Record<NoticePanel, NoticeSettingsPage>;

/** Each Settings page's address. */
export const NOTICE_SETTINGS_PATH = {
  account: "/settings",
  selling: "/my-listings/settings",
} as const satisfies Record<NoticeSettingsPage, string>;

/** The Settings page whose Notifications section holds a panel's own kinds. */
export function noticeSettingsPageOf(panel: NoticePanel): NoticeSettingsPage {
  return PAGE_OF[panel];
}

/** What a Settings page's Notifications section holds, out of the door's one answer. */
export function noticeSettingsShown(
  read: NoticePrefs,
  page: NoticeSettingsPage,
): NoticeSettingsShown {
  return {
    rows: read.events
      .filter((event) => event.panel === page)
      .map((event) => ({ event: event.event, channels: event.channels })),
    staffWork:
      page === "account" && read.staff !== null
        ? {
            channels: read.staff.channels,
            rows: STAFF_NOTICE_KINDS.map((event) => ({ event, channels: [] })),
          }
        : null,
  };
}

/** Whether a section has anything to draw: no row and no Staff work group is no section at all. */
export function noticeSettingsDrawn(shown: NoticeSettingsShown): boolean {
  return shown.rows.length > 0 || shown.staffWork !== null;
}

/**
 * Whether a panel's own kinds have rows in their Settings page: the Account panel's while the door
 * answers an Account kind, the Admin panel's while the person reads staff notices, the Seller
 * Centre's always (its page is drawn for every member).
 */
export function panelHasNoticeSettings(read: NoticePrefs, panel: NoticePanel): boolean {
  if (panel === "selling") return true;
  if (panel === "admin") return read.staff !== null;
  return read.events.some((event) => event.panel === panel);
}
