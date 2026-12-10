import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import {
  StepUpCancelled,
  StepUpUnavailable,
  stepUpAbortKey,
} from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { OVERVIEW_ANSWER } from "./overview-answer.fixture";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  language: "en",
  tests: [] as unknown[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    publicLanguages: [],
  }),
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
vi.mock("@/features/admin/translations/use-translations", () => ({
  useLanguages: () => ({ data: [{ code: "xx", nameEn: "Scratch" }] }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { SafetyLanguagesPage } from "./languages-page";

const word = (key: string) => ownValue(state.language === "am" ? am : en, key) ?? key;
const WRITERS = [
  "admin_add_screening_test_items",
  "admin_seal_screening_test_set",
  "admin_start_screening_test",
] as const;

/** Harmless scratch rows; the reader answers counts only, never an item. */
const run = (state: "passed" | "failed") => ({
  state,
  finished_at: "2026-12-01T10:00:00Z",
  rules_version: "r1+p1",
  counts: {
    expected: {
      pass: { pass: 3, refuse: 1, hold: 0, undecided: 0 },
      refuse: { pass: 0, refuse: 4, hold: 0, undecided: 0 },
      hold: { pass: 0, refuse: 0, hold: 2, undecided: 0 },
    },
    first_calls: 10,
    second_calls: 2,
    ms_middle: 100,
    ms_slowest_20th: 200,
    cost_per_1000_microusd: 5,
    undecided: 0,
    total: 10,
  },
  stamps: { first: { model: "model-a", model_version: "v1" }, second: { model: "model-b" } },
});
const TEST_ROW = {
  language: "xx",
  country: "ZZ",
  kind: "test",
  active: {
    set: "s1",
    items: 9,
    sealed_at: "2026-11-30T10:00:00Z",
    counts: { pass: 3, refuse: 4, hold: 2 },
  },
  draft: { set: "s2", items: 2 },
  requested: true,
  running: null,
  last: run("passed"),
  proven: true,
};
const ATTACK_ROW = {
  ...TEST_ROW,
  kind: "attack",
  draft: null,
  requested: false,
  running: { done: 3, total: 9 },
  last: run("failed"),
  proven: null,
};

function answer(write?: (name: string, args: unknown) => unknown) {
  state.rpc.mockImplementation(async (name: string, args: unknown) => {
    if (name === "admin_screening_tests") return { data: state.tests, error: null };
    if (name === "admin_screening_overview") return { data: OVERVIEW_ANSWER, error: null };
    if (write !== undefined) return write(name, args);
    return { data: { ok: true, set: "s1", items: 2 }, error: null };
  });
}

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SafetyLanguagesPage />
    </QueryClientProvider>,
  );
}

function atWidth(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  window.dispatchEvent(new Event("resize"));
}

const calls = (name: string) => state.rpc.mock.calls.filter(([called]) => called === name);
const sent = () =>
  calls("admin_add_screening_test_items").map(
    ([, args]) => args as { p_items: unknown[]; p_restart: boolean },
  );

/** Harmless placeholder items, built here; never a real test item. */
const items = (count: number) =>
  Array.from({ length: count }, (_, n) => ({
    material: { title: `scratch ${n + 1}` },
    expected: "pass",
    family: "scratch",
  }));

async function openBring() {
  const [more] = await screen.findAllByTestId("safety-languages-actions-xx-ZZ-more");
  if (more === undefined) throw new Error("row menu missing");
  more.focus();
  fireEvent.keyDown(more, { key: "Enter", code: "Enter" });
  fireEvent.click(await screen.findByTestId("safety-languages-actions-xx-ZZ-more-bring-test"));
  return screen.findByTestId("safety-test-file");
}

async function pick(text: string) {
  const input = await screen.findByTestId("safety-test-file-input");
  Object.defineProperty(input, "files", {
    configurable: true,
    value: [{ name: "set.json", text: async () => text }],
  });
  fireEvent.change(input);
}

function go() {
  fireEvent.change(screen.getByTestId("safety-test-file-reason"), {
    target: { value: "scratch reason" },
  });
  fireEvent.click(screen.getByTestId("safety-test-file-go"));
}

/** The door's answer: the draft's count after the call, as the reader then answers it. */
function door(plan: (index: number, args: { p_items: unknown[]; p_restart: boolean }) => unknown) {
  let index = 0;
  let draft = 2;
  answer((name, args) => {
    if (name !== "admin_add_screening_test_items")
      return { data: { ok: true, set: "s1" }, error: null };
    const call = args as { p_items: unknown[]; p_restart: boolean };
    const result = plan(index, call);
    index += 1;
    if (result !== undefined) return result;
    draft = (call.p_restart ? 0 : draft) + call.p_items.length;
    state.tests = [{ ...TEST_ROW, draft: { set: "s2", items: draft } }, ATTACK_ROW];
    return { data: { ok: true, set: "s2", items: draft }, error: null };
  });
}

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.language = "en";
  state.tests = [TEST_ROW, ATTACK_ROW];
  state.permissions = [
    doorPermission("admin_screening_tests"),
    doorPermission("admin_add_screening_test_items"),
  ];
  atWidth(1280);
  door(() => undefined);
});
afterEach(cleanup);

describe("Lane LQ — the test set's file step", () => {
  for (const width of [360, 768, 1280]) {
    it(`LQF-1 ${width}px a file that is not a JSON array is refused before any call uf:A38.5`, async () => {
      atWidth(width);
      draw();
      await openBring();
      await pick("not json");
      expect(await screen.findByTestId("safety-test-file-refusal")).toHaveTextContent(
        word("admin.safety.testFile.error.badFile"),
      );
      await pick(JSON.stringify({ items: items(1) }));
      expect(await screen.findByTestId("safety-test-file-refusal")).toHaveTextContent(
        word("admin.safety.testFile.error.badFile"),
      );
      go();
      expect(await screen.findByTestId("safety-test-file-problem")).toHaveTextContent(
        word("admin.safety.testFile.needFile"),
      );
      expect(sent()).toHaveLength(0);
    });

    it(`LQF-2 ${width}px a file with no item is refused before any call uf:A38.5`, async () => {
      atWidth(width);
      draw();
      await openBring();
      await pick("[]");
      expect(await screen.findByTestId("safety-test-file-refusal")).toHaveTextContent(
        word("admin.safety.testFile.error.empty"),
      );
      expect(sent()).toHaveLength(0);
    });

    it(`LQF-3 ${width}px a file over the draft's limit is refused before any call uf:A38.5`, async () => {
      atWidth(width);
      draw();
      await openBring();
      await pick(JSON.stringify(items(2001)));
      expect(await screen.findByTestId("safety-test-file-refusal")).toHaveTextContent(
        "A draft holds at most 2,000 items.",
      );
      expect(sent()).toHaveLength(0);
    });

    it(`LQF-4 ${width}px an item without material, expected and family is refused by its place uf:A38.5`, async () => {
      atWidth(width);
      draw();
      await openBring();
      await pick(JSON.stringify([...items(2), { material: {}, expected: "pass" }]));
      expect(await screen.findByTestId("safety-test-file-refusal")).toHaveTextContent(
        "Item 3 needs material, expected and family.",
      );
      expect(sent()).toHaveLength(0);
    });
  }

  it("LQF-5 the confirmation names the language, market, kind, count and whether the draft is emptied uf:A38.6", async () => {
    draw();
    await openBring();
    await pick(JSON.stringify(items(3)));
    const summary = await screen.findByTestId("safety-test-file-summary");
    expect(summary.textContent).toMatch(/^3 items into the Test draft of .+ in .+\.$/);
    expect(screen.getByTestId("safety-test-file-restart-said")).toHaveTextContent(
      word("admin.safety.testFile.restartOff"),
    );
    fireEvent.click(screen.getByTestId("safety-test-file-restart"));
    expect(screen.getByTestId("safety-test-file-restart-said")).toHaveTextContent(
      word("admin.safety.testFile.restartOn"),
    );
    expect(sent()).toHaveLength(0);
  });

  it("LQF-6 the items go in calls of fifty, in order, restart on the first alone, with progress uf:A38.6", async () => {
    let release: (value: unknown) => void = () => undefined;
    door((index, call) => {
      if (index !== 1) return undefined;
      return new Promise((resolve) => {
        release = () => resolve({ data: { ok: true, set: "s2", items: 100 }, error: null });
      }).then((value) => {
        void call;
        return value;
      });
    });
    draw();
    await openBring();
    const file = items(120);
    await pick(JSON.stringify(file));
    fireEvent.click(await screen.findByTestId("safety-test-file-restart"));
    go();
    expect(await screen.findByTestId("safety-test-file-progress")).toHaveTextContent(
      "Sending 50 of 120",
    );
    release(undefined);
    expect(await screen.findByTestId("safety-test-file-result")).toHaveTextContent(
      /^The draft holds \d+ items\.$/,
    );
    expect(sent().map((call) => call.p_items.length)).toEqual([50, 50, 20]);
    expect(sent().map((call) => call.p_restart)).toEqual([true, false, false]);
    expect(sent().flatMap((call) => call.p_items)).toEqual(file);
    expect(state.guard).toHaveBeenCalledTimes(3);
  });

  it("LQF-7 a refused call names the file's item and its reason, the draft's count, and offers Start again uf:A38.7", async () => {
    door((index) =>
      index === 1 ? { data: null, error: { message: "badValue:item:3" } } : undefined,
    );
    draw();
    await openBring();
    await pick(JSON.stringify(items(120)));
    go();
    expect(await screen.findByTestId("safety-test-file-result")).toHaveTextContent(
      "Stopped at item 53: Item 53 was refused: check its material, expected and family. The draft holds 52 items.",
    );
    expect(screen.queryByTestId("safety-test-file-go-on")).toBeNull();
    expect(sent()).toHaveLength(2);
    fireEvent.click(screen.getByTestId("safety-test-file-start-again"));
    expect(await screen.findByTestId("safety-test-file-restart")).toBeChecked();
    expect(sent()).toHaveLength(2);
  });

  it("LQF-8 a failed call rereads the draft and Go on sends from the draft's count, never an item twice uf:A38.7", async () => {
    door((index) =>
      index === 1 ? { data: null, error: { message: "TypeError: Failed to fetch" } } : undefined,
    );
    draw();
    await openBring();
    const file = items(120);
    await pick(JSON.stringify(file));
    go();
    expect(await screen.findByTestId("safety-test-file-result")).toHaveTextContent(
      "The items could not be sent. The draft holds 52 items.",
    );
    const before = calls("admin_screening_tests").length;
    expect(before).toBeGreaterThan(1);
    fireEvent.click(screen.getByTestId("safety-test-file-go-on"));
    await waitFor(() =>
      expect(screen.getByTestId("safety-test-file-result")).toHaveTextContent(
        "The draft holds 122 items.",
      ),
    );
    const resent = sent().slice(2);
    expect(resent.map((call) => call.p_restart)).toEqual([false, false]);
    expect(resent.flatMap((call) => call.p_items)).toEqual(file.slice(50));
  });

  it("LQF-9 a cancelled second factor sends nothing and says nothing uf:A38.8", async () => {
    state.guard.mockRejectedValue(new StepUpCancelled());
    draw();
    await openBring();
    await pick(JSON.stringify(items(3)));
    go();
    await waitFor(() => expect(state.guard).toHaveBeenCalled());
    expect(sent()).toHaveLength(0);
    expect(screen.queryByTestId("safety-test-file-problem")?.textContent ?? "").toBe("");
    expect(screen.queryByTestId("safety-test-file-result")).toBeNull();
  });

  it("LQF-10 no second factor set up draws the shared hint and sends nothing uf:A38.8", async () => {
    const hint = stepUpAbortKey(new StepUpUnavailable());
    if (hint === null || hint === undefined) throw new Error("no hint");
    state.guard.mockRejectedValue(new StepUpUnavailable());
    draw();
    await openBring();
    await pick(JSON.stringify(items(3)));
    go();
    expect(await screen.findByTestId("safety-test-file-problem")).toHaveTextContent(word(hint));
    expect(sent()).toHaveLength(0);
  });
});
