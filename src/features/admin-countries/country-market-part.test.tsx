import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";

const state = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  lang: "en" as "en" | "am",
  publicLanguages: [
    { code: "en", name_en: "English", name_native: "English", rtl: false, sort: 0 },
    { code: "am", name_en: "Amharic", name_native: "አማርኛ", rtl: false, sort: 1 },
  ],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(state.lang === "am" ? am : en, key), state.lang),
    has: () => false,
    language: state.lang,
    publicLanguages: state.publicLanguages,
  }),
}));
vi.mock("@/features/permissions/use-may-call", () => ({
  useMayCall: () => ({ mayCall: () => true }),
}));
vi.mock("./use-countries", () => ({
  useSetMarket: () => ({ mutateAsync: state.mutateAsync, isPending: false }),
  // The features' own states are market-features.test.tsx.
  useMarketFeature: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

import { CountryMarketPart } from "./country-market-part";
import type { CountryRow } from "./countries-service";
import { MARKET_CHECKS, type MarketRow, type MarketStatus } from "./market-readiness";

const ROW: CountryRow = {
  code: "ET",
  nameEn: "Ethiopia",
  isActive: true,
  unitSystem: "metric",
  currencyCode: "ETB",
  displayOrder: 1,
  updatedAt: "",
  anchorId: null,
  anchorActive: false,
  placeCount: 0,
  activePlaceCount: 0,
  scopedRoleCount: 0,
  rootOrder: [],
};
const guardCalls = vi.fn();
const guard: GuardFn = async (action) => {
  guardCalls();
  return action();
};
const market = (status: MarketStatus | null, missing: string[] = []): MarketRow => ({
  countryCode: "ET",
  status,
  legalEntity: "Ethio PLC",
  defaultLanguage: null,
  timeZone: null,
  checks: MARKET_CHECKS.map((key) => ({ key, ok: !missing.includes(key) })),
  features: [],
});
const draw = (m: MarketRow | undefined, row = ROW, mayWrite = true) =>
  render(<CountryMarketPart row={row} market={m} mayWrite={mayWrite} guard={guard} />);
const click = async (id: string) => {
  await act(async () => {
    fireEvent.click(screen.getByTestId(id));
  });
};
const refused = (message: string) => ({ message, code: "P0D01", details: "", hint: "" });

beforeEach(() => {
  state.mutateAsync.mockReset();
  state.mutateAsync.mockResolvedValue(undefined);
  state.lang = "en";
  guardCalls.mockClear();
});
afterEach(cleanup);

describe("the country editor's market part (L5 part 3)", () => {
  it("MKP-1 each status has its words; every check is a row with Ready or Missing uf:A23.13", () => {
    for (const [status, key] of [
      [null, "admin.countries.market.none"],
      ["planned", "admin.countries.market.status.planned"],
      ["open", "admin.countries.market.status.open"],
      ["paused", "admin.countries.market.status.paused"],
    ] as const) {
      draw(market(status, ["legal", "places"]));
      expect(screen.getByTestId("country-market-status")).toHaveTextContent(
        ownValue(en, key) ?? "",
      );
      cleanup();
    }
    draw(market("open", ["legal"]));
    const legal = screen.getByTestId("country-market-check-legal");
    expect(legal).toHaveTextContent(en["admin.countries.market.check.legal"]);
    expect(legal).toHaveTextContent(en["admin.countries.market.missing"]);
    expect(screen.getByTestId("country-market-check-currency")).toHaveTextContent(
      en["admin.countries.market.ok"],
    );
    expect(
      within(screen.getByTestId("country-market-checks")).getAllByRole("listitem"),
    ).toHaveLength(9);
    cleanup();
    state.lang = "am";
    draw(market("paused"));
    expect(screen.getByTestId("country-market-status")).toHaveTextContent(
      am["admin.countries.market.status.paused"],
    );
  });

  it("MKP-2 Save market is disabled until a field changes, then sends only the changed key uf:A23.13", async () => {
    draw(market("planned"));
    const save = screen.getByRole("button", { name: en["admin.countries.market.save"] });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByTestId("country-market-entity"), {
      target: { value: "" },
    });
    expect(save).toBeEnabled();
    await click("country-market-save");
    expect(state.mutateAsync).toHaveBeenCalledWith({ code: "ET", changes: { legal_entity: null } });
    expect(guardCalls).toHaveBeenCalledTimes(1);
  });

  it("MKP-3 Open names the missing checks before it sends only status uf:A23.14", async () => {
    draw(market("planned", ["timeZone", "legal"]));
    await click("country-market-open");
    expect(state.mutateAsync).not.toHaveBeenCalled();
    const missing = screen.getByTestId("country-market-confirm-missing");
    expect(missing).toHaveTextContent(en["admin.countries.market.check.timeZone"]);
    expect(missing).toHaveTextContent(en["admin.countries.market.check.legal"]);
    expect(missing).not.toHaveTextContent(en["admin.countries.market.check.currency"]);
    expect(screen.getByText(en["admin.countries.market.confirmOpen"])).toBeVisible();
    await click("country-market-confirm-open");
    expect(state.mutateAsync).toHaveBeenCalledWith({ code: "ET", changes: { status: "open" } });
  });

  it("MKP-4 Pause confirms in red with the country's name; Plan sends at once uf:A23.14", async () => {
    draw(market("open"));
    expect(screen.queryByTestId("country-market-open")).toBeNull();
    await click("country-market-pause");
    expect(screen.getByText("Pause the market in Ethiopia?")).toBeVisible();
    const confirm = screen.getByTestId("country-market-confirm-pause");
    expect(confirm.className).toContain("destructive");
    await click("country-market-confirm-pause");
    expect(state.mutateAsync).toHaveBeenLastCalledWith({
      code: "ET",
      changes: { status: "paused" },
    });
    cleanup();
    draw(market("paused"));
    expect(screen.getByTestId("country-market-plan").className).not.toContain("destructive");
    await click("country-market-plan");
    expect(state.mutateAsync).toHaveBeenLastCalledWith({
      code: "ET",
      changes: { status: "planned" },
    });
  });

  it("MKP-5 an inactive country with no market is read-only with its help line; no verb or Save uf:A23.13", () => {
    draw(undefined, { ...ROW, isActive: false });
    expect(screen.getByTestId("country-market-inactive")).toHaveTextContent(
      en["admin.countries.market.help.inactive"],
    );
    expect(screen.queryByTestId("country-market-verbs")).toBeNull();
    cleanup();
    draw(market("open"), ROW, false);
    expect(screen.queryByTestId("country-market-verbs")).toBeNull();
  });

  it("MKP-6 the language offers only enabled public languages and sends its code uf:A23.13", async () => {
    draw(market("planned"));
    fireEvent.click(screen.getByTestId("country-market-language"));
    fireEvent.click(await screen.findByTestId("country-market-language-am"));
    expect(screen.queryByTestId("country-market-language-om")).toBeNull();
    await click("country-market-save");
    expect(state.mutateAsync).toHaveBeenCalledWith({
      code: "ET",
      changes: { default_language: "am" },
    });
  });

  it("MKP-7 each badValue:<key> refusal names its field; the shell's codes keep their words uf:A23.15", async () => {
    const cases = [
      ["badValue:status", "admin.countries.error.badValue.status"],
      ["badValue:legal_entity", "admin.countries.error.badValue.legal_entity"],
      ["badValue:default_language", "admin.countries.error.badValue.default_language"],
      ["badValue:time_zone", "admin.countries.error.badValue.time_zone"],
      ["badValue:changes", "admin.countries.error.badValue.changes"],
      ["badValue:key", "admin.countries.error.badValue.changes"],
      ["badValue:country", "admin.countries.error.unknownCountry"],
      ["badCountryCode", "admin.countries.error.badCountryCode"],
      ["unknownCountry", "admin.countries.error.unknownCountry"],
      ["permissionDenied:countries:update", "admin.countries.error.denied"],
    ] as const;
    for (const [code, key] of cases) {
      state.mutateAsync.mockRejectedValueOnce(refused(code));
      draw(market("paused"));
      await click("country-market-plan");
      expect([code, screen.getByTestId("country-market-error").textContent]).toEqual([
        code,
        ownValue(en, key),
      ]);
      cleanup();
    }
  });

  it("MKP-8 the Features list stands under the checks and above the fields; a country with no market, and a market whose door names no feature, draw none uf:A23.16", () => {
    const first = draw({
      ...market("open"),
      features: [{ feature: "messages", state: "on", charges: false }],
    });
    const list = screen.getByTestId("market-features");
    expect(
      screen.getByTestId("country-market-checks").compareDocumentPosition(list) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      list.compareDocumentPosition(screen.getByTestId("country-market-entity")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    first.unmount();
    const second = draw(market("open"));
    expect(screen.queryByTestId("market-features")).toBeNull();
    second.unmount();
    draw(undefined);
    expect(screen.queryByTestId("market-features")).toBeNull();
  });

  it("MKP-9 Open market's confirm names what starts with the market and what stays off, with the reason of each; a feature already on is in neither; with nothing to say it adds no line uf:A23.20", async () => {
    const first = draw({
      ...market("planned"),
      features: [
        { feature: "messages", state: "off", charges: false },
        { feature: "shops", state: "not_ready", charges: false },
        { feature: "paid_ads", state: "off", charges: true },
        { feature: "something_new", state: "on", charges: false },
      ],
    });
    expect(screen.queryByTestId("country-market-confirm-features")).toBeNull();
    await click("country-market-open");
    expect(screen.getByTestId("country-market-confirm-start")).toHaveTextContent(
      "These start with the market: Messages.",
    );
    expect(screen.getByTestId("country-market-confirm-stay-off")).toHaveTextContent(
      "These stay off: Shops (checks not passed), Paid ads (it charges people).",
    );
    expect(screen.getByTestId("country-market-confirm")).not.toHaveTextContent("something new");
    await click("country-market-confirm-open");
    expect(state.mutateAsync).toHaveBeenCalledWith({ code: "ET", changes: { status: "open" } });
    first.unmount();

    const second = draw({
      ...market("planned"),
      features: [
        { feature: "messages", state: "off", charges: false },
        { feature: "shops", state: "off", charges: false },
      ],
    });
    await click("country-market-open");
    expect(screen.getByTestId("country-market-confirm-start")).toHaveTextContent(
      "These start with the market: Messages, Shops.",
    );
    expect(screen.queryByTestId("country-market-confirm-stay-off")).toBeNull();
    second.unmount();

    draw({
      ...market("planned"),
      features: [{ feature: "messages", state: "on", charges: false }],
    });
    await click("country-market-open");
    expect(screen.queryByTestId("country-market-confirm-features")).toBeNull();
  });

  it("MKP-10 pausing a market says nothing of its features uf:A23.20", async () => {
    draw({
      ...market("open"),
      features: [{ feature: "messages", state: "off", charges: false }],
    });
    await click("country-market-pause");
    expect(screen.queryByTestId("country-market-confirm-features")).toBeNull();
  });
});
