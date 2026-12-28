import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx2 part 2b — My requests (S28.1 to S28.5): the real page, list, view, composer, step
 * and refusal family; the service's calls and the router are the seams.
 */
const service = vi.hoisted(() => ({
  readMyCases: vi.fn(),
  readMyCase: vi.fn(),
  replyToCase: vi.fn(),
  markCaseSeen: vi.fn(),
  readHelpPage: vi.fn(),
}));
const router = vi.hoisted(() => ({ go: (_request: string | null): void => undefined }));
const ids = vi.hoisted(() => ({ n: 0 }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./contact-service", async (original) => ({
  ...(await original<typeof import("./contact-service")>()),
  ...service,
}));
vi.mock("@/features/messages/messages-service", async (original) => ({
  ...(await original<typeof import("@/features/messages/messages-service")>()),
  newClientId: () => `client-${(ids.n += 1)}`,
}));
vi.mock("@/components/shell/page-guide", () => ({ PageGuide: () => null }));
vi.mock("@/components/shell-context", () => ({ useShell: () => ({ locationCountry: "ET" }) }));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => (to: { search?: { r?: string } }) => router.go(to.search?.r ?? null),
  Link: ({
    to,
    search,
    children,
    ...rest
  }: {
    to: string;
    search?: Record<string, string>;
    children: ReactNode;
  }) => (
    <a
      href={`${to}${search === undefined ? "" : `?${new URLSearchParams(search).toString()}`}`}
      {...rest}
    >
      {children}
    </a>
  ),
}));

import type { RequestDetail, RequestRow } from "./contact-service";
import { RequestsPage } from "./requests-page";

const CASE = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01";
const OTHER = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e02";
const AT = "2026-12-20T08:00:00+00:00";
const row = (id: string, over: Partial<RequestRow> = {}): RequestRow => ({
  id,
  kind: "help",
  subject: `Scratch subject ${id.slice(-2)}`,
  state: "answered",
  at: AT,
  lastLetterAt: "2026-12-22T09:00:00+00:00",
  unread: 0,
  ...over,
});
const detail = (over: Partial<RequestDetail> = {}): RequestDetail => ({
  id: CASE,
  kind: "help",
  subject: "Scratch subject 01",
  topic: null,
  state: "answered",
  closesAt: null,
  at: AT,
  facts: null,
  seen: 1,
  letters: [
    { seq: 1, author: "person", text: "Scratch question", at: AT },
    { seq: 2, author: "staff", text: "Scratch answer\nwith a second line", at: AT },
  ],
  ...over,
});
const refused = (code: string, status = 400) => readFailed(code, status);

/** The page with the address in a host's state: `?r=` moves as the page asks. */
function Host({ first }: { first: string | null }) {
  const [request, setRequest] = useState(first);
  router.go = setRequest;
  return <RequestsPage request={request} />;
}
function draw(first: string | null = null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <Host first={first} />
    </QueryClientProvider>,
  );
}
const box = () => screen.findByRole("textbox", { name: "Your message" });
const type = (target: HTMLElement, value: string) =>
  fireEvent.change(target, { target: { value } });

beforeEach(() => {
  ids.n = 0;
  service.readMyCases.mockReset().mockResolvedValue({ items: [row(CASE)], next: null });
  service.readMyCase.mockReset().mockResolvedValue(detail());
  service.replyToCase.mockReset().mockResolvedValue({ request: CASE, seq: 3, opened: false });
  service.markCaseSeen.mockReset().mockResolvedValue(undefined);
  service.readHelpPage
    .mockReset()
    .mockResolvedValue([
      { key: "scratch_topic", kind: "help", name: "Scratch topic", answers: [] },
    ]);
});

describe("My requests (lovable-lx2 part 2b)", () => {
  it("RQP-1 the page is My requests, by its own name, with New request at its top, which opens Help, and no tabs; the list: each request's subject, its state in the person's words, the day and the unread mark said in words; a row is the link to its request uf:S28.1", async () => {
    service.readMyCases.mockResolvedValue({
      items: [
        row(CASE, { state: "new", unread: 2 }),
        row(OTHER, { state: "assigned" }),
        row("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e03", { state: "waiting" }),
        row("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e04", { state: "answered" }),
        row("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e05", { state: "closed" }),
        row("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e06", { state: "escalated" }),
      ],
      next: null,
    });
    draw();
    expect(screen.getByRole("heading", { level: 1, name: "My requests" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1, name: "Help" })).toBeNull();
    expect(screen.queryByRole("navigation", { name: "Help" })).toBeNull();
    expect(screen.getByRole("link", { name: "New request" })).toHaveAttribute("href", "/help");
    const rows = await screen.findAllByTestId("request-row");
    expect(rows.map((one) => within(one).getByTestId("request-row-state").textContent)).toEqual([
      "Waiting for us",
      "Waiting for us",
      "Waiting for you",
      "Answered",
      "Closed",
      // A state this build has no word for is said in its plain form, never nothing.
      "escalated",
    ]);
    const first = within(rows[0] as HTMLElement);
    expect(first.getByTestId("request-row-subject")).toHaveTextContent("Scratch subject 01");
    expect(first.getByTestId("request-row-day")).toHaveTextContent(
      formatDate("day", "2026-12-22T09:00:00+00:00", "en"),
    );
    expect(first.getByTestId("request-row-unread")).toHaveTextContent("2 unread answers");
    expect(first.getByRole("link")).toHaveAttribute("href", `/account/requests?r=${CASE}`);
    expect(within(rows[1] as HTMLElement).queryByTestId("request-row-unread")).toBeNull();
    expect(screen.getByTestId("requests-pick")).toHaveTextContent("Choose a request.");
  });

  it("RQP-2 no request: the list says so, with New request above it; a failed read says so with Retry; a further page comes on Show more uf:S28.1", async () => {
    service.readMyCases.mockResolvedValueOnce({ items: [], next: null });
    const { unmount } = draw();
    const empty = await screen.findByTestId("request-list-empty");
    expect(empty).toHaveTextContent("You have no requests.");
    expect(within(empty).queryByRole("link")).toBeNull();
    expect(screen.getByRole("link", { name: "New request" })).toHaveAttribute("href", "/help");
    unmount();

    service.readMyCases.mockReset().mockRejectedValueOnce(readFailed("route 503", 503));
    const failedDraw = draw();
    const failed = await screen.findByTestId("request-list-failed");
    expect(failed).toHaveTextContent("Your requests could not be loaded.");
    service.readMyCases.mockResolvedValue({ items: [row(CASE)], next: null });
    fireEvent.click(await screen.findByTestId("request-list-failed-retry"));
    expect(await screen.findAllByTestId("request-row")).toHaveLength(1);
    failedDraw.unmount();

    service.readMyCases
      .mockReset()
      .mockResolvedValueOnce({ items: [row(CASE)], next: `2026-12-22T09:00:00+00:00|${CASE}` })
      .mockResolvedValueOnce({ items: [row(OTHER)], next: null });
    draw();
    fireEvent.click(await screen.findByRole("button", { name: "Show more" }));
    await waitFor(() => expect(screen.getAllByTestId("request-row")).toHaveLength(2));
    expect(service.readMyCases).toHaveBeenLastCalledWith(`2026-12-22T09:00:00+00:00|${CASE}`);
    expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
  });

  it("RQP-3 a request (`?r=`): its subject, state and day, and the letters in order under their authors, You, ethio.com and the assistant's automatic answer, each as plain text; a place request shows its country and place uf:S28.2", async () => {
    const MARKED = ["<b>", "bold", "</b>"].join("");
    service.readMyCase.mockResolvedValue(
      detail({
        kind: "place",
        facts: { country: "ET", place: "Scratch town" },
        seen: 4,
        letters: [
          { seq: 1, author: "person", text: "Scratch question", at: AT },
          { seq: 2, author: "assistant", text: "Scratch automatic", at: AT },
          { seq: 3, author: "staff", text: MARKED, at: AT },
          { seq: 4, author: "system", text: "Scratch system", at: AT },
        ],
      }),
    );
    draw(CASE);
    const view = await screen.findByTestId("request-view");
    expect(service.readMyCase).toHaveBeenCalledWith(CASE);
    expect(within(view).getByTestId("request-subject")).toHaveTextContent("Scratch subject 01");
    expect(within(view).getByTestId("request-state")).toHaveTextContent("Answered");
    expect(within(view).getByTestId("request-day")).toHaveTextContent(formatDate("day", AT, "en"));
    const letters = within(view).getAllByTestId("request-letter");
    expect(
      letters.map((one) => within(one).getByTestId("request-letter-author").textContent),
    ).toEqual(["You", "ethio.com, automatic answer", "ethio.com", "ethio.com"]);
    expect(within(letters[2] as HTMLElement).getByTestId("request-letter-text").textContent).toBe(
      MARKED,
    );
    expect((letters[2] as HTMLElement).querySelector("b")).toBeNull();
    const place = within(view).getByTestId("request-place");
    expect(place).toHaveTextContent("Ethiopia");
    expect(place).toHaveTextContent("Scratch town");
    // On a phone the request takes the list's place, with the way back.
    expect(screen.getByRole("link", { name: "All requests" })).toHaveAttribute(
      "href",
      "/account/requests",
    );
  });

  it("RQP-4 seen is marked once the letters are drawn, up to the last letter, and the list reads again; a request read to its end marks nothing uf:S28.2", async () => {
    const { unmount } = draw(CASE);
    await screen.findByTestId("request-view");
    await waitFor(() => expect(service.markCaseSeen).toHaveBeenCalledWith(CASE, 2));
    await waitFor(() => expect(service.readMyCases).toHaveBeenCalledTimes(2));
    expect(service.markCaseSeen).toHaveBeenCalledTimes(1);
    unmount();
    service.markCaseSeen.mockClear();
    service.readMyCase.mockResolvedValue(detail({ seen: 2 }));
    draw(CASE);
    await screen.findByTestId("request-view");
    expect(service.markCaseSeen).not.toHaveBeenCalled();
  });

  it("RQP-5 writing again sends the letter to case_reply and the request reads again; a letter sent again unchanged keeps its client id, changed words get their own uf:S28.3", async () => {
    service.replyToCase
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce({ request: CASE, seq: 3, opened: false });
    draw(CASE);
    type(await box(), "Scratch again");
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    let failed = await screen.findByTestId("message-send-failed");
    expect(failed).toHaveTextContent("Your message could not be sent.");
    expect(await box()).toHaveValue("Scratch again");
    await waitFor(() =>
      expect(within(failed).getByRole("button", { name: "Try again" })).toBeEnabled(),
    );
    fireEvent.click(within(failed).getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(service.replyToCase).toHaveBeenCalledTimes(2));
    failed = await screen.findByTestId("message-send-failed");
    await waitFor(() =>
      expect(within(failed).getByRole("button", { name: "Try again" })).toBeEnabled(),
    );
    type(await box(), "Scratch again, corrected");
    fireEvent.click(within(failed).getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(service.replyToCase).toHaveBeenCalledTimes(3));
    expect(service.replyToCase.mock.calls).toEqual([
      [CASE, "Scratch again", "client-1"],
      [CASE, "Scratch again", "client-1"],
      [CASE, "Scratch again, corrected", "client-2"],
    ]);
    await waitFor(() => expect(service.readMyCase).toHaveBeenCalledTimes(2));
    expect(await box()).toHaveValue("");
    expect(screen.queryByTestId("message-send-failed")).toBeNull();
  });

  it("RQP-6 each refused letter keeps its words with its sentence and one next step: a bad value is mended in the box, a request that is gone leads to My requests, a letter over the limit is the box's own refusal uf:S28.3", async () => {
    service.replyToCase
      .mockRejectedValueOnce(refused("badValue:text"))
      .mockRejectedValueOnce(refused("caseNotFound"));
    draw(CASE);
    type(await box(), "Scratch again");
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    let failed = await screen.findByTestId("message-send-failed");
    expect(failed).toHaveTextContent(
      "Something you wrote was not accepted. Check it and send it again.",
    );
    expect(within(failed).queryByRole("button")).toBeNull();
    expect(within(failed).queryByRole("link")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(service.replyToCase).toHaveBeenCalledTimes(2));
    failed = await screen.findByTestId("message-send-failed");
    await waitFor(() =>
      expect(within(failed).getByRole("link", { name: "My requests" })).toHaveAttribute(
        "href",
        "/account/requests",
      ),
    );
    expect(await box()).toHaveValue("Scratch again");
    type(await box(), "x".repeat(4001));
    expect(screen.getByTestId("message-too-long")).toHaveTextContent(
      "Write a message of up to 4,000 characters.",
    );
    expect(await box()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("RQP-7 a closed request is read, not written in: it says so with New request in the box's place (DEC-737) uf:S28.4", async () => {
    service.readMyCase.mockResolvedValue(detail({ state: "closed", seen: 2 }));
    draw(CASE);
    const closed = await screen.findByTestId("request-closed");
    expect(closed).toHaveTextContent(
      "This request is closed. For anything else, write a new request.",
    );
    expect(within(closed).getByRole("link", { name: "New request" })).toHaveAttribute(
      "href",
      "/help",
    );
    expect(screen.getByTestId("request-state")).toHaveTextContent("Closed");
    expect(screen.getAllByTestId("request-letter")).toHaveLength(2);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
  });

  it("RQP-8 a letter to a request closed while it was written opens a new one: the page goes to it and says why, on that request alone uf:S28.5", async () => {
    service.readMyCase.mockImplementation((id: string) =>
      Promise.resolve(detail({ id, state: id === CASE ? "answered" : "new", seen: 2 })),
    );
    service.replyToCase.mockResolvedValue({ request: OTHER, seq: 1, opened: true });
    draw(CASE);
    expect(screen.queryByTestId("request-opened")).toBeNull();
    type(await box(), "Scratch again");
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByTestId("request-opened")).toHaveTextContent(
      "Your old request was closed, so we opened a new one.",
    );
    await waitFor(() => expect(service.readMyCase).toHaveBeenCalledWith(OTHER));
    // The new request starts afresh: no word typed for the old one stands in its box.
    expect(await box()).toHaveValue("");
  });

  it("RQP-9 a request that is not there is gone, with the way back to the list; a failed read offers Retry uf:S28.2", async () => {
    service.readMyCase.mockRejectedValueOnce(refused("caseNotFound"));
    const { unmount } = draw(CASE);
    const gone = await screen.findByTestId("request-failed");
    expect(gone).toHaveTextContent(en["failure.gone"]);
    expect(within(gone).getByRole("link", { name: "All requests" })).toHaveAttribute(
      "href",
      "/account/requests",
    );
    unmount();
    service.readMyCase.mockReset().mockRejectedValueOnce(readFailed("route 503", 503));
    draw(CASE);
    const failed = await screen.findByTestId("request-failed");
    expect(failed).toHaveTextContent("This request could not be loaded.");
    service.readMyCase.mockResolvedValue(detail());
    fireEvent.click(await screen.findByTestId("request-failed-retry"));
    expect(await screen.findByTestId("request-view")).toBeInTheDocument();
  });

  it("RQP-10 the topic the person wrote from stands under the subject by its name in Help's one read, and a topic that read does not hold draws nothing; while the request is set to close by itself one line says the day uf:S28.2", async () => {
    const CLOSES = "2027-01-05T08:00:00+00:00";
    service.readMyCase.mockResolvedValue(detail({ topic: "scratch_topic", closesAt: CLOSES }));
    const first = draw(CASE);
    const view = await screen.findByTestId("request-view");
    expect(await within(view).findByTestId("request-topic")).toHaveTextContent("Scratch topic");
    expect(service.readHelpPage).toHaveBeenCalledWith("en", "ET");
    expect(within(view).getByTestId("request-closes").textContent).toBe(
      `This request closes on ${formatDate("day", CLOSES, "en")} if nobody writes.`,
    );
    first.unmount();

    // A topic staff switched off meanwhile is not in the read: nothing is drawn, never its key.
    service.readMyCase.mockResolvedValue(detail({ topic: "scratch_gone" }));
    const second = draw(CASE);
    const plain = await screen.findByTestId("request-view");
    await waitFor(() => expect(service.readHelpPage).toHaveBeenCalledTimes(2));
    expect(within(plain).queryByTestId("request-topic")).toBeNull();
    expect(within(plain).queryByTestId("request-closes")).toBeNull();
    expect(plain).not.toHaveTextContent("scratch_gone");
    second.unmount();

    // A failed Help read is said in the topic's place with Retry, and the request is drawn whole.
    service.readHelpPage.mockRejectedValue(readFailed("route 503", 503));
    service.readMyCase.mockResolvedValue(detail({ topic: "scratch_topic" }));
    draw(CASE);
    const whole = await screen.findByTestId("request-view");
    expect(within(whole).getByTestId("request-subject")).toHaveTextContent("Scratch subject 01");
    expect(within(whole).queryByTestId("request-topic")).toBeNull();
    const failed = await within(whole).findByTestId("request-topic-failed");
    expect(failed).toHaveTextContent("The Help answers could not be loaded.");
    service.readHelpPage.mockResolvedValue([
      { key: "scratch_topic", kind: "help", name: "Scratch topic", answers: [] },
    ]);
    fireEvent.click(within(failed).getByRole("button", { name: "Retry" }));
    expect(await within(whole).findByTestId("request-topic")).toHaveTextContent("Scratch topic");
    expect(within(whole).queryByTestId("request-topic-failed")).toBeNull();
  });
});
