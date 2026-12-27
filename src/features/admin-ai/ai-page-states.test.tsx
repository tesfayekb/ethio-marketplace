import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { doorPermission } from "@/features/permissions/use-may-call";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { ownValue } from "@/lib/own-key";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import { fill } from "@/lib/fill";
import type { AiFeatureRow } from "./ai-service";
import { i18nStandIn } from "@/test/i18n-stand-in";
const state = vi.hoisted(() => ({
  list: vi.fn(),
  save: vi.fn(),
  daySave: vi.fn(),
  guard: vi.fn(),
  language: "en",
  permissions: [] as string[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    language: state.language,
  }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => vi.fn(),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  callRoute: vi.fn(),
  downloadRoute: vi.fn(),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
vi.mock("./ai-service", async (original) => ({
  ...(await original<typeof import("./ai-service")>()),
  listAiFeatures: state.list,
  setAiFeature: state.save,
  setAiDayBudget: state.daySave,
}));
// These sibling readers have their own UF rows and tests; only the feature roster is under test here.
vi.mock("./ai-spend-days", () => ({ AiSpendDays: () => null }));
vi.mock("./ai-calls", () => ({ AiCalls: () => null }));
import { AdminAiPage } from "./ai-page";
const row: AiFeatureRow = {
  feature: "writing_helper",
  on: true,
  offReason: null,
  offAt: null,
  monthlyBudgetCents: 500,
  dailyBudgetCents: 250,
  unit: "call",
  unitCostMicrousd: 3000,
  monthSpentMicrousd: 0,
  todaySpentMicrousd: 10_000,
  monthCalls: 0,
  monthUnits: 0,
  todayCalls: 0,
  alertLevel: 0,
  updatedAt: "",
};
function draw() {
  const Shell = tableViewTestShell("uf2-ai");
  return render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
        })
      }
    >
      <Shell>
        <AdminAiPage />
      </Shell>
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  forgetTableViewsForTests();
  state.language = "en";
  state.permissions = [
    doorPermission("admin_ai_features"),
    doorPermission("admin_set_ai_feature"),
    doorPermission("admin_set_ai_day_budget"),
  ];
  state.list.mockResolvedValue([row]);
  state.save.mockResolvedValue(undefined);
  state.daySave.mockResolvedValue(undefined);
  state.guard.mockImplementation(async (action: () => Promise<unknown>) => action());
});
const widthBefore = window.innerWidth;
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: widthBefore });
});
it("UFA-74 feature search, Columns choices, next and previous pages and page size change visible rows uf:A27.2", async () => {
  state.list.mockResolvedValue(
    Array.from({ length: 26 }, (_, n) => ({ ...row, feature: `feature-${n + 1}` })),
  );
  draw();
  const table = await screen.findByRole("table");
  expect(within(table).getByText("feature-1")).toBeVisible();
  // AIP-5's other half (lovable-lx6 item 6): this page's own right also opens Our channels, so
  // its holder meets exactly those two pages of the area.
  expect(
    within(screen.getByTestId("safety-tabs"))
      .getAllByRole("link")
      .map((tab) => tab.getAttribute("data-testid")),
  ).toEqual(["safety-tab-features", "safety-tab-channels"]);
  expect(within(table).queryByText("feature-26")).toBeNull();
  fireEvent.click(screen.getByTestId("ai-pagination-next"));
  expect(within(table).getByText("feature-26")).toBeVisible();
  fireEvent.click(screen.getByTestId("ai-pagination-prev"));
  expect(within(table).getByText("feature-1")).toBeVisible();
  fireEvent.change(screen.getByTestId("ai-pagination-size"), { target: { value: "50" } });
  expect(within(table).getByText("feature-26")).toBeVisible();
  fireEvent.change(screen.getByRole("textbox", { name: en["admin.ai.filter.search"] }), {
    target: { value: "feature-26" },
  });
  expect(within(table).getByText("feature-26")).toBeVisible();
  expect(within(table).queryByText("feature-1")).toBeNull();
  fireEvent.click(screen.getByTestId("ai-columns"));
  const panel = await screen.findByRole("dialog");
  for (const key of ["feature", "state", "spend", "calls", "price", "updated"] as const)
    expect(within(panel).getByText(en[`admin.ai.col.${key}`])).toBeVisible();
  const toggle = within(panel).getByRole("switch", { name: en["admin.ai.col.updated"] });
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-checked", "false");
  fireEvent.click(within(panel).getByRole("button", { name: en["prim.table.done"] }));
  expect(
    within(table).queryByRole("columnheader", { name: en["admin.ai.col.updated"] }),
  ).toBeNull();
});
it("UFA-75 unmapped feature save shows generic catalogue words without the refusal text after step-up uf:A27.5", async () => {
  state.save.mockRejectedValue({ code: "P0001", message: "unmapped-private-provider-detail" });
  draw();
  const table = await screen.findByRole("table");
  const edit = within(table).getByTestId("ai-actions-writing_helper-edit");
  expect(edit).toHaveAccessibleName(
    `${en["admin.ai.action.edit"]} — ${en["admin.ai.feature.writing_helper"]}`,
  );
  fireEvent.click(edit);
  const save = await screen.findByRole("button", { name: en["common.save"] });
  save.focus();
  fireEvent.keyDown(save, { key: "Enter", code: "Enter" });
  fireEvent.click(save, { detail: 0 });
  expect(await screen.findByTestId("ai-editor-error")).toHaveTextContent(
    en["admin.ai.error.unknown"],
  );
  expect(screen.queryByTestId("ai-editor-error-reason")).toBeNull();
  expect(document.body).not.toHaveTextContent("unmapped-private-provider-detail");
  expect(state.guard).toHaveBeenCalledTimes(1);
  expect(state.save).toHaveBeenCalledWith({
    feature: "writing_helper",
    enabled: true,
    monthlyBudgetCents: 500,
    unitCostMicrousd: 3000,
  });
  expect(state.guard.mock.invocationCallOrder[0]).toBeLessThan(
    state.save.mock.invocationCallOrder[0] ?? 0,
  );
  cleanup();
  state.permissions = [doorPermission("admin_ai_features")];
  draw();
  const readOnly = await screen.findByRole("table");
  expect(within(readOnly).queryByTestId("ai-actions-writing_helper-edit")).toBeNull();
});
it("UFA-79 feature list loading, empty and network failure show catalogue words and Retry recovers uf:A27.8", async () => {
  state.list.mockReturnValueOnce(new Promise(() => {}));
  draw();
  expect(screen.getByTestId("data-table-loading")).toHaveTextContent(en["admin.ai.loading"]);
  expect(screen.queryByTestId("data-table-empty")).toBeNull();
  cleanup();
  state.list.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  state.list.mockResolvedValueOnce([]);
  draw();
  const alert = await screen.findByTestId("data-table-error");
  expect(alert).toHaveTextContent(en["admin.ai.error"]);
  expect(alert).toHaveTextContent(en["failure.network"]);
  expect(screen.queryByTestId("data-table-empty")).toBeNull();
  fireEvent.click(within(alert).getByRole("button", { name: en["common.retry"] }));
  expect(await screen.findByTestId("data-table-empty")).toHaveTextContent(en["admin.ai.empty"]);
  expect(state.list).toHaveBeenCalledTimes(3);
});
it("UFA-80 Amharic feature heading, search, Columns, rows and empty caption use catalogue values uf:A27.9", async () => {
  state.language = "am";
  draw();
  expect(screen.getByRole("heading", { name: am["admin.section.ai.title"] })).toBeVisible();
  const table = await screen.findByRole("table");
  expect(within(table).getByText(am["admin.ai.feature.writing_helper"])).toBeVisible();
  expect(screen.getByRole("textbox", { name: am["admin.ai.filter.search"] })).toBeVisible();
  expect(screen.getByTestId("ai-columns")).toHaveAccessibleName(am["prim.table.columns"]);
  expect(within(table).getByText(am["admin.ai.state.on"])).toBeVisible();
  expect(within(table).queryByText(en["admin.ai.feature.writing_helper"])).toBeNull();
  fireEvent.change(screen.getByTestId("ai-search"), { target: { value: "no-match" } });
  expect(screen.getByTestId("data-table-empty")).toHaveTextContent(am["admin.ai.empty"]);
  expect(screen.queryByText(en["admin.ai.empty"])).toBeNull();
});

async function openDayBudget(feature = "writing_helper") {
  const buttons = await screen.findAllByTestId(`ai-actions-${feature}-more`);
  const button = buttons[0];
  if (button === undefined) throw new Error("the feature's actions are missing");
  button.focus();
  fireEvent.keyDown(button, { key: "Enter", code: "Enter" });
  fireEvent.click(await screen.findByRole("menuitem", { name: en["admin.ai.action.dayBudget"] }));
  return screen.findByTestId("ai-day-budget");
}

for (const width of [360, 768, 1280]) {
  it(`UFA-88 ${width}px today's budget lines and both judges' names and explanations uf:A27.10 uf:A27.15`, async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    state.list.mockResolvedValue([
      row,
      { ...row, feature: "screening_first", dailyBudgetCents: null, todaySpentMicrousd: 0 },
      { ...row, feature: "screening_second", dailyBudgetCents: 100, todaySpentMicrousd: 5_000 },
    ]);
    draw();
    for (const day of await screen.findAllByTestId("ai-writing_helper-day"))
      expect(day).toHaveTextContent(
        fill(en["admin.ai.day.ofBudget"], { spent: "$0.01", budget: "$2.50" }),
      );
    for (const day of screen.getAllByTestId("ai-screening_first-day"))
      expect(day).toHaveTextContent(fill(en["admin.ai.day.noBudget"], { spent: "$0.00" }));
    for (const day of screen.getAllByTestId("ai-screening_second-day"))
      expect(day).toHaveTextContent(
        fill(en["admin.ai.day.ofBudget"], { spent: "<$0.01", budget: "$1.00" }),
      );
    for (const feature of ["screening_first", "screening_second"] as const) {
      expect(screen.getAllByTestId(`ai-${feature}-name`)[0]).toHaveTextContent(
        en[`admin.ai.feature.${feature}`],
      );
      expect(screen.getAllByTestId(`ai-${feature}-about`)[0]).toHaveTextContent(
        en[`admin.ai.about.${feature}`],
      );
    }
  });
}

it("UFA-89 360px Day budget needs its door; Cancel, guarded Save and an empty clear work uf:A27.11", async () => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
  state.permissions = [doorPermission("admin_ai_features")];
  draw();
  await screen.findAllByTestId("ai-writing_helper-day");
  expect(screen.queryByTestId("ai-actions-writing_helper-more")).toBeNull();
  cleanup();
  state.permissions = [
    doorPermission("admin_ai_features"),
    doorPermission("admin_set_ai_feature"),
    doorPermission("admin_set_ai_day_budget"),
  ];
  draw();
  let dialog = await openDayBudget();
  expect(dialog).toHaveTextContent(en["admin.ai.feature.writing_helper"]);
  expect(screen.getByTestId("ai-day-budget-spend")).toHaveTextContent(
    fill(en["admin.ai.day.spent"], { spent: "$0.01" }),
  );
  expect(screen.getByTestId("ai-day-budget-input")).toHaveValue("2.50");
  fireEvent.click(screen.getByTestId("ai-day-budget-cancel"));
  await waitFor(() => expect(screen.queryByTestId("ai-day-budget")).toBeNull());
  expect(state.guard).not.toHaveBeenCalled();

  dialog = await openDayBudget();
  fireEvent.change(within(dialog).getByTestId("ai-day-budget-input"), {
    target: { value: "12.34" },
  });
  fireEvent.click(within(dialog).getByTestId("ai-day-budget-save"));
  await waitFor(() => expect(screen.queryByTestId("ai-day-budget")).toBeNull());
  expect(state.daySave).toHaveBeenLastCalledWith({
    feature: "writing_helper",
    dailyBudgetCents: 1234,
  });
  expect(state.guard.mock.invocationCallOrder[0]).toBeLessThan(
    state.daySave.mock.invocationCallOrder[0] ?? 0,
  );

  dialog = await openDayBudget();
  fireEvent.change(within(dialog).getByTestId("ai-day-budget-input"), { target: { value: "" } });
  fireEvent.click(within(dialog).getByTestId("ai-day-budget-save"));
  await waitFor(() => expect(screen.queryByTestId("ai-day-budget")).toBeNull());
  expect(state.daySave).toHaveBeenLastCalledWith({
    feature: "writing_helper",
    dailyBudgetCents: null,
  });
});

it("UFA-90 360px an unreadable day budget stays in its Field and sends nothing uf:A27.12", async () => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
  draw();
  const dialog = await openDayBudget();
  fireEvent.change(within(dialog).getByTestId("ai-day-budget-input"), {
    target: { value: "-1" },
  });
  fireEvent.click(within(dialog).getByTestId("ai-day-budget-save"));
  expect(screen.getByTestId("form-field-refusal")).toHaveTextContent(
    en["admin.ai.error.badDayBudget"],
  );
  expect(state.guard).not.toHaveBeenCalled();
  expect(state.daySave).not.toHaveBeenCalled();
  expect(screen.getByTestId("ai-day-budget")).toBeVisible();
});

const dayRefusals = [
  ["notSignedIn", "admin.ai.error.denied"],
  ["permissionDenied", "admin.ai.error.denied"],
  ["accountDeactivated", "admin.ai.error.denied"],
  ["stepUpRequired", "admin.ai.error.stepUp"],
  ["rateLimited", "admin.error.rateLimited"],
  ["unknownFeature", "admin.ai.error.unknownFeature"],
  ["badValue:dayBudget", "admin.ai.error.badDayBudget"],
  ["outside", "admin.ai.error.unknown"],
] as const;
for (const [reason, key] of dayRefusals) {
  it(`UFA-93 360px day-budget refusal ${reason} keeps the dialog and says its exact words uf:A27.12`, async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
    state.daySave.mockRejectedValueOnce({ code: "P0D01", message: reason });
    draw();
    const dialog = await openDayBudget();
    fireEvent.click(within(dialog).getByTestId("ai-day-budget-save"));
    expect(await screen.findByTestId("ai-day-budget-error")).toHaveTextContent(en[key]);
    expect(screen.getByTestId("ai-day-budget")).toBeVisible();
    expect(state.daySave).toHaveBeenCalledTimes(1);
  });
}

it("UFA-91 360px a cancelled second factor is silent and an unavailable one says its hint; neither saves uf:A27.13", async () => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
  draw();
  const dialog = await openDayBudget();
  state.guard.mockRejectedValueOnce(new StepUpCancelled());
  fireEvent.click(within(dialog).getByTestId("ai-day-budget-save"));
  await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(1));
  expect(screen.queryByTestId("ai-day-budget-error")).toBeNull();
  expect(state.daySave).not.toHaveBeenCalled();
  state.guard.mockRejectedValueOnce(new StepUpUnavailable());
  fireEvent.click(within(dialog).getByTestId("ai-day-budget-save"));
  expect(await screen.findByTestId("ai-day-budget-error")).toHaveTextContent(
    en["mfa.stepUpUnavailableHint"],
  );
  expect(state.daySave).not.toHaveBeenCalled();
  expect(screen.getByTestId("ai-day-budget")).toBeVisible();
});
