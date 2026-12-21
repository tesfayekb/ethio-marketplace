import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

const service = vi.hoisted(() => ({ blockConversation: vi.fn(), endConversation: vi.fn() }));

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
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { ConversationConfirm } from "./conversation-confirm";
import { CONVERSATION_A } from "./message-fixture";

const onOpenChange = vi.fn();
const onDone = vi.fn();
const KINDS = [
  { kind: "block", call: () => service.blockConversation, yes: "Block" },
  { kind: "end", call: () => service.endConversation, yes: "End conversation" },
] as const;

function draw(kind: "block" | "end", name: string | null = "Abebe Motors") {
  return render(
    <ConversationConfirm
      kind={kind}
      conversation={CONVERSATION_A}
      name={name}
      listPath="/my-listings/messages"
      open
      onOpenChange={onOpenChange}
      onDone={onDone}
    />,
  );
}

beforeEach(() => {
  onOpenChange.mockReset();
  onDone.mockReset();
  service.blockConversation.mockReset().mockResolvedValue(undefined);
  service.endConversation.mockReset().mockResolvedValue(undefined);
});

describe("the confirm before a block or an end (LX1 part 3)", () => {
  it("MCFM-1 Block asks by the person's name and says what a block does; with no name it asks about this person; Cancel sends nothing uf:S24.17", async () => {
    const first = draw("block");
    const dialog = await screen.findByRole("alertdialog", { name: "Block Abebe Motors?" });
    expect(dialog).toHaveTextContent(
      "They can't message you about any ad. You can still read this conversation. Only ethio.com support can undo a block.",
    );
    fireEvent.click(within(dialog).getByRole("button", { name: en["common.cancel"] }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(service.blockConversation).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    first.unmount();
    draw("block", null);
    expect(
      await screen.findByRole("alertdialog", { name: "Block this person?" }),
    ).toBeInTheDocument();
  });

  it("MCFM-2 End asks to end this conversation and says neither can send more and no one is penalised uf:S24.17", async () => {
    draw("end");
    const dialog = await screen.findByRole("alertdialog", { name: "End this conversation?" });
    expect(dialog).toHaveTextContent(
      "Neither of you can send more messages here. No one is penalised.",
    );
    expect(within(dialog).getByRole("button", { name: "End conversation" })).toBeEnabled();
  });

  for (const { kind, call, yes } of KINDS)
    it(`MCFM-3 ${kind}: Yes sends the door with the conversation; done, the dialog closes and the conversation is told to read again uf:S24.17`, async () => {
      draw(kind);
      const dialog = await screen.findByRole("alertdialog");
      fireEvent.click(within(dialog).getByRole("button", { name: yes }));
      await waitFor(() => expect(call()).toHaveBeenCalledWith(CONVERSATION_A));
      await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(screen.queryByTestId(`conversation-${kind}-failed`)).toBeNull();
    });

  for (const { kind, call, yes } of KINDS)
    it(`MCFM-4 ${kind}: nothing left to change says so with Close, which reads the conversation again; a conversation that is gone says so with All messages; both keep the dialog open uf:S24.17`, async () => {
      call().mockRejectedValueOnce(readFailed("nothingChanged", 400));
      const first = draw(kind);
      const dialog = await screen.findByRole("alertdialog");
      fireEvent.click(within(dialog).getByRole("button", { name: yes }));
      const already = await screen.findByTestId(`conversation-${kind}-failed`);
      expect(already).toHaveTextContent(
        kind === "block"
          ? "You've already blocked this person."
          : "This conversation has already ended.",
      );
      expect(onOpenChange).not.toHaveBeenCalled();
      fireEvent.click(within(already).getByRole("button", { name: en["common.close"] }));
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onDone).toHaveBeenCalledTimes(1);
      first.unmount();

      onOpenChange.mockReset();
      call().mockRejectedValueOnce(readFailed("conversationNotFound", 400));
      draw(kind);
      fireEvent.click(
        within(await screen.findByRole("alertdialog")).getByRole("button", { name: yes }),
      );
      const gone = await screen.findByTestId(`conversation-${kind}-failed`);
      expect(gone).toHaveTextContent(en["failure.gone"]);
      expect(within(gone).getByRole("link", { name: en["messages.back"] })).toHaveAttribute(
        "href",
        "/my-listings/messages",
      );
      expect(onOpenChange).not.toHaveBeenCalled();
    });

  for (const { kind, call, yes } of KINDS)
    it(`MCFM-5 ${kind}: the dial is read as the rate limit under the action's own "could not" words, and a call that did not arrive offers Retry, which sends the door again uf:S24.17`, async () => {
      const until = new Date(Date.now() + 5 * 60_000).toISOString();
      call()
        .mockRejectedValueOnce(readFailed(`rateLimited:${until}`, 429, until))
        .mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")));
      draw(kind);
      const dialog = await screen.findByRole("alertdialog");
      fireEvent.click(within(dialog).getByRole("button", { name: yes }));
      const limited = await screen.findByTestId(`conversation-${kind}-failed`);
      expect(await failureReasonOf(limited)).toBe("rateLimited");
      expect(limited).toHaveTextContent(
        kind === "block"
          ? "This person could not be blocked."
          : "The conversation could not be ended.",
      );
      fireEvent.click(within(dialog).getByRole("button", { name: yes }));
      await waitFor(async () =>
        expect(await failureReasonOf(screen.getByTestId(`conversation-${kind}-failed`))).toBe(
          "network",
        ),
      );
      fireEvent.click(
        within(screen.getByTestId(`conversation-${kind}-failed`)).getByRole("button", {
          name: en["common.retry"],
        }),
      );
      await waitFor(() => expect(call()).toHaveBeenCalledTimes(3));
      await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
    });
});
