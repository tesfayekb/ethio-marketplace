import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { FIND_SORTS } from "@/features/feed/find-spec";

import { FindButtons } from "./find-buttons";

/**
 * L5A2 (ruling 3) — FBAR-1 and FBAR-2: the find bar's two buttons, all a plain list's first
 * paint draws of the bar. The words are the real catalogues.
 */
const site = vi.hoisted(() => ({ language: "en" }));
vi.mock("@/i18n", async () => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    useI18n: () => ({ ...i18nStandIn(site.language === "am" ? AM : EN, site.language) }),
  };
});

describe("the find bar's two buttons (L5A2, ruling 3)", () => {
  beforeEach(() => {
    site.language = "en";
  });

  it("FBAR-1 the Filters button is named, carries the badge it is given and none for no filter, and says its press and a first pointer or focus uf:S1.23", () => {
    const onOpen = vi.fn();
    const onApproach = vi.fn();
    const view = render(
      <FindButtons testid="find" badge={0} sort="best" onOpen={onOpen} onApproach={onApproach} />,
    );
    const button = screen.getByRole("button", { name: "Filters" });
    expect(button).toHaveAttribute("data-testid", "find-filters");
    expect(button).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.queryByTestId("find-filters-count")).toBeNull();
    fireEvent.pointerEnter(button);
    fireEvent.focus(button);
    expect(onApproach).toHaveBeenCalledTimes(2);
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(button);
    expect(onOpen).toHaveBeenCalledExactlyOnceWith("filters");
    view.rerender(<FindButtons testid="find" badge={4} sort="best" onOpen={onOpen} />);
    expect(screen.getByTestId("find-filters-count")).toHaveTextContent("4");
    expect(screen.getByTestId("find-filters")).toBe(button);
    view.unmount();
    site.language = "am";
    render(<FindButtons testid="find" badge={0} sort="best" onOpen={onOpen} />);
    expect(screen.getByRole("button", { name: am["prim.table.filters"] })).toBeInTheDocument();
  });

  it("FBAR-2 the Sort button names each order, in both languages, and says its press and a first pointer or focus uf:S1.23", () => {
    const onOpen = vi.fn();
    const onApproach = vi.fn();
    const names = {
      best: "find.sort.best",
      new: "find.sort.new",
      price_asc: "find.sort.priceAsc",
      price_desc: "find.sort.priceDesc",
    } as const;
    for (const sort of FIND_SORTS) {
      for (const [language, words] of [
        ["en", en],
        ["am", am],
      ] as const) {
        site.language = language;
        const view = render(
          <FindButtons
            testid="find"
            badge={0}
            sort={sort}
            onOpen={onOpen}
            onApproach={onApproach}
          />,
        );
        expect(screen.getByTestId("find-sort").textContent).toBe(
          words["find.sort.button"].replace("{order}", words[names[sort]]),
        );
        view.unmount();
      }
    }
    site.language = "en";
    render(
      <FindButtons testid="find" badge={0} sort="best" onOpen={onOpen} onApproach={onApproach} />,
    );
    const button = screen.getByRole("button", { name: "Sort: Recommended" });
    expect(button).toHaveAttribute("aria-haspopup", "dialog");
    fireEvent.pointerEnter(button);
    fireEvent.focus(button);
    expect(onApproach).toHaveBeenCalledTimes(2);
    fireEvent.click(button);
    expect(onOpen).toHaveBeenCalledExactlyOnceWith("sort");
  });

  it("FBAR-16 on a phone each button still says its word: Filters under its icon, and a search's order button Sort, with the order itself for a screen reader; a plain list's keeps the order uf:S1.23", () => {
    const words = () => [...screen.getByTestId("find-sort").querySelectorAll("span")];
    const view = render(<FindButtons testid="find" badge={0} sort="best" onOpen={() => {}} />);
    expect(screen.getByText("Filters")).not.toHaveClass("max-md:sr-only");
    expect(words()).toHaveLength(1);
    expect(words()[0]).not.toHaveClass("max-md:sr-only");
    for (const [language, words_] of [
      ["en", en],
      ["am", am],
    ] as const) {
      site.language = language;
      view.rerender(<FindButtons testid="find" badge={0} sort="best" onOpen={() => {}} short />);
      expect(words()[0]).toHaveClass("max-md:sr-only");
      expect(words()[1]).toHaveClass("md:hidden");
      expect(words()[1]).toHaveTextContent(words_["find.sort.short"]);
      const name = words_["find.sort.button"].replace("{order}", words_["find.sort.best"]);
      expect(screen.getByRole("button", { name })).toBe(screen.getByTestId("find-sort"));
      expect(name).toContain(words_["find.sort.short"]);
    }
  });

  it("FBAR-14 the row keeps a place for the results line only when its caller asks for one, and hands it over", () => {
    const onCountSlot = vi.fn();
    const view = render(<FindButtons testid="find" badge={0} sort="best" onOpen={() => {}} />);
    expect(view.container.firstElementChild?.children).toHaveLength(2);
    view.unmount();
    const slotted = render(
      <FindButtons
        testid="find"
        badge={0}
        sort="best"
        onOpen={() => {}}
        onCountSlot={onCountSlot}
      />,
    );
    const row = slotted.container.firstElementChild;
    expect(row?.children).toHaveLength(3);
    expect(onCountSlot).toHaveBeenCalledWith(row?.children[2]);
    expect(row?.children[2]).toBeEmptyDOMElement();
  });
});
