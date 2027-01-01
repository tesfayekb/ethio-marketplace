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
import type { ChannelsSearch } from "@/lib/channels-search";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import {
  CHANNEL_ID,
  HELD,
  OTHER_ID,
  POST_ID,
  channelRow,
  postRow,
  refused,
} from "./channels-fixture";

/**
 * lovable-lx6 (item 6) — OUR CHANNELS (A49.1 to A49.4): the page itself, with the doors, the
 * check route and the second sign-in as its seams. The names of markets, categories and places
 * come from the shell's own reads, stood in here by their plain forms.
 */
const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  callRoute: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  error: null as unknown,
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key) => ownValue(en, key), "en"),
    publicLanguages: [
      { code: "en", name_en: "English", name_native: "English", rtl: false, sort: 1 },
      { code: "am", name_en: "Amharic", name_native: "Amharic", rtl: false, sort: 2 },
    ],
  }),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@/i18n/language-name", () => ({
  useLanguageName: () => (code: string) => (code === "en" ? "English" : `language ${code}`),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({ mayOpenSection: () => true }),
}));
vi.mock("@/components/shell/location-data", () => ({
  useOpenMarkets: () => ({
    markets: [{ code: "ET" }, { code: "KE" }],
    isLoading: false,
    failed: false,
    failure: null,
    retry: () => undefined,
  }),
}));
vi.mock("./use-channel-names", async () => {
  const { buildTree } = await vi.importActual<typeof import("@/features/categories/category-tree")>(
    "@/features/categories/category-tree",
  );
  const tree = buildTree([], []);
  return {
    useChannelNames: () => ({
      marketName: (code: string) => `market ${code}`,
      categoryName: (id: string | null) => (id === null ? "All" : `category ${id}`),
      tree,
    }),
    usePlaceNames: () => ({ places: [], placeName: (id: string) => `place ${id}` }),
  };
});
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute: state.callRoute,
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
    search: _search,
    children,
    ...rest
  }: {
    to: string;
    params?: Record<string, string>;
    search?: unknown;
    children: ReactNode;
  }) => (
    <a
      href={Object.entries(params ?? {}).reduce(
        (path, [key, value]) => path.replace(`$${key}`, value),
        to,
      )}
      {...rest}
    >
      {children}
    </a>
  ),
}));
// The bot's connection has its own states test (bot-connection.test.tsx); here, its place.
vi.mock("./bot-connection", () => ({
  BotConnection: () => <div data-testid="channels-bot-stub" />,
}));

import { ChannelsPage } from "./channels-page";

let doors: Record<string, (args: Record<string, unknown>) => unknown>;
const callsOf = (name: string) =>
  state.rpc.mock.calls.filter(([door]) => door === name).map(([, args]) => args);
const answered = (status: number, payload: Record<string, unknown>) => ({
  kind: "answered" as const,
  ok: status >= 200 && status < 300,
  status,
  payload,
  error: typeof payload?.["error"] === "string" ? payload["error"] : null,
  detail: null,
  response: new Response(JSON.stringify(payload), { status }),
});
/** A good check that still stands, and one that is too old to stand. */
const lately = () => new Date(Date.now() - 60 * 60 * 1000).toISOString();
const longAgo = () => new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString();

function Host({ first }: { first: ChannelsSearch }) {
  const [search, setSearch] = useState(first);
  return (
    <>
      <output data-testid="scratch-address">{search.channel ?? ""}</output>
      <ChannelsPage
        search={search}
        onOpen={(channel) => setSearch(channel === null ? {} : { channel })}
      />
    </>
  );
}
function draw(first: ChannelsSearch = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("channels-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <Host first={first} />
      </QueryClientProvider>
    </Shell>,
  );
}
const rowText = async (id = CHANNEL_ID) =>
  (await screen.findAllByTestId(`channel-row-${id}`)).map((row) => row.textContent).join(" ");
/** Opens a row's three-dots menu and answers its acts' words. */
async function menu(id = CHANNEL_ID) {
  await rowText(id);
  const button = screen
    .getAllByTestId(`channel-actions-${id}-more`)
    .find((element) => element.tagName === "BUTTON");
  if (button === undefined) throw new Error("the row's actions are missing");
  button.focus();
  fireEvent.keyDown(button, { key: "Enter", code: "Enter" });
  return (await screen.findAllByRole("menuitem")).map((item) => item.textContent);
}
const press = async (name: string) =>
  fireEvent.click(await screen.findByRole("menuitem", { name }));

beforeEach(() => {
  state.permissions = [HELD.view, HELD.manage];
  state.error = null;
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  state.callRoute.mockReset();
  doors = {
    admin_site_channels: () => ({
      rows: [
        channelRow({
          on: true,
          category: "c1",
          place: "p1",
          checked_at: lately(),
          posted: 12,
          marked: 3,
          removed: 2,
          failed: 1,
          last_failure: "cannotPost",
        }),
        channelRow({ id: OTHER_ID, name: "scratch_second", country: "KE", language: "ti" }),
      ],
    }),
    admin_site_channel_posts: () => ({ rows: [], more: false }),
  };
  state.rpc.mockReset();
  state.rpc.mockImplementation(async (name: string, args: Record<string, unknown> = {}) => {
    const answer = doors[name];
    if (answer === undefined) return { data: { ok: true, id: CHANNEL_ID }, error: null };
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

/** Place, language and two of the counts are left out at first: Columns, Show all brings them. */
async function everyColumn() {
  fireEvent.click(await screen.findByTestId("channels-columns"));
  fireEvent.click(await screen.findByTestId("channels-columns-all"));
  fireEvent.click(await screen.findByTestId("channels-columns-done"));
}

describe("Our channels (lovable-lx6 item 6)", () => {
  it("CHU-1 a row says the channel's name, market, category, place, language, whether it is on, its last good check, the last seven days' four counts and the last failure in words; a channel with none says All, the whole market and no check uf:A49.1", async () => {
    draw();
    expect(await rowText()).not.toContain("place p1");
    await everyColumn();
    const first = await rowText();
    expect(first).toContain("scratch_channel");
    expect(first).toContain("market ET");
    expect(first).toContain("category c1");
    expect(first).toContain("place p1");
    expect(first).toContain("English");
    expect(first).toContain("The bot cannot post in this channel.");
    expect(screen.getAllByTestId(`channel-state-${CHANNEL_ID}`)[0]).toHaveTextContent("On");
    expect(screen.getAllByTestId(`channel-posted-${CHANNEL_ID}`)[0]).toHaveTextContent("12");
    expect(screen.getAllByTestId(`channel-marked-${CHANNEL_ID}`)[0]).toHaveTextContent("3");
    expect(screen.getAllByTestId(`channel-removed-${CHANNEL_ID}`)[0]).toHaveTextContent("2");
    expect(screen.getAllByTestId(`channel-failed-${CHANNEL_ID}`)[0]).toHaveTextContent("1");
    const second = await rowText(OTHER_ID);
    expect(second).toContain("market KE");
    expect(second).toContain("All");
    expect(second).toContain("The whole market");
    expect(second).toContain("language ti");
    expect(screen.getAllByTestId(`channel-state-${OTHER_ID}`)[0]).toHaveTextContent("Off");
    expect(screen.getByTestId("channels-seven-days")).toHaveTextContent(
      "Last seven days: Posted · Marked sold · Removed · Failed",
    );
    expect(screen.getByTestId("safety-purpose")).toHaveTextContent(
      "Keep our channels, check them and read their posts.",
    );
    expect(callsOf("admin_site_channels")).toEqual([undefined]);
  });

  it("CHU-2 the find box keeps the channels whose name holds the words and says when none does; no channel says so; a failed or malformed read says so with Retry; a reader without the door meets no table and no call, and one who may only read meets no act but the posts uf:A49.1", async () => {
    draw();
    await rowText();
    const find = screen.getByRole("textbox", { name: "Find a channel" });
    fireEvent.change(find, { target: { value: "SECOND" } });
    await waitFor(() => expect(screen.queryByTestId(`channel-row-${CHANNEL_ID}`)).toBeNull());
    expect(await rowText(OTHER_ID)).toContain("scratch_second");
    fireEvent.change(find, { target: { value: "no such channel" } });
    expect(await screen.findByTestId("channels-empty")).toHaveTextContent("No channel found.");
    expect(callsOf("admin_site_channels")).toHaveLength(1);
    cleanup();

    doors["admin_site_channels"] = () => ({ rows: [] });
    draw();
    expect(await screen.findByTestId("channels-empty")).toHaveTextContent("No channels.");
    cleanup();

    doors["admin_site_channels"] = () => ({ rows: [{ id: CHANNEL_ID }] });
    draw();
    expect(await screen.findByText("The channels could not be read.")).toBeInTheDocument();
    doors["admin_site_channels"] = () => ({ rows: [channelRow()] });
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    expect(await rowText()).toContain("scratch_channel");
    cleanup();

    state.permissions = [HELD.view];
    draw();
    expect(await menu()).toEqual(["Posts"]);
    expect(screen.queryByTestId(`channel-actions-${CHANNEL_ID}-edit`)).toBeNull();
    expect(screen.queryByTestId("channels-new")).toBeNull();
    cleanup();

    state.rpc.mockClear();
    state.permissions = [];
    draw();
    expect(await screen.findByTestId("admin-section-siteChannels")).toBeInTheDocument();
    expect(screen.queryByTestId("channels-toolbar")).toBeNull();
    expect(state.rpc).not.toHaveBeenCalled();
  });

  it("CHU-3 Add channel opens the editor: a name with @ or too short is refused before any call; a good one is saved off, with its market, every category, the whole market and its language, through the second sign-in, and the list reads again and says saved uf:A49.2", async () => {
    draw();
    await rowText();
    fireEvent.click(screen.getByTestId("channels-new"));
    const dialog = await screen.findByTestId("channel-editor");
    expect(dialog).toHaveTextContent("Add channel");
    expect(dialog).toHaveTextContent("Use the channel's Telegram name without @.");
    const name = within(dialog).getByRole("textbox", { name: /Name/ });
    fireEvent.change(name, { target: { value: "@scratch_new" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(await screen.findByTestId("channel-name-refusal")).toHaveTextContent(
      "Use 5 to 32 letters, numbers or underscores, starting with a letter, without @.",
    );
    fireEvent.change(name, { target: { value: "abc" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(callsOf("admin_site_channel_set")).toEqual([]);
    expect(state.guard).not.toHaveBeenCalled();

    fireEvent.change(name, { target: { value: "  scratch_new  " } });
    fireEvent.change(within(dialog).getByRole("combobox", { name: /Market/ }), {
      target: { value: "KE" },
    });
    fireEvent.change(within(dialog).getByRole("combobox", { name: /Language/ }), {
      target: { value: "am" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByTestId("channel-editor")).toBeNull());
    expect(callsOf("admin_site_channel_set")).toEqual([
      {
        p_id: null,
        p_name: "scratch_new",
        p_country: "KE",
        p_category: null,
        p_place: null,
        p_language: "am",
        p_on: false,
      },
    ]);
    expect(state.guard).toHaveBeenCalledTimes(1);
    expect(await screen.findByTestId("channels-notice")).toHaveTextContent(
      "The channel was saved.",
    );
    await waitFor(() => expect(callsOf("admin_site_channels")).toHaveLength(2));
  });

  it("CHU-4 Change channel shows every stored field and sends back the ones it did not change, a category, a place and a language the lists no longer hold among them, and whether it is on; a taken name stands in the editor with the typed words; a cancelled second sign-in sends nothing and says nothing; Cancel writes nothing uf:A49.2", async () => {
    doors["admin_site_channels"] = () => ({
      rows: [
        channelRow({
          on: true,
          category: "c-gone",
          place: "p-gone",
          language: "ti",
          country: "UG",
        }),
      ],
    });
    draw();
    await rowText();
    const edit = () => {
      const button = screen
        .getAllByTestId(`channel-actions-${CHANNEL_ID}-edit`)
        .find((element) => element.tagName === "BUTTON");
      if (button === undefined) throw new Error("the row's edit is missing");
      fireEvent.click(button);
    };
    edit();
    let dialog = await screen.findByTestId("channel-editor");
    expect(dialog).toHaveTextContent("Change channel");
    expect(within(dialog).getByRole("textbox", { name: /Name/ })).toHaveValue("scratch_channel");
    expect(within(dialog).getByRole("combobox", { name: /Market/ })).toHaveValue("UG");
    expect(within(dialog).getByRole("combobox", { name: /Category/ })).toHaveValue("c-gone");
    expect(within(dialog).getByRole("combobox", { name: /Place/ })).toHaveValue("p-gone");
    expect(within(dialog).getByRole("combobox", { name: /Language/ })).toHaveValue("ti");
    fireEvent.change(within(dialog).getByRole("textbox", { name: /Name/ }), {
      target: { value: "scratch_renamed" },
    });
    doors["admin_site_channel_set"] = () => refused("badName", "taken");
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(await screen.findByTestId("channel-problem")).toHaveTextContent(
      "This channel name is already on the list.",
    );
    expect(within(dialog).getByRole("textbox", { name: /Name/ })).toHaveValue("scratch_renamed");
    expect(callsOf("admin_site_channel_set")).toEqual([
      {
        p_id: CHANNEL_ID,
        p_name: "scratch_renamed",
        p_country: "UG",
        p_category: "c-gone",
        p_place: "p-gone",
        p_language: "ti",
        p_on: true,
      },
    ]);

    state.guard.mockImplementationOnce(async () => {
      throw new StepUpCancelled();
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(2));
    expect(callsOf("admin_site_channel_set")).toHaveLength(1);
    expect(screen.getByTestId("channel-editor")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByTestId("channel-editor")).toBeNull());
    expect(callsOf("admin_site_channel_set")).toHaveLength(1);
    edit();
    dialog = await screen.findByTestId("channel-editor");
    expect(within(dialog).getByRole("textbox", { name: /Name/ })).toHaveValue("scratch_channel");
  });

  it("CHU-5 Check asks the route once with the channel's id: a good check says so and the list reads again; what the bot may not do is said in words, a code with none as it came; a provider that gave no answer and a channel that is gone say so uf:A49.3", async () => {
    draw();
    state.callRoute.mockResolvedValueOnce(answered(200, { checked: true }));
    await menu(OTHER_ID);
    await press("Check");
    expect(await screen.findByTestId("channels-notice")).toHaveTextContent(
      "The channel was checked.",
    );
    expect(state.callRoute.mock.calls).toEqual([
      [
        "/api/admin/site-channels/check",
        { method: "POST", auth: "required", json: { id: OTHER_ID } },
      ],
    ]);
    await waitFor(() => expect(callsOf("admin_site_channels")).toHaveLength(2));

    state.callRoute.mockResolvedValueOnce(answered(200, { checked: false, code: "notAdmin" }));
    await menu(OTHER_ID);
    await press("Check");
    expect(await screen.findByTestId("channels-problem")).toHaveTextContent(
      "The bot is not a channel administrator.",
    );
    expect(screen.queryByTestId("channels-notice")).toBeNull();

    state.callRoute.mockResolvedValueOnce(answered(200, { checked: false, code: "laterCode" }));
    await menu(OTHER_ID);
    await press("Check");
    await waitFor(() =>
      expect(screen.getByTestId("channels-problem")).toHaveTextContent("laterCode"),
    );

    state.callRoute.mockResolvedValueOnce(answered(503, { error: "providerUnavailable" }));
    await menu(OTHER_ID);
    await press("Check");
    await waitFor(() =>
      expect(screen.getByTestId("channels-problem")).toHaveTextContent(
        "The channel could not be checked. Try again.",
      ),
    );

    state.callRoute.mockResolvedValueOnce(answered(404, { error: "channelNotFound" }));
    await menu(OTHER_ID);
    await press("Check");
    await waitFor(() =>
      expect(screen.getByTestId("channels-problem")).toHaveTextContent(
        "This channel is no longer here.",
      ),
    );
  });

  it("CHU-6 Switch on is offered only inside a day of a good check, never without one or after it grew old; it sends the same channel, on; the door's channelNotChecked says to check first; a channel that is on offers Switch off, which needs no check uf:A49.3", async () => {
    doors["admin_site_channels"] = () => ({
      rows: [
        channelRow({ checked_at: lately() }),
        channelRow({ id: OTHER_ID, name: "scratch_second", checked_at: longAgo() }),
      ],
    });
    draw();
    expect(await menu(OTHER_ID)).toEqual(["Posts", "Check"]);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menuitem")).toBeNull());
    expect(await menu()).toEqual(["Posts", "Check", "Switch on"]);
    doors["admin_site_channel_set"] = () => refused("channelNotChecked");
    await press("Switch on");
    expect(await screen.findByTestId("channels-problem")).toHaveTextContent(
      "Check the channel first.",
    );
    expect(callsOf("admin_site_channel_set")).toEqual([
      {
        p_id: CHANNEL_ID,
        p_name: "scratch_channel",
        p_country: "ET",
        p_category: null,
        p_place: null,
        p_language: "en",
        p_on: true,
      },
    ]);
    cleanup();

    doors["admin_site_channels"] = () => ({ rows: [channelRow({ on: true })] });
    delete doors["admin_site_channel_set"];
    state.rpc.mockClear();
    draw();
    expect(await menu()).toEqual(["Posts", "Check", "Switch off"]);
    await press("Switch off");
    await waitFor(() =>
      expect(callsOf("admin_site_channel_set")).toEqual([
        {
          p_id: CHANNEL_ID,
          p_name: "scratch_channel",
          p_country: "ET",
          p_category: null,
          p_place: null,
          p_language: "en",
          p_on: false,
        },
      ]),
    );
    expect(await screen.findByTestId("channels-notice")).toHaveTextContent(
      "The channel was saved.",
    );
  });

  it("CHU-8 the bot's connection stands above the list, and not over a channel's posts", async () => {
    draw();
    await rowText();
    const bot = screen.getByTestId("channels-bot-stub");
    expect(
      bot.compareDocumentPosition(screen.getByTestId("channels-seven-days")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);
    cleanup();
    draw({ channel: CHANNEL_ID });
    await screen.findByTestId("channel-posts");
    expect(screen.queryByTestId("channels-bot-stub")).toBeNull();
  });

  it("CHU-7 Posts opens the channel's posts in the address: each post's ad as a link, or none once the ad is gone, its state and its failure in words, a code with no word as it came; the next page is asked from the last row; no post says so; a failed read says so with Retry; All channels goes back uf:A49.4", async () => {
    const pages: Record<string, unknown>[] = [];
    doors["admin_site_channel_posts"] = (args) => {
      pages.push(args);
      return args["p_before"] === undefined
        ? {
            rows: [
              postRow(),
              postRow({ id: "post-2", listing: null, state: "failed", failure: "cannotPost" }),
              postRow({ id: "post-3", state: "later_state", failure: "laterCode" }),
            ],
            more: true,
          }
        : { rows: [postRow({ id: "post-4", state: "removed" })], more: false };
    };
    draw();
    await menu();
    await press("Posts");
    expect(await screen.findByTestId("channel-posts-name")).toHaveTextContent("scratch_channel");
    expect(screen.getByTestId("scratch-address")).toHaveTextContent(CHANNEL_ID);
    const first = (await screen.findAllByTestId(`channel-post-row-${POST_ID}`))
      .map((row) => row.textContent)
      .join(" ");
    expect(first).toContain("Posted");
    expect(screen.getAllByTestId(`channel-post-ad-${POST_ID}`)[0]).toHaveAttribute(
      "href",
      "/l/scratch-ad-1",
    );
    expect(screen.queryByTestId("channel-post-ad-post-2")).toBeNull();
    const second = screen
      .getAllByTestId("channel-post-row-post-2")
      .map((row) => row.textContent)
      .join(" ");
    expect(second).toContain("Failed");
    expect(second).toContain("The bot cannot post in this channel.");
    const third = screen
      .getAllByTestId("channel-post-row-post-3")
      .map((row) => row.textContent)
      .join(" ");
    expect(third).toContain("later_state");
    expect(third).toContain("laterCode");
    fireEvent.click(screen.getAllByRole("button", { name: "Next" })[0] as HTMLElement);
    expect((await screen.findAllByTestId("channel-post-row-post-4"))[0]).toHaveTextContent(
      "Removed",
    );
    expect(pages).toEqual([
      { p_channel: CHANNEL_ID },
      { p_channel: CHANNEL_ID, p_before: "2026-12-20T08:00:00+00:00", p_before_id: "post-3" },
    ]);
    fireEvent.click(screen.getByTestId("channel-posts-back"));
    await waitFor(() => expect(screen.getByTestId("scratch-address")).toHaveTextContent(""));
    expect(await rowText()).toContain("scratch_channel");
    cleanup();

    doors["admin_site_channel_posts"] = () => ({ rows: [], more: false });
    draw({ channel: CHANNEL_ID });
    expect(await screen.findByTestId("channel-posts-empty")).toHaveTextContent(
      "No posts in this channel.",
    );
    cleanup();

    doors["admin_site_channel_posts"] = () => new Error("Failed to fetch");
    draw({ channel: CHANNEL_ID });
    expect(await screen.findByText("The posts could not be read.")).toBeInTheDocument();
    doors["admin_site_channel_posts"] = () => ({ rows: [postRow()], more: false });
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    expect((await screen.findAllByTestId(`channel-post-row-${POST_ID}`))[0]).toBeInTheDocument();
  });
});
