import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { ADMIN_SECTIONS } from "@/features/admin/sections";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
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
  job: null as unknown,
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
    if (name === "admin_job_health") return { data: state.job, error: null };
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

async function openAct(key: string) {
  const [more] = await screen.findAllByTestId("safety-languages-actions-xx-ZZ-more");
  if (more === undefined) throw new Error("row menu missing");
  more.focus();
  fireEvent.keyDown(more, { key: "Enter", code: "Enter" });
  fireEvent.click(await screen.findByTestId(`safety-languages-actions-xx-ZZ-more-${key}`));
}

async function confirmWith(prefix: string) {
  fireEvent.change(await screen.findByTestId(`${prefix}-reason`), {
    target: { value: "scratch reason" },
  });
  fireEvent.click(screen.getByTestId(`${prefix}-go`));
}

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.language = "en";
  state.tests = [TEST_ROW, ATTACK_ROW];
  state.job = null;
  state.permissions = [
    doorPermission("admin_screening_tests"),
    doorPermission("admin_screening_overview"),
    doorPermission("admin_list_languages"),
    doorPermission("admin_ai_features"),
    ...WRITERS.map((door) => doorPermission(door)),
  ];
  atWidth(1280);
  answer();
});
afterEach(cleanup);

describe("Lane LQ — Models and languages", () => {
  for (const width of [360, 768, 1280])
    for (const language of ["en", "am"])
      it(`LQ-1 ${width}px ${language} the tab and section after Policy, the heading, then loading uf:A38.1`, async () => {
        state.language = language;
        atWidth(width);
        const ids = ADMIN_SECTIONS.map((section) => section.id);
        // Lane LWORDS: Words sits between Policy and this page.
        expect(ids.slice(ids.indexOf("safetyPolicy"), ids.indexOf("safetyPolicy") + 4)).toEqual([
          "safetyPolicy",
          "safetyWords",
          "safetyLanguages",
          "safetyQuality",
        ]);
        state.rpc.mockImplementation((name: string) =>
          name === "admin_screening_tests"
            ? new Promise(() => undefined)
            : Promise.resolve({ data: null, error: null }),
        );
        draw();
        expect(
          within(screen.getByTestId("safety-languages-header")).getByRole("heading", {
            name: word("admin.safety.languages.title"),
          }),
        ).toBeInTheDocument();
        const tabs = within(screen.getByTestId("safety-tabs")).getAllByRole("link");
        const order = tabs.map((tab) => tab.getAttribute("data-testid"));
        expect(order.indexOf("safety-tab-languages")).toBe(order.indexOf("safety-tab-policy") + 1);
        expect(order.indexOf("safety-tab-quality")).toBe(order.indexOf("safety-tab-languages") + 1);
        expect(screen.getByTestId("safety-tab-languages")).toHaveAttribute("aria-current", "page");
        expect(await screen.findByTestId("safety-languages-loading")).toBeInTheDocument();
      });

  for (const width of [360, 768, 1280])
    it(`LQ-2 ${width}px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1`, async () => {
      atWidth(width);
      state.rpc.mockImplementation(async (name: string) =>
        name === "admin_screening_tests"
          ? { data: null, error: { message: "TypeError: Failed to fetch" } }
          : { data: OVERVIEW_ANSWER, error: null },
      );
      draw();
      expect(await screen.findByTestId("data-table-error")).toBeInTheDocument();
      cleanup();
      state.tests = [{ ...TEST_ROW, active: { ...TEST_ROW.active, items: "9" } }];
      answer();
      draw();
      expect(await screen.findByTestId("data-table-error")).toBeInTheDocument();
      expect(screen.queryByTestId("safety-languages-row-xx-ZZ")).toBeNull();
      state.tests = [TEST_ROW];
      fireEvent.click(screen.getByRole("button", { name: word("common.retry") }));
      expect((await screen.findAllByTestId("safety-languages-row-xx-ZZ")).length).toBeGreaterThan(
        0,
      );
    });

  for (const width of [360, 768, 1280])
    it(`LQ-3 ${width}px no set anywhere says so beside the start control uf:A38.1`, async () => {
      atWidth(width);
      state.tests = [];
      draw();
      expect(await screen.findByTestId("safety-languages-empty")).toHaveTextContent(
        word("admin.safety.languages.empty"),
      );
      expect(screen.getByTestId("safety-languages-start")).toBeInTheDocument();
    });

  it("LQ-4 a row says proven with its meaning, sizes, counts, draft, a run asked for, progress, each run and judge uf:A38.2", async () => {
    draw();
    const [test] = await screen.findAllByTestId("safety-languages-xx-ZZ-test");
    if (test === undefined) throw new Error("test cell missing");
    expect(within(test).getByTestId("safety-languages-xx-ZZ-test-proven")).toHaveTextContent(
      word("admin.safety.languages.proven"),
    );
    expect(test).toHaveTextContent(word("admin.safety.languages.provenBoth"));
    expect(within(test).getByTestId("safety-languages-xx-ZZ-test-active")).toHaveTextContent(
      "9 sealed: 3 pass, 4 refuse, 2 hold",
    );
    expect(within(test).getByTestId("safety-languages-xx-ZZ-test-draft")).toHaveTextContent(
      "Draft: 2",
    );
    expect(within(test).getByTestId("safety-languages-xx-ZZ-test-requested")).toHaveTextContent(
      word("admin.safety.languages.requested"),
    );
    expect(within(test).getByTestId("safety-languages-xx-ZZ-test-last")).toHaveTextContent(
      /^Passed on .+ 9 of 10 \(90%\)$/,
    );
    expect(within(test).getByTestId("safety-languages-xx-ZZ-test-judges")).toHaveTextContent(
      "Judges: model-a v1, model-b",
    );
    const [attack] = screen.getAllByTestId("safety-languages-xx-ZZ-attack");
    if (attack === undefined) throw new Error("attack cell missing");
    expect(within(attack).queryByTestId("safety-languages-xx-ZZ-attack-proven")).toBeNull();
    expect(within(attack).getByTestId("safety-languages-xx-ZZ-attack-running")).toHaveTextContent(
      "Running: 3 of 9",
    );
    expect(within(attack).getByTestId("safety-languages-xx-ZZ-attack-last")).toHaveTextContent(
      /^Failed on /,
    );
    cleanup();
    state.tests = [
      { ...TEST_ROW, proven: false, active: null, draft: null, requested: false, last: null },
    ];
    draw();
    const [bare] = await screen.findAllByTestId("safety-languages-xx-ZZ-test");
    expect(bare).toHaveTextContent(word("admin.safety.languages.notProven"));
    expect(bare).toHaveTextContent(word("admin.safety.languages.notProven.noTest"));
    expect(bare).toHaveTextContent(word("admin.safety.languages.noActive"));
    expect(screen.getAllByTestId("safety-languages-xx-ZZ-attack")[0]).toHaveTextContent(
      word("admin.safety.languages.noSet"),
    );
  });

  it("LQ-5 a viewer without the policy sees the rows and the read-only line, no start, add, seal or run uf:A38.3", async () => {
    state.permissions = [
      doorPermission("admin_screening_tests"),
      doorPermission("admin_list_languages"),
    ];
    draw();
    expect((await screen.findAllByTestId("safety-languages-row-xx-ZZ")).length).toBeGreaterThan(0);
    expect(screen.getByTestId("safety-languages-read-only")).toHaveTextContent(
      word("admin.safety.languages.readOnly"),
    );
    expect(screen.queryByTestId("safety-languages-start")).toBeNull();
    expect(screen.queryByTestId("safety-languages-actions-xx-ZZ-more")).toBeNull();
    expect(WRITERS.flatMap((door) => calls(door))).toHaveLength(0);
  });

  it("LQ-6 Start a set shows only with the languages list and the add door, and opens language, market and kind uf:A38.4", async () => {
    state.permissions = state.permissions.filter(
      (p) => p !== doorPermission("admin_list_languages"),
    );
    const { unmount } = draw();
    expect((await screen.findAllByTestId("safety-languages-row-xx-ZZ")).length).toBeGreaterThan(0);
    expect(screen.queryByTestId("safety-languages-start")).toBeNull();
    unmount();
    state.permissions = [
      doorPermission("admin_screening_tests"),
      doorPermission("admin_list_languages"),
      doorPermission("admin_screening_overview"),
      doorPermission("admin_add_screening_test_items"),
    ];
    draw();
    fireEvent.click(await screen.findByTestId("safety-languages-start"));
    expect(await screen.findByTestId("safety-test-file-language")).toHaveValue("xx");
    await waitFor(() => expect(screen.getByTestId("safety-test-file-market")).toHaveValue("ZZ"));
    expect(screen.getByTestId("safety-test-file-kind")).toHaveValue("test");
    expect(screen.getByTestId("safety-test-file-pick")).toBeInTheDocument();
  });

  it("LQ-7 Seal through the reason and the guard rereads the list and says so uf:A38.9", async () => {
    draw();
    await openAct("seal-test");
    const before = calls("admin_screening_tests").length;
    await confirmWith("safety-languages-seal");
    await waitFor(() => expect(calls("admin_seal_screening_test_set")).toHaveLength(1));
    expect(calls("admin_seal_screening_test_set")[0]?.[1]).toEqual({
      p_lang: "xx",
      p_country: "ZZ",
      p_kind: "test",
      p_reason: "scratch reason",
    });
    expect(state.guard).toHaveBeenCalled();
    expect(await screen.findByTestId("safety-languages-notice")).toHaveTextContent(
      word("admin.safety.languages.sealed"),
    );
    expect(calls("admin_screening_tests").length).toBeGreaterThan(before);
  });

  for (const [kind, code, key] of [
    ["test", "noDraft", "admin.safety.tests.error.noDraft"],
    ["test", "emptySet", "admin.safety.tests.error.emptySetTest"],
    ["attack", "emptySet", "admin.safety.tests.error.emptySetAttack"],
  ] as const)
    it(`LQ-8 Seal ${kind} refused ${code} draws its own words and keeps the dialog uf:A38.9`, async () => {
      answer(() => ({ data: null, error: { message: code } }));
      draw();
      await openAct(`seal-${kind}`);
      await confirmWith("safety-languages-seal");
      expect(await screen.findByTestId("safety-languages-seal-problem")).toHaveTextContent(
        word(key),
      );
    });

  it("LQ-9 Ask for a run says the job opens it within a minute uf:A38.10", async () => {
    draw();
    await openAct("run-attack");
    await confirmWith("safety-languages-run");
    await waitFor(() => expect(calls("admin_start_screening_test")).toHaveLength(1));
    expect(calls("admin_start_screening_test")[0]?.[1]).toMatchObject({ p_kind: "attack" });
    expect(await screen.findByTestId("safety-languages-notice")).toHaveTextContent(
      word("admin.safety.languages.runAsked"),
    );
  });

  for (const [code, key] of [
    ["noActiveSet", "admin.safety.tests.error.noActiveSet"],
    ["runOpen", "admin.safety.tests.error.runOpen"],
    ["passMarkUnsealed", "admin.safety.tests.error.passMarkUnsealed"],
    ["featureOff", "admin.safety.tests.error.featureOff"],
    ["unknownMarket", "admin.safety.tests.error.unknownMarket"],
    ["badValue:kind", "admin.safety.tests.error.badValue"],
    ["noteTooLong", "admin.safety.confirm.reasonTooLong"],
    ["permissionDenied", "failure.noAccess"],
    ["rateLimited", "admin.error.rateLimited"],
  ] as const)
    it(`LQ-10 a run refused ${code} draws its own words and its next step uf:A38.10`, async () => {
      answer(() => ({ data: null, error: { message: code } }));
      draw();
      await openAct("run-test");
      await confirmWith("safety-languages-run");
      const problem = await screen.findByTestId("safety-languages-run-problem");
      expect(problem.textContent).toContain(word(key).split("{")[0]?.trim() ?? "");
      if (code === "passMarkUnsealed")
        expect(screen.getByTestId("safety-languages-run-dials")).toHaveAttribute(
          "href",
          "/admin/safety/dials",
        );
      else expect(screen.queryByTestId("safety-languages-run-dials")).toBeNull();
      if (code === "featureOff")
        expect(screen.getByTestId("safety-languages-run-ai")).toHaveAttribute("href", "/admin/ai");
      else expect(screen.queryByTestId("safety-languages-run-ai")).toBeNull();
      if (code !== "featureOff") return;
      // Without the AI page's reader: the same words, and no link.
      cleanup();
      state.permissions = [
        doorPermission("admin_screening_tests"),
        ...WRITERS.map((door) => doorPermission(door)),
      ];
      expect(state.permissions).not.toContain(doorPermission("admin_ai_features"));
      draw();
      await openAct("run-test");
      await confirmWith("safety-languages-run");
      expect(await screen.findByTestId("safety-languages-run-problem")).toHaveTextContent(
        word("admin.safety.tests.error.featureOff"),
      );
      expect(screen.queryByTestId("safety-languages-run-ai")).toBeNull();
    });

  it("LQ-11 a cancelled second factor on a run sends nothing and says nothing uf:A38.10", async () => {
    state.guard.mockRejectedValue(new StepUpCancelled());
    draw();
    await openAct("run-test");
    await confirmWith("safety-languages-run");
    await waitFor(() => expect(state.guard).toHaveBeenCalled());
    expect(calls("admin_start_screening_test")).toHaveLength(0);
    expect(screen.queryByTestId("safety-languages-run-problem")?.textContent ?? "").toBe("");
    expect(screen.getByTestId("safety-languages-run")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-languages-notice")?.textContent ?? "").toBe("");
  });
});

describe("INC-1606 Models and languages: what this page is for", () => {
  it("WPF-1 the block says no AI is trained here, what a test set and a run are, and what sealed means uf:A38.11", async () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      answer();
      draw();
      const block = await screen.findByRole("region", { name: word("admin.safety.about.title") });
      expect(block).toHaveAttribute("data-testid", "safety-languages-about");
      for (const key of [
        "admin.safety.about.noTraining",
        "admin.safety.about.testSet",
        "admin.safety.about.sealedBoth",
      ])
        expect(within(block).getByText(word(key))).toBeInTheDocument();
      expect(screen.getByTestId("safety-purpose")).toHaveTextContent(
        word("admin.safety.purpose.languages"),
      );
      cleanup();
    }
  });
});

/** The one-job door's answer in its own shape (`admin_job_health`), for the test-run job. */
const JOB = "screening-test-run";
/**
 * The admin area's own permission (ADMIN_PANEL_PERMISSION, src/features/permissions/service.ts:21),
 * written out: the browse-path guard (BPG-4) lets no file outside its list import that module.
 */
const ADMIN_PANEL_PERMISSION = "admin_panel:access";
const jobAnswer = (outcome: string, paused: unknown = null) => ({
  job: JOB,
  dispatched_unclaimed: false,
  paused,
  last: {
    outcome,
    started_at: "2026-12-14T19:29:00Z",
    finished_at: "2026-12-14T19:29:05Z",
  },
});

describe("INC-1627 Models and languages: a run held by its job is said", () => {
  beforeEach(() => {
    state.permissions = [...state.permissions, doorPermission("admin_job_health")];
  });

  it("LJH-1 while a run is running the test-run job's line draws above the table with its last run, and no link when it is not held uf:A38.12", async () => {
    state.job = jobAnswer("ok");
    draw();
    const holder = await screen.findByTestId("safety-languages-job");
    const line = await within(holder).findByTestId("admin-job-line");
    expect(line).toHaveAttribute("data-state", "lastRun");
    expect(line).toHaveTextContent(word("admin.safety.languages.job.title"));
    expect(line).toHaveTextContent(word("admin.screening.job.outcome.ok"));
    expect(screen.queryByTestId("safety-languages-job-next")).toBeNull();
    expect(calls("admin_job_health")[0]?.[1]).toEqual({ p_job: JOB });
    const table = screen.getByRole("table");
    expect(holder.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
  });

  for (const [name, outcome, paused, words] of [
    ["over the day budget", "budget_spent", null, "admin.screening.job.outcome.budget_spent"],
    ["switched off", "switch_off", null, "admin.screening.job.outcome.switch_off"],
    ["a paused run", "paused", null, "admin.screening.job.outcome.paused"],
    [
      "paused by the provider",
      "ok",
      { reason: "credits", since: "2026-12-14T19:00:00Z" },
      "admin.screening.job.pause.credits",
    ],
  ] as const)
    it(`LJH-2 a job held ${name} says so in its words, with the link to AI features uf:A38.12`, async () => {
      state.job = jobAnswer(outcome, paused);
      draw();
      const line = await screen.findByTestId("admin-job-line");
      expect(line).toHaveTextContent(word(words));
      const next = within(line).getByTestId("safety-languages-job-next");
      expect(next).toHaveAttribute("href", "/admin/ai");
      expect(next).toHaveTextContent(word("admin.safety.languages.job.next"));
      expect(next.className).toContain("min-h-11");
    });

  it("LJH-3 a paused job offers Resume only to a person who may call admin_job_resume; resumed says so, notPaused says so and rereads the line uf:A38.13", async () => {
    state.job = jobAnswer("ok", { reason: "rate_limit", since: "2026-12-14T19:00:00Z" });
    draw();
    await screen.findByTestId("admin-job-line");
    expect(screen.queryByTestId("admin-job-resume")).toBeNull();
    cleanup();

    state.permissions = [...state.permissions, doorPermission("admin_job_resume")];
    answer((name) =>
      name === "admin_job_resume"
        ? { data: { ok: true }, error: null }
        : { data: null, error: { message: `unexpected ${name}` } },
    );
    draw();
    fireEvent.click(await screen.findByTestId("admin-job-resume"));
    await waitFor(() => expect(calls("admin_job_resume")).toHaveLength(1));
    expect(calls("admin_job_resume")[0]?.[1]).toEqual({ p_job: JOB });
    expect(state.guard).toHaveBeenCalledTimes(1);
    expect(await screen.findByTestId("safety-languages-notice")).toHaveTextContent(
      word("admin.safety.languages.job.resumed"),
    );
    cleanup();

    state.rpc.mockClear();
    answer((name) =>
      name === "admin_job_resume"
        ? { data: { ok: false, reason: "notPaused" }, error: null }
        : { data: null, error: { message: `unexpected ${name}` } },
    );
    draw();
    fireEvent.click(await screen.findByTestId("admin-job-resume"));
    expect(await screen.findByTestId("safety-languages-notice")).toHaveTextContent(
      word("admin.safety.languages.job.notPaused"),
    );
    await waitFor(() => expect(calls("admin_job_health").length).toBeGreaterThan(1));
  });

  it("LJH-4 no running run draws no job line and makes no read; a staff viewer who may not read job health gets none either uf:A38.14", async () => {
    state.job = jobAnswer("budget_spent");
    state.tests = [TEST_ROW, { ...ATTACK_ROW, running: null }];
    draw();
    await screen.findAllByTestId("safety-languages-xx-ZZ-test");
    expect(screen.queryByTestId("safety-languages-job")).toBeNull();
    expect(screen.queryByTestId("admin-job-line")).toBeNull();
    expect(calls("admin_job_health")).toHaveLength(0);
    cleanup();

    // A staff member (the admin area's own permission) with the page's permission and no
    // operations:view: scratch permissions by name, no real role's set.
    state.tests = [TEST_ROW, ATTACK_ROW];
    state.permissions = [ADMIN_PANEL_PERMISSION, doorPermission("admin_screening_tests")];
    expect(state.permissions).not.toContain(doorPermission("admin_job_health"));
    draw();
    const [attack] = await screen.findAllByTestId("safety-languages-xx-ZZ-attack-running");
    expect(attack).toBeInTheDocument();
    expect(screen.queryByTestId("admin-job-line")).toBeNull();
    expect(calls("admin_job_health")).toHaveLength(0);
  });
});

describe("INC-1622 Models and languages: the proof line is true for its state", () => {
  const proofOf = async () => {
    const [cell] = await screen.findAllByTestId("safety-languages-xx-ZZ-test-proven");
    if (cell === undefined) throw new Error("proof cell missing");
    return cell;
  };

  it("LPR-1 Proven says the newest test run and the newest attack run both passed, never the test run alone uf:A38.15", async () => {
    state.tests = [TEST_ROW, { ...ATTACK_ROW, last: run("passed") }];
    draw();
    const cell = await proofOf();
    expect(cell).toHaveAttribute("data-state", "both");
    expect(cell).toHaveTextContent(word("admin.safety.languages.proven"));
    expect(cell).toHaveTextContent(word("admin.safety.languages.provenBoth"));
    expect(cell).toHaveAttribute("title", word("admin.safety.languages.provenBoth"));
    expect(screen.getByText(word("admin.safety.languages.introBoth"))).toBeInTheDocument();
  });

  for (const [state_, test, attack, key] of [
    ["noTest", null, run("passed"), "admin.safety.languages.notProven.noTest"],
    ["testFailed", run("failed"), run("passed"), "admin.safety.languages.notProven.testFailed"],
    ["noAttack", run("passed"), null, "admin.safety.languages.notProven.noAttack"],
    ["attackFailed", run("passed"), run("failed"), "admin.safety.languages.notProven.attackFailed"],
  ] as const)
    it(`LPR-2 Not proven names which run has not passed: ${state_} uf:A38.15`, async () => {
      state.tests = [
        { ...TEST_ROW, proven: false, last: test },
        { ...ATTACK_ROW, last: attack },
      ];
      draw();
      const cell = await proofOf();
      expect(cell).toHaveAttribute("data-state", state_);
      expect(cell).toHaveTextContent(word("admin.safety.languages.notProven"));
      expect(cell).toHaveTextContent(word(key));
      expect(cell).not.toHaveTextContent(word("admin.safety.languages.provenBoth"));
    });

  it("LPR-3 Not proven with both newest runs passed says a run was judged under an earlier policy; a row with no attack set names the attack run uf:A38.15", async () => {
    state.tests = [
      { ...TEST_ROW, proven: false },
      { ...ATTACK_ROW, last: run("passed") },
    ];
    draw();
    const cell = await proofOf();
    expect(cell).toHaveAttribute("data-state", "stale");
    expect(cell).toHaveTextContent(word("admin.safety.languages.notProven.stale"));
    cleanup();
    state.tests = [{ ...TEST_ROW, proven: false }];
    draw();
    expect(await proofOf()).toHaveTextContent(word("admin.safety.languages.notProven.noAttack"));
  });
});
