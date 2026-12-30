import { loadSelectList } from "@/components/select-list-loader";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { doorPermission, permissionOf } from "@/features/permissions/use-may-call";
import type { DataTableColumn } from "@/components/shell/data-table";
import type { LanguageRow } from "./translations-service";
import { i18nStandIn } from "@/test/i18n-stand-in";

const { calls, row, countries, gates } = vi.hoisted(() => ({
  calls: { upsert: vi.fn(), remove: vi.fn() },
  gates: { pick: true, provider: vi.fn() },
  countries: [{ code: "AA", nameEn: "Scratch country" }],
  row: {
    code: "zxy-l6",
    nameEn: "Scratch language",
    nameNative: "Scratch name",
    rtl: false,
    isBase: false,
    enabledAdmin: false,
    enabledPublic: false,
    sort: 0,
    countryCodes: [],
    aiApproval: false,
    aiApprovalShutAt: null,
    aiTest: null,
  },
}));
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn((key: string) => {
      if (key === "admin.translations.switch.admin") return "Available to staff";
      if (key === "admin.translations.switch.public") return "Published to visitors";
      return key;
    }),
    language: "en",
  }),
  shippedCatalogues: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/features/admin/admin-context", () => ({
  // The add form is gated by the add door (languages-page.tsx:121, :204); LTC-1/2 read the
  // Admin and Public switches, gated by the flags door (languages-page.tsx:116, :535, :590).
  useAdminShell: () => ({
    permissions: [
      doorPermission("admin_upsert_language"),
      doorPermission("admin_set_language_flags"),
      // PL2 — the guided list is the translate route's read; with it the card opens on the picker,
      // whose "Not listed" these tests press.
      ...(gates.pick ? [permissionOf({ route: "/api/translate", method: "GET" }) ?? ""] : []),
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
vi.mock("@/features/admin/users/use-admin-users", () => ({
  useCountries: () => ({ data: countries, isLoading: false, error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({
    children,
  }: {
    children: (guard: (run: () => Promise<unknown>) => Promise<unknown>) => ReactNode;
  }) => children(async (run) => run()),
}));
vi.mock("@/components/shell/data-table", () => ({
  DataTable: ({
    columns,
    rows,
  }: {
    columns: DataTableColumn<LanguageRow>[];
    rows: LanguageRow[];
  }) => (
    <table>
      <tbody>
        {rows.map((entry) => (
          <tr key={entry.code} data-testid={`lang-row-${entry.code}`}>
            {columns.map((column) => (
              <td key={column.key}>{column.cell(entry)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
  DataTablePagination: () => null,
}));
vi.mock("./pseudo-bar", () => ({ PseudoBar: () => null }));
vi.mock("./use-translations", () => ({
  useLanguages: () => ({ data: [row], isLoading: false, error: null }),
  useTranslationStats: () => ({ data: [], isLoading: false }),
  useEntityTranslationStats: () => ({ data: [], isLoading: false }),
  useSetLanguageFlags: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useSetLanguageOrder: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useSyncUiKeys: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpsertLanguage: () => ({ mutateAsync: calls.upsert, isPending: false }),
  useProviderLanguages: gates.provider,
  useLanguageDeletePreview: () => ({
    data: { uiRows: 0, entityRows: 0, revisions: 0, assignments: 0 },
    isPending: false,
    isError: false,
  }),
  useDeleteLanguage: () => ({ mutateAsync: calls.remove, isPending: false }),
}));

import { AdminTranslationsLanguagesPage } from "./languages-page";
import { DeleteLanguageDialog } from "./delete-language-dialog";

const open = () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminTranslationsLanguagesPage />
    </QueryClientProvider>,
  );
  fireEvent.click(screen.getByTestId("translations-add-manual"));
};

describe("language form gates", () => {
  it.each([
    ["LTC-1", "admin", "Available to staff"],
    ["LTC-2", "public", "Published to visitors"],
  ])(
    "%s the %s switch retains its accessible name without a visible duplicate",
    (_id, flag, name) => {
      render(
        <QueryClientProvider client={new QueryClient()}>
          <AdminTranslationsLanguagesPage />
        </QueryClientProvider>,
      );
      const control = screen.getByRole("switch", { name });
      expect(control).toBe(screen.getByTestId(`lang-${flag}-${row.code}`));
      expect(control.id).toBe(`lang-${flag}-${row.code}`);
      const field = control.closest("[data-form-field]");
      expect(field?.querySelector("label.sr-only")?.textContent).toBe(name);
      expect(screen.getByTestId(`lang-row-${row.code}`)).toContainElement(control);
      expect(screen.getByTestId(`lang-public-gate-${row.code}`)).toBeInTheDocument();
      expect(screen.getByTestId(`lang-coverage-${row.code}`)).toBeInTheDocument();
      expect(screen.getByTestId(`lang-data-coverage-${row.code}`)).toBeInTheDocument();
    },
  );

  it("KFC2-6 blank language names hold the write until both are answered", async () => {
    calls.upsert.mockResolvedValue(undefined);
    open();
    fireEvent.change(screen.getByTestId("translations-add-code"), { target: { value: "zxy-l6" } });
    fireEvent.click(screen.getByTestId("translations-add-submit"));
    expect(calls.upsert).not.toHaveBeenCalled();
    expect(screen.getByTestId("translations-add-name-en").getAttribute("aria-invalid")).toBe(
      "true",
    );
    expect(screen.getByTestId("translations-add-name-native").getAttribute("aria-invalid")).toBe(
      "true",
    );
    fireEvent.change(screen.getByTestId("translations-add-name-en"), {
      target: { value: "Scratch language" },
    });
    fireEvent.change(screen.getByTestId("translations-add-name-native"), {
      target: { value: "Scratch name" },
    });
    fireEvent.click(screen.getByTestId("translations-add-submit"));
    await waitFor(() =>
      expect(calls.upsert).toHaveBeenCalledWith({
        code: "zxy-l6",
        nameEn: "Scratch language",
        nameNative: "Scratch name",
        rtl: false,
        countryCodes: [],
      }),
    );
  });

  it("KFC2-7 a blank language code holds the write", () => {
    calls.upsert.mockClear();
    open();
    fireEvent.change(screen.getByTestId("translations-add-name-en"), {
      target: { value: "Scratch language" },
    });
    fireEvent.change(screen.getByTestId("translations-add-name-native"), {
      target: { value: "Scratch name" },
    });
    fireEvent.click(screen.getByTestId("translations-add-submit"));
    expect(calls.upsert).not.toHaveBeenCalled();
    expect(screen.getByTestId("translations-add-code").getAttribute("aria-invalid")).toBe("true");
  });

  it("KFC2-8 deletion stays disarmed for blank or mismatched confirmation", async () => {
    calls.remove.mockResolvedValue({ uiRows: 0, entityRows: 0, revisions: 0, assignments: 0 });
    const onClose = vi.fn();
    render(
      <DeleteLanguageDialog
        row={{
          code: "zxy-l6",
          nameEn: "Scratch language",
          nameNative: "Scratch name",
          rtl: false,
          isBase: false,
          enabledAdmin: false,
          enabledPublic: false,
          sort: 0,
          countryCodes: [],
          aiApproval: false,
          aiApprovalShutAt: null,
          aiTest: null,
        }}
        guard={async (run) => run()}
        onClose={onClose}
        onDeleted={vi.fn()}
      />,
    );
    const submit = screen.getByTestId("lang-delete-submit-zxy-l6");
    expect((submit as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByTestId("lang-delete-confirm-zxy-l6"), {
      target: { value: "wrong" },
    });
    expect((submit as HTMLButtonElement).disabled).toBe(true);
    expect(calls.remove).not.toHaveBeenCalled();
    fireEvent.change(screen.getByTestId("lang-delete-confirm-zxy-l6"), {
      target: { value: "zxy-l6" },
    });
    fireEvent.click(submit);
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(calls.remove).toHaveBeenCalledWith("zxy-l6");
  });
});

it("KFC2-9 new-language countries answer the same countryCodes door field", async () => {
  calls.upsert.mockClear();
  calls.upsert.mockResolvedValue(undefined);
  open();
  fireEvent.change(screen.getByTestId("translations-add-code"), { target: { value: "zxy-l6" } });
  fireEvent.change(screen.getByTestId("translations-add-name-en"), {
    target: { value: "Scratch language" },
  });
  fireEvent.change(screen.getByTestId("translations-add-name-native"), {
    target: { value: "Scratch name" },
  });
  fireEvent.click(screen.getByTestId("translations-add-country"));
  fireEvent.click(screen.getByTestId("translations-add-country-AA"));
  expect(screen.getByTestId("translations-add-country-AA")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  fireEvent.click(screen.getByTestId("translations-add-submit"));
  await waitFor(() =>
    expect(calls.upsert).toHaveBeenCalledWith({
      code: "zxy-l6",
      nameEn: "Scratch language",
      nameNative: "Scratch name",
      rtl: false,
      countryCodes: ["AA"],
    }),
  );
});

// The existing choice assertions run after the intent-fetched module has arrived.
beforeEach(async () => {
  gates.pick = true;
  gates.provider.mockReset().mockReturnValue({ data: [], isLoading: false, error: null });
  await loadSelectList();
});

it("PL2-9 without translate read the add card starts on free text, not a picker or picker failure", async () => {
  gates.pick = false;
  gates.provider.mockReturnValue({
    data: undefined,
    isLoading: false,
    error: new TypeError("Failed to fetch"),
    refetch: vi.fn(),
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminTranslationsLanguagesPage />
    </QueryClientProvider>,
  );
  expect(
    screen.getByRole("textbox", { name: "admin.translations.add.nameEnpost.field.required" }),
  ).toBeVisible();
  expect(
    screen.getByRole("textbox", { name: "admin.translations.add.nameNativepost.field.required" }),
  ).toBeVisible();
  expect(screen.queryByTestId("translations-add-picker")).toBeNull();
  expect(screen.queryByTestId("translations-add-picker-error")).toBeNull();
  expect(gates.provider).not.toHaveBeenCalled();
  cleanup();
  gates.pick = true;
  gates.provider.mockReturnValue({ data: [], isLoading: false, error: null });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminTranslationsLanguagesPage />
    </QueryClientProvider>,
  );
  expect(screen.getByTestId("translations-add-picker")).toBeVisible();
  expect(screen.getByRole("button", { name: "admin.translations.add.manual" })).toBeVisible();
  expect(
    screen.queryByRole("textbox", { name: "admin.translations.add.nameEnpost.field.required" }),
  ).toBeNull();
  expect(gates.provider).toHaveBeenCalledWith(true);
});
