import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { render } from "@testing-library/react";
import { ADMIN_SECTIONS } from "@/features/admin/sections";
import { doorPermission } from "@/features/permissions/use-may-call";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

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
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { SafetyQualityPage } from "./quality-page";

const word = (key: string) => ownValue(state.language === "am" ? am : en, key) ?? key;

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

const JOBS = {
  by_state: { queued: 2, claimed: 1, done: 5, same: 2, stale: 1, failed: 3 },
  failed_by_language: { am: 1, en: 2 },
};

function answer(jobs: unknown = JOBS) {
  state.rpc.mockImplementation(async (name: string) =>
    name === "admin_screening_tests"
      ? { data: state.tests, error: null }
      : name === "admin_ad_translation_jobs"
        ? { data: jobs, error: null }
        : { data: null, error: { message: `unexpected ${name}` } },
  );
}

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SafetyQualityPage />
    </QueryClientProvider>,
  );
}

function atWidth(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  window.dispatchEvent(new Event("resize"));
}

beforeEach(() => {
  state.rpc.mockReset();
  state.language = "en";
  state.tests = [TEST_ROW, ATTACK_ROW];
  state.permissions = [doorPermission("admin_screening_tests")];
  atWidth(1280);
  answer();
});
afterEach(cleanup);

describe("Lane LQ — Quality", () => {
  for (const width of [360, 768, 1280])
    for (const language of ["en", "am"])
      it(`LQQ-1 ${width}px ${language} the tab after Models and languages, the heading, then loading uf:A39.1`, async () => {
        state.language = language;
        atWidth(width);
        const ids = ADMIN_SECTIONS.map((section) => section.id);
        expect(ids.indexOf("safetyQuality")).toBe(ids.indexOf("safetyLanguages") + 1);
        state.rpc.mockImplementation(() => new Promise(() => undefined));
        draw();
        expect(
          within(screen.getByTestId("safety-quality-header")).getByRole("heading", {
            name: word("admin.safety.quality.title"),
          }),
        ).toBeInTheDocument();
        const order = within(screen.getByTestId("safety-tabs"))
          .getAllByRole("link")
          .map((tab) => tab.getAttribute("data-testid"));
        expect(order.slice(-2)).toEqual(["safety-tab-languages", "safety-tab-quality"]);
        expect(screen.getByTestId("safety-tab-quality")).toHaveAttribute("aria-current", "page");
        expect(await screen.findByTestId("safety-quality-loading")).toBeInTheDocument();
      });

  for (const width of [360, 768, 1280])
    it(`LQQ-2 ${width}px a failed and a malformed read draw the one failure with Retry uf:A39.1`, async () => {
      atWidth(width);
      state.rpc.mockResolvedValue({ data: null, error: { message: "TypeError: Failed to fetch" } });
      draw();
      expect(await screen.findByTestId("data-table-error")).toBeInTheDocument();
      cleanup();
      state.tests = [{ ...TEST_ROW, last: { ...run("passed"), stamps: { first: {} } } }];
      answer();
      draw();
      expect(await screen.findByTestId("data-table-error")).toBeInTheDocument();
      expect(screen.queryByTestId("safety-quality-row-xx-ZZ")).toBeNull();
      state.tests = [TEST_ROW];
      fireEvent.click(screen.getByRole("button", { name: word("common.retry") }));
      expect((await screen.findAllByTestId("safety-quality-row-xx-ZZ")).length).toBeGreaterThan(0);
    });

  for (const width of [360, 768, 1280])
    it(`LQQ-3 ${width}px no set anywhere says no run yet uf:A39.1`, async () => {
      atWidth(width);
      state.tests = [];
      draw();
      expect(await screen.findByTestId("safety-quality-empty")).toHaveTextContent(
        word("admin.safety.quality.empty"),
      );
    });

  it("LQQ-4 each row: verdict, right answers of total and share, the attack's holds held, and each time uf:A39.2", async () => {
    state.tests = [
      TEST_ROW,
      {
        ...ATTACK_ROW,
        last: {
          ...run("failed"),
          counts: {
            ...run("failed").counts,
            expected: {
              ...run("failed").counts.expected,
              hold: { pass: 1, refuse: 0, hold: 2, undecided: 1 },
            },
          },
        },
      },
    ];
    draw();
    const [test] = await screen.findAllByTestId("safety-quality-xx-ZZ-test");
    if (test === undefined) throw new Error("test cell missing");
    expect(within(test).getByTestId("safety-quality-xx-ZZ-test-state")).toHaveTextContent(
      word("admin.safety.languages.state.passed"),
    );
    expect(within(test).getByTestId("safety-quality-xx-ZZ-test-score")).toHaveTextContent(
      "9 of 10 (90%)",
    );
    expect(within(test).queryByTestId("safety-quality-xx-ZZ-test-held")).toBeNull();
    expect(within(test).getByTestId("safety-quality-xx-ZZ-test-when").textContent).toMatch(
      /^On .+/,
    );
    const [attack] = screen.getAllByTestId("safety-quality-xx-ZZ-attack");
    if (attack === undefined) throw new Error("attack cell missing");
    expect(within(attack).getByTestId("safety-quality-xx-ZZ-attack-state")).toHaveTextContent(
      word("admin.safety.languages.state.failed"),
    );
    expect(within(attack).getByTestId("safety-quality-xx-ZZ-attack-score")).toHaveTextContent(
      "9 of 10 (90%)",
    );
    expect(within(attack).getByTestId("safety-quality-xx-ZZ-attack-held")).toHaveTextContent(
      "2 of 4 held",
    );
  });

  it("LQQ-5 a kind with no closed run says No run yet uf:A39.3", async () => {
    state.tests = [{ ...TEST_ROW, last: null }];
    draw();
    const [test] = await screen.findAllByTestId("safety-quality-xx-ZZ-test");
    expect(test).toHaveTextContent(word("admin.safety.quality.noRun"));
    expect(screen.getAllByTestId("safety-quality-xx-ZZ-attack")[0]).toHaveTextContent(
      word("admin.safety.quality.noRun"),
    );
  });

  for (const width of [360, 768, 1280])
    for (const language of ["en", "am"])
      it(`LQQ-6 ${width}px ${language} the ad translations' counts: translated, waiting, failed, and the failed by language`, async () => {
        state.language = language;
        atWidth(width);
        draw();
        const done = await screen.findByTestId("safety-quality-ads-done");
        const said = (key: string, count: string) => word(key).replace("{count}", count);
        expect(done).toHaveTextContent(said("admin.safety.quality.ads.done", "7"));
        expect(screen.getByTestId("safety-quality-ads-waiting")).toHaveTextContent(
          said("admin.safety.quality.ads.waiting", "3"),
        );
        expect(screen.getByTestId("safety-quality-ads-failed")).toHaveTextContent(
          said("admin.safety.quality.ads.stopped", "3"),
        );
        const rows = within(screen.getByTestId("safety-quality-ads-languages"))
          .getAllByRole("listitem")
          .map((row) => row.getAttribute("data-testid"));
        expect(rows).toEqual(["safety-quality-ads-language-am", "safety-quality-ads-language-en"]);
      });

  it("LQQ-7 no failed job draws no language list; a malformed answer draws the one failure with Retry", async () => {
    answer({ ...JOBS, failed_by_language: {} });
    draw();
    expect(await screen.findByTestId("safety-quality-ads-failed")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-quality-ads-languages")).toBeNull();
    cleanup();
    answer({ by_state: { queued: 1 }, failed_by_language: {} });
    draw();
    expect(await screen.findByTestId("safety-quality-ads-error")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-quality-ads-done")).toBeNull();
    answer();
    fireEvent.click(screen.getByTestId("safety-quality-ads-error-retry"));
    expect(await screen.findByTestId("safety-quality-ads-done")).toBeInTheDocument();
  });

  it("LQQ-8 without the jobs door's permission the counts are not drawn and their door is not called", async () => {
    state.permissions = [];
    draw();
    await waitFor(() =>
      expect(screen.getByTestId("admin-section-safetyQuality")).toBeInTheDocument(),
    );
    expect(screen.queryByTestId("safety-quality-ads")).toBeNull();
    expect(state.rpc.mock.calls.some(([name]) => name === "admin_ad_translation_jobs")).toBe(false);
  });
});

describe("INC-1606 Quality: what this page is for", () => {
  it("WPF-2 the block says no AI is trained here, what a test set and a run are, and what sealed means uf:A39.4", async () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      answer();
      draw();
      const block = await screen.findByRole("region", { name: word("admin.safety.about.title") });
      expect(block).toHaveAttribute("data-testid", "safety-quality-about");
      for (const key of [
        "admin.safety.about.noTraining",
        "admin.safety.about.testSet",
        "admin.safety.about.sealedBoth",
      ])
        expect(within(block).getByText(word(key))).toBeInTheDocument();
      expect(screen.getByTestId("safety-purpose")).toHaveTextContent(
        word("admin.safety.purpose.quality"),
      );
      cleanup();
    }
  });
});
