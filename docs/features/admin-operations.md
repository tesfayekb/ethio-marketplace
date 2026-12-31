# Admin › Services › Operations (L5)

One staff page, `/admin/operations` (section `operations`, permission `services:view`, group
`services`, glyph `Activity`), under one second-factor gate whose guard goes to every set and every
Resume. Two blocks, each reading alone and failing alone.

## The incident pauses (Part A)

- Read: `pause_state()` (`src/features/admin-operations/pauses-service.ts`), booleans only; a
  failed or out-of-shape read is a `ReaderError`, drawn as the failure notice with Retry, never
  three switches drawn off.
- Rows, in order: sign-ups, posting, contact reveals; each its name (the switch's accessible name),
  what it stops, and the shared `Switch`, which always shows the state last read.
- Set: `admin_set_pause(p_switch, p_paused)` through the guard. On asks first (`PauseConfirm`, a red
  action and Cancel, which sends nothing); off asks nothing. `changed` draws done-on / done-off,
  `changed: false` the unchanged words; then the state is read again. A refusal draws the one
  refusal reader's words (`PAUSE_REFUSALS`).
- `mayCall({ door: "admin_set_pause" })` only draws the switches read-only (with its line); an
  errored permission read is drawn as an error. The door decides.

## The scheduled jobs (Part B)

- The shared reader is `src/lib/job-health.ts` (`JOB_OUTCOMES`, `PAUSE_REASONS`, `OUTCOME_KEY`,
  `PAUSE_KEY`, `JobLine`, `jobLineOf`, `jobsHealthOf`), also read by the
  screening page's job line; `src/lib/job-health.census.test.ts` refuses a second copy.
- One read of `admin_jobs_health` (`jobs-query.ts`, five minutes fresh) feeds the `DataTable`
  (`cardUntil="lg"`, a row per job in the door's order: job, state, last run, Resume on a paused
  row for `admin_job_resume`). Its Guide (`admin.operations.jobs.guide.*`) leads to the AI
  services; an answered empty list says `admin.operations.jobs.empty`.
- A job's name comes from `job-names.ts` through `ownValue`; a job the map does not hold shows its
  identifier.
- No menu mark yet (INC-1407): the admin menu draws nothing when a mark's read fails, so a mark
  over the jobs would be a watchdog that can sleep unseen. It comes with the menu saying a failed
  check, for the legal mark too.

## A paused contact reveal (Part C, INC-1390)

`contactRefusal` answers `paused` for `paused:reveals`, and the ad page's contact block draws
`adPage.contact.paused`. Publish and renew already draw `post.refusal.postingPaused`.

## The menu's jobs mark (L5 part 2, INC-1407)

The Operations entry carries `jobsAttention`: raised when any job is late, sent but unanswered,
or paused. It reads `admin_jobs_health` for the door's permission holder through the key and
query function in `src/lib/jobs-health-query.ts`, which the jobs table also uses, so one read
serves both. Every menu mark is raised, failed or absent (`NavAlertStates`); a failed read draws
the grey marker `rail-alert-failed` with `data-failure-reason` and the words
`admin.nav.alert.failed`, never "no alert". Below 768 the ☰ carries the marks
(`menu-alert`, `menu-alert-failed`), its words as its description.

## The limits reached (Stage 5, lane R5D)

`GET /api/admin/operations/limits` answers, per limit, how many keys were counted in the last day,
how many reached the limit and how many went past it (`docs/features/rate-dials.md`, "Who reached a
limit"). For a limit a door spends inside the database "went past it" stays 0, so the page's line
leads with the keys that reached the limit.

The page's third block (lane L5R, `src/features/admin-operations/limits-table.tsx`, read by
`limits-query.ts` through the route client) draws one row per limit in the route's order: the
limit's name as it is stored, what it allows (the count and the window in its largest whole unit),
how many visitors or accounts were counted, how many reached the limit, and the highest count. The
route's `over` is not drawn (INC-2050). It reads only for a caller with `operations:view`, fails
alone with Retry, and names nobody. A limit is shown by its stored name; plain names for every
limit are not built. Tests OPS-L1 to OPS-L7 (`limits-table.test.tsx`); rows A30.11 to A30.13 of
the user-facing list.
