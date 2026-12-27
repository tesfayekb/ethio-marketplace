import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { en } from "@/i18n/locales/en";
import type { HoldsSearch } from "@/lib/inbox-search";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { HELD, holdRow, refused } from "./inbox-fixture";

/**
 * lovable-lx6 (item 7) — RECORDS ON HOLD (A50.1, A50.2): the page itself, with the doors and the
 * second sign-in as its seams.
 */
const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  error: null as unknown,
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key) => ownValue(en, key), "en"),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({ mayOpenSection: () => true }),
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
  useNavigate: () => () => undefined,
  useRouterState: ({ select }: { select: (s: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({
    to,
    params,
    search,
    children,
    ...rest
  }: {
    to: string;
    params?: Record<string, string>;
    search?: Record<string, unknown>;
    children: ReactNode;
  }) => (
    <a
      href={`${Object.entries(params ?? {}).reduce((path, [key, value]) => path.replace(`$${key}`, value), to)}${
        search === undefined ? "" : `?${new URLSearchParams(search as Record<string, string>)}`
      }`}
      {...rest}
    >
      {children}
    </a>
  ),
}));

import { HoldsPage } from "./holds-page";

const HOLD = "9c2a4b66-8f3d-4e5c-9b6a-3d9e0f1a2c33";
const ITEM = "1d3b5c77-9a4e-4f6d-8c7b-4e0f1a2b3d44";
const WHY = "The court's request was withdrawn.";
let doors: Record<string, (args: Record<string, unknown>) => unknown>;
const callsOf = (name: string) =>
  state.rpc.mock.calls.filter(([door]) => door === name).map(([, args]) => args);

function Host({ first }: { first: HoldsSearch }) {
  const [search, setSearch] = useState(first);
  return (
    <>
      <output data-testid="scratch-address">{search.state ?? ""}</output>
      <HoldsPage search={search} onSearch={setSearch} />
    </>
  );
}
function draw(first: HoldsSearch = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("holds-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <Host first={first} />
      </QueryClientProvider>
    </Shell>,
  );
}
const rowText = async (id = HOLD) =>
  (await screen.findAllByTestId(`inbox-hold-row-${id}`)).map((row) => row.textContent).join(" ");
async function menu(id = HOLD) {
  await rowText(id);
  const button = screen
    .getAllByTestId(`inbox-hold-actions-${id}-more`)
    .find((element) => element.tagName === "BUTTON");
  if (button === undefined) throw new Error("the row's actions are missing");
  button.focus();
  fireEvent.keyDown(button, { key: "Enter", code: "Enter" });
  return (await screen.findAllByRole("menuitem")).map((item) => item.textContent);
}

beforeEach(() => {
  state.permissions = [
    HELD.holdsView,
    HELD.holdsWork,
    HELD.conversationsView,
    HELD.legalView,
    HELD.profilesView,
  ];
  state.error = null;
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  doors = {
    admin_holds: () => ({
      rows: [
        holdRow(),
        holdRow({ id: "hold-case", kind: "case", item: "case-1", set_by_name: null }),
        holdRow({ id: "hold-person", kind: "person", item: "person-1" }),
        holdRow({ id: "hold-later", kind: "later_kind", item: "later-1" }),
      ],
      more: false,
    }),
  };
  state.rpc.mockReset();
  state.rpc.mockImplementation(async (name: string, args: Record<string, unknown> = {}) => {
    const answer = doors[name];
    if (answer === undefined) return { data: { ok: true, id: HOLD }, error: null };
    const data = answer(args);
    return data instanceof Error
      ? { data: null, error: { message: data.message } }
      : { data, error: null };
  });
  localStorage.clear();
  forgetTableViewsForTests();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
});

describe("Records on hold (lovable-lx6 item 7)", () => {
  it("HLD-1 the standing holds are read first: each says what is held as a link to where it is read, the reason, who set it and when; a setter with no name and a kind with no word are said plainly; a reader who may not open a kind's page reads its word without a link uf:A50.1", async () => {
    draw();
    const first = await rowText();
    expect(first).toContain("Conversation");
    expect(first).toContain("A court asked us to keep this.");
    expect(first).toContain("Scratch Staff");
    expect(screen.getAllByTestId(`inbox-hold-record-${HOLD}`)[0]).toHaveAttribute(
      "href",
      `/admin/inbox/conversations?c=${ITEM}`,
    );
    expect(screen.getAllByTestId("inbox-hold-record-hold-case")[0]).toHaveAttribute(
      "href",
      "/admin/inbox?case=case-1",
    );
    expect(await rowText("hold-case")).toContain("Help request");
    expect(await rowText("hold-case")).toContain(ownValue(en, "admin.inbox.noName"));
    expect(screen.getAllByTestId("inbox-hold-record-hold-person")[0]).toHaveAttribute(
      "href",
      "/admin/users/person-1",
    );
    expect(await rowText("hold-person")).toContain("Person");
    const later = screen.getAllByTestId("inbox-hold-record-hold-later")[0] as HTMLElement;
    expect(later).toHaveTextContent("later_kind");
    expect(later).not.toHaveAttribute("href");
    expect(screen.queryByRole("columnheader", { name: "Released on" })).toBeNull();
    expect(callsOf("admin_holds")).toEqual([{ p_open: true }]);
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "Records kept from erasure, and the reasons they were released.",
    );
    cleanup();

    state.permissions = [HELD.holdsView];
    draw();
    await rowText();
    for (const id of [HOLD, "hold-person"])
      expect(screen.getAllByTestId(`inbox-hold-record-${id}`)[0]).not.toHaveAttribute("href");
    // The holds' own right is the legal desk's: its requests stay a link.
    expect(screen.getAllByTestId("inbox-hold-record-hold-case")[0]).toHaveAttribute("href");
    // Reading alone: no act on any row.
    expect(screen.queryByTestId(`inbox-hold-actions-${HOLD}-more`)).toBeNull();
  });

  it("HLD-2 Released is chosen in the address and reads the released holds, each with when and why it ended and no Release; Standing goes back uf:A50.1", async () => {
    doors["admin_holds"] = (args) =>
      args["p_open"] === false
        ? {
            rows: [
              holdRow({
                released_at: "2026-12-22T08:00:00+00:00",
                release_reason: "The request was withdrawn.",
              }),
            ],
            more: false,
          }
        : { rows: [holdRow()], more: false };
    draw();
    await rowText();
    fireEvent.click(
      within(screen.getByRole("group", { name: "State" })).getByRole("button", {
        name: "Released",
      }),
    );
    await waitFor(() =>
      expect(screen.getByTestId("scratch-address")).toHaveTextContent("released"),
    );
    await waitFor(() =>
      expect(callsOf("admin_holds")).toEqual([{ p_open: true }, { p_open: false }]),
    );
    const row = await rowText();
    expect(row).toContain("The request was withdrawn.");
    expect(screen.getAllByRole("columnheader", { name: "Released on" }).length).toBeGreaterThan(0);
    expect(screen.queryByTestId(`inbox-hold-actions-${HOLD}-more`)).toBeNull();
    fireEvent.click(
      within(screen.getByRole("group", { name: "State" })).getByRole("button", {
        name: "Standing",
      }),
    );
    await waitFor(() => expect(screen.getByTestId("scratch-address")).toHaveTextContent(""));
  });

  it("HLD-3 no standing hold and no released hold each say so; the next page is asked from the last row's instant and id; a failed or malformed read says so with Retry; a reader without the door meets no table and no call uf:A50.1", async () => {
    doors["admin_holds"] = () => ({ rows: [], more: false });
    draw();
    expect(await screen.findByTestId("inbox-holds-empty")).toHaveTextContent("No standing holds.");
    cleanup();
    draw({ state: "released" });
    expect(await screen.findByTestId("inbox-holds-empty")).toHaveTextContent("No released holds.");
    cleanup();

    state.rpc.mockClear();
    doors["admin_holds"] = (args) =>
      args["p_before"] === undefined
        ? { rows: [holdRow()], more: true }
        : { rows: [holdRow({ id: "hold-2" })], more: false };
    draw();
    await rowText();
    fireEvent.click(screen.getAllByRole("button", { name: "Next" })[0] as HTMLElement);
    await rowText("hold-2");
    expect(callsOf("admin_holds")).toEqual([
      { p_open: true },
      { p_open: true, p_before: "2026-12-20T08:00:00+00:00", p_before_id: HOLD },
    ]);
    cleanup();

    doors["admin_holds"] = () => ({ rows: [{ id: HOLD }], more: false });
    draw();
    expect(await screen.findByText("The holds could not be read.")).toBeInTheDocument();
    doors["admin_holds"] = () => ({ rows: [holdRow()], more: false });
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    expect(await rowText()).toContain("Conversation");
    cleanup();

    state.rpc.mockClear();
    state.permissions = [];
    draw();
    expect(await screen.findByTestId("admin-section-inboxHolds")).toBeInTheDocument();
    expect(screen.queryByTestId("inbox-holds-toolbar")).toBeNull();
    expect(callsOf("admin_holds")).toEqual([]);
  });

  it("HLD-6 Release names the hold and asks a reason: a short one is refused before any call; a cancelled second sign-in sends nothing; a hold that is gone or already released says so and the list reads again; a good release sends the hold and the reason, closes, says so and reads the list again; Cancel writes nothing uf:A50.2", async () => {
    draw();
    expect(await menu()).toEqual(["Release"]);
    fireEvent.click(await screen.findByRole("menuitem", { name: "Release" }));
    const dialog = await screen.findByTestId("inbox-hold-release");
    expect(dialog).toHaveTextContent("A court asked us to keep this.");
    expect(dialog).toHaveTextContent("This hold will no longer prevent erasure.");
    const reason = within(dialog).getByRole("textbox", { name: /Reason/ });
    fireEvent.change(reason, { target: { value: "short" } });
    fireEvent.click(within(dialog).getByTestId("inbox-hold-release-go"));
    expect(await screen.findByTestId("inbox-hold-release-reason-refusal")).toBeInTheDocument();
    expect(callsOf("admin_hold_release")).toEqual([]);

    fireEvent.change(reason, { target: { value: WHY } });
    state.guard.mockImplementationOnce(async () => {
      throw new StepUpCancelled();
    });
    fireEvent.click(within(dialog).getByTestId("inbox-hold-release-go"));
    await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(1));
    expect(callsOf("admin_hold_release")).toEqual([]);
    expect(screen.queryByTestId("inbox-hold-release-problem")).toBeNull();

    doors["admin_hold_release"] = () => refused("holdNotFound");
    fireEvent.click(within(dialog).getByTestId("inbox-hold-release-go"));
    expect(await screen.findByTestId("inbox-hold-release-problem")).toHaveTextContent(
      "This hold is no longer here.",
    );
    await waitFor(() => expect(callsOf("admin_holds")).toHaveLength(2));
    doors["admin_hold_release"] = () => refused("nothingChanged");
    fireEvent.click(within(dialog).getByTestId("inbox-hold-release-go"));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-hold-release-problem")).toHaveTextContent(
        "This hold has already changed.",
      ),
    );
    expect(reason).toHaveValue(WHY);

    delete doors["admin_hold_release"];
    fireEvent.click(within(dialog).getByTestId("inbox-hold-release-go"));
    await waitFor(() => expect(screen.queryByTestId("inbox-hold-release")).toBeNull());
    expect(await screen.findByTestId("inbox-holds-notice")).toHaveTextContent(
      "The hold was released.",
    );
    expect(callsOf("admin_hold_release").at(-1)).toEqual({ p_hold: HOLD, p_reason: WHY });
    expect(callsOf("admin_hold_release")).toHaveLength(3);

    const before = callsOf("admin_hold_release").length;
    await menu();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Release" }));
    const again = await screen.findByTestId("inbox-hold-release");
    fireEvent.click(within(again).getByTestId("inbox-hold-release-cancel"));
    await waitFor(() => expect(screen.queryByTestId("inbox-hold-release")).toBeNull());
    expect(callsOf("admin_hold_release")).toHaveLength(before);
  });
});
