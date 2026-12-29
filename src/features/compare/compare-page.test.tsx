import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PublicListingDoc } from "@/features/ad-page/public-listing";
import { en } from "@/i18n/locales/en";
import { fill } from "@/lib/fill";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { clearCompare, compareAds, compareList, takeResume } from "./compare-list";
import { ComparePage, type ComparedAd } from "./compare-page";
import { categoryOrder } from "./compare-rows";

/** Stage 5 (L5K) — CMP-7 to CMP-13: the comparison's page, its rows and its ways out. */

const state = vi.hoisted(() => ({ went: vi.fn() }));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => state.went,
  Link: ({ to, hash, children, ...rest }: { to: string; hash?: string; children: ReactNode }) => (
    <a {...rest} href={hash === undefined ? to : `${to}#${hash}`}>
      {children}
    </a>
  ),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key) => ownValue(en, key)),
    entities: { map: {}, lang: "en" },
  }),
}));
vi.mock("@/components/shell/page-guide", () => ({ PageGuide: () => null }));
vi.mock("@/features/ad-page/approx-price", () => ({
  ApproxPrice: ({ amount, currency }: { amount: number; currency: string }) => (
    <i data-testid="approx">{`${amount} ${currency}`}</i>
  ),
}));
vi.mock("@/features/saved/heart-button", () => ({
  HeartButton: ({ publicId }: { publicId: string }) => <i data-testid={`heart-${publicId}`} />,
}));
vi.mock("@/features/categories/category-tree", () => ({
  useCategoryTree: () => ({ tree: { byId: new Map() } }),
  nearestCategoryPicture: () => null,
}));

const word = (key: string) => ownValue(en, key) ?? key;
const [one, two, three, four] = ["aaaaaaaaaa", "bbbbbbbbbb", "cccccccccc", "dddddddddd"] as const;

const question = (key: string, filter = true) => ({
  attribute_id: `id-${key}`,
  attr_key: key,
  attr_type: "text",
  name_en: `Q ${key}`,
  is_filterable: filter,
});
/** An ad that answers `answers`, a question ending in `?` being no filter of the category. */
function ad(id: string, answers: Record<string, string>, change = {}): ComparedAd {
  const given = {
    public_id: id,
    title: `Ad ${id}`,
    description: "",
    status: "active",
    is_sold: false,
    sold_word: null,
    reserved: false,
    published_at: "2026-12-01T10:00:00Z",
    tier: "regular",
    photos_soon: false,
    country: "KE",
    price: {
      mode: "fixed",
      amount: 100,
      currency: "KES",
      period: "once",
      bp: null,
      negotiable: false,
      unit: null,
      unit_text: null,
      unit_label: null,
      was: null,
      drop_at: null,
    },
    category: { id: "cars", slug: "cars", name_en: "Cars", name_am: null, illustration_url: null },
    attributes: answers,
    definitions: Object.keys(answers).map((key) => question(key, !key.endsWith("?"))),
    photos: [],
    cover_photo_id: null,
    places: { coverage: [], list: [{ id: "p", name_en: "Nairobi", name_am: null }], pin: null },
    seller: { alias: "s", business_name: null, previous_alias: null, member_since: null },
    contact_channels: [],
    counts: { views: 0, shares: 0, saves: 0 },
    viewer: { owner: false, saved: false },
    ...change,
  };
  const doc: PublicListingDoc = JSON.parse(JSON.stringify(given));
  return { id, kind: "ad", doc, canonical: `/l/${id}`, photoLinks: null };
}
const cells = (key: string) =>
  within(
    screen
      .getAllByTestId("compare-row")
      .find((row) => row.dataset["key"] === key) as Element as HTMLElement,
  )
    .getAllByTestId("compare-cell")
    .map((cell) => cell.textContent);
const keys = () => screen.getAllByTestId("compare-row").map((row) => row.dataset["key"]);
/** The ads a phone draws: a head hidden there carries the class that hides it. */
const onPhone = () =>
  screen
    .getAllByTestId("compare-head")
    .flatMap((head, at) => (head.className.includes("max-md:hidden") ? [] : [at + 1]));
const press = (testid: string) => fireEvent.click(screen.getByTestId(testid));

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  clearCompare();
  takeResume();
});

describe("Compare: the page (lane L5K)", () => {
  it("CMP-7 the rows stand in the category's order whichever ad knows them, filters before the rest; an answer an ad lacks says so uf:S32.2", () => {
    expect(
      categoryOrder([
        ["make", "fuel"],
        ["make", "model", "year"],
        ["year", "fuel", "color"],
      ]),
    ).toEqual(["make", "model", "year", "fuel", "color"]);
    render(
      <ComparePage
        ads={[
          ad(one, { make: "Audi", "extra?": "roof", year: "2025" }),
          ad(two, { make: "Audi", model: "A4", year: "2026" }),
        ]}
      />,
    );
    expect(keys()).toEqual([
      "price",
      "negotiable",
      "make",
      "model",
      "year",
      "extra?",
      "place",
      "posted",
      "seller",
      "since",
    ]);
    expect(screen.getAllByTestId("compare-group").map((group) => group.dataset["group"])).toEqual([
      "price",
      "facts",
      "more",
      "seller",
    ]);
    expect(cells("model")).toEqual([word("compare.notStated"), "A4"]);
    expect(cells("place")).toEqual(["Nairobi", "Nairobi"]);
    expect(screen.getAllByTestId("approx").map((line) => line.textContent)).toEqual([
      "100 KES",
      "100 KES",
    ]);
  });

  it("CMP-8 Only differences leaves the rows where the ads differ; one ad alone has no switch uf:S32.3", () => {
    const { rerender } = render(
      <ComparePage
        ads={[ad(one, { make: "Audi", year: "2025" }), ad(two, { make: "Audi", year: "2026" })]}
      />,
    );
    press("compare-differences");
    expect(keys()).toEqual(["year"]);
    press("compare-differences");
    expect(keys()).toContain("make");
    rerender(<ComparePage ads={[ad(one, { make: "Audi" })]} />);
    expect(screen.queryByTestId("compare-differences")).toBeNull();
  });

  it("CMP-9 a phone draws two ads: the arrows and a swipe bring the others, and an ad kept in view stays beside them uf:S32.4", () => {
    render(<ComparePage ads={[one, two, three, four].map((id) => ad(id, { make: id }))} />);
    const said = () => screen.getByTestId("compare-pair").textContent;
    const pair = (first: number, second: number) =>
      fill(word("compare.pair"), { first, second, count: 4 });
    expect([onPhone(), said()]).toEqual([[1, 2], pair(1, 2)]);
    press("compare-earlier");
    expect(onPhone()).toEqual([1, 2]);
    press("compare-later");
    press("compare-later");
    press("compare-later");
    expect([onPhone(), said()]).toEqual([[3, 4], pair(3, 4)]);
    const table = screen.getByTestId("compare-table");
    const swipe = (from: number, to: number) => {
      fireEvent.touchStart(table, { touches: [{ clientX: from }] });
      fireEvent.touchEnd(table, { changedTouches: [{ clientX: to }] });
    };
    swipe(100, 120);
    expect(onPhone()).toEqual([3, 4]);
    swipe(100, 200);
    expect(onPhone()).toEqual([2, 3]);
    const keep = () => screen.getAllByTestId("compare-keep")[2] as HTMLElement;
    fireEvent.click(keep());
    expect(keep()).toHaveAttribute("aria-pressed", "true");
    expect(onPhone()).toEqual([1, 3]);
    swipe(200, 100);
    swipe(200, 100);
    expect([onPhone(), said()]).toEqual([[3, 4], pair(3, 4)]);
    fireEvent.click(keep());
    expect(onPhone()).toEqual([1, 2]);
  });

  it("CMP-10 Remove takes an ad out of the address and of the list kept here; the heads and Contact lead to the ads uf:S32.1 uf:S32.7", () => {
    compareAds([one, two], "cars");
    render(<ComparePage ads={[ad(one, {}), ad(two, {})]} />);
    expect(
      screen.getAllByTestId("compare-head-link").map((link) => link.getAttribute("href")),
    ).toEqual([`/l/${one}`, `/l/${two}`]);
    expect(screen.getAllByTestId("compare-head-price")[0]).toHaveTextContent(/\d/);
    // L5M: the picture keeps its own shape (listing-picture.tsx): no height of the head's cuts it to a strip
    for (const link of screen.getAllByTestId("compare-head-link"))
      expect(link.firstElementChild?.className).not.toMatch(/\bh-|overflow/);
    expect(screen.getAllByTestId("compare-contact")[1]).toHaveAttribute(
      "href",
      `/l/${two}#contact`,
    );
    expect(screen.getByTestId(`heart-${one}`)).toBeInTheDocument();
    expect(screen.queryByTestId("compare-keep")).toBeNull();
    fireEvent.click(screen.getAllByTestId("compare-remove")[0] as HTMLElement);
    expect(state.went).toHaveBeenCalledWith({ href: `/compare-ads?ads=${two}`, replace: true });
    expect(compareList().ads).toEqual([two]);
  });

  it("CMP-11 Back leads to the list the ads were chosen on, or the category's; Add another opens it with these ads kept and its ticks on uf:S32.5", () => {
    const { unmount } = render(<ComparePage ads={[ad(one, {}), ad(two, {})]} />);
    press("compare-back");
    expect(state.went).toHaveBeenLastCalledWith({ href: "/c/cars" });
    unmount();
    compareAds([three], "homes", "/c/cars?sort=new&area=1");
    render(<ComparePage ads={[ad(one, {}), ad(two, {})]} />);
    press("compare-back");
    expect(state.went).toHaveBeenLastCalledWith({ href: "/c/cars?sort=new&area=1" });
    press("compare-more");
    expect(compareList()).toMatchObject({ category: "cars", ads: [one, two] });
    expect(takeResume()).toBe(true);
  });

  it("CMP-12 Share hands the address to the device, or copies it and says so uf:S32.5", async () => {
    const copy = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText: copy } });
    try {
      render(<ComparePage ads={[ad(one, {}), ad(two, {})]} />);
      press("compare-share");
      const said = await screen.findByTestId("compare-share-said");
      expect(said).toHaveTextContent(word("adPage.share.copied"));
      const url = `${window.location.origin}/compare-ads?ads=${one},${two}`;
      expect(copy).toHaveBeenCalledWith(url);
      copy.mockRejectedValueOnce(new Error("no"));
      press("compare-share");
      await waitFor(() =>
        expect(screen.getByTestId("compare-share-said")).toHaveTextContent(
          word("adPage.share.copyFailed"),
        ),
      );
      const share = vi.fn<(data: object) => Promise<void>>().mockRejectedValue(new Error("closed"));
      vi.stubGlobal("navigator", { share });
      press("compare-share");
      await waitFor(() =>
        expect(share).toHaveBeenCalledWith({ title: word("compare.title"), url }),
      );
      expect(screen.queryByTestId("compare-share-said")).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("CMP-13 an ad no longer public keeps its column and says so; no ad at all, and too many reads, each say what to do uf:S32.6", () => {
    const { rerender } = render(
      <ComparePage ads={[ad(one, { make: "Audi" }), { id: two, kind: "gone" }, ad(three, {})]} />,
    );
    expect(screen.getByTestId("compare-gone")).toHaveTextContent(word("compare.gone"));
    expect(cells("make")).toEqual(["Audi", "", word("compare.notStated")]);
    expect(screen.getAllByTestId("compare-contact")).toHaveLength(2);
    rerender(<ComparePage ads={[]} />);
    expect(screen.getByTestId("compare-empty")).toHaveTextContent(word("compare.empty"));
    expect(screen.getByTestId("compare-home")).toHaveAttribute("href", "/");
    rerender(<ComparePage ads={[{ id: one, kind: "rate" }]} />);
    fireEvent.click(screen.getByTestId("compare-failed-retry"));
    // the same address again reads its ads again
    expect(state.went).toHaveBeenLastCalledWith({ href: `/compare-ads?ads=${one}`, replace: true });
  });
});
