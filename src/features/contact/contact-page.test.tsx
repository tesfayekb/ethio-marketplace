import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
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
  readHelpAnswers: vi.fn(),
  openCase: vi.fn(),
  sendContact: vi.fn(),
}));
const shell = vi.hoisted(() => ({ user: null as { id: string } | null, authLoading: false }));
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
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { ContactPage } from "./contact-page";
import type { ContactAbout } from "@/lib/contact-search";

const ANSWERS = [
  { key: "how-to-post", language: "en", question: "How do I post?", answer: "Press Post listing." },
  { key: "is-it-free", language: "en", question: "Is it free?", answer: "Yes.\nPosting is free." },
];
const refused = (code: string, status = 400) => readFailed(code, status);

function draw(about?: ContactAbout) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ContactPage about={about} />
    </QueryClientProvider>,
  );
}
const type = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } });
const subject = () => screen.getByRole("textbox", { name: "Subject" });
const message = () => screen.getByRole("textbox", { name: "Your message" });
const address = () => screen.getByRole("textbox", { name: "Your e-mail address" });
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
  markets.failed = false;
  markets.isLoading = false;
  service.readHelpAnswers.mockReset().mockResolvedValue(ANSWERS);
  service.openCase.mockReset().mockResolvedValue("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01");
  service.sendContact.mockReset().mockResolvedValue("sent");
});

describe("the Contact page (lovable-lx2 part 2b)", () => {
  it("CTP-1 the common questions come first, in the reader's language, each opening in place with its answer as plain text; with none the block is not drawn uf:S26.1", async () => {
    const { unmount } = draw();
    const block = await screen.findByTestId("contact-questions");
    expect(within(block).getByRole("heading", { name: "Common questions" })).toBeInTheDocument();
    await waitFor(() => expect(within(block).getAllByTestId("contact-question")).toHaveLength(2));
    expect(service.readHelpAnswers).toHaveBeenCalledWith("en");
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
    service.readHelpAnswers.mockResolvedValue([]);
    draw();
    await waitFor(() => expect(screen.queryByTestId("contact-questions")).toBeNull());
    expect(screen.getByRole("heading", { name: "Write to us" })).toBeInTheDocument();
  });

  it("CTP-2 a failed read of the questions draws its line with Retry, and the form under it stays usable uf:S26.1", async () => {
    service.readHelpAnswers.mockRejectedValueOnce(readFailed("route 503", 503));
    draw();
    const failed = await screen.findByTestId("contact-questions-failed");
    expect(failed).toHaveTextContent("The common questions could not be loaded.");
    write();
    send();
    await screen.findByTestId("contact-sent");
    expect(service.openCase).toHaveBeenCalledTimes(1);
  });

  it("CTP-3 signed in: what it is about, a question or a problem chosen at first; the subject and the message go to case_open with one client id, and no address is asked uf:S26.2", async () => {
    draw();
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
    });
    expect(service.sendContact).not.toHaveBeenCalled();
  });

  it("CTP-4 the address names the kind: ?about=privacy and ?about=place start on their choice uf:S26.2", async () => {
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
    });
  });

  it("CTP-6 sent: the page says the answer comes in My requests, with Open my requests uf:S26.4", async () => {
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

  it("CTP-7 signed out: the subject, the message and the address go to the contact route in the page's language, and `sent` says a link went to the address; the line for people with an account leads to sign-in uf:S26.5", async () => {
    shell.user = null;
    draw();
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
    });
    expect(service.openCase).not.toHaveBeenCalled();
  });

  it("CTP-8 signed out, `notSent`: the message is kept in the box with its sentence, and Try again sends the same letter under the same client id uf:S26.5", async () => {
    shell.user = null;
    service.sendContact.mockResolvedValueOnce("notSent").mockResolvedValueOnce("sent");
    draw();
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

  it("CTP-9 each box says its own refusal before any call, the box is marked, and every word stays uf:S26.6", async () => {
    shell.user = null;
    draw();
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

  it("CTP-10 a refused send keeps the words with its sentence and one next step: the door's bad value is mended in the box, the spent dial says when, any other failure offers Try again with the same client id; a changed letter is another one uf:S26.6", async () => {
    service.openCase
      .mockRejectedValueOnce(refused("badValue:subject"))
      .mockRejectedValueOnce(
        refused(`rateLimited:${new Date(Date.now() + 3_600_000).toISOString()}`, 429),
      )
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01");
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

  it("CTP-11 a double tap sends once uf:S26.6", async () => {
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
    release("5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01");
    await screen.findByTestId("contact-sent");
  });

  it("CTP-12 while the session is being read the form waits, and it draws nothing of either road uf:S26.2", () => {
    shell.authLoading = true;
    draw();
    expect(screen.getByTestId("contact-form-loading")).toBeInTheDocument();
    expect(screen.queryByTestId("contact-form")).toBeNull();
  });

  it("CTP-13 signed in, Help has its two tabs, Get help the open one; a visitor sees the page with no tabs uf:S26.8", async () => {
    const member = draw();
    const tabs = await screen.findByRole("navigation", { name: "Help" });
    expect(within(tabs).getByRole("link", { name: "Get help" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(tabs).getByRole("link", { name: "My requests" })).toHaveAttribute(
      "href",
      "/account/requests",
    );
    member.unmount();
    shell.user = null;
    draw();
    expect(screen.getByRole("heading", { level: 1, name: "Help" })).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Help" })).toBeNull();
  });
});
