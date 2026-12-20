import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { FilterChips } from "./filter-chips";
import { FilterRange } from "./filter-range";
import {
  tableFiltersValid,
  type TableFilter,
  type TableRangeUnit,
  type TableRangeValue,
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

const FEET: TableRangeUnit = {
  label: "ft",
  toStored: (feet) => feet * 0.3048,
  fromStored: (metres) => metres / 0.3048,
};

function Harness({
  unit = "m",
  otherUnit,
  start = { min: "", max: "" },
}: {
  unit?: string;
  otherUnit?: TableRangeUnit;
  start?: TableRangeValue;
}) {
  const [value, setValue] = useState(start);
  const filter: TableFilter = {
    kind: "range",
    id: "length",
    chipKey: "length",
    name: "Length",
    unit,
    kept: false,
    value,
    onChange: setValue,
    clear: () => setValue({ min: "", max: "" }),
    changed: () => {},
    ...(otherUnit === undefined ? {} : { otherUnit }),
  };
  return (
    <>
      <FilterRange
        id="length"
        testId="length"
        name="Length"
        value={value}
        onChange={setValue}
        unit={unit}
        {...(otherUnit === undefined ? {} : { otherUnit })}
      />
      <output data-testid="value">{JSON.stringify(value)}</output>
      <output data-testid="valid">{String(tableFiltersValid([filter]))}</output>
      <FilterChips testid="chips" filters={[filter]} />
    </>
  );
}
const lowest = () => screen.getByRole("textbox", { name: "Length: lowest" });
const highest = () => screen.getByRole("textbox", { name: "Length: highest" });
const type = (box: HTMLElement, text: string) => fireEvent.change(box, { target: { value: text } });
const chip = () => screen.queryByTestId("chips-chip-length");

describe("FilterRange (L5A1)", () => {
  beforeEach(() => {
    site.language = "en";
  });

  it("FRNG-1 the lowest box alone is a range: its value, its chip and the unit's short name", () => {
    render(<Harness />);
    expect(screen.getByRole("group", { name: "Length" })).toContainElement(lowest());
    expect(lowest()).toHaveAttribute("placeholder", "Lowest");
    expect(highest()).toHaveAttribute("placeholder", "Highest");
    expect(screen.getByTestId("length-unit")).toHaveTextContent("m");
    expect(chip()).toBeNull();
    type(lowest(), "1500");
    expect(screen.getByTestId("value")).toHaveTextContent('{"min":"1500","max":""}');
    expect(screen.getByTestId("valid")).toHaveTextContent("true");
    expect(chip()).toHaveTextContent("Length: from 1,500 m");
    expect(screen.queryByTestId("length-fault")).toBeNull();
  });

  it("FRNG-2 the highest box alone is a range", () => {
    render(<Harness />);
    type(highest(), "80.5");
    expect(screen.getByTestId("value")).toHaveTextContent('{"min":"","max":"80.5"}');
    expect(screen.getByTestId("valid")).toHaveTextContent("true");
    expect(chip()).toHaveTextContent("Length: up to 80.5 m");
  });

  it("FRNG-3 both boxes give one chip; removing it empties both", () => {
    render(<Harness />);
    type(lowest(), "40");
    type(highest(), "90");
    expect(chip()).toHaveTextContent("Length: 40–90 m");
    fireEvent.click(screen.getByRole("button", { name: "Remove filter — Length: 40–90 m" }));
    expect(lowest()).toHaveValue("");
    expect(highest()).toHaveValue("");
    expect(chip()).toBeNull();
  });

  it("FRNG-4 a lowest above the highest is said in one line under the row, names both boxes, and the filter is not valid", () => {
    render(<Harness start={{ min: "90", max: "40" }} />);
    const fault = screen.getByTestId("length-fault");
    expect(fault).toHaveTextContent("The lowest is above the highest.");
    expect(lowest()).toHaveAccessibleDescription("The lowest is above the highest.");
    expect(highest()).toBeInvalid();
    expect(screen.getByTestId("valid")).toHaveTextContent("false");
    expect(chip()).toBeNull();
    type(highest(), "95");
    expect(screen.queryByTestId("length-fault")).toBeNull();
    expect(screen.getByTestId("valid")).toHaveTextContent("true");
  });

  it("FRNG-5 a text that is no number, and a negative, are said and are not valid; the text stays as typed", () => {
    render(<Harness />);
    for (const bad of ["abc", "-4", "1e3", "1,5"]) {
      type(lowest(), bad);
      expect(lowest()).toHaveValue(bad);
      expect(screen.getByTestId("length-fault")).toHaveTextContent("Enter a number.");
      expect(lowest()).toBeInvalid();
      expect(screen.getByTestId("valid")).toHaveTextContent("false");
      expect(chip()).toBeNull();
    }
    type(lowest(), "");
    expect(screen.queryByTestId("length-fault")).toBeNull();
  });

  it("FRNG-6 the other unit: the switch changes the unit typed, the value handed on is the stored unit's, and a hint gives it", () => {
    render(<Harness otherUnit={FEET} start={{ min: "3.048", max: "" }} />);
    const other = screen.getByRole("switch", { name: "Type in ft" });
    expect(screen.queryByTestId("length-stored")).toBeNull();
    fireEvent.click(other);
    expect(screen.getByTestId("length-unit")).toHaveTextContent("ft");
    // What was stored is shown in the unit now typed.
    expect(lowest()).toHaveValue("10");
    type(highest(), "100");
    expect(highest()).toHaveValue("100");
    expect(screen.getByTestId("value")).toHaveTextContent('{"min":"3.048","max":"30.48"}');
    expect(screen.getByTestId("length-stored")).toHaveTextContent("= 3.048–30.48 m");
    expect(chip()).toHaveTextContent("Length: 3.048–30.48 m");
    // A text that is no number is still said, in either unit.
    type(lowest(), "ten");
    expect(lowest()).toHaveValue("ten");
    expect(screen.getByTestId("length-fault")).toHaveTextContent("Enter a number.");
    type(lowest(), "10");
    // Clear all moves the value from outside: the boxes follow it.
    fireEvent.click(screen.getByTestId("chips-clear"));
    expect(lowest()).toHaveValue("");
    expect(highest()).toHaveValue("");
    // Back to the stored unit.
    type(lowest(), "20");
    fireEvent.click(other);
    expect(screen.getByTestId("length-unit")).toHaveTextContent("m");
    expect(lowest()).toHaveValue("6.096");
  });

  it("FRNG-7 the chips' words and numbers follow the reader's language; a range with no unit leaves no gap", () => {
    site.language = "am";
    const { unmount } = render(<Harness start={{ min: "1500", max: "20000" }} />);
    expect(chip()).toHaveTextContent("Length፦ 1,500–20,000 m");
    const low = screen.getByRole("textbox", { name: "Length፦ ዝቅተኛ" });
    const high = screen.getByRole("textbox", { name: "Length፦ ከፍተኛ" });
    type(high, "");
    expect(chip()).toHaveTextContent("Length፦ ከ1,500 m ጀምሮ");
    type(low, "");
    type(high, "7");
    expect(chip()).toHaveTextContent("Length፦ እስከ 7 m");
    unmount();
    site.language = "en";
    render(<Harness unit="" start={{ min: "2", max: "5" }} />);
    expect(chip()?.querySelector("span")?.textContent).toBe("Length: 2–5");
    expect(screen.queryByTestId("length-unit")).toBeNull();
  });
});
