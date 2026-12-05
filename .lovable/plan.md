# Stage 2 screens, part A: plan (nothing changed)

Branch lovable/next, head 4c1f91454. Only this plan file was written (a platform path, put back from the base at the part's last step). No build was run, because the ruling says change nothing.

## A1 The area
- Routes: `/admin/safety` (Overview), `/admin/safety/dials`, `/admin/safety/policy`, `/admin/safety/emergency`. Each is its own file under src/routes/, which gives each page its own chunk and ceiling.
- Menu: one sections entry, `{ id: "safety", path: "/admin/safety", door: "admin_screening_overview", group: "services" }`, placed beside `ai`. The page draws the area's own tabs as links. A tab is offered only when its page's door may be called (`useMayCall`): Dials and Policy read `admin_screening_dials` and `admin_screening_policy`, and Emergency is offered to a holder of `screening:stop` or `screening:switch`.
- Opened by address without the permission: the admin shell's existing gate, `mayOpenPage` (src/features/permissions/route-acts.ts, called at src/routes/admin.tsx:109), draws the shell's no-access words. Each new route joins route-acts with its door. Tests are in the form of section-gate.test.tsx.
- The present `/admin/ai` and `/admin/screening` pages are left alone.

## Service module
`src/features/admin-safety/safety-service.ts`, in the form of pauses-service.ts:
- typed reads for overview, dials and policy, with the shapes taken from the generated client types and the keys the doors answer (overview: appeals_for_person, automatic_7d, automatic_share_7d, blocked_1d, decided_1d, decided_7d, held, jobs_failed, jobs_waiting, pass_marks_set, person_7d, switches; dial rows: ceiling, country, dial, floor, is_switch, private, sealed, value; policy rows: code, kind, country, active)
- the five writes
- the query keys, which never hold a value
- one `SAFETY_REFUSALS` word map for `readRefusal` and `refusalText`

An answer that does not parse becomes `readFailed(...)`, and every notice is handed that read's own failure.

One reason-and-confirm piece, `safety-confirm.tsx`, reuses PauseConfirm's form (a reason through Field, a confirm, and the second factor through `stepUpOf`). If its props cannot serve these writes, it is extended rather than copied.

## A2 Overview
- Draws only what the read answers: jobs by stage and by age band, failed jobs, decisions over 1 and 7 days, the share decided automatically, held ads and the oldest one's age, appeals for a person and the oldest one's age, the provider's blocks over 1 day, each market's switch, and whether the pass marks are set. It has no controls.
- AI spend: I propose a link to `/admin/ai` and no reuse of that page's hook. Reusing it would pull ai-service into this page's first download, and I can't measure that cost until the build.

## A3 Dials
- Shown in a DataTable: dial, market (the site's row or a market's), switch, sealed, and value with its floor and ceiling.
- Private dials: when the answer carries only a set/not-set value, the screen draws "Set" or "Not set", never a number. It decides by what the answer carries, not by the caller's permission.
- Editing: a holder gets one edit icon per row, and the editor sets the value with a reason, for the site's row or a market's.
- Switch rows: shown as on or off, with a link to Emergency and no edit control.
- Sealing: a holder sees one Seal form on an unsealed dial (value, lowest, highest, reason). Once sealed, the form is gone and the screen says the limits are fixed.
- Refusals in words: unknown dial, unknown market, a switch, not yet sealed, outside the limits, limits that do not hold the value, reason missing or too long, second factor not given or abandoned.

## A4 Policy
- Shown in a DataTable of code, kind, market and active.
- A holder of `screening:policy` can add a code, change its kind, retire it or bring it back, each with a reason.
- Not offered, because the rows already show it cannot be done: retiring the last active severe code of a market, and retiring the provider-block code or moving it off severe. The door's refusal words are shown as well.
- A link to Translations; no wording editor.

## A5 Emergency
- Stop: "Stop automatic decisions everywhere", with a reason and a second factor, drawn for a holder of `screening:stop`. Afterwards the screen shows the `closed` rows the door answered, and every market reads off.
- Open a market: one market at a time, with a reason and a second factor, drawn when `useMayCall` allows `admin_open_screening_market`. The screen explains what opening does before the press.
- Refusals and their next steps: not the super admin; a pass mark not yet set (`passMarkUnsealed`, with a link to Dials); already on (`alreadyOn`); unknown market (`badValue`).

## Files
- `src/features/admin-safety/`:
  - safety-service.ts, safety-confirm.tsx, safety-tabs.tsx
  - overview-page.tsx, dials-page.tsx, dial-editor.tsx, dial-seal.tsx, policy-page.tsx, policy-editor.tsx, emergency-page.tsx
  - a `*-states.test.tsx` for each page, plus safety-service.test.ts and dials-private.test.tsx
- `src/routes/`: admin.safety.tsx, admin.safety.dials.tsx, admin.safety.policy.tsx, admin.safety.emergency.tsx
- `src/features/admin/`: sections.ts and its test; route-acts if it needs the new pages (a mechanical edit)
- Locales: en-admin.ts, and am-admin.ts with your text only
- `scripts/conformance/user-facing-manifest.txt`: new rows
- `e2e/admin-safety.spec.ts`
- `docs/features/admin-safety.md`
- Both i18n usage maps regenerated

## Lists to join, confirmed at the build's start
- the sections test
- route-acts and the admin route-page list
- page-states tests
- the DataTable, Field, touch-size, failure-notice (error-reports) and door-call (routes.test and ESLint `rpc`) censuses
- strings-layers, i18n usage and hardcoded strings
- user-facing manifest and allowlist
- crawl pages: the new rows by your text
- route-budgets: four ceilings, by your measured text only

Allowance lines for these doors: I searched `scripts` for the eight door names. I found the public-surface, acceptance-doors, permission-register and check-doors `filter-off-helper` lines, and none says a door is called by no screen, so I expect no allowance line to be removed. I will check this again at the build's first commit.

## Test ids (proposed; to be checked free in src/, e2e/ and scripts/ at the build)
- SAF-1..n: component tests, one per state per page, at 360, 768 and 1280
- SAF-PN-1: the private-number law
- ASF-1..6: the browser spec. Each screen is reached by a holder and refused to someone without the permission; a scratch market's dial is set and read back; the stop is pressed on a scratch market and read back.

No Seal, no change to the site's own row, no real market opened; no new helper (I expect screening-paths.ts to serve).

## Proposed turns
1. The service, the confirm piece, the routes, the sections entry and the Overview.
2. Dials (editor, seal, private-number law).
3. Policy and Emergency, then the strings with your Amharic, the docs and the manifest rows.
4. The browser runs alone, then the write-back.

## Questions
1. Routes and a single menu entry with tabs, as proposed?
2. AI spend: link only, as proposed?
3. Emergency tab: offered for `screening:stop` or `screening:switch`?
4. May route-acts be edited as a mechanical edit?
5. What does the stop answer when nothing was on? Reading SCD-4, `closed` is a list, so I propose "Nothing was on" when it is empty. Please confirm.

## Strings (English; keys under admin.safety.*), the full list given at turn 1
- section.title "AI and safety"
- section.body "Read and steer automatic screening."
- the tabs: Overview, Dials, Policy, Emergency
- dial.set "Set", dial.unset "Not set", dial.sealed "Limits are fixed"
- stop.action "Stop automatic decisions everywhere"
- open.action "Open market"
- one key for each refusal named above

No shipped string changes.

## K2 and doc lines
- The places that draw review buttons on a held ad: src/features/admin-screening/screening-page.tsx and the listing detail page's review controls. I will give file and line at turn 1.
- screening-pipeline.md, line 98 onwards ("lays them, and no screen") becomes untrue.

## First download
Not measured in this turn. Present ceilings: /admin/ai 319, /admin/screening 370, /admin/operations 308 KiB. The new pages would share the admin shell, DataTable, Field and the overlay facades.
