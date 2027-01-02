import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx2 part 2b; lovable-lx6; lovable-lx8 (DEC-747) — Help (S26): the real page, topics,
 * answers, search and the Contact us links; the service's read, the shell's session and the router
 * are the seams. The form is the step's (contact-step-page.test.tsx).
 */
const service = vi.hoisted(() => ({ readHelpPage: vi.fn() }));
const shell = vi.hoisted(() => ({
  user: null as { id: string } | null,
  authLoading: false,
  locationCountry: "KE" as string | null,
}));
/** The router's seam: the address the page asked for, drawn again with its topic. */
const router = vi.hoisted(() => ({ go: (_topic: string | undefined): void => undefined }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key), "en"),
    language: "en",
    entities: { lang: "en", map: {} },
  }),
}));
vi.mock("./contact-service", async (original) => ({
  ...(await original<typeof import("./contact-service")>()),
  ...service,
}));
vi.mock("@/components/shell-context", () => ({ useShell: () => shell }));
vi.mock("@/components/shell/page-guide", () => ({ PageGuide: () => null }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    search,
    children,
    ...rest
  }: {
    to: string;
    search?: Record<string, string>;
    children: ReactNode;
  }) => {
    const query = new URLSearchParams(search ?? {}).toString();
    return (
      <a href={query === "" ? to : `${to}?${query}`} {...rest}>
        {children}
      </a>
    );
  },
  useNavigate: () => (to: { search?: { topic?: string } }) => router.go(to.search?.topic),
}));

import { ContactPage } from "./contact-page";

const HOW = {
  key: "how_to_post",
  language: "en",
  question: "How do I post?",
  answer: "Press Post listing.",
  step: "/post",
  button: "Post an ad",
};
const FREE = {
  key: "is_it_free",
  language: "en",
  question: "Is it free?",
  answer: "Yes.\nPosting is free.",
  step: null,
  button: null,
};
const SAFE = {
  key: "report_ad",
  language: "am",
  question: "How do I report an ad?",
  answer: "Tell us which ad it is.",
  step: "/contact?about=privacy&topic=my_data",
  button: "Tell us",
};
/** Composed from help_page's own jsonb_build_object (migration 20261227111000): scratch words. */
const TOPICS = [
  { key: "posting", kind: "help", name: "Posting an ad", answers: [HOW, FREE] },
  { key: "safety", kind: "help", name: "Staying safe", answers: [SAFE] },
  { key: "my_data", kind: "privacy", name: "My personal data", answers: [] },
  { key: "places", kind: "place", name: "A missing place", answers: [FREE] },
];
const ASK = "Didn't find your answer?";

/** The page at an address; the router's seam draws it again when the page asks for a topic. */
function Host({ first, answer }: { first: string | undefined; answer: string | undefined }) {
  const [at, setAt] = useState({ topic: first, question: answer });
  router.go = (topic) => setAt({ topic, question: undefined });
  return (
    <ContactPage
      {...(at.topic === undefined ? {} : { topic: at.topic })}
      {...(at.question === undefined ? {} : { question: at.question })}
    />
  );
}
function draw(topic?: string, answer?: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <Host first={topic} answer={answer} />
    </QueryClientProvider>,
  );
}
/** The address changes, as a pressed topic or Back does. */
const go = (topic: string | undefined) => act(() => router.go(topic));
const type = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } });
/** Opens an answer as a press does: the element opens and says so. */
function open(item: HTMLElement) {
  const details = item.querySelector("details");
  if (details === null) throw new Error("the answer draws no details");
  details.open = true;
  fireEvent(details, new Event("toggle"));
}
const hrefs = (testid: string) =>
  screen.getAllByTestId(testid).map((link) => link.getAttribute("href"));
/** No part of the form, in any state of the page. */
function noForm() {
  expect(screen.queryByTestId("contact-form")).toBeNull();
  expect(screen.queryByTestId("message-composer")).toBeNull();
  expect(screen.queryByRole("textbox", { name: "Subject" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
}

beforeEach(() => {
  shell.user = { id: "u1" };
  shell.authLoading = false;
  shell.locationCountry = "KE";
  service.readHelpPage.mockReset().mockResolvedValue(TOPICS);
});

describe("the Help page (lovable-lx2 part 2b; lovable-lx6, item 1; lovable-lx8)", () => {
  it("CTP-1 a topic's answers come first, in the reader's language, each opening in place with its answer as plain text; Contact us stands after them uf:S26.1", async () => {
    draw("posting");
    const block = await screen.findByTestId("contact-questions");
    await waitFor(() => expect(within(block).getAllByTestId("contact-question")).toHaveLength(2));
    expect(within(block).getByRole("heading", { name: "Posting an ad" })).toBeInTheDocument();
    expect(service.readHelpPage).toHaveBeenCalledTimes(1);
    expect(service.readHelpPage).toHaveBeenCalledWith("en", "KE");
    const first = within(block).getAllByTestId("contact-question")[0] as HTMLElement;
    const details = first.querySelector("details");
    expect(details).not.toBeNull();
    expect(details?.open).toBe(false);
    expect(within(first).getByText("How do I post?").closest("summary")).not.toBeNull();
    expect(within(first).getByTestId("contact-answer")).toHaveTextContent("Press Post listing.");
    // The foot's Contact us comes after the last answer in the page's order.
    const last = within(block).getAllByTestId("contact-question")[1] as HTMLElement;
    expect(
      last.compareDocumentPosition(screen.getByTestId("contact-write-open")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("CTP-13 the page is Help for a visitor and for a signed-in person alike, with no tabs uf:S26.8", () => {
    const member = draw();
    expect(screen.getByRole("heading", { level: 1, name: "Help" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "New request" })).toBeNull();
    expect(screen.queryByRole("navigation", { name: "Help" })).toBeNull();
    member.unmount();
    shell.user = null;
    draw();
    expect(screen.getByRole("heading", { level: 1, name: "Help" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("CTP-14 the answers first: with answers to read the page says to find one by topic and asks Didn't find your answer? after them, with Contact us, a link to the form's own page; the page draws no form uf:S26.9", async () => {
    draw("posting");
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
    expect(screen.getByTestId("contact-page")).toHaveTextContent(
      "Find your answer by topic. If you need more help, contact us.",
    );
    const foot = screen.getByTestId("contact-write-open");
    expect(foot).toHaveTextContent("Contact us");
    expect(foot.tagName).toBe("A");
    expect(foot).toHaveAttribute("href", "/help/contact?topic=posting");
    expect(foot.closest("div")).toHaveTextContent(ASK);
    noForm();
  });

  it("HLP-1 with no topic in the address the page draws the topics from its one read, each with its name and how many answers it holds, a link to its own address; a topic the read does not hold draws the topics uf:S26.1", async () => {
    const { unmount } = draw();
    const topics = await screen.findByRole("navigation", { name: "Help topics" });
    expect(
      within(topics)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Posting an ad2 answers", "/help?topic=posting"],
      ["Staying safe1 answer", "/help?topic=safety"],
      ["My personal data0 answers", "/help?topic=my_data"],
      ["A missing place1 answer", "/help?topic=places"],
    ]);
    expect(screen.getByRole("heading", { name: "Help answers" })).toBeInTheDocument();
    expect(screen.queryByTestId("contact-question")).toBeNull();
    expect(screen.queryByTestId("help-all-topics")).toBeNull();
    expect(service.readHelpPage).toHaveBeenCalledTimes(1);
    unmount();
    // A topic that was switched off, or of another market: the topics, and Contact us told none.
    const gone = draw("gone_topic");
    expect(await screen.findByTestId("help-topics")).toBeInTheDocument();
    expect(screen.queryByTestId("contact-question")).toBeNull();
    expect(screen.getByTestId("contact-write-open")).toHaveAttribute("href", "/help/contact");
    gone.unmount();
    // No market chosen: the read asks for every market's.
    shell.locationCountry = null;
    draw();
    await waitFor(() => expect(service.readHelpPage).toHaveBeenLastCalledWith("en", null));
  });

  it("HLP-2 a topic in the address opens its answers in place with All topics back to the topics; an answer's one button is a link to a page of ours, or to Contact us with what its step says and the answer itself; no button without words uf:S26.2", async () => {
    const { unmount } = draw("posting");
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
    expect(screen.getByTestId("help-all-topics")).toHaveAttribute("href", "/help");
    expect(screen.getByTestId("help-all-topics")).toHaveTextContent("All topics");
    const steps = screen.getAllByTestId("contact-answer-step");
    expect(steps).toHaveLength(1);
    expect(steps[0]).toHaveAttribute("href", "/post");
    expect(steps[0]).toHaveTextContent("Post an ad");
    unmount();
    // A step to the form: a link to the form's page, on the step's kind and topic, told the answer.
    draw("safety");
    const step = await screen.findByRole("link", { name: "Tell us" });
    expect(step).toHaveAttribute("lang", "am");
    expect(step).toHaveAttribute(
      "href",
      "/help/contact?about=privacy&topic=my_data&question=report_ad",
    );
    noForm();
  });

  it("HLP-4 Contact us at the foot is for anything else: it carries the open topic, and no question of the answers opened in it uf:S26.9", async () => {
    draw("posting");
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
    const foot = () => screen.getByTestId("contact-write-open").getAttribute("href");
    expect(foot()).toBe("/help/contact?topic=posting");
    for (const item of screen.getAllByTestId("contact-question")) open(item);
    expect(foot()).toBe("/help/contact?topic=posting");
    // All topics: nothing is told.
    go(undefined);
    expect(await screen.findByTestId("help-topics")).toBeInTheDocument();
    expect(foot()).toBe("/help/contact");
  });

  it("HLP-6 the search reads the page's own answers and makes no call: a found answer names its topic and opens in it; nothing found says so and offers Contact us with the words typed as the subject uf:S26.6", async () => {
    draw();
    const box = await screen.findByRole("searchbox", { name: "Search Help answers" });
    type(box, "report");
    const found = await screen.findByTestId("help-found-report_ad");
    expect(found).toHaveTextContent("How do I report an ad?");
    expect(found).toHaveTextContent("Staying safe");
    expect(screen.queryByTestId("help-topics")).toBeNull();
    // Found answers have no Contact us of their own: it comes after an answer was read.
    expect(screen.queryByTestId("contact-write-open")).toBeNull();
    fireEvent.click(found);
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(1));
    expect(screen.getByRole("heading", { name: "Staying safe" })).toBeInTheDocument();
    expect(screen.getByTestId("contact-question").querySelector("details")?.open).toBe(true);
    expect(box).toHaveValue("");
    // It is marked, as a link's answer is, and its own Contact us names it.
    expect(screen.getByTestId("contact-question")).toHaveAttribute("data-marked", "true");
    expect(hrefs("contact-answer-ask")).toEqual(["/help/contact?topic=safety&question=report_ad"]);
    type(box, " nothing like this ");
    const none = await screen.findByTestId("help-search-none");
    expect(none).toHaveTextContent("No answer found.");
    expect(none).not.toHaveTextContent(ASK);
    expect(within(none).getByRole("link", { name: "Contact us" })).toHaveAttribute(
      "href",
      "/help/contact?s=nothing+like+this",
    );
    expect(screen.queryByTestId("contact-write-open")).toBeNull();
    noForm();
    expect(service.readHelpPage).toHaveBeenCalledTimes(1);
  });

  it("HLP-7 the page never draws the form itself: not while the answers load, not with topics, a topic, a topic with no answer or a search uf:S26.9", async () => {
    let release: (value: unknown) => void = () => undefined;
    service.readHelpPage.mockReturnValueOnce(
      new Promise((resolve) => {
        release = resolve;
      }),
    );
    const loading = draw("my_data");
    expect(screen.getByTestId("contact-questions-loading")).toBeInTheDocument();
    // Nothing was read yet, so nothing was missed: no question is asked while it loads.
    expect(screen.queryByTestId("contact-write-open")).toBeNull();
    noForm();
    release(TOPICS);
    // A topic with no answer: its name, the way back, and Contact us told the topic.
    expect(await screen.findByRole("heading", { name: "My personal data" })).toBeInTheDocument();
    expect(screen.queryByTestId("contact-question")).toBeNull();
    expect(screen.getByTestId("contact-write-open")).toHaveAttribute(
      "href",
      "/help/contact?topic=my_data",
    );
    noForm();
    loading.unmount();
    draw();
    await screen.findByTestId("help-topics");
    noForm();
    type(screen.getByRole("searchbox", { name: "Search Help answers" }), "free");
    await screen.findByTestId("help-search-results");
    noForm();
  });

  it("HLP-8 the page is Help for every reader, with no tabs; the block is named Help answers, and a topic's block by the topic uf:S26.8", async () => {
    const member = draw();
    expect(screen.getByRole("heading", { level: 1, name: "Help" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Help answers" })).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).toBeNull();
    member.unmount();
    shell.user = null;
    draw("safety");
    expect(screen.getByRole("heading", { level: 1, name: "Help" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Staying safe" })).toBeInTheDocument();
  });

  it("HLP-9 My requests is no row among the topics: for a signed-in person one line at the foot, after Contact us, leads to the requests; a visitor has none, and nobody has it while the session is read uf:S26.11", async () => {
    const member = draw();
    const topics = await screen.findByTestId("help-topics");
    const box = screen.getByRole("searchbox", { name: "Search Help answers" });
    const after = (first: Element, second: Element) =>
      Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
    const line = () => screen.getByRole("link", { name: "See My requests" });
    expect(line()).toHaveAttribute("href", "/account/requests");
    expect(line().closest("p")).toHaveTextContent("Already wrote to us?");
    expect(topics).not.toHaveTextContent("My requests");
    expect(after(box, topics)).toBe(true);
    expect(after(topics, screen.getByTestId("contact-write-open"))).toBe(true);
    expect(after(screen.getByTestId("contact-write-open"), line())).toBe(true);
    // It stays with an open topic, in the same place.
    go("posting");
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
    expect(after(screen.getByTestId("contact-write-open"), line())).toBe(true);
    member.unmount();
    shell.user = null;
    const visitor = draw();
    await screen.findByTestId("help-topics");
    expect(screen.queryByTestId("help-my-requests")).toBeNull();
    visitor.unmount();
    // The session is still being read: the line waits, for a person who turns out signed in too.
    shell.user = { id: "u1" };
    shell.authLoading = true;
    draw();
    await screen.findByTestId("help-topics");
    expect(screen.queryByTestId("help-my-requests")).toBeNull();
  });
  it("HLP-12 a link to one answer (?question=) opens it in its topic, marked and brought into view, and no other; a topic pressed after it marks nothing; an answer the read does not hold draws the topics uf:S26.12", async () => {
    const seen: Element[] = [];
    const before = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (this: Element) {
      seen.push(this);
    };
    try {
      const first = draw(undefined, "is_it_free");
      await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
      expect(screen.getByRole("heading", { name: "Posting an ad" })).toBeInTheDocument();
      const [how, free] = screen.getAllByTestId("contact-question") as [HTMLElement, HTMLElement];
      expect(free).toHaveAttribute("data-marked", "true");
      expect(free.querySelector("details")?.open).toBe(true);
      await waitFor(() => expect(seen).toEqual([free]));
      expect(how).not.toHaveAttribute("data-marked");
      expect(how.querySelector("details")?.open).toBe(false);
      first.unmount();

      // The same topic by its own address: nothing is marked.
      const plain = draw("posting");
      await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
      for (const item of screen.getAllByTestId("contact-question"))
        expect(item).not.toHaveAttribute("data-marked");
      expect(seen).toHaveLength(1);
      plain.unmount();

      draw(undefined, "switched_off");
      expect(await screen.findByTestId("help-topics")).toBeInTheDocument();
      expect(screen.queryByTestId("contact-question")).toBeNull();
    } finally {
      Element.prototype.scrollIntoView = before;
    }
  });

  it("HLP-10 Contact us stands in four places and each carries what the person did: at the foot of the topics, at the foot of an open topic, under every opened answer, and with No answer found.; the search box's words ride as the subject uf:S26.9", async () => {
    draw();
    await screen.findByTestId("help-topics");
    // (a) the foot of the topics
    expect(hrefs("contact-write-open")).toEqual(["/help/contact"]);
    expect(screen.getByTestId("contact-questions")).toHaveTextContent(ASK);
    // (b) the foot of an open topic, and (c) under every answer of it, each told that answer
    go("posting");
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
    expect(hrefs("contact-write-open")).toEqual(["/help/contact?topic=posting"]);
    expect(hrefs("contact-answer-ask")).toEqual([
      "/help/contact?topic=posting&question=how_to_post",
      "/help/contact?topic=posting&question=is_it_free",
    ]);
    for (const item of screen.getAllByTestId("contact-question")) {
      const ask = within(item).getByTestId("contact-answer-ask");
      // It is part of the answer that opens, after the answer's own text.
      expect(ask.closest("details")).not.toBeNull();
      expect(ask.closest("summary")).toBeNull();
      expect(
        within(item).getByTestId("contact-answer").compareDocumentPosition(ask) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      // It is a link about this question; the button with the line is the foot's alone.
      expect(ask).toHaveTextContent("Ask about this");
      expect(ask.closest("details")).not.toHaveTextContent(ASK);
    }
    // One letter is no search: it rides as the subject from each place of the open topic.
    const box = screen.getByRole("searchbox", { name: "Search Help answers" });
    type(box, "x");
    expect(hrefs("contact-write-open")).toEqual(["/help/contact?topic=posting&s=x"]);
    expect(hrefs("contact-answer-ask")[0]).toBe(
      "/help/contact?topic=posting&question=how_to_post&s=x",
    );
    // (d) with No answer found.
    type(box, "zebra crossing");
    expect(hrefs("help-search-contact")).toEqual(["/help/contact?s=zebra+crossing"]);
  });

  it("HLP-11 nothing to read: with no topic at all the line and Contact us stand alone, under no answers' name; a failed read says so with Retry, and the line and Contact us stand under it; neither draws the form uf:S26.9", async () => {
    service.readHelpPage.mockResolvedValue([]);
    const none = draw();
    const lone = await screen.findByTestId("contact-write-open");
    expect(lone).toHaveAttribute("href", "/help/contact");
    expect(screen.getByTestId("contact-questions")).toHaveTextContent(ASK);
    expect(screen.queryByRole("heading", { name: "Help answers" })).toBeNull();
    expect(screen.queryByRole("searchbox")).toBeNull();
    // INC-1759 — with no answers the page never sends the person to them.
    expect(screen.getByTestId("contact-page")).not.toHaveTextContent("Find your answer by topic");
    noForm();
    none.unmount();
    service.readHelpPage.mockReset().mockRejectedValueOnce(readFailed("route 503", 503));
    draw("posting");
    const failed = await screen.findByTestId("contact-questions-failed");
    expect(failed).toHaveTextContent("The Help answers could not be loaded.");
    expect(
      failed.compareDocumentPosition(screen.getByTestId("contact-write-open")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByTestId("contact-questions")).toHaveTextContent(ASK);
    expect(screen.getByTestId("contact-page")).not.toHaveTextContent("Find your answer by topic");
    noForm();
    // Retry reads again, and the answers come.
    service.readHelpPage.mockResolvedValue(TOPICS);
    fireEvent.click(within(failed).getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
    expect(service.readHelpPage).toHaveBeenCalledTimes(2);
  });
});
