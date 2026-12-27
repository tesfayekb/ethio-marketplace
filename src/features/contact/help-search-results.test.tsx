import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key), "en"),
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
        onContact={vi.fn()}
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
        onContact={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByTestId("help-found-report"));
    expect(onOpen.mock.calls).toEqual([["safety", "report"]]);
  });

  it("HLS-3 nothing found says so and offers Contact us, which asks for the form uf:S26.6", () => {
    const onContact = vi.fn();
    render(<HelpSearchResults found={[]} onOpen={vi.fn()} onContact={onContact} />);
    const none = screen.getByRole("status");
    expect(none).toHaveTextContent("No answer found.");
    fireEvent.click(within(none).getByRole("button", { name: "Contact us" }));
    expect(onContact).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("help-search-results")).toBeNull();
  });
});
