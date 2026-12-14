import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TableFilter } from "@/components/shell/table-filters";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";
import { fill } from "@/lib/refusal";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { DIALS_ANSWER } from "./dials-answer.fixture";
import { OVERVIEW_ANSWER } from "./overview-answer.fixture";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  language: "en" as "en" | "am",
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () =>
    i18nStandIn((key: string) => ownValue(state.language === "am" ? am : en, key), state.language),
}));
// The filter panel is drawn as its declarations (its own tests cover the panel); the chips are real.
vi.mock("@/components/shell/filter-chips", async (original) => ({
  ...(await original<typeof import("@/components/shell/filter-chips")>()),
  FiltersButton: ({ testid, filters }: { testid: string; filters: readonly TableFilter[] }) => (
    <div data-testid={testid}>
      {filters.map((filter) =>
        filter.kind === "select" ? (
          <fieldset key={filter.id} aria-label={filter.name}>
            {filter.options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => filter.onChange([option.value])}
              >
                {option.label}
              </button>
            ))}
          </fieldset>
        ) : null,
      )}
    </div>
  ),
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

const word = (key: string) => ownValue(state.language === "am" ? am : en, key) ?? key;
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
  forgetTableViewsForTests();
  state.language = "en";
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

  for (const mode of ["set", "seal"] as const) {
    it("SAF-D5 cancellation keeps the reason and values, resets buttons silently and sends no write uf:A32.5", async () => {
      state.guard.mockRejectedValue(new StepUpCancelled());
      draw();
      const prefix = mode === "set" ? await openEdit() : await openSeal();
      if (mode === "seal") await fillSeal(prefix);
      else fireEvent.change(screen.getByTestId(`${prefix}-value`), { target: { value: "4" } });
      await giveReason(prefix);
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(1));
      await waitFor(() => expect(screen.getByTestId(`${prefix}-go`)).toBeEnabled());
      expect(screen.getByTestId(`${prefix}-reason`)).toHaveValue("scratch reason");
      expect(screen.getByTestId(`${prefix}-value`)).toHaveValue(mode === "set" ? "4" : "0.5");
      if (mode === "seal") {
        expect(screen.getByTestId(`${prefix}-floor`)).toHaveValue("0");
        expect(screen.getByTestId(`${prefix}-ceiling`)).toHaveValue("1");
      }
      expect(screen.queryByTestId(`${prefix}-problem`)).toBeNull();
      expect(screen.getByTestId("safety-dials-notice")).toBeEmptyDOMElement();
      expect(screen.getByTestId("safety-dials-notice")).not.toHaveAttribute("role");
      expect(writes()).toHaveLength(0);
      state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      await waitFor(() => expect(writes()).toHaveLength(1));
      expect(await screen.findByTestId("safety-dials-notice")).toHaveTextContent(
        word(mode === "set" ? "admin.safety.dials.done.set" : "admin.safety.dials.done.seal"),
      );
    });
  }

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
    expect(screen.getByTestId("safety-dials-read-only")).toHaveTextContent(
      word("admin.safety.dials.readOnly"),
    );
    expect(screen.queryByTestId("safety-dial-actions-tries.max-site-edit")).toBeNull();
    expect(screen.queryByTestId("safety-dial-actions-first.pass_mark.new-site-more")).toBeNull();
    expect(writes()).toHaveLength(0);
  });

  it("SAF-D9 Seal is offered only on the whole-site row, not an inherited market row uf:A32.7", async () => {
    draw();
    await screen.findByTestId("safety-dials");
    expect(
      screen.getAllByTestId("safety-dial-actions-first.pass_mark.new-site-more").length,
    ).toBeGreaterThan(0);
    expect(screen.queryByTestId("safety-dial-actions-first.pass_mark.new-ZZ-more")).toBeNull();
    expect(writes()).toHaveLength(0);
  });

  for (const mode of ["set", "seal"] as const) {
    it("SAF-D10 no second factor draws the shared hint, keeps the form and sends no write uf:A32.5", async () => {
      state.guard.mockRejectedValue(new StepUpUnavailable());
      draw();
      const prefix = mode === "set" ? await openEdit() : await openSeal();
      if (mode === "seal") await fillSeal(prefix);
      await giveReason(prefix);
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(
        word("mfa.stepUpUnavailableHint"),
      );
      expect(screen.getByTestId(`${prefix}-reason`)).toHaveValue("scratch reason");
      expect(screen.getByTestId(`${prefix}-go`)).toBeEnabled();
      expect(writes()).toHaveLength(0);
    });
  }

  for (const mode of ["set", "seal"] as const) {
    for (const [code, key] of [
      ["dialUnsealed", "admin.safety.dials.error.dialUnsealed"],
      ["switchByItsDoors", "admin.safety.dials.error.switchByItsDoors"],
      ["unknownDial", "admin.safety.dials.error.unknownDial"],
      ["noteRequired", "admin.safety.confirm.reasonRequired"],
      ["noteTooLong", "admin.safety.confirm.reasonTooLong"],
      ["badValue:limits", "admin.safety.dials.error.badLimits"],
      ["rateLimited", "admin.error.rateLimited"],
      ["permissionDenied", "failure.noAccess"],
      ["notSignedIn", "failure.noAccess"],
      ["accountDeactivated", "failure.noAccess"],
      ["stepUpRequired", "failure.stepUp"],
    ] as const) {
      describe(`${mode}: ${code}`, () => {
        it("SAF-D11 a refused write draws its own words and keeps the form uf:A32.10", async () => {
          answer(DIALS_ANSWER, () => ({ data: null, error: { message: code, code: "P0D01" } }));
          draw();
          const prefix = mode === "set" ? await openEdit() : await openSeal();
          if (mode === "seal") await fillSeal(prefix);
          await giveReason(prefix);
          fireEvent.click(screen.getByTestId(`${prefix}-go`));
          expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(
            fill(word(key), { max: "500" }),
          );
          expect(screen.getByTestId(prefix)).toBeInTheDocument();
          expect(screen.getByTestId(`${prefix}-reason`)).toHaveValue("scratch reason");
          expect(screen.getByTestId(`${prefix}-go`)).toBeEnabled();
          expect(screen.getByTestId("safety-dials-notice")).toBeEmptyDOMElement();
          expect(screen.getByTestId("safety-dials-notice")).not.toHaveAttribute("role");
          expect(writes()).toHaveLength(1);
        });
      });
    }
  }

  it("SAF-D13 the switch's help links to Emergency stop only for a viewer who may open it uf:A32.12", async () => {
    draw();
    await screen.findByTestId("safety-dials");
    expect(screen.queryByTestId("safety-dials-stop-link")).toBeNull();
    cleanup();
    state.permissions = [...state.permissions, doorPermission("admin_stop_screening")];
    answer();
    draw();
    const links = await screen.findAllByTestId("safety-dials-stop-link");
    expect(links.length).toBeGreaterThan(0);
    expect(links[0]).toHaveAttribute("href", "/admin/safety-stop");
    expect(links[0]).toHaveTextContent(word("admin.safety.dials.stopLink"));
  });

  it("SAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11", async () => {
    let failed = true;
    state.rpc.mockImplementation(async (name: string) => {
      if (name === "admin_screening_dials") return { data: DIALS_ANSWER, error: null };
      if (name === "admin_screening_overview")
        return failed
          ? { data: null, error: { message: "rateLimited", code: "P0D01" } }
          : { data: OVERVIEW_ANSWER, error: null };
      throw new Error(`unexpected ${name}`);
    });
    draw();
    expect(await screen.findByTestId("safety-dials-markets-error")).toBeInTheDocument();
    expect(screen.getByTestId("safety-dials")).toBeInTheDocument();
    expect(screen.getAllByTestId("safety-dial-value-tries.max-site")[0]).toHaveTextContent("3");
    failed = false;
    fireEvent.click(screen.getByTestId("safety-dials-markets-error-retry"));
    await waitFor(() => expect(screen.queryByTestId("safety-dials-markets-error")).toBeNull());
    expect(await screen.findAllByTestId("safety-dial-first.pass_mark.new-ZZ")).not.toHaveLength(0);
    expect(writes()).toHaveLength(0);
  });
});

const TWO_MARKETS = {
  ...OVERVIEW_ANSWER,
  switches: {
    ...OVERVIEW_ANSWER.switches,
    markets: [
      { country: "ZZ", on: true },
      { country: "YY", on: false },
    ],
  },
};

function answerTwoMarkets(failOverview?: () => boolean) {
  state.rpc.mockImplementation(async (name: string) => {
    if (name === "admin_screening_dials") return { data: DIALS_ANSWER, error: null };
    if (name === "admin_screening_overview")
      return failOverview?.()
        ? { data: null, error: { message: "TypeError: Failed to fetch" } }
        : { data: TWO_MARKETS, error: null };
    throw new Error(`unexpected ${name}`);
  });
}

const rowIds = () =>
  [...screen.getByTestId("safety-dials").querySelectorAll("[data-testid^='safety-dial-value-']")]
    .map((cell) => cell.getAttribute("data-testid") ?? "")
    .filter((id, at, all) => all.indexOf(id) === at);
const choose = (label: string) =>
  act(async () => {
    fireEvent.click(
      within(screen.getByRole("group", { name: word("admin.safety.dials.market") })).getByRole(
        "button",
        { name: label },
      ),
    );
  });

describe("INC-1605 the Dials market filter", () => {
  it("DMF-1 with no choice every row is drawn: the whole site's and each market's uf:A32.13", async () => {
    answerTwoMarkets();
    draw();
    expect(await screen.findAllByTestId("safety-dial-tries.max-YY")).not.toHaveLength(0);
    const ids = rowIds();
    for (const place of ["site", "ZZ", "YY"])
      expect(ids).toContain(`safety-dial-value-tries.max-${place}`);
    expect(screen.queryByTestId("safety-dials-chips")).toBeNull();
  });

  it("DMF-2 a market shows its row of every dial beside the whole site's, in English and Amharic uf:A32.13", async () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      forgetTableViewsForTests();
      answerTwoMarkets();
      draw();
      expect(await screen.findAllByTestId("safety-dial-tries.max-YY")).not.toHaveLength(0);
      await choose(formatCountryName("ZZ", language));
      await waitFor(() =>
        expect(screen.queryAllByTestId("safety-dial-tries.max-YY")).toHaveLength(0),
      );
      const ids = rowIds();
      expect(ids).toContain("safety-dial-value-tries.max-site");
      expect(ids).toContain("safety-dial-value-tries.max-ZZ");
      expect(ids).toContain("safety-dial-value-first.pass_mark.new-ZZ");
      expect(ids.some((id) => id.endsWith("-YY"))).toBe(false);
      cleanup();
    }
  });

  it("DMF-3 Whole site shows the whole site's rows alone uf:A32.13", async () => {
    answerTwoMarkets();
    draw();
    expect(await screen.findAllByTestId("safety-dial-tries.max-YY")).not.toHaveLength(0);
    await choose(word("admin.safety.dials.wholeSite"));
    await waitFor(() =>
      expect(screen.queryAllByTestId("safety-dial-tries.max-ZZ")).toHaveLength(0),
    );
    const ids = rowIds();
    expect(ids).toContain("safety-dial-value-tries.max-site");
    expect(ids.every((id) => id.endsWith("-site"))).toBe(true);
  });

  it("DMF-4 the chip names the market and removing it brings every row back uf:A32.14", async () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      forgetTableViewsForTests();
      answerTwoMarkets();
      draw();
      expect(await screen.findAllByTestId("safety-dial-tries.max-YY")).not.toHaveLength(0);
      const name = formatCountryName("YY", language);
      await choose(name);
      const chips = await screen.findByTestId("safety-dials-chips");
      expect(chips).toHaveTextContent(name);
      await act(async () => {
        fireEvent.click(
          within(chips).getByRole("button", {
            name: `${word("prim.table.removeFilter")} — ${name}`,
          }),
        );
      });
      expect(screen.queryByTestId("safety-dials-chips")).toBeNull();
      expect(await screen.findAllByTestId("safety-dial-tries.max-ZZ")).not.toHaveLength(0);
      expect(screen.getAllByTestId("safety-dial-tries.max-YY")).not.toHaveLength(0);
      cleanup();
    }
  });

  it("DMF-5 a failed markets read is the filter's failure notice with Retry, the dials table still drawn uf:A32.15", async () => {
    let failed = true;
    answerTwoMarkets(() => failed);
    draw();
    expect(await screen.findByTestId("safety-dials-filter-markets-error")).toBeInTheDocument();
    expect(screen.getByTestId("safety-dials")).toBeInTheDocument();
    expect(screen.getAllByTestId("safety-dial-value-tries.max-site")[0]).toHaveTextContent("3");
    failed = false;
    fireEvent.click(screen.getByTestId("safety-dials-filter-markets-error-retry"));
    await waitFor(() =>
      expect(screen.queryByTestId("safety-dials-filter-markets-error")).toBeNull(),
    );
    expect(await screen.findAllByTestId("safety-dial-tries.max-YY")).not.toHaveLength(0);
    expect(writes()).toHaveLength(0);
  });
});

describe("INC-1615 a row drawn without an action names why", () => {
  const PRIVATE_ROW = {
    dial: "first.pass_mark.new",
    country: "ZZ",
    is_switch: false,
    sealed: true,
    private: true,
    set: true,
  };
  const rowIds = () =>
    screen
      .getAllByTestId(/^safety-dial-[^-]+-(site|[A-Z]{2})$/)
      .map((node) => node.getAttribute("data-testid") ?? "");
  const hasAction = (id: string) =>
    screen.queryAllByTestId(`${id.replace("safety-dial-", "safety-dial-actions-")}-edit`).length +
      screen.queryAllByTestId(`${id.replace("safety-dial-", "safety-dial-actions-")}-more`).length >
    0;
  const reasonOf = (id: string) => {
    const tail = id.replace("safety-dial-", "");
    return (
      screen.queryAllByTestId(`safety-dial-switch-on-stop-${tail}`).length +
        screen.queryAllByTestId(`safety-dial-seal-site-first-${tail}`).length +
        screen.queryAllByTestId(`safety-dial-follows-${tail}`).length >
      0
    );
  };

  for (const language of ["en", "am"] as const) {
    it(`DSF-1 a writer who may seal: every row with no action draws its reason line (${language}) uf:A32.16`, async () => {
      state.language = language;
      draw();
      await screen.findByTestId("safety-dials");
      const bare = [...new Set(rowIds())].filter((id) => !hasAction(id));
      expect(bare).toContain("safety-dial-auto_decide.listing-site");
      expect(bare).toContain("safety-dial-first.pass_mark.new-ZZ");
      for (const id of bare) expect(reasonOf(id), id).toBe(true);
      expect(
        screen.getAllByTestId("safety-dial-switch-on-stop-auto_decide.listing-site")[0],
      ).toHaveTextContent(word("admin.safety.dials.switchOnStop"));
      expect(
        screen.getAllByTestId("safety-dial-seal-site-first-first.pass_mark.new-ZZ")[0],
      ).toHaveTextContent(word("admin.safety.dials.sealSiteFirst"));
      expect(screen.queryByTestId("safety-dial-seal-site-first-tries.max-ZZ")).toBeNull();
      expect(writes()).toHaveLength(0);
    });
  }

  it("DSF-2 a viewer who may not seal gets no seal-first line and the page's read-only notice, a private row included uf:A32.16", async () => {
    state.permissions = [
      doorPermission("admin_screening_dials"),
      doorPermission("admin_screening_overview"),
    ];
    answer([...DIALS_ANSWER, PRIVATE_ROW]);
    draw();
    await screen.findByTestId("safety-dials");
    expect(await screen.findByTestId("safety-dials-read-only")).toHaveTextContent(
      word("admin.safety.dials.readOnly"),
    );
    expect(screen.queryAllByTestId(/^safety-dial-seal-site-first-/)).toHaveLength(0);
    for (const id of new Set(rowIds())) expect(hasAction(id), id).toBe(false);
    expect(
      screen.getAllByTestId("safety-dial-switch-on-stop-auto_decide.listing-site")[0],
    ).toHaveTextContent(word("admin.safety.dials.switchOnStop"));
    expect(writes()).toHaveLength(0);
  });
});
