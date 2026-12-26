import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key), "en"),
    language: "en",
    entities: { map: {}, lang: "en" },
  }),
}));

import { MessageComposer, type ComposerFailure } from "./message-composer";

/** A box that holds no message: its own name and button, as a caller hands them. */
const OWN_BOX = ["Scratch", "box"].join(" ");
const OWN_SEND = ["Scratch", "send"].join(" ");
const onSend = vi.fn<(words: string) => Promise<boolean>>();
const box = () => screen.getByRole("textbox", { name: en["messages.composer.label"] });
const send = () => screen.getByTestId("message-send");

function draw(
  props: { sending?: boolean; enterSends?: boolean; failure?: ComposerFailure | null } = {},
) {
  return render(
    <MessageComposer
      sending={props.sending ?? false}
      enterSends={props.enterSends ?? true}
      failure={props.failure ?? null}
      onSend={onSend}
    />,
  );
}

beforeEach(() => {
  onSend.mockReset().mockResolvedValue(true);
});

describe("the composer (LX1 part 1, INC-1689)", () => {
  it("MCMP-1 the box is named, Send is closed while it is blank, and a sent message empties the box uf:S24.11", async () => {
    draw();
    expect(box()).toHaveAttribute("placeholder", en["messages.composer.placeholder"]);
    expect(send()).toHaveTextContent(en["messages.composer.send"]);
    expect(send()).toBeDisabled();
    fireEvent.change(box(), { target: { value: "   " } });
    expect(send()).toBeDisabled();
    fireEvent.change(box(), { target: { value: " Is it available? " } });
    fireEvent.click(send());
    expect(onSend).toHaveBeenCalledWith(" Is it available? ");
    await waitFor(() => expect(box()).toHaveValue(""));
  });

  it("MCMP-2 while a message is being sent the button says so and is closed uf:S24.11", () => {
    draw({ sending: true });
    fireEvent.change(box(), { target: { value: "Hello" } });
    expect(send()).toHaveTextContent(en["messages.composer.sending"]);
    expect(send()).toBeDisabled();
    fireEvent.submit(screen.getByTestId("message-composer"));
    expect(onSend).not.toHaveBeenCalled();
  });

  it("MCMP-3 a text over the limit says the limit and keeps Send closed uf:S24.11", () => {
    draw();
    fireEvent.change(box(), { target: { value: "a".repeat(1000) } });
    expect(screen.queryByTestId("message-too-long")).toBeNull();
    expect(send()).toBeEnabled();
    fireEvent.change(box(), { target: { value: "a".repeat(1001) } });
    expect(screen.getByTestId("message-too-long")).toHaveTextContent(
      en["messages.composer.tooLong"].replace("{max}", "1,000"),
    );
    expect(send()).toBeDisabled();
    // INC-1744 — the refusal is the box's own: the box is marked, and the control names it.
    const refusal = screen.getByTestId("message-too-long");
    expect(refusal).toHaveAttribute("role", "alert");
    expect(box()).toHaveAttribute("aria-invalid", "true");
    expect(box().getAttribute("aria-describedby")?.split(" ")).toContain(refusal.id);
    expect(box().closest("[data-form-field]")).toHaveAttribute("data-refused", "1");
    fireEvent.change(box(), { target: { value: "a" } });
    expect(box()).not.toHaveAttribute("aria-invalid");
    expect(box().closest("[data-form-field]")).not.toHaveAttribute("data-refused");
  });

  it("MCMP-8 a box with its own limit says that limit's sentence: over the most keeps Send closed; short of the least is said once Send is pressed, nothing is sent, and it goes when the words change uf:S11.14", () => {
    render(
      <MessageComposer
        sending={false}
        enterSends={false}
        failure={null}
        onSend={onSend}
        label={OWN_BOX}
        sendLabel={OWN_SEND}
        limit={{ min: 10, max: 20, sentence: "paused.appeal.limits" }}
        above={<p data-testid="scratch-above" />}
      />,
    );
    const own = screen.getByRole("textbox", { name: OWN_BOX });
    expect(
      screen.getByTestId("scratch-above").compareDocumentPosition(own) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    fireEvent.change(own, { target: { value: "short" } });
    expect(screen.queryByTestId("message-too-long")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: OWN_SEND }));
    expect(screen.getByTestId("message-too-long")).toHaveTextContent("Write 10 to 20 characters.");
    expect(own).toHaveAttribute("aria-invalid", "true");
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.change(own, { target: { value: "short, then longer" } });
    expect(screen.queryByTestId("message-too-long")).toBeNull();
    fireEvent.change(own, { target: { value: "x".repeat(21) } });
    expect(screen.getByTestId("message-too-long")).toHaveTextContent("Write 10 to 20 characters.");
    expect(screen.getByRole("button", { name: OWN_SEND })).toBeDisabled();
    fireEvent.change(own, { target: { value: "x".repeat(20) } });
    fireEvent.click(screen.getByRole("button", { name: OWN_SEND }));
    expect(onSend).toHaveBeenCalledWith("x".repeat(20));
  });

  it("MCMP-9 a link to another site is refused in the box and keeps Send closed; Enter sends nothing; a page of ours passes (DEC-739) uf:S24.11", () => {
    draw();
    for (const words of [
      "see https://example.org/x",
      "see www.example.org",
      "see example[.]com",
      "javascript:alert",
    ]) {
      fireEvent.change(box(), { target: { value: words } });
      expect(screen.getByTestId("message-too-long"), words).toHaveTextContent(
        en["messages.refused.linkNotAllowed"],
      );
      expect(box()).toHaveAttribute("aria-invalid", "true");
      expect(send()).toBeDisabled();
      fireEvent.keyDown(box(), { key: "Enter" });
    }
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.change(box(), { target: { value: "see https://ethio.com/ad/1" } });
    expect(screen.queryByTestId("message-too-long")).toBeNull();
    expect(send()).toBeEnabled();
  });

  it("MCMP-4 Enter sends on a computer and Shift+Enter is a new line; on a phone Enter never sends uf:S24.11", () => {
    const first = draw({ enterSends: true });
    fireEvent.change(box(), { target: { value: "Hello" } });
    fireEvent.keyDown(box(), { key: "Enter", shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(onSend).toHaveBeenCalledTimes(1);
    first.unmount();
    onSend.mockClear();
    draw({ enterSends: false });
    fireEvent.change(box(), { target: { value: "Hello" } });
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(onSend).not.toHaveBeenCalled();
  });

  it("MCMP-5 a failed send keeps the words, says why, and Try again sends the same words uf:S24.11", async () => {
    onSend.mockResolvedValue(false);
    const failure = { words: en["messages.refused.generic"], retry: true, step: null };
    const view = draw();
    fireEvent.change(box(), { target: { value: "Hello" } });
    fireEvent.click(send());
    await waitFor(() => expect(onSend).toHaveBeenCalledTimes(1));
    view.rerender(
      <MessageComposer sending={false} enterSends={true} failure={failure} onSend={onSend} />,
    );
    expect(box()).toHaveValue("Hello");
    expect(screen.getByTestId("message-send-failed")).toHaveTextContent(
      en["messages.refused.generic"],
    );
    fireEvent.click(screen.getByRole("button", { name: en["messages.composer.retry"] }));
    await waitFor(() => expect(onSend).toHaveBeenCalledTimes(2));
    expect(onSend).toHaveBeenLastCalledWith("Hello");
  });

  it("MCMP-6 a refusal that Try again cannot mend draws its step and no Try again", () => {
    draw({
      failure: {
        words: en["messages.refused.noPublicName"],
        retry: false,
        step: <a href="/settings">{en["messages.refused.setName"]}</a>,
      },
    });
    expect(screen.queryByTestId("message-send-retry")).toBeNull();
    expect(screen.getByRole("link", { name: en["messages.refused.setName"] })).toHaveAttribute(
      "href",
      "/settings",
    );
  });

  it("MCMP-7 a control beside Send may put words into the box: they replace what is there, stay editable and are not sent; with no such control none is drawn uf:S25.4", () => {
    const first = render(
      <MessageComposer
        sending={false}
        enterSends
        failure={null}
        onSend={onSend}
        tools={(put) => (
          <button type="button" onClick={() => put("A saved reply.")}>
            {en["messages.saved.open"]}
          </button>
        )}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: en["messages.saved.open"] }));
    expect(box()).toHaveValue("A saved reply.");
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.change(box(), { target: { value: "A saved reply. And more." } });
    expect(box()).toHaveValue("A saved reply. And more.");
    expect(send()).toBeEnabled();
    expect(onSend).not.toHaveBeenCalled();
    first.unmount();
    draw();
    expect(screen.queryByRole("button", { name: en["messages.saved.open"] })).toBeNull();
  });
});
