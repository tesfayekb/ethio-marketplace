import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

const language = vi.hoisted(() => ({ value: "en" as "en" | "am" }));
const service = vi.hoisted(() => ({ readMyNotices: vi.fn(), markSeen: vi.fn() }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(language.value === "am" ? am : en, key),
      language.value,
    ),
    language: language.value,
    entities: { map: {}, lang: language.value },
  }),
}));
vi.mock("./notices-service", async (original) => ({
  ...(await original<typeof import("./notices-service")>()),
  readMyNotices: service.readMyNotices,
  markSeen: service.markSeen,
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
import { NotificationsPage } from "./notifications-page";

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <NotificationsPage />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  language.value = "en";
  service.readMyNotices.mockReset();
  service.markSeen.mockReset().mockResolvedValue(undefined);
});

describe("the Notifications page (Stage 2, LS2H Part 2)", () => {
  for (const width of [360, 768, 1280])
    for (const lang of ["en", "am"] as const) {
      const at = `at ${width} px in ${lang}`;
      const words = lang === "am" ? am : en;
      const setUp = () => {
        language.value = lang;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      };

      it(`NPS-1 ${at} draws loading, then the rows, and marks the member notices seen once`, async () => {
        setUp();
        service.readMyNotices.mockResolvedValue({ ...memberPage, next: null });
        draw();
        expect(screen.getByTestId("notice-list-loading")).toBeInTheDocument();
        expect(await screen.findByTestId("notice-list")).toBeInTheDocument();
        expect(screen.getByTestId("notifications-page")).toHaveTextContent(
          words["nav.notifications"],
        );
        expect(screen.getAllByTestId("notice-row")).toHaveLength(memberPage.items.length);
        await waitFor(() => expect(service.markSeen).toHaveBeenCalledTimes(1));
        expect(service.markSeen).toHaveBeenCalledWith("member");
      });

      it(`NPS-2 ${at} draws the empty line when there is no notice`, async () => {
        setUp();
        service.readMyNotices.mockResolvedValue({ items: [], next: null, unseen: 0 });
        draw();
        expect(await screen.findByTestId("notice-list-empty")).toHaveTextContent(
          words["account.overview.noNotifications"],
        );
      });

      it(`NPS-3 ${at} a failed read draws the failure with Retry and marks nothing seen`, async () => {
        setUp();
        service.readMyNotices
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

  it("NPS-4 Show more asks for the page after the answered id, and never marks seen again", async () => {
    service.readMyNotices
      .mockResolvedValueOnce(memberPage)
      .mockResolvedValueOnce({ items: [], next: null, unseen: 0 });
    draw();
    fireEvent.click(await screen.findByRole("button", { name: en["notices.more"] }));
    await waitFor(() => expect(service.readMyNotices).toHaveBeenCalledTimes(2));
    expect(service.readMyNotices).toHaveBeenNthCalledWith(1, 20, null);
    expect(service.readMyNotices).toHaveBeenNthCalledWith(2, 20, memberPage.next);
    await waitFor(() => expect(screen.queryByTestId("notice-list-more")).toBeNull());
    expect(service.markSeen).toHaveBeenCalledTimes(1);
  });

  it("NPS-5 a refused seen mark changes nothing on the page", async () => {
    service.readMyNotices.mockResolvedValue({ ...memberPage, next: null });
    service.markSeen.mockRejectedValue(readFailed("rateLimited:notice_seen"));
    draw();
    expect(await screen.findByTestId("notice-list")).toBeInTheDocument();
    await waitFor(() => expect(service.markSeen).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("notice-list-failed")).toBeNull();
  });
});
