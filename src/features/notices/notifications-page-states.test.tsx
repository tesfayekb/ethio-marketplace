import { QueryClient, QueryClientProvider, focusManager } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

const language = vi.hoisted(() => ({ value: "en" as "en" | "am" }));
const service = vi.hoisted(() => ({ readPanelNotices: vi.fn(), markSeen: vi.fn() }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      // A key Amharic does not hold yet reads English, as the provider's own fallback does.
      (key: string) => ownValue(language.value === "am" ? am : en, key) ?? ownValue(en, key),
      language.value,
    ),
    language: language.value,
    entities: { map: {}, lang: language.value },
  }),
}));
vi.mock("./notices-service", async (original) => ({
  ...(await original<typeof import("./notices-service")>()),
  readPanelNotices: service.readPanelNotices,
  markSeen: service.markSeen,
}));
// The link has its own test (notice-settings-link.test.tsx); here, only its place.
vi.mock("./notice-settings-link", () => ({
  NoticeSettingsLink: ({ panel }: { panel: string }) => (
    <div data-testid="notice-settings-link-stub" data-panel={panel} />
  ),
}));
vi.mock("@/components/shell/page-guide", () => ({ PageGuide: () => null }));
vi.mock("@/components/layout/page-shell", () => ({
  PageShell: ({ children, ...rest }: { children: ReactNode }) => <main {...rest}>{children}</main>,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { memberPage } from "./notice-fixture";
import { MEMBER_NOTICES_KEY } from "./notices-service";
import { NotificationsPage } from "./notifications-page";

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <NotificationsPage />
    </QueryClientProvider>,
  );
  return client;
}

beforeEach(() => {
  language.value = "en";
  service.readPanelNotices.mockReset();
  service.markSeen.mockReset().mockResolvedValue(undefined);
});

describe("the Account panel's Notifications page (Stage 3, LS3A)", () => {
  for (const width of [360, 768, 1280])
    for (const lang of ["en", "am"] as const) {
      const at = `at ${width} px in ${lang}`;
      const words = lang === "am" ? am : en;
      const setUp = () => {
        language.value = lang;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      };

      it(`NPS-1 ${at} draws loading, then the Account panel's rows, and marks the Account panel seen once uf:S21.1`, async () => {
        setUp();
        service.readPanelNotices.mockResolvedValue({ ...memberPage, next: null });
        draw();
        expect(screen.getByTestId("notice-list-loading")).toBeInTheDocument();
        expect(await screen.findByTestId("notice-list")).toBeInTheDocument();
        expect(screen.getByTestId("notifications-page")).toHaveTextContent(
          words["nav.notifications"],
        );
        expect(screen.getAllByTestId("notice-row")).toHaveLength(memberPage.items.length);
        await waitFor(() => expect(service.markSeen).toHaveBeenCalledTimes(1));
        expect(service.markSeen).toHaveBeenCalledWith("account");
        expect(service.readPanelNotices).toHaveBeenCalledWith("account", 20, null);
      });

      it(`NPS-2 ${at} draws the Account panel's empty line, which says where the ad notices are uf:S21.2`, async () => {
        setUp();
        service.readPanelNotices.mockResolvedValue({ items: [], next: null, unseen: 0 });
        draw();
        expect(await screen.findByTestId("notice-list-empty")).toHaveTextContent(
          ownValue(words, "notices.empty.account") ?? en["notices.empty.account"],
        );
        expect(en["notices.empty.account"]).toContain(en["panel.myListings"]);
      });

      it(`NPS-3 ${at} a failed read draws the failure with Retry and marks nothing seen uf:S21.1`, async () => {
        setUp();
        service.readPanelNotices
          .mockRejectedValueOnce(readFailed("route 503", 503))
          .mockResolvedValueOnce({ items: [], next: null, unseen: 0 });
        draw();
        const failure = await screen.findByTestId("notice-list-failed");
        expect(failure).toHaveAttribute("data-failure-class", "server 503");
        expect(service.markSeen).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: words["common.retry"] }));
        expect(await screen.findByTestId("notice-list-empty")).toBeInTheDocument();
        await waitFor(() => expect(service.markSeen).toHaveBeenCalledTimes(1));
      });
    }

  it("NPS-8 the page draws no settings block (INC-1658); the link to the panel's notice settings sits under the list in every state of it: rows, empty and failed uf:S21.8", async () => {
    const link = () => screen.getByTestId("notice-settings-link-stub");
    const under = (testid: string) =>
      screen.getByTestId(testid).compareDocumentPosition(link()) & Node.DOCUMENT_POSITION_FOLLOWING;
    service.readPanelNotices.mockResolvedValue({ ...memberPage, next: null });
    draw();
    await screen.findByTestId("notice-list");
    expect(link()).toHaveAttribute("data-panel", "account");
    expect(under("notice-list")).not.toBe(0);
    expect(screen.queryByTestId("notice-settings")).toBeNull();
    cleanup();
    service.readPanelNotices.mockResolvedValue({ items: [], next: null, unseen: 0 });
    draw();
    await screen.findByTestId("notice-list-empty");
    expect(under("notice-list-empty")).not.toBe(0);
    cleanup();
    service.readPanelNotices.mockRejectedValue(readFailed("route 503", 503));
    draw();
    await screen.findByTestId("notice-list-failed");
    expect(under("notice-list-failed")).not.toBe(0);
  });

  it("NPS-4 Show more asks for the page after the answered id, and never marks seen again uf:S21.3", async () => {
    service.readPanelNotices
      .mockResolvedValueOnce(memberPage)
      .mockResolvedValueOnce({ items: [], next: null, unseen: 0 });
    draw();
    fireEvent.click(await screen.findByRole("button", { name: en["notices.more"] }));
    await waitFor(() => expect(service.readPanelNotices).toHaveBeenCalledTimes(2));
    expect(service.readPanelNotices).toHaveBeenNthCalledWith(1, "account", 20, null);
    expect(service.readPanelNotices).toHaveBeenNthCalledWith(2, "account", 20, memberPage.next);
    await waitFor(() => expect(screen.queryByTestId("notice-list-more")).toBeNull());
    expect(service.markSeen).toHaveBeenCalledTimes(1);
  });

  it("NPS-5 a refused seen mark changes nothing on the page and is logged once uf:S21.4", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    service.readPanelNotices.mockResolvedValue({ ...memberPage, next: null });
    service.markSeen.mockRejectedValue(readFailed("rateLimited:notice_seen"));
    draw();
    expect(await screen.findByTestId("notice-list")).toBeInTheDocument();
    await waitFor(() => expect(service.markSeen).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("notice-list-failed")).toBeNull();
    const logged = () =>
      errors.mock.calls.filter(([line]) =>
        String(line).includes("[client-error] notices.markSeen failed to load:"),
      );
    await waitFor(() => expect(logged()).toHaveLength(1));
    errors.mockRestore();
  });

  it("NPS-7 a window focus after Show more keeps every row drawn (INC-1594)", async () => {
    const [head] = memberPage.items;
    if (head === undefined) throw new Error("fixture empty");
    const rows = memberPage.items.length;
    service.readPanelNotices
      .mockResolvedValueOnce(memberPage)
      .mockResolvedValueOnce({ items: [{ ...head, id: "further-notice" }], next: null, unseen: 1 })
      .mockResolvedValue({ ...memberPage, next: null });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 0, refetchOnWindowFocus: true } },
    });
    render(
      <QueryClientProvider client={client}>
        <NotificationsPage />
      </QueryClientProvider>,
    );
    fireEvent.click(await screen.findByRole("button", { name: en["notices.more"] }));
    await waitFor(() => expect(screen.getAllByTestId("notice-row")).toHaveLength(rows + 1));
    await act(async () => {
      focusManager.setFocused(false);
      focusManager.setFocused(true);
    });
    expect(screen.getAllByTestId("notice-row")).toHaveLength(rows + 1);
    expect(service.readPanelNotices).toHaveBeenCalledTimes(2);
    focusManager.setFocused(undefined);
  });

  it("NPS-6 a refetch of the first page after Show more draws the new first page alone, and its Show more reads from the new next", async () => {
    const [head] = memberPage.items;
    if (head === undefined) throw new Error("fixture empty");
    const rows = memberPage.items.length;
    // The new first page has one new notice on top, so the last old row is pushed off its end.
    const fresh = {
      items: [{ ...head, id: "fresh-notice" }, ...memberPage.items.slice(0, -1)],
      next: "fresh-next",
      unseen: 1,
    };
    service.readPanelNotices
      .mockResolvedValueOnce(memberPage)
      .mockResolvedValueOnce({ items: [{ ...head, id: "further-notice" }], next: null, unseen: 1 })
      .mockResolvedValueOnce(fresh)
      .mockResolvedValueOnce({ items: [], next: null, unseen: 1 });
    // Only the clock is held, so the two answers of the first page carry different stamps.
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      const client = draw();
      fireEvent.click(await screen.findByRole("button", { name: en["notices.more"] }));
      await waitFor(() => expect(screen.getAllByTestId("notice-row")).toHaveLength(rows + 1));
      expect(screen.queryByTestId("notice-list-more")).toBeNull();

      vi.setSystemTime(Date.now() + 1000);
      await act(async () => {
        await client.refetchQueries({ queryKey: MEMBER_NOTICES_KEY });
      });
      // The held further page is gone: the new first page alone, and its own Show more.
      await waitFor(() => expect(screen.getAllByTestId("notice-row")).toHaveLength(rows));
      fireEvent.click(screen.getByRole("button", { name: en["notices.more"] }));
      await waitFor(() => expect(service.readPanelNotices).toHaveBeenCalledTimes(4));
      expect(service.readPanelNotices).toHaveBeenNthCalledWith(3, "account", 20, null);
      expect(service.readPanelNotices).toHaveBeenNthCalledWith(4, "account", 20, "fresh-next");
    } finally {
      vi.useRealTimers();
    }
  });
});
