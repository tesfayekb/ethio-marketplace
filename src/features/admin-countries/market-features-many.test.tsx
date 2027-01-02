import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lset11 (INC-1820) — one feature in many markets: the real dialog, the real order of the
 * calls and the family's real words; the two doors and the step-up guard are the seams.
 */
const doors = vi.hoisted(() => ({ ready: vi.fn(), set: vi.fn() }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key), "en"),
    has: () => false,
    language: "en",
  }),
}));
vi.mock("./countries-service", async (original) => ({
  ...(await original<typeof import("./countries-service")>()),
  markMarketFeatureReady: doors.ready,
  setMarketFeature: doors.set,
}));
vi.mock("./use-countries", async () => {
  const { useState } = await import("react");
  const { changeFeatureInMarkets } = await import("./market-features-many");
  return {
    useMarketFeatureMany: () => {
      const [isPending, setPending] = useState(false);
      return {
        isPending,
        mutateAsync: async (input: Parameters<typeof changeFeatureInMarkets>[0]) => {
          setPending(true);
          try {
            return await changeFeatureInMarkets(input);
          } finally {
            setPending(false);
          }
        },
      };
    },
  };
});

import { changeFeatureInMarkets, manyFeatures, manyTargets } from "./market-features-many";
import { MarketFeaturesManyDialog } from "./market-features-many-dialog";
import type { FeatureState, MarketRow, MarketStatus } from "./market-readiness";

const refused = (message: string) => ({ message, code: "P0D01", details: "", hint: "" });
const market = (
  countryCode: string,
  status: MarketStatus | null,
  messages: FeatureState,
  shops: FeatureState = "off",
): MarketRow => ({
  countryCode,
  status,
  legalEntity: null,
  defaultLanguage: null,
  timeZone: null,
  checks: [],
  features:
    status === null
      ? []
      : [
          { feature: "messages", state: messages, charges: false },
          { feature: "shops", state: shops, charges: false },
          { feature: "paid_ads", state: "off", charges: true },
        ],
});
const MARKETS = [
  market("ET", "open", "on"),
  market("KE", "open", "not_ready"),
  market("ZA", "open", "off"),
  market("US", "planned", "not_ready"),
  market("NG", null, "off"),
];
const guard: GuardFn = async (action) => action();
const draw = (markets: readonly MarketRow[] = MARKETS) =>
  render(<MarketFeaturesManyDialog markets={markets} guard={guard} onClose={vi.fn()} />);
const write = (words: string) =>
  fireEvent.change(screen.getByTestId("market-features-many-note"), { target: { value: words } });
const run = () => screen.getByTestId("market-features-many-run");
beforeEach(() => {
  doors.ready.mockReset().mockResolvedValue(undefined);
  doors.set.mockReset().mockResolvedValue(undefined);
});
afterEach(cleanup);

it("MFM-1 the features offered charge nobody; the markets are the open ones the change would touch, each with whether its checks are marked first uf:A23.21", () => {
  expect(manyFeatures(MARKETS).map((one) => one.feature)).toEqual(["messages", "shops"]);
  expect(manyTargets(MARKETS, "messages", true)).toEqual([
    { code: "KE", ready: true },
    { code: "ZA", ready: false },
  ]);
  // Only what is on can be turned off.
  expect(manyTargets(MARKETS, "messages", false)).toEqual([{ code: "ET", ready: false }]);
});

it("MFM-2 each market in turn: the checks marked where they are not passed, then the switch; an act somebody already did is done; a refused market is kept with its reason and the next is asked; an owed second step stops the whole uf:A23.22", async () => {
  const asked: number[] = [];
  const input = {
    targets: manyTargets(MARKETS, "messages", true),
    feature: "messages",
    on: true,
    note: "Launch.",
    onEach: (done: number) => asked.push(done),
  };
  doors.ready.mockRejectedValueOnce(refused("nothingChanged"));
  doors.set.mockRejectedValueOnce(refused("unknownFeature"));
  const failures = await changeFeatureInMarkets(input);
  expect(doors.ready.mock.calls).toEqual([[{ code: "KE", feature: "messages", note: "Launch." }]]);
  expect(doors.set.mock.calls).toEqual([
    [{ code: "KE", feature: "messages", on: true, note: "Launch." }],
    [{ code: "ZA", feature: "messages", on: true, note: "Launch." }],
  ]);
  expect(failures.map((one) => one.code)).toEqual(["KE"]);
  expect(asked).toEqual([0, 1, 2]);
  doors.ready.mockReset().mockRejectedValueOnce({ message: "step-up required", code: "P0009" });
  doors.set.mockReset();
  await expect(changeFeatureInMarkets(input)).rejects.toMatchObject({ code: "P0009" });
  expect(doors.set).not.toHaveBeenCalled();
});

it("MFM-3 one note and All of them turn the feature on in every market listed; the checks it marks are said before; nothing is sent without a market and a note uf:A23.21 uf:A23.22", async () => {
  draw();
  const markets = within(screen.getByTestId("market-features-many-markets"));
  expect(markets.getByLabelText("Kenya")).toBeInTheDocument();
  expect(markets.getByLabelText("South Africa")).toBeInTheDocument();
  expect(markets.queryByLabelText("Ethiopia")).toBeNull();
  expect(markets.queryByLabelText("United States")).toBeNull();
  expect(run()).toBeDisabled();
  expect(screen.queryByTestId("market-features-many-ready")).toBeNull();
  fireEvent.click(markets.getByLabelText(en["admin.countries.many.every"]));
  expect(screen.getByTestId("market-features-many-ready")).toHaveTextContent(
    en["admin.countries.many.marksReady"],
  );
  expect(run()).toBeDisabled();
  write(" Launch. ");
  await act(async () => {
    fireEvent.click(run());
  });
  expect(doors.ready).toHaveBeenCalledTimes(1);
  expect(doors.set).toHaveBeenCalledTimes(2);
  expect(doors.set).toHaveBeenLastCalledWith({
    code: "ZA",
    feature: "messages",
    on: true,
    note: "Launch.",
  });
  expect(screen.getByTestId("market-features-many-status")).toHaveTextContent(
    "Markets changed: 2.",
  );
  expect(screen.queryByTestId("market-features-many-failed")).toBeNull();
});

it("MFM-4 a market that is refused is named with its reason and stays ticked, the others are done; another feature starts afresh uf:A23.22", async () => {
  draw();
  fireEvent.click(screen.getByTestId("market-features-many-every"));
  write("Launch.");
  doors.set.mockRejectedValueOnce(refused("unknownFeature"));
  await act(async () => {
    fireEvent.click(run());
  });
  await waitFor(() =>
    expect(screen.getByTestId("market-features-many-status")).toHaveTextContent(
      "Markets changed: 1.",
    ),
  );
  expect(screen.getByTestId("market-features-many-failed")).toHaveTextContent(/^Kenya: \S/);
  expect(screen.getByTestId("market-features-many-KE")).toBeChecked();
  expect(screen.getByTestId("market-features-many-ZA")).not.toBeChecked();
  fireEvent.change(screen.getByTestId("market-features-many-feature"), {
    target: { value: "shops" },
  });
  expect(screen.queryByTestId("market-features-many-failed")).toBeNull();
  expect(screen.queryByTestId("market-features-many-status")).toBeNull();
  expect(screen.getByTestId("market-features-many-KE")).not.toBeChecked();
});

it("MFM-5 turning off lists only where it is on; with nothing to change the dialog says so and sends nothing; a note past its limit is refused under its box uf:A23.21", () => {
  draw([market("ET", "open", "off"), market("KE", "open", "not_ready")]);
  fireEvent.change(screen.getByTestId("market-features-many-change"), { target: { value: "off" } });
  expect(screen.getByTestId("market-features-many-none")).toHaveTextContent(
    en["admin.countries.many.none"],
  );
  expect(screen.queryByTestId("market-features-many-markets")).toBeNull();
  write("x".repeat(281));
  expect(screen.getByTestId("market-features-many-note")).toHaveAttribute("aria-invalid", "true");
  expect(run()).toBeDisabled();
});
