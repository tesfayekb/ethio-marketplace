import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * LS3B (INC-1658, DEC-702, INC-1666) — the link from a panel's Notifications page to its notice
 * settings (S21.8, S21.9, S22.5, S22.7, A40.4, A40.5): where it leads, when it is drawn, and a
 * failed read said in its place with Retry. Seams: the router's Link and the settings door; the
 * words are the catalogue.
 */
const service = vi.hoisted(() => ({ readNoticePrefs: vi.fn() }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./notices-service", async (original) => ({
  ...(await original<typeof import("./notices-service")>()),
  readNoticePrefs: service.readNoticePrefs,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, hash, children, ...rest }: { to: string; hash?: string; children: ReactNode }) => (
    <a href={hash === undefined ? to : `${to}#${hash}`} {...rest}>
      {children}
    </a>
  ),
}));

import { NoticeSettingsLink } from "./notice-settings-link";
import type { NoticePrefs } from "./notices-service";

function draw(panel: "account" | "selling" | "admin") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <NoticeSettingsLink panel={panel} />
    </QueryClientProvider>,
  );
}
const LINK = { name: en["notices.settings.title"] };

beforeEach(() => {
  service.readNoticePrefs.mockReset();
});

const ACCOUNT_KIND: NoticePrefs = {
  events: [{ event: "later.event", panel: "account", channels: [] }],
  staff: null,
};
const SELLER_ONLY: NoticePrefs = {
  events: [{ event: "listing.held", panel: "selling", channels: [] }],
  staff: null,
};
const STAFF: NoticePrefs = { events: [], staff: { channels: [] } };

describe("the link to a panel's notice settings (LS3B, INC-1658, DEC-702)", () => {
  it("NSLK-1 the Seller panel's link leads to Seller settings at the Notifications section, and asks the door nothing, so it has no read to fail uf:S22.5 uf:S22.7", () => {
    service.readNoticePrefs.mockRejectedValue(readFailed("route 503", 503));
    draw("selling");
    expect(screen.getByRole("link", LINK)).toHaveAttribute(
      "href",
      "/my-listings/settings#notifications",
    );
    expect(en["notices.settings.title"]).toBe("Notification settings");
    expect(service.readNoticePrefs).not.toHaveBeenCalled();
    expect(screen.queryByTestId("notice-settings-link-failed")).toBeNull();
  });

  it("NSLK-2 the Admin panel's link leads to My settings at the Notifications section, drawn while the person reads staff notices: none while the read is out, none when the door answers staff null uf:A40.4", async () => {
    service.readNoticePrefs.mockResolvedValueOnce(SELLER_ONLY);
    const none = draw("admin");
    expect(screen.queryByRole("link")).toBeNull();
    await waitFor(() => expect(service.readNoticePrefs).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("link")).toBeNull();
    expect(none.container).toBeEmptyDOMElement();
    none.unmount();

    service.readNoticePrefs.mockResolvedValueOnce(STAFF);
    draw("admin");
    expect(await screen.findByRole("link", LINK)).toHaveAttribute(
      "href",
      "/settings#notifications",
    );
  });

  it("NSLK-3 the Account panel has no kind of notice today, so no link: none while the read is out, none when it answers no Account kind (a staff member's Staff work is not the Account panel's); an Account kind draws the link to /settings#notifications uf:S21.8", async () => {
    service.readNoticePrefs.mockResolvedValueOnce(SELLER_ONLY);
    const none = draw("account");
    expect(screen.queryByRole("link")).toBeNull();
    await waitFor(() => expect(service.readNoticePrefs).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("link")).toBeNull();
    none.unmount();

    service.readNoticePrefs.mockResolvedValueOnce(STAFF);
    const staff = draw("account");
    await waitFor(() => expect(service.readNoticePrefs).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole("link")).toBeNull();
    staff.unmount();

    service.readNoticePrefs.mockResolvedValueOnce(ACCOUNT_KIND);
    draw("account");
    expect(await screen.findByRole("link", LINK)).toHaveAttribute(
      "href",
      "/settings#notifications",
    );
  });

  /** INC-1666 — a page whose link waits on the read says a failed read in the link's place. */
  async function failedReadIsSaid(panel: "account" | "admin", answer: NoticePrefs) {
    service.readNoticePrefs
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValueOnce(answer);
    draw(panel);
    const failure = await screen.findByTestId("notice-settings-link-failed");
    expect(failure).toHaveAttribute("data-failure-class", "server 503");
    expect(await failureReasonOf(failure)).toBe("server");
    expect(screen.queryByRole("link", LINK)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByRole("link", LINK)).toHaveAttribute(
      "href",
      "/settings#notifications",
    );
    expect(screen.queryByTestId("notice-settings-link-failed")).toBeNull();
    expect(service.readNoticePrefs).toHaveBeenCalledTimes(2);
  }

  it("NSLK-4 the Account page's failed read is said in the link's place, one line with Retry, never a silent gap; Retry reads again and draws the link (INC-1666) uf:S21.9", async () => {
    await failedReadIsSaid("account", ACCOUNT_KIND);
  });

  it("NSLK-5 the Admin page's failed read is said in the link's place, one line with Retry, never a silent gap; Retry reads again and draws the link (INC-1666) uf:A40.5", async () => {
    await failedReadIsSaid("admin", STAFF);
  });
});
