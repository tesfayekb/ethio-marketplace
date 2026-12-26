import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * The header's Sign in (S6a.5, D11): a plain link to the sign-in page carrying the page the person
 * is on as its return, drawn from md up, and not drawn while the session is still unknown.
 */
const shell = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
const at = vi.hoisted(() => ({ href: "/" }));
vi.mock("@/components/shell-context", () => ({ useShell: () => shell.value }));
vi.mock("@/i18n", async () => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { ownValue: own } = await import("@/lib/own-key");
  return { useI18n: () => ({ ...i18nStandIn((key: string) => own(EN, key)), language: "en" }) };
});
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => () => {},
  useRouterState: ({ select }: { select: (s: object) => string }) =>
    select({
      location: { href: at.href, pathname: at.href.split("?")[0], search: {} },
      matches: [],
    }),
  Link: ({
    to,
    search,
    children,
    ...rest
  }: {
    to: string;
    search?: Record<string, string>;
    children: ReactNode;
  }) => {
    const query = new URLSearchParams(search ?? {}).toString();
    return (
      <a href={query ? `${to}?${query}` : String(to)} {...rest}>
        {children}
      </a>
    );
  },
}));
vi.mock("@/components/language-switcher", () => ({ LanguageSwitcher: () => null }));
vi.mock("@/components/shell/theme-toggle", () => ({ ThemeToggle: () => null }));
// L5 part 2 — the ☰'s marks read the admin navigation layer's store; no layer here.
vi.mock("@/components/shell/admin-nav-layer", async (original) => ({
  ...(await original<typeof import("@/components/shell/admin-nav-layer")>()),
  useAdminNav: () => null,
}));
vi.mock("@/components/brand/logo", () => ({ Logo: () => null }));

const { AppHeader } = await import("./app-header");

function signedOut(authLoading: boolean) {
  shell.value = {
    auth: "signedOut",
    authLoading,
    user: null,
    requestSignOut: vi.fn(),
    navOpen: false,
    setNavOpen: vi.fn(),
    signingOut: false,
    searchOpen: false,
    setSearchOpen: vi.fn(),
  };
}

describe("the header's Sign in", () => {
  it("UFP-37 Sign in is a link to the sign-in page that brings the person back, from md up, and not while the session is unknown uf:S6a.5", () => {
    at.href = "/c/vehicles?page=2";
    signedOut(false);
    const { unmount } = render(<AppHeader />);
    const link = screen.getByRole("link", { name: en["auth.signIn"] });
    expect(link).toHaveAttribute("data-testid", "header-sign-in");
    expect(link).toHaveAttribute(
      "href",
      `/auth?${new URLSearchParams({ return: "/c/vehicles?page=2" }).toString()}`,
    );
    expect(link.className.split(/\s+/)).toEqual(
      expect.arrayContaining(["hidden", "md:inline-flex"]),
    );
    unmount();

    signedOut(true);
    render(<AppHeader />);
    expect(screen.queryByTestId("header-sign-in")).toBeNull();
  });
});
