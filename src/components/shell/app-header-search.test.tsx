import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * UF-1 Part 1 (DEC-493) — the phone's search toggle (S6a.2). The shell holds `searchOpen`
 * and draws SearchRow while it is true (app-shell.tsx:1160); this harness holds the same
 * state so the header's toggle and the row's two ways out are pressed as a person does.
 * L5B (SBOX) — the box asks: the router is a held address and a watched navigate.
 */
const shell = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
const router = vi.hoisted(() => ({
  at: { pathname: "/", search: {} as Record<string, unknown> },
  /** The pages the router has committed; none: the location stands in. */
  matches: [] as { routeId: string; pathname: string; search: Record<string, unknown> }[],
  navigate: vi.fn(),
}));
vi.mock("@/components/shell-context", () => ({ useShell: () => shell.value }));
vi.mock("@/i18n", async () => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { ownValue: own } = await import("@/lib/own-key");
  return { useI18n: () => ({ ...i18nStandIn((key: string) => own(EN, key)), language: "en" }) };
});
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => router.navigate,
  useRouterState: ({ select }: { select: (state: object) => unknown }) =>
    select({ location: router.at, matches: router.matches }),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={String(to)} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/components/language-switcher", () => ({ LanguageSwitcher: () => null }));
vi.mock("@/components/shell/theme-toggle", () => ({ ThemeToggle: () => null }));
vi.mock("@/components/shell/sign-in-link", () => ({ SignInLink: () => null }));
// L5 part 2 — the ☰'s marks read the admin navigation layer's store; no layer here.
vi.mock("@/components/shell/admin-nav-layer", async (original) => ({
  ...(await original<typeof import("@/components/shell/admin-nav-layer")>()),
  useAdminNav: () => null,
}));
vi.mock("@/components/brand/logo", () => ({ Logo: () => null }));
// L5B3 — the matches panel is its own part (search-matches.test.tsx); a stand-in shows what it is handed.
vi.mock("@/components/shell/search-matches", () => ({
  SearchMatches: ({ typed, onPick }: { typed: string; onPick: () => void }) => (
    <button type="button" data-testid="matches-stand-in" onClick={onPick}>
      {typed}
    </button>
  ),
}));

const { AppHeader, SearchRow } = await import("./app-header");

function Harness() {
  const [searchOpen, setSearchOpen] = useState(false);
  shell.value = {
    auth: "signedOut",
    authLoading: false,
    user: null,
    requestSignOut: vi.fn(),
    navOpen: false,
    setNavOpen: vi.fn(),
    signingOut: false,
    searchOpen,
    setSearchOpen,
  };
  return (
    <>
      <AppHeader />
      {searchOpen ? <SearchRow onClose={() => setSearchOpen(false)} /> : null}
    </>
  );
}

beforeEach(() => {
  router.at = { pathname: "/", search: {} };
  router.matches = [];
  router.navigate.mockReset();
});

describe("the search box asks (L5B)", () => {
  const box = () => screen.getByTestId<HTMLInputElement>("search-inline-input");
  const send = (words: string, form = "search-inline", field = box()) => {
    fireEvent.change(field, { target: { value: words } });
    fireEvent.submit(screen.getByTestId(form));
  };

  it("SBOX-1 the words open the list of every ad, from any page but a category's, which keeps its category; a new search is a new find uf:S1.43", () => {
    router.at = { pathname: "/", search: { sort: "new", f: "fuel:diesel" } };
    const home = render(<Harness />);
    send("  lamp oil ");
    expect(router.navigate).toHaveBeenLastCalledWith({ to: "/", search: { q: "lamp oil" } });
    home.unmount();
    router.at = { pathname: "/account/saved", search: { q: "not a list's" } };
    const saved = render(<Harness />);
    expect(box()).toHaveValue("");
    send("2012");
    expect(router.navigate).toHaveBeenLastCalledWith({ to: "/", search: { q: 2012 } });
    saved.unmount();
    router.at = { pathname: "/c/scratch-lamps", search: { f: "fuel:diesel" } };
    render(<Harness />);
    send("lamp");
    expect(router.navigate).toHaveBeenLastCalledWith({
      to: "/c/$slug",
      params: { slug: "scratch-lamps" },
      search: { q: "lamp" },
    });
  });

  it("SBOX-2 the box holds the words of the list on the screen, takes eighty characters, and asks nothing when it is empty; before the page's code arrives the form goes to the list of every ad uf:S1.43", () => {
    router.at = { pathname: "/c/scratch-lamps", search: { q: "lamp" } };
    const view = render(<Harness />);
    expect(box()).toHaveValue("lamp");
    expect(box()).toHaveAttribute("maxlength", "80");
    expect(box()).toHaveAttribute("name", "q");
    expect(screen.getByTestId("search-inline")).toHaveAttribute("action", "/");
    send("   ");
    expect(router.navigate).not.toHaveBeenCalled();
    // Back to the words before: the box follows the address.
    router.at = { pathname: "/", search: { q: "wick" } };
    view.rerender(<Harness />);
    expect(box()).toHaveValue("wick");
    // An ad is opened and its page has not come yet: the list is still drawn, and so are its words.
    router.matches = [{ routeId: "/", pathname: "/", search: { q: "wick" } }];
    router.at = { pathname: "/l/a-lamp", search: {} };
    view.rerender(<Harness />);
    expect(box()).toHaveValue("wick");
    router.matches = [{ routeId: "/l/$slug", pathname: "/l/a-lamp", search: {} }];
    view.rerender(<Harness />);
    expect(box()).toHaveValue("");
  });

  it("SBOX-3 on a phone a search closes its row and an empty one leaves it open uf:S1.43", () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId("search-toggle"));
    const field = () => screen.getByTestId<HTMLInputElement>("search-input");
    send(" ", "search-row", field());
    expect(screen.getByTestId("search-row")).toBeInTheDocument();
    send("lamp", "search-row", field());
    expect(router.navigate).toHaveBeenCalledWith({ to: "/", search: { q: "lamp" } });
    expect(screen.queryByTestId("search-row")).toBeNull();
  });
});

describe("the search box shows matches while typing, and has a button (L5B3, DEC-859)", () => {
  const box = () => screen.getByTestId<HTMLInputElement>("search-inline-input");

  it("SBOX-4 the Search button asks as Enter does, in the wide header and in the phone's row uf:S1.52", () => {
    render(<Harness />);
    const wide = within(screen.getByTestId("search-inline")).getByTestId("search-submit");
    expect(wide).toHaveAccessibleName(en["shell.searchButton"]);
    // a submit button by the form's own default, before the page's code has arrived too
    expect(wide).toHaveProperty("type", "submit");
    expect(wide).not.toHaveAttribute("type");
    fireEvent.click(screen.getByTestId("search-toggle"));
    const row = within(screen.getByTestId("search-row")).getByTestId("search-submit");
    expect(row).toHaveProperty("type", "submit");
    expect(row).toHaveAccessibleName(en["shell.searchButton"]);
  });

  it("SBOX-5 the matches open at the first typed character with the typed words, and close on a pick, on a search, on Escape and when the focus leaves the box uf:S1.53", async () => {
    render(<Harness />);
    expect(screen.queryByTestId("matches-stand-in")).toBeNull();
    const type = (words: string) => fireEvent.change(box(), { target: { value: words } });
    type("ba");
    expect(await screen.findByTestId("matches-stand-in")).toHaveTextContent("ba");
    // a pick
    fireEvent.click(screen.getByTestId("matches-stand-in"));
    expect(screen.queryByTestId("matches-stand-in")).toBeNull();
    // a search
    type("bar");
    expect(await screen.findByTestId("matches-stand-in")).toHaveTextContent("bar");
    fireEvent.submit(screen.getByTestId("search-inline"));
    expect(screen.queryByTestId("matches-stand-in")).toBeNull();
    // Escape
    type("barb");
    expect(await screen.findByTestId("matches-stand-in")).toBeInTheDocument();
    fireEvent.keyDown(box(), { key: "Escape" });
    expect(screen.queryByTestId("matches-stand-in")).toBeNull();
    // the focus leaves the form; a move inside it does not close
    type("barbe");
    const stand = await screen.findByTestId("matches-stand-in");
    fireEvent.blur(box(), { relatedTarget: stand });
    expect(screen.getByTestId("matches-stand-in")).toBeInTheDocument();
    fireEvent.blur(box(), { relatedTarget: document.body });
    expect(screen.queryByTestId("matches-stand-in")).toBeNull();
  });

  it("SBOX-7 the box's × stands while it holds words, takes them and the search on the screen away, and keeps the category; with nothing searched it only empties the box uf:S1.54", () => {
    router.at = { pathname: "/", search: {} };
    const plain = render(<Harness />);
    expect(screen.queryByTestId("search-clear")).toBeNull();
    fireEvent.change(box(), { target: { value: "lamp" } });
    fireEvent.click(screen.getByRole("button", { name: en["shell.searchClear"] }));
    expect(box()).toHaveValue("");
    expect(router.navigate).not.toHaveBeenCalled();
    plain.unmount();
    for (const [pathname, to] of [
      ["/", { to: "/", search: {} }],
      ["/c/lamps", { to: "/c/$slug", params: { slug: "lamps" }, search: {} }],
    ] as const) {
      router.at = { pathname, search: { q: "lamp" } };
      router.navigate.mockClear();
      const view = render(<Harness />);
      expect(box()).toHaveValue("lamp");
      const clear = screen.getByTestId("search-clear");
      // the press keeps the focus in the box
      expect(fireEvent.mouseDown(clear)).toBe(false);
      fireEvent.click(clear);
      expect(box()).toHaveValue("");
      expect(router.navigate).toHaveBeenCalledTimes(1);
      expect(router.navigate).toHaveBeenCalledWith(to);
      view.unmount();
    }
  });

  it("SBOX-8 on a phone the row has one ×: with words it clears them and stays open, with none it closes the row uf:S1.54", () => {
    router.at = { pathname: "/", search: { q: "lamp" } };
    render(<Harness />);
    fireEvent.click(screen.getByTestId("search-toggle"));
    const row = within(screen.getByTestId("search-row"));
    expect(row.queryByRole("button", { name: en["shell.searchClose"] })).toBeNull();
    fireEvent.click(row.getByRole("button", { name: en["shell.searchClear"] }));
    expect(router.navigate).toHaveBeenCalledWith({ to: "/", search: {} });
    expect(screen.getByTestId("search-input")).toHaveValue("");
    fireEvent.click(row.getByRole("button", { name: en["shell.searchClose"] }));
    expect(screen.queryByTestId("search-row")).toBeNull();
  });

  it("SBOX-6 on a phone a pick closes the search row with its matches uf:S1.53", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId("search-toggle"));
    fireEvent.change(screen.getByTestId("search-input"), { target: { value: "lamp" } });
    fireEvent.click(await screen.findByTestId("matches-stand-in"));
    expect(screen.queryByTestId("search-row")).toBeNull();
  });
});

describe("UF-1 the phone's search toggle", () => {
  it("UFP-29 the search toggle opens the search row; Close search and Escape close it uf:S6a.2", () => {
    render(<Harness />);
    const toggle = screen.getByTestId("search-toggle");
    expect(toggle).toHaveAccessibleName(en["shell.searchLabel"]);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("search-row")).toBeNull();

    fireEvent.click(toggle);
    expect(screen.getByTestId("search-row")).toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("search-input")).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: en["shell.searchClose"] }));
    expect(screen.queryByTestId("search-row")).toBeNull();

    fireEvent.click(toggle);
    fireEvent.keyDown(screen.getByTestId("search-input"), { key: "Escape" });
    expect(screen.queryByTestId("search-row")).toBeNull();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
