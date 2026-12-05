import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";
import { fill } from "@/lib/refusal";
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
  useStringsLayers: () => ({ state: "ready" }),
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
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({ mayOpenSection: (section: string) => section === "safety" }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useRouterState: ({ select }: { select: (state: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { SafetyPolicyPage } from "./policy-page";

const word = (key: string) => ownValue(en, key) ?? key;
const POLICY = [
  { code: "child_safety", kind: "severe", country: null, active: true },
  { code: "trafficking", kind: "severe", country: null, active: true },
  { code: "provider_block", kind: "severe", country: null, active: true },
  { code: "scratch_rule", kind: "rule", country: "ZZ", active: false },
  { code: "staff_added", kind: "fixable", country: null, active: true },
];

function answer(policy: unknown = POLICY, write?: () => unknown) {
  state.rpc.mockImplementation(async (name: string, args?: { p_code?: string }) => {
    if (name === "admin_screening_policy") return { data: policy, error: null };
    if (name === "admin_screening_overview") return { data: OVERVIEW_ANSWER, error: null };
    if (name === "admin_set_screening_policy") {
      return write === undefined
        ? { data: { ok: true, code: args?.p_code }, error: null }
        : write();
    }
    return { data: null, error: { message: `unexpected ${name}` } };
  });
}

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SafetyPolicyPage />
    </QueryClientProvider>,
  );
}

const writes = () => state.rpc.mock.calls.filter(([name]) => name === "admin_set_screening_policy");

async function openAdd() {
  fireEvent.click(await screen.findByTestId("safety-policy-add"));
  return "safety-policy-editor";
}

async function openEdit(code = "child_safety") {
  const [edit] = await screen.findAllByTestId(`safety-policy-actions-${code}-edit`);
  if (edit === undefined) throw new Error("edit control missing");
  fireEvent.click(edit);
  return `safety-policy-edit-${code}`;
}

async function giveReason(prefix: string) {
  fireEvent.change(await screen.findByTestId(`${prefix}-reason`), {
    target: { value: "scratch reason" },
  });
}

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.permissions = [
    doorPermission("admin_screening_policy"),
    doorPermission("admin_set_screening_policy"),
  ];
  answer();
});
afterEach(cleanup);

describe("SAF-P the Policy page", () => {
  it("SAF-P1 loading, then a malformed answer, draws the one failure and no invented rows uf:A33.1 uf:A33.8", async () => {
    state.rpc.mockImplementation((name: string) =>
      name === "admin_screening_policy"
        ? new Promise(() => undefined)
        : Promise.resolve({ data: OVERVIEW_ANSWER, error: null }),
    );
    draw();
    expect(await screen.findByTestId("safety-policy-loading")).toBeInTheDocument();
    cleanup();
    answer({ bad: true });
    draw();
    expect(await screen.findByTestId("safety-policy-error")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-policy")).toBeNull();
  });

  it("SAF-P2 rows draw mapped words, raw unknown codes, market and state, the whole table kit and the fixed provider row uf:A33.2", async () => {
    draw();
    expect(await screen.findByTestId("safety-policy")).toBeInTheDocument();
    expect(screen.getAllByTestId("safety-policy-child_safety")[0]).toHaveTextContent(
      word("admin.safety.policy.code.childSafety"),
    );
    expect(screen.getAllByTestId("safety-policy-staff_added")[0]).toHaveTextContent("staff_added");
    expect(screen.getAllByTestId("safety-policy-scratch_rule")[0]).toHaveTextContent(
      word("admin.safety.policy.retired"),
    );
    expect(screen.getAllByTestId("safety-policy-provider-fixed").length).toBeGreaterThan(0);
    expect(screen.queryByTestId("safety-policy-actions-provider_block-edit")).toBeNull();
    expect(screen.getByTestId("safety-tab-policy")).toHaveAttribute("aria-current", "page");
    for (const id of [
      "safety-policy-toolbar",
      "safety-policy-columns",
      "safety-policy-pagination",
      "admin-safety-policy-guide",
    ]) {
      expect(screen.getByTestId(id)).toBeInTheDocument();
    }
  });

  it("SAF-P3 Add refuses a bad or existing code before a call, then writes one new whole code and reads again uf:A33.3", async () => {
    draw();
    const prefix = await openAdd();
    await giveReason(prefix);
    fireEvent.change(screen.getByTestId(`${prefix}-code`), { target: { value: "Bad Code" } });
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    expect(await screen.findByTestId(`${prefix}-code-refusal`)).toHaveTextContent(
      word("admin.safety.policy.error.badCode"),
    );
    expect(writes()).toHaveLength(0);
    fireEvent.change(screen.getByTestId(`${prefix}-code`), {
      target: { value: "child_safety" },
    });
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    expect(await screen.findByTestId(`${prefix}-code-refusal`)).toHaveTextContent(
      word("admin.safety.policy.error.codeExists"),
    );
    expect(writes()).toHaveLength(0);
    fireEvent.change(screen.getByTestId(`${prefix}-code`), { target: { value: "scratch_new" } });
    fireEvent.change(screen.getByTestId(`${prefix}-kind`), { target: { value: "fixable" } });
    fireEvent.change(screen.getByTestId(`${prefix}-market`), { target: { value: "ZZ" } });
    const reads = state.rpc.mock.calls.filter(([name]) => name === "admin_screening_policy").length;
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    await waitFor(() =>
      expect(state.rpc).toHaveBeenCalledWith("admin_set_screening_policy", {
        p_code: "scratch_new",
        p_kind: "fixable",
        p_country: "ZZ",
        p_active: true,
        p_reason: "scratch reason",
      }),
    );
    expect(state.guard).toHaveBeenCalled();
    expect(await screen.findByTestId("safety-policy-notice")).toHaveTextContent(
      word("admin.safety.policy.done"),
    );
    expect(screen.queryByTestId(prefix)).toBeNull();
    expect(
      state.rpc.mock.calls.filter(([name]) => name === "admin_screening_policy").length,
    ).toBeGreaterThan(reads);
  });

  it("SAF-P4 Edit shows the fixed code and read values; Active off retires without deleting uf:A33.4", async () => {
    draw();
    const prefix = await openEdit();
    expect(await screen.findByTestId(`${prefix}-code`)).toHaveValue("child_safety");
    expect(screen.getByTestId(`${prefix}-code`)).toHaveAttribute("readonly");
    expect(screen.getByTestId(`${prefix}-kind`)).toHaveValue("severe");
    expect(screen.getByTestId(`${prefix}-market`)).toHaveValue("");
    expect(screen.getByTestId(`${prefix}-active`)).toBeChecked();
    await giveReason(prefix);
    fireEvent.click(screen.getByTestId(`${prefix}-active`));
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    await waitFor(() =>
      expect(state.rpc).toHaveBeenCalledWith("admin_set_screening_policy", {
        p_code: "child_safety",
        p_kind: "severe",
        p_country: null,
        p_active: false,
        p_reason: "scratch reason",
      }),
    );
    expect(state.rpc.mock.calls.some(([name]) => /delete/i.test(name))).toBe(false);
  });

  it("SAF-P5 a cancelled second factor keeps every answer, stays silent and sends nothing uf:A33.5", async () => {
    state.guard.mockRejectedValue(new StepUpCancelled());
    draw();
    const prefix = await openAdd();
    fireEvent.change(await screen.findByTestId(`${prefix}-code`), {
      target: { value: "scratch_new" },
    });
    await giveReason(prefix);
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    await waitFor(() => expect(screen.getByTestId(`${prefix}-go`)).toBeEnabled());
    expect(screen.getByTestId(`${prefix}-code`)).toHaveValue("scratch_new");
    expect(screen.getByTestId(`${prefix}-reason`)).toHaveValue("scratch reason");
    expect(screen.queryByTestId(`${prefix}-problem`)).toBeNull();
    expect(writes()).toHaveLength(0);
  });

  it("SAF-P6 no second factor draws the shared hint and keeps the form uf:A33.5", async () => {
    state.guard.mockRejectedValue(new StepUpUnavailable());
    draw();
    const prefix = await openAdd();
    fireEvent.change(await screen.findByTestId(`${prefix}-code`), {
      target: { value: "scratch_new" },
    });
    await giveReason(prefix);
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(
      word("mfa.stepUpUnavailableHint"),
    );
    expect(screen.getByTestId(prefix)).toBeInTheDocument();
    expect(writes()).toHaveLength(0);
  });

  for (const [code, key] of [
    ["badValue:code", "admin.safety.policy.error.badCode"],
    ["unknownMarket", "admin.safety.policy.error.unknownMarket"],
    ["providerBlockIsSevere", "admin.safety.policy.error.providerBlockIsSevere"],
    ["severeCodeRequired", "admin.safety.policy.error.severeCodeRequired"],
    ["noteRequired", "admin.safety.confirm.reasonRequired"],
    ["noteTooLong", "admin.safety.confirm.reasonTooLong"],
    ["rateLimited", "admin.error.rateLimited"],
    ["permissionDenied", "failure.noAccess"],
    ["notSignedIn", "failure.noAccess"],
    ["accountDeactivated", "failure.noAccess"],
    ["stepUpRequired", "failure.stepUp"],
    ["P0009", "failure.stepUp"],
  ] as const) {
    it(`SAF-P7 ${code} draws its own next step and leaves the editor open uf:A33.6`, async () => {
      answer(POLICY, () => ({ data: null, error: { message: code, code: "P0D01" } }));
      draw();
      const prefix = await openAdd();
      fireEvent.change(await screen.findByTestId(`${prefix}-code`), {
        target: { value: "scratch_new" },
      });
      await giveReason(prefix);
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(
        fill(word(key), { max: "500" }),
      );
      expect(screen.getByTestId(prefix)).toBeInTheDocument();
      expect(screen.getByTestId(`${prefix}-reason`)).toHaveValue("scratch reason");
      expect(screen.getByTestId(`${prefix}-go`)).toBeEnabled();
      expect(writes()).toHaveLength(1);
    });
  }

  it("SAF-P8 a read-only viewer gets no Add or Edit and no write uf:A33.7", async () => {
    state.permissions = [doorPermission("admin_screening_policy")];
    draw();
    expect(await screen.findByTestId("safety-policy-read-only")).toHaveTextContent(
      word("admin.safety.policy.readOnly"),
    );
    expect(screen.queryByTestId("safety-policy-add")).toBeNull();
    expect(screen.queryByTestId("safety-policy-actions-child_safety-edit")).toBeNull();
    expect(writes()).toHaveLength(0);
  });

  it("SAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8", async () => {
    answer([]);
    draw();
    expect(await screen.findByTestId("safety-policy-empty")).toHaveTextContent(
      word("admin.safety.policy.empty"),
    );
    cleanup();
    let failed = true;
    state.rpc.mockImplementation(async (name: string) => {
      if (name === "admin_screening_policy") return { data: POLICY, error: null };
      if (name === "admin_screening_overview") {
        return failed
          ? { data: null, error: { message: "rateLimited", code: "P0D01" } }
          : { data: OVERVIEW_ANSWER, error: null };
      }
      throw new Error(`unexpected ${name}`);
    });
    draw();
    expect(await screen.findByTestId("safety-policy-markets-error")).toBeInTheDocument();
    expect(screen.getByTestId("safety-policy")).toBeInTheDocument();
    failed = false;
    fireEvent.click(screen.getByTestId("safety-policy-markets-error-retry"));
    await waitFor(() => expect(screen.queryByTestId("safety-policy-markets-error")).toBeNull());
    expect(writes()).toHaveLength(0);
  });

  it("SAF-P10 Edit lists the entry's own market by name when the answered markets omit it uf:A33.9", async () => {
    answer(POLICY.map((row) => (row.code === "scratch_rule" ? { ...row, country: "YY" } : row)));
    draw();
    const prefix = await openEdit("scratch_rule");
    const market = await screen.findByTestId(`${prefix}-market`);
    expect(market).toHaveValue("YY");
    expect(market.querySelector('option[value="YY"]')).toHaveTextContent(
      formatCountryName("YY", "en"),
    );
    expect(screen.queryByTestId(`${prefix}-markets-unavailable`)).toBeNull();
  });

  it("SAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10", async () => {
    state.rpc.mockImplementation((name: string) =>
      name === "admin_screening_overview"
        ? new Promise(() => undefined)
        : Promise.resolve({ data: POLICY, error: null }),
    );
    draw();
    let prefix = await openEdit("scratch_rule");
    expect(await screen.findByTestId(`${prefix}-market`)).toHaveValue("ZZ");
    expect(await screen.findByTestId(`${prefix}-markets-unavailable`)).toHaveTextContent(
      word("admin.safety.policy.marketsLoading"),
    );
    expect(
      screen.getByTestId(`${prefix}-market`).querySelector('option[value="ZZ"]'),
    ).toHaveTextContent(formatCountryName("ZZ", "en"));
    expect(screen.queryByTestId("safety-policy-markets-error-retry")).toBeNull();
    cleanup();

    state.rpc.mockImplementation(async (name: string) => {
      if (name === "admin_screening_policy") return { data: POLICY, error: null };
      if (name === "admin_screening_overview") {
        return { data: null, error: { message: "rateLimited", code: "P0D01" } };
      }
      throw new Error(`unexpected ${name}`);
    });
    draw();
    prefix = await openEdit("scratch_rule");
    expect(await screen.findByTestId(`${prefix}-market`)).toHaveValue("ZZ");
    expect(
      screen.getByTestId(`${prefix}-market`).querySelector('option[value="ZZ"]'),
    ).toHaveTextContent(formatCountryName("ZZ", "en"));
    expect(await screen.findByTestId(`${prefix}-markets-unavailable`)).toHaveTextContent(
      word("admin.safety.policy.marketsUnavailable"),
    );
    expect(screen.getByTestId("safety-policy-markets-error-retry")).toBeInTheDocument();
  });

  it("SAF-P12 the selected kind says exactly what that kind does uf:A33.11", async () => {
    draw();
    const prefix = await openAdd();
    for (const kind of ["rule", "severe", "fixable"] as const) {
      fireEvent.change(await screen.findByTestId(`${prefix}-kind`), { target: { value: kind } });
      expect(screen.getByTestId(`${prefix}-kind-help`)).toHaveTextContent(
        word(`admin.safety.policy.kindHelp.${kind}`),
      );
    }
  });

  it("SAF-P13 the Guide repeats every kind's meaning and names Overview as its next page uf:A33.11", async () => {
    draw();
    await screen.findByTestId("safety-policy");
    fireEvent.click(screen.getByTestId("admin-safety-policy-guide"));
    expect(await screen.findByTestId("admin-safety-policy-guide-col-kind")).toHaveTextContent(
      word("admin.safety.policy.guide.col.kind"),
    );
    const next = await screen.findByTestId("admin-safety-policy-guide-next");
    expect(next).toHaveTextContent(word("admin.safety.policy.guide.next"));
    expect(next).toHaveAttribute("href", "/admin/safety");
  });
});
