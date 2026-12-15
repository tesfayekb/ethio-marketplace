import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { errorText } from "@/lib/error-text";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";
import { fill } from "@/lib/refusal";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { OVERVIEW_ANSWER } from "./overview-answer.fixture";
import { TABS } from "./safety-tabs";
import { WORDS_ANSWER } from "./words-answer.fixture";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  /** Doors the permission reader refuses in a test, beside the permissions held. */
  refused: [] as string[],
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
vi.mock("@/features/permissions/use-may-call", async (original) => {
  const real = await original<typeof import("@/features/permissions/use-may-call")>();
  return {
    ...real,
    useMayCall: () => {
      const answer = real.useMayCall();
      return {
        ...answer,
        mayCall: (query: Parameters<typeof answer.mayCall>[0]) =>
          !("door" in query && state.refused.includes(query.door)) && answer.mayCall(query),
      };
    },
  };
});
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({ mayOpenSection: (section: string) => section === "safety" }),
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

import { SafetyWordsPage } from "./words-page";

const word = (key: string) => ownValue(en, key) ?? key;
const [ACTIVE, RETIRED] = WORDS_ANSWER;
if (ACTIVE === undefined || RETIRED === undefined) throw new Error("fixture rows missing");
const READER = "admin_screening_words";
const WRITER = "admin_set_screening_word";
const EDITOR = "safety-word-editor";
/** A word no fixture row holds, typed in the form. */
const TYPED = "  Fresh WORD ";
const CLEANED = "fresh word";

function answer(words: unknown = WORDS_ANSWER, write?: () => unknown, overview?: () => unknown) {
  state.rpc.mockImplementation(async (name: string, args?: { p_active?: boolean }) => {
    if (name === READER) return { data: words, error: null };
    if (name === "admin_screening_overview")
      return overview === undefined ? { data: OVERVIEW_ANSWER, error: null } : overview();
    if (name === WRITER) {
      return write === undefined
        ? { data: { ok: true, id: ACTIVE.id, country: null, active: args?.p_active }, error: null }
        : write();
    }
    return { data: null, error: { message: `unexpected ${name}` } };
  });
}

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SafetyWordsPage />
    </QueryClientProvider>,
  );
}

const calls = (name: string) => state.rpc.mock.calls.filter(([called]) => called === name);
const widthBefore = window.innerWidth;
function atWidth(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  window.dispatchEvent(new Event("resize"));
}

async function openAdd(typed = TYPED, reason = "asked by the review team") {
  fireEvent.click(await screen.findByTestId("safety-words-add"));
  fireEvent.change(await screen.findByTestId(`${EDITOR}-word`), { target: { value: typed } });
  fireEvent.change(screen.getByTestId(`${EDITOR}-reason`), { target: { value: reason } });
}

async function openRow(id: string, key: "retire" | "restore") {
  const [more] = await screen.findAllByTestId(`safety-word-actions-${id}-more`);
  if (more === undefined) throw new Error("row menu missing");
  more.focus();
  fireEvent.keyDown(more, { key: "Enter", code: "Enter" });
  fireEvent.click(await screen.findByTestId(`safety-word-actions-${id}-more-${key}`));
  const prefix = `safety-word-${key}`;
  fireEvent.change(await screen.findByTestId(`${prefix}-reason`), {
    target: { value: "asked by the review team" },
  });
  return prefix;
}

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.refused = [];
  state.permissions = [
    doorPermission(READER),
    doorPermission(WRITER),
    doorPermission("admin_screening_overview"),
    doorPermission("admin_screening_policy"),
  ];
  atWidth(1280);
  answer();
});
afterEach(() => {
  cleanup();
  atWidth(widthBefore);
});

describe("WRD the Words page (INC-1630)", () => {
  it("WRD-1 the tab sits right after Policy with its door, and the page draws its frame, tab and purpose while the list loads uf:A41.1", async () => {
    const ids = TABS.map((tab) => tab.id);
    expect(ids.indexOf("words")).toBe(ids.indexOf("policy") + 1);
    expect(TABS.find((tab) => tab.id === "words")).toMatchObject({
      to: "/admin/safety/words",
      door: READER,
    });
    state.rpc.mockImplementation((name: string) =>
      name === READER
        ? new Promise(() => undefined)
        : Promise.resolve({ data: OVERVIEW_ANSWER, error: null }),
    );
    draw();
    expect(await screen.findByTestId("safety-words-loading")).toBeInTheDocument();
    expect(screen.getByTestId("admin-section-safetyWords")).toBeInTheDocument();
    expect(screen.getByTestId("safety-tab-words")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("safety-purpose")).toHaveTextContent(
      word("admin.safety.purpose.words"),
    );
    expect(screen.queryByTestId("safety-words")).toBeNull();
  });

  for (const width of [360, 768, 1280]) {
    it(`WRD-2 at ${width}px a failed read and a malformed one draw the failure with Retry and no rows; an empty list says so uf:A41.1`, async () => {
      atWidth(width);
      let fail = true;
      state.rpc.mockImplementation(async (name: string) => {
        if (name === READER)
          return fail
            ? { data: null, error: { message: "rateLimited", code: "P0D01" } }
            : { data: WORDS_ANSWER, error: null };
        return { data: OVERVIEW_ANSWER, error: null };
      });
      draw();
      const failure = await screen.findByTestId("safety-words-error");
      expect(screen.queryByTestId("safety-words")).toBeNull();
      fail = false;
      fireEvent.click(failure.querySelector("button") ?? failure);
      expect(await screen.findByTestId("safety-words")).toBeInTheDocument();
      cleanup();
      answer([{ id: ACTIVE.id, word: 7 }]);
      draw();
      expect(await screen.findByTestId("safety-words-error")).toBeInTheDocument();
      expect(screen.queryByTestId("safety-words")).toBeNull();
      cleanup();
      answer([]);
      draw();
      expect(await screen.findByTestId("safety-words-empty")).toHaveTextContent(
        word("admin.safety.words.empty"),
      );
      expect(screen.getByTestId("safety-words-add")).toBeInTheDocument();
    });
  }

  it("WRD-3 each row draws the word, its market, its state and the day added, with the whole table kit uf:A41.2", async () => {
    draw();
    await screen.findByTestId("safety-words");
    const [active] = screen.getAllByTestId(`safety-word-${ACTIVE.id}`);
    expect(active).toHaveTextContent(ACTIVE.word);
    expect(active).toHaveTextContent(word("admin.safety.words.everyMarket"));
    expect(active).toHaveTextContent(word("admin.safety.words.active"));
    expect(active).toHaveTextContent(formatDate("day", ACTIVE.created_at, "en"));
    const [retired] = screen.getAllByTestId(`safety-word-${RETIRED.id}`);
    expect(retired).toHaveTextContent(RETIRED.word);
    expect(retired).toHaveTextContent(formatCountryName("ZZ", "en"));
    expect(retired).toHaveTextContent(
      fill(word("admin.safety.words.retired"), {
        date: formatDate("day", RETIRED.retired_at ?? "", "en"),
      }),
    );
    for (const id of [
      "safety-words-toolbar",
      "safety-words-columns",
      "safety-words-pagination",
      "admin-safety-words-guide",
    ]) {
      expect(screen.getByTestId(id)).toBeInTheDocument();
    }
  });

  it("WRD-4 Add shows the cleaned word, refuses blank, short, long and a reason holding the word before any call, then sends the cleaned word and rereads uf:A41.3", async () => {
    draw();
    await openAdd("");
    fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
    expect(await screen.findByTestId(`${EDITOR}-word-refusal`)).toHaveTextContent(
      word("post.refusal.required"),
    );
    expect(screen.queryByTestId(`${EDITOR}-sent`)).toBeNull();

    fireEvent.change(screen.getByTestId(`${EDITOR}-word`), { target: { value: " A " } });
    fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
    expect(await screen.findByTestId(`${EDITOR}-word-refusal`)).toHaveTextContent(
      word("admin.safety.words.error.tooShort"),
    );

    fireEvent.change(screen.getByTestId(`${EDITOR}-word`), {
      target: { value: "a".repeat(65) },
    });
    fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
    expect(await screen.findByTestId(`${EDITOR}-word-refusal`)).toHaveTextContent(
      fill(word("admin.safety.words.error.tooLong"), { max: "64" }),
    );

    fireEvent.change(screen.getByTestId(`${EDITOR}-word`), { target: { value: TYPED } });
    expect(screen.getByTestId(`${EDITOR}-sent`)).toHaveTextContent(
      fill(word("admin.safety.words.sent"), { word: CLEANED }),
    );
    expect(screen.getByTestId(`${EDITOR}-reason-note`)).toHaveTextContent(
      word("admin.safety.words.reasonNote"),
    );
    fireEvent.change(screen.getByTestId(`${EDITOR}-reason`), {
      target: { value: "Reported as FRESH WORD by staff" },
    });
    fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
    expect(await screen.findByTestId(`${EDITOR}-problem`)).toHaveTextContent(
      word("admin.safety.words.error.reasonHoldsWord"),
    );
    expect(calls(WRITER)).toHaveLength(0);

    fireEvent.change(screen.getByTestId(`${EDITOR}-market`), { target: { value: "ZZ" } });
    fireEvent.change(screen.getByTestId(`${EDITOR}-reason`), {
      target: { value: "  asked by the review team " },
    });
    const before = calls(READER).length;
    fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
    await waitFor(() => expect(calls(WRITER)).toHaveLength(1));
    expect(calls(WRITER)[0]?.[1]).toEqual({
      p_word: CLEANED,
      p_country: "ZZ",
      p_active: true,
      p_reason: "asked by the review team",
    });
    expect(state.guard).toHaveBeenCalledTimes(1);
    expect(await screen.findByTestId("safety-words-notice")).toHaveTextContent(
      word("admin.safety.words.added"),
    );
    expect(calls(READER).length).toBeGreaterThan(before);
    expect(screen.queryByTestId(EDITOR)).toBeNull();
  });

  it("WRD-5 Retire on an active word and Bring back on a retired one each ask the reason and the second factor and send the row's own word uf:A41.4", async () => {
    draw();
    await screen.findByTestId("safety-words");
    expect(screen.queryByTestId(`safety-word-actions-${ACTIVE.id}-more-restore`)).toBeNull();
    const retire = await openRow(ACTIVE.id, "retire");
    fireEvent.click(screen.getByTestId(`${retire}-go`));
    await waitFor(() => expect(calls(WRITER)).toHaveLength(1));
    expect(calls(WRITER)[0]?.[1]).toEqual({
      p_word: ACTIVE.word,
      p_country: null,
      p_active: false,
      p_reason: "asked by the review team",
    });
    expect(await screen.findByTestId("safety-words-notice")).toHaveTextContent(
      word("admin.safety.words.retiredDone"),
    );
    const restore = await openRow(RETIRED.id, "restore");
    fireEvent.click(screen.getByTestId(`${restore}-go`));
    await waitFor(() => expect(calls(WRITER)).toHaveLength(2));
    expect(calls(WRITER)[1]?.[1]).toEqual({
      p_word: RETIRED.word,
      p_country: "ZZ",
      p_active: true,
      p_reason: "asked by the review team",
    });
    expect(await screen.findByTestId("safety-words-notice")).toHaveTextContent(
      word("admin.safety.words.restored"),
    );
    expect(state.guard).toHaveBeenCalledTimes(2);
  });

  for (const [code, key, reread] of [
    ["badValue:word", "admin.safety.words.error.badWord", false],
    ["badValue:reason", "admin.safety.words.error.reasonHoldsWord", false],
    ["unknownMarket", "admin.safety.words.error.unknownMarket", true],
    ["unknownWord", "admin.safety.words.error.unknownWord", true],
    ["nothingChanged", "admin.safety.words.error.nothingChanged", true],
    ["noteRequired", "admin.safety.confirm.reasonRequired", false],
    ["noteTooLong", "admin.safety.confirm.reasonTooLong", false],
  ] as const) {
    it(`WRD-6 ${code} draws its own words, keeps the form and ${reread ? "rereads" : "does not reread"} the list uf:A41.5`, async () => {
      answer(WORDS_ANSWER, () => ({ data: null, error: { message: code, code: "P0D01" } }));
      draw();
      await openAdd();
      const before = calls(READER).length;
      fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
      expect(await screen.findByTestId(`${EDITOR}-problem`)).toHaveTextContent(
        fill(word(key), { max: "500" }),
      );
      expect(screen.getByTestId(`${EDITOR}-word`)).toHaveValue(TYPED);
      expect(screen.getByTestId(`${EDITOR}-go`)).toBeEnabled();
      expect(calls(WRITER)).toHaveLength(1);
      expect(calls(READER).length > before).toBe(reread);
    });
  }

  for (const [code, key] of [
    ["rateLimited", "admin.error.rateLimited"],
    ["permissionDenied", "failure.noAccess"],
    ["notSignedIn", "failure.noAccess"],
    ["accountDeactivated", "failure.noAccess"],
    ["stepUpRequired", "failure.stepUp"],
    ["P0009", "failure.stepUp"],
  ] as const) {
    it(`WRD-7 the shared gate refusal ${code} draws its own next step on Retire and keeps the dialog uf:A41.5`, async () => {
      answer(WORDS_ANSWER, () => ({ data: null, error: { message: code, code: "P0D01" } }));
      draw();
      const prefix = await openRow(ACTIVE.id, "retire");
      fireEvent.click(screen.getByTestId(`${prefix}-go`));
      expect(await screen.findByTestId(`${prefix}-problem`)).toHaveTextContent(word(key));
      expect(screen.getByTestId(prefix)).toBeInTheDocument();
      expect(calls(WRITER)).toHaveLength(1);
    });
  }

  it("WRD-8 a cancelled second factor sends and says nothing; no second factor set up draws the shared hint uf:A41.6", async () => {
    state.guard.mockRejectedValue(new StepUpCancelled());
    draw();
    await openAdd();
    fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
    await waitFor(() => expect(screen.getByTestId(`${EDITOR}-go`)).toBeEnabled());
    expect(screen.getByTestId(`${EDITOR}-word`)).toHaveValue(TYPED);
    expect(screen.queryByTestId(`${EDITOR}-problem`)).toBeNull();
    expect(screen.getByTestId("safety-words-notice")).toBeEmptyDOMElement();
    expect(calls(WRITER)).toHaveLength(0);

    state.guard.mockRejectedValue(new StepUpUnavailable());
    fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
    expect(await screen.findByTestId(`${EDITOR}-problem`)).toHaveTextContent(
      word("mfa.stepUpUnavailableHint"),
    );
    expect(screen.getByTestId(EDITOR)).toBeInTheDocument();
    expect(calls(WRITER)).toHaveLength(0);
  });

  it("WRD-9 no word reaches the console, a toast or a notice: success, a refusal and a failed call name the action only uf:A41.7", async () => {
    const spies = (["log", "info", "warn", "error", "debug"] as const).map((level) =>
      vi.spyOn(console, level).mockImplementation(() => undefined),
    );
    const said = () =>
      spies
        .flatMap((spy) => spy.mock.calls)
        .map((args) => args.map((arg) => errorText(arg)))
        .join(" ");
    try {
      draw();
      await openAdd();
      fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
      const notice = await screen.findByTestId("safety-words-notice");
      expect(notice).toHaveTextContent(word("admin.safety.words.added"));
      expect(notice.textContent).not.toContain(CLEANED);

      answer(WORDS_ANSWER, () => ({
        data: null,
        error: { message: "badValue:word", code: "P0D01" },
      }));
      await openAdd();
      fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
      const refused = await screen.findByTestId(`${EDITOR}-problem`);
      expect(refused.textContent).not.toContain(CLEANED);

      answer(WORDS_ANSWER, () => ({
        data: null,
        error: { message: "rateLimited", code: "P0D01" },
      }));
      fireEvent.click(screen.getByTestId(`${EDITOR}-go`));
      await waitFor(() => expect(calls(WRITER)).toHaveLength(3));
      await waitFor(() => expect(screen.getByTestId(`${EDITOR}-go`)).toBeEnabled());
      expect(screen.getByTestId(`${EDITOR}-problem`).textContent).not.toContain(CLEANED);

      const heard = said();
      for (const held of [CLEANED, TYPED.trim(), ACTIVE.word, RETIRED.word]) {
        expect(heard).not.toContain(held);
      }
      expect(document.querySelector("[data-sonner-toast]")).toBeNull();
      // Test ids name a row by its id, never by its word.
      for (const node of document.querySelectorAll("[data-testid]")) {
        const id = node.getAttribute("data-testid") ?? "";
        expect(id).not.toContain(ACTIVE.word);
        expect(id).not.toContain(RETIRED.word);
      }
    } finally {
      for (const spy of spies) spy.mockRestore();
    }
  });

  it("WRD-10 a viewer without the writer reads the list with the read-only line and no Add, Retire or Bring back; a failed market read draws its line with Retry and keeps All markets uf:A41.8", async () => {
    // Both doors ask one permission today (screening:dials), so the viewer is drawn by the
    // permission reader refusing the writer's door alone.
    state.refused = [WRITER];
    draw();
    await screen.findByTestId("safety-words");
    expect(screen.getByTestId("safety-words-read-only")).toHaveTextContent(
      word("admin.safety.words.readOnly"),
    );
    expect(screen.queryByTestId("safety-words-add")).toBeNull();
    expect(screen.queryAllByTestId(`safety-word-actions-${ACTIVE.id}-more`)).toHaveLength(0);
    expect(screen.queryAllByTestId(`safety-word-actions-${RETIRED.id}-more`)).toHaveLength(0);
    expect(calls(WRITER)).toHaveLength(0);

    state.refused = [];
    let fail = true;
    answer(WORDS_ANSWER, undefined, () =>
      fail
        ? { data: null, error: { message: "rateLimited", code: "P0D01" } }
        : { data: OVERVIEW_ANSWER, error: null },
    );
    cleanup();
    draw();
    await screen.findByTestId("safety-words");
    const line = await screen.findByTestId("safety-words-markets-error");
    fireEvent.click(await screen.findByTestId("safety-words-add"));
    const market = await screen.findByTestId(`${EDITOR}-market`);
    expect(market.querySelectorAll("option")).toHaveLength(1);
    expect(market).toHaveTextContent(word("admin.safety.words.everyMarket"));
    expect(screen.getByTestId(`${EDITOR}-markets-unavailable`)).toHaveTextContent(
      word("admin.safety.policy.marketsUnavailable"),
    );
    fail = false;
    fireEvent.click(line.querySelector("button") ?? line);
    await waitFor(() => expect(market.querySelectorAll("option")).toHaveLength(2));
  });
});
