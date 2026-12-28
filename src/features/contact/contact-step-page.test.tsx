import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import type { ContactAbout } from "@/lib/contact-search";
import { HELP_PLACES } from "@/lib/help-places";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx8 (DEC-747) — "Contact us", the step after Help's answers (S30): the real page, form,
 * composer, choice, suggestions, step and refusal family; the service's calls, the shell's
 * session, the markets' read and the router are the seams. The form's tests of lovable-lx2 part 2b
 * and lovable-lx6 moved here with the form, under their own ids.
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
const router = vi.hoisted(() => ({ navigate: vi.fn() }));
const words = vi.hoisted(() => ({ language: "en" }));
const phone = vi.hoisted(() => ({ on: false }));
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
  // The page's language, then English: a language with no words of its own reads the English.
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) =>
        (words.language === "am" ? ownValue(am, key) : undefined) ?? ownValue(en, key),
      words.language,
    ),
    language: words.language,
    entities: { lang: words.language, map: {} },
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
    <a href="/auth?return=here" {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => phone.on }));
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
  useNavigate: () => router.navigate,
}));

import { clearDraft } from "./contact-draft";
import { ContactStepPage } from "./contact-step-page";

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
const CASE = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01";
const refused = (code: string, status = 400) => readFailed(code, status);

type Address = { about?: ContactAbout; topic?: string; question?: string; s?: string };
function draw(address: Address = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ContactStepPage {...address} />
    </QueryClientProvider>,
  );
}
const type = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } });
const subject = () => screen.getByRole("textbox", { name: "Subject" });
const message = () => screen.getByRole("textbox", { name: "Your message" });
const address = () => screen.getByRole("textbox", { name: "Your e-mail address" });
const send = () => fireEvent.click(screen.getByRole("button", { name: "Send" }));
/** A visitor's way to the form. */
const cannotSignIn = () => fireEvent.click(screen.getByRole("button", { name: "Can't sign in?" }));
/** Fills the boxes every road asks for. */
function write(text = "Scratch message") {
  type(subject(), "Scratch subject");
  type(message(), text);
}
/** Opens an answer as a press does: the element opens and says so. */
function open(item: HTMLElement) {
  const details = item.querySelector("details");
  if (details === null) throw new Error("the answer draws no details");
  details.open = true;
  fireEvent(details, new Event("toggle"));
}

beforeEach(() => {
  ids.n = 0;
  clearDraft();
  words.language = "en";
  phone.on = false;
  shell.user = { id: "u1" };
  shell.authLoading = false;
  shell.locationCountry = "KE";
  markets.failed = false;
  markets.isLoading = false;
  router.navigate.mockReset();
  service.readHelpPage.mockReset().mockResolvedValue(TOPICS);
  service.openCase.mockReset().mockResolvedValue(CASE);
  service.sendContact.mockReset().mockResolvedValue("sent");
});

describe("Contact us, the step after Help's answers (lovable-lx8)", () => {
  it("HCS-1 above the form: the page's name, Back to Help, which opens Help at the topic the person came from, then that topic's name with Change, which opens the topics uf:S30.1", async () => {
    const { unmount } = draw({ topic: "posting" });
    expect(screen.getByRole("heading", { level: 1, name: "Contact us" })).toBeInTheDocument();
    const topic = await screen.findByTestId("contact-topic");
    expect(topic).toHaveTextContent("Posting an ad");
    const back = screen.getByRole("link", { name: "Back to Help" });
    expect(back).toHaveAttribute("href", "/help?topic=posting");
    expect(back.compareDocumentPosition(topic) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      topic.compareDocumentPosition(subject()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    fireEvent.click(within(topic).getByRole("button", { name: "Change" }));
    expect(router.navigate.mock.calls).toEqual([[{ to: "/help" }]]);
    unmount();
    // With no topic there is none to name or change, and Back opens Help's topics.
    draw();
    await screen.findByTestId("contact-form");
    expect(screen.queryByTestId("contact-topic")).toBeNull();
    expect(screen.getByRole("link", { name: "Back to Help" })).toHaveAttribute("href", "/help");
    expect(service.readHelpPage).toHaveBeenCalledWith("en", "KE");
  });

  it("HCS-2 signed in, with nothing typed: the one form with empty boxes, no address asked, no suggestions; the subject starts with the words the address carries, and under Send stands We answer you in My requests. uf:S30.2", async () => {
    const empty = draw();
    const form = await screen.findByTestId("contact-form");
    expect(form).toHaveAttribute("data-viewer", "signedIn");
    expect(subject()).toHaveValue("");
    expect(message()).toHaveValue("");
    expect(screen.queryByRole("textbox", { name: "Your e-mail address" })).toBeNull();
    expect(screen.queryByTestId("contact-suggestions")).toBeNull();
    expect(screen.queryByTestId("contact-sign-in-card")).toBeNull();
    const line = screen.getByTestId("contact-answer-in");
    expect(line).toHaveTextContent("We answer you in My requests.");
    expect(
      screen.getByRole("button", { name: "Send" }).compareDocumentPosition(line) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    empty.unmount();
    draw({ s: "lost parcel" });
    await screen.findByTestId("contact-form");
    expect(subject()).toHaveValue("lost parcel");
    type(message(), "Scratch message");
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith(
      expect.objectContaining({ subject: "lost parcel", text: "Scratch message" }),
    );
  });

  it("HCS-3 the subject's and the message's words together are read against Help's answers, with no call for a key press: words no answer holds draw no box uf:S30.3", async () => {
    draw();
    await screen.findByTestId("contact-form");
    await waitFor(() => expect(service.readHelpPage).toHaveBeenCalledTimes(1));
    write("Scratch words that stand in no answer");
    expect(screen.queryByTestId("contact-suggestions")).toBeNull();
    expect(service.readHelpPage).toHaveBeenCalledTimes(1);
    expect(service.openCase).not.toHaveBeenCalled();
  });

  it("HCS-4 one answer fits: the box These may answer it stands under the subject box with that question, closed, found by the message's words as by the subject's uf:S30.3", async () => {
    draw();
    await screen.findByTestId("contact-form");
    type(subject(), "Scratch subject");
    type(message(), "I want to report something");
    const box = await screen.findByTestId("contact-suggestions");
    expect(within(box).getByRole("heading", { name: "These may answer it" })).toBeInTheDocument();
    const items = within(box).getAllByTestId("contact-suggestion");
    expect(items.map((item) => item.querySelector("summary")?.textContent)).toEqual([
      "How do I report an ad?",
    ]);
    expect(items[0]?.querySelector("details")?.open).toBe(false);
    expect(subject().compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(box.compareDocumentPosition(message()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The subject's words find it too, and without them the box goes.
    type(message(), "");
    expect(screen.queryByTestId("contact-suggestions")).toBeNull();
    type(subject(), "report");
    expect(await screen.findByTestId("contact-suggestions")).toBeInTheDocument();
  });

  it("HCS-5 more than three answers fit: three are named, the best first uf:S30.3", async () => {
    const one = (key: string, question: string, answer: string) => ({
      key,
      language: "en",
      question,
      answer,
      step: null,
      button: null,
    });
    const other = (n: number) => one(`other_${n}`, `Something else ${n}`, "Nothing of it.");
    const fits = (n: number) => one(`fits_${n}`, `A thing ${n}`, "About a refund of a ticket.");
    service.readHelpPage.mockResolvedValue([
      {
        key: "all",
        kind: "help",
        name: "All",
        answers: [
          fits(1),
          other(1),
          fits(2),
          other(2),
          fits(3),
          other(3),
          one("best", "The refund of a ticket", "Ask us."),
          other(4),
        ],
      },
    ]);
    draw();
    await screen.findByTestId("contact-form");
    type(subject(), "Refund");
    type(message(), "My ticket was not used.");
    const box = await screen.findByTestId("contact-suggestions");
    expect(
      within(box)
        .getAllByTestId("contact-suggestion")
        .map((item) => item.querySelector("summary")?.textContent),
    ).toEqual(["The refund of a ticket", "A thing 1", "A thing 2"]);
  });

  it("HCS-6 pressing a suggested question opens its answer in place, inside the box, with its own button, and every typed word stays; it stays there while the person writes on; for a request that names no question it is the request's answer when it is of its topic, and it never takes the place of the question the form names uf:S30.3", async () => {
    const inTopic = draw({ topic: "posting" });
    await screen.findByTestId("contact-form");
    type(subject(), "Is posting free");
    type(message(), "Scratch message");
    const box = await screen.findByTestId("contact-suggestions");
    const item = within(box).getByText("Is it free?").closest("li");
    if (item === null) throw new Error("the suggestion is no list item");
    open(item);
    expect(within(item).getByTestId("contact-answer")).toHaveTextContent("Yes. Posting is free.");
    // Inside the form an answer leads to no form, and asks no "Didn't find your answer?".
    expect(within(box).queryByTestId("contact-answer-ask")).toBeNull();
    expect(box).not.toHaveTextContent("Didn't find your answer?");
    expect(subject()).toHaveValue("Is posting free");
    expect(message()).toHaveValue("Scratch message");
    // The person writes on with other words: the opened answer stays in the box.
    type(subject(), "Scratch subject");
    expect(
      within(screen.getByTestId("contact-suggestions")).getByText("Is it free?"),
    ).toBeVisible();
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith(
      expect.objectContaining({ reference: { topic: "posting", question: "is_it_free" } }),
    );
    inTopic.unmount();

    // An answer of another topic, with its own button to a page of ours: the question the form names stays.
    service.openCase.mockClear();
    draw({ topic: "safety", question: "report_ad" });
    await screen.findByTestId("contact-form");
    type(subject(), "How do I post");
    type(message(), "Scratch message");
    const other = within(await screen.findByTestId("contact-suggestions"))
      .getByText("How do I post?")
      .closest("li");
    if (other === null) throw new Error("the suggestion is no list item");
    open(other);
    const step = within(other).getByTestId("contact-answer-step");
    expect(step).toHaveTextContent("Post an ad");
    expect(step).toHaveAttribute("href", "/post");
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith(
      expect.objectContaining({ reference: { topic: "safety", question: "report_ad" } }),
    );
  });

  it("HCS-15 a request about one question names it under the topic and starts the subject with it: the person reads the question they came from, may change the subject, and the same question is sent; the suggestions do not name it again uf:S30.8", async () => {
    const asked = draw({ topic: "posting", question: "how_to_post", s: "searched words" });
    await screen.findByTestId("contact-form");
    const block = screen.getByTestId("contact-asked");
    expect(block).toHaveTextContent("About this question");
    expect(within(block).getByText("How do I post?")).toBeVisible();
    expect(
      screen.getByTestId("contact-topic").compareDocumentPosition(block) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // They have just read its answer: it is one press away, not open, and leads to no other form.
    expect(block.querySelector("details")?.open).toBe(false);
    expect(within(block).queryByTestId("contact-answer-ask")).toBeNull();
    expect(subject()).toHaveValue("How do I post?");
    // Nothing was typed yet, so nothing is suggested; then what is typed is, but not this question.
    expect(screen.queryByTestId("contact-suggestions")).toBeNull();
    type(subject(), "How do I post it free?");
    const box = await screen.findByTestId("contact-suggestions");
    expect(within(box).getByText("Is it free?")).toBeInTheDocument();
    expect(within(box).queryByText("How do I post?")).toBeNull();
    type(subject(), "How do I post a car?");
    type(message(), "Scratch message");
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: "How do I post a car?",
        reference: { topic: "posting", question: "how_to_post" },
      }),
    );
    asked.unmount();

    // An address with the question alone finds its topic; a long question is cut at the limit.
    service.readHelpPage.mockResolvedValue([
      { ...TOPICS[0], answers: [{ ...HOW, question: "x".repeat(200) }] },
    ]);
    draw({ question: "how_to_post" });
    await screen.findByTestId("contact-form");
    expect(screen.getByTestId("contact-topic")).toHaveTextContent("Posting an ad");
    expect(subject()).toHaveValue("x".repeat(120));
  });

  it("HCS-16 Can't sign in? is itself what the request is about: for a visitor who came with nothing else the form names the answer I can't sign in, open, and the subject and the request carry it; a visitor who came from a question, a topic or a search keeps theirs uf:S30.5", async () => {
    const CANT = {
      ...FREE,
      key: HELP_PLACES.signIn,
      question: "I can't sign in",
      answer: "Scratch help.",
    };
    service.readHelpPage.mockResolvedValue([
      ...TOPICS,
      { key: "account", kind: "help", name: "Account", answers: [CANT] },
    ]);
    shell.user = null;
    const plain = draw();
    await screen.findByTestId("contact-sign-in-card");
    cannotSignIn();
    await screen.findByTestId("contact-form");
    expect(screen.getByTestId("contact-topic")).toHaveTextContent("Account");
    const block = screen.getByTestId("contact-asked");
    expect(block.querySelector("details")?.open).toBe(true);
    expect(within(block).getByTestId("contact-answer")).toHaveTextContent("Scratch help.");
    expect(subject()).toHaveValue("I can't sign in");
    type(message(), "Scratch message");
    type(address(), "scratch@example.test");
    send();
    await screen.findByTestId("contact-mail-sent");
    expect(service.sendContact).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: "I can't sign in",
        reference: { topic: "account", question: HELP_PLACES.signIn },
      }),
    );
    plain.unmount();

    for (const came of [
      { topic: "posting", question: "is_it_free" },
      { topic: "posting" },
      { s: "zebra" },
    ]) {
      const { unmount } = draw(came);
      await screen.findByTestId("contact-sign-in-card");
      cannotSignIn();
      await screen.findByTestId("contact-form");
      expect(screen.queryByText("I can't sign in")).toBeNull();
      expect(subject()).not.toHaveValue("I can't sign in");
      unmount();
    }

    // The answer is not this market's: the form opens as it did, with no question named.
    service.readHelpPage.mockResolvedValue(TOPICS);
    draw();
    await screen.findByTestId("contact-sign-in-card");
    cannotSignIn();
    await screen.findByTestId("contact-form");
    expect(screen.queryByTestId("contact-asked")).toBeNull();
    expect(subject()).toHaveValue("");
  });

  it("HCS-7 a failed read of the Help answers is said under the form with Retry, and the form stands whole: every box, the choice of what it is about and Send, with no topic named and no suggestions box; the request is sent uf:S30.3", async () => {
    service.readHelpPage.mockRejectedValue(readFailed("route 503", 503));
    draw({ topic: "posting", question: "how_to_post" });
    const form = await screen.findByTestId("contact-form");
    expect(form).toBeInTheDocument();
    expect(screen.queryByTestId("contact-topic")).toBeNull();
    expect(screen.getByTestId("contact-about")).toBeInTheDocument();
    type(subject(), "report");
    type(message(), "How do I report an ad?");
    expect(screen.queryByTestId("contact-suggestions")).toBeNull();
    const failed = screen.getByTestId("contact-answers-failed");
    expect(within(failed).getByRole("button", { name: "Retry" })).toBeEnabled();
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "help", subject: "report", reference: NONE }),
    );
  });

  it("HCS-8 signed out: no form at first; one card says Sign in to contact us and We answer you in My requests., with Sign in, the one Sign in link that returns here, and Can't sign in? uf:S30.4", async () => {
    shell.user = null;
    draw({ topic: "posting" });
    const card = await screen.findByTestId("contact-sign-in-card");
    expect(within(card).getByRole("heading", { name: "Sign in to contact us" })).toBeVisible();
    expect(card).toHaveTextContent("We answer you in My requests.");
    const signIn = within(card).getByRole("link", { name: "Sign in" });
    expect(signIn).toHaveAttribute("data-testid", "contact-sign-in");
    expect(signIn).toHaveAttribute("href", "/auth?return=here");
    expect(within(card).getByRole("button", { name: "Can't sign in?" })).toBeEnabled();
    expect(screen.queryByTestId("contact-form")).toBeNull();
    expect(screen.queryByTestId("message-composer")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("link", { name: "Back to Help" })).toHaveAttribute(
      "href",
      "/help?topic=posting",
    );
    expect(service.sendContact).not.toHaveBeenCalled();
  });

  it("HCS-9 Can't sign in? opens the signed-out form in place, under its line, with the card's Sign in still above it; the suggestions stand there too uf:S30.5", async () => {
    shell.user = null;
    draw({ topic: "places", s: "report" });
    await screen.findByTestId("contact-sign-in-card");
    cannotSignIn();
    const form = await screen.findByTestId("contact-form");
    expect(form).toHaveAttribute("data-viewer", "signedOut");
    const line = screen.getByTestId("contact-by-mail");
    expect(line).toHaveTextContent(
      "Tell us what happens. We answer at the e-mail address you give.",
    );
    expect(line.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("link", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Can't sign in?" })).toBeNull();
    // A visitor's request names its topic and asks no kind and no place; no line about My requests.
    expect(screen.getByTestId("contact-topic")).toHaveTextContent("A missing place");
    expect(screen.queryByTestId("contact-about")).toBeNull();
    expect(screen.queryByRole("textbox", { name: "The place's name" })).toBeNull();
    expect(screen.queryByTestId("contact-country")).toBeNull();
    expect(screen.queryByTestId("contact-answer-in")).toBeNull();
    expect(address()).toBeInTheDocument();
    // The address's words are the subject, and they name an answer.
    expect(subject()).toHaveValue("report");
    expect(
      within(await screen.findByTestId("contact-suggestions")).getByText("How do I report an ad?"),
    ).toBeInTheDocument();
  });

  it("HCS-10 a visitor's request goes to the contact route with the topic and the answer the address names, by the address the person gives uf:S30.5", async () => {
    shell.user = null;
    draw({ topic: "places", question: "is_it_free" });
    await screen.findByTestId("contact-sign-in-card");
    cannotSignIn();
    await screen.findByTestId("contact-form");
    write();
    type(address(), "scratch@example.test");
    send();
    await screen.findByTestId("contact-mail-sent");
    expect(service.sendContact).toHaveBeenCalledWith({
      subject: "Scratch subject",
      text: "Scratch message",
      email: "scratch@example.test",
      language: "en",
      client: "client-1",
      reference: { topic: "places", question: "is_it_free" },
    });
    expect(service.openCase).not.toHaveBeenCalled();
  });

  it("HCS-11 an address whose values are not this market's: a topic the read does not hold names none and asks what it is about; an answer that is not of the topic is not sent uf:S30.7", async () => {
    const gone = draw({ topic: "gone_topic", question: "how_to_post" });
    await screen.findByTestId("contact-form");
    expect(screen.queryByTestId("contact-topic")).toBeNull();
    expect(screen.getByTestId("contact-about")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Help" })).toHaveAttribute("href", "/help");
    write();
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith(expect.objectContaining({ reference: NONE }));
    gone.unmount();
    service.openCase.mockClear();
    // The topic is good and the answer is another topic's.
    draw({ topic: "safety", question: "how_to_post" });
    await screen.findByTestId("contact-form");
    write();
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledWith(
      expect.objectContaining({ reference: { topic: "safety", question: null } }),
    );
  });

  it("HCS-12 the page's words are the reader's language's own, and a language with none of them reads the English uf:S30.4", async () => {
    shell.user = null;
    words.language = "am";
    const amharic = draw();
    const card = await screen.findByTestId("contact-sign-in-card");
    for (const key of [
      "contact.signIn.title",
      "contact.answerIn",
      "contact.cannotSignIn",
      "auth.signIn",
    ] as const) {
      expect(am[key], key).not.toBe(en[key]);
      expect(card).toHaveTextContent(am[key]);
    }
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(am["nav.contact"]);
    expect(screen.getByTestId("contact-back")).toHaveTextContent(am["contact.back"]);
    fireEvent.click(screen.getByRole("button", { name: am["contact.cannotSignIn"] }));
    expect(await screen.findByTestId("contact-by-mail")).toHaveTextContent(
      am["contact.cannotSignIn.line"],
    );
    amharic.unmount();
    words.language = "om";
    draw();
    const english = await screen.findByTestId("contact-sign-in-card");
    expect(english).toHaveTextContent("Sign in to contact us");
    expect(english).toHaveTextContent("We answer you in My requests.");
    expect(within(english).getByRole("button", { name: "Can't sign in?" })).toBeEnabled();
  });

  it("HCS-13 on a phone and on a wide screen the step holds the same parts in the same order: Back to Help, the topic, the subject, the message, Send, the line under it uf:S30.2", async () => {
    for (const on of [true, false]) {
      phone.on = on;
      const drawn = draw({ topic: "posting" });
      await screen.findByTestId("contact-form");
      const parts = [
        screen.getByRole("link", { name: "Back to Help" }),
        screen.getByTestId("contact-topic"),
        subject(),
        message(),
        screen.getByRole("button", { name: "Send" }),
        screen.getByTestId("contact-answer-in"),
      ];
      parts
        .slice(1)
        .forEach((part, at) =>
          expect(
            Boolean(
              (parts[at] as HTMLElement).compareDocumentPosition(part) &
              Node.DOCUMENT_POSITION_FOLLOWING,
            ),
            `${on ? "phone" : "wide"}: part ${at + 1} follows part ${at}`,
          ).toBe(true),
        );
      expect(subject()).toBeEnabled();
      expect(message()).toBeEnabled();
      drawn.unmount();
    }
  });

  it("CTP-2 the form does not wait for the Help answers when the address names no topic: it is whole at once, and a failed read changes nothing of it uf:S30.2", async () => {
    service.readHelpPage.mockRejectedValueOnce(readFailed("route 503", 503));
    draw();
    expect(screen.getByTestId("contact-form")).toBeInTheDocument();
    write();
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledTimes(1);
  });

  it("CTP-3 signed in: what it is about, a question or a problem chosen at first; the subject and the message go to case_open with one client id, and no address is asked uf:S30.2", async () => {
    draw();
    const about = await screen.findByTestId("contact-about");
    expect(within(about).getByText("What is it about?")).toBeInTheDocument();
    expect(within(about).getByRole("radio", { name: "A question or a problem" })).toBeChecked();
    expect(within(about).getByRole("radio", { name: "My personal data" })).not.toBeChecked();
    expect(within(about).getByRole("radio", { name: "A place is missing" })).not.toBeChecked();
    expect(screen.queryByRole("textbox", { name: "Your e-mail address" })).toBeNull();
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

  it("CTP-4 the address names the kind: ?about=privacy and ?about=place start on their choice uf:S30.2", async () => {
    const { unmount } = draw({ about: "privacy" });
    expect(await screen.findByRole("radio", { name: "My personal data" })).toBeChecked();
    unmount();
    draw({ about: "place" });
    expect(await screen.findByRole("radio", { name: "A place is missing" })).toBeChecked();
  });

  it("CTP-5 a place is missing: a country from the site's list and the place's name, each refused in its own box before any call, then sent as the request's facts uf:S30.2", async () => {
    draw({ about: "place" });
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

  it("CTP-6 sent: the page says the answer comes in My requests, with Open my requests uf:S30.2", async () => {
    draw();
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

  it("CTP-7 signed out, after Can't sign in?: the subject, the message and the address go to the contact route in the page's language, and `sent` says a link went to the address uf:S30.5", async () => {
    shell.user = null;
    draw();
    await screen.findByTestId("contact-sign-in-card");
    cannotSignIn();
    await screen.findByTestId("contact-form");
    expect(screen.queryByTestId("contact-about")).toBeNull();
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

  it("CTP-8 signed out, `notSent`: the message is kept in the box with its sentence, and Try again sends the same letter under the same client id uf:S30.5", async () => {
    shell.user = null;
    service.sendContact.mockResolvedValueOnce("notSent").mockResolvedValueOnce("sent");
    draw();
    await screen.findByTestId("contact-sign-in-card");
    cannotSignIn();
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

  it("CTP-9 each box says its own refusal before any call, the box is marked, and every word stays uf:S30.6", async () => {
    shell.user = null;
    draw();
    await screen.findByTestId("contact-sign-in-card");
    cannotSignIn();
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

  it("CTP-10 a refused send keeps the words with its sentence and one next step: the door's bad value is mended in the box, the spent dial says when, any other failure offers Try again with the same client id; a changed letter is another one uf:S30.6", async () => {
    service.openCase
      .mockRejectedValueOnce(refused("badValue:subject"))
      .mockRejectedValueOnce(
        refused(`rateLimited:${new Date(Date.now() + 3_600_000).toISOString()}`, 429),
      )
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(CASE);
    draw();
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

  it("CTP-11 a double tap sends once uf:S30.6", async () => {
    let release: (value: string) => void = () => undefined;
    service.openCase.mockReturnValue(
      new Promise<string>((resolve) => {
        release = resolve;
      }),
    );
    draw();
    await screen.findByTestId("contact-about");
    write();
    const form = screen.getByTestId("message-composer");
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(service.openCase).toHaveBeenCalledTimes(1);
    release(CASE);
    await screen.findByTestId("contact-sent");
  });

  it("CTP-12 while the session is being read the step waits and draws nothing of either road; so it does while the topic the address names is being read uf:S30.2", async () => {
    shell.authLoading = true;
    const session = draw();
    expect(screen.getByTestId("contact-form-loading")).toBeInTheDocument();
    expect(screen.queryByTestId("contact-form")).toBeNull();
    expect(screen.queryByTestId("contact-sign-in-card")).toBeNull();
    session.unmount();
    shell.authLoading = false;
    let release: (value: unknown) => void = () => undefined;
    service.readHelpPage.mockReturnValueOnce(
      new Promise((resolve) => {
        release = resolve;
      }),
    );
    draw({ topic: "my_data" });
    expect(screen.getByTestId("contact-form-loading")).toBeInTheDocument();
    // The choice never flashes before the topic says what the request is about.
    expect(screen.queryByTestId("contact-about")).toBeNull();
    release(TOPICS);
    expect(await screen.findByTestId("contact-topic")).toHaveTextContent("My personal data");
    expect(screen.queryByTestId("contact-about")).toBeNull();
    expect(screen.queryByTestId("contact-form-loading")).toBeNull();
  });

  it("CTP-15 a link to another site is refused in its box before Send, in the subject, the message and the place's name; a page of ours passes (DEC-739) uf:S30.6", async () => {
    draw({ about: "place" });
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

  it("HLP-3 the topic says what a signed-in person's request is about, so the choice is not asked: a missing-place topic with its country and name, a personal-data topic; Change opens the topics, and every typed word waits for the way back, under the topic chosen there uf:S30.1", async () => {
    const first = draw({ topic: "places" });
    expect(await screen.findByTestId("contact-topic")).toHaveTextContent("A missing place");
    expect(screen.queryByTestId("contact-about")).toBeNull();
    type(screen.getByRole("textbox", { name: "The place's name" }), "Scratch town");
    write("Typed before the change");
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    expect(router.navigate).toHaveBeenCalledWith({ to: "/help" });
    // The person is on Help now: the step is gone, and comes back from another topic.
    first.unmount();
    draw({ topic: "my_data", s: "words of Help's search box" });
    expect(await screen.findByTestId("contact-topic")).toHaveTextContent("My personal data");
    expect(screen.queryByTestId("contact-about")).toBeNull();
    expect(screen.queryByRole("textbox", { name: "The place's name" })).toBeNull();
    // What was typed comes before the address's words.
    expect(subject()).toHaveValue("Scratch subject");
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

  it("HLP-5 a refused send from a topic keeps the words with its sentence; sending it again unchanged keeps the same client id uf:S30.6", async () => {
    service.openCase.mockRejectedValueOnce(refused("badValue:topic")).mockResolvedValueOnce(CASE);
    draw({ topic: "posting" });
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

  it("HCS-14 the typed words are emptied after Send, and belong to the one who typed them: a person who signs in reads nothing a visitor typed, and a visitor whose words wait finds the form open uf:S30.1", async () => {
    const sent = draw();
    await screen.findByTestId("contact-form");
    write();
    send();
    await screen.findByTestId("contact-sent");
    sent.unmount();
    const again = draw();
    await screen.findByTestId("contact-form");
    expect(subject()).toHaveValue("");
    expect(message()).toHaveValue("");
    again.unmount();
    // A visitor types, looks at Help, and comes back: the form is open with the words.
    shell.user = null;
    const visitor = draw();
    await screen.findByTestId("contact-sign-in-card");
    cannotSignIn();
    await screen.findByTestId("contact-form");
    write("Typed signed out");
    type(address(), "scratch@example.test");
    visitor.unmount();
    const back = draw();
    await screen.findByTestId("contact-form");
    expect(message()).toHaveValue("Typed signed out");
    expect(address()).toHaveValue("scratch@example.test");
    back.unmount();
    // Then they sign in: the form is theirs alone, and empty.
    shell.user = { id: "u2" };
    draw();
    await screen.findByTestId("contact-form");
    expect(subject()).toHaveValue("");
    expect(message()).toHaveValue("");
    expect(screen.queryByRole("textbox", { name: "Your e-mail address" })).toBeNull();
  });
});
