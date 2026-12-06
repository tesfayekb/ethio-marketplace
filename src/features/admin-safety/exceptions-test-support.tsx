import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  language: "en",
  error: null as unknown,
}));
export { state };
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () =>
    i18nStandIn((key: string) => ownValue(state.language === "en" ? en : am, key), state.language),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: state.error }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useRouterState: ({ select }: { select: (state: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({
    to,
    params,
    children,
    ...rest
  }: {
    to: string;
    params?: { listingId: string };
    children: ReactNode;
  }) => (
    <a href={params === undefined ? to : to.replace("$listingId", params.listingId)} {...rest}>
      {children}
    </a>
  ),
}));

import { SafetyExceptionsPage } from "./exceptions-page";
import { SAFETY_OVERVIEW_KEY, SAFETY_LOG_KEY } from "./safety-service";

// Generate hostile user-content strings as DOM output; never render them as markup in the page.
export const EVIDENCE = Object.assign(document.createElement("b"), {
  textContent: "plain evidence",
}).outerHTML;
export const SENTENCE = Object.assign(document.createElement("i"), {
  textContent: "Please review",
}).outerHTML;

export const HELD = {
  listing_id: "held-ad",
  title: "Held listing",
  country: "ZZ",
  held_at: "2026-12-06T00:00:00Z",
  severe: true,
  codes: [
    { code: "child_safety", box: "title", evidence: EVIDENCE },
    { code: "unknown_code", box: null, evidence: null },
  ],
};
export const APPEAL = {
  appeal_id: "person-appeal",
  listing_id: "appeal-ad",
  country: "ZZ",
  level: 1,
  asked_at: "2026-12-06T01:00:00Z",
  sentence: SENTENCE,
  codes: [],
};
export const word = (key: string) => ownValue(state.language === "en" ? en : am, key) ?? key;
export const writes = () =>
  state.rpc.mock.calls.filter(
    ([name]) => name === "admin_decide_exception" || name === "admin_decide_appeal",
  );

export function answer(writeError: string | null = null) {
  state.rpc.mockImplementation(async (name: string, args?: { p_kind?: string }) => {
    if (name === "admin_screening_exceptions")
      return { data: { total: 1, rows: args?.p_kind === "held" ? [HELD] : [APPEAL] }, error: null };
    return writeError === null
      ? { data: { ok: true }, error: null }
      : { data: null, error: { message: writeError, code: "P0D01" } };
  });
}
export function draw() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  client.setQueryData(SAFETY_OVERVIEW_KEY, { existing: true });
  client.setQueryData(SAFETY_LOG_KEY, { existing: true });
  render(
    <QueryClientProvider client={client}>
      <SafetyExceptionsPage />
    </QueryClientProvider>,
  );
  return client;
}
export const actionNames = {
  release: "admin.safety.exceptions.release",
  refuse: "admin.safety.exceptions.refuse",
  uphold: "admin.safety.exceptions.uphold",
  overturn: "admin.safety.exceptions.overturn",
} as const;
type Action = keyof typeof actionNames;
export async function open(action: Action) {
  const button = (await screen.findAllByRole("button", { name: word(actionNames[action]) }))[0];
  if (button === undefined) throw new Error("decision button missing");
  fireEvent.click(button);
  return await screen.findByRole("alertdialog");
}
export async function confirm(dialog: HTMLElement) {
  fireEvent.change(
    within(dialog).getByRole("textbox", { name: new RegExp(word("admin.safety.confirm.reason")) }),
    { target: { value: "  Reason for decision  " } },
  );
  fireEvent.click(within(dialog).getByTestId("safety-exceptions-confirm-go"));
}

beforeEach(() => {
  state.language = "en";
  state.error = null;
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((work: () => unknown) => Promise.resolve(work()));
  state.permissions = [
    doorPermission("admin_screening_exceptions"),
    doorPermission("admin_decide_exception"),
    doorPermission("admin_decide_appeal"),
    doorPermission("admin_listing_detail"),
  ];
  answer();
});
afterEach(cleanup);
