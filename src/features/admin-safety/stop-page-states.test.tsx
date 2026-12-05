import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { formatNumber } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";
import { fill } from "@/lib/refusal";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { OVERVIEW_ANSWER } from "./overview-answer.fixture";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  closed: 0,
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

import { SafetyStopPage } from "./stop-page";

const word = (key: string) => ownValue(en, key) ?? key;
const OVERVIEW_OFF = {
  ...OVERVIEW_ANSWER,
  switches: {
    site: false,
    markets: [
      { country: "ZZ", on: false },
      { country: "XX", on: true },
    ],
  },
};

function answer(write?: (name: string) => unknown) {
  state.rpc.mockImplementation(async (name: string) => {
    if (name === "admin_screening_overview") return { data: OVERVIEW_OFF, error: null };
    if (name === "admin_stop_screening") {
      return write === undefined
        ? { data: { ok: true, closed: state.closed }, error: null }
        : write(name);
    }
    if (name === "admin_open_screening_market") {
      return write === undefined ? { data: { ok: true, country: "ZZ" }, error: null } : write(name);
    }
    return { data: null, error: { message: `unexpected ${name}` } };
  });
}

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SafetyStopPage />
    </QueryClientProvider>,
  );
}

const calls = (name: string) => state.rpc.mock.calls.filter(([called]) => called === name);

async function giveReason(prefix: string) {
  fireEvent.change(await screen.findByTestId(`${prefix}-reason`), {
    target: { value: "scratch reason" },
  });
}

async function openStop() {
  fireEvent.click(await screen.findByTestId("safety-stop-open-confirm"));
  return "safety-stop-confirm";
}

async function openMarket() {
  fireEvent.click(await screen.findByTestId("safety-stop-turn-on-ZZ"));
  return "safety-stop-open-ZZ";
}

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.permissions = [
    doorPermission("admin_stop_screening"),
    doorPermission("admin_screening_overview"),
    doorPermission("admin_open_screening_market"),
  ];
  state.closed = 0;
  answer();
});
afterEach(cleanup);

describe("SAF-E the Emergency stop page", () => {
  it("SAF-E1 a stop-only viewer gets the menu's page, no tabs, no overview read, and can stop uf:A34.1 uf:A34.2", async () => {
    state.permissions = [doorPermission("admin_stop_screening")];
    draw();
    expect(await screen.findByTestId("admin-section-safety-stop")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-tabs")).toBeNull();
    expect(screen.queryByTestId("safety-stop-markets")).toBeNull();
    expect(calls("admin_screening_overview")).toHaveLength(0);
    const prefix = await openStop();
    await giveReason(prefix);
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    await waitFor(() => expect(calls("admin_stop_screening")).toHaveLength(1));
    expect(state.guard).toHaveBeenCalled();
    expect(calls("admin_screening_overview")).toHaveLength(0);
    expect(await screen.findByTestId("safety-stop-notice")).toHaveTextContent(
      word("admin.safety.stop.done.none"),
    );
  });

  it("SAF-E2 a full viewer sees both states, all available tabs, the super-admin line and Turn on only where Off uf:A34.3", async () => {
    draw();
    expect(await screen.findByTestId("safety-stop-market-ZZ")).toHaveTextContent(
      word("admin.safety.overview.off"),
    );
    expect(screen.getByTestId("safety-stop-market-XX")).toHaveTextContent(
      word("admin.safety.overview.on"),
    );
    expect(screen.getByTestId("safety-stop-turn-on-ZZ")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-stop-turn-on-XX")).toBeNull();
    expect(screen.getByTestId("safety-stop-super-admin")).toHaveTextContent(
      word("admin.safety.stop.superAdminHelp"),
    );
    expect(screen.getByTestId("safety-tab-stop")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("safety-tab-policy")).toHaveAttribute("href", "/admin/safety/policy");
  });

  for (const closed of [0, 1, 2]) {
    it(`SAF-E3 stop with closed=${closed} draws the exact outcome and reads states again uf:A34.4`, async () => {
      state.closed = closed;
      draw();
      await screen.findByTestId("safety-stop-market-ZZ");
      const prefix = await openStop();
      await giveReason(prefix);
      const reads = calls("admin_screening_overview").length;
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      expect(await screen.findByTestId("safety-stop-notice")).toHaveTextContent(
        closed === 0
          ? word("admin.safety.stop.done.none")
          : fill(
              word(
                closed === 1
                  ? "admin.safety.stop.done.closed.one"
                  : "admin.safety.stop.done.closed.other",
              ),
              { count: formatNumber(closed, "en") },
            ),
      );
      expect(screen.queryByTestId(prefix)).toBeNull();
      expect(calls("admin_screening_overview").length).toBeGreaterThan(reads);
      if (closed === 0) expect(screen.queryByTestId("safety-stop-waiting")).toBeNull();
      else {
        expect(screen.getByTestId("safety-stop-waiting")).toHaveTextContent(
          word("admin.safety.stop.done.waiting"),
        );
      }
    });
  }

  it("SAF-E4 Turn on explains the consequence, sends the listed market and reads states again uf:A34.5", async () => {
    draw();
    const prefix = await openMarket();
    expect(await screen.findByTestId(prefix)).toHaveTextContent(
      fill(word("admin.safety.stop.openBody"), { market: formatCountryName("ZZ", "en") }),
    );
    await giveReason(prefix);
    const reads = calls("admin_screening_overview").length;
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    await waitFor(() =>
      expect(state.rpc).toHaveBeenCalledWith("admin_open_screening_market", {
        p_country: "ZZ",
        p_reason: "scratch reason",
      }),
    );
    expect(calls("admin_screening_overview").length).toBeGreaterThan(reads);
    expect(await screen.findByTestId("safety-stop-notice")).toHaveTextContent(
      fill(word("admin.safety.stop.done.opened"), { market: formatCountryName("ZZ", "en") }),
    );
  });

  for (const mode of ["stop", "open"] as const) {
    it(`SAF-E5 ${mode} cancellation keeps the reason, stays silent and sends no write uf:A34.6`, async () => {
      state.guard.mockRejectedValue(new StepUpCancelled());
      draw();
      const prefix = mode === "stop" ? await openStop() : await openMarket();
      await giveReason(prefix);
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      await waitFor(() => expect(screen.getByTestId(`${prefix}-go`)).toBeEnabled());
      expect(screen.getByTestId(`${prefix}-reason`)).toHaveValue("scratch reason");
      expect(screen.queryByTestId(`${prefix}-problem`)).toBeNull();
      expect(
        calls(mode === "stop" ? "admin_stop_screening" : "admin_open_screening_market"),
      ).toHaveLength(0);
    });
  }

  it("SAF-E6 no second factor draws the shared hint and no write uf:A34.6", async () => {
    state.guard.mockRejectedValue(new StepUpUnavailable());
    draw();
    const prefix = await openStop();
    await giveReason(prefix);
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(
      word("mfa.stepUpUnavailableHint"),
    );
    expect(calls("admin_stop_screening")).toHaveLength(0);
  });

  for (const [code, key] of [
    ["noteRequired", "admin.safety.confirm.reasonRequired"],
    ["noteTooLong", "admin.safety.confirm.reasonTooLong"],
    ["rateLimited", "admin.error.rateLimited"],
    ["permissionDenied", "failure.noAccess"],
    ["notSignedIn", "failure.noAccess"],
    ["accountDeactivated", "failure.noAccess"],
    ["stepUpRequired", "failure.stepUp"],
    ["P0009", "failure.stepUp"],
  ] as const) {
    it(`SAF-E7 stop ${code} draws its own words and keeps the form uf:A34.7`, async () => {
      answer(() => ({ data: null, error: { message: code, code: "P0D01" } }));
      draw();
      const prefix = await openStop();
      await giveReason(prefix);
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(
        fill(word(key), { max: "500" }),
      );
      expect(screen.getByTestId(prefix)).toBeInTheDocument();
      expect(calls("admin_stop_screening")).toHaveLength(1);
    });
  }

  for (const [code, key] of [
    ["superAdminOnly", "admin.safety.stop.error.superAdminOnly"],
    ["passMarkUnsealed", "admin.safety.stop.error.passMarkUnsealed"],
    ["alreadyOn", "admin.safety.stop.error.alreadyOn"],
    ["unknownMarket", "admin.safety.stop.error.unknownMarket"],
    ["noteRequired", "admin.safety.confirm.reasonRequired"],
    ["noteTooLong", "admin.safety.confirm.reasonTooLong"],
    ["rateLimited", "admin.error.rateLimited"],
    ["permissionDenied", "failure.noAccess"],
    ["stepUpRequired", "failure.stepUp"],
    ["unknownDial", "common.error"],
  ] as const) {
    it(`SAF-E8 opening ${code} draws its next step and keeps the form uf:A34.8`, async () => {
      answer(() => ({ data: null, error: { message: code, code: "P0D01" } }));
      draw();
      await screen.findByTestId("safety-stop-market-ZZ");
      const prefix = await openMarket();
      await giveReason(prefix);
      const reads = calls("admin_screening_overview").length;
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(
        fill(word(key), { max: "500" }),
      );
      expect(screen.getByTestId(prefix)).toBeInTheDocument();
      if (code === "superAdminOnly") {
        expect(screen.getByTestId(`${prefix}-problem`)).toHaveTextContent(
          "Only the super admin can turn a market on. Ask the super admin to do it.",
        );
      }
      if (code === "passMarkUnsealed") {
        expect(screen.getByTestId("safety-stop-dials-link")).toHaveAttribute(
          "href",
          "/admin/safety/dials",
        );
      } else {
        expect(screen.queryByTestId("safety-stop-dials-link")).toBeNull();
      }
      if (code === "alreadyOn" || code === "unknownMarket") {
        expect(calls("admin_screening_overview").length).toBeGreaterThan(reads);
      }
      expect(calls("admin_open_screening_market")).toHaveLength(1);
    });
  }

  it("SAF-E9 the states' failure or empty answer never disables Stop; Retry restores the list uf:A34.9", async () => {
    let failed = true;
    state.rpc.mockImplementation(async (name: string) => {
      if (name === "admin_screening_overview") {
        return failed
          ? { data: null, error: { message: "rateLimited", code: "P0D01" } }
          : { data: { ...OVERVIEW_OFF, switches: { site: false, markets: [] } }, error: null };
      }
      if (name === "admin_stop_screening") return { data: { ok: true, closed: 0 }, error: null };
      throw new Error(`unexpected ${name}`);
    });
    draw();
    expect(await screen.findByTestId("safety-stop-error")).toBeInTheDocument();
    expect(screen.getByTestId("safety-stop-open-confirm")).toBeEnabled();
    failed = false;
    fireEvent.click(screen.getByTestId("safety-stop-error-retry"));
    expect(await screen.findByTestId("safety-stop-empty")).toHaveTextContent(
      word("admin.safety.overview.noMarkets"),
    );
    const prefix = await openStop();
    await giveReason(prefix);
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    await waitFor(() => expect(calls("admin_stop_screening")).toHaveLength(1));
  });

  it("SAF-E10 opening permission without the states' read offers no market list or control uf:A34.10", async () => {
    state.permissions = [
      doorPermission("admin_stop_screening"),
      doorPermission("admin_open_screening_market"),
    ];
    draw();
    expect(await screen.findByTestId("safety-stop-open-confirm")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-stop-markets")).toBeNull();
    expect(screen.queryByTestId("safety-stop-turn-on-ZZ")).toBeNull();
    expect(calls("admin_screening_overview")).toHaveLength(0);
    expect(calls("admin_open_screening_market")).toHaveLength(0);
  });
});
