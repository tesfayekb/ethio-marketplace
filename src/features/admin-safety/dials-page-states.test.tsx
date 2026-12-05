import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { DIALS_ANSWER } from "./dials-answer.fixture";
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

const word = (key: string) => ownValue(en, key) ?? key;
const writes = () =>
  state.rpc.mock.calls.filter(
    ([name]) => name === "admin_set_screening_dial" || name === "admin_seal_screening_dial",
  );

function answer(dials: unknown = DIALS_ANSWER, write?: () => unknown) {
  state.rpc.mockImplementation(async (name: string) => {
    if (name === "admin_screening_dials") return { data: dials, error: null };
    if (name === "admin_screening_overview") return { data: OVERVIEW_ANSWER, error: null };
    if (name === "admin_set_screening_dial" || name === "admin_seal_screening_dial") {
      return write === undefined ? { data: { ok: true }, error: null } : write();
    }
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

async function openEdit() {
  const [edit] = await screen.findAllByTestId("safety-dial-actions-tries.max-site-edit");
  if (edit === undefined) throw new Error("edit control missing");
  fireEvent.click(edit);
  return "safety-dial-edit-tries.max-site";
}

async function openSeal() {
  const [more] = await screen.findAllByTestId("safety-dial-actions-first.pass_mark.new-site-more");
  if (more === undefined) throw new Error("seal menu missing");
  more.focus();
  fireEvent.keyDown(more, { key: "Enter", code: "Enter" });
  const seal = await screen.findByRole("menuitem", {
    name: word("admin.safety.dials.sealAction"),
  });
  seal.focus();
  fireEvent.keyDown(seal, { key: "Enter", code: "Enter" });
  return "safety-dial-seal-first.pass_mark.new";
}

async function giveReason(prefix: string) {
  fireEvent.change(await screen.findByTestId(`${prefix}-reason`), {
    target: { value: "scratch reason" },
  });
}

async function fillSeal(prefix: string) {
  fireEvent.change(await screen.findByTestId(`${prefix}-value`), { target: { value: "0.5" } });
  fireEvent.change(screen.getByTestId(`${prefix}-floor`), { target: { value: "0" } });
  fireEvent.change(screen.getByTestId(`${prefix}-ceiling`), { target: { value: "1" } });
}

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.permissions = [
    doorPermission("admin_screening_dials"),
    doorPermission("admin_screening_overview"),
    doorPermission("admin_set_screening_dial"),
    doorPermission("admin_seal_screening_dial"),
  ];
  answer();
});
afterEach(cleanup);

describe("SAF-D the Dials page", () => {
  it("SAF-D1 loading draws the line and tabs; a malformed answer is the one failure notice uf:A32.1 uf:A32.9", async () => {
    state.rpc.mockImplementation((name: string) =>
      name === "admin_screening_dials"
        ? new Promise(() => undefined)
        : Promise.resolve({ data: OVERVIEW_ANSWER, error: null }),
    );
    draw();
    expect(await screen.findByTestId("safety-dials-loading")).toBeInTheDocument();
    expect(screen.getByTestId("safety-tab-dials")).toHaveAttribute("aria-current", "page");
    cleanup();
    answer({ bad: true });
    draw();
    expect(await screen.findByTestId("safety-dials-error")).toBeInTheDocument();
  });

  it("SAF-D2 entries draw names, limits, own and inherited values; a switch has no edit or Seal uf:A32.1 uf:A32.2", async () => {
    draw();
    expect(await screen.findByTestId("safety-dials")).toBeInTheDocument();
    expect(screen.getAllByTestId("safety-dial-value-tries.max-site")[0]).toHaveTextContent("3");
    expect(screen.getAllByTestId("safety-dial-value-tries.max-ZZ")[0]).toHaveTextContent("4");
    expect(screen.getAllByTestId("safety-dial-tries.max-ZZ")[0]).toHaveTextContent(
      "this market's own",
    );
    expect(
      screen.getAllByTestId("safety-dial-follows-first.pass_mark.new-ZZ")[0],
    ).toHaveTextContent(word("admin.safety.dials.followsSite"));
    expect(
      screen.getAllByTestId("safety-dial-value-first.pass_mark.new-site")[0],
    ).toHaveTextContent(word("admin.safety.dials.unset"));
    const unsealed = screen.getAllByTestId("safety-dial-first.pass_mark.new-site")[0];
    expect(unsealed).not.toHaveTextContent("0.25");
    expect(unsealed).not.toHaveTextContent("0.1");
    expect(unsealed).not.toHaveTextContent("0.75");
    expect(screen.queryByTestId("safety-dial-actions-auto_decide.listing-site-edit")).toBeNull();
    expect(screen.queryByTestId("safety-dial-actions-auto_decide.listing-site-more")).toBeNull();
    for (const id of [
      "safety-dials-toolbar",
      "safety-dials-columns",
      "safety-dials-pagination",
      "admin-safety-dials-guide",
    ]) {
      expect(screen.getByTestId(id)).toBeInTheDocument();
    }
  });

  it("SAF-D3 blank and non-number values send nothing; a valid market value is guarded and read again uf:A32.3", async () => {
    draw();
    const prefix = await openEdit();
    fireEvent.change(await screen.findByTestId(`${prefix}-value`), { target: { value: "" } });
    await giveReason(prefix);
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    expect(writes()).toHaveLength(0);
    fireEvent.change(screen.getByTestId(`${prefix}-value`), { target: { value: "abc" } });
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    expect(await screen.findByTestId(`${prefix}-value-refusal`)).toHaveTextContent(
      word("post.refusal.badType"),
    );
    expect(writes()).toHaveLength(0);
    fireEvent.change(screen.getByTestId(`${prefix}-market`), { target: { value: "ZZ" } });
    fireEvent.change(screen.getByTestId(`${prefix}-value`), { target: { value: "4" } });
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    await waitFor(() =>
      expect(state.rpc).toHaveBeenCalledWith("admin_set_screening_dial", {
        p_dial: "tries.max",
        p_country: "ZZ",
        p_value: 4,
        p_reason: "scratch reason",
      }),
    );
    expect(state.guard).toHaveBeenCalled();
    expect(await screen.findByTestId("safety-dials-notice")).toHaveTextContent(
      word("admin.safety.dials.done.set"),
    );
    expect(screen.queryByTestId(prefix)).toBeNull();
  });

  it("SAF-D4 badValue:value and unknownMarket draw their own next step and leave the editor open uf:A32.4", async () => {
    for (const [code, key] of [
      ["badValue:value", "admin.safety.dials.error.badValue"],
      ["unknownMarket", "admin.safety.dials.error.unknownMarket"],
    ] as const) {
      answer(DIALS_ANSWER, () => ({ data: null, error: { message: code, code: "P0D01" } }));
      draw();
      const prefix = await openEdit();
      await giveReason(prefix);
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(word(key));
      expect(screen.getByTestId(prefix)).toBeInTheDocument();
      cleanup();
    }
  });

  it("SAF-D5 an abandoned second factor says nothing changed and sends no write uf:A32.5", async () => {
    state.guard.mockRejectedValue(new StepUpCancelled());
    draw();
    const prefix = await openEdit();
    await giveReason(prefix);
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(
      word("admin.safety.dials.stepUpCancelled"),
    );
    expect(writes()).toHaveLength(0);
  });

  it("SAF-D6 an unsealed numeric dial offers Seal to a holder; valid limits are guarded and sent uf:A32.7", async () => {
    draw();
    const prefix = await openSeal();
    for (const field of ["value", "floor", "ceiling"]) {
      expect(await screen.findByTestId(`${prefix}-${field}`)).toHaveValue("");
    }
    await fillSeal(prefix);
    await giveReason(prefix);
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    await waitFor(() =>
      expect(state.rpc).toHaveBeenCalledWith("admin_seal_screening_dial", {
        p_dial: "first.pass_mark.new",
        p_value: 0.5,
        p_floor: 0,
        p_ceiling: 1,
        p_reason: "scratch reason",
      }),
    );
    expect(state.guard).toHaveBeenCalled();
    expect(await screen.findByTestId("safety-dials-notice")).toHaveTextContent(
      word("admin.safety.dials.done.seal"),
    );
  });

  it("SAF-D7 alreadySealed reads the dials again and says the limits are fixed uf:A32.7", async () => {
    answer(DIALS_ANSWER, () => ({
      data: null,
      error: { message: "alreadySealed", code: "P0D01" },
    }));
    draw();
    const prefix = await openSeal();
    await fillSeal(prefix);
    await giveReason(prefix);
    const readsBefore = state.rpc.mock.calls.filter(
      ([name]) => name === "admin_screening_dials",
    ).length;
    fireEvent.click(screen.getByTestId(`${prefix}-go`));
    expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(
      word("admin.safety.dials.error.alreadySealed"),
    );
    await waitFor(() =>
      expect(
        state.rpc.mock.calls.filter(([name]) => name === "admin_screening_dials").length,
      ).toBeGreaterThan(readsBefore),
    );
  });

  it("SAF-D8 a viewer without either write door gets no edit or Seal control and no write uf:A32.8", async () => {
    state.permissions = [
      doorPermission("admin_screening_dials"),
      doorPermission("admin_screening_overview"),
    ];
    draw();
    expect(await screen.findByTestId("safety-dials-read-only")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-dial-actions-tries.max-site-edit")).toBeNull();
    expect(screen.queryByTestId("safety-dial-actions-first.pass_mark.new-site-more")).toBeNull();
    expect(writes()).toHaveLength(0);
  });
});
