import { answeredRows } from "@/lib/answered-rows";
import { supabase } from "@/integrations/supabase/client";
import { readFailed } from "@/lib/reader-failure";
import { nextDayStart, parseDay } from "@/components/shell/date-day";

/**
 * U3 — the Audit & Security section's client seam.
 *
 * Every read is a definer RPC that re-checks
 * has_permission(auth.uid(), 'audit_logs', 'view') server-side; the browser
 * never selects public.audit_log directly (its RLS denies client reads).
 *
 * Law F3 — these results decide what RENDERS; the server is the authority.
 * Law F4 — errors are thrown, never swallowed.
 */

export interface AuditRow {
  id: string;
  actorId: string | null;
  actorName: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  meta: Record<string, unknown>;
  createdAt: string;
}

export interface AuditPage {
  rows: AuditRow[];
  totalCount: number;
}

export interface AuditFilters {
  search?: string;
  action?: string;
  entityType?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export async function listAudit({
  search = "",
  action = "all",
  entityType = "all",
  from,
  to,
  limit = 25,
  offset = 0,
}: AuditFilters): Promise<AuditPage> {
  const first = from ? parseDay(from) : null;
  const afterLast = to ? nextDayStart(to) : null;
  // admin_list_audit (20261114070800, lines 304 and 320) includes its end instant.
  const last = afterLast === null ? null : new Date(afterLast.getTime() - 1);
  const { data, error } = await supabase.rpc("admin_list_audit", {
    p_search: search,
    p_action: action,
    p_entity_type: entityType,
    ...(first === null ? {} : { p_from: first.toISOString() }),
    ...(last === null ? {} : { p_to: last.toISOString() }),
    p_limit: limit,
    p_offset: offset,
  });
  if (error) throw readFailed(error);
  const rows = answeredRows(data, "admin_list_audit");
  return {
    rows: rows.map((row) => ({
      id: row.id,
      actorId: row.actor_id ?? null,
      actorName: row.actor_name ?? null,
      action: row.action,
      entityType: row.entity_type,
      entityId: row.entity_id ?? null,
      meta: asRecord(row.meta),
      createdAt: row.created_at,
    })),
    totalCount: rows.length > 0 && rows[0] !== undefined ? Number(rows[0].total_count) : 0,
  };
}

export interface AuditFacets {
  actions: string[];
  entityTypes: string[];
}

export async function listAuditFacets(): Promise<AuditFacets> {
  const { data, error } = await supabase.rpc("admin_audit_facets");
  if (error) throw readFailed(error);
  const rows = answeredRows(data, "admin_audit_facets");
  return {
    actions: rows.filter((row) => row.kind === "action").map((row) => row.value),
    entityTypes: rows.filter((row) => row.kind === "entity_type").map((row) => row.value),
  };
}

export interface AuditStats {
  days: { day: string; count: number }[];
  topActions: { action: string; count: number }[];
  count24h: number;
  count7d: number;
  activeImpersonations: number;
}

export async function getAuditStats(days = 14): Promise<AuditStats> {
  const { data, error } = await supabase.rpc("admin_audit_stats", { p_days: days });
  if (error) throw readFailed(error);
  // INC-1278 — the door answers one row always: any other answer is a failed read, never "no events".
  const row = Array.isArray(data) ? data[0] : undefined;
  const counts = [row?.count_24h, row?.count_7d, row?.active_impersonations];
  if (!row || !counts.every((count) => Number.isFinite(Number(count ?? Number.NaN))))
    throw readFailed("admin_audit_stats: an answer that holds no counts");
  const dayRows = Array.isArray(row.days) ? row.days : [];
  const topRows = Array.isArray(row.top_actions) ? row.top_actions : [];
  return {
    days: dayRows.map((entry) => {
      const record = asRecord(entry);
      return { day: String(record.day ?? ""), count: Number(record.count ?? 0) };
    }),
    topActions: topRows.map((entry) => {
      const record = asRecord(entry);
      return { action: String(record.action ?? ""), count: Number(record.count ?? 0) };
    }),
    count24h: Number(row.count_24h),
    count7d: Number(row.count_7d),
    activeImpersonations: Number(row.active_impersonations),
  };
}
