import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { permissionOf } from "@/features/permissions/use-may-call";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";

const state = vi.hoisted(() => ({
  callRoute: vi.fn(),
  language: "en",
  permissions: [] as string[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key) ?? ownValue(en, key),
      state.language,
    ),
    language: state.language,
    has: (key: string) => ownValue(en, key) !== undefined,
  }),
}));
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  callRoute: (path: string, init?: unknown) => state.callRoute(path, init),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) =>
    children((action) => Promise.resolve(action())),
}));
// The pauses and the jobs have their own tests; only the limits are under test here.
vi.mock("./pauses-block", () => ({ PausesBlock: () => null }));
vi.mock("./jobs-table", () => ({ JobsTable: () => null }));

import { LIMITS_ROUTE, windowUnit } from "./limits-query";
import { AdminOperationsPage } from "./operations-page";

const word = (key: string) => ownValue(en, key) ?? key;
const limit = (action: string, fields: Record<string, unknown> = {}) => ({
  action,
  limit: 30,
  window: 60,
  keys: 4,
  reached: 1,
  over: 1,
  busiest: 31,
  ...fields,
});
const answered = (payload: unknown, status = 200) => ({
  kind: "answered",
  status,
  ok: status < 400,
  payload,
  error: null,
  detail: null,
  headers: new Headers(),
  bytes: null,
});

function draw() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <AdminOperationsPage />
    </QueryClientProvider>,
  );
}

const row = (action: string) => screen.getAllByTestId(`admin-operations-limit-${action}`)[0];

beforeEach(() => {
  state.callRoute.mockReset();
  state.language = "en";
  state.permissions = [permissionOf({ route: LIMITS_ROUTE, method: "GET" }) ?? ""];
});
afterEach(cleanup);

describe("OPS-L the limits reached", () => {
  it("OPS-L1 a row per limit in the route's order: its stored name, what it allows, the counted, the reached and the highest count; one GET, and `over` is not drawn", async () => {
    state.callRoute.mockResolvedValue(
      answered({
        hours: 24,
        limits: [
          limit("search:address", { keys: 1200, reached: 7, over: 5, busiest: 44 }),
          limit("upload", { limit: 20, window: 3600, keys: 3, reached: 0, over: 0, busiest: 2 }),
          limit("upload:day", { limit: 100, window: 86400, keys: 3, reached: 0, busiest: 9 }),
          limit("odd", { limit: 5, window: 90, keys: 1, reached: 0, busiest: 1 }),
        ],
      }),
    );
    draw();
    await waitFor(() =>
      expect(screen.getAllByTestId("admin-operations-limit-search:address").length).toBeGreaterThan(
        0,
      ),
    );
    expect(state.callRoute).toHaveBeenCalledTimes(1);
    expect(state.callRoute).toHaveBeenCalledWith(LIMITS_ROUTE, { method: "GET", auth: "required" });
    expect(row("search:address")).toHaveTextContent("search:address");
    expect(row("search:address")).toHaveTextContent("30 in 1 min");
    expect(row("search:address")).toHaveTextContent("1,200");
    expect(row("search:address")).toHaveTextContent("7");
    expect(row("search:address")).toHaveTextContent("44");
    // INC-2050 — the count of those who went past the limit is not drawn (5 appears nowhere).
    expect(row("search:address")).not.toHaveTextContent("5");
    expect(row("upload")).toHaveTextContent("20 in 1 h");
    expect(row("upload:day")).toHaveTextContent("100 in 1 d");
    expect(row("odd")).toHaveTextContent("5 in 90 sec");
    expect(screen.getByTestId("admin-operations-limits-note")).toHaveTextContent("24");
    const order = screen
      .getAllByTestId(/^admin-operations-limit-/)
      .map((element) => element.getAttribute("data-testid"));
    expect(order.indexOf("admin-operations-limit-search:address")).toBeLessThan(
      order.indexOf("admin-operations-limit-upload"),
    );
  });

  it("OPS-L2 while the read is out, a loading line", async () => {
    state.callRoute.mockReturnValue(new Promise(() => {}));
    draw();
    expect(await screen.findByTestId("admin-operations-limits-loading")).toBeInTheDocument();
  });

  it("OPS-L3 a failed read is said with Retry, never an empty table; Retry reads again", async () => {
    state.callRoute.mockResolvedValue({ ...answered(null, 500), error: "serverError" });
    draw();
    expect(await screen.findByTestId("admin-operations-limits-error")).toHaveTextContent(
      word("admin.operations.limits.error"),
    );
    expect(screen.queryByTestId("admin-operations-limits-empty")).toBeNull();
    state.callRoute.mockResolvedValue(answered({ hours: 24, limits: [limit("upload")] }));
    fireEvent.click(screen.getByRole("button", { name: word("common.retry") }));
    await waitFor(() =>
      expect(screen.getAllByTestId("admin-operations-limit-upload").length).toBeGreaterThan(0),
    );
  });

  it("OPS-L4 an answer out of shape is the failure, never an empty table", async () => {
    state.callRoute.mockResolvedValue(answered({ hours: 24, limits: "none" }));
    draw();
    expect(await screen.findByTestId("admin-operations-limits-error")).toBeInTheDocument();
    cleanup();
    state.callRoute.mockResolvedValue(
      answered({ hours: 24, limits: [limit("upload", { reached: "one" })] }),
    );
    draw();
    expect(await screen.findByTestId("admin-operations-limits-error")).toBeInTheDocument();
    expect(screen.queryByTestId("admin-operations-limits-empty")).toBeNull();
  });

  it("OPS-L5 an answered empty list says no limit was counted; without the route's permission nothing is read and nothing is claimed", async () => {
    state.callRoute.mockResolvedValue(answered({ hours: 24, limits: [] }));
    draw();
    expect(await screen.findByTestId("admin-operations-limits-empty")).toHaveTextContent(
      "No limit was counted in the last 24 hours.",
    );
    cleanup();

    state.permissions = [];
    state.callRoute.mockReset();
    draw();
    expect(await screen.findByTestId("admin-operations-limits")).toBeInTheDocument();
    expect(state.callRoute).not.toHaveBeenCalled();
    expect(screen.queryByTestId("admin-operations-limits-empty")).toBeNull();
  });

  it("OPS-L6 Amharic: the heading, a column and what a limit allows come from the catalogue", async () => {
    state.language = "am";
    state.callRoute.mockResolvedValue(answered({ hours: 24, limits: [limit("upload")] }));
    draw();
    const amWord = (key: string) => ownValue(am, key) ?? key;
    await waitFor(() =>
      expect(screen.getAllByTestId("admin-operations-limit-upload").length).toBeGreaterThan(0),
    );
    expect(screen.getByRole("heading", { name: amWord("admin.operations.limits.title") }));
    expect(
      screen.getAllByText(amWord("admin.operations.limits.col.reached")).length,
    ).toBeGreaterThan(0);
    expect(row("upload")).toHaveTextContent("በ1 ደቂቃ ውስጥ 30");
  });

  it("OPS-L7 a window is said in its largest whole unit", () => {
    expect(windowUnit(86400)).toEqual(["admin.operations.limits.window.days", 1]);
    expect(windowUnit(7200)).toEqual(["admin.operations.limits.window.hours", 2]);
    expect(windowUnit(600)).toEqual(["admin.operations.limits.window.minutes", 10]);
    expect(windowUnit(90)).toEqual(["admin.operations.limits.window.seconds", 90]);
    expect(windowUnit(1)).toEqual(["admin.operations.limits.window.seconds", 1]);
  });
});
