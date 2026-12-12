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
  readStaffNotices: vi.fn(),
  markSeen: vi.fn(),
}));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    language: state.language,
    entities: { map: {}, lang: state.language },
  }),
}));
vi.mock("@/features/notices/notices-service", async (original) => ({
  ...(await original<typeof import("@/features/notices/notices-service")>()),
  readStaffNotices: state.readStaffNotices,
  markSeen: state.markSeen,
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
  state.readStaffNotices.mockReset();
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

      it(`SNPG-1 ${at} draws its title, its tab, the rows, and marks staff notices seen once`, async () => {
        setUp();
        // The list holds a notice written for no market (its country is null) and the page still draws it.
        expect(staffPage.items.some((item) => item.country === null)).toBe(true);
        state.readStaffNotices.mockResolvedValue(staffPage);
        draw();
        expect(screen.getByTestId("admin-section-safetyNotices")).toHaveTextContent(
          words["admin.section.safetyNotices.title"],
        );
        const tab = screen.getByTestId("safety-tab-notices");
        expect(tab).toHaveAttribute("aria-current", "page");
        expect(tab).toHaveTextContent(words["admin.safety.tabs.notices"]);
        expect(await screen.findByTestId("staff-notice-list")).toBeInTheDocument();
        expect(screen.getAllByTestId("staff-notice-row")).toHaveLength(staffPage.items.length);
        await waitFor(() => expect(state.markSeen).toHaveBeenCalledTimes(1));
        expect(state.markSeen).toHaveBeenCalledWith("staff");
      });

      it(`SNPG-2 ${at} a failed read draws the failure with Retry and marks nothing seen`, async () => {
        setUp();
        state.readStaffNotices
          .mockRejectedValueOnce(readFailed("route 503", 503))
          .mockResolvedValueOnce({ items: [], next: null, unseen: 0 });
        draw();
        expect(await screen.findByTestId("staff-notice-list-failed")).toBeInTheDocument();
        expect(state.markSeen).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: words["common.retry"] }));
        expect(await screen.findByTestId("staff-notice-list-empty")).toHaveTextContent(
          words["account.overview.noNotifications"],
        );
      });
    }

  it("SNPG-4 a person who may not read the staff notices is never read for them", () => {
    state.may = false;
    draw();
    expect(screen.queryByTestId("staff-notice-list")).toBeNull();
    expect(state.readStaffNotices).not.toHaveBeenCalled();
    expect(state.markSeen).not.toHaveBeenCalled();
  });

  it("SNPG-5 a refused staff seen mark changes nothing on the page and is logged once", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    state.readStaffNotices.mockResolvedValue({ ...staffPage, next: null });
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
