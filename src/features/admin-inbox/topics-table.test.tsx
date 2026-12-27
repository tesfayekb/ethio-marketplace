import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { HELD, refused, topicRow } from "./inbox-fixture";

/**
 * lovable-lx6 (item 4) — the Help topics' list (A47.5, A47.6): the table itself, with the doors
 * and the second sign-in as its seams. The editor's own cases are topic-editor.test.tsx.
 */
const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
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
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({ mayOpenSection: () => true }),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));

import { TopicsTable, type TopicAsk } from "./topics-table";

let doors: Record<string, (args: Record<string, unknown>) => unknown>;
const callsOf = (name: string) =>
  state.rpc.mock.calls.filter(([door]) => door === name).map(([, args]) => args);

function Host() {
  const [ask, setAsk] = useState<TopicAsk | null>(null);
  return (
    <>
      <button type="button" data-testid="scratch-add" onClick={() => setAsk({ topic: null })} />
      <TopicsTable
        guard={state.guard}
        ask={ask}
        setAsk={setAsk}
        scope={null}
        languages={["en", "am"]}
        markets={["ET", "KE"]}
      />
    </>
  );
}
function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("inbox-topics-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <Host />
      </QueryClientProvider>
    </Shell>,
  );
}
const rowText = async (key = "scratch_topic") =>
  (await screen.findAllByTestId(`inbox-topic-row-${key}`)).map((row) => row.textContent).join(" ");
/** Opens a row's three-dots menu. */
async function menu(key = "scratch_topic") {
  await rowText(key);
  const button = screen
    .getAllByTestId(`inbox-topic-actions-${key}-more`)
    .find((element) => element.tagName === "BUTTON");
  if (button === undefined) throw new Error("the row's actions are missing");
  button.focus();
  fireEvent.keyDown(button, { key: "Enter", code: "Enter" });
  return (await screen.findAllByRole("menuitem")).map((item) => item.textContent);
}

beforeEach(() => {
  state.permissions = [HELD.topics];
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  doors = {
    admin_help_topics: () => [
      topicRow({ answers: 4, countries: ["ET", "KE"], sort: 20 }),
      topicRow({
        key: "scratch_privacy",
        names: { en: "Scratch privacy", am: "ግላዊነት" },
        kind: "privacy",
        on: false,
      }),
      topicRow({ key: "scratch_later", names: { am: "ሌላ" }, kind: "later_kind" }),
    ],
  };
  state.rpc.mockReset();
  state.rpc.mockImplementation(async (name: string, args: Record<string, unknown> = {}) => {
    const answer = doors[name];
    if (answer === undefined) return { data: { ok: true }, error: null };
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

describe("the Help topics' list (lovable-lx6 item 4)", () => {
  it("LXT-1 a row says the topic's name in the reader's language, its kind, how many answers it has, its markets, its order and whether it is on; a name the reader's language lacks falls to the key, and a kind with no word is said as it came uf:A47.5", async () => {
    draw();
    const first = await rowText();
    expect(first).toContain("Scratch topic");
    expect(first).toContain("A question or a problem");
    expect(first).toContain("4");
    expect(first).toContain("Ethiopia, Kenya");
    expect(first).toContain("20");
    expect(screen.getAllByTestId("inbox-topic-state-scratch_topic")[0]).toHaveTextContent("On");
    const second = await rowText("scratch_privacy");
    expect(second).toContain("Personal data");
    expect(second).toContain("Every market");
    expect(screen.getAllByTestId("inbox-topic-state-scratch_privacy")[0]).toHaveTextContent("Off");
    const third = await rowText("scratch_later");
    expect(third).toContain("scratch_later");
    expect(third).toContain("later_kind");
    expect(callsOf("admin_help_topics")).toHaveLength(1);
  });

  it("LXT-6 the find box keeps the topics whose name holds the words and says when none does; no topic at all says so; a failed read says so with Retry uf:A47.5", async () => {
    draw();
    await rowText();
    const find = screen.getByRole("textbox", { name: "Find a topic" });
    fireEvent.change(find, { target: { value: "PRIVACY" } });
    await waitFor(() => expect(screen.queryByTestId("inbox-topic-row-scratch_topic")).toBeNull());
    expect(await rowText("scratch_privacy")).toContain("Scratch privacy");
    fireEvent.change(find, { target: { value: "no such topic" } });
    expect(await screen.findByTestId("inbox-topics-empty")).toHaveTextContent("No topic found.");
    // The find works on the rows in hand: no further read.
    expect(callsOf("admin_help_topics")).toHaveLength(1);
    cleanup();

    doors["admin_help_topics"] = () => [];
    draw();
    expect(await screen.findByTestId("inbox-topics-empty")).toHaveTextContent("No Help topics.");
    cleanup();

    doors["admin_help_topics"] = () => new Error("Failed to fetch");
    draw();
    expect(await screen.findByText("The Help topics could not be read.")).toBeInTheDocument();
    doors["admin_help_topics"] = () => [topicRow()];
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    expect(await rowText()).toContain("Scratch topic");
  });

  it("LXT-7 Switch off sends the same topic, off, through the second sign-in, and the list reads again and says saved; a cancelled second sign-in sends nothing and says nothing; a refusal is said above the table's end uf:A47.6", async () => {
    draw();
    expect(await menu()).toEqual(["Switch off"]);
    fireEvent.click(await screen.findByRole("menuitem", { name: "Switch off" }));
    await waitFor(() =>
      expect(callsOf("admin_help_topic_set")).toEqual([
        {
          p_key: "scratch_topic",
          p_names: { en: "Scratch topic" },
          p_kind: "help",
          p_sort: 20,
          p_countries: ["ET", "KE"],
          p_on: false,
        },
      ]),
    );
    expect(await screen.findByTestId("inbox-topics-notice")).toHaveTextContent(
      "The Help topic was saved.",
    );
    await waitFor(() => expect(callsOf("admin_help_topics")).toHaveLength(2));

    state.guard.mockImplementationOnce(async () => {
      throw new StepUpCancelled();
    });
    await menu("scratch_privacy");
    fireEvent.click(await screen.findByRole("menuitem", { name: "Switch on" }));
    await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(2));
    expect(callsOf("admin_help_topic_set")).toHaveLength(1);
    expect(screen.queryByTestId("inbox-topics-problem")).toBeNull();

    doors["admin_help_topic_set"] = () => refused("nothingChanged");
    await menu("scratch_privacy");
    fireEvent.click(await screen.findByRole("menuitem", { name: "Switch on" }));
    expect(await screen.findByTestId("inbox-topics-problem")).toHaveTextContent(
      "Someone did this already. What you see is up to date now.",
    );
  });

  it("LXT-8 Add topic and Change topic open the one editor; a saved new topic closes it, and the door's refusal of a save stands in it with the typed words uf:A47.6", async () => {
    draw();
    await rowText();
    fireEvent.click(screen.getByTestId("scratch-add"));
    let dialog = await screen.findByTestId("inbox-topic-editor");
    fireEvent.change(within(dialog).getByRole("textbox", { name: /Topic name — English/ }), {
      target: { value: "Scratch new topic" },
    });
    doors["admin_help_topic_set"] = () => refused("badValue", "countries");
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    expect(await screen.findByTestId("inbox-topic-problem")).toHaveTextContent(
      "Check the topic's names, kind, order and markets.",
    );
    expect(within(dialog).getByRole("textbox", { name: /Topic name — English/ })).toHaveValue(
      "Scratch new topic",
    );
    doors["admin_help_topic_set"] = () => ({ ok: true });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    await waitFor(() => expect(screen.queryByTestId("inbox-topic-editor")).toBeNull());
    expect(callsOf("admin_help_topic_set").at(-1)).toEqual({
      p_key: "scratch_new_topic",
      p_names: { en: "Scratch new topic" },
      p_kind: "help",
      p_sort: 0,
      p_countries: [],
      p_on: true,
    });

    const edit = screen
      .getAllByTestId("inbox-topic-actions-scratch_privacy-edit")
      .find((element) => element.tagName === "BUTTON");
    if (edit === undefined) throw new Error("the row's edit is missing");
    fireEvent.click(edit);
    dialog = await screen.findByTestId("inbox-topic-editor");
    expect(dialog).toHaveTextContent("Change topic");
    expect(within(dialog).getByRole("textbox", { name: /Topic name — Amharic/ })).toHaveValue(
      "ግላዊነት",
    );
  });

  it("LXT-9 a reader who may see the topics and not change them meets no act on any row uf:A47.5", async () => {
    // The read's own permission is the same as the write's today: a reader without it holds none.
    state.permissions = [];
    draw();
    await rowText();
    expect(screen.queryByTestId("inbox-topic-actions-scratch_topic-more")).toBeNull();
    expect(screen.queryByTestId("inbox-topic-actions-scratch_topic-edit")).toBeNull();
  });
});
