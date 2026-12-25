import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, expect, it, vi } from "vitest";

/**
 * NAV-ALERT-1..4 (DEC-461, INC-1266, DEC-484) — the legal-review mark asks the server only when the held session
 * is aal2: at aal1 the question is not asked and nothing is cached as "no alert"; a level that could not be read
 * fails the query; the permission re-read after the factor asks afresh.
 */
const door = vi.hoisted(() => ({ level: vi.fn(), rpc: vi.fn(), jobs: vi.fn(), cases: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string) =>
    name === "admin_jobs_health"
      ? door.jobs()
      : name === "admin_case_counts"
        ? door.cases()
        : door.rpc(name),
}));
vi.mock("@/features/auth/mfa/session-level", () => ({ readSessionLevel: () => door.level() }));

import { doorAsks, doorPermission, permissionOf } from "@/features/permissions/use-may-call";
import { providerError } from "@/test/provider-errors";

import { useNavAlerts } from "./nav-alerts";

const AAL1 = { ok: true, token: "t", current: "aal1" };
const AAL2 = { ok: true, token: "t", current: "aal2" };

function render(permissions: readonly string[]) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(({ held }) => useNavAlerts(true, held), {
    wrapper,
    initialProps: { held: permissions },
  });
}

beforeEach(() => {
  door.level.mockReset();
  door.rpc.mockReset();
  door.jobs.mockReset();
  door.cases.mockReset();
});

it("NAV-ALERT-1 asks nothing at aal1, then asks afresh once the session is aal2", async () => {
  door.level.mockResolvedValue(AAL1);
  door.rpc.mockResolvedValue({ data: true, error: null });
  const view = render([doorPermission("legal_review_overdue")]);
  await waitFor(() => expect(door.level).toHaveBeenCalledTimes(1));
  expect(door.rpc).not.toHaveBeenCalled();
  expect(view.result.current.size).toBe(0);

  // The factor was used: the permission re-read changes the list, so the mark is read again.
  door.level.mockResolvedValue(AAL2);
  view.rerender({ held: [] });
  view.rerender({ held: [doorPermission("legal_review_overdue")] });
  await waitFor(() => expect(view.result.current.get("legalReview")).toEqual({ state: "raised" }));
  expect(door.rpc).toHaveBeenCalledWith("legal_review_overdue");
});

it("NAV-ALERT-2 an unreadable level fails the query, is drawn failed, and asks the server nothing", async () => {
  door.level.mockResolvedValue({ ok: false, error: { status: 503 } });
  const view = render([doorPermission("legal_review_overdue")]);
  await waitFor(() => expect(view.result.current.get("legalReview")?.state).toBe("failed"));
  expect(door.level).toHaveBeenCalled();
  expect(door.rpc).not.toHaveBeenCalled();
});

it("NAV-ALERT-2b INC-1291 the failure is the reader's own, not a hand-built Error", async () => {
  const typed = { status: 503 };
  door.level.mockResolvedValue({ ok: false, error: typed });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  renderHook(() => useNavAlerts(true, [doorPermission("legal_review_overdue")]), { wrapper });
  await waitFor(() => expect(client.getQueryCache().getAll()[0]?.state.error).toBe(typed));
});

it("NAV-ALERT-3 no legal_review_overdue door asks nothing, even at aal2", async () => {
  door.level.mockResolvedValue(AAL2);
  const view = render([]);
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(door.level).not.toHaveBeenCalled();
  expect(door.rpc).not.toHaveBeenCalled();
  expect(view.result.current.size).toBe(0);
});

it("NAV-ALERT-4 the switch is the permission the door's manifest line asks, never a copy (DEC-484)", async () => {
  const asks = permissionOf({ door: "legal_review_overdue" });
  if (asks === null) throw new Error("legal_review_overdue asks no permission");
  door.level.mockResolvedValue(AAL2);
  door.rpc.mockResolvedValue({ data: true, error: null });
  const other = render([doorPermission("admin_save_legal_draft")]);
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(door.rpc).not.toHaveBeenCalled();
  expect(other.result.current.size).toBe(0);
  const held = render([asks]);
  await waitFor(() => expect(held.result.current.get("legalReview")).toEqual({ state: "raised" }));
  expect(door.rpc).toHaveBeenCalledWith("legal_review_overdue");
});

const JOBS_ASKS = doorPermission("admin_jobs_health");
const LEGAL_ASKS =
  permissionOf({ door: "legal_review_overdue" }) ?? doorPermission("legal_review_overdue");
const job = (fields: Record<string, unknown>) => ({
  job: "ai-calls-prune",
  last: null,
  dispatched_unclaimed: false,
  paused: null,
  overdue: false,
  ...fields,
});

it("NAV-ALERT-5 the legal mark is raised when the server says yes", async () => {
  door.level.mockResolvedValue(AAL2);
  door.rpc.mockResolvedValue({ data: true, error: null });
  const view = render([LEGAL_ASKS]);
  await waitFor(() => expect(view.result.current.get("legalReview")).toEqual({ state: "raised" }));
});

it("NAV-ALERT-6 a failed legal read is failed with its reader's class, never absent", async () => {
  door.level.mockResolvedValue(AAL2);
  door.rpc.mockResolvedValue({ data: null, error: providerError("PGRST000") });
  const view = render([LEGAL_ASKS]);
  await waitFor(() =>
    expect(view.result.current.get("legalReview")).toMatchObject({
      state: "failed",
      reason: "server",
    }),
  );
});

it("NAV-ALERT-7 a legal answer out of shape is failed, never raised", async () => {
  door.level.mockResolvedValue(AAL2);
  door.rpc.mockResolvedValue({ data: "yes", error: null });
  const view = render([LEGAL_ASKS]);
  await waitFor(() => expect(view.result.current.get("legalReview")?.state).toBe("failed"));
});

it("NAV-ALERT-8 the server's no is absent", async () => {
  door.level.mockResolvedValue(AAL2);
  door.rpc.mockResolvedValue({ data: false, error: null });
  const view = render([LEGAL_ASKS]);
  await waitFor(() => expect(door.rpc).toHaveBeenCalledWith("legal_review_overdue"));
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(view.result.current.has("legalReview")).toBe(false);
});

it("NAV-ALERT-9 the jobs mark is raised when a job is late, unanswered or paused", async () => {
  door.jobs.mockResolvedValue({ data: [job({}), job({ job: "b", overdue: true })], error: null });
  const view = render([JOBS_ASKS]);
  await waitFor(() =>
    expect(view.result.current.get("jobsAttention")).toEqual({ state: "raised" }),
  );
});

it("NAV-ALERT-10 a jobs answer out of shape is failed, never absent", async () => {
  door.jobs.mockResolvedValue({ data: [{ job: 7 }], error: null });
  const view = render([JOBS_ASKS]);
  await waitFor(() =>
    expect(view.result.current.get("jobsAttention")).toMatchObject({
      state: "failed",
      reason: "server",
    }),
  );
});

it("NAV-ALERT-11 every job well is absent", async () => {
  door.jobs.mockResolvedValue({ data: [job({})], error: null });
  const view = render([JOBS_ASKS]);
  await waitFor(() => expect(door.jobs).toHaveBeenCalledTimes(1));
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(view.result.current.has("jobsAttention")).toBe(false);
});

it("NAV-ALERT-12 without the door's permission the jobs mark asks nothing", async () => {
  door.jobs.mockResolvedValue({ data: [job({ overdue: true })], error: null });
  const view = render([LEGAL_ASKS === JOBS_ASKS ? "none" : LEGAL_ASKS]);
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(door.jobs).not.toHaveBeenCalled();
  expect(view.result.current.has("jobsAttention")).toBe(false);
});

// lovable-lx2 part 2a (decision G) — `casesOverdue`: a request of a desk the caller may see is late.
// Read from the manifest (DPM-7): a test never types a permission.
const CASES_ASK = doorAsks("admin_cases");
const SUPPORT_READS = permissionOf({ door: "admin_cases", resource: "support" }) ?? "";
const desk = (name: string, overdue: number) => ({ desk: name, open: 3, due_today: 1, overdue });

it("NAV-ALERT-13 the late-requests mark is raised when any desk the door answers has a late request, for a holder of any one desk's reader uf:A43.2", async () => {
  for (const one of CASES_ASK) {
    door.cases.mockResolvedValue({
      data: [desk("support", 0), desk("legal", 2)],
      error: null,
    });
    const view = render([one]);
    await waitFor(() =>
      expect(view.result.current.get("casesOverdue"), one).toEqual({ state: "raised" }),
    );
    view.unmount();
  }
});

it("NAV-ALERT-14 no late request is absent, and without a desk's reader the question is not asked uf:A43.2", async () => {
  door.cases.mockResolvedValue({ data: [desk("support", 0)], error: null });
  const view = render([SUPPORT_READS]);
  await waitFor(() => expect(door.cases).toHaveBeenCalledTimes(1));
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(view.result.current.has("casesOverdue")).toBe(false);
  door.cases.mockClear();
  // The console's own entry, a desk's work permission and another desk's reader ask nothing.
  const other = render([
    doorPermission("admin_case_counts"),
    ...doorAsks("admin_case_take"),
    ...doorAsks("admin_standing_cases"),
  ]);
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(door.cases).not.toHaveBeenCalled();
  expect(other.result.current.has("casesOverdue")).toBe(false);
});

it("NAV-ALERT-15 a failed read of the desks' counts, or an answer out of shape, is failed: never absent, never raised uf:A43.2", async () => {
  door.cases.mockResolvedValue({ data: null, error: providerError("PGRST000") });
  const failed = render([SUPPORT_READS]);
  await waitFor(() =>
    expect(failed.result.current.get("casesOverdue")).toMatchObject({
      state: "failed",
      reason: "server",
    }),
  );
  failed.unmount();
  door.cases.mockResolvedValue({ data: [{ desk: "support", overdue: "2" }], error: null });
  const malformed = render([SUPPORT_READS]);
  await waitFor(() => expect(malformed.result.current.get("casesOverdue")?.state).toBe("failed"));
});
