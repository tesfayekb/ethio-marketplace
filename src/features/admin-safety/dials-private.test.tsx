import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { OVERVIEW_ANSWER } from "./overview-answer.fixture";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key), "en"),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { SafetyDialsPage } from "./dials-page";
import { SAFETY_DIALS_KEY } from "./safety-service";

const base = {
  dial: "first.pass_mark.new",
  country: null,
  is_switch: false,
  sealed: true,
  private: true,
};

function answer(dial: unknown) {
  state.rpc.mockImplementation(async (name: string) => {
    if (name === "admin_screening_dials") return { data: [dial], error: null };
    if (name === "admin_screening_overview") return { data: OVERVIEW_ANSWER, error: null };
    return { data: null, error: { message: `unexpected ${name}` } };
  });
}

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SafetyDialsPage />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.permissions = [doorPermission("admin_screening_dials")];
});
afterEach(cleanup);

it("SAF-PN-1 a private answer draws set without its numbers, or draws numbers only when the answer carries them uf:A32.6", async () => {
  answer({ ...base, set: false });
  draw();
  const values = await screen.findAllByTestId("safety-dial-value-first.pass_mark.new-site");
  expect(values[0]).toHaveTextContent("Not set");
  expect(document.body.innerHTML).not.toContain("0.913");
  expect(document.body.innerHTML).not.toContain("0.117");
  expect(screen.queryByTestId("safety-dial-actions-first.pass_mark.new-site-edit")).toBeNull();
  expect(SAFETY_DIALS_KEY.join("|")).not.toMatch(/0\.[0-9]/);
  for (const [name, args] of state.rpc.mock.calls) {
    expect(name).not.toMatch(/0\.[0-9]/);
    expect(JSON.stringify(args) ?? "").not.toMatch(/0\.[0-9]/);
  }
  cleanup();

  state.permissions = [
    doorPermission("admin_screening_dials"),
    doorPermission("admin_set_screening_dial"),
  ];
  answer({ ...base, value: 0.913, floor: 0.117, ceiling: 1 });
  draw();
  const shown = await screen.findAllByTestId("safety-dial-value-first.pass_mark.new-site");
  expect(shown[0]).toHaveTextContent("0.913");
  expect(screen.getAllByTestId("safety-dial-first.pass_mark.new-site")[0]).toHaveTextContent(
    "0.117",
  );
  expect(
    screen.getAllByTestId("safety-dial-actions-first.pass_mark.new-site-edit").length,
  ).toBeGreaterThan(0);
});
