import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";
import { parseDay, nextDayStart } from "@/components/shell/date-day";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  language: "en",
  permissions: [] as string[],
  error: null as unknown,
  every: vi.fn(),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key) => ownValue(state.language === "en" ? en : am, key), state.language),
    publicLanguages: [{ code: "om", name_native: "Afaan Oromo" }],
  }),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: state.error }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useRouterState: ({ select }: { select: (s: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({
    to,
    params,
    search,
    children,
    ...rest
  }: {
    to: string;
    params?: { listingId: string };
    search?: { ad?: string };
    children: ReactNode;
  }) => (
    <a
      href={
        (params === undefined ? to : to.replace("$listingId", params.listingId)) +
        (search?.ad === undefined ? "" : `?ad=${search.ad}`)
      }
      {...rest}
    >
      {children}
    </a>
  ),
}));
import { SafetyLogPage } from "./log-page";

const AD = "11111111-1111-4111-8111-111111111111";
const AT = "2026-11-26T12:00:00Z";
// Synthetic contract answers, never sampled production verdicts or private dial values.
function verdict(id = "one", over: Record<string, unknown> = {}) {
  return {
    id,
    listing_id: AD,
    title: "Synthetic test ad",
    pass: "rules",
    decision: "pass",
    codes: [],
    language: "en",
    blocked: false,
    rules_version: null,
    model: null,
    at: AT,
    job_outcome: "none",
    ...over,
  };
}
const word = (key: string) => ownValue(state.language === "en" ? en : am, key) ?? key;
function draw(ad?: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("log-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <SafetyLogPage {...(ad === undefined ? {} : { ad })} onEveryAd={state.every} />
      </QueryClientProvider>
    </Shell>,
  );
  return client;
}
const next = () => screen.getByRole("button", { name: word("prim.table.next") });
const previous = () => screen.getByRole("button", { name: word("prim.table.previous") });
const findRow = (id: string) => screen.findAllByTestId(`safety-log-row-${id}`);
const widthBefore = window.innerWidth;
beforeAll(async () => {
  await import("@/components/shell/date-calendar");
  await import("@/components/shell/filter-panel-body");
}, 30_000);
beforeEach(() => {
  state.language = "en";
  state.error = null;
  state.rpc.mockReset();
  state.every.mockReset();
  state.permissions = [
    doorPermission("admin_screening_log"),
    doorPermission("admin_listing_detail"),
  ];
  state.rpc.mockResolvedValue({ data: { rows: [verdict()], more: false }, error: null });
  localStorage.clear();
  forgetTableViewsForTests();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: widthBefore });
});

describe("SAF-L decision log controls", () => {
  for (const width of [360, 768, 1280])
    for (const language of ["en", "am"]) {
      it(`SAF-L5 ${width}px ${language} Next follows more and Previous returns to a server page; a filter resets the pager uf:A36.6`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        state.rpc.mockImplementation(async (_name: string, input: { p_offset: number }) => ({
          data: {
            rows: [verdict(input.p_offset === 0 ? "first-page" : "next-page")],
            more: input.p_offset === 0,
          },
          error: null,
        }));
        draw();
        await findRow("first-page");
        expect(previous()).toBeDisabled();
        expect(next()).toBeEnabled();
        fireEvent.click(next());
        await findRow("next-page");
        expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_log", { p_offset: 1 });
        expect(next()).toBeDisabled();
        expect(previous()).toBeEnabled();
        fireEvent.click(previous());
        await findRow("first-page");
        expect(previous()).toBeDisabled();
        await waitFor(() => expect(next()).toBeEnabled());
        fireEvent.click(next());
        await findRow("next-page");
        fireEvent.click(screen.getByTestId("safety-log-filters"));
        fireEvent.click(
          await screen.findByRole("combobox", { name: word("admin.safety.log.filter.decision") }),
        );
        fireEvent.click(
          await screen.findByRole("option", { name: word("admin.safety.log.decision.hold") }),
        );
        await waitFor(() =>
          expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_log", {
            p_offset: 0,
            p_decision: "hold",
          }),
        );
        fireEvent.click(screen.getByTestId("safety-log-filters-done"));
        await waitFor(() => expect(previous()).toBeDisabled());
      });
      it(`SAF-L6 ${width}px ${language} four decision choices, each sends its value; remove and Clear all send no fifth decision uf:A36.7`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        draw();
        await findRow("one");
        fireEvent.click(screen.getByTestId("safety-log-filters"));
        for (const decision of ["pass", "reduce", "refuse", "hold"]) {
          fireEvent.click(
            await screen.findByRole("combobox", { name: word("admin.safety.log.filter.decision") }),
          );
          expect(
            screen.queryByRole("option", { name: word("admin.safety.log.decision.none") }),
          ).toBeNull();
          fireEvent.click(
            await screen.findByRole("option", {
              name: word(`admin.safety.log.decision.${decision}`),
            }),
          );
          await waitFor(() =>
            expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_log", {
              p_offset: 0,
              p_decision: decision,
            }),
          );
        }
        fireEvent.click(screen.getByTestId("safety-log-filters-done"));
        const chip = screen.getByTestId("safety-log-chips-chip-decision");
        expect(chip).toHaveTextContent(word("admin.safety.log.decision.hold"));
        fireEvent.click(
          within(chip).getByRole("button", {
            name: `${word("prim.table.removeFilter")} — ${word("admin.safety.log.decision.hold")}`,
          }),
        );
        await waitFor(() =>
          expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_log", { p_offset: 0 }),
        );
        fireEvent.click(screen.getByTestId("safety-log-filters"));
        fireEvent.click(
          await screen.findByRole("combobox", { name: word("admin.safety.log.filter.decision") }),
        );
        fireEvent.click(
          await screen.findByRole("option", { name: word("admin.safety.log.decision.pass") }),
        );
        fireEvent.click(screen.getByTestId("safety-log-filters-clear"));
        fireEvent.click(screen.getByTestId("safety-log-filters-done"));
        expect(screen.queryByTestId("safety-log-chips-chip-decision")).toBeNull();
      });
      it(`SAF-L7 ${width}px ${language} days use local starts, last day refuses an earlier day, stored reversed pair drops uf:A36.8`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        localStorage.setItem(
          "ethio:view:log-test:safety-log",
          JSON.stringify({
            v: 1,
            dates: { "safety-log-dates": { from: "2026-11-10", to: "2026-11-20" } },
          }),
        );
        draw();
        await findRow("one");
        expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_log", {
          p_offset: 0,
          p_from: parseDay("2026-11-10")?.toISOString(),
          p_to: nextDayStart("2026-11-20")?.toISOString(),
        });
        fireEvent.click(screen.getByTestId("safety-log-filters"));
        fireEvent.click(await screen.findByTestId("safety-log-dates-to"));
        const forbidden = await screen.findByTestId("safety-log-dates-to-day-2026-11-09");
        expect(forbidden).toBeDisabled();
        const before = state.rpc.mock.calls.length;
        fireEvent.click(forbidden);
        expect(state.rpc).toHaveBeenCalledTimes(before);
        fireEvent.click(screen.getByTestId("safety-log-dates-to-day-2026-11-15"));
        await waitFor(() =>
          expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_log", {
            p_offset: 0,
            p_from: parseDay("2026-11-10")?.toISOString(),
            p_to: nextDayStart("2026-11-15")?.toISOString(),
          }),
        );
        cleanup();
        localStorage.setItem(
          "ethio:view:log-test:safety-log",
          JSON.stringify({
            v: 1,
            dates: { "safety-log-dates": { from: "2026-11-20", to: "2026-11-10" } },
          }),
        );
        forgetTableViewsForTests();
        state.rpc.mockClear();
        draw();
        await findRow("one");
        expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_log", { p_offset: 0 });
      });
      it(`SAF-L8 ${width}px ${language} one ad preserves the door’s oldest-first rows, names the order and clears through Every ad uf:A36.9`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        state.rpc.mockResolvedValue({
          data: {
            rows: [verdict("older", { at: "2026-11-25T12:00:00Z" }), verdict("newer")],
            more: false,
          },
          error: null,
        });
        draw(AD);
        await findRow("older");
        expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_log", {
          p_offset: 0,
          p_listing: AD,
        });
        expect(screen.getByTestId("safety-log-order")).toHaveTextContent(
          word("admin.safety.log.oneAd"),
        );
        expect(
          within(screen.getByTestId("safety-log-order"))
            .getByRole("link", { name: word("admin.safety.exceptions.openAd") })
            .getAttribute("href"),
        ).toBe(`/admin/listings/${AD}`);
        const ids = screen
          .getAllByTestId(/^safety-log-row-/)
          .map((row) => row.getAttribute("data-testid"));
        expect(ids.indexOf("safety-log-row-older")).toBeLessThan(
          ids.indexOf("safety-log-row-newer"),
        );
        fireEvent.click(screen.getByRole("button", { name: word("admin.safety.log.everyAd") }));
        expect(state.every).toHaveBeenCalledOnce();
      });
    }
});
