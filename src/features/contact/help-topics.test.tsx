import { cleanup, render, screen } from "@testing-library/react";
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
    search?: { topic?: string };
    children: ReactNode;
  }) => (
    <a href={search?.topic === undefined ? to : `${to}?topic=${search.topic}`} {...rest}>
      {children}
    </a>
  ),
}));

import { HelpTopics } from "./help-topics";

const answer = (key: string) => ({
  key,
  language: "en",
  question: `Question ${key}`,
  answer: "Scratch answer.",
  step: null,
  button: null,
});
const topic = (key: string, name: string, count: number) => ({
  key,
  kind: "help",
  name,
  answers: Array.from({ length: count }, (_, at) => answer(`${key}_${at}`)),
});

afterEach(cleanup);

describe("Help's topics (lovable-lx6, item 1)", () => {
  it("HLT-1 one row for each topic in the read's order: its name, a link to its own address uf:S26.1", () => {
    render(
      <HelpTopics topics={[topic("posting", "Posting an ad", 2), topic("safety", "Safe", 3)]} />,
    );
    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/help?topic=posting",
      "/help?topic=safety",
    ]);
    expect(screen.getByTestId("help-topic-posting")).toHaveTextContent("Posting an ad");
    for (const link of links) expect(link).toHaveClass("min-h-11");
  });

  it("HLT-2 a row counts its answers in words: none, one, many; a topic with none is still a row uf:S26.1", () => {
    render(
      <HelpTopics topics={[topic("none", "N", 0), topic("one", "O", 1), topic("many", "M", 12)]} />,
    );
    expect(screen.getByTestId("help-topic-none")).toHaveTextContent("0 answers");
    expect(screen.getByTestId("help-topic-one").textContent).toBe("O1 answer");
    expect(screen.getByTestId("help-topic-many")).toHaveTextContent("12 answers");
  });

  it("HLT-3 a name is drawn as text, never as markup, and no topic draws an empty list uf:S26.2", () => {
    // A name holding markup's own marks, joined here so that no line of this file reads as a page.
    const marked = ["<b>", "Bold", "</b>", " & co"].join("");
    const { unmount } = render(<HelpTopics topics={[topic("mark", marked, 1)]} />);
    expect(screen.getByTestId("help-topic-mark")).toHaveTextContent(marked);
    expect(screen.getByTestId("help-topic-mark").querySelector("b")).toBeNull();
    unmount();
    render(<HelpTopics topics={[]} />);
    expect(screen.getByTestId("help-topics").children).toHaveLength(0);
  });
});
