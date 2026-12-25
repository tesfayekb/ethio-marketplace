import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));

import { preferredChoices, preferredOf, withPreferred, type Preferred } from "./same-channels";
import { StepWhoPreferred } from "./step-who-preferred";

const shown = (value: string) => ({ show: true, value });
const one = { messages: true, phone: shown("+10000000001") };
const two = { ...one, telegram: shown("scratch_handle") };
const four = { ...two, phone2: shown("+10000000002"), whatsapp: shown("+10000000003") };

const names = () => screen.getAllByRole("radio").map((radio) => radio.getAttribute("data-testid"));

describe("Best way to reach you, in the posting step (DEC-722)", () => {
  it("BWR-1 with no channel shown nothing is asked; a hidden channel with a value is no channel shown uf:S7s7.14", () => {
    const { container, rerender } = render(
      <StepWhoPreferred
        contactPref={{ messages: true }}
        reset={false}
        refusal={null}
        onChoose={vi.fn()}
      />,
    );
    expect(container).toBeEmptyDOMElement();
    rerender(
      <StepWhoPreferred
        contactPref={{ messages: true, phone: { show: false, value: "+10000000001" } }}
        reset={false}
        refusal={null}
        onChoose={vi.fn()}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("BWR-2 the choices are Messages, then each channel shown with a value in the channels' order, for one, two and four channels; Messages is chosen at first uf:S7s7.14", () => {
    const draw = (pref: Record<string, unknown>) => (
      <StepWhoPreferred contactPref={pref} reset={false} refusal={null} onChoose={vi.fn()} />
    );
    const { rerender } = render(draw(one));
    expect(screen.getByRole("group", { name: "Best way to reach you" })).toBeInTheDocument();
    expect(screen.getByText("Buyers see this one first.")).toBeInTheDocument();
    expect(names()).toEqual(["post-who-preferred-messages", "post-who-preferred-phone"]);
    expect(screen.getByRole("radio", { name: "Messages on ethio.com" })).toBeChecked();
    rerender(draw(two));
    expect(names()).toEqual([
      "post-who-preferred-messages",
      "post-who-preferred-phone",
      "post-who-preferred-telegram",
    ]);
    rerender(draw(four));
    expect(names()).toEqual([
      "post-who-preferred-messages",
      "post-who-preferred-phone",
      "post-who-preferred-phone2",
      "post-who-preferred-telegram",
      "post-who-preferred-whatsapp",
    ]);
    // A channel shown with no value yet is no choice.
    expect(
      preferredChoices({ messages: true, phone: shown(" "), telegram: shown("a_b_c") }),
    ).toEqual(["messages", "telegram"]);
  });

  it("BWR-3 a chosen channel is stored under preferred, Messages takes the key out, and a stored channel is the one chosen uf:S7s7.14", () => {
    const chosen: Preferred[] = [];
    function Form() {
      const [pref, setPref] = useState<Record<string, unknown>>(two);
      return (
        <StepWhoPreferred
          contactPref={pref}
          reset={false}
          refusal={null}
          onChoose={(choice) => {
            chosen.push(choice);
            setPref(withPreferred(pref, choice));
          }}
        />
      );
    }
    render(<Form />);
    fireEvent.click(screen.getByRole("radio", { name: "Telegram" }));
    expect(chosen).toEqual(["telegram"]);
    expect(screen.getByRole("radio", { name: "Telegram" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Messages on ethio.com" }));
    expect(screen.getByRole("radio", { name: "Messages on ethio.com" })).toBeChecked();
    expect(withPreferred({ ...two, preferred: "telegram" }, "messages")).toEqual(two);
    expect(withPreferred(two, "telegram")).toEqual({ ...two, preferred: "telegram" });
    expect(preferredOf({ ...two, preferred: "messages" })).toBe("messages");
    expect(preferredOf({ ...two, preferred: "email" })).toBe("messages");
    expect(preferredOf(two)).toBe("messages");
  });

  it("BWR-4 set back to Messages says so, with the choice and without it, and the door's refusal reads under the choice uf:S7s7.14", () => {
    const { rerender } = render(
      <StepWhoPreferred contactPref={one} reset refusal={null} onChoose={vi.fn()} />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Set back to Messages, because buyers don't see that contact.",
    );
    expect(screen.getByRole("radio", { name: "Messages on ethio.com" })).toBeChecked();
    rerender(
      <StepWhoPreferred contactPref={{ messages: true }} reset refusal={null} onChoose={vi.fn()} />,
    );
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Set back to Messages, because buyers don't see that contact.",
    );
    rerender(
      <StepWhoPreferred
        contactPref={one}
        reset={false}
        refusal={{ field: "contact_pref.preferred", reason: "preferredNotShown" }}
        onChoose={vi.fn()}
      />,
    );
    expect(screen.getByTestId("post-who-preferred-refusal")).toHaveTextContent(
      "Choose a contact that buyers can see.",
    );
  });
});
