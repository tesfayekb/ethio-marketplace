# L5 part 1 — incident pauses, scheduled jobs, paused contact reveal

Branch lovable/next, base b14c5eaa4. Dev CI read first: 67e2f4e53 SUCCESS (run 46319221479); last E2E run 46325005019 on b14c5eaa4 ran no lanes (tree proven by 46323453371).

## Findings from the read (no build)
- Part C is narrower than the task states: `CONTACT_REFUSALS.words.paused` already maps to `adPage.contact.paused` (ad-page-refusals.ts :54); the defect is only `contactRefusal` (:109) never returning `paused`, and the refusal line in listing-detail.tsx :1555–1561 having no branch for it.
- Posting census: `publish_listing` reaches `post.refusal.postingPaused` through the posting family (refusal-text.ts :55, read by step-review.tsx via `refusalFor`); `renew_listing` reaches it through `actionErrorKey` (my-listing.ts :349, proven by my-listing.test.ts :365). Neither needs a fix; the build proves publish with one rendered assertion before claiming it.
- Sign-up paused words (src/features/auth/): reported as a finding only; I will read what it shows in the build turn and report it.

## Part A — Incident pauses page
Files
- src/features/admin/sections.ts: section `pauses`, path `/admin/pauses`, permission `services:view`, group `services`, after `ai`.
- src/features/admin/rail-items.ts: icon `pauses: PauseCircle` (lucide, already a dependency).
- src/routes/admin.pauses.tsx: in the form of admin.errors.tsx (pageHead, noindex), body only.
- src/features/admin-pauses/pauses-service.ts: `fetchPauseState()` via `rpc("pause_state")`, strict shape check, `readFailure`/`ReaderError` on error or bad shape; `setPause(switch, paused)` via `admin_set_pause`, returns `changed`; refusals through `readRefusal` with a family whose `badValue` reads the generic line.
- src/features/admin-pauses/use-pauses.ts: query under `[AUTH_DERIVED_ROOT, "admin", "pauses"]`.
- src/features/admin-pauses/pauses-page.tsx: under `<StepUpGate>`, its guard passed to each set.
- src/features/admin-pauses/pause-confirm.tsx: AlertDialog shown before turning a pause ON (turning off needs no confirmation).
- Tests: pauses-service.test.ts, pauses-page.test.tsx, pauses-page-states.test.tsx (loading, failed read + Retry, each switch on and off, `changed:false`, each refusal's words, read-only without `services:manage`), sections.test.ts line for the new section.
Layout
- 360 px: title + one line of body, then three stacked CARD_SURFACE rows, each: switch name (bold), its one-line effect, the shared Switch at the end of the row (44 px target). Notices land in the shell's notice dock.
- 1280 px: the same three rows in one column capped at the page's reading width (max-w-2xl); no table (three fixed rows, not server data).
Words (English, new keys, base layer unless the layer census asks admin)
- admin.section.pauses.title "Incident pauses"; admin.section.pauses.body "Stop sign-ups, posting or contact reveals for everyone during an incident."
- admin.pauses.signups.name "Sign-ups" / .help "New accounts cannot be created."
- admin.pauses.posting.name "Posting" / .help "Sellers cannot publish or renew ads."
- admin.pauses.reveals.name "Contact reveals" / .help "Buyers cannot see sellers' contacts."
- admin.pauses.confirm.title "Pause {name}?"; admin.pauses.confirm.body "This stops it for everyone until you turn it back on."; admin.pauses.confirm.action "Pause now"
- admin.pauses.done.on "{name} paused."; admin.pauses.done.off "{name} back on."; admin.pauses.unchanged "Nothing changed — it was already set."
- admin.pauses.error "The pauses could not be loaded."; admin.pauses.readOnly "You can see the pauses but not change them."
Test ids: admin-pauses-page, admin-pause-row-{switch}, admin-pause-switch-{switch}, admin-pause-confirm, admin-pauses-error.

## Part B — Scheduled jobs page and menu mark
One mechanism: the job-health reader and its words move to src/lib/job-health.ts (two features read them): `JOB_OUTCOMES`, `PAUSE_REASONS`, `OUTCOME_KEY`, `PAUSE_KEY`, `JobLine`, `jobLineOf(entry)` (the single-entry parse, unchanged behaviour), `jobsHealthOf(raw)` (array parse for `admin_jobs_health`, adds `overdue`), `jobNeedsAttention(entry)`. use-name-checks.ts keeps `useJobLine`/`resumeJob` and re-imports from the lib; job-line.tsx keeps its sentence and Resume and its test ids.
Files
- src/lib/job-health.ts + job-health.test.ts (moved assertions plus array/attention cases).
- src/features/admin-screening/use-name-checks.ts, job-line.tsx (imports only).
- src/features/admin/sections.ts: section `jobs`, path `/admin/jobs`, `services:view`, group `services`, `alert: "jobsAttention"`.
- src/features/admin/rail-items.ts: `jobs: Timer`.
- src/config/panels.types.ts: `NavAlertId = "legalReview" | "jobsAttention"`.
- src/components/shell/admin-nav-layer.ts: `jobsAttention: "admin.nav.alert.jobsAttention"`.
- src/features/admin/nav-alerts.ts: second query, key `[AUTH_DERIVED_ROOT,"admin","jobs","attention"]`, enabled only when the caller holds `permissionOf({door:"admin_jobs_health"})`, staleTime 5 min; failed read stays a failed query; resume re-reads it via `refreshAfterWrite`.
- src/routes/admin.jobs.tsx; src/features/admin-jobs/jobs-service.ts, use-jobs.ts, jobs-page.tsx (DataTable under StepUpGate, Resume through `admin_job_resume` with `p_job`).
- Tests: jobs-page.test.tsx, jobs-page-states.test.tsx, nav-alerts.test.ts additions.
Table (DataTable, cardUntil "lg")
- job (priority 1): name via `ownValue(JOB_NAME_KEY, job)`; an unmapped job shows its identifier (no invented name).
- state (1): Late / Not answered / Paused (reason, since) / OK.
- last run (2): outcome words + finished time via formatLocale.
- action (1): Resume, only when paused and `mayCall("admin_job_resume")`.
Words: admin.section.jobs.title "Scheduled jobs"; .body "Each job's last run, and any that are late, unanswered or paused."; admin.jobs.col.job/state/last "Job"/"State"/"Last run"; admin.jobs.state.ok "Running", .overdue "Late", .unanswered "Sent, not answered", .paused "Paused: {reason} since {time}"; admin.jobs.never "Not run yet"; admin.jobs.error "The jobs could not be loaded."; admin.jobs.action.resume "Resume"; admin.nav.alert.jobsAttention "Needs attention"; one name key per registered job, admin.jobs.name.<job>, listed from the registry in the build.
Test ids: admin-jobs-page, admin-jobs-table, admin-job-row-{job}, admin-job-row-resume, admin-jobs-error.

## Part C — paused contact reveal
- ad-page-refusals.ts: `ContactRefusal` gains `paused`; `contactRefusal` returns it for the paused key.
- listing-detail.tsx :1555: a `paused` branch drawing `adPage.contact.paused`.
- Red-first: ad-page-refusals.test.ts (`contactRefusal("paused:reveals")` → `paused`) and a listing-detail test (refusal line text), each shown failing on base code, not committed.
- No new string.

## Censuses and guards to meet
admin-tables / DataTable (C7), list-action-labels, destructive-red (Pause now uses destructive), switch-doors (each switch names `admin_set_pause`), menu-rows / submenu / nav, door-permissions, door-words, refusal-readers, user-facing manifest (supervisor adds rows), strings-layers, page-head, signed-in-routes, on-demand-failure, touch-size and control-role (L4), failure-notice, loading-state. New under src/: job-health.census.test.ts — no file outside src/lib defines OUTCOME_KEY/PAUSE_KEY or parses `admin_job(s)_health`.

## First download
- Entry grows by two route stubs and heads (`/admin/pauses`, `/admin/jobs`), two register lines, two icons, the new base words, the second alert key. Every page that draws the admin entry grows a little; `/admin/screening` changes by the moved module only. Two new pages need ceiling lines. Supervisor measures (DEC-390).

## Browser tests
No e2e file reads these test ids, routes or `contactRefusal`; `admin-job-line` and `admin-job-resume` stay. No STOP found; rechecked by rg in the build.

## Not in this part
Market readiness page; sign-up paused words (finding); check-doors-allowlist lines 45–46 (after CG, exact ruling).

## Technical write-back
Final action: restore package.json, bun.lock, src/integrations/supabase/** and .lovable/plan.md from the ruled base, commit, paste `git diff --name-only <base>`.
