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
import { FEED_FALLBACK_GRID, FeedFallback } from "./feed-fallback";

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
