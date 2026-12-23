import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { LanguageSwitcher } from "./language-switcher";

/**
 * DEC-026 — INC-098 / INC-107 CLASS. Two expensive lessons in one component:
 *  * the option list is the PUBLICATION GATE's own list, never a static copy
 *    (INC-098), so a DB-only language with no compiled catalog must still
 *    appear, labelled with its native name (INC-107);
 *  * the order is (sort, code) — the same law the admin roster applies
 *    (INC-099b), so what the operator arranges is what visitors see.
 *
 * Seam: `@/i18n` alone. The real provider fetches the gate over the network;
 * the list is injected here instead, which is exactly the unit under test.
 */
const publicLanguages = [
  { code: "ti", name_en: "Tigrinya", name_native: "ትግርኛ", rtl: false, sort: 5 },
  // DB-only: no compiled catalog exists for `sw`, so the native name labels it.
  { code: "sw", name_en: "Swahili", name_native: "Kiswahili", rtl: false, sort: 5 },
  { code: "am", name_en: "Amharic", name_native: "አማርኛ", rtl: false, sort: 1 },
  { code: "en", name_en: "English", name_native: "English", rtl: false, sort: 0 },
];

/**
 * LWM part 3 — the menu's rows follow the country being looked at. Two made-up markets: `sw` is
 * on record for the first alone, `ti` for both, `en` and `am` for none.
 */
const FIRST_MARKET = "XA";
const SECOND_MARKET = "XB";
const marketLanguages = publicLanguages.map((row) =>
  row.code === "sw"
    ? { ...row, country_codes: [FIRST_MARKET] }
    : row.code === "ti"
      ? { ...row, country_codes: [FIRST_MARKET, SECOND_MARKET] }
      : row.code === "am"
        ? { ...row, country_codes: [] }
        : row,
);

const state: { language: string; country: string | null; rows: typeof marketLanguages } = {
  language: "en",
  country: null,
  rows: publicLanguages,
};

vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn(),
    language: state.language,
    setLanguage: () => {},
    publicLanguages: state.rows,
  }),
}));

vi.mock("@/components/shell-context", () => ({
  useShell: () => ({ locationCountry: state.country }),
}));

beforeEach(() => {
  state.language = "en";
  state.country = null;
  state.rows = publicLanguages;
});

async function offered(): Promise<Array<string | null>> {
  await screen.findByTestId(`language-option-${state.language}`);
  return screen.getAllByTestId(/^language-option-/).map((node) => node.getAttribute("data-testid"));
}

function openMenu() {
  const trigger = screen.getByTestId("language-switcher");
  // Radix opens on `pointerdown`; a follow-up click would toggle it shut.
  fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: "mouse" });
}

describe("LanguageSwitcher", () => {
  it("lists every gated language, including a DB-only one", async () => {
    render(<LanguageSwitcher />);
    openMenu();

    for (const code of ["en", "am", "ti", "sw"]) {
      expect(await screen.findByTestId(`language-option-${code}`)).toBeInTheDocument();
    }
    // A DB-only language has no compiled label, so the native name is shown.
    expect(screen.getByTestId("language-option-sw")).toHaveTextContent("Kiswahili");
  });

  it("orders the options by (sort, code)", async () => {
    render(<LanguageSwitcher />);
    openMenu();

    await screen.findByTestId("language-option-en");
    const codes = screen
      .getAllByTestId(/^language-option-/)
      .map((node) => node.getAttribute("data-testid"));
    expect(codes).toEqual([
      "language-option-en",
      "language-option-am",
      // sort ties break on the code: sw before ti.
      "language-option-sw",
      "language-option-ti",
    ]);
  });
});

describe("LanguageSwitcher — the rows follow the country looked at (LWM part 3)", () => {
  it("LSM-1 a language is offered where it has no country on record or the country looked at is one of its own uf:S6a.12", async () => {
    state.rows = marketLanguages;
    state.country = SECOND_MARKET;
    render(<LanguageSwitcher />);
    openMenu();

    // `sw` is on record for the other market alone; `ti` for this one; `en` and `am` for none.
    expect(await offered()).toEqual([
      "language-option-en",
      "language-option-am",
      "language-option-ti",
    ]);
    expect(screen.queryByTestId("language-option-sw")).toBeNull();
  });

  it("LSM-2 the language in use stays listed and checked in a country it is not on record for uf:S6a.12", async () => {
    state.rows = marketLanguages;
    state.country = SECOND_MARKET;
    state.language = "sw";
    render(<LanguageSwitcher />);
    openMenu();

    expect(await offered()).toEqual([
      "language-option-en",
      "language-option-am",
      "language-option-sw",
      "language-option-ti",
    ]);
    expect(screen.getByTestId("language-option-sw")).toHaveAttribute("aria-checked", "true");
    expect(screen.getByTestId("language-option-en")).toHaveAttribute("aria-checked", "false");
    // The control names the language in use by its own name: nothing was switched.
    expect(screen.getByTestId("language-switcher-full")).toHaveTextContent("Kiswahili");
  });

  it("LSM-3 with no country decided every public language is offered uf:S6a.12", async () => {
    state.rows = marketLanguages;
    state.country = null;
    render(<LanguageSwitcher />);
    openMenu();

    expect(await offered()).toEqual([
      "language-option-en",
      "language-option-am",
      "language-option-sw",
      "language-option-ti",
    ]);
  });
});
