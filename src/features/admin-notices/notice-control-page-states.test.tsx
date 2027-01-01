import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { noticeKindLabel } from "@/features/notices/notice-words";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { MATRIX_ANSWER } from "./matrix-answer.fixture";
import { NOTICE_GROUPS, NOTICE_PRIORITIES } from "./notice-control-service";

/**
 * Stage 3 (LS3A, DEC-686) — the notice control page's states: loading, a failed read with Retry,
 * empty, no permission, view-only, each write through the second sign-in, saved, each refusal's
 * own words, a locked kind, and the group filter. Seams: the door, the permission reader and the
 * step-up gate; the words are the real English catalogue (the Amharic of these new keys arrives
 * with the lane's words turn).
 */
const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  permissionsError: null as unknown,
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
  usePermissions: () => ({
    permissions: state.permissions,
    loading: false,
    error: state.permissionsError,
  }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
// The kinds are more than one page of 25 (cursor-stage2-scr): every kind is read here, so the tables
// draw 50 rows a page, a size the page itself offers.
vi.mock("@/components/shell/use-kept-page", async (original) => {
  const real = await original<typeof import("@/components/shell/use-kept-page")>();
  return { ...real, useKeptPage: (key: string) => real.useKeptPage(key, 50) };
});
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({ mayOpenSection: () => true }),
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

import { NoticeControlPage } from "./notice-control-page";

const word = (key: string) => ownValue(en, key) ?? key;
const READER = "admin_notice_matrix";
const SENDERS = "admin_mail_streams";
const EVENT_SET = "admin_notice_event_set";
const EVENT_CHANNEL_SET = "admin_notice_event_channel_set";
const CHANNEL_SET = "admin_notice_channel_set";
const VIEW = doorPermission(READER);
const MANAGE = doorPermission(CHANNEL_SET);

const pick = (locked: boolean) => {
  const found = MATRIX_ANSWER.events.find((event) => event.locked === locked);
  if (found === undefined) throw new Error("fixture has no such kind");
  return found;
};
/** A kind whose site switch may go off (a staff notice), and one that is always on (an ad notice). */
const FREE = pick(false);
const LOCKED = pick(true);
const nameOf = (event: string) => word(noticeKindLabel(event));
const EMAIL = word("notices.channel.email");
const siteName = (event: string) =>
  word("admin.notices.switch.site").replace("{name}", nameOf(event));
const channelName = (event: string) =>
  word("admin.notices.switch.eventChannel")
    .replace("{name}", nameOf(event))
    .replace("{channel}", EMAIL);
const priorityName = (event: string) =>
  word("admin.notices.select.priority").replace("{name}", nameOf(event));
const SITE_CHANNEL = word("admin.notices.switch.channel").replace("{channel}", EMAIL);

type Args = Record<string, unknown> | undefined;
const refusal = (reason: string) => ({
  data: null,
  error: { message: reason, code: "P0D01", details: null, hint: null },
});

function answer(matrix: unknown = MATRIX_ANSWER, write?: (name: string, args: Args) => unknown) {
  state.rpc.mockImplementation(async (name: string, args: Args) => {
    if (name === READER)
      return typeof matrix === "function" ? matrix() : { data: matrix, error: null };
    // The senders' own read (mail-senders-states.test.tsx judges them): none here.
    if (name === SENDERS) return { data: { streams: [] }, error: null };
    if (write !== undefined) return write(name, args);
    if (name === CHANNEL_SET)
      return { data: { channel: args?.["p_channel"], enabled: args?.["p_enabled"] }, error: null };
    if (name === EVENT_SET)
      return {
        data: {
          event: args?.["p_event"],
          enabled: args?.["p_enabled"],
          priority: args?.["p_priority"],
        },
        error: null,
      };
    if (name === EVENT_CHANNEL_SET)
      return {
        data: {
          event: args?.["p_event"],
          channel: args?.["p_channel"],
          enabled: args?.["p_enabled"],
        },
        error: null,
      };
    return { data: null, error: { message: `unexpected ${name}` } };
  });
}

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <NoticeControlPage />
    </QueryClientProvider>,
  );
}

const calls = (name: string) => state.rpc.mock.calls.filter(([called]) => called === name);
/** The table draws a row twice (its card and its table row): either copy is the row. */
const first = (testid: string): HTMLElement => {
  const [node] = screen.getAllByTestId(testid);
  if (node === undefined) throw new Error(`${testid} is not drawn`);
  return node;
};
const control = (role: "switch" | "combobox", name: string): HTMLElement => {
  const [node] = screen.getAllByRole(role, { name });
  if (node === undefined) throw new Error(`no ${role} named ${name}`);
  return node;
};
/** INC-1944: every kind's row from ONE read of the page. A search of the whole page for each kind and
 *  each control costs the square of the kinds, and two tests met the slow-test limit on CI. */
function kindRows(): (event: string) => HTMLElement {
  const rows = new Map<string, HTMLElement>();
  for (const node of screen.getAllByTestId(/^notice-kind-/)) {
    const id = node.getAttribute("data-testid") ?? "";
    if (!rows.has(id)) rows.set(id, node);
  }
  return (event) => {
    const row = rows.get(`notice-kind-${event}`);
    if (row === undefined) throw new Error(`no row for ${event}`);
    return row;
  };
}
const ready = () => screen.findAllByTestId("notice-channel-email");
/** Every control the page's own rows draw (the tables' page-size selects are not among them). */
const controls = () => {
  const rowOf = kindRows();
  return [
    ...screen.getAllByRole("switch"),
    ...MATRIX_ANSWER.events.map(({ event }) =>
      within(rowOf(event)).getByRole("combobox", { name: priorityName(event) }),
    ),
  ];
};
const widthBefore = window.innerWidth;
function atWidth(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  window.dispatchEvent(new Event("resize"));
}

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.permissions = [VIEW, MANAGE];
  state.permissionsError = null;
  atWidth(1280);
  answer();
});
afterEach(() => {
  cleanup();
  atWidth(widthBefore);
});

describe("NCP the notice control page (Stage 3, LS3A)", () => {
  // INC-1944 (lovable-lx6 item 8) — one long test was three: the loading, the channels and the
  // kinds each draw the page once, so no part passes half its time limit. Every assertion is kept.
  for (const width of [360, 768, 1280]) {
    it(`NCP-1 at ${width} px: the heading and loading, then the tables in place of the loading words`, async () => {
      atWidth(width);
      let release: (value: unknown) => void = () => undefined;
      answer(() => new Promise((resolve) => (release = resolve)));
      draw();
      expect(
        within(screen.getByTestId("notice-control-header")).getByRole("heading", {
          level: 1,
          name: word("admin.section.noticeControl.title"),
        }),
      ).toBeInTheDocument();
      expect(await screen.findByTestId("notice-control-loading")).toHaveTextContent(
        word("admin.notices.loading"),
      );
      expect(screen.queryByTestId("notice-control-channels")).toBeNull();
      release({ data: MATRIX_ANSWER, error: null });
      await ready();
      expect(screen.queryByTestId("notice-control-loading")).toBeNull();
      expect(screen.queryByTestId("notice-control-read-only")).toBeNull();
      expect(screen.getByTestId("notice-control-notice")).toBeEmptyDOMElement();
    });

    it(`NCP-14 at ${width} px: each channel with its switch and counts`, async () => {
      atWidth(width);
      // The capture's counts are zero: this copy sets a waiting count of 4 and a failed count of 1.
      const [email] = MATRIX_ANSWER.channels;
      answer(async () => ({
        data: { ...MATRIX_ANSWER, channels: [{ ...email, queued: 4, failed_24h: 1 }] },
        error: null,
      }));
      draw();
      await ready();
      const channel = first("notice-channel-email");
      expect(channel).toHaveTextContent(EMAIL);
      expect(channel).toHaveTextContent("4");
      expect(channel).toHaveTextContent("1");
      expect(control("switch", SITE_CHANNEL)).not.toBeChecked();
    });

    it(`NCP-15 at ${width} px: each kind with its group, panel, priority, site switch and channel switch`, async () => {
      atWidth(width);
      answer(async () => ({ data: MATRIX_ANSWER, error: null }));
      draw();
      await ready();
      const rowOf = kindRows();
      for (const event of MATRIX_ANSWER.events) {
        const row = rowOf(event.event);
        expect(row).toHaveTextContent(nameOf(event.event));
        expect(row).toHaveTextContent(word(`admin.notices.group.${event.group}`));
        expect(within(row).getByRole("combobox", { name: priorityName(event.event) })).toHaveValue(
          event.priority,
        );
        expect(within(row).getByRole("switch", { name: channelName(event.event) })).toBeChecked();
      }
      // The panel is a detail column: the table row draws it for every width's table.
      expect(screen.getAllByText(word("admin.notices.panel.selling")).length).toBeGreaterThan(0);
      expect(screen.getAllByText(word("admin.notices.panel.admin")).length).toBeGreaterThan(0);
      expect(control("switch", siteName(FREE.event))).toBeChecked();
    });
  }

  it("NCP-2 a failed read is said once with Retry, never as empty tables; Retry reads again", async () => {
    let fail = true;
    answer(() =>
      fail
        ? Promise.resolve({ data: null, error: readFailed({ status: 503, message: "down" }) })
        : Promise.resolve({ data: MATRIX_ANSWER, error: null }),
    );
    draw();
    const failure = await screen.findByTestId("notice-control-error");
    expect(failure).toHaveAttribute("data-failure-class", "server 503");
    expect(screen.queryByTestId("notice-control-channels")).toBeNull();
    expect(screen.queryByTestId("notice-control-kinds-empty")).toBeNull();
    fail = false;
    fireEvent.click(within(failure).getByRole("button", { name: word("common.retry") }));
    await ready();
    expect(calls(READER)).toHaveLength(2);
    expect(screen.queryByTestId("notice-control-error")).toBeNull();
  });

  it("NCP-3 an answer with no channel and no kind says so in each table; an answer out of shape is the failure", async () => {
    answer({ channels: [], events: [] });
    draw();
    expect(await screen.findByTestId("notice-control-channels-empty")).toHaveTextContent(
      word("admin.notices.channels.empty"),
    );
    expect(screen.getByTestId("notice-control-kinds-empty")).toHaveTextContent(
      word("admin.notices.kinds.empty"),
    );
    cleanup();
    answer({ channels: [], events: [{ ...FREE, group: "other" }] });
    draw();
    expect(await screen.findByTestId("notice-control-error")).toHaveAttribute(
      "data-failure-class",
      "malformed",
    );
  });

  it("NCP-4 without the matrix's permission nothing is read and no table is drawn; a permission read that failed is said as a failure, never as no permission", async () => {
    state.permissions = [];
    draw();
    expect(screen.getByTestId("admin-section-noticeControl")).toBeInTheDocument();
    await waitFor(() => expect(state.rpc).not.toHaveBeenCalled());
    expect(screen.queryByTestId("notice-control-channels")).toBeNull();
    expect(screen.queryByTestId("notice-control-loading")).toBeNull();
    expect(screen.queryByTestId("notice-control-permissions-error")).toBeNull();
    cleanup();
    state.permissionsError = readFailed({ status: 503, message: "down" });
    draw();
    expect(screen.getByTestId("notice-control-permissions-error")).toHaveAttribute(
      "data-failure-class",
      "server 503",
    );
    expect(state.rpc).not.toHaveBeenCalled();
  });

  it("NCP-5 a viewer who may not change anything sees each state in words, no switch and no select, and the line that says so", async () => {
    state.permissions = [VIEW];
    draw();
    await ready();
    expect(screen.queryAllByRole("switch")).toHaveLength(0);
    const priorities = new Set(MATRIX_ANSWER.events.map(({ event }) => priorityName(event)));
    expect(
      screen.queryAllByRole("combobox", { name: (name) => priorities.has(name) }),
    ).toHaveLength(0);
    expect(first("notice-channel-email-state")).toHaveTextContent(word("admin.notices.state.off"));
    expect(first(`notice-kind-${FREE.event}-site-state`)).toHaveTextContent(
      word("admin.notices.state.on"),
    );
    expect(first(`notice-kind-${FREE.event}-email-state`)).toHaveTextContent(
      word("admin.notices.state.on"),
    );
    expect(first(`notice-kind-${FREE.event}-priority`)).toHaveTextContent(
      word(`admin.notices.priority.${FREE.priority}`),
    );
    expect(first(`notice-kind-${LOCKED.event}-locked`)).toHaveTextContent(
      word("admin.notices.locked"),
    );
    expect(screen.getByTestId("notice-control-read-only")).toHaveTextContent(
      word("admin.notices.readOnly"),
    );
  });

  it("NCP-6 a channel's switch sets it through the second sign-in, reads the page again and says Saved", async () => {
    draw();
    await ready();
    fireEvent.click(control("switch", SITE_CHANNEL));
    await waitFor(() => expect(calls(CHANNEL_SET)).toHaveLength(1));
    expect(state.guard).toHaveBeenCalledTimes(1);
    expect(state.rpc).toHaveBeenCalledWith(CHANNEL_SET, { p_channel: "email", p_enabled: true });
    expect(await screen.findByText(word("admin.notices.saved"))).toBe(
      screen.getByTestId("notice-control-notice"),
    );
    expect(calls(READER)).toHaveLength(2);
    expect(screen.getByTestId("notice-control-problem")).toBeEmptyDOMElement();
  });

  it("NCP-13 every switch and select of the two tables sits at the start of its cell, under its heading, never thrown to the far end; its name is a label the Field draws for screen readers only (INC-1660) uf:A42.2", async () => {
    draw();
    await ready();
    const drawn = controls();
    expect(drawn).toContain(control("switch", SITE_CHANNEL));
    for (const element of drawn) {
      const row = element.parentElement;
      expect(row?.className.split(" ")).toContain("justify-start");
      expect(row?.className.split(" ")).not.toContain("justify-between");
      const label = element.closest("[data-form-field]")?.querySelector("label");
      expect(label?.className).toBe("sr-only");
      expect(label?.getAttribute("for")).toBe(element.id);
      expect(label?.textContent).toBe(element.getAttribute("aria-label") ?? label?.textContent);
      expect(label?.textContent?.trim()).not.toBe("");
    }
  });

  it("NCP-7 a kind's site switch, its priority and its channel switch each send their own door: the site switch and the priority send both values, the one changed and the one as it stands", async () => {
    draw();
    await ready();
    fireEvent.click(control("switch", siteName(FREE.event)));
    await waitFor(() => expect(calls(EVENT_SET)).toHaveLength(1));
    expect(state.rpc).toHaveBeenCalledWith(EVENT_SET, {
      p_event: FREE.event,
      p_enabled: false,
      p_priority: FREE.priority,
    });
    await waitFor(() => expect(control("combobox", priorityName(FREE.event))).toBeEnabled());

    const next = NOTICE_PRIORITIES.find((value) => value !== FREE.priority);
    if (next === undefined) throw new Error("no other priority");
    fireEvent.change(control("combobox", priorityName(FREE.event)), { target: { value: next } });
    await waitFor(() => expect(calls(EVENT_SET)).toHaveLength(2));
    expect(state.rpc).toHaveBeenCalledWith(EVENT_SET, {
      p_event: FREE.event,
      p_enabled: true,
      p_priority: next,
    });
    await waitFor(() => expect(control("switch", channelName(FREE.event))).toBeEnabled());

    fireEvent.click(control("switch", channelName(FREE.event)));
    await waitFor(() => expect(calls(EVENT_CHANNEL_SET)).toHaveLength(1));
    expect(state.rpc).toHaveBeenCalledWith(EVENT_CHANNEL_SET, {
      p_event: FREE.event,
      p_channel: "email",
      p_enabled: false,
    });
    expect(state.guard).toHaveBeenCalledTimes(3);
    expect(calls(READER)).toHaveLength(4);
  });

  it("NCP-8 a locked kind draws Always on and no site switch; its priority and its channel may still change; the select offers every priority", async () => {
    draw();
    await ready();
    expect(first(`notice-kind-${LOCKED.event}-locked`)).toHaveTextContent(
      word("admin.notices.locked"),
    );
    expect(screen.queryAllByRole("switch", { name: siteName(LOCKED.event) })).toHaveLength(0);
    const select = control("combobox", priorityName(LOCKED.event));
    expect(select).toBeEnabled();
    expect(
      within(select)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(NOTICE_PRIORITIES.map((value) => word(`admin.notices.priority.${value}`)));
    expect(control("switch", channelName(LOCKED.event))).toBeEnabled();
    fireEvent.change(select, { target: { value: "urgent" } });
    await waitFor(() => expect(calls(EVENT_SET)).toHaveLength(1));
    expect(state.rpc).toHaveBeenCalledWith(EVENT_SET, {
      p_event: LOCKED.event,
      p_enabled: true,
      p_priority: "urgent",
    });
  });

  // INC-1691: one refusal per test. The page draws a row for every notice kind, so four full draws
  // in one test came within the slow-test line (4.2 s of 5 s on CI); each refusal gets its own test
  // and its own time (role-query.census.test.ts, RQC-3, keeps a draw out of a loop inside a test).
  for (const [reason, key, rereads] of [
    ["nothingChanged", "admin.notices.refusal.nothingChanged", true],
    ["notEditable", "admin.notices.refusal.notEditable", true],
    ["rateLimited", "admin.error.rateLimited", false],
    ["somethingNew", "common.error", false],
  ] as const) {
    it(`NCP-9 a refusal (${reason}) draws its own words through the one refusal reader and says nothing saved: nothing changed and always on read the page again; the rate gate and an unknown code read nothing`, async () => {
      answer(MATRIX_ANSWER, () => refusal(reason));
      draw();
      await ready();
      fireEvent.click(control("switch", siteName(FREE.event)));
      expect(await screen.findByText(word(key))).toBe(screen.getByTestId("notice-control-problem"));
      expect(screen.getByTestId("notice-control-notice")).toBeEmptyDOMElement();
      await waitFor(() => expect(calls(READER)).toHaveLength(rereads ? 2 : 1));
      // The switch keeps the state the door holds.
      await waitFor(() => expect(control("switch", siteName(FREE.event))).toBeEnabled());
      expect(control("switch", siteName(FREE.event))).toBeChecked();
    });
  }

  it("NCP-10 a cancelled second sign-in sends and says nothing; no second factor set up draws the shared hint and sends nothing", async () => {
    state.guard.mockRejectedValue(new StepUpCancelled());
    draw();
    await ready();
    fireEvent.click(control("switch", SITE_CHANNEL));
    await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(control("switch", SITE_CHANNEL)).toBeEnabled());
    expect(screen.getByTestId("notice-control-problem")).toBeEmptyDOMElement();
    expect(screen.getByTestId("notice-control-notice")).toBeEmptyDOMElement();

    state.guard.mockRejectedValue(new StepUpUnavailable());
    fireEvent.click(control("switch", SITE_CHANNEL));
    expect(await screen.findByText(word("mfa.stepUpUnavailableHint"))).toBe(
      screen.getByTestId("notice-control-problem"),
    );
    expect(calls(CHANNEL_SET)).toHaveLength(0);
    expect(calls(READER)).toHaveLength(1);
  });

  it("NCP-11 while one change is out every switch and select waits, and each works again once it is answered", async () => {
    let release: (value: unknown) => void = () => undefined;
    answer(MATRIX_ANSWER, () => new Promise((resolve) => (release = resolve)));
    draw();
    await ready();
    fireEvent.click(control("switch", SITE_CHANNEL));
    await waitFor(() => expect(control("switch", SITE_CHANNEL)).toBeDisabled());
    for (const node of controls()) expect(node).toBeDisabled();
    release({ data: { channel: "email", enabled: true }, error: null });
    await waitFor(() => expect(control("switch", SITE_CHANNEL)).toBeEnabled());
    for (const node of controls()) expect(node).toBeEnabled();
  });

  it("NCP-12 the group filter offers every group the table allows; a group shows its own kinds only, and a group no notice uses says so", async () => {
    draw();
    await ready();
    const filterName = word("admin.notices.filter.group");
    // INC-1683: every timed role query searches the filters panel, never the whole page, which
    // grows with every notice kind (role-query.census.test.ts holds the rule for this folder).
    const choose = async (group: string) => {
      fireEvent.click(first("notice-control-kinds-filters"));
      const panel = within(await screen.findByTestId("notice-control-kinds-filters-panel"));
      fireEvent.click(await panel.findByRole("combobox", { name: filterName }));
      for (const value of NOTICE_GROUPS)
        expect(
          await panel.findByRole("option", { name: word(`admin.notices.group.${value}`) }),
        ).toBeInTheDocument();
      fireEvent.click(
        await panel.findByRole("option", { name: word(`admin.notices.group.${group}`) }),
      );
      fireEvent.click(screen.getByTestId("notice-control-kinds-filters-done"));
    };
    await choose("staff");
    const staff = MATRIX_ANSWER.events.filter((event) => event.group === "staff");
    await waitFor(() =>
      expect(screen.queryAllByTestId(`notice-kind-${LOCKED.event}`)).toHaveLength(0),
    );
    const rowOf = kindRows();
    for (const event of staff) expect(rowOf(event.event)).toBeInTheDocument();
    expect(screen.getByTestId("notice-control-kinds-chips-chip-group")).toHaveTextContent(
      word("admin.notices.group.staff"),
    );
    await choose("messages");
    expect(await screen.findByTestId("notice-control-kinds-empty")).toHaveTextContent(
      word("admin.notices.kinds.none"),
    );
    // The channels are not kinds: the filter leaves them drawn.
    expect(first("notice-channel-email")).toBeInTheDocument();
  });
});
