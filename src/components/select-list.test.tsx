import { loadSelectList } from "@/components/select-list-loader";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SelectList } from "./select-list";
const options = Array.from({ length: 12 }, (_, n) => ({ value: `v${n}`, label: `Choice ${n}` }));
function draw(multiple = false, max = 12) {
  const answer = vi.fn();
  function Fixture() {
    const [value, setValue] = useState<string[]>([]);
    return (
      <SelectList
        id="pick"
        testId="pick"
        options={options}
        value={value}
        onChange={(next) => {
          setValue(next);
          answer(next);
        }}
        multiple={multiple}
        max={max}
        placeholder="Choose"
        searchLabel="Search"
        noneLabel="None"
        countLabel={(n) => `${n} chosen`}
      />
    );
  }
  render(<Fixture />);
  fireEvent.click(screen.getByTestId("pick"));
  return answer;
}
describe("the shared flow list", () => {
  it("LSP-U1 one choice answers immediately and closes; Escape also closes", () => {
    const answer = draw();
    fireEvent.click(screen.getByTestId("pick-v1"));
    expect(answer).toHaveBeenLastCalledWith(["v1"]);
    expect(screen.queryByTestId("pick-list")).toBeNull();
    expect(screen.getByTestId("pick")).toHaveFocus();
    fireEvent.click(screen.getByTestId("pick"));
    fireEvent.keyDown(screen.getByTestId("pick-search"), { key: "Escape" });
    expect(screen.queryByTestId("pick-list")).toBeNull();
    expect(screen.getByTestId("pick")).toHaveFocus();
  });
  it("LSP-U2 several choices add and remove in one holder, with a cap", () => {
    const answer = draw(true, 2);
    fireEvent.click(screen.getByTestId("pick-v1"));
    fireEvent.click(screen.getByTestId("pick-v2"));
    expect(answer).toHaveBeenLastCalledWith(["v1", "v2"]);
    fireEvent.click(screen.getByTestId("pick-v3"));
    expect(answer).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByTestId("pick-v1"));
    expect(answer).toHaveBeenLastCalledWith(["v2"]);
  });
  it("LSP-U3 a search finds every matching catalogue choice without a forty-row truncation", () => {
    const answer = draw();
    fireEvent.change(screen.getByTestId("pick-search"), { target: { value: "Choice 11" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.click(screen.getByTestId("pick-v11"));
    expect(answer).toHaveBeenCalledWith(["v11"]);
  });
  it("LSP-U4 keyboard picks the first real choice when there is no All row", () => {
    const answer = draw();
    fireEvent.keyDown(screen.getByTestId("pick-search"), { key: "Enter" });
    expect(answer).toHaveBeenCalledWith(["v0"]);
  });
});

it("LSP-U5 a sibling opens on the landed click or key, not the preceding focus change", () => {
  render(
    <div>
      {["first", "second"].map((id) => (
        <SelectList
          key={id}
          id={id}
          testId={id}
          options={options.slice(0, 2)}
          value={[]}
          onChange={vi.fn()}
          placeholder="Choose"
          searchLabel="Search"
          noneLabel="None"
        />
      ))}
    </div>,
  );
  fireEvent.click(screen.getByTestId("first"));
  fireEvent.blur(screen.getByTestId("first"), { relatedTarget: screen.getByTestId("second") });
  expect(screen.getByTestId("first-list")).toBeInTheDocument();
  fireEvent.click(screen.getByTestId("second"));
  expect(screen.queryByTestId("first-list")).toBeNull();
  expect(screen.getByTestId("second-list")).toBeInTheDocument();
  fireEvent.keyDown(screen.getByTestId("first"), { key: "ArrowDown" });
  expect(screen.queryByTestId("second-list")).toBeNull();
  expect(screen.getByTestId("first-list")).toBeInTheDocument();
});

it("LSP-U10 the limit note stays under the closed line once the limit is reached", () => {
  function Capped() {
    const [value, setValue] = useState<string[]>([]);
    return (
      <SelectList
        id="cap"
        testId="cap"
        options={options.slice(0, 3)}
        value={value}
        onChange={setValue}
        multiple
        max={1}
        maxLabel={(n) => `Up to ${n}`}
        placeholder="Choose"
        searchLabel="Search"
        noneLabel="None"
      />
    );
  }
  render(<Capped />);
  expect(screen.queryByText("Up to 1")).toBeNull();
  fireEvent.click(screen.getByTestId("cap"));
  fireEvent.click(screen.getByTestId("cap-v0"));
  fireEvent.keyDown(screen.getByTestId("cap"), { key: "Escape" });
  expect(screen.queryByTestId("cap-list")).toBeNull();
  expect(screen.getByText("Up to 1")).toBeInTheDocument();
});

it("LSP-U11 a controlled row's list stays open when focus falls to its panel or a node between, and closes when focus leaves the panel (INC-1273)", () => {
  function Panel() {
    const [open, setOpen] = useState(true);
    return (
      <div>
        <div role="dialog" tabIndex={-1} data-testid="panel">
          <div tabIndex={-1} data-testid="between">
            <div data-filter-rows="">
              <SelectList
                id="row"
                testId="row"
                options={options.slice(0, 2)}
                value={[]}
                onChange={vi.fn()}
                open={open}
                onOpenChange={setOpen}
                placeholder="Choose"
                searchLabel="Search"
                noneLabel="None"
              />
            </div>
          </div>
        </div>
        <button type="button" data-testid="elsewhere">
          Elsewhere
        </button>
      </div>
    );
  }
  const blurTo = (target: Element) =>
    fireEvent.blur(screen.getByTestId("row"), { relatedTarget: target });
  render(<Panel />);
  blurTo(screen.getByTestId("panel"));
  expect(screen.getByTestId("row-list")).toBeInTheDocument();
  blurTo(screen.getByTestId("between"));
  expect(screen.getByTestId("row-list")).toBeInTheDocument();
  blurTo(document.body);
  expect(screen.queryByTestId("row-list")).toBeNull();
  cleanup();
  render(<Panel />);
  blurTo(screen.getByTestId("elsewhere"));
  expect(screen.queryByTestId("row-list")).toBeNull();
});

// The existing choice assertions run after the intent-fetched module has arrived.
it("ELB-1 the empty caption describes the list from outside it, and is never a selectable choice", () => {
  const answer = draw();
  const search = screen.getByRole("combobox", { name: "Search" });
  fireEvent.change(search, { target: { value: "no matching choice" } });
  const list = screen.getByRole("listbox", { name: "Choose" });
  const caption = screen.getByText("None");
  expect(list).not.toContainElement(caption);
  expect(caption.tagName).toBe("P");
  expect(list).toHaveAccessibleDescription("None");
  expect(list.children).toHaveLength(0);
  expect(within(list).queryAllByRole("option")).toHaveLength(0);
  fireEvent.keyDown(search, { key: "Enter" });
  expect(answer).not.toHaveBeenCalled();
  fireEvent.change(search, { target: { value: "" } });
  expect(screen.queryByText("None")).not.toBeInTheDocument();
  expect(list).not.toHaveAttribute("aria-describedby");
  expect(within(list).getAllByRole("option")).toHaveLength(12);
});

beforeEach(async () => {
  await loadSelectList();
});
