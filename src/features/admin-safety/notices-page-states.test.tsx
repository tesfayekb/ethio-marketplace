import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

const state = vi.hoisted(() => ({
  language: "en" as "en" | "am",
  may: true,
  readAdminNotices: vi.fn(),
  markSeen: vi.fn(),
}));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      // A key Amharic does not hold yet reads English, as the provider's own fallback does.
      (key: string) => ownValue(state.language === "am" ? am : en, key) ?? ownValue(en, key),
      state.language,
    ),
    language: state.language,
    entities: { map: {}, lang: state.language },
  }),
}));
vi.mock("@/features/notices/notices-service", async (original) => ({
  ...(await original<typeof import("@/features/notices/notices-service")>()),
  readAdminNotices: state.readAdminNotices,
  markSeen: state.markSeen,
}));
// The link has its own test (notice-settings-link.test.tsx); here, only its place.
vi.mock("@/features/notices/notice-settings-link", () => ({
  NoticeSettingsLink: ({ panel }: { panel: string }) => (
    <div data-testid="notice-settings-link-stub" data-panel={panel} />
  ),
}));
vi.mock("@/features/permissions/use-may-call", () => ({
  useMayCall: () => ({ mayCall: () => state.may, loading: false, error: null }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { staffPage } from "@/features/notices/notice-fixture";
import { SafetyNoticesPage } from "./notices-page";

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SafetyNoticesPage />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  state.language = "en";
  state.may = true;
  state.readAdminNotices.mockReset();
  state.markSeen.mockReset().mockResolvedValue(undefined);
});

describe("the staff Notices page (Stage 2, LS2H Part 2)", () => {
  for (const width of [360, 768, 1280])
    for (const lang of ["en", "am"] as const) {
      const at = `at ${width} px in ${lang}`;
      const words = lang === "am" ? am : en;
      const setUp = () => {
        state.language = lang;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      };

      it(`SNPG-1 ${at} draws its title "Notifications", no AI and safety tab, the rows, and marks the Admin panel seen once uf:A40.1`, async () => {
        setUp();
        // The list holds a notice written for no market (its country is null) and the page still draws it.
        expect(staffPage.items.some((item) => item.country === null)).toBe(true);
        state.readAdminNotices.mockResolvedValue(staffPage);
        draw();
        expect(screen.getByTestId("admin-section-safetyNotices")).toHaveTextContent(
          words["nav.notifications"],
        );
        // LS3B (INC-1659) — a top row of the menu: the page is no tab of the AI and safety area.
        expect(screen.queryByTestId("safety-tabs")).toBeNull();
        expect(screen.queryByTestId("safety-purpose")).toBeNull();
        expect(await screen.findByTestId("staff-notice-list")).toBeInTheDocument();
        expect(screen.getAllByTestId("staff-notice-row")).toHaveLength(staffPage.items.length);
        await waitFor(() => expect(state.markSeen).toHaveBeenCalledTimes(1));
        expect(state.markSeen).toHaveBeenCalledWith("admin");
      });

      it(`SNPG-2 ${at} a failed read draws the failure with Retry and marks nothing seen uf:A40.1`, async () => {
        setUp();
        state.readAdminNotices
          .mockRejectedValueOnce(readFailed("route 503", 503))
          .mockResolvedValueOnce({ items: [], next: null, unseen: 0 });
        draw();
        expect(await screen.findByTestId("staff-notice-list-failed")).toBeInTheDocument();
        expect(state.markSeen).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: words["common.retry"] }));
        expect(await screen.findByTestId("staff-notice-list-empty")).toHaveTextContent(
          ownValue(words, "notices.empty.admin") ?? en["notices.empty.admin"],
        );
      });
    }

  it("SNPG-6 the page draws no settings block (INC-1658); the link to the staff notice settings sits under the list in every state of it (rows, empty, failed), and the list reads the Admin panel's door uf:A40.4", async () => {
    const link = () => screen.getByTestId("notice-settings-link-stub");
    const under = (testid: string) =>
      screen.getByTestId(testid).compareDocumentPosition(link()) & Node.DOCUMENT_POSITION_FOLLOWING;
    state.readAdminNotices.mockResolvedValue({ ...staffPage, next: null });
    const rows = draw();
    await screen.findByTestId("staff-notice-list");
    expect(link()).toHaveAttribute("data-panel", "admin");
    expect(under("staff-notice-list")).not.toBe(0);
    expect(screen.queryByTestId("notice-settings")).toBeNull();
    expect(state.readAdminNotices).toHaveBeenCalledWith(20, null);
    rows.unmount();
    state.readAdminNotices.mockResolvedValue({ items: [], next: null, unseen: 0 });
    const empty = draw();
    await screen.findByTestId("staff-notice-list-empty");
    expect(under("staff-notice-list-empty")).not.toBe(0);
    empty.unmount();
    state.readAdminNotices.mockRejectedValue(readFailed("route 503", 503));
    draw();
    await screen.findByTestId("staff-notice-list-failed");
    expect(under("staff-notice-list-failed")).not.toBe(0);
  });

  it("SNPG-4 a person who may not read the staff notices is never read for them", () => {
    state.may = false;
    draw();
    expect(screen.queryByTestId("staff-notice-list")).toBeNull();
    expect(screen.queryByTestId("notice-settings-link-stub")).toBeNull();
    expect(state.readAdminNotices).not.toHaveBeenCalled();
    expect(state.markSeen).not.toHaveBeenCalled();
  });

  it("SNPG-5 a refused staff seen mark changes nothing on the page and is logged once", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    state.readAdminNotices.mockResolvedValue({ ...staffPage, next: null });
    state.markSeen.mockRejectedValue(new Error("rateLimited:notice_seen"));
    draw();
    expect(await screen.findByTestId("staff-notice-list")).toBeInTheDocument();
    await waitFor(() =>
      expect(errors).toHaveBeenCalledWith(
        expect.stringContaining("[client-error] notices.markSeen failed to load:"),
      ),
    );
    expect(screen.queryByTestId("staff-notice-list-failed")).toBeNull();
    errors.mockRestore();
  });
});
