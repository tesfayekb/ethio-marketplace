import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";
const state = vi.hoisted(() => ({ query: vi.fn(), refetch: vi.fn() }));
vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn(), language: "en" }) }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: () => null }));
vi.mock("./use-ai-calls", () => ({ useAiCalls: state.query }));
// The unit harness draws declared controls directly; real panels remain on demand.
vi.mock("@/components/shell/filter-chips", async (real) => ({
  ...(await real<typeof import("@/components/shell/filter-chips")>()),
  FiltersButton: ({
    testid,
    filters,
  }: {
    testid: string;
    filters: readonly import("@/components/shell/table-filters").TableFilter[];
  }) => (
    <div data-testid={testid}>
      {filters.map((filter) =>
        filter.kind === "select"
          ? filter.options.map((option) => (
              <button
                key={option.value}
                data-testid={`${filter.id}-${option.value}`}
                onClick={() => filter.onChange([option.value])}
              >
                {option.label}
              </button>
            ))
          : null,
      )}
    </div>
  ),
}));
import { AiCalls } from "./ai-calls";
const row = {
  id: "one",
  created_at: "2026-10-29T00:00:00Z",
  feature: "name_check",
  model: "model",
  outcome: "ok",
  latency_ms: 4,
  fake: false,
  actor: { kind: "hidden" },
};
describe("AI call consumer", () => {
  it("ACR-3 sends the actual cursor and resets it on a filter change", () => {
    state.query.mockReturnValue({
      data: { rows: [row], next: { at: row.created_at, id: row.id } },
      isLoading: false,
      isFetching: false,
      error: null,
    });
    render(<AiCalls />);
    expect(within(screen.getByRole("table")).getByText("admin.ai.log.personHidden")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "prim.table.next" }));
    expect(state.query).toHaveBeenLastCalledWith("", "", { at: row.created_at, id: row.id }, true);
    fireEvent.click(screen.getByTestId("ai-calls-outcome-timeout"));
    expect(state.query).toHaveBeenLastCalledWith("", "timeout", null, true);
  });
  it("TBS-3 the feature and outcome choices sit in Filters, show as chips, and a cleared chip goes back to the first page", () => {
    state.query.mockReturnValue({
      data: { rows: [row], next: { at: row.created_at, id: row.id } },
      isLoading: false,
      isFetching: false,
      error: null,
    });
    render(<AiCalls />);
    const toolbar = screen.getByTestId("ai-calls-toolbar");
    expect(within(toolbar).queryByRole("combobox")).toBeNull();
    const filters = screen.getByTestId("ai-calls-filters");
    fireEvent.click(within(filters).getByTestId("ai-calls-feature-name_check"));
    fireEvent.click(within(filters).getByTestId("ai-calls-outcome-timeout"));
    expect(screen.getByTestId("ai-calls-chips-chip-feature")).toBeTruthy();
    expect(screen.getByTestId("ai-calls-chips-chip-outcome")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "prim.table.next" }));
    expect(state.query).toHaveBeenLastCalledWith(
      "name_check",
      "timeout",
      {
        at: row.created_at,
        id: row.id,
      },
      true,
    );
    fireEvent.click(screen.getByTestId("ai-calls-chips-chip-outcome-remove"));
    expect(state.query).toHaveBeenLastCalledWith("name_check", "", null, true);
    expect(screen.queryByTestId("ai-calls-chips-chip-outcome")).toBeNull();
  });
  it("ACR-4 a failed read remains an error with retry, never an empty success", () => {
    state.query.mockReturnValue({
      error: new Error("failed"),
      isLoading: false,
      refetch: state.refetch,
    });
    render(<AiCalls />);
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.queryByTestId("data-table-empty")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "common.retry" }));
    expect(state.refetch).toHaveBeenCalledTimes(1);
  });
});

/** L18 — the widest column's header carries the largest share (no exact percentage). */
function expectLargestShare(key: string) {
  const header = screen.getAllByTestId(`data-table-col-${key}`)[0] as HTMLElement;
  const table = header.closest("table") as HTMLTableElement;
  const shares = Array.from(table.querySelectorAll<HTMLElement>("thead th"))
    .map((th) => Number.parseFloat(th.style.width))
    .filter((share) => !Number.isNaN(share));
  expect(Number.parseFloat(header.style.width)).toBe(Math.max(...shares));
}

describe("column shares (L18)", () => {
  it("ACR-7 the Feature column carries the largest share", () => {
    state.query.mockReturnValue({
      data: { rows: [row], next: null },
      isLoading: false,
      isFetching: false,
      error: null,
    });
    render(<AiCalls />);
    expectLargestShare("feature");
  });
});
