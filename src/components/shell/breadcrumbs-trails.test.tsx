import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * UF-1 Part 1 (DEC-493) — the breadcrumbs (S6c.2): a landmark named Breadcrumb whose first crumb
 * is a Home link to "/", and the current page as the trail's last, current crumb. Seams as
 * breadcrumbs.test.tsx's (router, shown path, shell, category tree); the words are the catalogue.
 */
const state = vi.hoisted(() => ({ pathname: "/", member: false }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    ...rest
  }: { children: ReactNode; to?: string } & Record<string, unknown>) => (
    <a href={to} data-testid={rest["data-testid"] as string}>
      {children}
    </a>
  ),
  useRouterState: ({ select }: { select?: (s: unknown) => unknown } = {}) => {
    const routerState = {
      matches: state.pathname.startsWith("/admin")
        ? [{ routeId: "/admin", staticData: { adminNav: true } }]
        : [],
      location: { pathname: state.pathname, search: {}, hash: "" },
    };
    return select ? select(routerState) : routerState;
  },
}));
vi.mock("@/components/shell/use-shown-pathname", () => ({
  useShownPathname: () => state.pathname,
  useShownSearch: (read: (search: object) => unknown) => read({}),
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    activePanel: state.pathname.startsWith("/admin")
      ? "admin"
      : state.member
        ? "account"
        : "marketplace",
    selectedCategorySlug: null,
  }),
}));
vi.mock("@/features/categories/category-tree", () => ({
  useCategoryTree: () => ({ tree: { nodes: [] } }),
  pathOf: () => [],
}));
vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { ownValue: own } = await import("@/lib/own-key");
  return {
    ...(await original<Record<string, unknown>>()),
    useI18n: () => ({
      ...i18nStandIn((key: string) => own(EN, key)),
      entities: { map: {}, lang: "en" },
      lang: "en",
    }),
  };
});

vi.mock("./seller-crumbs", () => ({
  MyListingCrumb: ({ listingId }: { listingId: string }) => (
    <span data-testid="breadcrumb-ad">{listingId}</span>
  ),
}));

const { Breadcrumbs } = await import("./breadcrumbs");

describe("UF-1 the breadcrumbs", () => {
  it("UFP-32 on an ad, sign-in, account and admin page the trail is named Breadcrumb, starts with Home and ends at the current page uf:S6c.2", () => {
    const pages = [
      ["/l/scratch-abcdefghjk", null],
      ["/auth", en["auth.signIn"]],
      ["/account", en["panel.account"]],
      ["/admin", en["panel.admin"]],
    ] as const;
    for (const [pathname, current] of pages) {
      state.pathname = pathname;
      const { unmount } = render(<Breadcrumbs />);
      const trail = screen.getByRole("navigation", { name: en["shell.breadcrumbLabel"] });
      expect(within(trail).getByRole("link", { name: en["nav.home"] })).toHaveAttribute(
        "href",
        "/",
      );
      if (current !== null) {
        expect(trail.querySelector('[aria-current="page"]')).toHaveTextContent(current);
      }
      unmount();
    }
  });
  it("BRC-7 every page of the account and every public page ends on its own name: Home › Help, Home › Help › Contact us, Home › Account › My requests, Home › Account › Messages, Home › Why ads are refused (INC-1756; DEC-747) uf:S6c.2", () => {
    const trails: [string, (string | null)[][]][] = [
      [
        "/help",
        [
          ["Home", "/"],
          ["Help", null],
        ],
      ],
      [
        "/help/contact",
        [
          ["Home", "/"],
          ["Help", "/help"],
          ["Contact us", null],
        ],
      ],
      [
        "/help/confirm",
        [
          ["Home", "/"],
          ["Help", null],
        ],
      ],
      [
        "/account/requests",
        [
          ["Home", "/"],
          ["Account", "/account"],
          ["My requests", null],
        ],
      ],
      [
        "/account/messages",
        [
          ["Home", "/"],
          ["Account", "/account"],
          ["Messages", null],
        ],
      ],
      [
        "/account/legal/3b241101",
        [
          ["Home", "/"],
          ["Account", "/account"],
          ["Legal", "/account/legal"],
        ],
      ],
      [
        "/why-refused",
        [
          ["Home", "/"],
          ["Why ads are refused", null],
        ],
      ],
      [
        "/privacy",
        [
          ["Home", "/"],
          ["Privacy", null],
        ],
      ],
    ];
    state.member = true;
    for (const [pathname, want] of trails) {
      state.pathname = pathname;
      const { unmount } = render(<Breadcrumbs />);
      const crumbs = [...screen.getByTestId("breadcrumb-track").querySelectorAll("[data-testid]")];
      expect(
        crumbs.map((one) => [one.textContent, one.getAttribute("href")]),
        pathname,
      ).toEqual(want);
      unmount();
    }
    // DEC-747 — one trail for every reader: a visitor's Help and Contact us read the same.
    state.member = false;
    state.pathname = "/help";
    const help = render(<Breadcrumbs />);
    expect(screen.getByTestId("breadcrumb-page")).toHaveTextContent("Help");
    expect(screen.queryByTestId("breadcrumb-owner")).toBeNull();
    help.unmount();
    state.pathname = "/help/contact";
    render(<Breadcrumbs />);
    expect(screen.getByTestId("breadcrumb-page")).toHaveTextContent("Contact us");
    expect(screen.getByTestId("breadcrumb-owner")).toHaveTextContent("Help");
    expect(screen.getByTestId("breadcrumb-owner")).toHaveAttribute("href", "/help");
  });
  it("BRC-6 Seller settings ends on its own name and reads no ad; My settings ends on its own name after a link to the account (LS3B, INC-1658, DEC-702) uf:S23.2", () => {
    state.pathname = "/my-listings/settings";
    const seller = render(<Breadcrumbs />);
    const trail = () => screen.getByRole("navigation", { name: en["shell.breadcrumbLabel"] });
    expect(trail().querySelector('[aria-current="page"]')).toHaveTextContent(en["settings.seller"]);
    expect(en["settings.seller"]).toBe("Seller settings");
    expect(within(trail()).queryByText(en["nav.myListings"])).toBeNull();
    expect(screen.queryByTestId("breadcrumb-ad")).toBeNull();
    seller.unmount();
    state.pathname = "/settings";
    render(<Breadcrumbs />);
    expect(trail().querySelector('[aria-current="page"]')).toHaveTextContent(
      en["settings.navLabel"],
    );
    expect(en["settings.navLabel"]).toBe("My settings");
    expect(trail().querySelectorAll('[aria-current="page"]')).toHaveLength(1);
    expect(screen.queryByTestId("breadcrumb-admin-settings")).toBeNull();
  });
  it("BRC-5 a fixed page under My listings ends on its own name and reads no ad (INC-1657); an ad's page still draws its ad crumb", async () => {
    state.pathname = "/my-listings/notifications";
    const fixed = render(<Breadcrumbs />);
    const trail = screen.getByRole("navigation", { name: en["shell.breadcrumbLabel"] });
    expect(trail.querySelector('[aria-current="page"]')).toHaveTextContent(en["nav.notifications"]);
    expect(within(trail).queryByText(en["nav.myListings"])).toBeNull();
    expect(screen.queryByTestId("breadcrumb-ad")).toBeNull();
    fixed.unmount();
    state.pathname = "/my-listings/notifications/";
    const slashed = render(<Breadcrumbs />);
    expect(screen.queryByTestId("breadcrumb-ad")).toBeNull();
    slashed.unmount();
    state.pathname = "/my-listings/3b241101-e2bb-4255-8caf-4136c566a962";
    render(<Breadcrumbs />);
    expect(await screen.findByTestId("breadcrumb-ad")).toHaveTextContent(
      "3b241101-e2bb-4255-8caf-4136c566a962",
    );
  });
});
