import { TableActions } from "@/components/shell/table-actions";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";

import { JobsTable } from "./jobs-table";
import { LimitsTable } from "./limits-table";
import { PausesBlock } from "./pauses-block";

/**
 * L5 (D1) — ADMIN › SERVICES › OPERATIONS. One page, one second-factor gate whose guard goes to
 * every set and every Resume: the incident pauses first, the scheduled jobs under them, then the
 * limits reached in the last day (lane L5R; a read alone, no guard). Each block reads alone and
 * fails alone. The /admin layout owns the page's gate (its section's read door);
 * each write's door re-checks its own permission and the second factor (F3).
 */
export function AdminOperationsPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-operations" className="min-w-0 space-y-6">
          <TableActions testid="operations-header" title={t("admin.section.operations.title")} />
          <PausesBlock
            guard={guard}
            mayManage={mayCall({ door: "admin_set_pause" })}
            permissionsLoading={loading}
            permissionsError={error}
          />
          <JobsTable
            guard={guard}
            mayRead={!loading && mayCall({ door: "admin_jobs_health" })}
            mayResume={mayCall({ door: "admin_job_resume" })}
          />
          <LimitsTable
            mayRead={!loading && mayCall({ route: "/api/admin/operations/limits", method: "GET" })}
          />
        </div>
      )}
    </StepUpGate>
  );
}

export default AdminOperationsPage;
