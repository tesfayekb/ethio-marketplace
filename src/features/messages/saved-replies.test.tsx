import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { formatNumber } from "@/lib/format";
import { MESSAGE_TEXT_MAX } from "@/lib/message-limits";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

const service = vi.hoisted(() => ({
  readSellerTools: vi.fn(),
  saveReply: vi.fn(),
  deleteReply: vi.fn(),
}));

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

import { REPLY_A, REPLY_B } from "./message-fixture";
import type { SellerTools } from "./messages-service";
import { SavedRepliesPicker } from "./saved-replies-picker";
import { SavedRepliesSection } from "./saved-replies-section";

/** LX1 part 2 — the same read carries Away mode; these tests are the replies' alone. */
const AWAY_OFF = { on: false, until: null, text: null, hide: false } as const;
const TOOLS: SellerTools = {
  away: AWAY_OFF,
  replies: [
    { reply: REPLY_A, text: "Yes, it is still available." },
    { reply: REPLY_B, text: "You can see it any day after 5 pm." },
  ],
};
const NONE: SellerTools = { replies: [], away: AWAY_OFF };

function within_client(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}
const section = () => within_client(<SavedRepliesSection />);
const box = () => screen.getByRole("textbox", { name: en["savedReplies.label"] });
const saveButton = () => screen.getByRole("button", { name: en["savedReplies.save"] });

beforeEach(() => {
  service.readSellerTools.mockReset().mockResolvedValue(TOOLS);
  service.saveReply.mockReset().mockResolvedValue(REPLY_A);
  service.deleteReply.mockReset().mockResolvedValue(undefined);
});

describe("Seller settings' section Saved replies (LX1 part 3)", () => {
  it("SRSC-1 loading, then empty: the section's title, its line No saved replies yet and Add saved reply; a failed read draws the failure notice and Retry reads again uf:S23.7", async () => {
    service.readSellerTools
      .mockReset()
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValue(NONE);
    section();
    const card = screen.getByTestId("saved-replies-section");
    expect(within(card).getByRole("heading", { name: "Saved replies" })).toBeInTheDocument();
    expect(screen.getByTestId("saved-replies-loading")).toBeInTheDocument();
    const failed = await screen.findByTestId("saved-replies-failed");
    expect(await failureReasonOf(failed)).toBe("server");
    fireEvent.click(within(failed).getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("saved-replies-empty")).toHaveTextContent(
      "No saved replies yet.",
    );
    expect(screen.getByRole("button", { name: "Add saved reply" })).toBeEnabled();
    expect(service.readSellerTools).toHaveBeenCalledTimes(2);
  });

  it("SRSC-2 the list draws each reply with Edit and Delete; Add opens one box, bound by the message limit, and Save reply adds with no id and reads the list again uf:S23.7", async () => {
    section();
    const rows = await screen.findAllByTestId("saved-reply");
    expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringContaining("Yes, it is still available."),
      expect.stringContaining("You can see it any day after 5 pm."),
    ]);
    for (const row of rows) {
      expect(within(row).getByRole("button", { name: "Edit" })).toBeInTheDocument();
      expect(within(row).getByRole("button", { name: "Delete" })).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole("button", { name: "Add saved reply" }));
    expect(saveButton()).toBeDisabled();
    fireEvent.change(box(), { target: { value: "x".repeat(MESSAGE_TEXT_MAX + 1) } });
    expect(screen.getByTestId("saved-reply-too-long")).toHaveTextContent(
      `Write a reply of up to ${formatNumber(MESSAGE_TEXT_MAX, "en")} characters.`,
    );
    expect(saveButton()).toBeDisabled();
    // INC-1744 — the refusal is the box's own: the box is marked, and the control names it.
    expect(box()).toHaveAttribute("aria-invalid", "true");
    expect(box().getAttribute("aria-describedby")?.split(" ")).toContain(
      screen.getByTestId("saved-reply-too-long").id,
    );
    fireEvent.change(box(), { target: { value: "It is new, in its box." } });
    expect(screen.queryByTestId("saved-reply-too-long")).toBeNull();
    fireEvent.click(saveButton());
    await waitFor(() =>
      expect(service.saveReply).toHaveBeenCalledWith(null, "It is new, in its box."),
    );
    await waitFor(() => expect(screen.queryByTestId("saved-reply-form")).toBeNull());
    await waitFor(() => expect(service.readSellerTools).toHaveBeenCalledTimes(2));
  });

  it("SRSC-3 Edit opens the reply's own words in the box and Save reply sends its id; Cancel leaves it as it was uf:S23.7", async () => {
    section();
    const rows = await screen.findAllByTestId("saved-reply");
    fireEvent.click(within(rows[1] as HTMLElement).getByRole("button", { name: "Edit" }));
    expect(box()).toHaveValue("You can see it any day after 5 pm.");
    fireEvent.click(screen.getByRole("button", { name: en["common.cancel"] }));
    expect(screen.queryByTestId("saved-reply-form")).toBeNull();
    expect(service.saveReply).not.toHaveBeenCalled();
    fireEvent.click(
      within(screen.getAllByTestId("saved-reply")[1] as HTMLElement).getByRole("button", {
        name: "Edit",
      }),
    );
    fireEvent.change(box(), { target: { value: "Any day after 6 pm." } });
    fireEvent.click(saveButton());
    await waitFor(() =>
      expect(service.saveReply).toHaveBeenCalledWith(REPLY_B, "Any day after 6 pm."),
    );
  });

  it("SRSC-4 Delete asks first with the reply's words; Yes sends the reply and reads the list again; Cancel sends nothing; a reply already gone says so with Close uf:S23.7", async () => {
    section();
    const rows = await screen.findAllByTestId("saved-reply");
    fireEvent.click(within(rows[0] as HTMLElement).getByRole("button", { name: "Delete" }));
    let confirm = await screen.findByRole("alertdialog", { name: "Delete this saved reply?" });
    expect(confirm).toHaveTextContent("Yes, it is still available.");
    fireEvent.click(within(confirm).getByRole("button", { name: en["common.cancel"] }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(service.deleteReply).not.toHaveBeenCalled();

    fireEvent.click(
      within(screen.getAllByTestId("saved-reply")[0] as HTMLElement).getByRole("button", {
        name: "Delete",
      }),
    );
    confirm = await screen.findByRole("alertdialog");
    service.deleteReply.mockRejectedValueOnce(readFailed("nothingChanged", 400));
    fireEvent.click(within(confirm).getByRole("button", { name: "Delete" }));
    const gone = await screen.findByTestId("saved-reply-delete-failed");
    expect(gone).toHaveTextContent("This saved reply is no longer there.");
    fireEvent.click(within(gone).getByRole("button", { name: en["common.close"] }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() => expect(service.readSellerTools).toHaveBeenCalledTimes(2));

    fireEvent.click(
      within(screen.getAllByTestId("saved-reply")[0] as HTMLElement).getByRole("button", {
        name: "Delete",
      }),
    );
    fireEvent.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Delete" }),
    );
    await waitFor(() => expect(service.deleteReply).toHaveBeenLastCalledWith(REPLY_A));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() => expect(service.readSellerTools).toHaveBeenCalledTimes(3));
  });

  it("SRSC-5 at the limit the door's refusal draws its sentence and keeps the words; a text the door refuses says the limit's number; a reply no longer there says so with Close uf:S23.7", async () => {
    service.saveReply
      .mockRejectedValueOnce(readFailed("savedReplyLimit", 400))
      .mockRejectedValueOnce(readFailed("badValue", 400))
      .mockRejectedValueOnce(readFailed("badValue:reply", 400));
    section();
    fireEvent.click(await screen.findByRole("button", { name: "Add saved reply" }));
    fireEvent.change(box(), { target: { value: "One more." } });
    fireEvent.click(saveButton());
    const limit = await screen.findByTestId("saved-reply-failed");
    expect(limit).toHaveTextContent(
      "You have the most saved replies allowed. Delete one to add another.",
    );
    expect(box()).toHaveValue("One more.");
    fireEvent.click(saveButton());
    await waitFor(() =>
      expect(screen.getByTestId("saved-reply-failed")).toHaveTextContent(
        `Write a reply of up to ${formatNumber(MESSAGE_TEXT_MAX, "en")} characters.`,
      ),
    );
    fireEvent.click(saveButton());
    await waitFor(() =>
      expect(screen.getByTestId("saved-reply-failed")).toHaveTextContent(
        "This saved reply is no longer there.",
      ),
    );
    fireEvent.click(
      within(screen.getByTestId("saved-reply-failed")).getByRole("button", {
        name: en["common.close"],
      }),
    );
    expect(screen.queryByTestId("saved-reply-form")).toBeNull();
    await waitFor(() => expect(service.readSellerTools).toHaveBeenCalledTimes(2));
  });

  it("SRSC-6 a save that does not arrive keeps the words and offers Retry, which sends them again uf:S23.7", async () => {
    service.saveReply.mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")));
    section();
    fireEvent.click(await screen.findByRole("button", { name: "Add saved reply" }));
    fireEvent.change(box(), { target: { value: "Kept words." } });
    fireEvent.click(saveButton());
    const failed = await screen.findByTestId("saved-reply-failed");
    expect(await failureReasonOf(failed)).toBe("network");
    expect(failed).toHaveTextContent("Your saved reply could not be saved.");
    expect(box()).toHaveValue("Kept words.");
    fireEvent.click(within(failed).getByRole("button", { name: en["common.retry"] }));
    await waitFor(() => expect(service.saveReply).toHaveBeenCalledTimes(2));
    expect(service.saveReply).toHaveBeenLastCalledWith(null, "Kept words.");
    await waitFor(() => expect(screen.queryByTestId("saved-reply-form")).toBeNull());
  });
});

describe("the saved replies picker beside the seller's composer (LX1 part 3)", () => {
  const onPick = vi.fn();
  const onOpenChange = vi.fn();
  const picker = () =>
    within_client(<SavedRepliesPicker open onOpenChange={onOpenChange} onPick={onPick} />);
  beforeEach(() => {
    onPick.mockReset();
    onOpenChange.mockReset();
  });

  it("SRPK-1 the picker lists the seller's saved replies; a tap hands that text to the composer and closes, and sends nothing uf:S25.4", async () => {
    picker();
    const dialog = await screen.findByRole("dialog", { name: "Saved replies" });
    expect(dialog).toHaveTextContent("Tap a reply to put it in your message.");
    const rows = await within(dialog).findAllByTestId("saved-replies-pick");
    expect(rows.map((row) => row.textContent)).toEqual([
      "Yes, it is still available.",
      "You can see it any day after 5 pm.",
    ]);
    fireEvent.click(rows[1] as HTMLElement);
    expect(onPick).toHaveBeenCalledWith("You can see it any day after 5 pm.");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(service.saveReply).not.toHaveBeenCalled();
  });

  it("SRPK-2 with none saved it says No saved replies yet with the link Add one in Seller settings; a failed read draws the failure notice with Retry uf:S25.4", async () => {
    service.readSellerTools.mockReset().mockResolvedValueOnce(NONE);
    const first = picker();
    const none = await screen.findByTestId("saved-replies-pick-none");
    expect(none).toHaveTextContent("No saved replies yet.");
    expect(within(none).getByRole("link", { name: "Add one in Seller settings" })).toHaveAttribute(
      "href",
      "/my-listings/settings",
    );
    first.unmount();
    service.readSellerTools
      .mockReset()
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValue(TOOLS);
    picker();
    const failed = await screen.findByTestId("saved-replies-pick-failed");
    expect(await failureReasonOf(failed)).toBe("server");
    fireEvent.click(within(failed).getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findAllByTestId("saved-replies-pick")).toHaveLength(2);
  });
});
