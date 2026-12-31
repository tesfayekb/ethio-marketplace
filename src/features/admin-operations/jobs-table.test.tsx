import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { doorPermission } from "@/features/permissions/use-may-call";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { dateFormatter } from "@/lib/format";
import { ownValue } from "@/lib/own-key";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  language: "en",
  permissions: [] as string[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      // A key with no Amharic yet reads the English, as the app's own fallback does (D3).
      (key: string) => ownValue(state.language === "am" ? am : en, key) ?? ownValue(en, key),
      state.language,
    ),
    language: state.language,
    has: (key: string) => ownValue(en, key) !== undefined,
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
// The pauses block has its own tests (pauses-block.test.tsx); only the jobs are under test here.
vi.mock("./pauses-block", () => ({ PausesBlock: () => null }));
vi.mock("./limits-table", () => ({ LimitsTable: () => null }));

import { AdminOperationsPage } from "./operations-page";

const word = (key: string) => ownValue(en, key) ?? key;
const at = (iso: string) => dateFormatter("dayTimeNumeric", "en").format(new Date(iso));
const run = (outcome: string, extra: Record<string, unknown> = {}) => ({
  outcome,
  reason: null,
  started_at: "2026-11-29T10:00:00Z",
  finished_at: "2026-11-29T10:00:20Z",
  ...extra,
});
const entry = (job: string, fields: Record<string, unknown> = {}) => ({
  job,
  last: null,
  dispatched_unclaimed: false,
  paused: null,
  overdue: false,
  ...fields,
});
const PAUSE = { reason: "credits", since: "2026-11-29T09:00:00Z" };

function answer(jobs: unknown, resume?: () => unknown) {
  state.rpc.mockImplementation(async (name: string) => {
    if (name === "admin_jobs_health") return typeof jobs === "function" ? jobs() : jobs;
    if (name === "admin_job_resume" && resume !== undefined) return resume();
    return { data: null, error: { message: `unexpected ${name}` } };
  });
}

function draw() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <AdminOperationsPage />
    </QueryClientProvider>,
  );
}

const row = (job: string) => screen.getAllByTestId(`admin-operations-job-${job}`)[0];
const reads = () => state.rpc.mock.calls.filter(([name]) => name === "admin_jobs_health").length;

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.language = "en";
  state.permissions = [doorPermission("admin_jobs_health"), doorPermission("admin_job_resume")];
});
afterEach(cleanup);

describe("OPS-J the scheduled jobs", () => {
  it("OPS-J1 a row per job, its name, each state and each form of the last run; an unmapped job shows its identifier", async () => {
    answer({
      data: [
        entry("ai-calls-prune", { last: run("ok") }),
        entry("storage-purge", { last: run("failed", { finished_at: null }), overdue: true }),
        entry("name-check-catchup", {
          last: run("dispatched", { finished_at: null }),
          dispatched_unclaimed: true,
          overdue: true,
        }),
        entry("seller-name-sweep", { last: run("paused"), paused: PAUSE, overdue: true }),
        entry("feed-index-check", { last: run("not_configured") }),
        entry("brand-new-job"),
      ],
      error: null,
    });
    draw();
    await waitFor(() =>
      expect(screen.getAllByTestId("admin-operations-job-ai-calls-prune").length).toBeGreaterThan(
        0,
      ),
    );
    expect(row("ai-calls-prune")).toHaveTextContent(
      word("admin.operations.jobs.name.ai_calls_prune"),
    );
    expect(row("ai-calls-prune")).toHaveTextContent(word("admin.operations.jobs.state.ok"));
    expect(row("ai-calls-prune")).toHaveTextContent(
      `${word("admin.screening.job.outcome.ok")}, ${at("2026-11-29T10:00:20Z")}`,
    );
    // Late; a run with no finish shows its start.
    expect(row("storage-purge")).toHaveTextContent(word("admin.operations.jobs.state.overdue"));
    expect(row("storage-purge")).toHaveTextContent(
      `${word("admin.screening.job.outcome.failed")}, ${at("2026-11-29T10:00:00Z")}`,
    );
    // Sent, not answered wins over late; the re-check's name is the screening line's title.
    expect(row("name-check-catchup")).toHaveTextContent(word("admin.screening.job.title"));
    expect(row("name-check-catchup")).toHaveTextContent(
      word("admin.operations.jobs.state.unanswered"),
    );
    expect(row("name-check-catchup")).not.toHaveTextContent(
      word("admin.operations.jobs.state.overdue"),
    );
    // Paused wins over everything, with its reason and its time.
    expect(row("seller-name-sweep")).toHaveTextContent(
      word("admin.screening.job.paused")
        .replace("{time}", at(PAUSE.since))
        .replace("{reason}", word("admin.screening.job.pause.credits")),
    );
    expect(row("feed-index-check")).toHaveTextContent(word("admin.screening.job.notConfigured"));
    expect(row("brand-new-job")).toHaveTextContent("brand-new-job");
    expect(row("brand-new-job")).toHaveTextContent(word("admin.operations.jobs.never"));
  });

  it("OPS-J2 while the read is out, a loading line", async () => {
    answer(() => new Promise(() => {}));
    draw();
    expect(await screen.findByTestId("admin-operations-jobs-loading")).toBeInTheDocument();
  });

  it("OPS-J3 a failed read is said with Retry, never an empty table; Retry reads again", async () => {
    answer({
      data: null,
      error: { message: "rateLimited", code: "P0001" },
    });
    draw();
    expect(await screen.findByTestId("admin-operations-jobs-error")).toHaveTextContent(
      word("admin.operations.jobs.error"),
    );
    expect(screen.queryByText(word("common.empty"))).toBeNull();
    answer({ data: [entry("ai-calls-prune", { last: run("ok") })], error: null });
    fireEvent.click(screen.getByRole("button", { name: word("common.retry") }));
    await waitFor(() =>
      expect(screen.getAllByTestId("admin-operations-job-ai-calls-prune").length).toBeGreaterThan(
        0,
      ),
    );
  });

  it("OPS-J4 an answer out of shape is the failure, never an empty table", async () => {
    answer({ data: [entry("ai-calls-prune", { overdue: "late" })], error: null });
    draw();
    expect(await screen.findByTestId("admin-operations-jobs-error")).toBeInTheDocument();
  });

  it("OPS-J5 Resume is drawn only on a paused row; ok says so and reads the jobs again", async () => {
    answer(
      {
        data: [
          entry("ai-calls-prune", { last: run("ok") }),
          entry("seller-name-sweep", { paused: PAUSE }),
        ],
        error: null,
      },
      () => ({ data: { ok: true }, error: null }),
    );
    draw();
    const resume = await screen.findAllByTestId("admin-operations-job-resume-seller-name-sweep");
    expect(screen.queryAllByTestId("admin-operations-job-resume-ai-calls-prune")).toHaveLength(0);
    expect(resume[0]).toHaveAccessibleName(word("admin.screening.job.action.resume"));
    const before = reads();
    fireEvent.click(resume[0] as HTMLElement);
    expect(await screen.findByTestId("admin-operations-jobs-notice")).toHaveTextContent(
      word("admin.operations.jobs.resume.done"),
    );
    expect(state.rpc).toHaveBeenCalledWith("admin_job_resume", { p_job: "seller-name-sweep" });
    expect(state.guard).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(reads()).toBeGreaterThan(before));
  });

  it("OPS-J6 notPaused says nothing changed", async () => {
    answer({ data: [entry("seller-name-sweep", { paused: PAUSE })], error: null }, () => ({
      data: { ok: false, reason: "notPaused" },
      error: null,
    }));
    draw();
    const resume = await screen.findAllByTestId("admin-operations-job-resume-seller-name-sweep");
    fireEvent.click(resume[0] as HTMLElement);
    expect(await screen.findByTestId("admin-operations-jobs-notice")).toHaveTextContent(
      word("admin.operations.jobs.resume.notPaused"),
    );
  });

  it("OPS-J7 a refused Resume draws the refusal reader's words", async () => {
    answer({ data: [entry("seller-name-sweep", { paused: PAUSE })], error: null }, () => ({
      data: null,
      error: { message: "permissionDenied", code: "P0001" },
    }));
    draw();
    const resume = await screen.findAllByTestId("admin-operations-job-resume-seller-name-sweep");
    fireEvent.click(resume[0] as HTMLElement);
    expect(await screen.findByTestId("admin-operations-jobs-notice")).toHaveTextContent(
      word("failure.noAccess"),
    );
  });

  it("OPS-J8 without the resume door (admin_job_resume) no Resume is drawn, even on a paused row", async () => {
    state.permissions = [doorPermission("admin_jobs_health")];
    answer({ data: [entry("seller-name-sweep", { paused: PAUSE })], error: null });
    draw();
    await waitFor(() =>
      expect(
        screen.getAllByTestId("admin-operations-job-seller-name-sweep").length,
      ).toBeGreaterThan(0),
    );
    expect(screen.queryAllByTestId("admin-operations-job-resume-seller-name-sweep")).toHaveLength(
      0,
    );
  });

  it("OPS-J9 Amharic: the table's heading, a job's name and its state come from the catalogue", async () => {
    state.language = "am";
    answer({ data: [entry("ai-calls-prune", { overdue: true })], error: null });
    draw();
    const amWord = (key: string) => ownValue(am, key) ?? key;
    await waitFor(() =>
      expect(screen.getAllByTestId("admin-operations-job-ai-calls-prune").length).toBeGreaterThan(
        0,
      ),
    );
    expect(screen.getByRole("heading", { name: amWord("admin.operations.jobs.title") }));
    expect(row("ai-calls-prune")).toHaveTextContent(
      amWord("admin.operations.jobs.name.ai_calls_prune"),
    );
    expect(row("ai-calls-prune")).toHaveTextContent(amWord("admin.operations.jobs.state.overdue"));
  });
});

describe("OPS-J within the row", () => {
  it("OPS-J10 the row holds no Resume words when it is not paused", async () => {
    answer({ data: [entry("ai-calls-prune", { overdue: true })], error: null });
    draw();
    await waitFor(() =>
      expect(screen.getAllByTestId("admin-operations-job-ai-calls-prune").length).toBeGreaterThan(
        0,
      ),
    );
    expect(within(row("ai-calls-prune") as HTMLElement).queryByRole("button")).toBeNull();
  });

  it("OPS-J12 the page names the jobs the menu's mark points at (late, sent but not answered, paused), in the door's order, and draws no such line while none needs attention uf:A1.9", async () => {
    answer({
      data: [
        entry("ai-calls-prune", { last: run("ok") }),
        entry("storage-purge", { overdue: true }),
        entry("name-check-catchup", {
          last: run("dispatched", { finished_at: null }),
          dispatched_unclaimed: true,
        }),
        entry("seller-name-sweep", { paused: PAUSE }),
        entry("brand-new-job", { overdue: true }),
      ],
      error: null,
    });
    draw();
    const line = await screen.findByTestId("admin-operations-jobs-marked");
    expect(line).toHaveTextContent(
      word("admin.operations.jobs.marked").replace(
        "{jobs}",
        [
          word("admin.operations.jobs.name.storage_purge"),
          word("admin.screening.job.title"),
          word("admin.operations.jobs.name.seller_name_sweep"),
          "brand-new-job",
        ].join(", "),
      ),
    );
    expect(line).not.toHaveTextContent(word("admin.operations.jobs.name.ai_calls_prune"));
    cleanup();

    answer({ data: [entry("ai-calls-prune", { last: run("ok") })], error: null });
    draw();
    await waitFor(() =>
      expect(screen.getAllByTestId("admin-operations-job-ai-calls-prune").length).toBeGreaterThan(
        0,
      ),
    );
    expect(screen.queryByTestId("admin-operations-jobs-marked")).toBeNull();
  });

  it("OPS-J11 an answered empty list says so; a read that never ran says nothing", async () => {
    answer({ data: [], error: null });
    draw();
    expect(await screen.findByTestId("admin-operations-jobs-empty")).toHaveTextContent(
      word("admin.operations.jobs.empty"),
    );
    cleanup();

    // Without the reader's permission the jobs are not read: no rows, and no claim of an empty list.
    state.permissions = [];
    state.rpc.mockReset();
    draw();
    expect(await screen.findByTestId("admin-operations-jobs")).toBeInTheDocument();
    expect(reads()).toBe(0);
    expect(screen.queryByTestId("admin-operations-jobs-empty")).toBeNull();
  });
});
