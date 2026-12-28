import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HELP_PLACES } from "@/lib/help-places";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * L11 (DEC-339, forms wave 2) — the sign-in, sign-up, forgot-password and
 * reset forms on the one Field and the shared gate. A blank required answer is
 * refused under its own field and nothing is sent; a rule across two fields
 * (the password pair) stays the form's ONE alert. Seams (DEC-026): the router,
 * i18n (identity `t`), the sign-in service, the legal reads and the client door
 * are mocked; nothing reaches the network.
 */
const search = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
const service = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  requestPasswordReset: vi.fn(),
  resendConfirmation: vi.fn(),
  signInWithGoogle: vi.fn(),
  completePasswordReset: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: Record<string, unknown>) => ({
    options,
    useSearch: () => search.value,
  }),
  useNavigate: () => vi.fn(),
  Link: ({
    children,
    to,
    search: asked,
    ...rest
  }: {
    children: ReactNode;
    to?: string;
    search?: { question?: string };
  }) => (
    <a href={asked?.question === undefined ? to : `${to}?question=${asked.question}`} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("@/i18n", () => ({
  useI18n: () => ({ ...i18nStandIn(), language: "en", star: null, publicLanguages: [] }),
}));

vi.mock("@/features/auth/auth-service", () => ({
  ...service,
  hasSessionRehydrating: vi.fn(async () => false),
  sessionRehydration: vi.fn(async () => "session"),
}));

vi.mock("@/features/legal/legal-reader", () => ({ legalInForceIds: vi.fn(async () => []) }));
vi.mock("@/features/legal/use-legal-gate", () => ({
  currentGateKinds: () => [],
  landAfterSignIn: vi.fn(),
}));
vi.mock("@/features/legal/agree-to-document", () => ({
  AgreeToDocument: ({ onCheckedChange }: { onCheckedChange: (on: boolean) => void }) => (
    <input type="checkbox" data-testid="auth-agree-tick" onChange={() => onCheckedChange(true)} />
  ),
}));
vi.mock("@/components/shell/page-guide", () => ({ PageGuide: () => null }));
// INC-1268 — the page hears no auth event of its own: who is signed in is the shell's one store.
const shell = vi.hoisted(() => ({ user: null as { id: string } | null }));
vi.mock("@/components/shell-context", () => ({ useShell: () => ({ user: shell.user }) }));
vi.mock("@/lib/supabase-door", () => ({
  getSupabase: vi.fn(async () => ({})),
}));

const { Route: AuthRoute } = await import("@/routes/auth");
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

function byId(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (element === null) throw new Error(`#${id} is missing`);
  return element;
}

function type(id: string, value: string) {
  fireEvent.change(byId(id), { target: { value } });
}

function formOf(id: string): HTMLFormElement {
  const form = byId(id).closest("form");
  if (form === null) throw new Error(`#${id} has no form`);
  return form;
}

describe("L11 — the auth forms on the one Field and gate", () => {
  beforeEach(() => {
    for (const fn of Object.values(service)) fn.mockReset();
    search.value = {};
    shell.user = null;
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("KAU-1: a blank sign-in is refused under each field and nothing is sent", async () => {
    draw(componentOf(AuthRoute));
    expect(formOf("auth-email").noValidate).toBe(true);
    fireEvent.submit(formOf("auth-email"));
    await waitFor(() => expect(byId("auth-email")).toHaveAttribute("aria-invalid", "true"));
    expect(byId("auth-password")).toHaveAttribute("aria-invalid", "true");
    expect(byId("auth-email").getAttribute("aria-describedby")).toBe("auth-email-refusal");
    expect(byId("auth-email-refusal")).toHaveTextContent("post.refusal.required");
    expect(screen.queryByTestId("auth-error")).toBeNull();
    expect(service.signInWithPassword).not.toHaveBeenCalled();
  });

  it("KAU-2: an answer given clears its own refusal only, and a full form is sent", async () => {
    service.signInWithPassword.mockResolvedValue({ ok: false, errorKey: "auth.errorGeneric" });
    draw(componentOf(AuthRoute));
    fireEvent.submit(formOf("auth-email"));
    await waitFor(() => expect(byId("auth-email")).toHaveAttribute("aria-invalid", "true"));
    type("auth-email", "someone@example.test");
    await waitFor(() => expect(byId("auth-email")).not.toHaveAttribute("aria-invalid"));
    expect(byId("auth-password")).toHaveAttribute("aria-invalid", "true");
    type("auth-password", "pw-12345678");
    fireEvent.submit(formOf("auth-email"));
    await waitFor(() =>
      expect(service.signInWithPassword).toHaveBeenCalledWith({
        email: "someone@example.test",
        password: "pw-12345678",
      }),
    );
    expect(await screen.findByTestId("auth-error")).toHaveTextContent("auth.errorGeneric");
  });

  it("KAU-3: a sign-up mismatch is the form's one alert and nothing is sent", async () => {
    search.value = { view: "sign-up" };
    draw(componentOf(AuthRoute));
    fireEvent.click(screen.getByTestId("auth-agree-tick"));
    type("auth-email", "someone@example.test");
    type("auth-password", "pw-12345678");
    type("auth-password-confirm", "pw-12345679");
    fireEvent.submit(formOf("auth-email"));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("auth.errorPasswordMismatch"),
    );
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(service.signUp).not.toHaveBeenCalled();
  });

  it("KAU-4: a blank forgot-password address is refused under its field and nothing is sent", async () => {
    search.value = { view: "forgot" };
    draw(componentOf(AuthRoute));
    fireEvent.submit(formOf("reset-email"));
    await waitFor(() => expect(byId("reset-email")).toHaveAttribute("aria-invalid", "true"));
    expect(screen.queryByTestId("auth-reset-error")).toBeNull();
    expect(service.requestPasswordReset).not.toHaveBeenCalled();
  });

  it("KAU-5: the reset's too-short password is refused under the password field", async () => {
    draw(componentOf(ResetRoute));
    await screen.findByText("auth.resetNewTitle");
    type("reset-password", "short");
    type("reset-password-confirm", "short");
    fireEvent.submit(formOf("reset-password"));
    await waitFor(() =>
      expect(byId("reset-password")).toHaveAttribute("aria-describedby", "reset-password-refusal"),
    );
    expect(byId("reset-password")).toHaveAttribute("aria-invalid", "true");
    expect(byId("reset-password-refusal")).toHaveTextContent("auth.errorPasswordTooShort");
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(service.completePasswordReset).not.toHaveBeenCalled();
  });

  it("KAU-6: the reset's mismatch is its one alert; a blank pair is refused per field", async () => {
    draw(componentOf(ResetRoute));
    await screen.findByText("auth.resetNewTitle");
    fireEvent.submit(formOf("reset-password"));
    await waitFor(() =>
      expect(byId("reset-password-confirm")).toHaveAttribute("aria-invalid", "true"),
    );
    expect(byId("reset-password-confirm-refusal")).toHaveTextContent("post.refusal.required");
    type("reset-password", "pw-12345678");
    type("reset-password-confirm", "pw-12345679");
    fireEvent.submit(formOf("reset-password"));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("auth.errorPasswordMismatch"),
    );
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(service.completePasswordReset).not.toHaveBeenCalled();
  });

  it("KAU-13: a submit dispatched in the moment the reset form is drawn, before any passive effect has run, is held and refused per field (INC-1227)", async () => {
    draw(componentOf(ResetRoute));
    // The form is drawn by a state write from a promise, outside `act`: React commits it and
    // runs the passive effects in a LATER task. The submit goes in the microtask after the
    // commit, so only what ran inside the commit has reported to the gate.
    const actEnvironment: unknown = Reflect.get(globalThis, "IS_REACT_ACT_ENVIRONMENT");
    Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", false);
    try {
      await new Promise<void>((resolve) => {
        const watch = new MutationObserver(() => {
          const password = document.getElementById("reset-password");
          if (password === null) return;
          watch.disconnect();
          password
            .closest("form")
            ?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
          resolve();
        });
        watch.observe(document.body, { childList: true, subtree: true });
      });
    } finally {
      Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", actEnvironment);
    }
    await waitFor(() =>
      expect(byId("reset-password-confirm")).toHaveAttribute("aria-invalid", "true"),
    );
    expect(byId("reset-password")).toHaveAttribute("aria-invalid", "true");
    expect(byId("reset-password-refusal")).toHaveTextContent("post.refusal.required");
    expect(byId("reset-password-confirm-refusal")).toHaveTextContent("post.refusal.required");
    expect(service.completePasswordReset).not.toHaveBeenCalled();
  });

  it("KAU-12: the check-your-email page says confirmed when the shell's one store holds a signed-in user, with no event of its own (INC-1268)", async () => {
    search.value = { view: "check-email" };
    const Screen = componentOf(AuthRoute);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const page = () => (
      <QueryClientProvider client={client}>
        <Screen />
      </QueryClientProvider>
    );
    const view = render(page());
    expect(screen.queryByText("auth.confirmedInline")).toBeNull();
    shell.user = { id: "user-1" };
    view.rerender(page());
    await screen.findByText("auth.confirmedInline");
  });

  async function submitReset() {
    draw(componentOf(ResetRoute));
    await screen.findByText("auth.resetNewTitle");
    type("reset-password", "pw-12345678");
    type("reset-password-confirm", "pw-12345678");
    fireEvent.submit(formOf("reset-password"));
    await screen.findByText("auth.resetDone");
  }

  it("ARP-1: a reset that ended the other devices' sessions says nothing more", async () => {
    service.completePasswordReset.mockResolvedValue({ ok: true, othersSignedOut: true });
    await submitReset();
    expect(screen.queryByTestId("auth-reset-others-still-signed-in")).toBeNull();
  });

  it("ARP-2: a reset whose other sessions could not be ended says so and where to end them", async () => {
    service.completePasswordReset.mockResolvedValue({ ok: true, othersSignedOut: false });
    await submitReset();
    expect(screen.getByTestId("auth-reset-others-still-signed-in")).toHaveTextContent(
      "auth.resetOthersStillSignedIn",
    );
  });

  it("ATH-1 the sign-in, create-account and forgot-password views each end with one line, Trouble signing in?, and the link Help, which opens the answer for a person who cannot sign in; the check-your-e-mail page asks after the mail and opens that answer (lovable-lx8, lovable-lx9) uf:S15.20", () => {
    for (const view of [undefined, "sign-up", "forgot"]) {
      search.value = view === undefined ? {} : { view };
      const drawn = draw(componentOf(AuthRoute));
      const lines = screen.getAllByTestId("auth-trouble");
      expect(lines, String(view)).toHaveLength(1);
      expect(lines[0]).toHaveTextContent("auth.trouble");
      const help = screen.getByRole("link", { name: "nav.help" });
      expect(help).toHaveAttribute("href", `/help?question=${HELP_PLACES.signIn}`);
      // The line is the screen's last.
      const main = lines[0]?.closest("main") ?? document.body;
      const all = [...main.querySelectorAll("button, a, input, p")];
      expect(all[all.length - 1]).toBe(help.closest("p")?.querySelector("a"));
      drawn.unmount();
    }
    // The page that says a link was sent: its own line, and the answer about a mail not arrived.
    search.value = { view: "check-email" };
    draw(componentOf(AuthRoute));
    expect(screen.getByTestId("auth-trouble")).toHaveTextContent("auth.mailTrouble");
    expect(screen.getByRole("link", { name: "nav.help" })).toHaveAttribute(
      "href",
      `/help?question=${HELP_PLACES.mail}`,
    );
  });

  it("ATH-2 the reset page ends with the same line under its form uf:S17.11", async () => {
    const form = draw(componentOf(ResetRoute));
    await waitFor(() => expect(screen.queryByText("auth.checking")).toBeNull());
    expect(byId("reset-password")).toBeInTheDocument();
    expect(screen.getAllByTestId("auth-trouble")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "nav.help" })).toHaveAttribute(
      "href",
      `/help?question=${HELP_PLACES.signIn}`,
    );
    form.unmount();
  });
});
