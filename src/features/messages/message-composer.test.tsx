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
    fireEvent.change(box(), { target: { value: "a".repeat(4000) } });
    expect(screen.queryByTestId("message-too-long")).toBeNull();
    expect(send()).toBeEnabled();
    fireEvent.change(box(), { target: { value: "a".repeat(4001) } });
    expect(screen.getByTestId("message-too-long")).toHaveTextContent(
      en["messages.composer.tooLong"].replace("{max}", "4,000"),
    );
    expect(send()).toBeDisabled();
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
