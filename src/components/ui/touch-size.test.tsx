import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Input } from "./input";
import { RadioGroup, RadioGroupItem } from "./radio-group";

/** The unprefixed size a class list sets on one axis, and its after: hit area (Tailwind units). */
function axis(classes: string, which: "x" | "y") {
  const own =
    which === "y" ? /^(?:h|size|min-h)-(\d+(?:\.\d+)?)$/ : /^(?:w|size|min-w)-(\d+(?:\.\d+)?)$/;
  const values = classes.split(/\s+/).flatMap((token) => {
    const m = own.exec(token);
    return m === null ? [] : [Number(m[1])];
  });
  const hitToken = classes
    .split(/\s+/)
    .map((token) => /^after:-inset(?:-([xy]))?-(\d+(?:\.\d+)?)$/.exec(token))
    .find((m) => m !== null && (m[1] === undefined || m[1] === which));
  const set = values.length === 0 ? null : Math.max(...values);
  const smallest = values.length === 0 ? null : Math.min(...values);
  return {
    set,
    small: smallest !== null && smallest < 11 ? smallest : null,
    hit: hitToken === undefined || hitToken === null ? 0 : Number(hitToken[2]),
  };
}

/** L4 Part A — each primitive draws the touch rule: 44 px on a touch screen (11), its partner from md with a fine pointer. */
function touchBox(element: Element) {
  const classes = element.getAttribute("class") ?? "";
  const y = axis(classes, "y");
  const x = axis(classes, "x");
  return { classes, y, x };
}

describe("the primitives' touch size (L4, C1)", () => {
  it("TSZ-4 Button's default, sm, lg and icon sizes are 44 px tall, the icon 44 px wide", () => {
    render(
      <>
        <Button>Default</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" aria-label="Icon" />
      </>,
    );
    for (const name of ["Default", "Small", "Large", "Icon"]) {
      const { y, classes } = touchBox(screen.getByRole("button", { name }));
      expect(y.set, name).toBe(11);
      expect(y.small, name).toBeNull();
      expect(classes, name).toMatch(/md:pointer-fine:(?:h|size)-\d/);
    }
    expect(touchBox(screen.getByRole("button", { name: "Icon" })).x.set).toBe(11);
  });

  it("TSZ-5 Input is 44 px tall on a touch screen", () => {
    render(<Input aria-label="Name" />);
    const { y, classes } = touchBox(screen.getByRole("textbox", { name: "Name" }));
    expect(y.set).toBe(11);
    expect(classes).toContain("md:pointer-fine:h-9");
  });

  it("TSZ-6 Checkbox's pressable area is 44 px: its 16 px box plus a 14 px hit area each side", () => {
    render(<Checkbox aria-label="Agree" />);
    const { y, x, classes } = touchBox(screen.getByRole("checkbox", { name: "Agree" }));
    expect(classes).toContain("after:absolute");
    expect((y.small ?? 0) + 2 * y.hit).toBeGreaterThanOrEqual(11);
    expect((x.small ?? 0) + 2 * x.hit).toBeGreaterThanOrEqual(11);
  });

  it("TSZ-7 a radio's pressable area is 44 px: its 16 px circle plus a 14 px hit area each side", () => {
    render(
      <RadioGroup aria-label="Pick">
        <RadioGroupItem value="a" aria-label="A" />
      </RadioGroup>,
    );
    const { y, x, classes } = touchBox(screen.getByRole("radio", { name: "A" }));
    expect(classes).toContain("after:absolute");
    expect((y.small ?? 0) + 2 * y.hit).toBeGreaterThanOrEqual(11);
    expect((x.small ?? 0) + 2 * x.hit).toBeGreaterThanOrEqual(11);
  });
});
