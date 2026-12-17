import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * Stage 3 (LS3A, DEC-664) — a panel's notice settings (S21.8, A40.4): loading, a failed read with
 * Retry, the one line while no notice can be switched, a required row with no switch, a switch per
 * channel that sets it, a refusal's words through the one refusal reader, and the staff switch.
 * Seams: the service's two doors; the words are the real English catalogue (the Amharic of these
 * new keys arrives with the words turn).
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
import { WORDED_EVENTS } from "./notice-words";
import type { NoticePrefs } from "./notices-service";

/** The events by their place in the events list (no event key is written twice, NWC-1). */
const event = (word: string) => {
  const found = WORDED_EVENTS.find((name) => name.endsWith(word));
  if (found === undefined) throw new Error(`no event ends with ${word}`);
  return found;
};
const REFUSED = event(".refused");
const HELD = event(".held");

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

function draw(panel: "account" | "selling" | "admin") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <NoticeSettings panel={panel} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  service.readNoticePrefs.mockReset();
  service.setNoticePref.mockReset().mockResolvedValue(undefined);
});

describe("a panel's notice settings (Stage 3, LS3A)", () => {
  it("NSET-1 draws its title and loading, then the one line that no notification can be switched yet, never an empty box uf:S21.8", async () => {
    let answer: (prefs: NoticePrefs) => void = () => undefined;
    service.readNoticePrefs.mockReturnValue(
      new Promise<NoticePrefs>((resolve) => {
        answer = resolve;
      }),
    );
    draw("selling");
    const section = screen.getByRole("region", { name: en["notices.settings.title"] });
    expect(within(section).getByTestId("notice-settings-loading")).toBeInTheDocument();
    answer(NONE);
    expect(await screen.findByTestId("notice-settings-none")).toHaveTextContent(
      en["notices.settings.none"],
    );
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("NSET-2 a panel with no event of its own draws the same line (the Account panel today) uf:S21.8", async () => {
    service.readNoticePrefs.mockResolvedValue(NONE);
    draw("account");
    expect(await screen.findByTestId("notice-settings-none")).toHaveTextContent(
      en["notices.settings.none"],
    );
  });

  it("NSET-3 a failed read draws the failure with Retry, and Retry reads again uf:S21.8", async () => {
    service.readNoticePrefs
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValueOnce(NONE);
    draw("selling");
    const failure = await screen.findByTestId("notice-settings-failed");
    expect(failure).toHaveAttribute("data-failure-class", "server 503");
    expect(screen.queryByTestId("notice-settings-none")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("notice-settings-none")).toBeInTheDocument();
    expect(service.readNoticePrefs).toHaveBeenCalledTimes(2);
  });

  it("NSET-4 a panel draws its own events only: a required row says Required and has no switch; a row the person may switch has one switch for its channel, in the door's state uf:S21.8 uf:S22.5", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_EMAIL);
    draw("selling");
    const required = await screen.findByRole("group", { name: en["notices.kind.refused"] });
    expect(required).toHaveTextContent(
      `${en["notices.channel.email"]}: ${en["notices.settings.required"]}`,
    );
    expect(within(required).queryByRole("switch")).toBeNull();
    const free = screen.getByRole("group", { name: en["notices.kind.held"] });
    const toggle = within(free).getByRole("switch", { name: en["notices.channel.email"] });
    expect(toggle).toBeChecked();
    // The Account panel's event and the staff switch are not this panel's.
    expect(screen.getAllByRole("group")).toHaveLength(2);
    expect(screen.queryByRole("group", { name: en["notices.settings.staff"] })).toBeNull();
    expect(screen.queryByTestId("notice-settings-none")).toBeNull();
  });

  it("NSET-5 a switch sets its event and channel through the door, then the settings are read again; an event with no name here is drawn as Other, never by its key uf:S21.8", async () => {
    service.readNoticePrefs.mockResolvedValueOnce(WITH_EMAIL).mockResolvedValueOnce({
      ...WITH_EMAIL,
      events: [{ event: "later.event", panel: "account", channels: [email(true, true)] }],
    });
    draw("account");
    const row = await screen.findByRole("group", { name: en["notices.settings.other"] });
    expect(document.body.textContent).not.toContain("later.event");
    const toggle = within(row).getByRole("switch", { name: en["notices.channel.email"] });
    expect(toggle).not.toBeChecked();
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(service.setNoticePref).toHaveBeenCalledWith("later.event", "email", true),
    );
    await waitFor(() =>
      expect(
        within(screen.getByRole("group", { name: en["notices.settings.other"] })).getByRole(
          "switch",
        ),
      ).toBeChecked(),
    );
    expect(service.readNoticePrefs).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("notice-settings-refused")).toBeNull();
  });

  it("NSET-6 a refused switch says the refusal's own words through the one refusal reader, keeps the door's state and reads nothing again uf:S21.8", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_EMAIL);
    service.setNoticePref.mockRejectedValueOnce(readFailed("notEditable"));
    draw("selling");
    const row = await screen.findByRole("group", { name: en["notices.kind.held"] });
    const toggle = within(row).getByRole("switch");
    fireEvent.click(toggle);
    expect(await screen.findByRole("alert")).toHaveTextContent(en["notices.refusal.notEditable"]);
    expect(service.setNoticePref).toHaveBeenCalledWith(HELD, "email", false);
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

  it("NSET-7 the Admin panel draws the one staff switch per channel when the door answers staff, and sets it by the word staff uf:A40.4", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_EMAIL);
    draw("admin");
    const row = await screen.findByRole("group", { name: en["notices.settings.staff"] });
    const toggle = within(row).getByRole("switch", { name: en["notices.channel.email"] });
    expect(toggle).toBeChecked();
    expect(screen.getAllByRole("group")).toHaveLength(1);
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(service.setNoticePref).toHaveBeenCalledWith("staff", "email", false),
    );
  });

  it("NSET-8 the Admin panel draws the line that no notification can be switched while the staff switch has no channel, and no section at all for a person who reads no staff notice uf:A40.4", async () => {
    service.readNoticePrefs.mockResolvedValue({ events: [], staff: { channels: [] } });
    const first = draw("admin");
    expect(await screen.findByTestId("notice-settings-none")).toHaveTextContent(
      en["notices.settings.none"],
    );
    first.unmount();
    service.readNoticePrefs.mockResolvedValue(NONE);
    draw("admin");
    await waitFor(() => expect(screen.queryByTestId("notice-settings")).toBeNull());
    expect(screen.queryByTestId("notice-settings-none")).toBeNull();
  });
});
