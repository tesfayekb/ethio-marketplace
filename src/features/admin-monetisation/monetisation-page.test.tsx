import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { doorPermission } from "@/features/permissions/use-may-call";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { MonetisationConsole } from "./monetisation-service";

/**
 * P-1c (D313) — the Monetisation page keeps ONE h1: every block (and every
 * inner table a product opens) heads itself with an h2 (TableActions
 * `level="h2"`); the order strip is one named list before the blocks. Seams:
 * the one read, the names, the admin shell, the step-up gate, the router.
 */
const ATTRIBUTION = {
  createdByName: "Abebe",
  updatedByName: "Sara",
  updatedAt: "2026-11-03T09:00:00+00:00",
};
const CONSOLE: MonetisationConsole = {
  markets: [
    {
      ...ATTRIBUTION,
      id: "m1",
      countryCode: null,
      freeRegularAds: 3,
      includedReach: "city",
      paidLevels: false,
      launchCredits: null,
      launchDays: null,
      paidLevelsSince: null,
    },
  ],
  products: [
    {
      ...ATTRIBUTION,
      key: "featured",
      kind: "level",
      nameEn: "Featured",
      nameAm: null,
      days: 30,
      maxPhotos: 10,
      placement: "boost",
      badge: true,
      maxCities: null,
      maxRegions: null,
      maxCountries: null,
      enabled: true,
      selfServe: true,
      extendsLifetime: false,
      sort: 2,
    },
    {
      ...ATTRIBUTION,
      key: "country",
      kind: "reach",
      nameEn: "Country",
      nameAm: null,
      days: 30,
      maxPhotos: null,
      placement: null,
      badge: false,
      maxCities: null,
      maxRegions: null,
      maxCountries: 1,
      enabled: true,
      selfServe: true,
      extendsLifetime: false,
      sort: 1,
    },
  ],
  overrides: [],
  prices: [],
};

vi.mock("@/i18n", () => ({
  STRINGS_LAYERS: ["admin", "member", "guide", "mail"],
  isStringsLayer: (value: string) => ["admin", "member", "guide", "mail"].includes(value),
  useI18n: () => ({ ...i18nStandIn(), language: "en", entities: new Map() }),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@tanstack/react-router", () => ({
  useLocation: ({ select }: { select: (location: { hash: string }) => string }) =>
    select({ hash: "" }),
  useNavigate: () => vi.fn(),
  Link: ({ children, ...rest }: { children: ReactNode; [key: string]: unknown }) => (
    <a {...rest}>{children}</a>
  ),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShell: () => ({
    permissions: [
      doorPermission("admin_list_monetisation"),
      // MNS-13 adds a level (monetisation-page.tsx:38, :90), then lands on Add price (:39).
      doorPermission("admin_save_listing_package"),
      doorPermission("admin_save_package_price"),
    ],
    accessDenied: false,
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
  StepUpGate: ({ children }: { children: (guard: () => Promise<void>) => ReactNode }) =>
    children(() => Promise.resolve()),
}));
vi.mock("@/lib/use-settling", () => ({ useSettling: () => false }));
vi.mock("./use-monetisation", () => ({
  ADMIN_MONETISATION_KEY: ["test", "admin", "monetisation"],
  useMonetisation: () => ({ data: CONSOLE, isLoading: false, error: null }),
  // L5A2 (ruling 6) — the exchange rates section's own read: no currency in use.
  useFxRates: () => ({ data: { day: null, currencies: [] }, isLoading: false, error: null }),
}));
vi.mock("./use-monetisation-names", () => ({
  useMonetisationNames: (products: { key: string; nameEn: string }[]) => ({
    marketName: (code: string | null) => code ?? "Every market",
    categoryName: (id: string | null) => id ?? "Every category",
    scopeParts: (code: string | null, id: string | null) => ({
      market: code ?? "Every market",
      category: id ?? "Every category",
    }),
    scopeOf: (row: { countryCode: string | null; categoryId: string | null }) =>
      `${row.countryCode ?? "Every market"} · ${row.categoryId ?? "Every category"}`,
    productName: (key: string) => products.find((p) => p.key === key)?.nameEn ?? key,
    markets: [],
    tree: { roots: [], byId: new Map() },
  }),
}));

// L16 — the editor stands in by a button that reports a saved new product.
vi.mock("./product-editor", () => ({
  ProductEditorDialog: ({
    kind,
    onCreated,
    onClose,
  }: {
    kind: string;
    onCreated?: (key: string) => void;
    onClose: () => void;
  }) => (
    <button
      type="button"
      data-testid={`stub-${kind}-created`}
      onClick={() => {
        onCreated?.("featured");
        onClose();
      }}
    />
  ),
}));

const { AdminMonetisationPage } = await import("./monetisation-page");

describe("AdminMonetisationPage (D313)", () => {
  it("MNP-1 one h1; every block an h2; the strip's three steps; a product opens to its own h2 tables", () => {
    render(<AdminMonetisationPage />);
    expect(document.querySelectorAll("h1").length).toBe(1);
    const blocks = [...document.querySelectorAll("h2")].map((heading) => heading.textContent);
    expect(blocks).toEqual([
      "admin.monetisation.markets.title",
      "admin.monetisation.levels.title",
      "admin.monetisation.reach.title",
      // L5A2 (ruling 6) — the exchange rates section, last, and no step of the strip.
      "admin.rates.title",
    ]);
    const strip = screen.getByTestId("monetisation-order");
    expect(strip.tagName).toBe("OL");
    expect(strip.querySelectorAll("a").length).toBe(3);
    expect(screen.getByTestId("monetisation-order-prices-state").textContent).toBe(
      "prim.orderStrip.set",
    );
    // Every block carries its Guide control.
    for (const anchor of [
      "admin-monetisation-markets",
      "admin-monetisation-level",
      "admin-monetisation-reach",
      "admin-monetisation-rates",
    ]) {
      expect(screen.getAllByTestId(`${anchor}-guide`).length).toBeGreaterThan(0);
      expect(document.getElementById(anchor)).not.toBeNull();
    }
    // A reach row's place limits: a null cap is "No limit"; a level row carries none.
    expect(screen.getAllByTestId("product-country-cities")[0]).toHaveTextContent(
      "admin.monetisation.reach.field.unlimited",
    );
    expect(screen.getAllByTestId("product-country-countries")[0]).toHaveTextContent("1");
    expect(screen.queryAllByTestId("product-featured-cities")).toHaveLength(0);

    fireEvent.click(screen.getAllByTestId("product-featured-open")[0] as HTMLElement);
    expect(document.querySelectorAll("h1").length).toBe(1);
    const opened = [...document.querySelectorAll("h2")].map((heading) => heading.textContent);
    expect(opened).toContain("admin.monetisation.perks.title");
    expect(opened).toContain("admin.monetisation.prices.title");
    expect(document.getElementById("product-featured-perks")).not.toBeNull();
    expect(document.getElementById("product-featured-prices")).not.toBeNull();
    expect(screen.getAllByTestId("product-featured-prices-guide").length).toBeGreaterThan(0);
  });
});

/** L16 (ACT-024) — the path to a price: on the row, by a named button, and after Add. */
describe("the price path on the page (L16)", () => {
  it("MNS-11 a product with no price that holds now says so on its row, as a warning", () => {
    render(<AdminMonetisationPage />);
    const cell = screen.getAllByTestId("product-featured-price")[0] as HTMLElement;
    expect(cell).toHaveTextContent("admin.monetisation.price.none");
    expect(screen.getAllByTestId("product-country-price")[0]).toHaveTextContent(
      "admin.monetisation.price.none",
    );
  });

  it("MNS-12 the opener is a named button after the name, its words the same open or closed; a level says prices and perks, a reach says prices", () => {
    render(<AdminMonetisationPage />);
    const level = screen.getAllByTestId("product-featured-open")[0] as HTMLElement;
    const reach = screen.getAllByTestId("product-country-open")[0] as HTMLElement;
    expect(level.tagName).toBe("BUTTON");
    expect(level).toHaveTextContent("admin.monetisation.product.openPricesPerks");
    expect(reach).toHaveTextContent("admin.monetisation.product.openPrices");
    expect(level.contains(screen.getAllByTestId("product-featured-name")[0] as HTMLElement)).toBe(
      false,
    );
    expect(level.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(level);
    expect(level.getAttribute("aria-expanded")).toBe("true");
    expect(level).toHaveTextContent("admin.monetisation.product.openPricesPerks");
    // Prices first, then the level's perks.
    const prices = document.getElementById("product-featured-prices") as HTMLElement;
    const perks = document.getElementById("product-featured-perks") as HTMLElement;
    expect(prices.compareDocumentPosition(perks) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("MNS-13 a product just added opens at its prices and focus lands on its Add price, with no dialog opened", () => {
    render(<AdminMonetisationPage />);
    fireEvent.click(screen.getByTestId("monetisation-level-add"));
    fireEvent.click(screen.getByTestId("stub-level-created"));
    expect(
      (screen.getAllByTestId("product-featured-open")[0] as HTMLElement).getAttribute(
        "aria-expanded",
      ),
    ).toBe("true");
    const add = screen.getAllByTestId("product-featured-price-add");
    expect(add).toContain(document.activeElement);
    expect(screen.queryByTestId("monetisation-price-create")).toBeNull();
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
  it("MNS-14 the product Price column, which wraps, carries the largest share", () => {
    render(<AdminMonetisationPage />);
    expectLargestShare("price");
  });
});

describe("the level's specific perks (L20)", () => {
  it("PKW-3 one Scope cell holds both testids, the lead under the title, the blank note under the table, the new Add words", () => {
    CONSOLE.overrides.push({
      ...ATTRIBUTION,
      id: "o1",
      levelKey: "featured",
      categoryId: null,
      countryCode: "KE",
      days: 20,
      maxPhotos: null,
      placement: null,
      badge: null,
    });
    try {
      render(<AdminMonetisationPage />);
      fireEvent.click(screen.getAllByTestId("product-featured-open")[0] as HTMLElement);
      const frame = document.getElementById("product-featured-perks") as HTMLElement;
      const headers = Array.from(frame.querySelectorAll("thead th")).map((th) => th.textContent);
      expect(headers).toContain("admin.monetisation.col.scope");
      expect(headers).not.toContain("admin.monetisation.col.category");
      expect(headers).not.toContain("admin.monetisation.col.country");
      const country = screen.getAllByTestId("override-o1-country")[0] as HTMLElement;
      const category = screen.getAllByTestId("override-o1-category")[0] as HTMLElement;
      expect(country).toHaveTextContent("KE");
      expect(category).toHaveTextContent("Every category");
      expect(country.closest("td")).toBe(category.closest("td"));
      expect(screen.getAllByTestId("product-featured-perks-lead")[0]).toHaveTextContent(
        "admin.monetisation.perks.lead",
      );
      expect(screen.getAllByTestId("product-featured-perks-blank-note")[0]).toHaveTextContent(
        "admin.monetisation.perks.blankNote",
      );
      expect(screen.getAllByTestId("product-featured-override-add")[0]).toHaveTextContent(
        "admin.monetisation.perks.add",
      );
    } finally {
      CONSOLE.overrides.length = 0;
    }
  });

  it("RRD-8 a level with no specific perks says the new words", () => {
    render(<AdminMonetisationPage />);
    fireEvent.click(screen.getAllByTestId("product-featured-open")[0] as HTMLElement);
    expect(screen.getAllByTestId("product-featured-perks-empty")[0]).toHaveTextContent(
      "admin.monetisation.empty.perksWhy",
    );
  });
});
