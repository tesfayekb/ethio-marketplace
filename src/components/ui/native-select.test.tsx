import { createRef, useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DIALOG_FIELD } from "./dialog-look";
import { NativeSelect } from "./native-select";

/**
 * Turn S6-2 — the one native select's two looks: the shared closed control (pressed in inside a
 * panel) and the posting form kit's, which the step passes whole.
 */
function classesOf(element: HTMLElement): Set<string> {
  return new Set(element.className.split(/\s+/).filter(Boolean));
}

describe("NativeSelect (turn S6-2)", () => {
  it("NSL-U1 the control look is the default: the size rule, the field fill inside a panel, the caller's layout", () => {
    render(
      <NativeSelect data-testid="s" className="w-full">
        <option value="">x</option>
      </NativeSelect>,
    );
    const have = classesOf(screen.getByTestId("s"));
    for (const cls of ["h-11", "md:pointer-fine:h-9", "border-input", "bg-card", "w-full"])
      expect(have.has(cls), cls).toBe(true);
    for (const cls of DIALOG_FIELD.split(/\s+/)) expect(have.has(cls), cls).toBe(true);
  });

  it("NSL-U5 the control look is never wider than its place, whatever its longest option (INC-1822)", () => {
    render(
      <NativeSelect data-testid="s">
        <option value="">An option with more words than a phone is wide</option>
      </NativeSelect>,
    );
    expect(screen.getByTestId("s")).toHaveClass("min-w-0", "max-w-full");
  });

  it("NSL-U2 the form look draws the caller's class whole and none of the control look", () => {
    const form =
      "min-h-11 w-full rounded-md border bg-background px-3 text-base border-destructive";
    const ref = createRef<HTMLSelectElement>();
    render(
      <NativeSelect
        ref={ref}
        look="form"
        id="post-x"
        data-testid="s"
        className={form}
        aria-invalid
        disabled
      >
        <option value="">x</option>
      </NativeSelect>,
    );
    const select = screen.getByTestId("s");
    expect(select.className).toBe(form);
    for (const cls of ["shadow-xs", "disabled:opacity-50", "bg-card", "md:pointer-fine:h-9"])
      expect(classesOf(select).has(cls), cls).toBe(false);
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAttribute("id", "post-x");
    expect(select).toBeDisabled();
    expect(ref.current).toBe(select);
  });

  it("NSL-U3 a held value no option has is drawn as its own choice, never as the first one (INC-1810); the list's arrival takes the line away", () => {
    const draw = (list: string[], value: string, heldLabel?: string) => (
      <NativeSelect data-testid="s" value={value} heldLabel={heldLabel} onChange={() => undefined}>
        <option value="">Every market</option>
        {list.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </NativeSelect>
    );
    const shown = () => {
      const select = screen.getByTestId<HTMLSelectElement>("s");
      return [select.value, select.selectedOptions[0]?.textContent, select.options.length];
    };
    const { rerender } = render(draw([], "KE", "Kenya"));
    expect(shown()).toEqual(["KE", "Kenya", 2]);
    rerender(draw(["NG", "KE"], "KE", "Kenya"));
    expect(shown()).toEqual(["KE", "KE", 3]);
    rerender(draw(["NG"], "KE"));
    expect(shown()).toEqual(["KE", "KE", 3]);
    // An id with no words for it says nothing to a person: it waits as "…", never as its letters.
    const id = "709d24dd-ae23-45a5-9ba3-7cd392c18890";
    rerender(draw(["NG"], id));
    expect(shown()).toEqual([id, "…", 3]);
    // An empty value is the caller's own first choice, and no line is added for it.
    rerender(draw(["NG"], ""));
    expect(shown()).toEqual(["", "Every market", 2]);
  });

  it("NSL-U4 the person leaves a held value for a listed one, and the line goes", () => {
    function Box() {
      const [value, setValue] = useState("KE");
      return (
        <NativeSelect data-testid="s" value={value} onChange={(e) => setValue(e.target.value)}>
          <option value="">Every market</option>
          <option value="NG">Nigeria</option>
        </NativeSelect>
      );
    }
    render(<Box />);
    const select = screen.getByTestId<HTMLSelectElement>("s");
    expect(select.value).toBe("KE");
    fireEvent.change(select, { target: { value: "NG" } });
    expect(Array.from(select.options, (option) => option.value)).toEqual(["", "NG"]);
    expect(select.value).toBe("NG");
  });
});
