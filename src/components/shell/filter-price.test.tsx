import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadSelectList } from "@/components/select-list-loader";

import { FilterChips } from "./filter-chips";
import { FilterPanelBody } from "./filter-panel-body";
import type {
  TableFilter,
  TableFilterOption,
  TableFilterWords,
  TablePriceValue,
} from "./table-filters";

const site = vi.hoisted(() => ({ language: "en" }));
vi.mock("@/i18n", async () => {
  const { en } = await import("@/i18n/locales/en");
  const { am } = await import("@/i18n/locales/am");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    useI18n: () => ({
      ...i18nStandIn(site.language === "am" ? am : en, site.language),
      setLanguage: () => {},
    }),
  };
});

const words: TableFilterWords = { all: "All", search: "Search", none: "None", max: (n) => `${n}` };
const CURRENCIES = [
  { value: "ETB", label: "ETB — Birr" },
  { value: "USD", label: "USD — Dollar" },
];
const PERIODS = [
  { value: "month", label: "A month" },
  { value: "year", label: "A year" },
];

function Harness({
  periods,
  start = { min: "", max: "", currency: "" },
}: {
  periods?: readonly TableFilterOption[];
  start?: TablePriceValue;
}) {
  const [value, setValue] = useState(start);
  const filter: TableFilter = {
    kind: "price",
    id: "price",
    chipKey: "price",
    name: "Price",
    currencies: CURRENCIES,
    currencyName: "Currency",
    allCurrencies: "All currencies",
    chooseCurrency: "Choose a currency to filter by price.",
    kept: false,
    value,
    onChange: setValue,
    clear: () => setValue({ min: "", max: "", currency: "" }),
    changed: () => {},
    ...(periods === undefined ? {} : { periods, periodName: "Price period" }),
  };
  return (
    <>
      <FilterPanelBody filters={[filter]} words={words} />
      <output data-testid="value">{JSON.stringify(value)}</output>
      <FilterChips testid="chips" filters={[filter]} />
    </>
  );
}
const lowest = () => screen.getByRole("textbox", { name: "Price: lowest" });
const boxes = () => screen.queryAllByRole("textbox", { name: /^Price/ });
const highest = () => screen.getByRole("textbox", { name: "Price: highest" });
const type = (box: HTMLElement, text: string) => fireEvent.change(box, { target: { value: text } });

describe("FilterPrice (L5A1)", () => {
  beforeEach(async () => {
    site.language = "en";
    await loadSelectList();
  });

  it("FPRC-1 it starts from every currency: the list says so, a sentence stands where the amounts will, and neither boxes nor a period are drawn", () => {
    render(<Harness periods={PERIODS} />);
    const currency = screen.getByTestId("price-currency");
    expect(currency).toHaveAccessibleName(/^Currency/);
    expect(currency).toHaveTextContent("All currencies");
    expect(screen.getByRole("group", { name: "Price" })).toHaveTextContent(
      "Choose a currency to filter by price.",
    );
    expect(boxes()).toEqual([]);
    expect(screen.queryByTestId("price-period")).toBeNull();
    // The list's own order: every currency, then the ones offered.
    fireEvent.click(currency);
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "All currencies",
      "ETB — Birr",
      "USD — Dollar",
    ]);
  });

  it("FPRC-2 a currency chosen brings the amounts in it; another currency keeps them; the list's first choice goes back to every currency and empties them", () => {
    render(<Harness />);
    const choose = (key: string) => {
      fireEvent.click(screen.getByTestId("price-currency"));
      fireEvent.click(screen.getByTestId(`price-currency-${key}`));
    };
    choose("ETB");
    expect(screen.queryByTestId("price-currency-list")).toBeNull();
    expect(screen.queryByTestId("price-choose")).toBeNull();
    expect(screen.getByTestId("price-unit")).toHaveTextContent("ETB");
    expect(screen.getByTestId("value")).toHaveTextContent('{"min":"","max":"","currency":"ETB"}');
    type(lowest(), "5");
    type(highest(), "9");
    choose("USD");
    expect(screen.getByTestId("price-unit")).toHaveTextContent("USD");
    expect(screen.getByTestId("value")).toHaveTextContent('{"min":"5","max":"9","currency":"USD"}');
    choose("all");
    expect(screen.getByTestId("value")).toHaveTextContent('{"min":"","max":"","currency":""}');
    expect(screen.getByTestId("price-choose")).toBeInTheDocument();
  });

  it("FPRC-3 a period chosen is carried with the price, and taken off again by the list's All", () => {
    render(<Harness periods={PERIODS} start={{ min: "", max: "700", currency: "USD" }} />);
    expect(screen.getByTestId("price-period")).toHaveAccessibleName(/^Price period/);
    fireEvent.click(screen.getByTestId("price-period"));
    // One list at a time: the currency's is closed.
    expect(screen.queryByTestId("price-currency-list")).toBeNull();
    fireEvent.click(screen.getByTestId("price-period-month"));
    expect(screen.getByTestId("value")).toHaveTextContent(
      '{"min":"","max":"700","currency":"USD","period":"month"}',
    );
    fireEvent.click(screen.getByTestId("price-period"));
    fireEvent.click(screen.getByTestId("price-period-all"));
    expect(screen.getByTestId("value")).toHaveTextContent(
      '{"min":"","max":"700","currency":"USD"}',
    );
  });

  it("FPRC-4 a list that offers no period draws no period select", () => {
    render(<Harness start={{ min: "", max: "", currency: "USD" }} />);
    expect(screen.queryByTestId("price-period")).toBeNull();
    expect(screen.getByTestId("price-currency")).toBeInTheDocument();
  });

  it("FPRC-5 the chips write the money once, in the reader's language; a lowest above the highest is said under the range", () => {
    const { unmount } = render(<Harness start={{ min: "1000", max: "25000", currency: "USD" }} />);
    const chip = () => screen.queryByTestId("chips-chip-price")?.querySelector("span")?.textContent;
    expect(chip()).toBe("Price: 1,000–25,000 USD");
    type(highest(), "");
    expect(chip()).toBe("Price: from 1,000 USD");
    type(lowest(), "");
    type(highest(), "300");
    expect(chip()).toBe("Price: up to 300 USD");
    type(lowest(), "900");
    expect(screen.getByTestId("price-fault")).toHaveTextContent("The lowest is above the highest.");
    expect(chip()).toBeUndefined();
    unmount();
    site.language = "am";
    render(<Harness start={{ min: "1000", max: "", currency: "USD" }} />);
    expect(chip()).toBe("Price፦ ከ1,000 USD ጀምሮ");
  });
});
