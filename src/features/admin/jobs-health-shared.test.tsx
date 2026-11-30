import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";

/**
 * JHQ-1 (L5 part 2, INC-1407) — the menu's jobs mark and the jobs table share one key and one
 * query function: mounted together, `admin_jobs_health` is read once.
 */
const door = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({ rpc: (name: string) => door.rpc(name) }));
vi.mock("@/features/auth/mfa/session-level", () => ({
  readSessionLevel: () => Promise.resolve({ ok: true, token: "t", current: "aal1" }),
}));

import { useJobsHealth } from "@/features/admin-operations/jobs-query";
import { useNavAlerts } from "@/features/admin/nav-alerts";
import { permissionOf } from "@/features/permissions/use-may-call";

it("JHQ-1 one read of the jobs' health serves the menu's mark and the table", async () => {
  const asks = permissionOf({ door: "admin_jobs_health" }) ?? "services:view";
  door.rpc.mockResolvedValue({
    data: [{ job: "a", last: null, dispatched_unclaimed: false, paused: null, overdue: true }],
    error: null,
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const view = renderHook(
    () => ({ menu: useNavAlerts(true, [asks]), table: useJobsHealth(true) }),
    { wrapper },
  );
  await waitFor(() => expect(view.result.current.table.data?.length).toBe(1));
  await waitFor(() =>
    expect(view.result.current.menu.get("jobsAttention")).toEqual({ state: "raised" }),
  );
  expect(door.rpc.mock.calls.filter(([name]) => name === "admin_jobs_health")).toHaveLength(1);
});
