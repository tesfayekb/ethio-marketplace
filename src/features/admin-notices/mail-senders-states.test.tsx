import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import { doorPermission } from "@/features/permissions/use-may-call";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lset7 (INC-1808) — the senders' states: read, a failed read with Retry, not set, view
 * only, each line's refusal before any call, what the door is sent, the second sign-in, the door's
 * refusals with the typed words kept, and the Amharic.
 */
const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  permissions: [] as string[],
  language: "en" as "en" | "am",
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () =>
    i18nStandIn((key: string) => ownValue(state.language === "am" ? am : en, key), state.language),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));

import { MailSenders } from "./mail-senders";

const READ = "admin_mail_streams";
const SET = "admin_mail_stream_set";
const VIEW = doorPermission(READ);
const MANAGE = doorPermission(SET);
const word = (key: string) => ownValue(en, key) ?? key;
/** The door's answer on ethio-prod, 1 January 2027, key for key: both senders unset. */
const UNSET = {
  streams: [
    {
      stream: "notices",
      kind: "transactional",
      from_name: null,
      from_address: null,
      reply_to: null,
      daily_budget: 100,
      sent_today: 0,
    },
    {
      stream: "telegram",
      kind: "transactional",
      from_name: null,
      from_address: null,
      reply_to: null,
      daily_budget: 5000,
      sent_today: 0,
    },
  ],
};
const guard = vi.fn();
const calls = (name: string) => state.rpc.mock.calls.filter(([called]) => called === name);
function answer(set: () => unknown = () => ({ data: { daily_budget: 100 }, error: null })) {
  state.rpc.mockImplementation(async (name: string) =>
    name === READ ? { data: UNSET, error: null } : set(),
  );
}
const refused = (message: string) => () => ({
  data: null,
  error: { message, code: "P0D01", details: null, hint: null },
});
function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MailSenders guard={(action) => guard(action)} />
    </QueryClientProvider>,
  );
}
const open = async (stream: string) => {
  draw();
  fireEvent.click(await screen.findByTestId(`notice-sender-${stream}-change`));
  await screen.findByTestId("mail-sender-editor");
};
const type = (testid: string, value: string) =>
  fireEvent.change(screen.getByTestId(testid), { target: { value } });
const save = () => fireEvent.click(screen.getByTestId("mail-sender-save"));

beforeEach(() => {
  state.rpc.mockReset();
  state.language = "en";
  state.permissions = [VIEW, MANAGE];
  guard.mockReset();
  guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  answer();
});
afterEach(cleanup);

it("MSN-1 each way says who it comes from, or that nobody is set, and how many went out today uf:A42.8", async () => {
  state.rpc.mockResolvedValue({
    data: {
      streams: [
        {
          ...UNSET.streams[0],
          from_name: "Scratch",
          from_address: "notices@scratch.example",
          sent_today: 7,
        },
        UNSET.streams[1],
      ],
    },
    error: null,
  });
  draw();
  expect(await screen.findByTestId("notice-sender-notices-who")).toHaveTextContent(
    "Scratch · notices@scratch.example",
  );
  expect(screen.getByTestId("notice-sender-notices-today")).toHaveTextContent(
    "7 of 100 sent today",
  );
  expect(screen.getByTestId("notice-sender-telegram-who")).toHaveTextContent(
    word("admin.notices.senders.notSet"),
  );
  expect(screen.getByTestId("notice-sender-telegram")).toHaveTextContent("Telegram");
});

it("MSN-2 the wait is said; a failed read and an answer out of shape are said with Retry, never as no sender uf:A42.8", async () => {
  for (const read of [
    () => Promise.reject(new TypeError("Failed to fetch")),
    () => Promise.resolve({ data: { streams: [{ stream: "notices" }] }, error: null }),
  ]) {
    state.rpc.mockImplementationOnce(read);
    const { unmount } = draw();
    expect(screen.getByTestId("notice-senders-loading")).toBeInTheDocument();
    const failed = await screen.findByTestId("notice-senders-failed");
    expect(screen.queryByTestId("notice-senders-loading")).toBeNull();
    answer();
    fireEvent.click(screen.getByRole("button", { name: word("common.retry") }));
    expect(await screen.findByTestId("notice-sender-notices")).toBeInTheDocument();
    expect(failed).not.toBeInTheDocument();
    unmount();
  }
});

it("MSN-3 a person who may read and not change sees no button; one who may not read sees nothing and asks nothing uf:A42.8", async () => {
  state.permissions = [VIEW];
  const { unmount } = draw();
  expect(await screen.findByTestId("notice-sender-telegram")).toBeInTheDocument();
  expect(screen.queryByTestId("notice-sender-telegram-change")).toBeNull();
  unmount();
  state.rpc.mockClear();
  state.permissions = [];
  draw();
  expect(screen.queryByTestId("notice-senders")).toBeNull();
  expect(state.rpc).not.toHaveBeenCalled();
});

it("MSN-4 a bot's sender is a name alone: a wrong name is said under it and sends nothing; a right one goes with no address uf:A42.9", async () => {
  await open("telegram");
  expect(screen.queryByTestId("mail-sender-address")).toBeNull();
  expect(screen.queryByTestId("mail-sender-reply")).toBeNull();
  type("mail-sender-name", "@scratch_bot");
  save();
  expect(await screen.findByTestId("mail-sender-name-refusal")).toHaveTextContent(
    word("admin.notices.senders.error.botName"),
  );
  expect(calls(SET)).toEqual([]);
  type("mail-sender-name", " scratch_bot ");
  save();
  await waitFor(() => expect(screen.queryByTestId("mail-sender-editor")).toBeNull());
  expect(guard).toHaveBeenCalledOnce();
  expect(calls(SET)).toEqual([
    [
      SET,
      {
        p_stream: "telegram",
        p_from_name: "scratch_bot",
        p_from_address: null,
        p_reply_to: null,
        p_daily_budget: 5000,
      },
    ],
  ]);
  expect(screen.getByTestId("notice-senders-notice")).toHaveTextContent(
    word("admin.notices.saved"),
  );
  expect(calls(READ)).toHaveLength(2);
});

it("MSN-5 an e-mail sender's address, its address for answers and the most a day are each judged before the call uf:A42.9", async () => {
  await open("notices");
  type("mail-sender-address", "no address");
  type("mail-sender-reply", "nor@this one");
  for (const limit of ["", "-1", "1.5", "100001"]) {
    type("mail-sender-limit", limit);
    save();
    expect(await screen.findByTestId("mail-sender-limit-refusal"), limit).toHaveTextContent(
      word("admin.notices.senders.error.limit"),
    );
  }
  expect(screen.getByTestId("mail-sender-address-refusal")).toHaveTextContent(
    word("admin.notices.senders.error.address"),
  );
  expect(screen.getByTestId("mail-sender-reply-refusal")).toBeInTheDocument();
  expect(calls(SET)).toEqual([]);
  type("mail-sender-name", "Scratch");
  type("mail-sender-address", "notices@scratch.example");
  type("mail-sender-reply", "  ");
  type("mail-sender-limit", "0");
  save();
  await waitFor(() => expect(calls(SET)).toHaveLength(1));
  expect(calls(SET)[0]?.[1]).toEqual({
    p_stream: "notices",
    p_from_name: "Scratch",
    p_from_address: "notices@scratch.example",
    p_reply_to: null,
    p_daily_budget: 0,
  });
});

it("MSN-6 the door's refusal stands in the editor with the typed words kept; a cancelled second sign-in says nothing uf:A42.9", async () => {
  const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
  await open("telegram");
  for (const [code, key] of [
    ["nothingChanged", "admin.notices.refusal.nothingChanged"],
    ["badValue", "admin.notices.senders.error.value"],
  ] as const) {
    answer(refused(code));
    type("mail-sender-name", "scratch_bot");
    save();
    await waitFor(() =>
      expect(screen.getByTestId("mail-sender-problem")).toHaveTextContent(word(key)),
    );
    expect(screen.getByTestId("mail-sender-name")).toHaveValue("scratch_bot");
  }
  guard.mockRejectedValueOnce(new StepUpCancelled());
  const before = calls(SET).length;
  save();
  await waitFor(() => expect(screen.getByTestId("mail-sender-save")).toBeEnabled());
  expect(calls(SET)).toHaveLength(before);
  expect(screen.queryByText(word("admin.notices.refusal.nothingChanged"))).toBeNull();
  fireEvent.click(screen.getByTestId("mail-sender-cancel"));
  await waitFor(() => expect(screen.queryByTestId("mail-sender-editor")).toBeNull());
  errors.mockRestore();
});

it("MSN-7 the senders and the editor speak Amharic uf:A42.8 uf:A42.9", async () => {
  state.language = "am";
  await open("notices");
  for (const key of [
    "admin.notices.senders.title",
    "admin.notices.senders.notSet",
    "admin.notices.senders.address",
    "admin.notices.senders.reply",
    "admin.notices.senders.limit",
  ] as const) {
    expect(document.body.textContent).toContain(am[key]);
    expect(document.body.textContent).not.toContain(en[key]);
  }
  type("mail-sender-address", "no address");
  type("mail-sender-limit", "-1");
  save();
  for (const [field, key] of [
    ["address", "admin.notices.senders.error.address"],
    ["limit", "admin.notices.senders.error.limit"],
  ] as const) {
    expect(await screen.findByTestId(`mail-sender-${field}-refusal`)).toHaveTextContent(am[key]);
  }
});

it("SFD-23 a bot's wrong name is refused in Amharic too uf:A42.9", async () => {
  state.language = "am";
  await open("telegram");
  type("mail-sender-name", "@scratch_bot");
  save();
  expect(await screen.findByTestId("mail-sender-name-refusal")).toHaveTextContent(
    am["admin.notices.senders.error.botName"],
  );
});
