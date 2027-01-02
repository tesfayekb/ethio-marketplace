import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", async (original) => {
  const real = await original<typeof import("@/i18n")>();
  const { en } = await import("@/i18n/locales/en");
  return {
    ...real,
    useI18n: () => ({
      ...i18nStandIn((key: string) => (en as Record<string, string>)[key]),
      language: "en",
    }),
  };
});
import { DIALOG_FIELD } from "@/components/ui/dialog-look";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Checkbox } from "@/components/ui/checkbox";
import { SelectList } from "@/components/select-list";
import { ReasonNote } from "@/features/admin-listings/reason-note";
import { en } from "@/i18n/locales/en";
import { ADMIN_REFUSALS } from "@/lib/refusal-tail";
import { relativeTime } from "@/lib/relative-time";

import { controlClass, stateBorder } from "./control-class";
import { Field } from "./field";
import { useFormGate, type FormGate } from "./use-form-gate";

const POSTING = {
  words: { required: "post.refusal.required" },
  generic: "post.refusal.unknown",
} as const;

describe("the one Field (DEC-339)", () => {
  it("FKF-1 the label names its control and says whether it is needed; nothing is described before a refusal", () => {
    render(
      <>
        <Field id="title" label="Title" required refusal={null}>
          {(control) => <input {...control} />}
        </Field>
        <Field id="note" label="Note" required={false} refusal={null}>
          {(control) => <input {...control} />}
        </Field>
      </>,
    );
    const title = screen.getByLabelText(/Title/);
    expect(title.id).toBe("title");
    expect(title.getAttribute("aria-required")).toBe("true");
    expect(title.getAttribute("aria-invalid")).toBeNull();
    expect(title.getAttribute("aria-describedby")).toBeNull();
    expect(screen.getByTestId("required-mark")).toBeTruthy();
    expect(screen.getByLabelText(/Note/).getAttribute("aria-required")).toBeNull();
    expect(screen.getByText(en["post.optional"])).toBeTruthy();
  });

  it("FKF-2 a refusal: the control is invalid and names the refusal and the hint; the words are the reader's", () => {
    render(
      <Field
        id="title"
        label="Title"
        required
        hint={<p>Short and plain</p>}
        refusal={{ field: "title", reason: "required" }}
        family={POSTING}
      >
        {(control) => <input {...control} />}
      </Field>,
    );
    const control = screen.getByLabelText(/Title/);
    const refusal = screen.getByTestId("form-field-refusal");
    expect(refusal.id).toBe("title-refusal");
    expect(refusal.getAttribute("role")).toBe("alert");
    expect(refusal.textContent).toBe(en["post.refusal.required"]);
    expect(control.getAttribute("aria-invalid")).toBe("true");
    expect(control.getAttribute("aria-describedby")).toBe("title-hint title-refusal");
    expect(document.getElementById("title-hint")?.textContent).toBe("Short and plain");
    expect(screen.getByTestId("form-field").getAttribute("data-refused")).toBe("1");
  });

  it("FKF-3 a refusal in words the reader does not know is the generic key, never the server's text", () => {
    const planted = 'duplicate key value violates unique constraint "listings_pkey"';
    render(
      <Field id="title" label="Title" required refusal={{ field: "title", reason: planted }}>
        {(control) => <input {...control} />}
      </Field>,
    );
    const refusal = screen.getByTestId("form-field-refusal");
    expect(refusal.textContent).toBe(en["common.error"]);
    expect(document.body.textContent).not.toContain("duplicate key");
  });

  it("FKF-4 a choice draws its refusal above the row and the control inside its label; inline says no 'Optional'", () => {
    render(
      <>
        <Field
          id="agree"
          label="I agree"
          required
          layout="choice"
          refusal={{ field: "agree", reason: "notTicked" }}
          family={{ words: { notTicked: "legal.agree.required" } }}
          testId="agree-box"
          refusalTestId="agree-message"
        >
          {(control) => <input type="checkbox" {...control} />}
        </Field>
        <Field id="soon" label="Take down" required={false} layout="inline" refusal={null}>
          {(control) => <input type="checkbox" {...control} />}
        </Field>
      </>,
    );
    const box = screen.getByTestId("agree-box");
    const message = screen.getByTestId("agree-message");
    expect(box.firstElementChild).toBe(message);
    expect(message.textContent).toBe(en["legal.agree.required"]);
    expect(screen.getByLabelText(/I agree/).closest("label")?.htmlFor).toBe("agree");
    expect(screen.queryByText(en["post.optional"])).toBeNull();
  });

  it("FKF-9 a hidden label still names its control, is drawn by the Field for screen readers only, and the control sits at the start (INC-1660)", () => {
    render(
      <>
        <Field
          id="cell"
          label="Email for refused ads"
          labelHidden
          required={false}
          layout="inline"
          refusal={null}
          testId="hidden-box"
        >
          {(control) => <input type="checkbox" role="switch" {...control} />}
        </Field>
        <Field id="row" label="Take down" required={false} layout="inline" refusal={null}>
          {(control) => <input type="checkbox" {...control} />}
        </Field>
      </>,
    );
    const control = screen.getByRole("switch", { name: "Email for refused ads" });
    expect(control.id).toBe("cell");
    const label = screen.getByTestId("hidden-box").querySelector("label");
    expect(label?.htmlFor).toBe("cell");
    expect(label?.className).toBe("sr-only");
    expect(label?.querySelector(".sr-only")).toBeNull();
    const row = control.parentElement;
    expect(row?.className).toContain("justify-start");
    expect(row?.className).not.toContain("justify-between");
    // A visible label still spreads its row: the label at the start, the control at the end.
    const shown = screen.getByLabelText("Take down").parentElement;
    expect(shown?.className).toContain("justify-between");
    expect(shown?.querySelector("label")?.className).not.toContain("sr-only");
  });

  it("FKF-5 one class at two densities, with the three border states", () => {
    expect(controlClass(false)).toContain("min-h-11");
    expect(controlClass(false)).toContain("border-input");
    expect(controlClass(false, false, "dialog")).toContain("h-11");
    expect(controlClass(false, false, "dialog")).toContain("md:pointer-fine:h-9");
    expect(controlClass(false, false, "dialog")).toContain(DIALOG_FIELD);
    expect(controlClass(true)).toContain("ring-destructive");
    expect(controlClass(false, true)).toContain("border-destructive");
    expect(controlClass(false, true)).not.toContain("ring-destructive");
    expect(stateBorder(false)).toBe("");
  });

  it("FKF-6 a required blank answer is reported to the gate, and withdrawn when given or gone", () => {
    const seen: { gate: FormGate | null } = { gate: null };
    function Form({ value, shown }: { value: string; shown: boolean }) {
      const gate = useFormGate();
      seen.gate = gate;
      return shown ? (
        <Field id="title" label="Title" required refusal={null} gate={gate} blank={value === ""}>
          {(control) => <input {...control} value={value} readOnly />}
        </Field>
      ) : null;
    }
    const view = render(<Form value="" shown />);
    expect(seen.gate?.missing).toEqual(["title"]);
    view.rerender(<Form value="A bike" shown />);
    expect(seen.gate?.missing).toEqual([]);
    view.rerender(<Form value="" shown />);
    expect(seen.gate?.missing).toEqual(["title"]);
    view.rerender(<Form value="" shown={false} />);
    expect(seen.gate?.missing).toEqual([]);
  });

  it("FKF-7 the door's name and the control's id may differ: the gate hears the door's name", () => {
    let missing: readonly string[] = [];
    function Form() {
      const gate = useFormGate();
      missing = gate.missing;
      const [value] = useState("");
      return (
        <Field
          id="post-title"
          field="title"
          label="Title"
          required
          refusal={null}
          gate={gate}
          blank={value === ""}
        >
          {(control) => <input {...control} value={value} readOnly />}
        </Field>
      );
    }
    render(<Form />);
    expect(missing).toEqual(["title"]);
    expect(screen.getByLabelText(/Title/).id).toBe("post-title");
  });

  it("FKF-8 a required answer whose mark clears once given: still required, never 'Optional'", () => {
    const view = render(
      <Field id="region" label="Region" required marked refusal={null}>
        {(control) => <select {...control} />}
      </Field>,
    );
    expect(screen.getByTestId("required-mark")).toBeTruthy();
    view.rerender(
      <Field id="region" label="Region" required marked={false} refusal={null}>
        {(control) => <select {...control} />}
      </Field>,
    );
    expect(screen.queryByTestId("required-mark")).toBeNull();
    expect(screen.queryByText(en["post.optional"])).toBeNull();
    expect(screen.getByLabelText(/Region/).getAttribute("aria-required")).toBe("true");
  });
});

describe("the Field's rate sentence says when (L22)", () => {
  it("RTW-8 a refusal with a future instant, in a family with the rate words, fills {when}", () => {
    const at = new Date(Date.now() + 2 * 3_600_000).toISOString();
    render(
      <Field
        id="name"
        label="Name"
        required={false}
        refusal={{ field: "name", reason: "rateLimited", detail: at }}
        family={ADMIN_REFUSALS}
      >
        {(control) => <input {...control} />}
      </Field>,
    );
    expect(screen.getByTestId("form-field-refusal").textContent).toBe(
      en["admin.error.rateLimitedWhen"].split("{when}").join(relativeTime(at, "en")),
    );
  });
});

describe("Field control roles (L4)", () => {
  const refusal = { field: "answer", reason: "required" };
  function states(control: HTMLElement) {
    expect(control).toHaveAttribute("aria-required", "true");
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAttribute("aria-describedby", "answer-hint answer-refusal");
    expect(screen.getByTestId("form-field-refusal")).toHaveTextContent(en["post.refusal.required"]);
  }

  it("CRC-3 a textbox takes the Field's required, invalid and described states", () => {
    render(
      <Field id="answer" label="Answer" required hint="Hint" refusal={refusal} family={POSTING}>
        {(control) => <Input {...control} />}
      </Field>,
    );
    states(screen.getByRole("textbox", { name: /Answer/ }));
  });

  it("CRC-4 a native combobox takes the Field's required, invalid and described states", () => {
    render(
      <Field id="answer" label="Answer" required hint="Hint" refusal={refusal} family={POSTING}>
        {(control) => (
          <NativeSelect {...control}>
            <option>One</option>
          </NativeSelect>
        )}
      </Field>,
    );
    states(screen.getByRole("combobox", { name: /Answer/ }));
  });

  it("CRC-5 a checkbox takes the Field's required, invalid and described states", () => {
    render(
      <Field
        id="answer"
        label="Answer"
        required
        hint="Hint"
        refusal={refusal}
        family={POSTING}
        layout="choice"
      >
        {(control) => <Checkbox {...control} />}
      </Field>,
    );
    states(screen.getByRole("checkbox", { name: /Answer/ }));
  });

  it("CRC-6 the reason Field is a required radio group; its refused choice names the problem and keyboard selection answers it", async () => {
    const onReason = vi.fn();
    render(
      <ReasonNote
        testid="answer"
        reasons={["promotion", "other"]}
        reason=""
        note=""
        onReason={onReason}
        onNote={vi.fn()}
        problem="admin.listings.move.pickReason"
      />,
    );
    const group = screen.getByRole("radiogroup", { name: en["admin.listings.move.reason"] });
    expect(group).toHaveAttribute("aria-required", "true");
    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(group).toHaveAttribute("aria-describedby", "answer-problem");
    const radio = screen.getByRole("radio", { name: en["admin.listings.reason.other"] });
    expect(radio).toHaveAttribute("aria-checked", "false");
    const first = screen.getByRole("radio", { name: en["admin.listings.reason.promotion"] });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    await waitFor(() => expect(onReason).toHaveBeenCalledExactlyOnceWith("other"));
  });

  it("CRC-7 the select-only combobox takes Field states and separates its label from its value", () => {
    render(
      <Field id="answer" label="Answer" required hint="Hint" refusal={refusal} family={POSTING}>
        {(control) => (
          <SelectList
            id={control.id}
            control={control}
            testId="answer"
            options={[{ value: "one", label: "One" }]}
            value={["one"]}
            onChange={vi.fn()}
            placeholder="Choose"
            searchLabel="Search"
            noneLabel="None"
          />
        )}
      </Field>,
    );
    const control = screen.getByRole("combobox", { name: /^Answer/ });
    states(control);
    expect(control).toHaveTextContent(/^One$/);
    expect(control).toHaveAttribute("aria-haspopup", "listbox");
    expect(control).toHaveAttribute("aria-expanded", "false");
  });
});

it("SFD-25 a Field is never wider than its place, whatever its select holds, and a hint that does not fit ends in an ellipsis (INC-1814, INC-1815)", () => {
  for (const layout of ["stack", "inline"] as const)
    render(
      <Field
        id={layout}
        testId={`box-${layout}`}
        label="Feature"
        required
        refusal={null}
        layout={layout}
      >
        {(control) => <Input {...control} placeholder="A hint longer than the box" />}
      </Field>,
    );
  for (const layout of ["stack", "inline"])
    expect(screen.getByTestId(`box-${layout}`)).toHaveClass("min-w-0", "max-w-full");
  for (const box of screen.getAllByRole("textbox")) expect(box).toHaveClass("text-ellipsis");
});
