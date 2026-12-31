import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, expect, it, vi } from "vitest";

import { loadSelectList } from "@/components/select-list-loader";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({
  upsert: vi.fn((_input: unknown) => Promise.resolve()),
  rpc: vi.fn((_door: string, _args: unknown) =>
    Promise.resolve({ data: { ok: true }, error: null }),
  ),
}));
vi.mock("@/i18n", () => ({
  useI18n: () => ({ ...i18nStandIn(), has: () => false, language: "en" }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: state.rpc } }));
vi.mock("@/components/ui/category-modal", () => ({
  CategoryModal: ({ children, footer }: { children: ReactNode; footer?: ReactNode }) => (
    <div>
      {children}
      {footer}
    </div>
  ),
}));
vi.mock("@/features/admin/users/use-admin-users", () => ({
  useCountries: () => ({
    data: [
      { code: "AA", nameEn: "Scratch A" },
      { code: "BB", nameEn: "Scratch B" },
    ],
    error: null,
    isLoading: false,
    refetch: vi.fn(),
  }),
}));
vi.mock("./use-translations", () => ({
  useUpsertLanguage: () => ({ mutateAsync: state.upsert, isPending: false }),
}));

import { LanguageCountriesDialog } from "./language-countries-dialog";
import { upsertLanguage, type LanguageRow } from "./translations-service";

const guard: GuardFn = (action) => Promise.resolve(action());
const onClose = vi.fn();
const row: LanguageRow = {
  code: "qa",
  nameEn: "Scratch",
  nameNative: "Scratch native",
  rtl: true,
  isBase: false,
  enabledAdmin: true,
  enabledPublic: true,
  sort: 3,
  countryCodes: ["BB"],
  aiApproval: false,
  aiApprovalShutAt: null,
  aiTest: null,
};

beforeEach(async () => {
  state.upsert.mockClear();
  state.rpc.mockClear();
  onClose.mockClear();
  await loadSelectList();
});

it("LNC-1 the dialog opens on the stored countries and sends the new list with the language's own cells", async () => {
  render(<LanguageCountriesDialog row={row} guard={guard} onClose={onClose} />);
  fireEvent.click(screen.getByTestId("lang-countries"));
  expect(screen.getByTestId("lang-countries-BB")).toHaveAttribute("aria-selected", "true");
  fireEvent.click(screen.getByTestId("lang-countries-AA"));
  fireEvent.click(screen.getByTestId("lang-countries-submit"));
  await waitFor(() =>
    expect(state.upsert).toHaveBeenCalledWith({
      code: "qa",
      nameEn: "Scratch",
      nameNative: "Scratch native",
      rtl: true,
      countryCodes: ["AA", "BB"],
    }),
  );
  await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
});

it("LNC-2 a refused save says so and the dialog stays", async () => {
  state.upsert.mockRejectedValueOnce(new Error("badValue:country_codes"));
  render(<LanguageCountriesDialog row={row} guard={guard} onClose={onClose} />);
  fireEvent.click(screen.getByTestId("lang-countries-submit"));
  expect(await waitFor(() => screen.getByTestId("lang-countries-error"))).toBeTruthy();
  expect(onClose).not.toHaveBeenCalled();
});

it("LNC-3 a save that names no countries leaves the stored ones alone; an empty list clears them", async () => {
  const cells = { code: "qa", nameEn: "Scratch", nameNative: "Scratch", rtl: false };
  await upsertLanguage(cells);
  expect(state.rpc.mock.lastCall?.[1]).not.toHaveProperty("p_country_codes");
  await upsertLanguage({ ...cells, countryCodes: [] });
  expect(state.rpc.mock.lastCall?.[1]).toMatchObject({ p_country_codes: [] });
});

it("LNC-4 the window and the Add form say what the list does: it decides who sees the language, and empty means everywhere (INC-1970)", () => {
  const hint = "admin.translations.countries.hint";
  const add = "admin.translations.add.countriesHint";
  const said = (locale: object, key: string) =>
    ownValue(locale as Record<string, string>, key) ?? "";
  // the menu offers a language with countries to those countries alone (src/i18n/menu-languages.ts)
  expect(said(en, hint)).toMatch(/^Only people looking at these countries see this language/);
  expect(said(en, hint)).toContain("Leave the list empty to offer it everywhere");
  expect(said(en, add)).toContain("Only people looking at these countries");
  for (const key of [hint, add]) {
    expect(said(en, key)).not.toMatch(/first|target/);
    expect(said(am, key)).not.toContain("በቅድሚያ");
    expect(said(am, key)).toContain("ብቻ");
  }
});
