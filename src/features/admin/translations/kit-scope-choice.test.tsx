import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({
  permissions: [] as string[],
  base: false,
  language: "en",
  languages: vi.fn(),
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
  Link: () => null,
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) =>
    children(async (action) => action()),
}));
vi.mock("./kit-scope", () => ({
  KitScope: ({ lang }: { lang: string }) => <p data-testid="kit-scope-drawn">{lang}</p>,
}));
vi.mock("./translations-service", async (original) => ({
  ...(await original<typeof import("./translations-service")>()),
  listTranslations: async () => ({ rows: [], totalCount: 0 }),
  listLanguages: async () => {
    state.languages();
    return [
      {
        code: "am",
        nameEn: "Amharic",
        nameNative: "Amharic",
        rtl: false,
        isBase: state.base,
        enabledAdmin: true,
        enabledPublic: false,
        sort: 1,
        aiApproval: false,
        aiApprovalShutAt: null,
        aiTest: null,
      },
    ];
  },
  listTranslationStats: async () => [],
  listEntityTranslationStats: async () => [],
}));
vi.mock("./use-translations", async (original) => ({
  ...(await original<typeof import("./use-translations")>()),
  useUsageMap: () => ({ data: undefined, error: null, isLoading: false }),
}));
import { AdminTranslationsStringsPage } from "./strings-page";

// The kit reader asks the list reader's own permission (translations:view): one reader sees both.
const LIST = doorPermission("admin_list_translations");
const KIT = doorPermission("admin_translation_kit");

function draw(scope?: string) {
  const Shell = tableViewTestShell("kit-scope-choice");
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Shell>
        <AdminTranslationsStringsPage lang="am" search={scope === undefined ? {} : { scope }} />
      </Shell>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
  forgetTableViewsForTests();
  state.permissions = [LIST, KIT];
  state.base = false;
  state.language = "en";
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1024 });
});

for (const width of [360, 768, 1280] as const)
  describe(`the Term list choice at ${width}px (LTR-1)`, () => {
    beforeEach(() => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    });

    for (const language of ["en", "am"] as const)
      it(`SCK-1 ${width}px ${language} the third choice is offered and, in the address, draws the kit in place of the table uf:A14.14`, async () => {
        state.language = language;
        draw("kit");
        const choices = await screen.findByTestId("strings-scope");
        const words = language === "am" ? am : en;
        expect(
          await within(choices).findByText(ownValue(words, "admin.translations.scope.kit") ?? ""),
        ).toBeTruthy();
        expect((await screen.findByTestId("kit-scope-drawn")).textContent).toBe("am");
        expect(screen.queryByTestId("data-gate-note")).toBeNull();
      });

    it(`SCK-2 ${width}px the base language gets no Term list choice and an address naming it draws the Interface view uf:A14.18`, async () => {
      state.base = true;
      draw("kit");
      const choices = await screen.findByTestId("strings-scope");
      await waitFor(() => expect(state.languages).toHaveBeenCalled());
      await act(async () => undefined);
      expect(within(choices).queryByText(en["admin.translations.scope.kit"])).toBeNull();
      expect(screen.queryByTestId("kit-scope-drawn")).toBeNull();
    });
  });
