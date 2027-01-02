import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

const service = vi.hoisted(() => ({ reportMessage: vi.fn(), blockConversation: vi.fn() }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./messages-service", async (original) => ({
  ...(await original<typeof import("./messages-service")>()),
  ...service,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useRouterState: ({ select }: { select: (state: { location: { href: string } }) => unknown }) =>
    select({ location: { href: "/account/messages" } }),
  Link: ({
    to,
    children,
    search: _search,
    ...rest
  }: {
    to: string;
    children: ReactNode;
    search?: unknown;
  }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { CONVERSATION_A } from "./message-fixture";
import type { ConversationMessage } from "./messages-service";
import { ReportMessageDialog } from "./report-message-dialog";
import { reportable } from "./reportable";

/** Theirs delivered (1, 4), mine (2), their removed stub (3), their newest (6), mine waiting (5). */
const MESSAGES: readonly ConversationMessage[] = [
  {
    seq: 1,
    mine: false,
    body: "Is it available?",
    state: "delivered",
    at: "2026-12-19T10:00:00+00:00",
  },
  { seq: 2, mine: true, body: "Yes.", state: "delivered", at: "2026-12-19T10:05:00+00:00" },
  { seq: 3, mine: false, body: null, state: "hidden", at: null },
  {
    seq: 4,
    mine: false,
    body: "Send money first.",
    state: "delivered",
    at: "2026-12-20T08:00:00+00:00",
  },
  { seq: 5, mine: true, body: "No.", state: "pending", at: "2026-12-20T08:01:00+00:00" },
  {
    seq: 6,
    mine: false,
    body: "Then no deal.",
    state: "delivered",
    at: "2026-12-20T08:02:00+00:00",
  },
];
const onOpenChange = vi.fn();
const onDone = vi.fn();

function draw(blocked = false) {
  return render(
    <ReportMessageDialog
      conversation={CONVERSATION_A}
      messages={MESSAGES}
      blocked={blocked}
      listPath="/account/messages"
      open
      onOpenChange={onOpenChange}
      onDone={onDone}
    />,
  );
}
const send = () => screen.getByRole("button", { name: en["messages.report.send"] });
async function choose(reason: string) {
  fireEvent.click(await screen.findByTestId(`message-report-reason-${reason}`));
}

beforeEach(() => {
  onOpenChange.mockReset();
  onDone.mockReset();
  service.reportMessage.mockReset().mockResolvedValue(undefined);
  service.blockConversation.mockReset().mockResolvedValue(undefined);
});

describe("Report a message (LX1 part 3)", () => {
  it("MRPT-1 the dialog lists the other person's delivered messages newest first with the newest chosen, then the five reasons; Send report waits for a reason uf:S24.16", async () => {
    expect(reportable(MESSAGES).map((message) => message.seq)).toEqual([6, 4, 1]);
    draw();
    const dialog = await screen.findByRole("dialog", { name: en["messages.report.title"] });
    const messages = within(within(dialog).getByTestId("message-report-messages")).getAllByRole(
      "radio",
    );
    expect(messages.map((radio) => radio.getAttribute("value"))).toEqual(["6", "4", "1"]);
    expect(messages[0]).toBeChecked();
    expect(within(dialog).getByRole("radio", { name: /Then no deal\./ })).toBeChecked();
    expect(within(dialog).queryByText("Yes.")).toBeNull();
    const reasons = within(within(dialog).getByTestId("message-report-reasons")).getAllByRole(
      "radio",
    );
    expect(reasons.map((radio) => radio.getAttribute("value"))).toEqual([
      "scam",
      "harassment",
      "spam",
      "minor",
      "other",
    ]);
    for (const [reason, words] of [
      ["scam", "Scam or fraud"],
      ["harassment", "Abusive or threatening"],
      ["spam", "Spam"],
      ["minor", "Seems under 18"],
      ["other", "Something else"],
    ] as const)
      expect(within(dialog).getByRole("radio", { name: words })).toHaveAttribute("value", reason);
    expect(within(dialog).getByTestId("message-report-also-blocks")).toHaveTextContent(
      "Block this person too Then you two can't write to each other, on any ad.",
    );
    // The block goes with the report unless the reporter takes the tick away (DEC-761).
    expect(screen.getByRole("checkbox", { name: /Block this person too/ })).toBeChecked();
    expect(send()).toBeDisabled();
    await choose("spam");
    expect(send()).toBeEnabled();
  });

  it("MRPT-9 with the tick taken away the report is sent alone: no block follows, the thanks are drawn (DEC-761) uf:S24.16", async () => {
    draw();
    await choose("spam");
    fireEvent.click(screen.getByRole("checkbox", { name: /Block this person too/ }));
    fireEvent.click(send());
    expect(await screen.findByTestId("message-report-thanks")).toBeInTheDocument();
    expect(service.reportMessage).toHaveBeenCalledTimes(1);
    expect(service.blockConversation).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  for (const reason of ["scam", "harassment", "spam", "minor", "other"] as const)
    it(`MRPT-2 the reason ${reason} and another message chosen are sent as the message's number and the reason's code; the block follows and the thanks are drawn uf:S24.16`, async () => {
      draw();
      fireEvent.click(await screen.findByTestId("message-report-message-4"));
      await choose(reason);
      fireEvent.click(send());
      await waitFor(() =>
        expect(service.reportMessage).toHaveBeenCalledWith(CONVERSATION_A, 4, reason),
      );
      await waitFor(() => expect(service.blockConversation).toHaveBeenCalledWith(CONVERSATION_A));
      expect(await screen.findByTestId("message-report-thanks")).toHaveTextContent(
        "Thanks, we'll look at it.",
      );
      expect(screen.queryByTestId("message-report-block-failed")).toBeNull();
      expect(screen.queryByTestId("message-report-send")).toBeNull();
      expect(onDone).toHaveBeenCalledTimes(1);
      fireEvent.click(screen.getByTestId("message-report-done"));
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

  it("MRPT-3 while it sends, Send report says Sending… and is closed; a conversation already blocked by me sends no block and says nothing of one; a block answered nothingChanged is no error uf:S24.16", async () => {
    let land: () => void = () => {};
    service.reportMessage.mockReturnValue(
      new Promise<void>((resolve) => {
        land = resolve;
      }),
    );
    const first = draw(true);
    await choose("scam");
    expect(screen.queryByTestId("message-report-also-blocks")).toBeNull();
    fireEvent.click(send());
    const sending = await screen.findByRole("button", { name: en["messages.report.sending"] });
    expect(sending).toBeDisabled();
    land();
    expect(await screen.findByTestId("message-report-thanks")).toBeInTheDocument();
    expect(service.blockConversation).not.toHaveBeenCalled();
    first.unmount();

    service.reportMessage.mockReset().mockResolvedValue(undefined);
    service.blockConversation.mockRejectedValue(readFailed("nothingChanged", 400));
    draw();
    await choose("scam");
    fireEvent.click(send());
    expect(await screen.findByTestId("message-report-thanks")).toBeInTheDocument();
    expect(service.blockConversation).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("message-report-block-failed")).toBeNull();
  });

  it("MRPT-4 a block that fails after a sent report thanks, says the block failed and offers Block again, which sends the block alone uf:S24.16", async () => {
    service.blockConversation.mockRejectedValueOnce(readFailed("route 503", 503));
    draw();
    await choose("harassment");
    fireEvent.click(send());
    const failed = await screen.findByTestId("message-report-block-failed");
    expect(screen.getByTestId("message-report-thanks")).toHaveTextContent(
      en["messages.report.thanks"],
    );
    expect(failed).toHaveTextContent("Your report was sent, but we couldn't block this person.");
    fireEvent.click(screen.getByRole("button", { name: "Block again" }));
    await waitFor(() => expect(service.blockConversation).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryByTestId("message-report-block-failed")).toBeNull());
    expect(service.reportMessage).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("message-report-thanks")).toBeInTheDocument();
  });

  it("MRPT-5 each refusal of a report draws its own sentence and one next step: already reported with Close, a removed message with the choices, a conversation that is gone with All messages uf:S24.16", async () => {
    service.reportMessage.mockRejectedValueOnce(readFailed("nothingChanged", 400));
    const first = draw();
    await choose("spam");
    fireEvent.click(send());
    const already = await screen.findByTestId("message-report-failed");
    expect(already).toHaveAttribute("data-code", "nothingChanged");
    expect(already).toHaveTextContent("You've already reported this message.");
    expect(service.blockConversation).not.toHaveBeenCalled();
    fireEvent.click(within(already).getByRole("button", { name: en["common.close"] }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    first.unmount();

    service.reportMessage.mockRejectedValueOnce(readFailed("badValue:seq", 400));
    const second = draw();
    await choose("spam");
    fireEvent.click(send());
    const gone = await screen.findByTestId("message-report-failed");
    expect(gone).toHaveTextContent("This message is no longer there. Choose another.");
    expect(within(gone).queryByRole("button")).toBeNull();
    // The next step is the choice itself: the messages are still offered and another can be sent.
    fireEvent.click(screen.getByTestId("message-report-message-1"));
    service.reportMessage.mockResolvedValueOnce(undefined);
    fireEvent.click(send());
    await waitFor(() =>
      expect(service.reportMessage).toHaveBeenLastCalledWith(CONVERSATION_A, 1, "spam"),
    );
    second.unmount();

    service.reportMessage.mockRejectedValueOnce(readFailed("conversationNotFound", 400));
    draw();
    await choose("other");
    fireEvent.click(send());
    const missing = await screen.findByTestId("message-report-failed");
    expect(missing).toHaveTextContent(en["failure.gone"]);
    expect(within(missing).getByRole("link", { name: en["messages.back"] })).toHaveAttribute(
      "href",
      "/account/messages",
    );
  });

  it("MRPT-6 under the report's own could-not-be-sent words, the dial is read as the rate limit, a session that ended offers Sign in, and a call that did not arrive offers Retry, which sends the same report; a code no family names keeps the generic words uf:S24.16", async () => {
    const until = new Date(Date.now() + 5 * 60_000).toISOString();
    service.reportMessage
      .mockRejectedValueOnce(readFailed(`rateLimited:${until}`, 429, until))
      .mockRejectedValueOnce(readFailed("notSignedIn", 401))
      .mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")))
      .mockRejectedValueOnce(readFailed("somethingNew", 400));
    draw();
    await choose("scam");
    fireEvent.click(send());
    let notice = await screen.findByTestId("message-report-failed");
    expect(await failureReasonOf(notice)).toBe("rateLimited");
    expect(notice).toHaveTextContent("Your report could not be sent.");
    fireEvent.click(send());
    await waitFor(async () =>
      expect(await failureReasonOf(screen.getByTestId("message-report-failed"))).toBe("signedOut"),
    );
    expect(screen.getByRole("link", { name: en["auth.signIn"] })).toBeInTheDocument();
    fireEvent.click(send());
    await waitFor(async () =>
      expect(await failureReasonOf(screen.getByTestId("message-report-failed"))).toBe("network"),
    );
    notice = screen.getByTestId("message-report-failed");
    fireEvent.click(within(notice).getByRole("button", { name: en["common.retry"] }));
    await waitFor(() => expect(service.reportMessage).toHaveBeenCalledTimes(4));
    expect(service.reportMessage).toHaveBeenLastCalledWith(CONVERSATION_A, 6, "scam");
    await waitFor(() =>
      expect(screen.getByTestId("message-report-failed")).toHaveTextContent(
        en["messages.report.failed"],
      ),
    );
    expect(service.blockConversation).not.toHaveBeenCalled();
  });

  it("MRPT-7 Something else alone offers the box Tell us in a few words, optional, and its words go as the note; any other reason draws no box and sends none; Seems under 18 says what they wrote is checked and that a report alone changes nothing on their account uf:S24.16", async () => {
    draw();
    for (const reason of ["scam", "harassment", "spam", "minor"] as const) {
      await choose(reason);
      expect(screen.queryByTestId("message-report-note")).toBeNull();
    }
    expect(screen.getByTestId("message-report-minor")).toHaveTextContent(
      "We check what they wrote. A report alone changes nothing on their account.",
    );
    await choose("other");
    expect(screen.queryByTestId("message-report-minor")).toBeNull();
    const note = screen.getByRole("textbox", { name: /Tell us in a few words/ });
    expect(note).not.toBeRequired();
    // Words typed for Something else never go with another reason.
    fireEvent.change(note, { target: { value: "  He asked for my address.  " } });
    await choose("spam");
    fireEvent.click(send());
    await waitFor(() =>
      expect(service.reportMessage).toHaveBeenLastCalledWith(CONVERSATION_A, 6, "spam"),
    );
  });

  it("MRPT-8 the note goes with Something else, an empty one goes as no note, one over 280 characters keeps Send closed under its sentence, and the door's refusal of the note is said under the note uf:S24.16", async () => {
    draw();
    await choose("other");
    const note = screen.getByTestId("message-report-note");
    fireEvent.change(note, { target: { value: "x".repeat(281) } });
    expect(screen.getByTestId("message-report-note-refused")).toHaveTextContent(
      "Write up to 280 characters, or leave it empty.",
    );
    expect(send()).toBeDisabled();
    // INC-1744 — the refusal is the box's own: the box is marked, and the control names it.
    expect(note).toHaveAttribute("aria-invalid", "true");
    expect(note.getAttribute("aria-describedby")?.split(" ")).toContain(
      screen.getByTestId("message-report-note-refused").id,
    );
    fireEvent.change(note, { target: { value: "x".repeat(280) } });
    expect(screen.queryByTestId("message-report-note-refused")).toBeNull();
    service.reportMessage.mockRejectedValueOnce(readFailed("badValue:note", 400));
    fireEvent.click(send());
    await waitFor(() =>
      expect(service.reportMessage).toHaveBeenLastCalledWith(
        CONVERSATION_A,
        6,
        "other",
        "x".repeat(280),
      ),
    );
    expect(await screen.findByTestId("message-report-note-refused")).toHaveTextContent(
      "Write up to 280 characters, or leave it empty.",
    );
    expect(screen.queryByTestId("message-report-failed")).toBeNull();
    expect(service.blockConversation).not.toHaveBeenCalled();
    fireEvent.change(note, { target: { value: "   " } });
    fireEvent.click(send());
    await waitFor(() =>
      expect(service.reportMessage).toHaveBeenLastCalledWith(CONVERSATION_A, 6, "other"),
    );
    expect(await screen.findByTestId("message-report-thanks")).toBeInTheDocument();
  });
});
