import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { en } from "@/i18n/locales/en";

/**
 * Cursor 8c-3c (INC-1278) — the e-mail return's and the reset landing's states the list had with
 * no test: checking, confirmed with Continue, the `return` it goes on to, the sign-in code that did
 * not load, no session with Back, and the reset's spent link with its way back to a new one.
 * Seams (DEC-026): the router, the verification read, the session read and the landing after
 * sign-in; the words are the real catalogues.
 */
const navigate = vi.hoisted(() => vi.fn());
const where = vi.hoisted(() => ({ searchStr: "" }));
const verification = vi.hoisted(() => ({ answer: vi.fn() }));
const session = vi.hoisted(() => ({ read: vi.fn() }));
const legal = vi.hoisted(() => ({ landAfterSignIn: vi.fn() }));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: Record<string, unknown>) => ({ options }),
  useNavigate: () => navigate,
  Link: ({ children, to, ...rest }: { children: ReactNode; to?: string }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  useLocation: ({ select }: { select: (location: { searchStr: string }) => unknown }) =>
    select({ searchStr: where.searchStr }),
}));
vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { ownValue: own } = await import("@/lib/own-key");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useI18n: () => ({ ...i18nStandIn((key: string) => own(EN, key)), language: "en" }),
  };
});
vi.mock("@/features/auth/email-verification", () => ({
  completeEmailVerification: verification.answer,
}));
vi.mock("@/features/auth/auth-service", () => ({
  sessionRehydration: session.read,
  completePasswordReset: vi.fn(),
}));
vi.mock("@/features/legal/use-legal-gate", () => legal);

const { Route: CallbackRoute } = await import("@/routes/auth_.callback");
const { Route: ResetRoute } = await import("@/routes/auth_.reset");
const componentOf = (route: unknown) =>
  (route as { options: { component: ComponentType } }).options.component;

function draw(Screen: ComponentType) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <Screen />
    </QueryClientProvider>,
  );
}

const never = () => new Promise<never>(() => undefined);

describe("Cursor 8c-3c — the e-mail return's states", () => {
  beforeEach(() => {
    navigate.mockReset();
    legal.landAfterSignIn.mockReset();
    verification.answer.mockReset();
    where.searchStr = "";
  });

  it("UFP-38 while the link is read the page says it is checking and offers nothing uf:S16.4", () => {
    verification.answer.mockImplementation(never);
    draw(componentOf(CallbackRoute));
    expect(screen.getByText(en["auth.checking"])).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("UFP-39 a confirmed address with nowhere to go says so, and Continue lands after sign-in uf:S16.5", async () => {
    verification.answer.mockResolvedValue({ ok: true });
    draw(componentOf(CallbackRoute));
    expect(
      await screen.findByRole("heading", { name: en["auth.confirmedTitle"] }),
    ).toBeInTheDocument();
    expect(legal.landAfterSignIn).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: en["auth.continue"] }));
    expect(legal.landAfterSignIn).toHaveBeenCalledWith(expect.objectContaining({ href: "/" }));
  });

  it("UFP-40 a confirmed address with a same-site return goes there at once, in place of this page uf:S16.6", async () => {
    where.searchStr = "?return=%2Fsaved%3Ftab%3D2";
    verification.answer.mockResolvedValue({ ok: true });
    draw(componentOf(CallbackRoute));
    await waitFor(() =>
      expect(legal.landAfterSignIn).toHaveBeenCalledWith(
        expect.objectContaining({ href: "/saved?tab=2", replace: true }),
      ),
    );
  });

  it("UFP-41 an outside return is never followed: the confirmed page waits for Continue", async () => {
    where.searchStr = "?return=https%3A%2F%2Fexample.test%2F";
    verification.answer.mockResolvedValue({ ok: true });
    draw(componentOf(CallbackRoute));
    await screen.findByRole("heading", { name: en["auth.confirmedTitle"] });
    expect(legal.landAfterSignIn).not.toHaveBeenCalled();
  });

  it("UFP-42 when the sign-in code did not load the page says so in place with Refresh, never a dead link uf:S16.7", async () => {
    verification.answer.mockResolvedValue({ ok: false, unavailable: true });
    draw(componentOf(CallbackRoute));
    expect(await screen.findByTestId("auth-callback-load-failed")).toBeInTheDocument();
    expect(screen.getByTestId("auth-callback-refresh")).toBeInTheDocument();
    expect(screen.queryByText(en["auth.linkInvalid"])).toBeNull();
  });

  it("UFP-43 a link opened where no one is signed in says so, and Back goes to sign in uf:S16.8", async () => {
    verification.answer.mockResolvedValue({ ok: false, hadError: false });
    draw(componentOf(CallbackRoute));
    expect(
      await screen.findByRole("heading", { name: en["auth.noSessionTitle"] }),
    ).toBeInTheDocument();
    expect(screen.queryByText(en["auth.linkInvalid"])).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: en["auth.backToSignIn"] }));
    expect(navigate).toHaveBeenCalledWith({ to: "/auth", search: {} });
  });
});

describe("Cursor 8c-3c — the reset landing's states", () => {
  beforeEach(() => {
    navigate.mockReset();
    session.read.mockReset();
  });

  it("UFP-44 while the reset link's session is read the page says it is checking and draws no form uf:S17.9", () => {
    session.read.mockImplementation(never);
    draw(componentOf(ResetRoute));
    expect(screen.getByText(en["auth.checking"])).toBeInTheDocument();
    expect(document.getElementById("reset-password")).toBeNull();
  });

  it("UFP-45 a spent reset link says so with no form, and its button asks for a new link; under it the page's last line is Trouble signing in? with Help uf:S17.10 uf:S17.11", async () => {
    session.read.mockResolvedValue("none");
    draw(componentOf(ResetRoute));
    expect(
      await screen.findByRole("heading", { name: en["auth.resetLinkInvalid"] }, { timeout: 3_000 }),
    ).toBeInTheDocument();
    expect(session.read).toHaveBeenCalledTimes(2);
    expect(document.getElementById("reset-password")).toBeNull();
    expect(screen.getByTestId("auth-trouble")).toHaveTextContent("Trouble signing in?");
    expect(screen.getByRole("link", { name: "Help" })).toHaveAttribute("href", "/help");
    fireEvent.click(screen.getByRole("button", { name: en["auth.resetTitle"] }));
    expect(navigate).toHaveBeenCalledWith({ to: "/auth", search: { view: "forgot" } });
  });
});
