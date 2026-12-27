import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx2 part 2b — the Contact page (S26.1 to S26.6): the real page, common questions, form,
 * composer, choice, step and refusal family; the service's calls, the shell's session, the
 * markets' read and the router are the seams.
 */
const service = vi.hoisted(() => ({
  readHelpPage: vi.fn(),
  openCase: vi.fn(),
  sendContact: vi.fn(),
}));
const shell = vi.hoisted(() => ({
  user: null as { id: string } | null,
  authLoading: false,
  locationCountry: "KE" as string | null,
}));
/** The router's seam: the address the page asked for, drawn again with its topic. */
const router = vi.hoisted(() => ({ go: (_topic: string | undefined): void => undefined }));
const markets = vi.hoisted(() => ({
  markets: [
    {
      code: "ET",
      nameEn: "Scratchland",
      anchorSlug: null,
      anchorId: null,
      displayOrder: 1,
      currency: null,
    },
  ],
  isLoading: false,
  failed: false,
  failure: null as unknown,
  retry: vi.fn(),
}));
const ids = vi.hoisted(() => ({ n: 0 }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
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
vi.mock("@/features/messages/messages-service", async (original) => ({
  ...(await original<typeof import("@/features/messages/messages-service")>()),
  newClientId: () => `client-${(ids.n += 1)}`,
}));
vi.mock("@/components/shell-context", () => ({ useShell: () => shell }));
vi.mock("@/components/shell/location-data", () => ({ useOpenMarkets: () => markets }));
vi.mock("@/components/shell/page-guide", () => ({ PageGuide: () => null }));
vi.mock("@/components/shell/sign-in-link", () => ({
  SignInLink: ({ children, ...rest }: { children: ReactNode }) => (
    <a href="/auth" {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    search,
    children,
    ...rest
  }: {
    to: string;
    search?: { topic?: string };
    children: ReactNode;
  }) => (
    <a href={search?.topic === undefined ? to : `${to}?topic=${search.topic}`} {...rest}>
      {children}
    </a>
  ),
  useNavigate: () => (to: { search?: { topic?: string } }) => router.go(to.search?.topic),
}));

import { ContactPage } from "./contact-page";
import type { ContactAbout } from "@/lib/contact-search";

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
const NONE = { topic: null, question: null };
const refused = (code: string, status = 400) => readFailed(code, status);

/** The page at an address; the router's seam draws it again when the page asks for a topic. */
function Host({ about, first }: { about: ContactAbout | undefined; first: string | undefined }) {
  const [topic, setTopic] = useState(first);
  router.go = setTopic;
  return <ContactPage about={about} topic={topic} />;
}
function draw(about?: ContactAbout, topic?: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <Host about={about} first={topic} />
    </QueryClientProvider>,
  );
}
const type = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } });
const subject = () => screen.getByRole("textbox", { name: "Subject" });
const message = () => screen.getByRole("textbox", { name: "Your message" });
const address = () => screen.getByRole("textbox", { name: "Your e-mail address" });
/** With answers to read, the form comes on a press. */
const openForm = async () =>
  fireEvent.click(await screen.findByRole("button", { name: "Contact us" }));
const send = () => fireEvent.click(screen.getByRole("button", { name: "Send" }));
/** Fills the boxes every road asks for. */
function write(words = "Scratch message") {
  type(subject(), "Scratch subject");
  type(message(), words);
}

beforeEach(() => {
  ids.n = 0;
  shell.user = { id: "u1" };
  shell.authLoading = false;
  shell.locationCountry = "KE";
  markets.failed = false;
  markets.isLoading = false;
  service.readHelpPage.mockReset().mockResolvedValue(TOPICS);
  service.openCase.mockReset().mockResolvedValue("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01");
  service.sendContact.mockReset().mockResolvedValue("sent");
});

describe("the Help page (lovable-lx2 part 2b; lovable-lx6, item 1)", () => {
  it("CTP-1 a topic's answers come first, in the reader's language, each opening in place with its answer as plain text; with no topic the block is not drawn uf:S26.1", async () => {
    const { unmount } = draw(undefined, "posting");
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
    // The block is before the form in the page's order.
    expect(
      block.compareDocumentPosition(screen.getByTestId("contact-write")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    unmount();
    service.readHelpPage.mockResolvedValue([]);
    draw();
    await waitFor(() => expect(screen.queryByTestId("contact-questions")).toBeNull());
    expect(screen.getByRole("heading", { name: "Contact us" })).toBeInTheDocument();
  });

  it("CTP-2 a failed read of the questions draws its line with Retry, and the form under it stays usable uf:S26.1", async () => {
    service.readHelpPage.mockRejectedValueOnce(readFailed("route 503", 503));
    draw();
    const failed = await screen.findByTestId("contact-questions-failed");
    expect(failed).toHaveTextContent("The Help answers could not be loaded.");
    write();
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledTimes(1);
  });

  it("CTP-3 signed in: what it is about, a question or a problem chosen at first; the subject and the message go to case_open with one client id, and no address is asked uf:S26.3 uf:S26.4", async () => {
    draw();
    await openForm();
    const about = await screen.findByTestId("contact-about");
    expect(within(about).getByText("What is it about?")).toBeInTheDocument();
    expect(within(about).getByRole("radio", { name: "A question or a problem" })).toBeChecked();
    expect(within(about).getByRole("radio", { name: "My personal data" })).not.toBeChecked();
    expect(within(about).getByRole("radio", { name: "A place is missing" })).not.toBeChecked();
    expect(screen.queryByRole("textbox", { name: "Your e-mail address" })).toBeNull();
    expect(screen.queryByTestId("contact-have-account")).toBeNull();
    fireEvent.click(within(about).getByRole("radio", { name: "My personal data" }));
    write();
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith({
      kind: "privacy",
      subject: "Scratch subject",
      text: "Scratch message",
      client: "client-1",
      facts: null,
      reference: NONE,
    });
    expect(service.sendContact).not.toHaveBeenCalled();
  });

  it("CTP-4 the address names the kind: ?about=privacy and ?about=place start on their choice uf:S26.3", async () => {
    const { unmount } = draw("privacy");
    expect(await screen.findByRole("radio", { name: "My personal data" })).toBeChecked();
    unmount();
    draw("place");
    expect(await screen.findByRole("radio", { name: "A place is missing" })).toBeChecked();
  });

  it("CTP-5 a place is missing: a country from the site's list and the place's name, each refused in its own box before any call, then sent as the request's facts uf:S26.3", async () => {
    draw("place");
    await screen.findByTestId("contact-about");
    write();
    send();
    expect(await screen.findByTestId("contact-country-refused")).toHaveTextContent(
      "Choose a country.",
    );
    expect(screen.getByTestId("contact-place-refused")).toHaveTextContent(
      "Write the place's name, up to 120 characters.",
    );
    expect(screen.getByRole("textbox", { name: "The place's name" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(service.openCase).not.toHaveBeenCalled();
    expect(message()).toHaveValue("Scratch message");
    fireEvent.click(within(screen.getByTestId("contact-country")).getByRole("combobox"));
    fireEvent.click(await screen.findByRole("option", { name: "Scratchland" }));
    type(screen.getByRole("textbox", { name: "The place's name" }), " Scratch town ");
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith({
      kind: "place",
      subject: "Scratch subject",
      text: "Scratch message",
      client: "client-1",
      facts: { country: "ET", place: "Scratch town" },
      reference: NONE,
    });
  });

  it("CTP-6 sent: the page says the answer comes in My requests, with Open my requests uf:S26.4", async () => {
    draw();
    await openForm();
    await screen.findByTestId("contact-about");
    write();
    send();
    const sent = await screen.findByTestId("contact-sent");
    expect(sent).toHaveTextContent("Your request was sent. We answer in My requests.");
    expect(within(sent).getByRole("link", { name: "Open my requests" })).toHaveAttribute(
      "href",
      "/account/requests",
    );
    expect(screen.queryByTestId("message-composer")).toBeNull();
  });

  it("CTP-7 signed out: the subject, the message and the address go to the contact route in the page's language, and `sent` says a link went to the address; the line for people with an account leads to sign-in uf:S26.4", async () => {
    shell.user = null;
    draw();
    await openForm();
    await screen.findByTestId("contact-form");
    expect(screen.queryByTestId("contact-about")).toBeNull();
    expect(screen.getByTestId("contact-have-account")).toHaveTextContent(
      "Have an account? Sign in, and read our answers there.",
    );
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/auth");
    write();
    type(address(), " Scratch@Example.com ");
    send();
    expect(await screen.findByTestId("contact-mail-sent")).toHaveTextContent(
      "We sent a link to Scratch@Example.com. Open it, so that we can answer you.",
    );
    expect(service.sendContact).toHaveBeenCalledWith({
      subject: "Scratch subject",
      text: "Scratch message",
      email: "Scratch@Example.com",
      language: "en",
      client: "client-1",
      reference: NONE,
    });
    expect(service.openCase).not.toHaveBeenCalled();
  });

  it("CTP-8 signed out, `notSent`: the message is kept in the box with its sentence, and Try again sends the same letter under the same client id uf:S26.4", async () => {
    shell.user = null;
    service.sendContact.mockResolvedValueOnce("notSent").mockResolvedValueOnce("sent");
    draw();
    await openForm();
    await screen.findByTestId("contact-form");
    write();
    type(address(), "scratch@example.com");
    send();
    const failed = await screen.findByTestId("message-send-failed");
    expect(failed).toHaveTextContent(
      "We kept your message, but the link could not be sent. Try again.",
    );
    expect(message()).toHaveValue("Scratch message");
    expect(subject()).toHaveValue("Scratch subject");
    fireEvent.click(within(failed).getByRole("button", { name: "Try again" }));
    await screen.findByTestId("contact-mail-sent");
    const clients = service.sendContact.mock.calls.map(
      ([letter]) => (letter as { client: string }).client,
    );
    expect(clients).toEqual(["client-1", "client-1"]);
  });

  it("CTP-9 each box says its own refusal before any call, the box is marked, and every word stays uf:S26.5", async () => {
    shell.user = null;
    draw();
    await openForm();
    await screen.findByTestId("contact-form");
    type(message(), "Scratch message");
    type(address(), "not an address");
    send();
    expect(await screen.findByTestId("contact-subject-refused")).toHaveTextContent(
      "Write a subject of up to 120 characters.",
    );
    expect(screen.getByTestId("contact-email-refused")).toHaveTextContent(
      "Write the e-mail address we can answer you at.",
    );
    expect(subject()).toHaveAttribute("aria-invalid", "true");
    expect(address()).toHaveAttribute("aria-invalid", "true");
    expect(service.sendContact).not.toHaveBeenCalled();
    expect(message()).toHaveValue("Scratch message");
    expect(address()).toHaveValue("not an address");
    // A message over the limit is the box's own refusal, and Send stays closed.
    type(message(), "x".repeat(4001));
    expect(screen.getByTestId("message-too-long")).toHaveTextContent(
      "Write a message of up to 4,000 characters.",
    );
    expect(message()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("CTP-10 a refused send keeps the words with its sentence and one next step: the door's bad value is mended in the box, the spent dial says when, any other failure offers Try again with the same client id; a changed letter is another one uf:S26.5", async () => {
    service.openCase
      .mockRejectedValueOnce(refused("badValue:subject"))
      .mockRejectedValueOnce(
        refused(`rateLimited:${new Date(Date.now() + 3_600_000).toISOString()}`, 429),
      )
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01");
    draw();
    await openForm();
    await screen.findByTestId("contact-about");
    write();
    send();
    let failed = await screen.findByTestId("message-send-failed");
    expect(failed).toHaveTextContent(
      "Something you wrote was not accepted. Check it and send it again.",
    );
    expect(within(failed).queryByRole("button")).toBeNull();
    expect(message()).toHaveValue("Scratch message");

    send();
    await waitFor(() => expect(service.openCase).toHaveBeenCalledTimes(2));
    failed = await screen.findByTestId("message-send-failed");
    await waitFor(() => expect(failed).toHaveTextContent("Too many tries in a short time."));
    expect(failed.textContent).not.toContain("{when}");
    expect(failed).not.toHaveTextContent("Try again in a little while.");
    expect(message()).toHaveValue("Scratch message");

    send();
    await waitFor(() => expect(service.openCase).toHaveBeenCalledTimes(3));
    failed = await screen.findByTestId("message-send-failed");
    await waitFor(() =>
      expect(within(failed).getByRole("button", { name: "Try again" })).toBeEnabled(),
    );
    expect(failed).toHaveTextContent("Your message could not be sent.");
    type(message(), "Scratch message, corrected");
    fireEvent.click(within(failed).getByRole("button", { name: "Try again" }));
    await screen.findByTestId("contact-sent");
    const clients = service.openCase.mock.calls.map(
      ([letter]) => (letter as { client: string }).client,
    );
    // The same letter three times under one id; the corrected one under its own.
    expect(clients).toEqual(["client-1", "client-1", "client-1", "client-2"]);
  });

  it("CTP-11 a double tap sends once uf:S26.5", async () => {
    let release: (value: string) => void = () => undefined;
    service.openCase.mockReturnValue(
      new Promise<string>((resolve) => {
        release = resolve;
      }),
    );
    draw();
    await openForm();
    await screen.findByTestId("contact-about");
    write();
    const form = screen.getByTestId("message-composer");
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(service.openCase).toHaveBeenCalledTimes(1);
    release("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01");
    await screen.findByTestId("contact-sent");
  });

  it("CTP-12 while the session is being read the form waits, and it draws nothing of either road uf:S26.4", async () => {
    shell.authLoading = true;
    draw();
    await openForm();
    expect(screen.getByTestId("contact-form-loading")).toBeInTheDocument();
    expect(screen.queryByTestId("contact-form")).toBeNull();
  });

  it("CTP-13 the page is Help for a visitor and New request for a signed-in person, with no tabs uf:S26.8", () => {
    const member = draw();
    expect(screen.getByRole("heading", { level: 1, name: "New request" })).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Help" })).toBeNull();
    member.unmount();
    shell.user = null;
    draw();
    expect(screen.getByRole("heading", { level: 1, name: "Help" })).toBeInTheDocument();
  });

  it("CTP-14 the answers first: the form opens on Contact us; with no topic, a topic with no answer, a failed read or a link that says what to write about it is open at once uf:S26.9", async () => {
    const { unmount } = draw(undefined, "posting");
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
    expect(screen.getByTestId("contact-write")).toHaveTextContent("Didn't find your answer?");
    expect(screen.getByTestId("contact-page")).toHaveTextContent(
      "Find your answer by topic. If you need more help, contact us.",
    );
    expect(screen.queryByTestId("contact-form")).toBeNull();
    await openForm();
    expect(await screen.findByTestId("contact-form")).toBeInTheDocument();
    unmount();
    const about = draw("privacy");
    expect(screen.getByTestId("contact-form")).toBeInTheDocument();
    about.unmount();
    // A topic with no answer has nothing to read: a person writes from it at once.
    const empty = draw(undefined, "my_data");
    expect(await screen.findByTestId("contact-topic")).toHaveTextContent("My personal data");
    expect(screen.getByTestId("contact-form")).toBeInTheDocument();
    empty.unmount();
    // INC-1759 — with no answers, or a failed read of them, the page never sends the person to them.
    service.readHelpPage.mockResolvedValue([]);
    const none = draw();
    expect(await screen.findByTestId("contact-form")).toBeInTheDocument();
    expect(screen.getByTestId("contact-page")).toHaveTextContent("Contact us and we answer you.");
    expect(screen.getByTestId("contact-page")).not.toHaveTextContent("Find your answer by topic");
    none.unmount();
    service.readHelpPage.mockRejectedValue(new Error("scratch: the answers did not load"));
    draw();
    expect(await screen.findByText("Contact us and we answer you.")).toBeInTheDocument();
  });

  it("CTP-15 a link to another site is refused in its box before Send, in the subject, the message and the place's name; a page of ours passes (DEC-739) uf:S26.10", async () => {
    draw("place");
    await screen.findByTestId("contact-form");
    write("Please look at example.com/offer");
    const sentence = "Links to other sites can't be sent. Take the link out and send again.";
    expect(screen.getByTestId("message-too-long")).toHaveTextContent(sentence);
    expect(message()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    type(message(), "Please look at ethio.com/ad/1");
    expect(screen.queryByTestId("message-too-long")).toBeNull();
    type(subject(), "See www.example.org");
    type(screen.getByRole("textbox", { name: "The place's name" }), "t.me/scratch");
    expect(screen.getByTestId("contact-subject-refused")).toHaveTextContent(sentence);
    expect(screen.getByTestId("contact-place-refused")).toHaveTextContent(sentence);
    send();
    expect(service.openCase).not.toHaveBeenCalled();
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
    // A topic that was switched off, or of another market: the topics, and no form told it.
    draw(undefined, "gone_topic");
    expect(await screen.findByTestId("help-topics")).toBeInTheDocument();
    expect(screen.queryByTestId("contact-question")).toBeNull();
    // No market chosen: the read asks for every market's.
    shell.locationCountry = null;
    draw();
    await waitFor(() => expect(service.readHelpPage).toHaveBeenLastCalledWith("en", null));
  });

  it("HLP-2 a topic in the address opens its answers in place with All topics back to the topics; an answer's one button is a link to a page of ours, or opens the form in place with what its step says; no button without words uf:S26.2 uf:S26.9", async () => {
    const { unmount } = draw(undefined, "posting");
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
    expect(screen.getByTestId("help-all-topics")).toHaveAttribute("href", "/help");
    expect(screen.getByTestId("help-all-topics")).toHaveTextContent("All topics");
    const steps = screen.getAllByTestId("contact-answer-step");
    expect(steps).toHaveLength(1);
    expect(steps[0]).toHaveAttribute("href", "/post");
    expect(steps[0]).toHaveTextContent("Post an ad");
    expect(screen.getByTestId("contact-write")).toHaveTextContent("Didn't find your answer?");
    expect(screen.getByRole("button", { name: "Contact us" })).toBeInTheDocument();
    unmount();
    // A step to the form: it opens in place, on the step's topic and kind, told the answer.
    draw(undefined, "safety");
    const step = await screen.findByRole("button", { name: "Tell us" });
    expect(step).toHaveAttribute("lang", "am");
    expect(screen.queryByTestId("contact-form")).toBeNull();
    fireEvent.click(step);
    expect(await screen.findByTestId("contact-topic")).toHaveTextContent("My personal data");
    expect(screen.queryByTestId("contact-about")).toBeNull();
    write();
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith({
      kind: "privacy",
      subject: "Scratch subject",
      text: "Scratch message",
      client: "client-1",
      facts: null,
      reference: { topic: "my_data", question: null },
    });
  });

  it("HLP-3 the topic says what a signed-in person's request is about, so the choice is not asked: a personal-data topic, and a missing-place topic with its country and name; Change opens the topics and every typed word stays uf:S26.3", async () => {
    draw(undefined, "places");
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(1));
    // The answer opened last travels with the request.
    const details = screen.getByTestId("contact-question").querySelector("details");
    if (details === null) throw new Error("the answer draws no details");
    details.open = true;
    fireEvent(details, new Event("toggle"));
    await openForm();
    expect(await screen.findByTestId("contact-topic")).toHaveTextContent("A missing place");
    expect(screen.queryByTestId("contact-about")).toBeNull();
    expect(screen.getByRole("textbox", { name: "The place's name" })).toBeInTheDocument();
    write("Typed before the change");
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    expect(await screen.findByTestId("help-topics")).toBeInTheDocument();
    expect(screen.queryByTestId("contact-topic")).toBeNull();
    expect(subject()).toHaveValue("Scratch subject");
    expect(message()).toHaveValue("Typed before the change");
    // With no topic the choice is asked again, as before.
    expect(screen.getByTestId("contact-about")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("help-topic-my_data"));
    router.go("my_data");
    expect(await screen.findByTestId("contact-topic")).toHaveTextContent("My personal data");
    expect(message()).toHaveValue("Typed before the change");
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith({
      kind: "privacy",
      subject: "Scratch subject",
      text: "Typed before the change",
      client: "client-1",
      facts: null,
      reference: { topic: "my_data", question: null },
    });
  });

  it("HLP-4 Contact us is told the open topic and the answer opened last: a signed-in person's request through case_open, a visitor's through the contact route, with no kind and no place asked of a visitor uf:S26.4", async () => {
    const member = draw(undefined, "posting");
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(2));
    for (const item of screen.getAllByTestId("contact-question")) {
      const details = item.querySelector("details");
      if (details === null) throw new Error("the answer draws no details");
      details.open = true;
      fireEvent(details, new Event("toggle"));
    }
    await openForm();
    await screen.findByTestId("contact-form");
    write();
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith({
      kind: "help",
      subject: "Scratch subject",
      text: "Scratch message",
      client: "client-1",
      facts: null,
      reference: { topic: "posting", question: "is_it_free" },
    });
    member.unmount();
    shell.user = null;
    draw(undefined, "places");
    await openForm();
    await screen.findByTestId("contact-form");
    expect(screen.getByTestId("contact-topic")).toHaveTextContent("A missing place");
    expect(screen.queryByTestId("contact-about")).toBeNull();
    expect(screen.queryByRole("textbox", { name: "The place's name" })).toBeNull();
    expect(screen.queryByTestId("contact-country")).toBeNull();
    write();
    type(address(), "scratch@example.test");
    send();
    await screen.findByTestId("contact-mail-sent");
    expect(service.sendContact).toHaveBeenCalledWith({
      subject: "Scratch subject",
      text: "Scratch message",
      email: "scratch@example.test",
      language: "en",
      client: "client-2",
      reference: { topic: "places", question: null },
    });
  });

  it("HLP-5 a refused send from a topic keeps the words with its sentence; sending it again unchanged keeps the same client id uf:S26.5", async () => {
    service.openCase
      .mockRejectedValueOnce(refused("badValue:topic"))
      .mockResolvedValueOnce("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01");
    draw(undefined, "posting");
    await openForm();
    await screen.findByTestId("contact-form");
    write();
    send();
    const failed = await screen.findByTestId("message-send-failed");
    expect(failed).toHaveTextContent(
      "Something you wrote was not accepted. Check it and send it again.",
    );
    expect(message()).toHaveValue("Scratch message");
    expect(subject()).toHaveValue("Scratch subject");
    expect(service.openCase).toHaveBeenCalledTimes(1);
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledTimes(2);
    expect(
      service.openCase.mock.calls.map(([sent]) => (sent as { client: string }).client),
    ).toEqual(["client-1", "client-1"]);
  });

  it("HLP-6 the search reads the page's own answers and makes no call: a found answer names its topic and opens in it; nothing found says so and offers Contact us uf:S26.6", async () => {
    draw();
    const box = await screen.findByRole("searchbox", { name: "Search Help answers" });
    type(box, "report");
    const found = await screen.findByTestId("help-found-report_ad");
    expect(found).toHaveTextContent("How do I report an ad?");
    expect(found).toHaveTextContent("Staying safe");
    expect(screen.queryByTestId("help-topics")).toBeNull();
    fireEvent.click(found);
    await waitFor(() => expect(screen.getAllByTestId("contact-question")).toHaveLength(1));
    expect(screen.getByRole("heading", { name: "Staying safe" })).toBeInTheDocument();
    expect(screen.getByTestId("contact-question").querySelector("details")?.open).toBe(true);
    expect(box).toHaveValue("");
    type(box, "nothing like this");
    const none = await screen.findByTestId("help-search-none");
    expect(none).toHaveTextContent("No answer found.");
    expect(screen.queryByTestId("contact-form")).toBeNull();
    fireEvent.click(within(none).getByRole("button", { name: "Contact us" }));
    expect(await screen.findByTestId("contact-form")).toBeInTheDocument();
    expect(service.readHelpPage).toHaveBeenCalledTimes(1);
  });

  it("HLP-7 the old address's ?about= opens the form at once on its kind, beside the topics uf:S26.7", async () => {
    draw("privacy");
    expect(await screen.findByRole("radio", { name: "My personal data" })).toBeChecked();
    expect(await screen.findByTestId("help-topics")).toBeInTheDocument();
  });

  it("HLP-8 the page is New request for a signed-in person and Help for a visitor, with no tabs; the block is named Help answers, and a topic's block by the topic uf:S26.8", async () => {
    const member = draw();
    expect(screen.getByRole("heading", { level: 1, name: "New request" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Help answers" })).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).toBeNull();
    member.unmount();
    shell.user = null;
    draw(undefined, "safety");
    expect(screen.getByRole("heading", { level: 1, name: "Help" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Staying safe" })).toBeInTheDocument();
  });
});
