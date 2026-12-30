import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { fill } from "@/lib/fill";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { drawTicks, useTick } from "./choosing";
import { say } from "./choosing-state";
import { clearCompare, compareAds, compareList, resumeChoosing, tickAd } from "./compare-list";
import { CompareOnAd } from "./compare-on-ad";
import { CompareOnList } from "./compare-on-list";
import { CompareTick } from "./compare-tick";

/** Stage 5 (L5K) — CMP-1 to CMP-6: the compare list, a card's tick, the bar and the two entries. */

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    search,
    children,
    ...rest
  }: {
    to: string;
    search: { ads: string };
    children: ReactNode;
  }) => (
    <a {...rest} href={`${to}?ads=${search.ads}`}>
      {children}
    </a>
  ),
}));
/** What the category tree says: cars and homes offer Compare, art does not. */
const nodes = vi.hoisted(
  () =>
    new Map<string, { compare?: true }>([
      ["cars", { compare: true }],
      ["homes", { compare: true }],
      ["art", {}],
    ]),
);
vi.mock("@/features/categories/category-tree", () => ({
  useCategoryTree: () => ({ tree: { byId: nodes } }),
}));
vi.mock("@/i18n", () => ({ useI18n: () => i18nStandIn((key) => ownValue(en, key)) }));

const word = (key: string) => ownValue(en, key) ?? key;
const ads = ["aaaaaaaaaa", "bbbbbbbbbb", "cccccccccc", "dddddddddd", "eeeeeeeeee"] as const;
const [one, two, three, four, five] = ads;
const CARS = "cars";
const HOMES = "homes";

/** A page of cards as the feed draws them: each card draws the tick handed to it. */
function Cards({ children }: { children?: ReactNode }) {
  const Tick = useTick();
  return (
    <>
      {children}
      {ads.map((id) => (
        <div key={id} data-testid={id}>
          {Tick === null ? null : <Tick publicId={id} categoryId={CARS} title={`ad ${id}`} />}
        </div>
      ))}
    </>
  );
}
const tick = (id: string) => within(screen.getByTestId(id)).getByTestId("compare-tick");
const press = (testid: string) => fireEvent.click(screen.getByTestId(testid));
const count = () => screen.getByTestId("compare-count").textContent;

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  clearCompare();
  drawTicks(null);
  say(null);
  window.history.replaceState(null, "", "/c/cars?sort=new");
});

describe("Compare: choosing (lane L5K)", () => {
  it("CMP-1 the list holds four ads of one category, an ad once, and nothing that is no ad's id; what the storage holds otherwise is no list", () => {
    expect([one, two, three, four].map((id) => tickAd(id, CARS))).toEqual(Array(4).fill("added"));
    expect(tickAd(five, CARS)).toBe("full");
    expect(tickAd(two, CARS)).toBe("removed");
    expect(tickAd(five, HOMES)).toBe("other");
    expect(compareList()).toMatchObject({ category: CARS, ads: [one, three, four] });
    for (const odd of ["{", "[]", '{"category":"cars","ads":["<b>"]}', '{"ads":["aaaaaaaaaa"]}']) {
      window.localStorage.setItem("ethio.compare", odd);
      expect(compareList().ads, odd).toEqual([]);
    }
    window.localStorage.setItem(
      "ethio.compare",
      JSON.stringify({ category: CARS, ads: [one, one, two], from: "//evil.example" }),
    );
    expect(compareList()).toEqual({ category: CARS, ads: [one, two], from: "/" });
  });

  it("CMP-2 the button stands on a list that holds an ad of a category, and none on one that holds none; the choosing goes on when the list has read its ads anew uf:S1.61", () => {
    const { rerender } = render(<CompareOnList categories={[]} />);
    expect(screen.queryByTestId("compare-choose")).toBeNull();
    rerender(<CompareOnList categories={["art", CARS]} />);
    expect(screen.getByTestId("compare-choose")).toHaveAttribute("aria-pressed", "false");
    // the list reads its ads anew (a filter, an order): the choosing goes on when they are there
    press("compare-choose");
    rerender(<CompareOnList categories={[]} />);
    expect(screen.queryByTestId("compare-bar")).toBeNull();
    rerender(<CompareOnList categories={[CARS]} />);
    expect(screen.getByTestId("compare-choose")).toHaveAttribute("aria-pressed", "true");
  });

  it("CMP-3 a press draws the ticks and the bar; a fifth is refused in words; Done keeps the ads and takes the ticks away uf:S1.61 uf:S1.62 uf:S1.63", async () => {
    render(
      <Cards>
        <CompareOnList categories={[CARS]} />
      </Cards>,
    );
    fireEvent.click(await screen.findByTestId("compare-choose"));
    press("compare-open");
    expect(screen.getByTestId("compare-said")).toHaveTextContent(word("compare.few"));
    for (const id of [one, two, three, four]) fireEvent.click(tick(id));
    expect(tick(one)).toHaveAttribute("aria-checked", "true");
    expect(tick(one)).toHaveAccessibleName(fill(word("compare.tick"), { title: `ad ${one}` }));
    expect(count()).toBe(fill(word("compare.chosen"), { count: 4, most: 4 }));
    expect(screen.queryByTestId("compare-said")).toBeNull();
    fireEvent.click(tick(five));
    expect(screen.getByTestId("compare-said")).toHaveTextContent(
      fill(word("compare.full"), { most: 4 }),
    );
    expect(tick(five)).toHaveAttribute("aria-checked", "false");
    fireEvent.click(tick(four));
    expect(screen.queryByTestId("compare-said")).toBeNull();
    press("compare-done");
    expect(screen.queryByTestId("compare-tick")).toBeNull();
    expect(screen.getByTestId("compare-bar")).toHaveAttribute("data-choosing", "false");
    press("compare-open");
    expect(screen.getByTestId("compare-open")).toHaveAttribute(
      "href",
      `/compare-ads?ads=${one},${two},${three}`,
    );
    expect(compareList().from).toBe("/c/cars?sort=new");
    press("compare-clear");
    expect(screen.queryByTestId("compare-bar")).toBeNull();
  });

  it("CMP-4 an ad of another category is refused in words with a new comparison one press away uf:S1.62", async () => {
    compareAds([one, two], HOMES);
    render(
      <Cards>
        <CompareOnList categories={[CARS]} />
      </Cards>,
    );
    fireEvent.click(await screen.findByTestId("compare-choose"));
    fireEvent.click(tick(three));
    expect(screen.getByTestId("compare-said")).toHaveTextContent(word("compare.other"));
    press("compare-anew");
    expect(compareList()).toMatchObject({ category: CARS, ads: [three] });
    expect(tick(three)).toHaveAttribute("aria-checked", "true");
  });

  it("CMP-5 another category's list draws no bar of its own, and Add another opens the list with its ticks on, once uf:S1.63", async () => {
    compareAds([one], HOMES);
    resumeChoosing();
    const first = render(<CompareOnList categories={[CARS]} />);
    await screen.findByTestId("compare-bar");
    expect(screen.getByTestId("compare-choose")).toHaveAttribute("aria-pressed", "true");
    press("compare-choose");
    expect(screen.queryByTestId("compare-bar")).toBeNull();
    first.unmount();
    render(<CompareOnList categories={[CARS]} />);
    expect(await screen.findByTestId("compare-choose")).toHaveAttribute("aria-pressed", "false");
  });

  it("CMP-6 an ad's page adds the ad and takes it out; for another category it says so and offers a new comparison uf:S2.48", () => {
    render(<CompareOnAd publicId={one} category={CARS} ink="" />);
    expect(screen.queryByTestId("compare-bar")).toBeNull();
    press("compare-add");
    expect(screen.getByTestId("compare-add")).toHaveTextContent(word("compare.added"));
    expect(screen.getByTestId("compare-open")).toHaveTextContent(
      fill(word("compare.open"), { count: 1 }),
    );
    press("compare-open");
    expect(screen.getByTestId("compare-said")).toHaveTextContent(word("compare.few"));
    press("compare-add");
    expect(compareList().ads).toEqual([]);
    act(() => compareAds([two], HOMES));
    expect(screen.queryByTestId("compare-bar")).toBeNull();
    press("compare-add");
    expect(screen.getByTestId("compare-said")).toHaveTextContent(word("compare.other"));
    press("compare-anew");
    expect(compareList()).toMatchObject({ category: CARS, ads: [one] });
  });

  it("CMP-14 a category the catalogue's switch leaves out offers nothing: no button on its list, no tick on its card beside others, nothing on its ad's page uf:S1.61 uf:S2.48", () => {
    const list = render(<CompareOnList categories={["art", "unknown"]} />);
    expect(screen.queryByTestId("compare-choose")).toBeNull();
    list.unmount();
    render(<CompareOnList categories={["art", CARS]} />);
    press("compare-choose");
    const Tick = (category: string) => (
      <CompareTick publicId={one} categoryId={category} title={one} />
    );
    const art = render(Tick("art"));
    expect(art.container).toBeEmptyDOMElement();
    expect(render(Tick(CARS)).getByTestId("compare-tick")).toBeInTheDocument();
    expect(
      render(<CompareOnAd publicId={one} category="art" ink="" />).container,
    ).toBeEmptyDOMElement();
  });
});
