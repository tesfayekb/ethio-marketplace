# L5 part 2 — menu marks say a failed check (INC-1407); the jobs mark returns

Base lovable/next 60075ae14. Dev CI b14c5ea: SUCCESS (ci-status, e2e-last-failure and guards-last-failure read; no failed job).

## (a) Files

Changed
- src/config/panels.types.ts — `NavAlertId = "legalReview" | "jobsAttention"`; new `NavAlertState`.
- src/features/admin/nav-alerts.ts — returns a state per mark; adds the jobs read.
- src/features/admin/nav-alerts.test.tsx — NAV-ALERT-1..4 kept (assertions read through the new return shape, same strength); new NAV-ALERT-5..12.
- src/components/shell/admin-nav-layer.ts — `NAV_ALERT_LABELS` gains `jobsAttention`; the layer's `useNavAlerts` type returns `NavAlertStates`.
- src/components/shell/app-rail.tsx — `toNode` maps raised/failed; `RailNode` gains `alertFailed`; the failed marker beside the dot (tile and every row form, lines 243/286/297/393/425/450); `NO_ALERTS` becomes an empty states map.
- src/components/shell/app-rail.test.tsx (existing rail tests) — RAIL-AF-1..3.
- src/features/admin/admin-shell-states.test.tsx — its `useNavAlerts` stub returns the new shape (no assertion changes).
- src/features/admin/sections.ts — Operations: `alert: "jobsAttention"`.
- src/features/admin/rail-items.test.ts — asserts the Operations item carries `jobsAttention` (as in the earlier build).
- src/lib/job-health.ts + job-health.test.ts — `jobNeedsAttention` back, JBH-3 back as in the build.
- src/lib/jobs-health-query.ts (new) — the one key + query function; src/features/admin-operations/jobs-query.ts imports it (JOBS_HEALTH_KEY, fetchJobsHealth move out; `jobsHealthOptions` stays and spreads it). jobs-table.test.tsx unchanged.
- src/lib/jobs-health-query.test.ts (new) — JHQ-1: menu hook and `useJobsHealth` mounted together, rpc counted once.
- src/i18n/locales/en-base.ts, am-base.ts — `admin.nav.alert.failed` and `admin.nav.alert.jobsAttention`, supplied text byte for byte.
- scripts/conformance/failure-crawl-allowlist.txt — line 63 removed (only removal).
- docs/features/admin-operations.md — the mark paragraph; i18n maps regenerated (not committed).

## (b) Shapes

```text
type NavAlertState = "raised" | "failed";          // absent = not in the map
type NavAlertStates = ReadonlyMap<NavAlertId, NavAlertState>;
```
- legal: not enabled (no permission) or answer `null` (aal1) → absent; `true` → raised; `false` → absent; `isError` (level unreadable, rpc error, out of shape) → failed. While retrying with data from before, the last state stands until the query errors.
- jobs: enabled only with `permissionOf({ door: "admin_jobs_health" })`; `data.some(jobNeedsAttention)` → raised; error/malformed (`jobsHealthOf` throws ReaderError) → failed.
- Query key + fn live in `src/lib/jobs-health-query.ts`: `JOBS_HEALTH_KEY = [AUTH_DERIVED_ROOT,"admin","operations","jobs"]` (unchanged value; `OPERATIONS_KEY` imports stay so Retry/Resume invalidation keeps working), `fetchJobsHealth`, `JOBS_HEALTH_STALE = 5 min`. Retry is the query's default; no timer.
- Marker (failed), on the same icon box as the dot:
```tsx
<span aria-hidden="true" data-testid="rail-alert-failed" data-failure-reason={reason}
  className="absolute -end-1 -top-1 h-2.5 w-2.5 rotate-45 border-2 border-muted-foreground bg-background" />
```
  A hollow grey diamond (token colours, not red), one shape for tile/strip/phone row. `reason` = the ReaderError class (`readFailure` reading kind, as FailureNotice uses). The item carries `data-alert-failed="true"` and `aria-label "<section> — Could not be checked"`. `data-alert="true"` and `rail-alert` only for raised — the two e2e lines (legal-admin.spec.ts 855, 864) unchanged.

## (c) Weight (item 5)
The menu reaches the jobs read through `src/lib/jobs-health-query.ts` + `jobsHealthOf`/`jobNeedsAttention` from `src/lib/job-health.ts`, never `src/features/admin-operations/**`. job-health.ts imports only a type and `reader-failure` (already in the menu's chunk via nav-alerts), ~5.6 KB raw, est. ~1.3 KiB gzip with its words maps; the menu needs only `jobsHealthOf` and `jobNeedsAttention`, which tree-shake from `OUTCOME_KEY`/`PAUSE_KEY` when exported separately. Recommendation: static import (gain est. under 1 KiB to the admin nav layer chunk); `loadOnce` would add a second round-trip before the mark can say anything, and the query fn already runs after paint. Supervisor measures and supplies limits.

## (d) Readers (rg -n "useNavAlerts|NavAlertId|NAV_ALERT_LABELS|rail-alert|data-alert" src e2e scripts)
```text
e2e/legal-admin.spec.ts:855, :864 (data-alert, rail-alert — raised only, unchanged)
scripts/conformance/failure-crawl-allowlist.txt:63
src/config/panels.types.ts:16, :57
src/components/shell/app-rail.tsx:26, 28, 226, 243, 286, 297, 393, 425, 450, 750, 756, 773, 783, 832
src/components/shell/admin-nav-layer.ts:5, 38, 59, 62
src/features/admin/nav-layer.ts:3, 22
src/features/admin/nav-alerts.ts:1, 26, 29, 49, 50
src/features/admin/nav-alerts.test.tsx:17, 27, 69
src/features/admin/admin-shell-states.test.tsx:81
src/features/admin/sections.ts:2, 31
```
Free ids (rg across src/e2e/scripts, zero hits): NAV-ALERT-5..12, RAIL-AF-1..3, JHQ-1, testid `rail-alert-failed`. JBH-3 is free (removed in ruling 2).

Tests: NAV-ALERT-5 legal raised; 6 legal failed (rpc error); 7 legal failed (out of shape); 8 legal absent (false); 9 jobs raised; 10 jobs failed (malformed → ReaderError); 11 jobs absent (all ok); 12 jobs not asked without the permission (rpc never called). Legal at aal1 = NAV-ALERT-1 kept. RAIL-AF-1 failed marker + `data-failure-reason` + label, no `rail-alert`; RAIL-AF-2 raised as today; RAIL-AF-3 phone menu row draws the same marker. JHQ-1 one read.

## (e) Conflicts and questions
1. `src/config/panels.types.ts` and `src/components/shell/**`, `src/lib/**` are in my ROLE; no NEVER path touched. `scripts/conformance/failure-crawl-allowlist.txt` is a removal under scripts/conformance named by this task — needs the ruling to name it.
2. `data-failure-reason` on a decorative `aria-hidden` span: the failure crawl reads the attribute in the DOM, so this works; confirm the crawl accepts a non-notice element (it reads by attribute; `src/test/failure-reason.ts` reads any element).
3. Whether the item itself (not only the marker) should carry `data-failure-reason`; I propose the marker only, so one element per failure.
4. A new testid `rail-alert-failed` and two new base keys: user-facing manifest rows needed from the supervisor (J1).
5. Admin nav layer page limits: measured by the supervisor after the build.
