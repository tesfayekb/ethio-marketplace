import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx2 part 1 (DEC-672) — "Questions and answers" under an ad (S2.45) and Ask seller at
 * its end (S2.46): the real shell, the real rows (on demand) and the real failure notice; the
 * read of `listing_questions` and the near-the-screen wait are the seams.
 */
const seam = vi.hoisted(() => ({ read: vi.fn(), near: true }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./public-questions", async (original) => ({
  ...(await original<typeof import("./public-questions")>()),
  readPublicQuestions: (...args: unknown[]) => seam.read(...args),
}));
vi.mock("@/lib/use-near-viewport", () => ({ useNearViewport: () => seam.near }));

import { ListingQuestions } from "./listing-questions";
import type { AskSellerState } from "./listing-questions-rows";
import type { PublicQuestion } from "./public-questions";

const LISTING = "ab12cd34ef";
const pair = (n: number, askerName: string | null = null): PublicQuestion => ({
  question: `00000000-0000-4000-8000-00000000000${n}`,
  text: `Question ${n}?`,
  answer: `Answer ${n}.`,
  publishedAt: `2026-12-1${n}T09:30:00+00:00`,
  askerName,
});
const anchor = () => screen.getByTestId("listing-questions-anchor");
const settled = (state: string) =>
  waitFor(() => expect(anchor()).toHaveAttribute("data-questions", state));

beforeEach(() => {
  seam.near = true;
  seam.read.mockReset().mockResolvedValue({ items: [pair(1)], next: null });
});

describe("Questions and answers under an ad (lovable-lx2 part 1)", () => {
  it("LQA-1 the read waits until the section's place nears the screen: before it nothing is asked and only the place is drawn; then listing_questions is asked by the ad's public id uf:S2.45", async () => {
    seam.near = false;
    const view = render(<ListingQuestions listing={LISTING} ask={null} />);
    expect(anchor()).toHaveAttribute("data-questions", "waiting");
    expect(seam.read).not.toHaveBeenCalled();
    expect(screen.queryByTestId("listing-questions")).toBeNull();
    seam.near = true;
    view.rerender(<ListingQuestions listing={LISTING} ask={null} />);
    await settled("shown");
    expect(seam.read).toHaveBeenCalledTimes(1);
    expect(seam.read).toHaveBeenCalledWith(LISTING);
  });

  it.each([
    ["no pair", { items: [], next: null }],
    ["an ad that is not live (the door's null)", null],
  ] as const)(
    "LQA-2 %s: the section draws nothing at all, no title and no Ask seller uf:S2.45",
    async (_what, answer) => {
      seam.read.mockResolvedValue(answer);
      const view = render(
        <ListingQuestions listing={LISTING} ask={{ state: "idle", onAsk: vi.fn() }} />,
      );
      await settled("empty");
      expect(screen.queryByTestId("listing-questions")).toBeNull();
      expect(screen.queryByRole("heading")).toBeNull();
      expect(screen.queryByRole("button")).toBeNull();
      expect(view.container.textContent).toBe("");
    },
  );

  it("LQA-3 one pair: the title, the question, under it Seller's answer with the answer, and its day; a question and an answer are drawn as text; no asker's name where the row carries none; no Show more uf:S2.45", async () => {
    seam.read.mockResolvedValue({
      items: [{ ...pair(1), text: "Is the <b>engine</b> original?", answer: "Yes <i>it</i> is." }],
      next: null,
    });
    render(<ListingQuestions listing={LISTING} ask={null} />);
    const section = within(await screen.findByTestId("listing-questions"));
    expect(section.getByRole("heading", { name: "Questions and answers" })).toBeVisible();
    const rows = section.getAllByTestId("listing-question");
    expect(rows).toHaveLength(1);
    const row = within(rows[0] as HTMLElement);
    expect(row.getByTestId("listing-question-text").textContent).toBe(
      "Is the <b>engine</b> original?",
    );
    expect(row.getByTestId("listing-question-answer").textContent).toBe("Yes <i>it</i> is.");
    expect(rows[0]?.querySelector("b, i")).toBeNull();
    expect(rows[0]).toHaveTextContent("Seller's answer");
    expect(row.getByTestId("listing-question-day")).toHaveTextContent(
      formatDate("day", "2026-12-11T09:30:00+00:00", "en"),
    );
    expect(row.queryByTestId("listing-question-asker")).toBeNull();
    expect(section.queryByTestId("listing-questions-more")).toBeNull();
    expect(section.queryByTestId("listing-questions-ask")).toBeNull();
  });

  it("LQA-4 five pairs and more: Show more questions asks for the page after the last pair's time and id and adds its pairs under the first five; it leaves when the door says there is no more; the asker's name stands before the question when the row carries it uf:S2.45", async () => {
    const first = [1, 2, 3, 4, 5].map((n) => pair(n, n === 2 ? "Hana T." : null));
    const next = { before: first[4]?.publishedAt, beforeId: first[4]?.question };
    seam.read.mockResolvedValueOnce({ items: first, next });
    render(<ListingQuestions listing={LISTING} ask={null} />);
    const section = within(await screen.findByTestId("listing-questions"));
    expect(section.getAllByTestId("listing-question")).toHaveLength(5);
    const named = section.getAllByTestId("listing-question")[1] as HTMLElement;
    expect(within(named).getByTestId("listing-question-asker")).toHaveTextContent("Hana T.");
    expect(
      within(named)
        .getByTestId("listing-question-asker")
        .compareDocumentPosition(within(named).getByTestId("listing-question-text")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(section.getAllByTestId("listing-question-asker")).toHaveLength(1);
    seam.read.mockResolvedValueOnce({ items: [pair(6), pair(7)], next: null });
    fireEvent.click(section.getByRole("button", { name: "Show more questions" }));
    await waitFor(() => expect(section.getAllByTestId("listing-question")).toHaveLength(7));
    expect(seam.read).toHaveBeenLastCalledWith(LISTING, next);
    expect(
      section.getAllByTestId("listing-question-text").map((line) => line.textContent),
    ).toEqual([1, 2, 3, 4, 5, 6, 7].map((n) => `Question ${n}?`));
    expect(section.queryByRole("button", { name: "Show more questions" })).toBeNull();
  });

  it("LQA-5 a failed read draws the failure notice's line with Retry, never nothing; Retry reads again and draws the pairs uf:S2.45", async () => {
    seam.read.mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")));
    render(<ListingQuestions listing={LISTING} ask={null} />);
    const failed = await screen.findByTestId("listing-questions-failed");
    await settled("failed");
    expect(failed).toHaveTextContent("Questions and answers");
    expect(screen.queryByTestId("listing-questions")).toBeNull();
    fireEvent.click(within(failed).getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("listing-questions")).toBeInTheDocument();
    expect(seam.read).toHaveBeenCalledTimes(2);
  });

  it("LQA-6 a failed Show more keeps the pairs drawn and says so with Retry in the button's place; Retry asks for the same page uf:S2.45", async () => {
    const next = { before: pair(1).publishedAt, beforeId: pair(1).question };
    seam.read.mockResolvedValueOnce({ items: [pair(1)], next });
    render(<ListingQuestions listing={LISTING} ask={null} />);
    const section = within(await screen.findByTestId("listing-questions"));
    seam.read.mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")));
    fireEvent.click(section.getByRole("button", { name: "Show more questions" }));
    const failed = await section.findByTestId("listing-questions-more-failed");
    expect(section.getAllByTestId("listing-question")).toHaveLength(1);
    expect(section.queryByRole("button", { name: "Show more questions" })).toBeNull();
    seam.read.mockResolvedValueOnce({ items: [pair(2)], next: null });
    fireEvent.click(within(failed).getByRole("button", { name: en["common.retry"] }));
    await waitFor(() => expect(section.getAllByTestId("listing-question")).toHaveLength(2));
    expect(seam.read).toHaveBeenLastCalledWith(LISTING, next);
  });

  it("LQA-7 Ask seller stands at the section's end and its tap is the page's: closed while the ask is on its way uf:S2.46", async () => {
    const onAsk = vi.fn();
    const view = render(<ListingQuestions listing={LISTING} ask={{ state: "idle", onAsk }} />);
    const section = within(await screen.findByTestId("listing-questions"));
    const button = section.getByRole("button", { name: "Ask seller" });
    expect(
      section.getByTestId("listing-question").compareDocumentPosition(button) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(section.queryByTestId("listing-questions-ask-line")).toBeNull();
    fireEvent.click(button);
    expect(onAsk).toHaveBeenCalledTimes(1);
    view.rerender(<ListingQuestions listing={LISTING} ask={{ state: "loading", onAsk }} />);
    expect(section.getByRole("button", { name: "Ask seller" })).toBeDisabled();
    await act(async () => undefined);
    expect(seam.read).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["closed", "You can't message this seller right now.", true],
    ["own", "This is your own ad.", false],
    ["failed", "The contact could not be loaded — try again.", true],
  ] as const)(
    "LQA-8 Ask seller answered %s: its sentence is said at the section's end; the button stays unless the ad is the caller's own uf:S2.46",
    async (state: AskSellerState, words, button) => {
      render(<ListingQuestions listing={LISTING} ask={{ state, onAsk: vi.fn() }} />);
      const section = within(await screen.findByTestId("listing-questions"));
      const line = section.getByTestId("listing-questions-ask-line");
      expect(line).toHaveTextContent(words);
      expect(line).toHaveAttribute("data-state", state);
      expect(section.queryAllByRole("button", { name: "Ask seller" })).toHaveLength(
        button ? 1 : 0,
      );
    },
  );
});
