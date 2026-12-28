import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key), "en"),
}));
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
}));

import { HelpSearchResults } from "./help-search-results";

const found = (key: string, question: string, topic: string, topicName: string) => ({
  topic,
  topicName,
  answer: { key, language: "am", question, answer: "Scratch answer.", step: null, button: null },
});

afterEach(cleanup);

describe("what Help's search found (lovable-lx6, item 1)", () => {
  it("HLS-1 each found answer is a button of its question and its topic's name, in the answer's own language uf:S26.6", () => {
    render(
      <HelpSearchResults
        found={[
          found("free", "Is it free?", "posting", "Posting an ad"),
          found("report", "How do I report an ad?", "safety", "Staying safe"),
        ]}
        onOpen={vi.fn()}
        words="free"
      />,
    );
    const rows = within(screen.getByTestId("help-search-results")).getAllByRole("button");
    expect(rows.map((row) => row.textContent)).toEqual([
      "Is it free?Posting an ad",
      "How do I report an ad?Staying safe",
    ]);
    expect(within(rows[0] as HTMLElement).getByText("Is it free?")).toHaveAttribute("lang", "am");
    expect(screen.queryByTestId("help-search-none")).toBeNull();
  });

  it("HLS-2 pressing a found answer names its topic and its key, once for each press uf:S26.6", () => {
    const onOpen = vi.fn();
    render(
      <HelpSearchResults
        found={[found("report", "How do I report an ad?", "safety", "Staying safe")]}
        onOpen={onOpen}
        words="report"
      />,
    );
    fireEvent.click(screen.getByTestId("help-found-report"));
    expect(onOpen.mock.calls).toEqual([["safety", "report"]]);
  });

  it("HLS-3 nothing found says so and offers Contact us, a link to the form's page that carries the words typed as the subject; the sentence stands without the line of the other places uf:S26.6", () => {
    render(<HelpSearchResults found={[]} onOpen={vi.fn()} words="lost  parcel" />);
    const none = screen.getByRole("status");
    expect(none).toHaveTextContent("No answer found.");
    expect(none).not.toHaveTextContent("Didn't find your answer?");
    expect(within(none).getByRole("link", { name: "Contact us" })).toHaveAttribute(
      "href",
      "/help/contact?s=lost++parcel",
    );
    expect(screen.queryByTestId("help-search-results")).toBeNull();
  });
});
