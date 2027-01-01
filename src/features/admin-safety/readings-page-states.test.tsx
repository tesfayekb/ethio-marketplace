import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sectionById, type AdminSectionId } from "@/features/admin/sections";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";
import { formatDate, formatNumber } from "@/lib/format";
import { formatCountryName } from "@/lib/reader-locale";
import { fill } from "@/lib/refusal";
import { ReaderError } from "@/lib/reader-failure";
import { ADMIN_NAV_ITEMS } from "@/features/admin/rail-items";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  language: "en",
  permissions: [] as string[],
  error: null as unknown,
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () =>
    i18nStandIn((key) => ownValue(state.language === "en" ? en : am, key), state.language),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({
    mayOpenSection: () => true,
    sectionPath: (section: AdminSectionId) => sectionById(section).path,
  }),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: state.error }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useRouterState: ({ select }: { select: (s: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({
    to,
    params,
    children,
    ...rest
  }: {
    to: string;
    params?: { listingId: string };
    children: ReactNode;
  }) => (
    <a href={params === undefined ? to : to.replace("$listingId", params.listingId)} {...rest}>
      {children}
    </a>
  ),
}));
import { SafetyReadingsPage } from "./readings-page";

const AD = "11111111-1111-4111-8111-111111111111";
const AT = "2026-12-07T12:00:00Z";
const MARKER = "22222222-2222-4222-8222-222222222222";
const MARKER_NAME = "Scratch marker name";
function reading(id = "one", over: Record<string, unknown> = {}) {
  return {
    verdict_id: id,
    listing_id: AD,
    title: "Scratch reading",
    country: "ZZ",
    pass: "rules",
    decision: "pass",
    codes: [],
    reason: "refusal",
    applied_at: null,
    at: AT,
    mark: null,
    marked_at: null,
    marked_by: null,
    marked_by_name: null,
    ...over,
  };
}
const word = (key: string) => ownValue(state.language === "en" ? en : am, key) ?? key;
function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("readings-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <SafetyReadingsPage />
      </QueryClientProvider>
    </Shell>,
  );
  return client;
}
const textOf = async (id: string) =>
  (await screen.findAllByTestId(`safety-readings-row-${id}`))
    .map((row) => row.textContent ?? "")
    .join(" ");
const next = () => screen.getByRole("button", { name: word("prim.table.next") });
const previous = () => screen.getByRole("button", { name: word("prim.table.previous") });
const widthBefore = window.innerWidth;
beforeEach(() => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
  state.language = "en";
  state.error = null;
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  state.permissions = [
    doorPermission("admin_screening_readings"),
    doorPermission("admin_screening_log"),
    doorPermission("admin_listing_detail"),
    doorPermission("admin_mark_reading"),
  ];
  state.rpc.mockResolvedValue({ data: { rows: [reading()], total: 1 }, error: null });
  localStorage.clear();
  forgetTableViewsForTests();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: widthBefore });
});
async function openMark(mark: "right" | "wrong") {
  const menu = await screen.findAllByRole("button", {
    name: `${word("prim.table.actions")} — Scratch reading`,
  });
  const button = menu.find(
    (element) => element.getAttribute("data-testid") === "safety-readings-actions-one-more",
  );
  if (button === undefined) throw new Error("the reading's actions are missing");
  button.focus();
  fireEvent.keyDown(button, { key: "Enter", code: "Enter" });
  fireEvent.click(
    await screen.findByRole("menuitem", { name: word(`admin.safety.readings.action.${mark}`) }),
  );
  return screen.findByRole("alertdialog");
}
async function submitMark(dialog: HTMLElement, mark: "right" | "wrong") {
  const field = within(dialog).getByRole("textbox", {
    name: new RegExp(word("admin.safety.confirm.reason")),
  });
  field.focus();
  let value = "";
  for (const key of "Scratch reason") {
    fireEvent.keyDown(field, { key });
    value += key;
    fireEvent.change(field, { target: { value } });
    fireEvent.keyUp(field, { key });
  }
  fireEvent.click(
    within(dialog).getByRole("button", { name: word(`admin.safety.readings.action.${mark}`) }),
  );
}

describe("D2 Readings page", () => {
  for (const width of [360, 768, 1280])
    for (const language of ["en", "am"]) {
      it(`SAF-RD1 ${width}px ${language} landing, heading, current tab, Columns and Guide uf:A37.1 uf:A37.2`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        draw();
        await textOf("one");
        expect(
          within(screen.getByTestId("safety-readings-header")).getByRole("heading", {
            name: word("admin.section.safetyReadings.title"),
            level: 1,
          }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole("link", { name: word("admin.safety.tabs.readings") }),
        ).toHaveAttribute("aria-current", "page");
        expect(
          screen.getByRole("link", { name: word("admin.safety.tabs.readings") }),
        ).toHaveAttribute("href", "/admin/safety/readings");
        expect(screen.getByRole("link", { name: word("admin.safety.tabs.log") })).toHaveAttribute(
          "href",
          "/admin/safety/log",
        );
        const section = sectionById("safetyReadings");
        expect(section).toMatchObject({
          path: "/admin/safety/readings",
          door: "admin_screening_readings",
          titleKey: "admin.section.safetyReadings.title",
          bodyKey: "admin.section.safetyReadings.body",
          navKey: "admin.safety.tabs.readings",
          group: "services",
        });
        const services =
          ADMIN_NAV_ITEMS.find((item) => item.id === "ad-group-services")?.children ?? [];
        const logIndex = services.findIndex((item) => item.path === "/admin/safety/log");
        expect(logIndex).toBeGreaterThanOrEqual(0);
        expect(services[logIndex + 1]?.path).toBe("/admin/safety/readings");
        fireEvent.click(screen.getByTestId("safety-readings-columns"));
        const columns = await screen.findByTestId("safety-readings-columns-panel");
        expect(within(columns).getByTestId("safety-readings-columns-ad")).toBeDisabled();
        const applied = within(columns).getByTestId("safety-readings-columns-applied");
        fireEvent.click(applied);
        expect(applied).not.toBeChecked();
        fireEvent.click(within(columns).getByTestId("safety-readings-columns-done"));
        await waitFor(() =>
          expect(screen.queryByTestId("safety-readings-columns-panel")).toBeNull(),
        );
        fireEvent.click(
          within(screen.getByTestId("safety-readings-toolbar")).getByRole("button", {
            name: word("prim.guide.open"),
          }),
        );
        const guide = await screen.findByRole("dialog");
        await waitFor(() =>
          expect(guide).toHaveTextContent(word("admin.safety.readings.guide.what")),
        );
        expect(guide).toHaveTextContent(word("admin.safety.readings.guide.how"));
        expect(
          within(guide).getByRole("link", { name: word("admin.safety.readings.guide.next") }),
        ).toHaveAttribute("href", "/admin/safety/log");
      });
      it(`SAF-RD2 ${width}px ${language} loading, empty and own failed read with Retry uf:A37.3`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        state.rpc.mockReturnValue(new Promise(() => {}));
        draw();
        expect(screen.getByTestId("safety-readings-loading")).toHaveTextContent(
          word("common.loading"),
        );
        cleanup();
        state.rpc.mockResolvedValue({ data: { rows: [], total: 0 }, error: null });
        draw();
        expect(await screen.findByTestId("safety-readings-empty")).toHaveTextContent(
          word("admin.safety.readings.empty"),
        );
        expect(screen.queryByRole("button", { name: word("prim.table.next") })).toBeNull();
        cleanup();
        state.rpc.mockResolvedValueOnce({
          data: null,
          error: { message: "rateLimited", code: "P0D01" },
        });
        draw();
        const failed = await screen.findByTestId("data-table-error");
        expect(failed).toHaveTextContent(word("failure.rateLimitedSoon"));
        state.rpc.mockResolvedValue({ data: { rows: [reading("retry")], total: 1 }, error: null });
        fireEvent.click(within(failed).getByRole("button", { name: word("common.retry") }));
        expect(await textOf("retry")).toContain("Scratch reading");
      });
      it(`SAF-RD3 ${width}px ${language} every pass, decision, reason and mark with applied and marked times and the marker's name, never an account id uf:A37.4`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        const passes = ["rules", "first", "second", "appeal", "person"],
          decisions = ["pass", "reduce", "refuse", "hold", null],
          reasons = ["refusal", "disagreement", "sample"],
          marks = ["right", "wrong", null];
        state.rpc.mockResolvedValue({
          data: {
            total: 5,
            rows: passes.map((pass, index) =>
              reading(`value-${index}`, {
                pass,
                decision: decisions[index],
                reason: reasons[index % 3],
                mark: marks[index % 3],
                applied_at: AT,
                marked_at: index < 2 ? AT : null,
                marked_by: index < 2 ? MARKER : null,
                marked_by_name: index === 0 ? MARKER_NAME : null,
                codes: [{ code: "scratch_code", box: "title", evidence: "Scratch evidence" }],
              }),
            ),
          },
          error: null,
        });
        draw();
        for (let index = 0; index < 5; index++) {
          const text = await textOf(`value-${index}`);
          expect(text).toContain(word(`admin.safety.log.pass.${passes[index]}`));
          expect(text).toContain(word(`admin.safety.log.decision.${decisions[index] ?? "none"}`));
          expect(text).toContain(word(`admin.safety.readings.reason.${reasons[index % 3]}`));
          expect(text).toContain(word(`admin.safety.readings.mark.${marks[index % 3] ?? "none"}`));
          expect(text).toContain(formatDate("dayTime", AT, language));
          expect(text).toContain(formatCountryName("ZZ", language));
          for (const value of ["scratch_code", "title", "Scratch evidence"])
            expect(text).toContain(value);
          expect(text).not.toContain(MARKER);
          // INC-1529: the marked reading with a named marker draws the name; a marker with no name and an
          // unmarked reading draw none.
          if (index === 0) expect(text).toContain(MARKER_NAME);
          else expect(text).not.toContain(MARKER_NAME);
        }
      });
      it(`SAF-RD4 ${width}px ${language} risk absent, null and numeric; ad link only with its door uf:A37.5`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        draw();
        await textOf("one");
        expect(screen.queryByTestId("safety-readings-columns-risk")).toBeNull();
        expect(
          screen
            .getAllByRole("link", { name: "Scratch reading" })
            .every((link) => link.getAttribute("href") === `/admin/listings/${AD}`),
        ).toBe(true);
        cleanup();
        state.permissions = [doorPermission("admin_screening_readings")];
        state.rpc.mockResolvedValue({
          data: {
            total: 2,
            rows: [reading("null", { risk: null }), reading("number", { risk: 0.75 })],
          },
          error: null,
        });
        draw();
        expect(await textOf("null")).toContain(word("admin.safety.log.none"));
        expect(await textOf("number")).toContain(formatNumber(0.75, language, "exact"));
        expect(screen.queryByRole("link", { name: "Scratch reading" })).toBeNull();
        fireEvent.click(screen.getByTestId("safety-readings-columns"));
        expect(await screen.findByTestId("safety-readings-columns-risk")).toBeInTheDocument();
      });
      it(`SAF-RD5 ${width}px ${language} server pagination, two mark choices reset page and size at most 50 uf:A37.6`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        state.rpc.mockResolvedValue({ data: { total: 80, rows: [reading()] }, error: null });
        draw();
        await textOf("one");
        expect(state.rpc).toHaveBeenCalledWith("admin_screening_readings", {
          p_marked: false,
          p_limit: 25,
          p_offset: 0,
        });
        expect(previous()).toBeDisabled();
        expect(next()).toBeEnabled();
        await waitFor(() => expect(next()).toBeEnabled());
        fireEvent.click(next());
        await waitFor(() =>
          expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_readings", {
            p_marked: false,
            p_limit: 25,
            p_offset: 25,
          }),
        );
        await waitFor(() => expect(previous()).toBeEnabled());
        fireEvent.click(previous());
        await waitFor(() =>
          expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_readings", {
            p_marked: false,
            p_limit: 25,
            p_offset: 0,
          }),
        );
        await waitFor(() => expect(next()).toBeEnabled());
        fireEvent.click(next());
        await waitFor(() => expect(previous()).toBeEnabled());
        fireEvent.click(screen.getByTestId("safety-readings-filters"));
        const marked = await screen.findByRole("switch", {
          name: word("admin.safety.readings.marked"),
        });
        expect(marked).not.toBeChecked();
        fireEvent.click(marked);
        await waitFor(() =>
          expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_readings", {
            p_marked: true,
            p_limit: 25,
            p_offset: 0,
          }),
        );
        fireEvent.click(screen.getByTestId("safety-readings-filters-done"));
        const chip = screen.getByTestId("safety-readings-chips-chip-marked");
        expect(chip).toHaveTextContent(word("admin.safety.readings.marked"));
        fireEvent.click(screen.getByTestId("safety-readings-filters"));
        const unmarked = await screen.findByRole("switch", {
          name: word("admin.safety.readings.marked"),
        });
        expect(unmarked).toBeChecked();
        fireEvent.click(unmarked);
        await waitFor(() =>
          expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_readings", {
            p_marked: false,
            p_limit: 25,
            p_offset: 0,
          }),
        );
        fireEvent.click(screen.getByTestId("safety-readings-filters-done"));
        expect(screen.queryByTestId("safety-readings-chips-chip-marked")).toBeNull();
        fireEvent.click(screen.getByTestId("safety-readings-filters"));
        fireEvent.click(
          await screen.findByRole("switch", { name: word("admin.safety.readings.marked") }),
        );
        fireEvent.click(screen.getByTestId("safety-readings-filters-done"));
        fireEvent.click(screen.getByTestId("safety-readings-chips-chip-marked-remove"));
        await waitFor(() =>
          expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_readings", {
            p_marked: false,
            p_limit: 25,
            p_offset: 0,
          }),
        );
        const size = screen.getByRole("combobox", { name: word("prim.table.pageSize") });
        expect(
          within(size)
            .getAllByRole("option")
            .map((option) => option.getAttribute("value")),
        ).toEqual(["25", "50"]);
        fireEvent.change(size, { target: { value: "50" } });
        await waitFor(() =>
          expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_readings", {
            p_marked: false,
            p_limit: 50,
            p_offset: 0,
          }),
        );
      });
    }
  for (const language of ["en", "am"])
    for (const mark of ["right", "wrong"] as const) {
      it(`SAF-RD6 360px ${language} ${mark} guarded save rereads and removes marked row uf:A37.7`, async () => {
        state.language = language;
        let written = false;
        state.rpc.mockImplementation(async (name: string, args?: { p_mark?: string }) =>
          name === "admin_mark_reading"
            ? ((written = true), { data: { ok: true, mark: args?.p_mark }, error: null })
            : { data: { total: written ? 0 : 1, rows: written ? [] : [reading()] }, error: null },
        );
        draw();
        await textOf("one");
        const dialog = await openMark(mark);
        await submitMark(dialog, mark);
        await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
        expect(state.guard).toHaveBeenCalledTimes(1);
        expect(state.rpc).toHaveBeenCalledWith("admin_mark_reading", {
          p_verdict: "one",
          p_mark: mark,
          p_reason: "Scratch reason",
        });
        expect(await screen.findByTestId("safety-readings-empty")).toBeInTheDocument();
        expect(screen.getByTestId("safety-readings-notice")).toHaveTextContent(
          word("admin.safety.readings.done"),
        );
      });
    }
  const refusals = [
    ["noteRequired", "admin.safety.confirm.reasonRequired"],
    ["noteTooLong", "admin.safety.confirm.reasonTooLong"],
    ["badValue:mark", "admin.safety.readings.error.badMark"],
    ["unknownReading", "admin.safety.readings.error.unknownReading"],
    ["ownListing", "admin.safety.readings.error.ownListing"],
    ["rateLimited", "admin.error.rateLimited"],
    ["permissionDenied", "failure.noAccess"],
    ["stepUpRequired", "failure.stepUp"],
    ["outside", "common.error"],
  ];
  for (const width of [360, 768, 1280])
    for (const language of ["en", "am"])
      for (const [reason, key] of refusals) {
        it(`SAF-RD7 ${width}px ${language} mark refusal ${reason} keeps dialog and says its exact words uf:A37.8`, async () => {
          state.language = language;
          Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
          state.rpc.mockImplementation(async (name: string) =>
            name === "admin_mark_reading"
              ? { data: null, error: { message: reason, code: "P0D01" } }
              : { data: { total: 1, rows: [reading()] }, error: null },
          );
          draw();
          await textOf("one");
          const reads = state.rpc.mock.calls.filter(
            ([name]) => name === "admin_screening_readings",
          ).length;
          const dialog = await openMark("right");
          await submitMark(dialog, "right");
          await waitFor(() =>
            expect(screen.getByTestId("safety-reading-mark-problem")).toHaveTextContent(
              fill(word(key ?? ""), { max: 500 }),
            ),
          );
          expect(screen.getByRole("alertdialog")).toBeInTheDocument();
          expect(screen.queryByTestId("safety-readings-notice")).toBeNull();
          const now = state.rpc.mock.calls.filter(
            ([name]) => name === "admin_screening_readings",
          ).length;
          expect(now).toBe(reason === "unknownReading" ? reads + 1 : reads);
        });
      }
  it("SAF-RD8 360px cancel and blank/long reason send nothing; guard cancellation and failure never show success uf:A37.9", async () => {
    draw();
    await textOf("one");
    let dialog = await openMark("wrong");
    fireEvent.click(within(dialog).getByRole("button", { name: word("common.cancel") }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(state.guard).not.toHaveBeenCalled();
    dialog = await openMark("right");
    fireEvent.click(
      within(dialog).getByRole("button", { name: word("admin.safety.readings.action.right") }),
    );
    expect(screen.getByTestId("safety-reading-mark-reason-refusal")).toHaveTextContent(
      word("admin.safety.confirm.reasonRequired"),
    );
    expect(state.guard).not.toHaveBeenCalled();
    fireEvent.change(
      within(dialog).getByRole("textbox", {
        name: new RegExp(word("admin.safety.confirm.reason")),
      }),
      { target: { value: "x".repeat(501) } },
    );
    fireEvent.click(
      within(dialog).getByRole("button", { name: word("admin.safety.readings.action.right") }),
    );
    expect(screen.getByTestId("safety-reading-mark-reason-refusal")).toHaveTextContent(
      fill(word("admin.safety.confirm.reasonTooLong"), { max: 500 }),
    );
    expect(state.guard).not.toHaveBeenCalled();
    fireEvent.change(
      within(dialog).getByRole("textbox", {
        name: new RegExp(word("admin.safety.confirm.reason")),
      }),
      { target: { value: "Scratch reason" } },
    );
    state.guard.mockRejectedValueOnce(new StepUpCancelled());
    fireEvent.click(
      within(dialog).getByRole("button", { name: word("admin.safety.readings.action.right") }),
    );
    await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(1));
    state.guard.mockRejectedValueOnce(new StepUpUnavailable());
    fireEvent.click(
      within(dialog).getByRole("button", { name: word("admin.safety.readings.action.right") }),
    );
    await waitFor(() =>
      expect(screen.getByTestId("safety-reading-mark-problem")).toHaveTextContent(
        word("mfa.stepUpUnavailableHint"),
      ),
    );
    expect(state.rpc.mock.calls.every(([name]) => name !== "admin_mark_reading")).toBe(true);
    expect(screen.queryByTestId("safety-readings-notice")).toBeNull();
  });
  it("SAF-RD9 failed permissions draw their own error; no mark permission draws no row actions uf:A37.10", async () => {
    state.permissions = [];
    state.error = new ReaderError({
      class: "refused",
      status: 429,
      code: "P0D01",
      message: "rateLimited",
    });
    draw();
    expect(screen.getByTestId("safety-readings-permissions-error")).toHaveTextContent(
      word("failure.rateLimitedSoon"),
    );
    expect(state.rpc).not.toHaveBeenCalled();
    cleanup();
    state.error = null;
    state.permissions = [doorPermission("admin_screening_readings")];
    draw();
    await textOf("one");
    expect(
      screen.queryByRole("button", { name: `${word("prim.table.actions")} — Scratch reading` }),
    ).toBeNull();
  });
});
