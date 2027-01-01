import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { en } from "@/i18n/locales/en";
import { SIGN_OUT_LANDING } from "@/lib/sign-out-landing";
import { TAP_TICK_KEY } from "@/lib/press";

/**
 * Cursor 8c-3c (INC-1278) — the settings page's rows the list had with no test: the session check,
 * the deactivated banner, the Guide, This device's tap tick, the live guard and the methods read
 * again after a password is removed. Seams (DEC-026): the router, the shell's store, the MFA hook,
 * the auth service and the Supabase door; the words are the real catalogues.
 */
const navigate = vi.hoisted(() => vi.fn());
const shell = vi.hoisted(() => ({
  value: { user: { id: "u-1" } as { id: string } | null, authLoading: false },
}));
const door = vi.hoisted(() => ({
  held: false,
  status: "active" as "active" | "deactivated",
}));
const service = vi.hoisted(() => ({
  getIdentities: vi.fn(),
  hasPassword: vi.fn(),
  pendingEmail: vi.fn(),
  removeOwnPassword: vi.fn(),
  changePassword: vi.fn(),
  changeEmail: vi.fn(),
  signOutOtherDevices: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: Record<string, unknown>) => ({ options }),
  useNavigate: () => navigate,
  useRouterState: ({ select }: { select?: (s: { matches: unknown[] }) => unknown } = {}) =>
    select ? select({ matches: [] }) : null,
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest} onClickCapture={(event) => event.preventDefault()}>
      {children}
    </a>
  ),
}));
vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { ownValue: own } = await import("@/lib/own-key");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useStringsLayers: () => ({ state: "ready" }),
    useI18n: () => ({
      ...i18nStandIn((key: string) => own(EN, key)),
      language: "en",
      star: null,
      publicLanguages: [],
    }),
  };
});
vi.mock("@/components/shell-context", () => ({ useShell: () => shell.value }));
// The Notifications section has its own states test (notice-settings.test.tsx); here, its place.
vi.mock("@/features/notices/notice-settings", () => ({
  NoticeSettings: ({ panel, quiet }: { panel: string; quiet?: boolean }) => (
    <div
      data-testid="notice-settings-stub"
      data-panel={panel}
      data-quiet={String(quiet ?? false)}
    />
  ),
}));
// The Messages section has its own states test (seen-setting.test.tsx); here, its place.
vi.mock("@/features/messages/seen-setting", () => ({
  SeenSetting: () => <div data-testid="seen-setting-stub" />,
}));
vi.mock("@/features/auth/mfa/use-mfa", () => ({
  useMfa: () => ({
    factors: [],
    aal: { current: "aal1", next: "aal1" },
    pending: null,
    busy: false,
    errorKey: null,
    successKey: null,
    startEnrollment: vi.fn(),
    confirmEnrollment: vi.fn(),
    cancelEnrollment: vi.fn(),
    removeFactor: vi.fn(),
  }),
}));
vi.mock("@/features/auth/auth-service", () => service);
vi.mock("@/lib/supabase-door", () => ({
  getSupabase: () =>
    door.held
      ? new Promise(() => undefined)
      : Promise.resolve({
          from: () => ({
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: { account_status: door.status },
                  error: null,
                }),
              }),
            }),
          }),
        }),
  currentSession: async () => ({
    failed: false,
    session: { user: { created_at: "2026-01-01T00:00:00Z" } },
  }),
}));

const { Route } = await import("@/routes/settings");
const componentOf = (route: unknown) =>
  (route as { options: { component: ComponentType } }).options.component;
const Settings = componentOf(Route);

/** The page's first render is cold (INC-575, settings-messages.test.tsx): the wait is sized for it. */
const FIRST_RENDER_MS = 5_000;

async function drawn() {
  const view = render(<Settings />);
  await screen.findByTestId("password-method", undefined, { timeout: FIRST_RENDER_MS });
  return view;
}

const BOTH_METHODS = {
  ok: true,
  identities: [
    { identityId: "id-email", provider: "email", lastUsedAt: null },
    { identityId: "id-google", provider: "google", lastUsedAt: null },
  ],
};

describe("Cursor 8c-3c — the settings page's states", () => {
  beforeEach(() => {
    for (const fn of Object.values(service)) fn.mockReset();
    navigate.mockReset();
    service.getIdentities.mockResolvedValue(BOTH_METHODS);
    service.hasPassword.mockResolvedValue({ ok: true, hasPassword: true });
    service.pendingEmail.mockResolvedValue({ ok: true, pendingEmail: null });
    shell.value = { user: { id: "u-1" }, authLoading: false };
    door.held = false;
    door.status = "active";
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    globalThis.localStorage.removeItem(TAP_TICK_KEY);
  });

  it("UFM-24 while the session is checked the page says so and draws no section uf:S18.2", async () => {
    door.held = true;
    render(<Settings />);
    expect(await screen.findByText(en["auth.checking"])).toBeInTheDocument();
    expect(screen.queryByTestId("settings-page-shell")).toBeNull();
    expect(service.getIdentities).not.toHaveBeenCalled();
  });

  it("UFM-25 a deactivated account sees the banner above its sections; an active one does not uf:S18.17", async () => {
    door.status = "deactivated";
    await drawn();
    expect(screen.getByTestId("account-deactivated-banner")).toHaveTextContent(
      en["account.deactivatedBanner"],
    );
  });

  it("UFM-26 an active account draws no deactivated banner", async () => {
    await drawn();
    expect(screen.queryByTestId("account-deactivated-banner")).toBeNull();
  });

  it("UFM-27 the Guide button opens the settings guide, whose next step is the account page uf:S18.18", async () => {
    await drawn();
    const control = screen.getByRole("button", { name: en["prim.guide.open"] });
    expect(control).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(control);
    expect(await screen.findByTestId("settings-guide-body")).toHaveTextContent(
      en["settings.guide.what"],
    );
    expect(control).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("settings-guide-next")).toHaveAttribute("href", "/account");
  });

  it("SGG-1 the settings guide's sign-in part names the password and a linked account, not Google (INC-1368) uf:S18.18", async () => {
    await drawn();
    fireEvent.click(screen.getByRole("button", { name: en["prim.guide.open"] }));
    const part = await screen.findByTestId("settings-guide-part-signIn");
    expect(part).toHaveTextContent(en["settings.guide.part.signIn"]);
    expect(part).not.toHaveTextContent("Google");
    expect(screen.queryByTestId("settings-guide-part-methods")).toBeNull();
  });

  it("UFM-28 a device that can vibrate shows This device's tap tick, on by default; turning it off is kept on the device uf:S18.19", async () => {
    vi.stubGlobal("navigator", { ...globalThis.navigator, vibrate: () => true });
    await drawn();
    const tick = await screen.findByTestId("settings-tap-tick");
    expect(tick).toHaveAttribute("aria-checked", "true");
    fireEvent.click(tick);
    await waitFor(() => expect(tick).toHaveAttribute("aria-checked", "false"));
    expect(globalThis.localStorage.getItem(TAP_TICK_KEY)).toBe("off");
    fireEvent.click(tick);
    await waitFor(() => expect(tick).toHaveAttribute("aria-checked", "true"));
    expect(globalThis.localStorage.getItem(TAP_TICK_KEY)).toBeNull();
  });

  it("UFM-29 a device that cannot vibrate draws no This device section", async () => {
    vi.stubGlobal("navigator", { ...globalThis.navigator, vibrate: undefined });
    await drawn();
    expect(screen.queryByTestId("settings-this-device")).toBeNull();
  });

  it("UFM-30 when the shell's store loses the person, the page leaves for the sign-out landing uf:S18.20", async () => {
    const view = await drawn();
    expect(navigate).not.toHaveBeenCalled();
    shell.value = { user: null, authLoading: false };
    view.rerender(<Settings />);
    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith({ to: SIGN_OUT_LANDING, replace: true }),
    );
  });

  it("SNSC-1 the page hands its Notifications section the Account panel and asks it to stay unseen until the door answers a kind: it sits after Security and before This device uf:S18.28", async () => {
    vi.stubGlobal("navigator", { ...globalThis.navigator, vibrate: () => true });
    await drawn();
    await screen.findByTestId("settings-this-device");
    const section = screen.getByTestId("notice-settings-stub");
    expect(section).toHaveAttribute("data-panel", "account");
    expect(section).toHaveAttribute("data-quiet", "true");
    const after = (testid: string) =>
      screen.getByTestId(testid).compareDocumentPosition(section) &
      Node.DOCUMENT_POSITION_FOLLOWING;
    expect(after("settings-devices")).not.toBe(0);
    expect(
      section.compareDocumentPosition(screen.getByTestId("settings-this-device")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);
  });

  it("SNSC-2 the Messages section, with the person's own Seen switch, sits after Notifications and before This device", async () => {
    vi.stubGlobal("navigator", { ...globalThis.navigator, vibrate: () => true });
    await drawn();
    await screen.findByTestId("settings-this-device");
    const section = screen.getByTestId("seen-setting-stub");
    expect(
      screen.getByTestId("notice-settings-stub").compareDocumentPosition(section) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);
    expect(
      section.compareDocumentPosition(screen.getByTestId("settings-this-device")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);
  });

  it("UFM-31 a removed password reads the methods again: the password row says none is set and offers no Remove uf:S18.12", async () => {
    await drawn();
    fireEvent.click(screen.getByRole("button", { name: en["settings.removePassword"] }));
    fireEvent.change(screen.getByLabelText(en["settings.removePasswordAsk"]), {
      target: { value: "current-password-1" },
    });
    service.removeOwnPassword.mockResolvedValueOnce({ ok: true });
    service.hasPassword.mockResolvedValue({ ok: true, hasPassword: false });
    service.getIdentities.mockResolvedValue({
      ok: true,
      identities: [{ identityId: "id-google", provider: "google", lastUsedAt: null }],
    });
    const reads = service.hasPassword.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: en["settings.removePasswordConfirmYes"] }));
    await waitFor(() =>
      expect(screen.getByTestId("password-method")).toHaveTextContent(
        en["settings.passwordMethodAbsent"],
      ),
    );
    expect(service.removeOwnPassword).toHaveBeenCalledWith("current-password-1");
    expect(service.hasPassword.mock.calls.length).toBe(reads + 1);
    expect(screen.queryByRole("button", { name: en["settings.removePassword"] })).toBeNull();
    expect(screen.getByTestId("settings-message-methods")).toHaveTextContent(
      en["settings.passwordRemoved"],
    );
  });
});
