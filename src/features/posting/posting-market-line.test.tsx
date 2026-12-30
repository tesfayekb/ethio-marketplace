import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({ language: "en", open: ["ET", "KE"] }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    language: state.language,
    entities: { map: {}, lang: state.language },
  }),
}));
vi.mock("@/components/shell/location-data", () => ({
  useOpenMarkets: () => ({
    markets: state.open.map((code) => ({ code, nameEn: `Country ${code}`, anchorId: null })),
  }),
}));

import type { FormMarket } from "./form-market";
import { PostingMarketLine } from "./posting-market-line";

const market = (over: Partial<FormMarket> = {}): FormMarket => ({
  country: "KE",
  market: "KE",
  settled: true,
  fixed: false,
  chosen: null,
  choose: vi.fn(),
  failure: null,
  retry: vi.fn(),
  ...over,
});

beforeEach(() => Object.assign(state, { language: "en", open: ["ET", "KE"] }));
afterEach(() => cleanup());

it("PMK-1 the line names the country; Change offers the open markets, takes the focus and gives it back", () => {
  const choose = vi.fn();
  const view = render(<PostingMarketLine market={market({ choose })} country="Kenya" />);
  expect(screen.getByTestId("post-market-line")).toHaveTextContent("Posting in Kenya");
  fireEvent.click(screen.getByTestId("post-market-change"));
  const list = screen.getByTestId("post-market-choose");
  expect(list).toHaveFocus();
  expect(screen.getByLabelText("Country you are posting in")).toBe(list);
  expect([...list.querySelectorAll("option")].map((row) => row.textContent)).toEqual([
    "Country ET",
    "Country KE",
  ]);
  fireEvent.change(list, { target: { value: "ET" } });
  expect(choose).toHaveBeenCalledWith("ET");
  view.rerender(<PostingMarketLine market={market({ choose, market: "ET" })} country="Ethiopia" />);
  expect(screen.getByTestId("post-market-line")).toHaveTextContent("Posting in Ethiopia");
  expect(screen.getByTestId("post-market-change")).toHaveFocus();
});

it("PMK-2 no country: the lists are for every country, and one can be chosen", () => {
  render(
    <PostingMarketLine market={market({ market: null, country: null })} country="your country" />,
  );
  expect(screen.getByTestId("post-market-line")).toHaveTextContent(
    "These lists are for every country.",
  );
  fireEvent.click(screen.getByTestId("post-market-change"));
  expect(screen.getByTestId("post-market-choose")).toHaveValue("");
});

it("PMK-3 no Change where it could change nothing: the ad's place decides, or one market is open", () => {
  const view = render(<PostingMarketLine market={market({ fixed: true })} country="Kenya" />);
  expect(screen.getByTestId("post-market-line")).toBeInTheDocument();
  expect(screen.queryByTestId("post-market-change")).toBeNull();
  state.open = ["KE"];
  view.rerender(<PostingMarketLine market={market()} country="Kenya" />);
  expect(screen.queryByTestId("post-market-change")).toBeNull();
});

it("PMK-4 while the country is still read the line keeps its place and says nothing", () => {
  const view = render(<PostingMarketLine market={market({ settled: false })} country="Kenya" />);
  expect(screen.queryByTestId("post-market")).toBeNull();
  expect(view.container.querySelector("p.min-h-11")).not.toBeNull();
});

it("PMK-5 the line in Amharic", () => {
  state.language = "am";
  render(<PostingMarketLine market={market()} country="ኬንያ" />);
  expect(screen.getByTestId("post-market-line")).toHaveTextContent("የሚለጥፉበት አገር፦ ኬንያ");
  expect(screen.getByTestId("post-market-change")).toHaveTextContent("አገር ቀይር");
});

it("PMK-6 a source that could not be read is said beside the country, with Retry", async () => {
  const retry = vi.fn();
  render(
    <PostingMarketLine
      market={market({ failure: new TypeError("Failed to fetch"), retry })}
      country="Kenya"
    />,
  );
  expect(screen.getByTestId("post-market-line")).toHaveTextContent("Posting in Kenya");
  expect(await failureReasonOf(screen.getByTestId("post-market-error"))).toBe("network");
  fireEvent.click(screen.getByTestId("post-market-error-retry"));
  expect(retry).toHaveBeenCalledTimes(1);
});
