import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { doorPermission, permissionOf } from "@/features/permissions/use-may-call";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import type { TableFilter } from "@/components/shell/table-filters";
import { i18nStandIn } from "@/test/i18n-stand-in";

const seams = vi.hoisted(() => ({
  stats: { data: undefined, isSuccess: false, isError: true, isPending: false } as {
    data: unknown;
    isSuccess: boolean;
    isError: boolean;
    isPending: boolean;
  },
  /** What the languages' and the names' reads failed with, and their reads again. */
  languagesError: null as unknown,
  namesError: null as unknown,
  languagesAgain: vi.fn(),
  namesAgain: vi.fn(),
  bulk: vi.fn(),
  approve: vi.fn(),
  pager: vi.fn(),
  filters: vi.fn(),
  idle: () => ({ data: undefined, isLoading: false, isSuccess: false, error: null }),
  mutation: () => ({ mutateAsync: () => Promise.resolve(), isPending: false }),
}));
vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn(), language: "en" }) }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: () => null }));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShell: () => ({
    permissions: [
      // The bulk bar ORPH-U1 reads is gated by the machine route (strings-page.tsx:119, :406).
      permissionOf({ route: "/api/translate", method: "POST" }) ?? "",
      doorPermission("admin_set_key_context"),
      doorPermission("admin_approve_all_translations"),
    ],
  }),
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
  StepUpGate: ({ children }: { children: (guard: unknown) => ReactNode }) => children(vi.fn()),
}));
vi.mock("./use-translations", async (original) => ({
  ...(await original<typeof import("./use-translations")>()),
  useAiTranslate: seams.mutation,
  useLanguages: () => ({
    data: [
      {
        code: "xx",
        nameEn: "Test",
        nameNative: "Test",
        rtl: false,
        isBase: false,
        enabledAdmin: true,
        enabledPublic: false,
        sort: 1,
        aiApproval: false,
        aiApprovalShutAt: null,
        aiTest: null,
      },
    ],
    isLoading: false,
    isSuccess: true,
    error: seams.languagesError,
    refetch: seams.languagesAgain,
  }),
  useMyTranslatorLanguages: seams.idle,
  useSaveTranslation: seams.mutation,
  useSetKeyContext: seams.mutation,
  useTranslationStatusAction: seams.mutation,
  useUsageMap: seams.idle,
  useEntityTranslationStats: () => ({
    ...seams.idle(),
    error: seams.namesError,
    refetch: seams.namesAgain,
  }),
  useTranslations: () => ({
    data: { rows: [], totalCount: 7 },
    isLoading: false,
    isSuccess: false,
    error: null,
  }),
  useTranslationStats: () => seams.stats,
}));
vi.mock("./ai-bulk-bar", () => ({
  AiBulkBar: (props: unknown) => {
    seams.bulk(props);
    return null;
  },
}));
vi.mock("./approve-bar", () => ({
  ApproveAllBar: (props: unknown) => {
    seams.approve(props);
    return null;
  },
}));
vi.mock("./transfer-bar", () => ({ TransferBar: () => null }));
vi.mock("./history-drawer", () => ({ HistoryDrawer: () => null }));
vi.mock("@/components/shell/filter-chips", () => ({
  FilterChips: () => null,
  FiltersButton: (props: { filters: readonly TableFilter[] }) => {
    seams.filters(props.filters);
    return null;
  },
}));
vi.mock("@/components/shell/data-table", () => ({
  DataTable: ({ toolbar, pagination }: { toolbar?: ReactNode; pagination?: ReactNode }) => (
    <div>
      {toolbar}
      {pagination}
    </div>
  ),
  DataTablePagination: (props: { total: number | undefined }) => {
    seams.pager(props);
    return null;
  },
}));
import { AdminTranslationsStringsPage } from "./strings-page";

beforeEach(() => {
  seams.stats = { data: undefined, isSuccess: false, isError: true, isPending: false };
  seams.languagesError = null;
  seams.namesError = null;
  seams.bulk.mockClear();
  seams.approve.mockClear();
  seams.pager.mockClear();
  seams.filters.mockClear();
});
afterEach(() => {
  localStorage.clear();
  forgetTableViewsForTests();
});

function lastOptionLabels(): string[] {
  const last = seams.filters.mock.calls.at(-1)?.[0] as readonly TableFilter[] | undefined;
  const status = last?.find((filter) => filter.id === "strings-status-filter");
  return status?.kind === "select" ? status.options.map((option) => option.label) : [];
}

it("ORPH-U1 a failed stats read draws no count: the orphaned and status choices are names alone, the bulk bar is told, the pager has no total", () => {
  render(<AdminTranslationsStringsPage lang="xx" search={{}} />, {
    wrapper: tableViewTestShell("strings-counts"),
  });
  const labels = lastOptionLabels();
  expect(labels).toContain("admin.translations.orphaned.label");
  for (const label of labels) expect(label).not.toMatch(/ · /);
  expect(seams.bulk).toHaveBeenCalled();
  expect(seams.bulk.mock.calls.at(-1)?.[0]).toMatchObject({ countState: "error" });
  for (const [props] of seams.pager.mock.calls) expect(props.total).toBeUndefined();
});

it("INC-1471 a failed stats read hands the bulk bar no count and the meters no line, never a zero", () => {
  render(<AdminTranslationsStringsPage lang="xx" search={{}} />, {
    wrapper: tableViewTestShell("strings-counts"),
  });
  const props = seams.bulk.mock.calls.at(-1)?.[0] as { untranslated?: number } | undefined;
  expect(props).toBeDefined();
  expect(props?.untranslated).toBeUndefined();
  expect(document.querySelector('[data-testid="strings-meters"]')).toBeNull();
});

it("INC-1471 an unread reviewable count draws no approve bar; an answered zero draws it", () => {
  const { unmount } = render(<AdminTranslationsStringsPage lang="xx" search={{}} />, {
    wrapper: tableViewTestShell("strings-counts"),
  });
  expect(seams.approve).not.toHaveBeenCalled();
  unmount();
  seams.stats = {
    data: [{ langCode: "xx", reviewable: 0 }],
    isSuccess: true,
    isError: false,
    isPending: false,
  };
  render(<AdminTranslationsStringsPage lang="xx" search={{}} />, {
    wrapper: tableViewTestShell("strings-counts"),
  });
  expect(seams.approve).toHaveBeenCalled();
  expect(seams.approve.mock.calls.at(-1)?.[0]).toMatchObject({ reviewable: 0 });
});

it("SFD-21 the list of languages and the coverage of names that could not be read are each said, with Retry", () => {
  seams.languagesError = new TypeError("Failed to fetch");
  seams.namesError = new TypeError("Failed to fetch");
  render(<AdminTranslationsStringsPage lang="xx" search={{}} />, {
    wrapper: tableViewTestShell("strings-counts"),
  });
  for (const [testid, key, again] of [
    ["strings-languages-error", "admin.translations.error", seams.languagesAgain],
    ["strings-data-stats-error", "admin.translations.dataStatsError", seams.namesAgain],
  ] as const) {
    expect(screen.getByTestId(testid)).toHaveTextContent(key);
    fireEvent.click(screen.getByTestId(`${testid}-retry`));
    expect(again).toHaveBeenCalledOnce();
  }
});
