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
    search,
    children,
    ...rest
  }: {
    to: string;
    params?: { listingId: string };
    search?: { ad?: string };
    children: ReactNode;
  }) => (
    <a
      href={
        (params === undefined ? to : to.replace("$listingId", params.listingId)) +
        (search?.ad === undefined ? "" : `?ad=${search.ad}`)
      }
      {...rest}
    >
      {children}
    </a>
  ),
}));

import { HELD, APPEAL } from "./exceptions-answer.fixture";
import { SafetyExceptionsPage } from "./exceptions-page";
import { SAFETY_OVERVIEW_KEY, SAFETY_LOG_KEY } from "./safety-service";

const word = (key: string) => ownValue(state.language === "en" ? en : am, key) ?? key;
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

const originalWidth = window.innerWidth;
afterEach(() =>
  Object.defineProperty(window, "innerWidth", { configurable: true, value: originalWidth }),
);

describe("SAF-X Exceptions table kit", () => {
  for (const width of [360, 768, 1280]) {
    it(`SAF-X12 ${width}px each list owns its header, toolbar, Columns, pager, Guide and row decisions uf:A35.2`, async () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      draw();
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      for (const [kind, rowId, actions] of [
        ["held", "held-ad", ["release", "refuse"]],
        ["appeal", "person-appeal", ["uphold", "overturn"]],
      ] as const) {
        const prefix = `safety-exceptions-${kind}`;
        const list = screen.getByTestId(prefix);
        const title = word(
          kind === "held"
            ? "admin.safety.exceptions.held.title"
            : "admin.safety.exceptions.appeals.title",
        );
        expect(
          within(screen.getByTestId(`${prefix}-header`)).getByRole("heading", {
            name: title,
            level: 2,
          }),
        ).toBeInTheDocument();
        const toolbar = screen.getByTestId(`${prefix}-toolbar`);
        const columns = within(toolbar).getByRole("button", { name: word("prim.table.columns") });
        expect(columns).toHaveAttribute("data-testid", `${prefix}-columns`);
        expect(
          within(toolbar).getByRole("button", { name: word("prim.guide.open") }),
        ).toHaveAttribute("aria-haspopup", "dialog");
        await within(list).findByTestId(`${prefix}-row-${rowId}`);
        expect(
          within(list).getByRole("button", { name: word("prim.table.previous") }),
        ).toBeDisabled();
        expect(within(list).getByRole("button", { name: word("prim.table.next") })).toBeDisabled();
        fireEvent.click(columns);
        const panel = await screen.findByTestId(`${prefix}-columns-panel`);
        expect(within(panel).getByTestId(`${prefix}-columns-ad`)).toBeDisabled();
        expect(within(panel).getByTestId(`${prefix}-columns-ad`)).toBeChecked();
        for (const key of ["market", "at", "codes"])
          expect(within(panel).getByTestId(`${prefix}-columns-${key}`)).toBeEnabled();
        fireEvent.click(within(panel).getByTestId(`${prefix}-columns-market`));
        fireEvent.click(within(panel).getByTestId(`${prefix}-columns-done`));
        await waitFor(() => expect(screen.queryByTestId(`${prefix}-columns-panel`)).toBeNull());
        const [more] = await screen.findAllByTestId(`${prefix}-actions-${rowId}-more`);
        if (more === undefined) throw new Error("row menu missing");
        more.focus();
        fireEvent.keyDown(more, { key: "Enter", code: "Enter" });
        for (const action of actions) {
          const item = await screen.findByRole("menuitem", {
            name: word(`admin.safety.exceptions.${action}`),
          });
          expect(item).toHaveAttribute("data-testid", `${prefix}-actions-${rowId}-more-${action}`);
          if (action === "refuse") expect(item).toHaveClass("text-destructive");
        }
        fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape", code: "Escape" });
        await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
      }
    });
  }
});

describe("Exceptions verdict links", () => {
  for (const width of [360, 768, 1280])
    for (const language of ["en", "am"]) {
      it(`SAF-L11 ${width}px ${language} both lists offer Its verdicts without the Open ad permission uf:A36.11`, async () => {
        state.language = language;
        state.permissions = [doorPermission("admin_screening_exceptions")];
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        draw();
        for (const [kind, answer] of [
          ["held", HELD],
          ["appeal", APPEAL],
        ] as const) {
          const list = screen.getByTestId(`safety-exceptions-${kind}`);
          const links = await within(list).findAllByRole("link", {
            name: word("admin.safety.exceptions.verdicts"),
          });
          for (const link of links)
            expect(link).toHaveAttribute("href", `/admin/safety/log?ad=${answer.listing_id}`);
          expect(
            within(list).queryByRole("link", { name: word("admin.safety.exceptions.openAd") }),
          ).toBeNull();
        }
      });
    }
});
