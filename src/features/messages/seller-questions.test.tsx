import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { relativeTime } from "@/lib/relative-time";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx2 part 1 (DEC-672) — the Seller Centre's Messages page with its two views and the
 * questions to answer (S25.5 to S25.8): the real page, list, row, composer, choice and refusal
 * family; the two question calls, the conversations' page and the router are the seams.
 */
const service = vi.hoisted(() => ({ readMyQuestions: vi.fn(), answerQuestion: vi.fn() }));
const page = vi.hoisted(() => ({
  search: {} as { c?: string; view?: "questions" },
  navigate: vi.fn(),
}));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("@/features/shops/shops-service", async (original) => ({
  ...(await original<typeof import("@/features/shops/shops-service")>()),
  readMyShops: async () => ({ rows: [], can_open: false }),
}));
vi.mock("./messages-service", async (original) => ({
  ...(await original<typeof import("./messages-service")>()),
  ...service,
}));
// The conversations have their own tests (messages-page-states.test.tsx); here, only their place.
vi.mock("./messages-page", () => ({
  MessagesPage: ({
    role,
    conversation,
    views,
  }: {
    role: string;
    conversation: string | null;
    views: ReactNode;
  }) => (
    <main data-testid="messages-page-stub" data-role={role} data-conversation={conversation ?? ""}>
      {views}
    </main>
  ),
}));
vi.mock("@/components/shell/page-guide", () => ({ PageGuide: () => null }));
vi.mock("@/components/layout/page-shell", () => ({
  PageShell: ({ children, ...rest }: { children: ReactNode }) => <main {...rest}>{children}</main>,
}));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useSearch: () => page.search,
  useNavigate: () => page.navigate,
  Link: ({
    to,
    search,
    params,
    children,
    ...rest
  }: {
    to: string;
    search?: Record<string, string>;
    params?: { slug: string };
    children: ReactNode;
  }) => (
    <a
      href={`${params === undefined ? to : to.replace("$slug", params.slug)}${
        search === undefined ? "" : `?${new URLSearchParams(search).toString()}`
      }`}
      {...rest}
    >
      {children}
    </a>
  ),
}));

import { CONVERSATION_A } from "./message-fixture";
import type { QuestionRow } from "./messages-service";
import { SellerMessagesPage } from "./seller-messages-page";

const ASKED = new Date(Date.now() - 3 * 3_600_000).toISOString();
const question = (n: number, over: Partial<QuestionRow> = {}): QuestionRow => ({
  question: `00000000-0000-4000-8000-0000000000a${n}`,
  listing: "ab12cd34",
  title: "Toyota Vitz 2008",
  askerName: "Hana T.",
  text: `Question ${n}?`,
  askedAt: ASKED,
  ...over,
});
const refused = (code: string, status = 400) => readFailed(code, status);

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SellerMessagesPage />
    </QueryClientProvider>,
  );
}
const rows = () => screen.findAllByTestId("question-row");
/** Opens the first row's answer box and types into it. */
async function answering(words = "Yes, it does.") {
  const row = within((await rows())[0] as HTMLElement);
  fireEvent.click(row.getByRole("button", { name: "Answer" }));
  fireEvent.change(row.getByRole("textbox", { name: "Your answer" }), {
    target: { value: words },
  });
  return row;
}

beforeEach(() => {
  page.search = { view: "questions" };
  page.navigate.mockReset();
  service.readMyQuestions.mockReset().mockResolvedValue({ items: [question(1)], next: null });
  service.answerQuestion.mockReset().mockResolvedValue({ conversation: null });
});

describe("the Seller Centre's Messages and Questions (lovable-lx2 part 1)", () => {
  it("SQA-1 two views under the title, each a link whose address names it: without `view` Messages is current and the conversations are drawn; `?view=questions` draws the questions; a conversation's address opens Messages whatever else it says uf:S25.5", async () => {
    page.search = {};
    const first = draw();
    const nav = within(screen.getByRole("navigation", { name: "Messages" }));
    expect(nav.getByRole("link", { name: "Messages" })).toHaveAttribute(
      "href",
      "/my-listings/messages",
    );
    expect(nav.getByRole("link", { name: "Messages" })).toHaveAttribute("aria-current", "page");
    expect(nav.getByRole("link", { name: "Questions" })).toHaveAttribute(
      "href",
      "/my-listings/messages?view=questions",
    );
    expect(nav.getByRole("link", { name: "Questions" })).not.toHaveAttribute("aria-current");
    expect(await screen.findByTestId("messages-page-stub")).toHaveAttribute("data-role", "seller");
    expect(screen.queryByTestId("seller-questions")).toBeNull();
    expect(service.readMyQuestions).not.toHaveBeenCalled();
    first.unmount();

    page.search = { view: "questions" };
    const second = draw();
    expect(screen.getByTestId("seller-messages-page")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Questions" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Messages" })).not.toHaveAttribute("aria-current");
    expect(await screen.findByTestId("seller-questions-list")).toBeInTheDocument();
    expect(screen.queryByTestId("messages-page-stub")).toBeNull();
    second.unmount();

    page.search = { c: CONVERSATION_A, view: "questions" };
    draw();
    expect(await screen.findByTestId("messages-page-stub")).toHaveAttribute(
      "data-conversation",
      CONVERSATION_A,
    );
    expect(screen.queryByTestId("seller-questions")).toBeNull();
  });

  it("SQA-2 Questions: loading, then each row with the ad's title as the link to the ad, the asker's public name, the question as text and how long ago; a row with no name draws none uf:S25.6", async () => {
    let land: (value: unknown) => void = () => undefined;
    service.readMyQuestions.mockReturnValue(new Promise((resolve) => (land = resolve)));
    draw();
    expect(screen.getByTestId("seller-questions-loading")).toBeInTheDocument();
    await act(async () =>
      land({
        items: [
          question(1, { text: "Is the <b>engine original?" }),
          question(2, { askerName: null }),
        ],
        next: null,
      }),
    );
    const [first, second] = (await rows()).map((row) => within(row));
    expect(service.readMyQuestions).toHaveBeenCalledWith(null);
    expect(first?.getByRole("link", { name: "Toyota Vitz 2008" })).toHaveAttribute(
      "href",
      "/l/toyota-vitz-2008-ab12cd34",
    );
    expect(first?.getByTestId("question-row-name")).toHaveTextContent("Hana T.");
    expect(first?.getByTestId("question-row-text").textContent).toBe("Is the <b>engine original?");
    expect(first?.getByTestId("question-row-text").querySelector("b")).toBeNull();
    expect(first?.getByTestId("question-row-when")).toHaveTextContent(relativeTime(ASKED, "en"));
    expect(second?.queryByTestId("question-row-name")).toBeNull();
    expect(screen.queryByTestId("seller-questions-more")).toBeNull();
  });

  it("SQA-3 a failed read draws the failure notice with Retry, which reads again; no question to answer says so with its line uf:S25.6", async () => {
    service.readMyQuestions.mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")));
    draw();
    const failed = await screen.findByTestId("seller-questions-failed");
    service.readMyQuestions.mockResolvedValueOnce({ items: [], next: null });
    fireEvent.click(within(failed).getByRole("button", { name: en["common.retry"] }));
    const empty = await screen.findByTestId("seller-questions-empty");
    expect(empty).toHaveTextContent("No questions to answer.");
    expect(empty).toHaveTextContent(
      "When a buyer asks in public, the question waits here for your answer.",
    );
    expect(screen.queryByTestId("question-row")).toBeNull();
  });

  it("SQA-4 Show more asks for the page after the last row's time and id and adds its rows; it leaves when the door says there is no more uf:S25.6", async () => {
    const next = `${ASKED}|${question(2).question}`;
    service.readMyQuestions.mockResolvedValueOnce({ items: [question(1), question(2)], next });
    draw();
    expect(await rows()).toHaveLength(2);
    service.readMyQuestions.mockResolvedValueOnce({ items: [question(3)], next: null });
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    await waitFor(() => expect(screen.getAllByTestId("question-row")).toHaveLength(3));
    expect(service.readMyQuestions).toHaveBeenLastCalledWith(next);
    expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
  });

  it("SQA-5 Answer opens the box with one choice under it, Public chosen at first with its line and Private with its line, and Send answer; sent in public the row leaves the list, which says the answer shows after a short safety check uf:S25.7", async () => {
    service.readMyQuestions.mockResolvedValue({ items: [question(1), question(2)], next: null });
    draw();
    const row = within((await rows())[0] as HTMLElement);
    expect(row.queryByRole("textbox")).toBeNull();
    fireEvent.click(row.getByRole("button", { name: "Answer" }));
    const group = row.getByRole("group", { name: "Who sees the answer?" });
    expect(
      within(group)
        .getAllByRole("radio")
        .map((radio) => (radio as HTMLInputElement).checked),
    ).toEqual([true, false]);
    expect(group).toHaveTextContent("Public");
    expect(group).toHaveTextContent("Shows under your ad with the question.");
    expect(group).toHaveTextContent("Private");
    expect(group).toHaveTextContent("Goes to the buyer as a message.");
    const send = row.getByRole("button", { name: "Send answer" });
    expect(send).toBeDisabled();
    fireEvent.change(row.getByRole("textbox", { name: "Your answer" }), {
      target: { value: "Yes, it does." },
    });
    // After the answer the list reads itself again: the answered question is no longer waiting.
    service.readMyQuestions.mockResolvedValue({ items: [question(2)], next: null });
    fireEvent.click(send);
    const said = await screen.findByTestId("seller-questions-said");
    expect(service.answerQuestion).toHaveBeenCalledWith(
      question(1).question,
      "Yes, it does.",
      true,
    );
    expect(said).toHaveTextContent(
      "Your answer was sent. It shows under your ad after a short safety check.",
    );
    expect(within(said).queryByRole("link")).toBeNull();
    await waitFor(() => expect(screen.getAllByTestId("question-row")).toHaveLength(1));
    expect(screen.getByTestId("question-row-text")).toHaveTextContent("Question 2?");
    await waitFor(() => expect(service.readMyQuestions).toHaveBeenCalledTimes(2));
  });

  it("SQA-6 sent in private the list says the answer went to the buyer, with Open conversation to the conversation the door named; the row leaves, and with none left the list says so uf:S25.7", async () => {
    service.answerQuestion.mockResolvedValue({ conversation: CONVERSATION_A });
    draw();
    const row = await answering("Call me.");
    fireEvent.click(row.getByRole("radio", { name: /^Private/ }));
    service.readMyQuestions.mockResolvedValue({ items: [], next: null });
    fireEvent.click(row.getByRole("button", { name: "Send answer" }));
    const said = await screen.findByTestId("seller-questions-said");
    expect(service.answerQuestion).toHaveBeenCalledWith(question(1).question, "Call me.", false);
    expect(said).toHaveTextContent("Your answer was sent to the buyer.");
    expect(within(said).getByRole("link", { name: "Open conversation" })).toHaveAttribute(
      "href",
      `/my-listings/messages?c=${CONVERSATION_A}`,
    );
    expect(await screen.findByTestId("seller-questions-empty")).toBeInTheDocument();
  });

  it("SQA-7 a double tap on Send answer sends once: the button is closed while the answer is on its way uf:S25.7", async () => {
    let land: (value: unknown) => void = () => undefined;
    service.answerQuestion.mockReturnValue(new Promise((resolve) => (land = resolve)));
    draw();
    const row = await answering();
    const form = row.getByTestId("message-composer");
    fireEvent.submit(form);
    fireEvent.submit(form);
    fireEvent.click(row.getByRole("button", { name: /Send/ }));
    await waitFor(() => expect(row.getByTestId("message-send")).toBeDisabled());
    expect(service.answerQuestion).toHaveBeenCalledTimes(1);
    await act(async () => land({ conversation: null }));
    expect(await screen.findByTestId("seller-questions-said")).toBeInTheDocument();
    expect(service.answerQuestion).toHaveBeenCalledTimes(1);
  });

  it.each([
    [
      "blocked",
      "You can't write in this conversation.",
      "question-step-all",
      "/my-listings/messages",
    ],
    [
      "conversationEnded",
      "This conversation has ended.",
      "question-step-all",
      "/my-listings/messages",
    ],
    ["messagingLimited", "You can't send messages for now.", "question-step-account", "/account"],
    [
      "frozen",
      "Your account is on hold, so you can't send messages.",
      "question-step-account",
      "/account",
    ],
    ["noPublicName", "Set a public name before you write.", "question-step-name", "/settings"],
    [
      "messagingClosed",
      en["messages.refused.messagingClosed"],
      "question-step-ad",
      "/l/toyota-vitz-2008-ab12cd34",
    ],
    ["listingNotAvailable", "This ad is no longer available.", "question-step-close", null],
    ["shopClosed", "This shop is closed and takes no messages.", "question-step-close", null],
    [
      "paused",
      "Messaging is paused for now. Try again a little later.",
      "message-send-retry",
      null,
    ],
    ["badValue", "Write an answer of up to 1,000 characters.", null, null],
    ["accountDeactivated", "Your account is deactivated. Contact support.", null, null],
  ] as const)(
    "SQA-8 an answer refused as %s says its own sentence under the box, keeps the words and the row, and offers its one next step uf:S25.8",
    async (code, words, step, href) => {
      service.answerQuestion.mockRejectedValue(refused(code));
      draw();
      const row = await answering("My answer");
      fireEvent.click(row.getByRole("button", { name: "Send answer" }));
      const failed = await row.findByTestId("message-send-failed");
      expect(failed.textContent?.startsWith(words)).toBe(true);
      expect(row.getByRole("textbox", { name: "Your answer" })).toHaveValue("My answer");
      const steps = within(failed).queryAllByRole(href === null ? "button" : "link");
      if (step === null) {
        expect(within(failed).queryAllByRole("button")).toEqual([]);
        expect(within(failed).queryAllByRole("link")).toEqual([]);
      } else expect(steps.map((one) => one.getAttribute("data-testid"))).toEqual([step]);
      if (href !== null) expect(steps[0]).toHaveAttribute("href", href);
      expect(screen.queryByTestId("seller-questions-said")).toBeNull();
      expect(screen.getAllByTestId("question-row")).toHaveLength(1);
    },
  );

  it.each([
    ["nothingChanged", "This question was already answered."],
    ["notYourListing", "You can no longer answer for this ad."],
  ] as const)(
    "SQA-9 an answer refused as %s: the row leaves, the list reads itself again and says the sentence uf:S25.8",
    async (code, words) => {
      service.readMyQuestions.mockResolvedValue({ items: [question(1), question(2)], next: null });
      service.answerQuestion.mockRejectedValue(refused(code));
      draw();
      const row = await answering("My answer");
      fireEvent.click(row.getByRole("button", { name: "Send answer" }));
      const said = await screen.findByTestId("seller-questions-said");
      expect(said).toHaveTextContent(words);
      expect(said).toHaveAttribute("data-kind", "gone");
      await waitFor(() => expect(screen.getAllByTestId("question-row")).toHaveLength(1));
      expect(screen.getByTestId("question-row-text")).toHaveTextContent("Question 2?");
      await waitFor(() => expect(service.readMyQuestions).toHaveBeenCalledTimes(2));
    },
  );

  it("SQA-10 the dial says when with Try again, an owed acceptance goes to the acceptance screen and says nothing, and a call that did not arrive says the answer could not be sent with Try again, which sends it uf:S25.8", async () => {
    const until = new Date(Date.now() + 3_600_000).toISOString();
    service.answerQuestion.mockRejectedValueOnce(refused(`rateLimited:${until}`, 429));
    draw();
    const row = await answering("My answer");
    fireEvent.click(row.getByRole("button", { name: "Send answer" }));
    const limited = await row.findByTestId("message-send-failed");
    expect(limited.textContent).not.toContain("{when}");
    service.answerQuestion.mockRejectedValueOnce(refused("acceptanceRequired"));
    fireEvent.click(within(limited).getByTestId("message-send-retry"));
    await waitFor(() =>
      expect(page.navigate).toHaveBeenCalledWith(
        expect.objectContaining({ to: "/legal/accept", replace: true }),
      ),
    );
    expect(row.queryByTestId("message-send-failed")).toBeNull();
    service.answerQuestion.mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")));
    await waitFor(() => expect(row.getByTestId("message-send")).toBeEnabled());
    fireEvent.click(row.getByTestId("message-send"));
    const failed = await row.findByTestId("message-send-failed");
    expect(failed).toHaveTextContent("Your answer could not be sent.");
    fireEvent.click(within(failed).getByTestId("message-send-retry"));
    expect(await screen.findByTestId("seller-questions-said")).toBeInTheDocument();
  });
});
it("SHP-P2 failed further questions keep the row and Retry asks the same cursor uf:S25.6", async () => {
  page.search = { view: "questions" };
  service.readMyQuestions
    .mockResolvedValueOnce({ items: [question(1)], next: "next" })
    .mockRejectedValueOnce(refused("Failed to fetch"))
    .mockResolvedValueOnce({ items: [question(2)], next: null });
  draw();
  await rows();
  fireEvent.click(screen.getByRole("button", { name: "Show more" }));
  await screen.findByTestId("seller-questions-more-failed");
  expect(screen.getAllByTestId("question-row")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await waitFor(() => expect(screen.getAllByTestId("question-row")).toHaveLength(2));
  expect(service.readMyQuestions).toHaveBeenCalledWith("next");
});
