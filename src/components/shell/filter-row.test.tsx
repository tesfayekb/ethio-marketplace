import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FilterRow } from "./filter-row";

describe("FilterRow (bundle 2)", () => {
  it("FP-U1 its name labels its control, beside it", () => {
    render(
      <FilterRow label="Status" htmlFor="s" testId="row">
        <input id="s" />
      </FilterRow>,
    );
    expect(screen.getByLabelText("Status").id).toBe("s");
    expect(screen.getByTestId("row")).toHaveAttribute("data-filter-row");
  });

  it("FP-U53 the row is as tall as a row control: 44 px on touch, 36 on a fine pointer, whatever its control", () => {
    render(
      <FilterRow label="Missing picture" htmlFor="m" testId="row">
        <button id="m" type="button" role="switch" aria-checked="false" />
      </FilterRow>,
    );
    const classes = screen.getByTestId("row").className.split(/\s+/);
    expect(classes).toEqual(expect.arrayContaining(["min-h-11", "md:pointer-fine:min-h-9"]));
  });

  it("FP-U54 a row's name is one line, cut, with the whole name as its title, unless the caller asks for the wrap: then it is shown whole on as many lines as it needs, with no title", () => {
    const name = "Only in a place with a very long scratch name";
    const { unmount } = render(
      <FilterRow label={name} htmlFor="c" testId="row">
        <input id="c" />
      </FilterRow>,
    );
    const cut = screen.getByText(name);
    expect(cut.className.split(/\s+/)).toContain("truncate");
    expect(cut).toHaveAttribute("title", name);
    unmount();
    render(
      <FilterRow label={name} htmlFor="w" testId="row" wrapName>
        <input id="w" />
      </FilterRow>,
    );
    const whole = screen.getByText(name);
    const classes = whole.className.split(/\s+/);
    expect(classes).not.toContain("truncate");
    expect(classes).toEqual(expect.arrayContaining(["break-words", "w-1/3", "min-w-0"]));
    expect(whole).not.toHaveAttribute("title");
    expect(screen.getByLabelText(name).id).toBe("w");
    // The row still starts at a row control's height and grows with its name.
    expect(screen.getByTestId("row").className.split(/\s+/)).toContain("min-h-11");
  });
});
