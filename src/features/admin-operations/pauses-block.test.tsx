import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { doorPermission } from "@/features/permissions/use-may-call";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  language: "en",
  permissions: [] as string[],
  permissionsError: null as unknown,
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    language: state.language,
    has: (key: string) => ownValue(en, key) !== undefined,
  }),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({
    permissions: state.permissions,
    loading: false,
    error: state.permissionsError,
  }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
// The jobs block has its own tests (jobs-table.test.tsx); only the pauses are under test here.
vi.mock("./jobs-table", () => ({ JobsTable: () => null }));
vi.mock("./limits-table", () => ({ LimitsTable: () => null }));

import { AdminOperationsPage } from "./operations-page";

const word = (key: string) => ownValue(en, key) ?? key;
const OFF = {
  signups: false,
  posting: false,
  reveals: false,
  messages: false,
  channel_posts: false,
};

function answer(pauses: unknown, set?: () => unknown) {
  state.rpc.mockImplementation(async (name: string) => {
    if (name === "pause_state") return typeof pauses === "function" ? pauses() : pauses;
    if (name === "admin_set_pause" && set !== undefined) return set();
    return { data: null, error: { message: `unexpected ${name}` } };
  });
}

function draw() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <AdminOperationsPage />
    </QueryClientProvider>,
  );
}

const sets = () => state.rpc.mock.calls.filter(([name]) => name === "admin_set_pause");
const toggle = (name: string) => screen.getByRole("switch", { name: word(name) });

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.language = "en";
  state.permissions = [doorPermission("admin_jobs_health"), doorPermission("admin_set_pause")];
  state.permissionsError = null;
});
afterEach(cleanup);

describe("OPS-P the incident pauses", () => {
  it("OPS-P1 a row for each switch in order, each its name, what it stops and the state read", async () => {
    answer({ data: { ...OFF, posting: true, channel_posts: true }, error: null });
    draw();
    await screen.findAllByRole("switch");
    const block = screen.getByTestId("admin-operations-pauses");
    expect(within(block).getByRole("heading", { name: word("admin.operations.pauses.title") }));
    const rows = within(block).getAllByRole("listitem");
    expect(rows.map((row) => row.getAttribute("data-testid"))).toEqual([
      "admin-operations-pause-signups",
      "admin-operations-pause-posting",
      "admin-operations-pause-reveals",
      "admin-operations-pause-messages",
      "admin-operations-pause-channel_posts",
    ]);
    for (const [name, words, on] of [
      ["signups", "signups", false],
      ["posting", "posting", true],
      ["reveals", "reveals", false],
      ["messages", "messages", false],
      ["channel_posts", "channelPosts", true],
    ] as const) {
      const row = screen.getByTestId(`admin-operations-pause-${name}`);
      expect(row).toHaveTextContent(word(`admin.operations.pauses.${words}.name`));
      expect(row).toHaveTextContent(word(`admin.operations.pauses.${words}.help`));
      const control = toggle(`admin.operations.pauses.${words}.name`);
      expect(control).toHaveAttribute("aria-checked", String(on));
      expect(control).toBeEnabled();
    }
    expect(screen.queryByTestId("admin-operations-pauses-read-only")).toBeNull();
  });

  it("OPS-P2 while the read is out, a loading line, never a switch", async () => {
    answer(() => new Promise(() => {}));
    draw();
    expect(await screen.findByTestId("admin-operations-pauses-loading")).toBeInTheDocument();
    expect(screen.queryAllByRole("switch")).toHaveLength(0);
  });

  it("OPS-P3 a failed read is said with Retry, never the switches drawn off; Retry reads again", async () => {
    answer({
      data: null,
      error: { message: "rateLimited", code: "P0001" },
    });
    draw();
    const failure = await screen.findByTestId("admin-operations-pauses-error");
    expect(failure).toHaveTextContent(word("admin.operations.pauses.error"));
    expect(screen.queryAllByRole("switch")).toHaveLength(0);
    answer({ data: OFF, error: null });
    fireEvent.click(within(failure).getByRole("button", { name: word("common.retry") }));
    expect(await screen.findAllByRole("switch")).toHaveLength(5);
  });

  it("OPS-P4 turning a pause on asks first; the red action sends it and says it is paused", async () => {
    let posting = false;
    answer(
      () => ({ data: { ...OFF, posting }, error: null }),
      () => {
        posting = true;
        return { data: { ok: true, switch: "posting", paused: true, changed: true }, error: null };
      },
    );
    draw();
    await screen.findAllByRole("switch");
    fireEvent.click(toggle("admin.operations.pauses.posting.name"));
    const ask = await screen.findByRole("alertdialog");
    expect(ask).toHaveTextContent("Pause Posting?");
    expect(ask).toHaveTextContent(word("admin.operations.pauses.confirm.body"));
    expect(sets()).toHaveLength(0);
    const yes = within(ask).getByRole("button", {
      name: word("admin.operations.pauses.confirm.action"),
    });
    expect(yes.className).toMatch(/destructive/);
    fireEvent.click(yes);
    expect(await screen.findByTestId("admin-operations-pauses-notice")).toHaveTextContent(
      "Posting is paused.",
    );
    expect(sets()).toEqual([["admin_set_pause", { p_switch: "posting", p_paused: true }]]);
    expect(state.guard).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(toggle("admin.operations.pauses.posting.name")).toHaveAttribute(
        "aria-checked",
        "true",
      ),
    );
  });

  it("OPS-P5 Cancel sends nothing and the switch stays as read", async () => {
    answer({ data: OFF, error: null });
    draw();
    await screen.findAllByRole("switch");
    fireEvent.click(toggle("admin.operations.pauses.reveals.name"));
    const ask = await screen.findByRole("alertdialog");
    fireEvent.click(within(ask).getByRole("button", { name: word("common.cancel") }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(sets()).toHaveLength(0);
    expect(toggle("admin.operations.pauses.reveals.name")).toHaveAttribute("aria-checked", "false");
  });

  it("OPS-P6 turning a pause off asks nothing, sends it and says it is back on", async () => {
    answer({ data: { ...OFF, signups: true }, error: null }, () => ({
      data: { ok: true, switch: "signups", paused: false, changed: true },
      error: null,
    }));
    draw();
    await screen.findAllByRole("switch");
    fireEvent.click(toggle("admin.operations.pauses.signups.name"));
    expect(await screen.findByTestId("admin-operations-pauses-notice")).toHaveTextContent(
      "New accounts is back on.",
    );
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(sets()).toEqual([["admin_set_pause", { p_switch: "signups", p_paused: false }]]);
  });

  it("OPS-P7 changed: false says nothing changed; the switch is the state read again", async () => {
    answer({ data: { ...OFF, signups: true }, error: null }, () => ({
      data: { ok: true, switch: "signups", paused: false, changed: false },
      error: null,
    }));
    draw();
    await screen.findAllByRole("switch");
    fireEvent.click(toggle("admin.operations.pauses.signups.name"));
    expect(await screen.findByTestId("admin-operations-pauses-notice")).toHaveTextContent(
      word("admin.operations.pauses.unchanged"),
    );
    expect(toggle("admin.operations.pauses.signups.name")).toHaveAttribute("aria-checked", "true");
  });

  // One titled test over the four codes, so the user-facing list's title reader (scripts/test-ids.ts,
  // which reads `it(` titles, not `it.each`) finds OPS-P8 (L5 ruling 2).
  it("OPS-P8 a set refused for permission, the second factor, the rate limit or a bad value draws its words; the switch stays as read", async () => {
    for (const [code, key] of [
      ["permissionDenied", "failure.noAccess"],
      ["stepUpRequired", "failure.stepUp"],
      ["rateLimited", "admin.error.rateLimited"],
      ["badValue:switch", "failure.refused"],
    ] as const) {
      answer({ data: { ...OFF, posting: true }, error: null }, () => ({
        data: null,
        error: { message: code, code: "P0001" },
      }));
      draw();
      await screen.findAllByRole("switch");
      fireEvent.click(toggle("admin.operations.pauses.posting.name"));
      expect(await screen.findByTestId("admin-operations-pauses-notice"), code).toHaveTextContent(
        word(key),
      );
      expect(toggle("admin.operations.pauses.posting.name"), code).toHaveAttribute(
        "aria-checked",
        "true",
      );
      cleanup();
    }
  });

  it("OPS-P9 without the pause door (admin_set_pause) the switches are read-only, said so, and nothing is sent", async () => {
    state.permissions = [doorPermission("admin_jobs_health")];
    answer({ data: OFF, error: null });
    draw();
    const switches = await screen.findAllByRole("switch");
    for (const control of switches) expect(control).toBeDisabled();
    expect(screen.getByTestId("admin-operations-pauses-read-only")).toHaveTextContent(
      word("admin.operations.pauses.readOnly"),
    );
    fireEvent.click(toggle("admin.operations.pauses.posting.name"));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(sets()).toHaveLength(0);
  });

  it("OPS-P10 an errored permission read is drawn as an error, never as read-only", async () => {
    state.permissions = [];
    state.permissionsError = new Error("permissions down");
    answer({ data: OFF, error: null });
    draw();
    expect(await screen.findByTestId("admin-operations-permissions-error")).toBeInTheDocument();
    expect(screen.queryByTestId("admin-operations-pauses-read-only")).toBeNull();
  });

  it("OPS-P12 an answer that leaves a switch out is a failed read, never that switch drawn off (INC-1668)", async () => {
    answer({ data: { signups: false, posting: false, reveals: false }, error: null });
    draw();
    expect(await screen.findByTestId("admin-operations-pauses-error")).toBeInTheDocument();
    expect(screen.queryAllByRole("switch")).toHaveLength(0);
  });

  it("OPS-P11 Amharic: the page's, the block's and the rows' words come from the catalogue", async () => {
    state.language = "am";
    answer({ data: OFF, error: null });
    draw();
    await screen.findAllByRole("switch");
    const amWord = (key: string) => ownValue(am, key) ?? key;
    expect(screen.getByRole("heading", { name: amWord("admin.section.operations.title") }));
    expect(screen.getByRole("heading", { name: amWord("admin.operations.pauses.title") }));
    expect(screen.getByRole("switch", { name: amWord("admin.operations.pauses.reveals.name") }));
    expect(screen.getByTestId("admin-operations-pause-reveals")).toHaveTextContent(
      amWord("admin.operations.pauses.reveals.help"),
    );
  });
});
