import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key), "en"),
}));

import { ContactSuggestions } from "./contact-suggestions";

const one = (key: string, question: string, answer: string, step: string | null = null) => ({
  key,
  language: "am",
  question,
  answer,
  step,
  button: step === null ? null : "Scratch button",
});
/** Scratch words, in help_page's own shape. */
const TOPICS = [
  {
    key: "account",
    kind: "help",
    name: "Your account",
    answers: [
      one("password", "I forgot my password", "Ask for a new one.", "/auth?view=forgot"),
      one("write", "How do I write to you?", "Use the form.", "/help/contact?topic=account"),
    ],
  },
  { key: "posting", kind: "help", name: "Posting", answers: [one("free", "Is it free?", "Yes.")] },
];
const questions = () =>
  screen
    .getAllByTestId("contact-suggestion")
    .map((item) => item.querySelector("summary")?.textContent);
function open(item: HTMLElement) {
  const details = item.querySelector("details");
  if (details === null) throw new Error("the suggestion draws no details");
  details.open = true;
  fireEvent(details, new Event("toggle"));
}

afterEach(cleanup);

it("HSG-1 nothing fits the words, nothing was typed, or there is nothing to read: no box, and no empty heading (lovable-lx8) uf:S30.3", () => {
  const view = render(
    <ContactSuggestions topics={TOPICS} typed="zebra crossing" onOpened={vi.fn()} />,
  );
  expect(view.container).toBeEmptyDOMElement();
  view.rerender(<ContactSuggestions topics={TOPICS} typed={"\n"} onOpened={vi.fn()} />);
  expect(view.container).toBeEmptyDOMElement();
  view.rerender(<ContactSuggestions topics={[]} typed="password" onOpened={vi.fn()} />);
  expect(view.container).toBeEmptyDOMElement();
});

it("HSG-2 the box is a named part of the form: These may answer it, with each fitting question closed, in the answer's own language; pressing one tells the page which answer was opened uf:S30.3", () => {
  const onOpened = vi.fn();
  render(
    <ContactSuggestions topics={TOPICS} typed={"password\nI forgot it"} onOpened={onOpened} />,
  );
  const box = screen.getByRole("region", { name: "These may answer it" });
  expect(box).toHaveAttribute("data-testid", "contact-suggestions");
  expect(questions()).toEqual(["I forgot my password"]);
  const item = within(box).getByTestId("contact-suggestion");
  expect(within(item).getByText("I forgot my password")).toHaveAttribute("lang", "am");
  expect(item.querySelector("details")?.open).toBe(false);
  open(item);
  expect(onOpened.mock.calls).toEqual([["password"]]);
  // Its own button: a page of ours is a link.
  expect(within(item).getByRole("link", { name: "Scratch button" })).toHaveAttribute(
    "href",
    "/auth?view=forgot",
  );
});

it("HSG-3 an answer the person opened stays in the box while they write on, after the ones that fit the new words; an answer whose button leads to the form draws no button inside the form uf:S30.3", () => {
  const view = render(<ContactSuggestions topics={TOPICS} typed="password" onOpened={vi.fn()} />);
  open(screen.getByTestId("contact-suggestion"));
  view.rerender(<ContactSuggestions topics={TOPICS} typed="is it free" onOpened={vi.fn()} />);
  expect(questions()).toEqual(["Is it free?", "I forgot my password"]);
  // An answer never opened goes with its words.
  view.rerender(<ContactSuggestions topics={TOPICS} typed="how do I write" onOpened={vi.fn()} />);
  expect(questions()).toEqual(["How do I write to you?", "I forgot my password"]);
  const form = screen.getAllByTestId("contact-suggestion")[0] as HTMLElement;
  expect(within(form).getByTestId("contact-answer")).toHaveTextContent("Use the form.");
  expect(within(form).queryByTestId("contact-answer-step")).toBeNull();
  expect(within(form).queryByRole("link")).toBeNull();
});
