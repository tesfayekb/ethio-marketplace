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

import { EVIDENCE, SENTENCE } from "./exceptions-answer.fixture";
describe("SAF-X Exceptions component answers", () => {
  for (const language of ["en", "am"]) {
    it(`SAF-X1 ${language} draws both server lists, totals, codes, evidence as text and gated ad links uf:A35.1 uf:A35.3 uf:A35.4 uf:A35.8`, async () => {
      state.language = language;
      draw();
      const held = await screen.findByTestId("safety-exceptions-held-row-held-ad");
      expect(held).toHaveTextContent("Held listing");
      expect(held).toHaveTextContent(word("admin.safety.exceptions.held.severe"));
      expect(held).toHaveTextContent(word("admin.safety.policy.code.childSafety"));
      expect(held).toHaveTextContent("child_safety");
      expect(held).toHaveTextContent("unknown_code");
      expect(held).toHaveTextContent(EVIDENCE);
      expect(held.querySelector("b")).toBeNull();
      expect(within(held).getByText("title", { exact: true })).toHaveTextContent(/^title$/);
      const appeal = await screen.findByTestId("safety-exceptions-appeal-row-person-appeal");
      // INC-1505 — an appeal row names its ad by the title the door answers, beside the level.
      expect(appeal).toHaveTextContent("Appealed listing");
      expect(appeal).toHaveTextContent(word("admin.safety.exceptions.appeal.level1"));
      expect(appeal).toHaveTextContent(SENTENCE);
      expect(appeal.querySelector("i")).toBeNull();
      for (const kind of ["held", "appeal"])
        expect(screen.getByTestId(`safety-exceptions-${kind}-total`)).toHaveTextContent(
          word("admin.safety.exceptions.total.one").replace("{count}", "1"),
        );
      for (const [id, href] of [
        ["held", "held-ad"],
        ["appeal", "appeal-ad"],
      ]) {
        const list = screen.getByTestId(`safety-exceptions-${id}`);
        for (const link of within(list).getAllByRole("link", {
          name: word("admin.safety.exceptions.openAd"),
        }))
          expect(link).toHaveAttribute("href", `/admin/listings/${href}`);
      }
      expect(
        screen.getByRole("link", { name: word("admin.safety.tabs.exceptions") }),
      ).toHaveAttribute("aria-current", "page");
      expect(
        screen.getByRole("link", { name: word("admin.safety.tabs.exceptions") }),
      ).toHaveAttribute("href", "/admin/safety/exceptions");
    });
  }
  it("SAF-X2 each list has its own empty caption and a zero returned by its door uf:A35.4 uf:A35.5", async () => {
    state.rpc.mockResolvedValue({ data: { total: 0, rows: [] }, error: null });
    draw();
    for (const kind of ["held", "appeal"]) {
      expect(await screen.findByTestId(`safety-exceptions-${kind}-empty`)).toHaveTextContent(
        word(
          kind === "held"
            ? "admin.safety.exceptions.held.empty"
            : "admin.safety.exceptions.appeals.empty",
        ),
      );
      expect(screen.getByTestId(`safety-exceptions-${kind}-total`)).toHaveTextContent(
        word("admin.safety.exceptions.total.other").replace("{count}", "0"),
      );
    }
  });
  for (const kind of ["held", "appeal"]) {
    it(`SAF-X3 ${kind} loading invents no total; a failed read offers Retry without erasing the other list uf:A35.6`, async () => {
      state.rpc.mockImplementation((name: string, args?: { p_kind?: string }) =>
        args?.p_kind === kind
          ? new Promise(() => undefined)
          : Promise.resolve({ data: { total: 0, rows: [] }, error: null }),
      );
      draw();
      expect(await screen.findByTestId(`safety-exceptions-${kind}-loading`)).toBeInTheDocument();
      expect(screen.queryByTestId(`safety-exceptions-${kind}-total`)).toBeNull();
      cleanup();
      let failed = true;
      state.rpc.mockImplementation(async (name: string, args?: { p_kind?: string }) =>
        args?.p_kind === kind && failed
          ? { data: null, error: { message: "rateLimited", code: "P0D01" } }
          : { data: { total: 0, rows: [] }, error: null },
      );
      draw();
      const list = screen.getByTestId(`safety-exceptions-${kind}`);
      expect(await within(list).findByTestId("data-table-error")).toBeInTheDocument();
      expect(
        await screen.findByTestId(`safety-exceptions-${kind === "held" ? "appeal" : "held"}-empty`),
      ).toBeInTheDocument();
      failed = false;
      fireEvent.click(within(list).getByRole("button", { name: word("common.retry") }));
      expect(
        await within(list).findByTestId(`safety-exceptions-${kind}-empty`),
      ).toBeInTheDocument();
    });
    it(`SAF-X4 ${kind} Next and Previous read their own server page without slicing rows or changing the other pager uf:A35.4 uf:A35.7`, async () => {
      state.rpc.mockImplementation(
        async (name: string, args?: { p_kind?: string; p_offset?: number }) => ({
          data:
            args?.p_kind === kind
              ? {
                  total: 2,
                  rows:
                    args.p_offset === 0
                      ? [kind === "held" ? HELD : APPEAL]
                      : [
                          kind === "held"
                            ? { ...HELD, listing_id: "second-ad", severe: false }
                            : { ...APPEAL, appeal_id: "second-appeal", level: 2 },
                        ],
                }
              : { total: 0, rows: [] },
          error: null,
        }),
      );
      draw();
      const list = screen.getByTestId(`safety-exceptions-${kind}`);
      const next = await within(list).findByRole("button", { name: word("prim.table.next") });
      await waitFor(() => expect(next).toBeEnabled());
      expect(within(list).getByTestId(`safety-exceptions-${kind}-total`)).toHaveTextContent(
        word("admin.safety.exceptions.total.other").replace("{count}", "2"),
      );
      expect(
        within(list).getByRole("button", { name: word("prim.table.previous") }),
      ).toBeDisabled();
      fireEvent.click(next);
      const second = await within(list).findByTestId(
        `safety-exceptions-${kind}-row-${kind === "held" ? "second-ad" : "second-appeal"}`,
      );
      expect(second).toHaveTextContent(
        word(
          kind === "held"
            ? "admin.safety.exceptions.held.review"
            : "admin.safety.exceptions.appeal.level2",
        ),
      );
      expect(state.rpc).toHaveBeenCalledWith("admin_screening_exceptions", {
        p_kind: kind,
        p_offset: 1,
      });
      expect(within(list).getByRole("button", { name: word("prim.table.next") })).toBeDisabled();
      fireEvent.click(within(list).getByRole("button", { name: word("prim.table.previous") }));
      expect(
        await within(list).findByTestId(
          `safety-exceptions-${kind}-row-${kind === "held" ? "held-ad" : "person-appeal"}`,
        ),
      ).toBeInTheDocument();
      expect(
        state.rpc.mock.calls
          .filter(([, args]) => args?.p_kind !== kind)
          .every(([, args]) => args?.p_offset === 0),
      ).toBe(true);
    });
  }
  it("SAF-X8 read-only hides every decision; the shared decide permission enables all four; no ad door hides ad links uf:A35.8 uf:A35.13", async () => {
    state.permissions = [doorPermission("admin_screening_exceptions")];
    draw();
    expect(await screen.findByTestId("safety-exceptions-read-only")).toHaveTextContent(
      word("admin.safety.exceptions.readOnly"),
    );
    expect(screen.queryAllByTestId(/safety-exceptions-.*-actions-.*-more$/)).toHaveLength(0);
    expect(screen.queryByRole("link", { name: word("admin.safety.exceptions.openAd") })).toBeNull();
    cleanup();
    state.permissions.push(doorPermission("admin_decide_exception"));
    draw();
    for (const [kind, id, actions] of [
      ["held", "held-ad", ["release", "refuse"]],
      ["appeal", "person-appeal", ["uphold", "overturn"]],
    ] as const) {
      const [more] = await screen.findAllByTestId(`safety-exceptions-${kind}-actions-${id}-more`);
      if (more === undefined) throw new Error("decision menu missing");
      more.focus();
      fireEvent.keyDown(more, { key: "Enter", code: "Enter" });
      for (const action of actions)
        expect(
          await screen.findByRole("menuitem", { name: word(actionNames[action]) }),
        ).toBeInTheDocument();
      fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape", code: "Escape" });
      await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    }
    expect(writes()).toHaveLength(0);
  });
  it("SAF-X9 a failed permission read shows its failure rather than pretending to deny access uf:A35.14", async () => {
    state.error = new Error("permission read failed");
    state.permissions = [];
    draw();
    expect(await screen.findByTestId("safety-exceptions-permissions-error")).toBeInTheDocument();
    expect(state.rpc).not.toHaveBeenCalled();
    expect(screen.queryByTestId("safety-exceptions-read-only")).toBeNull();
  });
});
