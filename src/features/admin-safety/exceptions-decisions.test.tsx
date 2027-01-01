import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

import { HELD, APPEAL } from "./exceptions-answer.fixture";
import { SafetyExceptionsPage } from "./exceptions-page";
import { SAFETY_OVERVIEW_KEY, SAFETY_LOG_KEY } from "./safety-service";

const word = (key: string) => ownValue(state.language === "en" ? en : am, key) ?? key;
const writes = () =>
  state.rpc.mock.calls.filter(
    ([name]) => name === "admin_decide_exception" || name === "admin_decide_appeal",
  );

function answer(writeError: string | null = null) {
  state.rpc.mockImplementation(async (name: string, args?: { p_kind?: string }) => {
    if (name === "admin_screening_exceptions")
      // The third list (what waits for a person) has its own test (waiting-list.test.tsx).
      return args?.p_kind === "waiting"
        ? { data: { total: 0, rows: [] }, error: null }
        : { data: { total: 1, rows: args?.p_kind === "held" ? [HELD] : [APPEAL] }, error: null };
    return writeError === null
      ? { data: { ok: true }, error: null }
      : { data: null, error: { message: writeError, code: "P0D01" } };
  });
}
function draw() {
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
const actionNames = {
  release: "admin.safety.exceptions.release",
  refuse: "admin.safety.exceptions.refuse",
  uphold: "admin.safety.exceptions.uphold",
  overturn: "admin.safety.exceptions.overturn",
} as const;
type Action = keyof typeof actionNames;
async function open(action: Action) {
  const held = action === "release" || action === "refuse";
  const prefix = held
    ? "safety-exceptions-held-actions-held-ad"
    : "safety-exceptions-appeal-actions-person-appeal";
  const [more] = await screen.findAllByTestId(`${prefix}-more`);
  if (more === undefined) throw new Error("decision menu missing");
  more.focus();
  fireEvent.keyDown(more, { key: "Enter", code: "Enter" });
  const item = await screen.findByTestId(`${prefix}-more-${action}`);
  expect(item).toHaveTextContent(word(actionNames[action]));
  item.focus();
  fireEvent.keyDown(item, { key: "Enter", code: "Enter" });
  return await screen.findByRole("alertdialog");
}
async function confirm(dialog: HTMLElement) {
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

import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import { fill } from "@/lib/refusal";
describe("SAF-X Exceptions decisions", () => {
  for (const action of ["release", "refuse", "uphold", "overturn"] as const) {
    it(`SAF-X5 ${action} confirms with a trimmed reason, steps up, rereads both lists and invalidates Overview uf:A35.9`, async () => {
      const client = draw();
      const dialog = await open(action);
      expect(dialog).toHaveTextContent(word(`admin.safety.exceptions.${action}.body`));
      await confirm(dialog);
      const held = action === "release" || action === "refuse";
      await waitFor(() =>
        expect(state.rpc).toHaveBeenCalledWith(
          held ? "admin_decide_exception" : "admin_decide_appeal",
          held
            ? { p_listing: "held-ad", p_decision: action, p_reason: "Reason for decision" }
            : {
                p_appeal: "person-appeal",
                p_outcome: action === "uphold" ? "upheld" : "overturned",
                p_reason: "Reason for decision",
              },
        ),
      );
      expect(state.guard).toHaveBeenCalledTimes(1);
      expect(await screen.findByTestId("safety-exceptions-notice")).toHaveTextContent(
        word(
          `admin.safety.exceptions.done.${action === "release" ? "released" : action === "refuse" ? "refused" : action === "uphold" ? "upheld" : "overturned"}`,
        ),
      );
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(client.getQueryState(SAFETY_OVERVIEW_KEY)?.isInvalidated).toBe(true);
      expect(client.getQueryState(SAFETY_LOG_KEY)?.isInvalidated).toBe(true);
      for (const kind of ["held", "appeal"])
        expect(
          state.rpc.mock.calls.filter(
            ([name, args]) => name === "admin_screening_exceptions" && args?.p_kind === kind,
          ).length,
        ).toBeGreaterThan(1);
    });
    for (const [code, key] of [
      ["notHeld", "admin.safety.exceptions.error.notHeld"],
      ["staleAppeal", "admin.safety.exceptions.error.staleAppeal"],
      ["appealNotForPerson", "admin.safety.exceptions.error.appealNotForPerson"],
      ["ownListing", "admin.safety.exceptions.error.ownListing"],
      ["listingNotFound", "admin.safety.exceptions.error.listingNotFound"],
      ["notYourListing", "admin.safety.exceptions.error.listingNotFound"],
      ["illegalTransition", "admin.safety.exceptions.error.illegal"],
      ["noteRequired", "admin.safety.confirm.reasonRequired"],
      ["noteTooLong", "admin.safety.confirm.reasonTooLong"],
      ["badValue", "admin.safety.error.badFilter"],
      ["permissionDenied", "failure.noAccess"],
      ["notSignedIn", "failure.noAccess"],
      ["accountDeactivated", "failure.noAccess"],
      ["stepUpRequired", "failure.stepUp"],
      ["P0009", "failure.stepUp"],
      ["rateLimited", "admin.error.rateLimited"],
      ["unwordedFailure", "common.error"],
    ] as const) {
      it(`SAF-X6 ${action} ${code} keeps the reason and dialog, shows the family's words and never claims success uf:A35.12`, async () => {
        for (const language of ["en", "am"]) {
          cleanup();
          state.rpc.mockClear();
          state.guard.mockClear();
          state.language = language;
          answer(code);
          draw();
          const dialog = await open(action);
          await confirm(dialog);
          expect(
            await within(dialog).findByTestId("safety-exceptions-confirm-problem"),
          ).toHaveTextContent(fill(word(key), { max: "500" }));
          expect(within(dialog).getByRole("textbox")).toHaveValue("  Reason for decision  ");
          expect(screen.queryByTestId("safety-exceptions-notice")).toBeNull();
          expect(writes()).toHaveLength(1);
          if (
            code === "notHeld" ||
            code === "staleAppeal" ||
            code === "appealNotForPerson" ||
            code === "listingNotFound" ||
            code === "notYourListing" ||
            code === "illegalTransition"
          )
            expect(
              state.rpc.mock.calls.filter(([name]) => name === "admin_screening_exceptions").length,
            ).toBeGreaterThan(2);
          if (code === "ownListing")
            expect(
              state.rpc.mock.calls.filter(([name]) => name === "admin_screening_exceptions"),
              // the page's three lists, each read once and none again
            ).toHaveLength(3);
          if (
            code === "appealNotForPerson" ||
            code === "listingNotFound" ||
            code === "notYourListing"
          )
            expect(
              within(dialog).getByTestId("safety-exceptions-confirm-problem"),
            ).toHaveTextContent(word("admin.safety.exceptions.listUpdated"));
        }
      });
    }
  }
  for (const action of ["release", "refuse", "uphold", "overturn"] as const) {
    it(`SAF-X7 ${action} cancelling confirmation or either failed step-up sends no decision and keeps the pending answers uf:A35.11`, async () => {
      draw();
      let dialog = await open(action);
      fireEvent.click(within(dialog).getByRole("button", { name: word("common.cancel") }));
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      expect(writes()).toHaveLength(0);
      for (const error of [new StepUpCancelled(), new StepUpUnavailable()]) {
        state.guard.mockRejectedValueOnce(error);
        dialog = await open(action);
        await confirm(dialog);
        await waitFor(() =>
          expect(within(dialog).getByTestId("safety-exceptions-confirm-go")).toBeEnabled(),
        );
        expect(within(dialog).getByRole("textbox")).toHaveValue("  Reason for decision  ");
        expect(writes()).toHaveLength(0);
        if (error instanceof StepUpUnavailable)
          expect(
            await within(dialog).findByTestId("safety-exceptions-confirm-problem"),
          ).toHaveTextContent(word("mfa.stepUpUnavailableHint"));
        else expect(within(dialog).queryByTestId("safety-exceptions-confirm-problem")).toBeNull();
        fireEvent.click(within(dialog).getByRole("button", { name: word("common.cancel") }));
        await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      }
    });
  }
  for (const action of ["release", "refuse", "uphold", "overturn"] as const) {
    it(`SAF-X10 ${action} rejects blank and 501-character reasons before step-up or a write uf:A35.10`, async () => {
      draw();
      const dialog = await open(action);
      fireEvent.click(within(dialog).getByTestId("safety-exceptions-confirm-go"));
      expect(
        within(dialog).getByTestId("safety-exceptions-confirm-reason-refusal"),
      ).toHaveTextContent(word("admin.safety.confirm.reasonRequired"));
      expect(state.guard).not.toHaveBeenCalled();
      expect(writes()).toHaveLength(0);
      fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "x".repeat(501) } });
      fireEvent.click(within(dialog).getByTestId("safety-exceptions-confirm-go"));
      expect(
        within(dialog).getByTestId("safety-exceptions-confirm-reason-refusal"),
      ).toHaveTextContent(fill(word("admin.safety.confirm.reasonTooLong"), { max: 500 }));
      expect(state.guard).not.toHaveBeenCalled();
      expect(writes()).toHaveLength(0);
    });
    it(`SAF-X11 ${action} disables confirm, cancel and reason while the step-up is pending uf:A35.10`, async () => {
      state.guard.mockImplementation(() => new Promise(() => undefined));
      draw();
      const dialog = await open(action);
      await confirm(dialog);
      await waitFor(() =>
        expect(within(dialog).getByTestId("safety-exceptions-confirm-go")).toBeDisabled(),
      );
      expect(within(dialog).getByRole("textbox")).toBeDisabled();
      expect(within(dialog).getByRole("button", { name: word("common.cancel") })).toBeDisabled();
      expect(writes()).toHaveLength(0);
      expect(screen.queryByTestId("safety-exceptions-notice")).toBeNull();
    });
  }
});
