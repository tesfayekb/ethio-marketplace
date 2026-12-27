import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * Stage 3 (LS3A, DEC-664; LS3B, INC-1658, DEC-702) — the section "Notifications" of a Settings page
 * (S23.3 to S23.6, S18.28 to S18.30): loading, a failed read with Retry, a row for every kind with
 * its name, what it tells and the in-app cell that is always Required, a channel's cell when the
 * door lists one (a switch or the lock), the refusal's words through the one refusal reader, and on
 * My settings the group "Staff work" for a person who reads staff notices: the staff switch first,
 * then the staff kinds. Seams: the service's two doors; the words are the real English catalogue.
 */
const service = vi.hoisted(() => ({
  readNoticePrefs: vi.fn(),
  setNoticePref: vi.fn(),
  // lovable-lx6 (item 5): the Telegram card above the section has its own states test
  // (telegram-card.test.tsx); here Telegram is shut, so no card and no Telegram cell is drawn.
  readTelegram: vi.fn(),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./notices-service", async (original) => ({
  ...(await original<typeof import("./notices-service")>()),
  readNoticePrefs: service.readNoticePrefs,
  setNoticePref: service.setNoticePref,
  readTelegram: service.readTelegram,
}));

import { NoticeSettings } from "./notice-settings";
import {
  STAFF_NOTICE_KINDS,
  WORDED_EVENTS,
  noticeKindLabel,
  noticeKindTells,
} from "./notice-words";
import type { NoticePrefs } from "./notices-service";

/** The events by their place in the events list (no event key is written twice, NWC-1). */
const event = (word: string) => {
  const found = WORDED_EVENTS.find((name) => name.endsWith(word));
  if (found === undefined) throw new Error(`no event ends with ${word}`);
  return found;
};
const REFUSED = event(".refused");
const HELD = event(".held");
const REQUIRED = en["notices.settings.required"];
const IN_APP = `${en["notices.channel.inApp"]}: ${REQUIRED}`;

const email = (on: boolean, mayMute: boolean) => ({ channel: "email", on, mayMute });
/** While the e-mail channel is off every event's channel list is empty (the door's answer today). */
const NONE: NoticePrefs = {
  events: [
    { event: REFUSED, panel: "selling", channels: [] },
    { event: HELD, panel: "selling", channels: [] },
  ],
  staff: null,
};
const WITH_EMAIL: NoticePrefs = {
  events: [
    { event: REFUSED, panel: "selling", channels: [email(true, false)] },
    { event: HELD, panel: "selling", channels: [email(true, true)] },
    { event: "later.event", panel: "account", channels: [email(false, true)] },
  ],
  staff: { channels: [email(true, true)] },
};

function draw(panel: "account" | "selling", quiet = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <NoticeSettings panel={panel} quiet={quiet} />
    </QueryClientProvider>,
  );
}
/** A read that stays out until the test answers it. */
function held() {
  let answer: (prefs: NoticePrefs) => void = () => undefined;
  service.readNoticePrefs.mockReturnValue(
    new Promise<NoticePrefs>((resolve) => {
      answer = resolve;
    }),
  );
  return (prefs: NoticePrefs) => answer(prefs);
}

beforeEach(() => {
  service.readNoticePrefs.mockReset();
  service.setNoticePref.mockReset().mockResolvedValue(undefined);
  service.readTelegram
    .mockReset()
    .mockResolvedValue({ linked: false, since: null, bot: null, open: false });
});

describe("a panel's Notifications section (LS3B, INC-1658)", () => {
  it("NSET-1 the section is named Notifications, anchored at #notifications, and draws loading until the door answers uf:S23.3", async () => {
    const answer = held();
    draw("selling");
    const section = screen.getByRole("region", { name: en["nav.notifications"] });
    expect(section).toHaveAttribute("id", "notifications");
    expect(within(section).getByTestId("notice-settings-loading")).toBeInTheDocument();
    answer(NONE);
    expect(await screen.findAllByRole("group")).toHaveLength(2);
    expect(screen.queryByTestId("notice-settings-loading")).toBeNull();
  });

  it("NSET-2 no channel on for the site: a row for every kind with the in-app cell alone, no switch, and no sentence in place of the rows uf:S23.5", async () => {
    service.readNoticePrefs.mockResolvedValue(NONE);
    draw("selling");
    const rows = await screen.findAllByRole("group");
    expect(rows.map((row) => row.getAttribute("aria-label"))).toEqual([
      en["notices.kind.refused"],
      en["notices.kind.held"],
    ]);
    for (const row of rows) {
      expect(row).toHaveTextContent(IN_APP);
      expect(row).not.toHaveTextContent(en["notices.channel.email"]);
    }
    expect(screen.queryByRole("switch")).toBeNull();
    // The words that once stood in place of the rows are gone with their key.
    expect(ownValue(en, "notices.settings.none")).toBeUndefined();
  });

  it("NSS-2 the section never draws without a row: for every page with a kind, a read whose every channel list is empty still draws one row for each kind (INC-1658)", async () => {
    const member = WORDED_EVENTS.filter((kind) => !STAFF_NOTICE_KINDS.includes(kind));
    expect(member.length).toBeGreaterThan(0);
    service.readNoticePrefs.mockResolvedValue({
      events: member.map((kind) => ({ event: kind, panel: "selling", channels: [] })),
      staff: { channels: [] },
    });
    const selling = draw("selling");
    expect(
      (await screen.findAllByRole("group")).map((row) => row.getAttribute("data-testid")),
    ).toEqual(member.map((kind) => `notice-setting-${kind}`));
    selling.unmount();
    draw("account");
    expect(
      (await screen.findAllByRole("group")).map((row) => row.getAttribute("data-testid")),
    ).toEqual(STAFF_NOTICE_KINDS.map((kind) => `notice-setting-${kind}`));
    expect(screen.queryByRole("switch")).toBeNull();
  });

  it("NSET-11 a kind's row is a list item with no role of its own: the group and its name sit on the item's one child, so the list keeps its items (INC-1665)", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_EMAIL);
    draw("account");
    const rows = await screen.findAllByRole("group");
    expect(rows.length).toBe(1 + STAFF_NOTICE_KINDS.length);
    for (const row of rows) {
      const item = row.parentElement;
      expect(item?.tagName).toBe("LI");
      expect(item?.hasAttribute("role")).toBe(false);
      expect(item?.children).toHaveLength(1);
      expect(item?.parentElement?.tagName).toBe("UL");
      expect(row.getAttribute("aria-label")).not.toBe("");
    }
    expect(screen.getAllByRole("listitem")).toHaveLength(rows.length);
  });

  it("NSET-3 a failed read draws the failure with Retry, and Retry reads again uf:S23.3 uf:S18.28", async () => {
    service.readNoticePrefs
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValueOnce(NONE);
    draw("selling");
    const failure = await screen.findByTestId("notice-settings-failed");
    expect(failure).toHaveAttribute("data-failure-class", "server 503");
    expect(screen.queryByRole("group")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findAllByRole("group")).toHaveLength(2);
    expect(service.readNoticePrefs).toHaveBeenCalledTimes(2);
  });

  it("NSET-4 each row says its kind's name, what it tells, and In the app with Required and never a switch; a panel draws its own kinds only uf:S23.4", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_EMAIL);
    draw("selling");
    const refused = await screen.findByRole("group", { name: en["notices.kind.refused"] });
    expect(refused).toHaveTextContent(en["notices.tells.refused"]);
    const cell = within(refused).getByTestId(`notice-setting-${REFUSED}-app`);
    expect(cell).toHaveTextContent(IN_APP);
    expect(within(cell).queryByRole("switch")).toBeNull();
    const heldRow = screen.getByRole("group", { name: en["notices.kind.held"] });
    expect(heldRow).toHaveTextContent(en["notices.tells.held"]);
    expect(within(heldRow).getByTestId(`notice-setting-${HELD}-app`)).toHaveTextContent(IN_APP);
    // The Account panel's event and the Staff work group are not this page's.
    expect(screen.getAllByRole("group")).toHaveLength(2);
    expect(screen.queryByTestId("notice-settings-staff")).toBeNull();
    expect(screen.queryByTestId("notice-settings-staff-work")).toBeNull();
  });

  it("NSET-5 a channel on for the site adds its cell to each row: a switch in the door's state where the notice may be muted, the lock and Required where it may not; every switch is disabled while one saves uf:S23.6", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_EMAIL);
    let saved: () => void = () => undefined;
    service.setNoticePref.mockReturnValue(
      new Promise<void>((resolve) => {
        saved = resolve;
      }),
    );
    draw("selling");
    const locked = await screen.findByRole("group", { name: en["notices.kind.refused"] });
    expect(within(locked).getByTestId(`notice-setting-${REFUSED}-email`)).toHaveTextContent(
      `${en["notices.channel.email"]}: ${REQUIRED}`,
    );
    expect(within(locked).queryByRole("switch")).toBeNull();
    const free = screen.getByRole("group", { name: en["notices.kind.held"] });
    const toggle = within(free).getByRole("switch", { name: en["notices.channel.email"] });
    expect(toggle).toBeChecked();
    expect(toggle).toBeEnabled();
    fireEvent.click(toggle);
    await waitFor(() => expect(toggle).toBeDisabled());
    expect(service.setNoticePref).toHaveBeenCalledWith(HELD, "email", false);
    saved();
    await waitFor(() => expect(service.readNoticePrefs).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(within(free).getByRole("switch")).toBeEnabled());
  });

  it("NSET-6 a refused switch says the refusal's own words through the one refusal reader, keeps the door's state and reads nothing again uf:S23.6", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_EMAIL);
    service.setNoticePref.mockRejectedValueOnce(readFailed("notEditable"));
    draw("selling");
    const row = await screen.findByRole("group", { name: en["notices.kind.held"] });
    fireEvent.click(within(row).getByRole("switch"));
    expect(await screen.findByRole("alert")).toHaveTextContent(en["notices.refusal.notEditable"]);
    expect(within(row).getByRole("switch")).toBeChecked();
    expect(service.readNoticePrefs).toHaveBeenCalledTimes(1);
    // A failure with no words of its own draws the generic words, never its raw message.
    service.setNoticePref.mockRejectedValueOnce(readFailed("route 503", 503));
    fireEvent.click(within(row).getByRole("switch"));
    await waitFor(() => expect(service.setNoticePref).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(screen.getByRole("alert")).not.toHaveTextContent(en["notices.refusal.notEditable"]),
    );
    expect(screen.getByRole("alert").textContent).not.toContain("503");
    expect(screen.getByRole("alert").textContent).not.toBe("");
  });

  it("NSET-7 My settings with nothing to set draws no section and no empty block: nothing while the read is out, nothing when the door answers no Account kind and staff null uf:S18.30", async () => {
    const answer = held();
    const none = draw("account", true);
    expect(screen.queryByTestId("notice-settings")).toBeNull();
    answer(NONE);
    await waitFor(() => expect(service.readNoticePrefs).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("notice-settings")).toBeNull();
    expect(none.container).toBeEmptyDOMElement();
  });

  it("NSET-8 an Account kind draws the section with its row, named Other and never by its key, above the Staff work group uf:S18.28", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_EMAIL);
    draw("account", true);
    const row = await screen.findByRole("group", { name: en["notices.settings.other"] });
    expect(screen.getByRole("region", { name: en["nav.notifications"] })).toContainElement(row);
    expect(document.body.textContent).not.toContain("later.event");
    expect(row).toHaveTextContent(IN_APP);
    const staffWork = screen.getByTestId("notice-settings-staff-work");
    expect(staffWork).not.toContainElement(row);
    expect(row.compareDocumentPosition(staffWork) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
    const toggle = within(row).getByRole("switch", { name: en["notices.channel.email"] });
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(service.setNoticePref).toHaveBeenCalledWith("later.event", "email", true),
    );
  });

  it("NSET-9 a person who reads staff notices gets the group Staff work on My settings: its heading, every staff kind of the client's list with its name, what it tells and In the app Required, and no switch while no channel is on; Seller settings never draws it uf:S18.29", async () => {
    service.readNoticePrefs.mockResolvedValue({ events: [], staff: { channels: [] } });
    const mine = draw("account", true);
    const staffWork = await screen.findByTestId("notice-settings-staff-work");
    expect(within(staffWork).getByRole("heading", { level: 3 })).toHaveTextContent(
      en["notices.settings.staffWork"],
    );
    expect(en["notices.settings.staffWork"]).toBe("Staff work");
    const rows = within(staffWork).getAllByRole("group");
    expect(STAFF_NOTICE_KINDS.length).toBeGreaterThan(0);
    expect(rows.map((row) => row.getAttribute("aria-label"))).toEqual(
      STAFF_NOTICE_KINDS.map((kind) => ownValue(en, noticeKindLabel(kind))),
    );
    for (const [index, kind] of STAFF_NOTICE_KINDS.entries()) {
      const tells = noticeKindTells(kind);
      expect(tells).not.toBeNull();
      expect(rows[index]).toHaveTextContent(ownValue(en, tells ?? "") ?? "");
      expect(rows[index]).toHaveTextContent(IN_APP);
    }
    expect(screen.getAllByRole("group")).toHaveLength(rows.length);
    expect(screen.queryByRole("switch")).toBeNull();
    // No channel on: no staff switch row.
    expect(screen.queryByTestId("notice-settings-staff")).toBeNull();
    mine.unmount();
    draw("selling");
    await waitFor(() => expect(service.readNoticePrefs).toHaveBeenCalledTimes(2));
    // Seller settings has no Seller kind in this answer, so once it lands no section is left.
    await waitFor(() => expect(screen.queryByTestId("notice-settings")).toBeNull());
    expect(screen.queryByTestId("notice-settings-staff-work")).toBeNull();
  });

  it("NSET-10 the one staff switch is the group's first row when the door answers staff with a channel, above the staff kinds, and is set by the word staff; losing the staff role removes the group and nothing else uf:S18.29", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_EMAIL);
    const staff = draw("account");
    const staffWork = await screen.findByTestId("notice-settings-staff-work");
    const block = within(staffWork).getByTestId("notice-settings-staff");
    const toggle = within(block).getByRole("switch", {
      name: en["notices.settings.staffEmail"],
    });
    expect(toggle).toBeChecked();
    expect(within(staffWork).getAllByRole("switch")).toHaveLength(1);
    const first = within(staffWork).getAllByRole("group")[0];
    expect(first).toBeDefined();
    expect(
      block.compareDocumentPosition(first as HTMLElement) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(service.setNoticePref).toHaveBeenCalledWith("staff", "email", false),
    );
    staff.unmount();
    // The same person without the staff role: the Account kind's row stays, the group is gone.
    service.readNoticePrefs.mockReset().mockResolvedValue({ ...WITH_EMAIL, staff: null });
    draw("account");
    expect(
      await screen.findByRole("group", { name: en["notices.settings.other"] }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("group")).toHaveLength(1);
    expect(screen.queryByTestId("notice-settings-staff-work")).toBeNull();
    for (const key of ["notices.settings.noStaff", "notices.settings.scope"])
      expect(ownValue(en, key)).toBeUndefined();
  });
});
