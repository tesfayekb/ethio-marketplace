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
const state = vi.hoisted(() => ({ pathname: "/" }));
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
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    activePanel: state.pathname.startsWith("/admin") ? "admin" : "marketplace",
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
  it("BRC-6 the Seller Centre's Settings page ends on Settings and reads no ad; Admin's Settings page ends on Settings after a link to Admin (LS3B, INC-1658) uf:S23.2 uf:A43.1", () => {
    state.pathname = "/my-listings/settings";
    const seller = render(<Breadcrumbs />);
    const trail = () => screen.getByRole("navigation", { name: en["shell.breadcrumbLabel"] });
    expect(trail().querySelector('[aria-current="page"]')).toHaveTextContent(
      en["settings.navLabel"],
    );
    expect(within(trail()).queryByText(en["nav.myListings"])).toBeNull();
    expect(screen.queryByTestId("breadcrumb-ad")).toBeNull();
    seller.unmount();
    for (const pathname of ["/admin/settings", "/admin/settings/"]) {
      state.pathname = pathname;
      const admin = render(<Breadcrumbs />);
      expect(trail().querySelector('[aria-current="page"]')).toHaveTextContent(
        en["settings.navLabel"],
      );
      expect(within(trail()).getByRole("link", { name: en["panel.admin"] })).toHaveAttribute(
        "href",
        "/admin",
      );
      expect(trail().querySelectorAll('[aria-current="page"]')).toHaveLength(1);
      admin.unmount();
    }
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
