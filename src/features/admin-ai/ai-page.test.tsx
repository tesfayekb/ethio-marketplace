import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { doorPermission } from "@/features/permissions/use-may-call";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { AiFeatureRow } from "./ai-service";

vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn(),
    language: "en",
    setLanguage: () => {},
    publicLanguages: [],
  }),
}));

const shell = vi.hoisted(() => ({ permissions: [] as string[] }));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShell: () => ({ permissions: shell.permissions, accessDenied: false }),
}));
// INC-1281 — the screens ask useMayCall, which reads the permissions read: the same list as the shell's.
vi.mock("@/features/permissions/usePermissions", async () => {
  const { useAdminShell } = await import("@/features/admin/admin-context");
  return {
    usePermissions: () => ({
      permissions: useAdminShell().permissions,
      loading: false,
      error: null,
    }),
  };
});
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: unknown) => ReactNode }) =>
    children(async (work: () => Promise<void>) => work()),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/lib/use-settling", () => ({ useSettling: () => false }));
vi.mock("./use-ai-calls", () => ({
  useAiCalls: () => ({
    data: { rows: [], next: null },
    isLoading: false,
    isFetching: false,
    error: null,
  }),
}));

const ROWS: AiFeatureRow[] = [
  {
    feature: "photo_screen",
    on: true,
    offReason: null,
    offAt: null,
    monthlyBudgetCents: null,
    dailyBudgetCents: null,
    unit: "call",
    unitCostMicrousd: 2_000,
    monthSpentMicrousd: 4_000,
    todaySpentMicrousd: 1_000,
    monthCalls: 2,
    monthUnits: 2,
    todayCalls: 1,
    alertLevel: 0,
    updatedAt: "2026-10-13T18:00:00Z",
  },
  {
    feature: "writing_helper",
    on: false,
    offReason: "budget",
    offAt: "2026-10-12T09:00:00Z",
    monthlyBudgetCents: 500,
    dailyBudgetCents: 250,
    unit: "call",
    unitCostMicrousd: 3_000,
    monthSpentMicrousd: 5_001_000,
    todaySpentMicrousd: 2_000,
    monthCalls: 1_667,
    monthUnits: 1_667,
    todayCalls: 0,
    alertLevel: 100,
    updatedAt: "2026-10-12T09:00:00Z",
  },
  {
    feature: "translations",
    on: true,
    offReason: null,
    offAt: null,
    monthlyBudgetCents: 1_000,
    dailyBudgetCents: null,
    unit: "character",
    unitCostMicrousd: 20,
    monthSpentMicrousd: 8_200_000,
    todaySpentMicrousd: 3_000,
    monthCalls: 3,
    monthUnits: 410_000,
    todayCalls: 0,
    alertLevel: 80,
    updatedAt: "",
  },
];
vi.mock("./use-ai-features", () => ({
  ADMIN_AI_KEY: ["ai"],
  useAiFeatures: () => ({ data: ROWS, isLoading: false, error: null }),
  useSetAiFeature: () => ({ isPending: false, mutateAsync: vi.fn() }),
  // Bundle 13 turn 14 — the spend by day below the table (its own tests: ai-spend-days.test.tsx).
  useAiSpendDays: () => ({ data: [], isLoading: false, error: null, refetch: vi.fn() }),
}));

import { AdminAiPage } from "./ai-page";

/** Bundle 13 turn 5 (D158) — the page draws each feature's state, spend and price; Edit needs manage. */
describe("AdminAiPage (D158)", () => {
  it("AIP-5 the AI and safety tabs draw above the page, AI features current after Overview; this page's right alone draws it and Our channels uf:A27.16", () => {
    shell.permissions = [
      doorPermission("admin_ai_features"),
      doorPermission("admin_screening_overview"),
    ];
    const { unmount } = render(<AdminAiPage />);
    const tabs = within(screen.getByTestId("safety-tabs")).getAllByRole("link");
    expect(tabs.map((tab) => tab.getAttribute("data-testid")).slice(0, 2)).toEqual([
      "safety-tab-overview",
      "safety-tab-features",
    ]);
    expect(screen.getByTestId("safety-tab-features")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("safety-tab-features")).toHaveAttribute("href", "/admin/ai");
    expect(screen.getByTestId("admin-section-ai")).toBeInTheDocument();
    unmount();
    shell.permissions = [doorPermission("admin_ai_features")];
    render(<AdminAiPage />);
    // lovable-lx6 (item 6): this page's own right also opens Our channels, and nothing more.
    expect(
      within(screen.getByTestId("safety-tabs"))
        .getAllByRole("link")
        .map((tab) => tab.getAttribute("data-testid")),
    ).toEqual(["safety-tab-features", "safety-tab-channels"]);
    expect(screen.getByTestId("admin-section-ai")).toBeInTheDocument();
  });

  it("AIP-1 every row shows its state, the month's spend against its budget with its alert, and its price; Edit only with the feature door (admin_set_ai_feature)", () => {
    shell.permissions = [doorPermission("admin_ai_features")];
    const { unmount } = render(<AdminAiPage />);
    const table = screen.getByRole("table");
    expect(within(table).getByTestId("ai-photo_screen-name").textContent).toBe(
      "admin.ai.feature.photo_screen",
    );
    expect(within(table).getByTestId("ai-photo_screen-state").textContent).toBe(
      "admin.ai.state.on",
    );
    expect(within(table).getByTestId("ai-photo_screen-spend").textContent).toBe(
      "admin.ai.spend.noBudget",
    );
    expect(within(table).getByTestId("ai-writing_helper-state").textContent).toBe(
      "admin.ai.state.off",
    );
    expect(within(table).getByTestId("ai-writing_helper-alert").textContent).toBe(
      "admin.ai.alert.full",
    );
    expect(within(table).getByTestId("ai-translations-alert").textContent).toBe(
      "admin.ai.alert.most",
    );
    expect(within(table).queryByTestId("ai-photo_screen-alert")).toBeNull();
    expect(within(table).getByTestId("ai-translations-calls").textContent).toContain(
      "admin.ai.calls.characters",
    );
    expect(within(table).getByTestId("ai-translations-price").textContent).toBe(
      "admin.ai.price.perMillion",
    );
    expect(screen.queryByTestId("ai-actions-photo_screen-edit")).toBeNull();
    unmount();

    shell.permissions = [
      doorPermission("admin_ai_features"),
      doorPermission("admin_set_ai_feature"),
    ];
    render(<AdminAiPage />);
    expect(screen.getAllByTestId("ai-actions-writing_helper-edit").length).toBeGreaterThan(0);
  });

  it("AIP-4 each spend cell adds today's spend with or without a day budget", () => {
    shell.permissions = [doorPermission("admin_ai_features")];
    render(<AdminAiPage />);
    const table = screen.getByRole("table");
    expect(within(table).getByTestId("ai-photo_screen-day").textContent).toBe(
      "admin.ai.day.noBudget",
    );
    expect(within(table).getByTestId("ai-writing_helper-day").textContent).toBe(
      "admin.ai.day.ofBudget",
    );
    expect(within(table).getByTestId("ai-translations-day").textContent).toBe(
      "admin.ai.day.noBudget",
    );
  });

  it("AIP-2 each feature says what it does and who provides it under its name, and the spend by day follows the table", () => {
    shell.permissions = [doorPermission("admin_ai_features")];
    render(<AdminAiPage />);
    const table = screen.getByRole("table");
    expect(within(table).getByTestId("ai-photo_screen-name").textContent).toBe(
      "admin.ai.feature.photo_screen",
    );
    expect(within(table).getByTestId("ai-photo_screen-about").textContent).toBe(
      "admin.ai.about.photo_screen",
    );
    expect(screen.getByTestId("ai-days")).toBeInTheDocument();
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
  it("AIP-3 the Feature column, which wraps, carries the largest share", () => {
    shell.permissions = [doorPermission("admin_ai_features")];
    render(<AdminAiPage />);
    expectLargestShare("feature");
  });
});
