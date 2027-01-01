import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sectionById, type AdminSectionId } from "@/features/admin/sections";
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
  useAdminShellIfAny: () => ({
    mayOpenSection: (section: string) => section === "safety",
    sectionPath: (section: AdminSectionId) =>
      section === "safety" ? sectionById(section).path : null,
  }),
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
const MEANT = { refuses: "", allows: "", pinned: false, names: [] };
const POLICY = [
  { code: "child_safety", kind: "severe", country: null, active: true, ...MEANT },
  { code: "trafficking", kind: "severe", country: null, active: true, ...MEANT },
  { code: "provider_block", kind: "severe", country: null, active: true, ...MEANT, pinned: true },
  {
    code: "scratch_rule",
    kind: "rule",
    country: "ZZ",
    active: false,
    refuses: "Scratch refused words",
    allows: "Scratch allowed words",
    pinned: false,
    names: [],
  },
  { code: "staff_added", kind: "fixable", country: null, active: true, ...MEANT },
];

function answer(policy: unknown = POLICY, write?: () => unknown, meaningWrite?: () => unknown) {
  state.rpc.mockImplementation(async (name: string, args?: { p_code?: string }) => {
    if (name === "admin_screening_policy") return { data: policy, error: null };
    if (name === "admin_screening_overview") return { data: OVERVIEW_ANSWER, error: null };
    if (name === "admin_set_screening_meaning") {
      return meaningWrite === undefined
        ? { data: { ok: true, code: args?.p_code }, error: null }
        : meaningWrite();
    }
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
    doorPermission("admin_set_screening_meaning"),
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

const meaningWrites = () =>
  state.rpc.mock.calls.filter(([name]) => name === "admin_set_screening_meaning");
const widthBefore = window.innerWidth;
function atWidth(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  window.dispatchEvent(new Event("resize"));
}

async function openMeaning(code: string) {
  const [more] = await screen.findAllByTestId(`safety-policy-actions-${code}-more`);
  if (more === undefined) throw new Error("row menu missing");
  more.focus();
  fireEvent.keyDown(more, { key: "Enter", code: "Enter" });
  fireEvent.click(
    await screen.findByRole("menuitem", { name: word("admin.safety.policy.editMeaning") }),
  );
  return `safety-meaning-${code}`;
}

const MEANING_CASES = [
  ["noteRequired", undefined, "admin.safety.confirm.reasonRequired"],
  ["unknownCode", undefined, "admin.safety.meaning.error.unknownCode"],
  ["badValue", "refuses", "admin.safety.meaning.error.badRefuses"],
  ["badValue", "allows", "admin.safety.meaning.error.badAllows"],
  ["rateLimited", undefined, "admin.error.rateLimited"],
] as const;

describe("SAF-PM the Policy page's meaning and pin (Part D, D1)", () => {
  afterEach(() => atWidth(widthBefore));

  for (const width of [360, 768, 1280]) {
    it(`SAF-PM1 at ${width}: a meaning draws as plain text, no meaning says so, a pinned code is marked with no Edit`, async () => {
      atWidth(width);
      draw();
      await screen.findByTestId("safety-policy");
      const [refuses] = screen.getAllByTestId("safety-policy-refuses-scratch_rule");
      expect(refuses).toHaveTextContent("Scratch refused words");
      expect(screen.getAllByTestId("safety-policy-allows-scratch_rule")[0]).toHaveTextContent(
        "Scratch allowed words",
      );
      expect(refuses?.children).toHaveLength(0);
      expect(screen.queryAllByTestId("safety-policy-refuses-staff_added")).toHaveLength(0);
      expect(screen.getAllByTestId("safety-policy-meaning-none-child_safety")[0]).toHaveTextContent(
        word("admin.safety.policy.noMeaning"),
      );
      expect(screen.getAllByTestId("safety-policy-pinned-provider_block")[0]).toHaveTextContent(
        word("admin.safety.policy.pinned"),
      );
      expect(screen.queryByTestId("safety-policy-actions-provider_block-edit")).toBeNull();
      expect(screen.queryAllByTestId("safety-policy-pinned-child_safety")).toHaveLength(0);
      expect(screen.queryAllByTestId("safety-policy-pinned-scratch_rule")).toHaveLength(0);
      expect(
        screen.getAllByTestId("safety-policy-actions-scratch_rule-edit").length,
      ).toBeGreaterThan(0);
    });
  }

  it("SAF-PM2 at 360: a pinned code's meaning is set with the reason through the guard, then read again", async () => {
    atWidth(360);
    draw();
    const prefix = await openMeaning("provider_block");
    expect(await screen.findByTestId(prefix)).toHaveTextContent(word("admin.safety.meaning.title"));
    fireEvent.change(screen.getByTestId(`${prefix}-refuses`), { target: { value: "Refused" } });
    fireEvent.change(screen.getByTestId(`${prefix}-allows`), { target: { value: "Allowed" } });
    await giveReason(prefix);
    const reads = state.rpc.mock.calls.filter(([name]) => name === "admin_screening_policy").length;
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    expect(await screen.findByTestId("safety-policy-notice")).toHaveTextContent(
      word("admin.safety.meaning.done"),
    );
    expect(state.guard).toHaveBeenCalledTimes(1);
    expect(meaningWrites()).toEqual([
      [
        "admin_set_screening_meaning",
        {
          p_code: "provider_block",
          p_refuses: "Refused",
          p_allows: "Allowed",
          p_reason: "scratch reason",
        },
      ],
    ]);
    expect(writes()).toHaveLength(0);
    await waitFor(() =>
      expect(
        state.rpc.mock.calls.filter(([name]) => name === "admin_screening_policy").length,
      ).toBeGreaterThan(reads),
    );
    expect(screen.queryByTestId(prefix)).toBeNull();
  });

  it("SAF-PM3 at 360: Cancel closes the meaning with no write; a cancelled second factor writes nothing", async () => {
    atWidth(360);
    draw();
    let prefix = await openMeaning("scratch_rule");
    expect(screen.getByTestId(`${prefix}-refuses`)).toHaveValue("Scratch refused words");
    expect(screen.getByTestId(`${prefix}-allows`)).toHaveValue("Scratch allowed words");
    fireEvent.click(screen.getByTestId(`${prefix}-cancel`));
    await waitFor(() => expect(screen.queryByTestId(prefix)).toBeNull());
    state.guard.mockImplementation(() => Promise.reject(new StepUpCancelled()));
    prefix = await openMeaning("scratch_rule");
    await giveReason(prefix);
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(1));
    expect(meaningWrites()).toHaveLength(0);
    expect(screen.getByTestId(prefix)).toBeInTheDocument();
  });

  for (const [code, value, key] of MEANING_CASES) {
    it(`SAF-PM4 at 360: the door's ${code}${value === undefined ? "" : `:${value}`} is said in words`, async () => {
      atWidth(360);
      const message = value === undefined ? code : `${code}:${value}`;
      answer(POLICY, undefined, () => ({ data: null, error: { message, code: "P0D01" } }));
      draw();
      const prefix = await openMeaning("staff_added");
      await giveReason(prefix);
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(
        fill(word(key), { max: 500 }),
      );
      expect(meaningWrites()).toHaveLength(1);
    });
  }

  it("SAF-PM5 a person without the meaning's door gets no Edit meaning", async () => {
    state.permissions = [doorPermission("admin_screening_policy")];
    draw();
    await screen.findByTestId("safety-policy");
    expect(screen.queryAllByTestId("safety-policy-actions-child_safety-more")).toHaveLength(0);
    expect(meaningWrites()).toHaveLength(0);
  });
});

const nameWrites = () =>
  state.rpc.mock.calls
    .filter(([name]) => name === "admin_set_screening_names")
    .map(([, args]) => args as { p_code: string; p_country: string | null; p_names: string });

/** Two rules that may have names in the first market of the overview, one of them with some. */
const MARKET = OVERVIEW_ANSWER.switches.markets[0]?.country ?? "";
const NAMED = [
  { ...POLICY[3], code: "aa_rule", country: null, active: true, names: [] },
  {
    ...POLICY[3],
    code: "bb_rule",
    country: null,
    active: true,
    names: [{ country: MARKET, names: "old name" }],
  },
];

function answerNames(write: (args: { p_code: string }) => unknown) {
  answer(NAMED);
  const read = state.rpc.getMockImplementation();
  state.rpc.mockImplementation(async (name: string, args?: { p_code: string }) =>
    name === "admin_set_screening_names" && args !== undefined ? write(args) : read?.(name, args),
  );
}
const saved = ({ p_code }: { p_code: string }) => ({
  data: { ok: true, code: p_code },
  error: null,
});

async function openNames() {
  fireEvent.click(await screen.findByTestId("safety-policy-names"));
  await screen.findByTestId("safety-names");
}
const typeNames = (value: string) =>
  fireEvent.change(screen.getByTestId("safety-names-list"), { target: { value } });

describe("SAF-PN the names people use, one market in one box (INC-1959)", () => {
  beforeEach(() => {
    state.permissions = [
      doorPermission("admin_screening_policy"),
      doorPermission("admin_set_screening_names"),
    ];
  });
  afterEach(() => atWidth(widthBefore));

  for (const width of [360, 768, 1280]) {
    it(`SAF-PN1 at ${width}: the box opens on every market, shows the chosen market's names, and one save writes each changed rule uf:A33.12`, async () => {
      atWidth(width);
      answerNames(saved);
      draw();
      await openNames();
      expect(screen.getByTestId("safety-names-list")).toHaveValue("");
      fireEvent.change(screen.getByTestId("safety-names-market"), { target: { value: MARKET } });
      expect(screen.getByTestId("safety-names-list")).toHaveValue("bb_rule: old name");
      typeNames("aa_rule: one, two\nbb_rule: new name");
      await giveReason("safety-names");
      fireEvent.click(screen.getByTestId("safety-names-go"));
      expect(await screen.findByTestId("safety-policy-notice")).toHaveTextContent(
        word("admin.safety.names.done"),
      );
      expect(state.guard).toHaveBeenCalledTimes(1);
      expect(nameWrites()).toEqual([
        {
          p_code: "aa_rule",
          p_country: MARKET,
          p_names: "one, two",
          p_reason: "scratch reason",
        },
        {
          p_code: "bb_rule",
          p_country: MARKET,
          p_names: "new name",
          p_reason: "scratch reason",
        },
      ]);
      expect(screen.queryByTestId("safety-names")).toBeNull();
    });
  }

  it("SAF-PN2 a line that cannot be read is named, and an unchanged text says so; neither makes a call uf:A33.13", async () => {
    answerNames(saved);
    draw();
    await openNames();
    fireEvent.change(screen.getByTestId("safety-names-market"), { target: { value: MARKET } });
    await giveReason("safety-names");
    fireEvent.click(screen.getByTestId("safety-names-go"));
    expect(await screen.findByTestId("safety-names-said")).toHaveTextContent(
      word("admin.safety.names.same"),
    );
    typeNames("bb_rule: new name\nplanted_rule: x");
    fireEvent.click(screen.getByTestId("safety-names-go"));
    expect(await screen.findByTestId("safety-names-said")).toHaveTextContent(
      fill(word("admin.safety.names.error.line"), { line: 2 }),
    );
    expect(nameWrites()).toEqual([]);
  });

  it("SAF-PN3 a refusal in the middle says how many were saved and why it stopped, keeps the text, and a second save writes the rest uf:A33.14", async () => {
    let refuse = true;
    answerNames((args) => {
      if (args.p_code === "bb_rule" && refuse)
        return { data: null, error: { message: "rateLimited" } };
      return saved(args);
    });
    draw();
    await openNames();
    typeNames("aa_rule: one\nbb_rule: two");
    await giveReason("safety-names");
    fireEvent.click(screen.getByTestId("safety-names-go"));
    const said = await screen.findByTestId("safety-names-said");
    await waitFor(() =>
      expect(said).toHaveTextContent(fill(word("admin.safety.names.savedSome"), { count: 1 })),
    );
    expect(said).toHaveTextContent(word("admin.error.rateLimited"));
    expect(screen.getByTestId("safety-names-list")).toHaveValue("aa_rule: one\nbb_rule: two");
    refuse = false;
    fireEvent.click(screen.getByTestId("safety-names-go"));
    await screen.findByTestId("safety-policy-notice");
    expect(nameWrites().at(-1)).toMatchObject({ p_code: "bb_rule", p_names: "two" });
  });

  it("SAF-PN4 a cancelled second factor writes nothing and keeps the text; a person without the door gets no Local names uf:A33.13", async () => {
    answerNames(saved);
    state.guard.mockRejectedValueOnce(new StepUpCancelled());
    const view = draw();
    await openNames();
    typeNames("aa_rule: one");
    await giveReason("safety-names");
    fireEvent.click(screen.getByTestId("safety-names-go"));
    await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(1));
    expect(nameWrites()).toEqual([]);
    expect(screen.getByTestId("safety-names-list")).toHaveValue("aa_rule: one");
    view.unmount();
    state.permissions = [doorPermission("admin_screening_policy")].filter(
      (permission) => permission !== doorPermission("admin_set_screening_names"),
    );
    draw();
    await screen.findByTestId("safety-policy");
    expect(screen.queryByTestId("safety-policy-names")).toBeNull();
  });
});
