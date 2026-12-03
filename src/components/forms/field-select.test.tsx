import { loadSelectList } from "@/components/select-list-loader";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";
vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn(), language: "en" }) }));
import { PROVIDER_ERRORS } from "@/test/provider-errors";
import { FieldSelect } from "./field-select";
import { useFormGate } from "./use-form-gate";
const options = [
  { value: "a", label: "A" },
  { value: "b", label: "B" },
];
describe("the form select", () => {
  it("FSL-U1 id stays distinct from the door field; a blank required answer holds the door", async () => {
    const send = vi.fn();
    function Fixture() {
      const [value, setValue] = useState<string[]>([]);
      const gate = useFormGate();
      return (
        <>
          <FieldSelect
            id="control"
            field="codes"
            label="Codes"
            required
            gate={gate}
            refusal={gate.marks.find((mark) => mark.field === "codes") ?? null}
            options={options}
            value={value}
            onChange={setValue}
          />
          <button
            onClick={() => {
              if (gate.try()) send(value);
            }}
          >
            Save
          </button>
        </>
      );
    }
    render(<Fixture />);
    fireEvent.click(screen.getByText("Save"));
    expect(send).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.getByTestId("control")).toHaveAttribute("aria-invalid", "true"),
    );
    expect(screen.getByTestId("control")).toHaveAttribute("aria-describedby", "control-refusal");
    fireEvent.click(screen.getByTestId("control"));
    fireEvent.click(screen.getByTestId("control-b"));
    fireEvent.click(screen.getByText("Save"));
    expect(send).toHaveBeenCalledWith(["b"]);
  });
  it.each(["loading"] as const)("FSL-U2 %s says the form's own words and cannot open", () => {
    render(
      <FieldSelect
        id="control"
        field="codes"
        label="Codes"
        required={false}
        refusal={null}
        options={options}
        value={["a"]}
        onChange={vi.fn()}
        read={{ isLoading: true, error: null, onRetry: vi.fn() }}
        loadingLabel="Loading codes"
      />,
    );
    expect(screen.getByTestId("control")).toBeDisabled();
    expect(screen.getByTestId("control")).toHaveTextContent("Loading codes");
    fireEvent.click(screen.getByTestId("control"));
    expect(screen.queryByTestId("control-list")).toBeNull();
  });
});

it("FSL-U3 the form line shows a count only for several answers, and permits the full data set", () => {
  function Fixture() {
    const [value, setValue] = useState<string[]>([]);
    return (
      <FieldSelect
        id="control"
        field="codes"
        label="Codes"
        required={false}
        refusal={null}
        multiple
        options={options}
        value={value}
        onChange={setValue}
      />
    );
  }
  render(<Fixture />);
  fireEvent.click(screen.getByTestId("control"));
  fireEvent.click(screen.getByTestId("control-a"));
  expect(screen.queryByTestId("control-count")).toBeNull();
  fireEvent.click(screen.getByTestId("control-b"));
  expect(screen.getByTestId("control-count")).toBeInTheDocument();
  expect(screen.getByTestId("control-a")).toHaveAttribute("aria-selected", "true");
  expect(screen.getByTestId("control-b")).toHaveAttribute("aria-selected", "true");
});

// The existing choice assertions run after the intent-fetched module has arrived.
beforeEach(async () => {
  await loadSelectList();
});

it("FSL-U5 a failed read stays disabled, draws the one notice, and Retry calls the read once", () => {
  const retry = vi.fn();
  render(
    <FieldSelect
      id="control"
      field="codes"
      label="Codes"
      required={false}
      refusal={null}
      options={options}
      value={["a"]}
      onChange={vi.fn()}
      read={{
        isLoading: false,
        error: new TypeError(PROVIDER_ERRORS.TypeError.message),
        onRetry: retry,
      }}
      subject="Codes failed"
    />,
  );
  expect(screen.getByTestId("control")).toBeDisabled();
  expect(screen.getByTestId("control-error")).toHaveAttribute("role", "alert");
  expect(screen.getByTestId("control-error")).toHaveTextContent("Codes failed");
  expect(screen.getByTestId("control-error")).toHaveTextContent("failure.network");
  fireEvent.click(screen.getByTestId("control-error-retry"));
  expect(retry).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByTestId("control"));
  expect(screen.queryByTestId("control-list")).toBeNull();
});
