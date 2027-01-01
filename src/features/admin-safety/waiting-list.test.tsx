import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lset3 (INC-1793, INC-1794, DEC-758) — the third list of Admin, Exceptions: the messages
 * and questions that wait for a person. A message's row holds no word of it and leads to its
 * conversation; a question's row shows the part that waits and its ad; each row says why it waits;
 * Release and Refuse confirm with a reason through the second sign-in, write once, say what was
 * done and read the lists again; each refusal says its own words and claims no success. Seams:
 * the doors, the permissions and the second sign-in's guard; the words are the real catalogues.
 */
const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  language: "en",
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () =>
    i18nStandIn((key: string) => ownValue(state.language === "en" ? en : am, key), state.language),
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
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useRouterState: ({ select }: { select: (state: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({
    to,
    params,
    search,
    children,
    ...rest
  }: {
    to: string;
    params?: { listingId: string };
    search?: Record<string, string>;
    children: ReactNode;
  }) => (
    <a
      href={
        (params === undefined ? to : to.replace("$listingId", params.listingId)) +
        (search === undefined ? "" : `?${new URLSearchParams(search).toString()}`)
      }
      {...rest}
    >
      {children}
    </a>
  ),
}));

import { EVIDENCE } from "./exceptions-answer.fixture";
import { SafetyExceptionsPage } from "./exceptions-page";
import { SAFETY_LOG_KEY, SAFETY_OVERVIEW_KEY } from "./safety-service";

/** Door-shaped scratch rows, key by key as `admin_screening_exceptions` builds them for `waiting`. */
const MESSAGE = {
  kind: "message",
  id: "waiting-message",
  country: "ZZ",
  since: "2026-12-06T00:00:00Z",
  why: "stopped",
  codes: [{ code: "child_safety", box: "body" }],
  conversation: "scratch-conversation",
  seq: 4,
};
const QUESTION = {
  kind: "question",
  id: "waiting-question",
  country: "ZZ",
  since: "2026-12-06T01:00:00Z",
  why: "failed",
  codes: [],
  listing_id: "question-ad",
  title: "Scratch ad",
  text: EVIDENCE,
};
const PREFIX = "safety-exceptions-waiting";
const word = (key: string) => ownValue(state.language === "en" ? en : am, key) ?? key;
const writes = () => state.rpc.mock.calls.filter(([name]) => name === "admin_decide_waiting");
const reads = () =>
  state.rpc.mock.calls.filter(
    ([name, args]) => name === "admin_screening_exceptions" && args?.p_kind === "waiting",
  );

/** The doors: the waiting rows given, the other two lists empty, and the decision's answer. */
function answer(
  rows: unknown[] = [MESSAGE, QUESTION],
  decided: { state?: string; error?: string } = {},
) {
  state.rpc.mockImplementation(async (name: string, args?: { p_kind?: string }) => {
    if (name === "admin_screening_exceptions")
      return {
        data: args?.p_kind === "waiting" ? { total: rows.length, rows } : { total: 0, rows: [] },
        error: null,
      };
    return decided.error === undefined
      ? { data: { ok: true, state: decided.state ?? "delivered" }, error: null }
      : { data: null, error: { message: decided.error, code: "P0D01" } };
  });
}
function draw() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  client.setQueryData(SAFETY_OVERVIEW_KEY, { existing: true });
  client.setQueryData(SAFETY_LOG_KEY, { existing: true });
  render(
    <QueryClientProvider client={client}>
      <SafetyExceptionsPage />
    </QueryClientProvider>,
  );
  return client;
}
const list = () => screen.getByTestId(PREFIX);
async function open(id: string, action: "release" | "refuse") {
  const [more] = await screen.findAllByTestId(`${PREFIX}-actions-${id}-more`);
  if (more === undefined) throw new Error("decision menu missing");
  more.focus();
  fireEvent.keyDown(more, { key: "Enter", code: "Enter" });
  const item = await screen.findByTestId(`${PREFIX}-actions-${id}-more-${action}`);
  expect(item).toHaveTextContent(word(`admin.safety.exceptions.waiting.${action}`));
  item.focus();
  fireEvent.keyDown(item, { key: "Enter", code: "Enter" });
  return await screen.findByRole("alertdialog");
}
/** The reason's box, by the words of its label. */
const reasonBox = (name: string) => name.includes(word("admin.safety.confirm.reason"));
function confirm(dialog: HTMLElement) {
  fireEvent.change(within(dialog).getByRole("textbox", { name: reasonBox }), {
    target: { value: "  Reason for decision  " },
  });
  fireEvent.click(within(dialog).getByTestId("safety-exceptions-confirm-go"));
}

beforeEach(() => {
  state.language = "en";
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((work: () => unknown) => Promise.resolve(work()));
  state.permissions = [
    doorPermission("admin_screening_exceptions"),
    doorPermission("admin_decide_waiting"),
    doorPermission("admin_listing_detail"),
    doorPermission("admin_conversation_open"),
  ];
  answer();
});
afterEach(cleanup);

describe("Exceptions: what waits for a person (lovable-lset3)", () => {
  it("WAIT-1 the list's heading and total; a message's row with why it waits, its codes and Read the message, and no word of it; a question's row with its ad, the part that waits as plain text and Open ad; in both languages", async () => {
    for (const language of ["en", "am"]) {
      cleanup();
      state.language = language;
      draw();
      const [message] = await screen.findAllByTestId(`${PREFIX}-row-${MESSAGE.id}`);
      if (message === undefined) throw new Error("the message's row is missing");
      expect(list()).toHaveTextContent(word("admin.safety.exceptions.waiting.title"));
      expect(screen.getByTestId(`${PREFIX}-total`)).toHaveTextContent(
        word("admin.safety.exceptions.total.other").replace("{count}", "2"),
      );
      expect(message).toHaveTextContent(word("admin.safety.exceptions.waiting.message"));
      expect(message).toHaveTextContent(word("admin.safety.exceptions.waiting.why.stopped"));
      expect(message).toHaveTextContent("child_safety");
      const read = within(message).getByRole("link", {
        name: word("admin.inbox.decisions.readMessage"),
      });
      expect(read).toBe(within(message).getByTestId(`${PREFIX}-read-${MESSAGE.id}`));
      expect(read).toHaveTextContent(word("admin.inbox.decisions.readMessage"));
      expect(read).toHaveAttribute("href", "/admin/inbox/conversations?c=scratch-conversation");
      expect(within(message).queryByTestId(`${PREFIX}-text-${MESSAGE.id}`)).toBeNull();
      const [question] = screen.getAllByTestId(`${PREFIX}-row-${QUESTION.id}`);
      if (question === undefined) throw new Error("the question's row is missing");
      expect(question).toHaveTextContent(word("admin.safety.exceptions.waiting.question"));
      expect(question).toHaveTextContent("Scratch ad");
      expect(question).toHaveTextContent(word("admin.safety.exceptions.waiting.why.failed"));
      // The part that waits is drawn as text, never as markup.
      expect(within(question).getByTestId(`${PREFIX}-text-${QUESTION.id}`).textContent).toBe(
        QUESTION.text,
      );
      expect(
        within(question).getByRole("link", { name: word("admin.safety.exceptions.openAd") }),
      ).toBe(within(question).getByTestId(`${PREFIX}-ad-${QUESTION.id}`));
      expect(within(question).getByTestId(`${PREFIX}-ad-${QUESTION.id}`)).toHaveAttribute(
        "href",
        "/admin/listings/question-ad",
      );
    }
    expect(state.rpc).toHaveBeenCalledWith("admin_screening_exceptions", {
      p_kind: "waiting",
      p_offset: 0,
    });
  });

  it("WAIT-2 the read out shows the list loading and no row; nothing waiting says so with a total of none; held in doubt has its sentence, and a way of waiting this screen does not know is drawn as it came; a failed read offers Retry and leaves the other lists drawn", async () => {
    state.rpc.mockImplementation((_name: string, args?: { p_kind?: string }) =>
      args?.p_kind === "waiting"
        ? new Promise(() => undefined)
        : Promise.resolve({ data: { total: 0, rows: [] }, error: null }),
    );
    draw();
    expect(await screen.findByTestId(`${PREFIX}-loading`)).toBeInTheDocument();
    expect(screen.queryByTestId(`${PREFIX}-empty`)).toBeNull();
    cleanup();
    answer([]);
    draw();
    expect(await screen.findByTestId(`${PREFIX}-empty`)).toHaveTextContent(
      en["admin.safety.exceptions.waiting.empty"],
    );
    expect(screen.getByTestId(`${PREFIX}-total`)).toHaveTextContent(
      en["admin.safety.exceptions.total.other"].replace("{count}", "0"),
    );
    cleanup();
    answer([{ ...MESSAGE, why: "doubt" }]);
    draw();
    const [doubt] = await screen.findAllByTestId(`${PREFIX}-why-${MESSAGE.id}`);
    expect(doubt).toHaveTextContent(en["admin.safety.exceptions.waiting.why.doubt"]);
    cleanup();
    answer([{ ...MESSAGE, why: "laterWay", seq: null }]);
    draw();
    const [why] = await screen.findAllByTestId(`${PREFIX}-why-${MESSAGE.id}`);
    expect(why).toHaveTextContent("laterWay");
    cleanup();
    let failed = true;
    state.rpc.mockImplementation(async (_name: string, args?: { p_kind?: string }) =>
      args?.p_kind === "waiting" && failed
        ? { data: null, error: { message: "rateLimited", code: "P0D01" } }
        : { data: { total: 0, rows: [] }, error: null },
    );
    draw();
    expect(await within(list()).findByTestId("data-table-error")).toBeInTheDocument();
    expect(await screen.findByTestId("safety-exceptions-held-empty")).toBeInTheDocument();
    failed = false;
    fireEvent.click(within(list()).getByRole("button", { name: en["common.retry"] }));
    expect(await within(list()).findByTestId(`${PREFIX}-empty`)).toBeInTheDocument();
  });

  it("WAIT-3 a row out of shape is a failed read, never a half-drawn row", async () => {
    answer([{ ...QUESTION, kind: "later_kind" }]);
    draw();
    expect(await within(list()).findByTestId("data-table-error")).toBeInTheDocument();
    expect(screen.queryByTestId(`${PREFIX}-row-${QUESTION.id}`)).toBeNull();
  });

  for (const [row, action] of [
    [MESSAGE, "release"],
    [MESSAGE, "refuse"],
    [QUESTION, "release"],
    [QUESTION, "refuse"],
  ] as const) {
    it(`WAIT-4 ${action} of a ${row.kind} confirms with its own words and a trimmed reason, asks the second sign-in, writes once, says what was done and reads the lists again`, async () => {
      const client = draw();
      const dialog = await open(row.id, action);
      expect(dialog).toHaveTextContent(word(`admin.safety.exceptions.waiting.${action}.body`));
      confirm(dialog);
      await waitFor(() => expect(writes()).toHaveLength(1));
      expect(writes()[0]).toEqual([
        "admin_decide_waiting",
        { p_kind: row.kind, p_item: row.id, p_decision: action, p_reason: "Reason for decision" },
      ]);
      expect(state.guard).toHaveBeenCalledTimes(1);
      expect(await screen.findByTestId("safety-exceptions-notice")).toHaveTextContent(
        word(
          `admin.safety.exceptions.waiting.done.${action === "release" ? "released" : "refused"}`,
        ),
      );
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(client.getQueryState(SAFETY_OVERVIEW_KEY)?.isInvalidated).toBe(true);
      expect(client.getQueryState(SAFETY_LOG_KEY)?.isInvalidated).toBe(true);
      expect(reads().length).toBeGreaterThan(1);
    });
  }

  it("WAIT-5 a released message its sender may not deliver now says released but not delivered, in both languages", async () => {
    for (const language of ["en", "am"]) {
      cleanup();
      state.language = language;
      answer([MESSAGE], { state: "releasedUndelivered" });
      draw();
      confirm(await open(MESSAGE.id, "release"));
      expect(await screen.findByTestId("safety-exceptions-notice")).toHaveTextContent(
        word("admin.safety.exceptions.waiting.done.undelivered"),
      );
    }
  });

  for (const [code, key, again] of [
    ["notWaiting", "admin.safety.exceptions.error.notWaiting", true],
    ["staleJob", "admin.safety.exceptions.error.notWaiting", true],
    ["staleAppeal", "admin.safety.exceptions.error.notWaiting", true],
    ["noVerdict", "admin.safety.exceptions.error.notWaiting", true],
    ["illegalTransition", "admin.safety.exceptions.error.notWaiting", true],
    ["listingNotFound", "failure.gone", true],
    ["notYourListing", "failure.gone", true],
    ["ownerDeleted", "failure.gone", true],
    ["permissionDenied:own", "admin.safety.exceptions.error.ownWords", false],
    ["permissionDenied", "failure.noAccess", false],
    ["noteRequired", "admin.safety.confirm.reasonRequired", false],
    ["noteTooLong", "admin.safety.confirm.reasonTooLong", false],
    ["stepUpRequired", "failure.stepUp", false],
    ["P0009", "failure.stepUp", false],
    ["notSignedIn", "failure.noAccess", false],
    ["accountDeactivated", "failure.noAccess", false],
    ["rateLimited", "admin.error.rateLimited", false],
    ["autoOff", "common.error", false],
    ["unwordedFailure", "common.error", false],
  ] as const) {
    it(`WAIT-6 ${code} keeps the dialog and its reason, says its own words in both languages and never claims success; a settled or gone item reads the list again`, async () => {
      for (const language of ["en", "am"]) {
        cleanup();
        state.rpc.mockClear();
        state.language = language;
        answer([QUESTION], { error: code });
        draw();
        const dialog = await open(QUESTION.id, "refuse");
        confirm(dialog);
        const problem = await within(dialog).findByRole("alert");
        const words = word(key).split("{")[0] ?? "";
        expect(words).not.toBe("");
        expect(problem).toHaveTextContent(words);
        expect(within(dialog).getByRole("textbox", { name: reasonBox })).toHaveValue(
          "  Reason for decision  ",
        );
        expect(screen.queryByTestId("safety-exceptions-notice")).toBeNull();
        expect(writes()).toHaveLength(1);
        if (again) await waitFor(() => expect(reads().length).toBeGreaterThan(1));
        else expect(reads()).toHaveLength(1);
      }
    });
  }

  it("WAIT-7 Cancel, and a cancelled second sign-in, send no decision and say nothing", async () => {
    draw();
    const dialog = await open(MESSAGE.id, "refuse");
    fireEvent.click(within(dialog).getByRole("button", { name: en["common.cancel"] }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(writes()).toHaveLength(0);
    state.guard.mockRejectedValueOnce(new StepUpCancelled());
    const again = await open(MESSAGE.id, "refuse");
    confirm(again);
    await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(1));
    expect(writes()).toHaveLength(0);
    expect(screen.queryByTestId("safety-exceptions-notice")).toBeNull();
    expect(within(again).queryByRole("alert")).toBeNull();
  });

  it("WAIT-8 a person who may not decide meets no menu; one who may not read conversations sees the message's place and no link; one who may not open ads sees no Open ad; with no decision of any kind the page says read-only", async () => {
    state.permissions = [doorPermission("admin_screening_exceptions")];
    draw();
    const [message] = await screen.findAllByTestId(`${PREFIX}-row-${MESSAGE.id}`);
    if (message === undefined) throw new Error("the message's row is missing");
    expect(screen.queryAllByTestId(/^safety-exceptions-waiting-actions-.*-more$/)).toHaveLength(0);
    expect(screen.queryByTestId(`${PREFIX}-read-${MESSAGE.id}`)).toBeNull();
    expect(message).toHaveTextContent(
      en["admin.inbox.reports.placeMessage"].replace("{number}", "4"),
    );
    expect(screen.queryByTestId(`${PREFIX}-ad-${QUESTION.id}`)).toBeNull();
    expect(screen.getByTestId("safety-exceptions-read-only")).toBeInTheDocument();
    cleanup();
    state.permissions = [
      doorPermission("admin_screening_exceptions"),
      doorPermission("admin_decide_waiting"),
    ];
    draw();
    await screen.findAllByTestId(`${PREFIX}-actions-${MESSAGE.id}-more`);
    expect(screen.queryByTestId("safety-exceptions-read-only")).toBeNull();
  });
});
