import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * LS3B (INC-1658) — the link from a panel's Notifications page to its notice settings (S21.8,
 * S22.5, A40.4). Seams: the router's Link and the settings door; the words are the catalogue.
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

describe("the link to a panel's notice settings (LS3B, INC-1658)", () => {
  it("NSLK-1 the Seller panel's link leads to its Settings page at the Notifications section, and asks the door nothing uf:S22.5", () => {
    draw("selling");
    expect(screen.getByRole("link", LINK)).toHaveAttribute(
      "href",
      "/my-listings/settings#notifications",
    );
    expect(en["notices.settings.title"]).toBe("Notification settings");
    expect(service.readNoticePrefs).not.toHaveBeenCalled();
  });

  it("NSLK-2 the Admin panel's link leads to Admin's Settings page at the Notifications section uf:A40.4", () => {
    draw("admin");
    expect(screen.getByRole("link", LINK)).toHaveAttribute("href", "/admin/settings#notifications");
    expect(service.readNoticePrefs).not.toHaveBeenCalled();
  });

  it("NSLK-3 the Account panel has no kind of notice today, so no link: none while the read is out, none when it answers no Account kind, none when it fails; an Account kind draws the link to /settings#notifications uf:S21.8", async () => {
    service.readNoticePrefs.mockResolvedValueOnce({
      events: [{ event: "listing.held", panel: "selling", channels: [] }],
      staff: null,
    });
    const none = draw("account");
    expect(screen.queryByRole("link")).toBeNull();
    await waitFor(() => expect(service.readNoticePrefs).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("link")).toBeNull();
    none.unmount();

    service.readNoticePrefs.mockRejectedValueOnce(readFailed("route 503", 503));
    const failed = draw("account");
    await waitFor(() => expect(service.readNoticePrefs).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole("link")).toBeNull();
    failed.unmount();

    service.readNoticePrefs.mockResolvedValueOnce({
      events: [{ event: "later.event", panel: "account", channels: [] }],
      staff: null,
    });
    draw("account");
    expect(await screen.findByRole("link", LINK)).toHaveAttribute(
      "href",
      "/settings#notifications",
    );
  });
});
