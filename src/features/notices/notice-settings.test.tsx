import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * Stage 3 (LS3A, DEC-664; LS3B, INC-1658) — the section "Notifications" of a panel's Settings page
 * (S23.3 to S23.6, A43.3 to A43.6, S18.28): loading, a failed read with Retry, a row for every kind
 * with its name, what it tells and the in-app cell that is always Required, a channel's cell when
 * the door lists one (a switch or the lock), the refusal's words through the one refusal reader,
 * the staff switch and the line for a person who gets no staff notice. Seams: the service's two
 * doors; the words are the real English catalogue (the Amharic of the new keys arrives with the
 * words turn).
 */
const service = vi.hoisted(() => ({ readNoticePrefs: vi.fn(), setNoticePref: vi.fn() }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./notices-service", async (original) => ({
  ...(await original<typeof import("./notices-service")>()),
  readNoticePrefs: service.readNoticePrefs,
  setNoticePref: service.setNoticePref,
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

function draw(panel: "account" | "selling" | "admin", quiet = false) {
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
});

describe("a panel's Notifications section (LS3B, INC-1658)", () => {
  it("NSET-1 the section is named Notifications, anchored at #notifications, and draws loading until the door answers uf:S23.3 uf:A43.6", async () => {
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

  it("NSS-2 the section never draws without a row: for every panel with a kind, a read whose every channel list is empty still draws one row for each kind (INC-1658)", async () => {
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
    draw("admin");
    expect(
      (await screen.findAllByRole("group")).map((row) => row.getAttribute("data-testid")),
    ).toEqual(STAFF_NOTICE_KINDS.map((kind) => `notice-setting-${kind}`));
    expect(screen.queryByRole("switch")).toBeNull();
  });

  it("NSET-3 a failed read draws the failure with Retry, and Retry reads again uf:S23.3 uf:A43.6", async () => {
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
    // The Account panel's event and the staff switch are not this panel's.
    expect(screen.getAllByRole("group")).toHaveLength(2);
    expect(screen.queryByTestId("notice-settings-staff")).toBeNull();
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

  it("NSET-7 the Account panel has no kind of notice today: no section and no empty block, while the read is out and after it; a read that answers an Account kind draws the section with its row, named Other and never by its key uf:S18.28", async () => {
    const answer = held();
    const none = draw("account", true);
    expect(screen.queryByTestId("notice-settings")).toBeNull();
    answer(NONE);
    await waitFor(() => expect(service.readNoticePrefs).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("notice-settings")).toBeNull();
    expect(none.container).toBeEmptyDOMElement();
    none.unmount();
    service.readNoticePrefs.mockReset().mockResolvedValue(WITH_EMAIL);
    draw("account", true);
    const row = await screen.findByRole("group", { name: en["notices.settings.other"] });
    expect(screen.getByRole("region", { name: en["nav.notifications"] })).toContainElement(row);
    expect(document.body.textContent).not.toContain("later.event");
    expect(row).toHaveTextContent(IN_APP);
    const toggle = within(row).getByRole("switch", { name: en["notices.channel.email"] });
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(service.setNoticePref).toHaveBeenCalledWith("later.event", "email", true),
    );
  });

  it("NSET-8 the Admin panel lists every staff kind from the client's own list, each with its name, what it tells and In the app Required, and no switch on a row uf:A43.3", async () => {
    service.readNoticePrefs.mockResolvedValue({ events: [], staff: { channels: [] } });
    draw("admin");
    const rows = await screen.findAllByRole("group");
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
    expect(screen.queryByRole("switch")).toBeNull();
    // No channel on: no staff switch row.
    expect(screen.queryByTestId("notice-settings-staff")).toBeNull();
  });

  it("NSET-9 the Admin panel draws the one staff switch above the kinds when the door answers staff with a channel, and sets it by the word staff uf:A43.4", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_EMAIL);
    draw("admin");
    const block = await screen.findByTestId("notice-settings-staff");
    const toggle = within(block).getByRole("switch", {
      name: en["notices.settings.staffEmail"],
    });
    expect(toggle).toBeChecked();
    expect(screen.getAllByRole("switch")).toHaveLength(1);
    const first = screen.getAllByRole("group")[0];
    expect(first).toBeDefined();
    expect(
      block.compareDocumentPosition(first as HTMLElement) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(service.setNoticePref).toHaveBeenCalledWith("staff", "email", false),
    );
  });

  it("NSET-10 a person who gets no staff notice reads the one line that says so: no row and no switch uf:A43.5", async () => {
    service.readNoticePrefs.mockResolvedValue(NONE);
    draw("admin");
    expect(await screen.findByTestId("notice-settings-no-staff")).toHaveTextContent(
      en["notices.settings.noStaff"],
    );
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.getByRole("region", { name: en["nav.notifications"] })).toBeInTheDocument();
  });
});
