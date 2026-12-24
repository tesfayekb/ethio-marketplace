import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import {
  CARD_BODY,
  CARD_PICTURE_FRAME,
  CARD_PLACE_LINE,
  CARD_PRICE_LINE,
  CARD_TITLE_LINE,
} from "./listing-card";
import { FEED_FALLBACK_GRID, FeedFallback, FIND_ROW_HEIGHT } from "./feed-fallback";

const lang = vi.hoisted(() => ({ current: "en" as "en" | "am" }));
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn(lang.current === "en" ? en : am, lang.current),
    language: lang.current,
  }),
}));

const classesOf = (value: string) => value.split(" ").filter(Boolean);

it("FHB-1 both feed routes wait in FeedFallback, whose grid is the feed's own (3 / 4 from sm / 5 from lg, one row)", () => {
  for (const route of ["src/routes/index.tsx", "src/routes/c.$slug.tsx"]) {
    const source = readFileSync(route, "utf8");
    expect(source).toContain("fallback={<FeedFallback />}");
    expect(source).not.toContain("<Spinner");
  }
  expect(readFileSync("src/components/marketplace/feed.tsx", "utf8")).toContain(
    `<ul className="${FEED_FALLBACK_GRID}">`,
  );
  render(<FeedFallback />);
  const list = screen.getByRole("list", { hidden: true });
  expect(list.className).toBe(FEED_FALLBACK_GRID);
  const slots = within(list).getAllByRole("listitem", { hidden: true });
  expect(slots.map((slot) => slot.className)).toEqual([
    "",
    "",
    "",
    "hidden sm:block",
    "hidden lg:block",
  ]);
});

it("FHB-2 each skeleton card takes the card's own size classes: picture frame, 4:3 box, body, title, price and place lines", () => {
  render(<FeedFallback />);
  const cards = screen.getAllByTestId("feed-fallback-card");
  expect(cards).toHaveLength(5);
  for (const card of cards) {
    expect(card).toHaveClass("@container", "flex", "h-full", "flex-col");
    const frame = card.children[0];
    const body = card.children[1];
    if (!(frame instanceof HTMLElement) || !(body instanceof HTMLElement))
      throw new Error("card parts missing");
    expect(frame).toHaveClass(...classesOf(CARD_PICTURE_FRAME));
    expect(frame.firstElementChild).toHaveClass("aspect-4/3", "w-full");
    expect(body).toHaveClass(...classesOf(CARD_BODY));
    const [title, price, place] = Array.from(body.children);
    expect(title).toHaveClass(...classesOf(CARD_TITLE_LINE));
    expect(price).toHaveClass(...classesOf(CARD_PRICE_LINE));
    expect(place).toHaveClass(...classesOf(CARD_PLACE_LINE));
  }
});

it("FHB-3 the fallback is a status named with the spinner's words, in English and Amharic", () => {
  lang.current = "en";
  const { unmount } = render(<FeedFallback />);
  expect(screen.getByRole("status")).toHaveTextContent(en["feed.loading"]);
  unmount();
  lang.current = "am";
  render(<FeedFallback />);
  expect(screen.getByRole("status")).toHaveTextContent(am["feed.loading"]);
  expect(screen.getByRole("status")).not.toHaveTextContent(en["feed.loading"]);
  lang.current = "en";
});

it("FHB-4 the fallback holds the feed's heading row and the find bar's row above the cards: two plain empty boxes of those rows' heights, the bar's the height its two buttons take", () => {
  render(<FeedFallback />);
  const fallback = screen.getByTestId("feed-fallback");
  const heading = screen.getByTestId("feed-fallback-heading");
  const find = screen.getByTestId("feed-fallback-find");
  const list = screen.getByRole("list", { hidden: true });
  // In the page's order: the heading row, the bar's row, the cards.
  expect(Array.from(fallback.children).slice(1, 3)).toEqual([heading, find]);
  expect(fallback.children[3]).toContainElement(list);
  expect(fallback.children[3]).toHaveClass("mt-4");
  for (const row of [heading, find]) {
    expect(row).toBeEmptyDOMElement();
    expect(row).toHaveAttribute("aria-hidden", "true");
  }
  // The heading row is the Guide button's touch size; the bar's row sits under the bar's own gap.
  expect(classesOf(heading.className)).toEqual(["h-11"]);
  expect(classesOf(find.className)).toEqual(["mt-3", ...classesOf(FIND_ROW_HEIGHT)]);
  // One source for the bar's row height: both buttons of the bar take it, and the bar sits under mt-3.
  const buttons = readFileSync("src/components/marketplace/find-buttons.tsx", "utf8");
  expect(buttons.match(/FIND_ROW_HEIGHT\)/g)).toHaveLength(2);
  expect(readFileSync("src/components/marketplace/feed-find-bar.tsx", "utf8")).toContain(
    '<div data-testid="feed-find" className="mt-3 min-w-0">',
  );
  expect(readFileSync("src/components/marketplace/feed.tsx", "utf8")).toContain(
    '<div className="mt-4">{body}</div>',
  );
});

it("FHB-5 the place of the find bar's on-demand part holds only the rows that part will draw: the chips' row for a find that narrows, the area line's for a chosen place, nothing otherwise", () => {
  const none = render(<FeedFallback part="find" />);
  expect(none.container).toBeEmptyDOMElement();
  none.unmount();
  const both = render(<FeedFallback part="find" chips area />);
  expect(screen.queryByRole("status")).toBeNull();
  expect(Array.from(both.container.children, (row) => row.getAttribute("data-testid"))).toEqual([
    "find-rest-chips",
    "find-rest-area",
  ]);
  expect(classesOf(screen.getByTestId("find-rest-chips").className)).toEqual([
    "mt-2",
    ...classesOf(FIND_ROW_HEIGHT),
  ]);
  for (const row of Array.from(both.container.children)) expect(row).toBeEmptyDOMElement();
});

it("FHB-6 the place of a line that arrives at a press is one empty line of the caller's own text, silent", () => {
  const { container } = render(<FeedFallback part="line" />);
  const line = screen.getByTestId("held-line");
  expect(Array.from(container.children)).toEqual([line]);
  expect(line).toBeEmptyDOMElement();
  expect(line).toHaveAttribute("aria-hidden", "true");
  expect(classesOf(line.className)).toContain("h-[1lh]");
  expect(screen.queryByRole("status")).toBeNull();
});
