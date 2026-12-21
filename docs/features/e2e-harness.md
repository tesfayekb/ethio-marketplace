# E2E test harness (Playwright)

Status: **built, locally provable; CI acceptance pending operator secrets** (2026-08-01).
Approach frozen by `docs/decisions/e2e-testing-investigation.md`.

## What exists

| File                          | Role                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| `playwright.config.ts`        | Two viewport projects (360×740, 1280×800), `retries: 0`, `webServer` = Vite dev server  |
| `e2e/global-setup.ts`         | Mints ONE pre-confirmed user via the Supabase Admin API; writes `e2e/.state/` (ignored) |
| `e2e/global-teardown.ts`      | Deletes the user and verifies deletion                                                  |
| `e2e/smoke-auth-i18n.spec.ts` | The frozen first spec                                                                   |
| `.github/workflows/ci.yml`    | `e2e` job — cached Chromium, fresh build, report artifact on failure                    |

Scripts: `bun run test:e2e`, `bun run test:e2e:install`, `bun run serve:e2e`.

## DEC-023 — the local pre-commit command

The pre-commit law runs the suite the way CI does, against staging:

```
bun run e2e:local -- e2e/<spec>.spec.ts --project=desktop-1280
```

**Keys by environment only (cursor bundle C9, INC-1423).** `e2e:local` is the launcher
`scripts/e2e-local.ts` (`launchPlan` is its one pure function; `scripts/e2e-local.test.ts`
ELL-1…8 read it). It reads `E2E_SUPABASE_*` from its own environment and builds each child's
environment in its own process: no key is written into any process's command line (the old
script wrote `NAME=$VALUE` words after `env`). What a person types is unchanged
(`bun run e2e:local -- <spec> --grep <id>`), as is everything the run sets: the three guards, the
build, the stand-in flags, the worker and shard defaults. `scripts/conformance/secret-args.ts`
(CF-SECARGS-1…8) fails any script of `package.json`, shell file under `scripts/` or workflow `run:`
block that expands a secret-named variable (a name ending in KEY, TOKEN, SECRET or PASSWORD,
except a name that holds PUBLISHABLE and ends in KEY — a publishable key is public) into a
command's arguments; a prefix assignment, a set test and a shell builtin start no process and are
not findings. The executor's hook (`.cursor/hooks/`) also refuses the other environment readers
(`launchctl procinfo`, `jq`'s `env`, `awk`'s `ENVIRON` and the like: rule `env-reader`).

`e2e:local` mirrors the `e2e-build` job's environment exactly — `VITE_E2E=1`,
`NITRO_PRESET=node-server`, and the staging `VITE_SUPABASE_URL` /
`VITE_SUPABASE_PUBLISHABLE_KEY` pair taken from `E2E_SUPABASE_URL` /
`E2E_SUPABASE_PUBLISHABLE_KEY` — then serves that build
(`E2E_SERVE_BUILT=1 playwright test`) with the arguments passed through,
handing the serve `SUPABASE_SERVICE_ROLE_KEY=$E2E_SUPABASE_SERVICE_ROLE_KEY`
the same way CI does (DEC-076; the upload route's storage writes and the
service-only photo door need it). Inside the Lovable editor sandbox the script
also unsets `LOVABLE_SANDBOX` and `DEV_SERVER__PROJECT_PATH`: the config
wrapper forces the cloudflare preset when it sees either, and the node serve
then 404s every client asset.
Building with the app's own default Supabase pair is what made authenticated
specs fail locally while CI passed: the served app talked to a project the
harness never seeded.

Before building, `e2e:local` runs `scripts/e2e-browser-guard.ts`: it resolves the browser exactly as `playwright.config.ts` does — `E2E_CHROMIUM_PATH` when set, otherwise the Playwright-managed Chromium — and exits non-zero with the remedy (`bunx playwright install chromium`, or `E2E_CHROMIUM_PATH=<binary>`) when the binary is missing, so a sandbox without a browser fails in the first second, not after the build (ACT-C3-2; three occurrences).

## Serving the app in CI — dev-server mode (Option B)

CI E2E runs against the **Vite dev server** (`vite dev`), not the Cloudflare-worker
production bundle. This is a deliberate, evidence-based choice:

- `vite preview` cannot serve this app — the TanStack preview plugin imports
  `dist/server/server.js`, while Nitro's `cloudflare-module` preset emits
  `dist/server/index.mjs`.
- Wrangler can serve the local build (`-c dist/server/wrangler.json`), but the GitHub
  runner's `bun run build` does **not** produce `dist/server/wrangler.json` — a debug
  step running after the build showed the file absent, and wrangler died with `ENOENT`.
  The production worker bundle therefore does not reproduce in CI.

Dev mode serves the same SSR app and exercises routing, i18n, auth and UI faithfully,
starts in seconds, and needs no production build. Production-Cloudflare-bundle behaviour
is verified separately by the post-deploy manual/staging smoke check
(investigation report §2). The `build-and-check` CI job still validates `bun run build`;
the `e2e` job no longer builds.

Command Playwright's `webServer` runs (180s timeout, `reuseExistingServer` locally):

```
bun run serve:e2e --port 4173   # vite dev --host 127.0.0.1 --strictPort
```

`url` / `baseURL` = `http://127.0.0.1:4173`.

## Target

**ethio-staging only** (`jatpuhfdjfzctjipklmk`). `e2e/global-setup.ts` hard-refuses to run when
`E2E_SUPABASE_URL` contains the ethio-prod ref, and also refuses when the URL is not the staging
ref — the harness can never write to production.

## Self-verifying setup (fail-fast)

`e2e/global-setup.ts` proves its own preconditions before any spec runs, so a broken environment
fails at setup with a named cause instead of a downstream test timeout on an empty `/auth` form:

1. **Preflight log** — prints `E2E_SUPABASE_URL` (non-secret), whether the service-role key is
   present (`true` or `false`, never its length or any part of it: GSK-1), and whether the ref is
   staging. Throws if not staging.
2. **Create** — `admin.createUser({ email_confirm: true })`; throws immediately on any error or
   missing user id, quoting the Supabase message and status.
3. **Read-back** — `admin.getUserById`; throws if the user is absent or `email_confirmed_at`
   is unset (sign-in would fail).
4. **Only then** the credentials file is written and the suite proceeds.

Note: global-setup does not verify the `handle_new_user` trigger-created `profiles` row. The admin
Auth client uses the `sb_secret_` key, which is not the Postgres `service_role` role that bypasses
RLS, so a direct `profiles` read would be denied by the owner-only policy. Trigger correctness is
already deny-proved in P1-a (`scripts/deny-tests/phase1-identity.md`, D1–D7); the E2E test itself
exercises the profile read through the correct owner-authenticated path.

## Environment

| Name                            | Where                                             | Notes                                                                                                                                                               |
| ------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `E2E_SUPABASE_URL`              | workflow env (literal)                            | Staging URL, non-secret                                                                                                                                             |
| `E2E_SUPABASE_PUBLISHABLE_KEY`  | Actions **variable**                              | Publishable/anon key, non-secret                                                                                                                                    |
| `E2E_SUPABASE_SERVICE_ROLE_KEY` | Actions **secret**                                | Admin API only; setup/teardown, never a browser context                                                                                                             |
| `SUPABASE_SERVICE_ROLE_KEY`     | `secrets.E2E_SUPABASE_SERVICE_ROLE_KEY` (DEC-076) | The app's own serve env on every E2E serving job and `e2e:local` — the upload route's storage writes and the service-only photo door; still never a browser context |
| `E2E_USER_PASSWORD`             | optional                                          | Generated per run when unset (preferred)                                                                                                                            |

## Test data isolation

Emails live in the reserved, non-deliverable namespace `e2e+<run-id>-<n>@ethio-e2e.invalid`.
One user per run, created and destroyed in the same run; `profiles` and `user_directory`
cascade from `auth.users`. No shared long-lived fixture user; tests mutate nothing they
did not create.

### Seeding an ad under the free-slot law (D318, register row 114)

The free-slot law lives at the table (`listings_free_slot_guard`, CF-SLOT-1, register row 113):
a seller's counted baseline ads (screening, held, active, reduced at the baseline level) in a
market never exceed `market_settings_for(country).free_regular_ads` — three by default — and a
browser test's service-role INSERT is a writer like any other; no test-only switch bypasses the
guard. Every `from("listings").insert(…)` in `e2e/` therefore goes through
`e2e/helpers/listing-seed.ts` (`seedListingRow` / `seedListingRows`; CF-SEED-1,
`scripts/conformance/listing-seed.test.ts`). The helper reads the seller's room BEFORE the write,
through the guard's own readers (`baseline_level_key`, `market_settings_for`,
`seller_regular_live`), so a spec's rows are the same whether or not the guard is applied where
it runs. An ad beyond the free slots takes one of three ways, chosen by the spec's subject:
`beyondFreeSlots: "level"` seeds it at the first enabled level above the baseline (the
my-listings specs, whose doors read status and ownership — a seller with more live ads than free
slots holds levels, the realistic state); a status that does not count (closed, sold, expired,
draft) where the subject allows; or, where the subject is the feed (the cards' order and place,
never who posted them), more scratch sellers — the helper's default refuses a fourth counted
baseline ad on one seller at the seeding line with the law's words. Drafts and unplaced rows pass
through. The two INSERTs that assert the table's own refusal (AP-15) hold allowlist lines.

The law fires on UPDATE OF status, tier as well (ruling 14, INC-1061): a service-role write that
moves an existing ad INTO the counted baseline set is a writer too. Every service-role
`.update(…)` of `listings` in `e2e/` whose payload names `status` or `tier` (or cannot be read as
a literal) goes through `updateListingRow(id, patch, { tag, select?, where?, beyondFreeSlots? })`
in the same file: it reads the row and the seller's room (the row itself left out) and applies
the same rule — refused at the line by default, moved to the level above the baseline with
`"level"`; a write into a status that does not count, or one that leaves the row where it was,
passes as given. An ad that must be live beyond the seller's free slots takes its level while
it is still a draft, so the seller's own door publishes it (LG-29). CF-SEED-1 (CFS-1…4) judges
both writers.

### Reading a door's answer (INC-1062, register row 115)

A door that refuses in its body answers `{ ok: false, refusals }` with a null transport error, so
`expect(x.error).toBeNull()` alone takes a refusal for a success. A test reads an envelope door's
answer through `e2e/helpers/door-answer.ts`: `doorAnswer(result, what)` returns the payload only
when the error is null and `ok` is true, otherwise it fails naming the refusals;
`doorRefusal(result, reason, what)` asserts the named refusal. CF-DOOR-1
(`scripts/conformance/door-answers.test.ts`) derives the envelope doors from the migrations'
last declarations and fails every e2e call of one whose answer is neither handed to the helpers
nor read for its `ok` (a raised refusal the test asserts passes).

## Prerequisite: staging schema

The staging database must carry the same schema as ethio-prod (`countries`, `user_directory`,
`profiles`, `handle_new_user`, grants, RLS). Applying migrations to staging is an operator
step — see the changelog entry and the task hand-off; migrations remain append-only and
unchanged.

DEC-022 healers: a mark that violates monotonicity is corrected by a later migration that rewrites the ledger row, and the parity preflight compares against the healed value, transitively, reading the remaps from the migrations themselves (DEC-054). `--self-test` proves the remap on fixtures — healed, unhealed, transitive and unknown-old-mark cases — and runs in the migration-linter job on every push; a guard that has not been shown to fail on bad input is not trusted (§8).

## Sign-in timing gate

After submitting the sign-in form the spec waits for the **Sign out** button to become
visible — the unconditional element of the signed-in header branch — before asserting
any identity. Sign-in is async, so asserting the display name straight after the click
raced the submit (mobile-360 runs first and lost the race; desktop won it). The gate uses
Playwright's built-in waiting only; there are no fixed sleeps.

## Hydration-safe form fills

The first-running mobile project previously submitted `/auth` with **both fields empty**,
while the second, warm desktop project passed. On a cold dev-server start, Playwright could
fill the server-rendered inputs before React hydrated them. An immediate `toHaveValue` passed
transiently, then hydration mounted the controlled inputs with empty state and discarded both
values before submit.

The fill sequence now targets that cold-start window explicitly:

- email via `getByRole('textbox', { name: /email/i })`, password via its `#auth-password` id;
- the anchored Sign-in submit button must be visible and enabled, and the test waits until
  React has attached its props to the email input before filling;
- `fillUntilStable` clears and fills each field, checks the value immediately, waits 150 ms,
  and checks it again; a hydration-cleared value is retried up to five times with named errors;
- both email and password are asserted together immediately before submit; the e-mail check is
  `expectValueHeld` (`e2e/helpers/value-drift.ts`, INC-1413): the same assertion and timeout, and
  `watchValue` has recorded every write to the field since before the fill, so a failure carries one
  `[value-drift]` line (lengths, the first index that differs, same node, focus, the write trail —
  never a value). `describeValueDrift` is judged by `src/test/value-drift.test.ts`;
- submit uses the anchored `getByRole('button', { name: /^sign in$/i })`, which cannot match
  the "create an account" toggle or the disabled OAuth slots.

A test that selects a field's text before typing over it presses `ControlOrMeta+A`, never the
bare `Control+A` (INC-1091). On macOS the bare chord moves the caret to the line's start instead
of selecting, so the new text lands beside the old value and the test fails on that machine
alone. `scripts/conformance/select-all.test.ts` (SAC-1) refuses the bare chord anywhere under
`e2e/`; its allowlist is `select-all-allowlist.txt`.

## Pass bar (unchanged from the decision report)

Both viewport projects green in GitHub Actions on push to `main`; under 5 minutes added;
zero flakes across 3 consecutive runs at `retries: 0`; no secret in any log or artifact;
zero residual `e2e+%` users after the run; all existing CI gates still green.

## Serve runtime (DEC-019 / INC-088)

The suite runs the PRODUCTION build in E2E mode (DEC-018). That build is served on
**nitro's `node-server` preset** — `bun run build:e2e` (`NITRO_PRESET=node-server`)
emits `dist/server/index.mjs`, and `bun run serve:e2e:built` starts it through
`scripts/serve-e2e-node.ts` with `HOST=127.0.0.1` and the Playwright port.

Why not wrangler: nitro stamps the worker's `compatibility_date` with the build day, and
a pinned `wrangler dev` binary can never accept a date newer than its own release day,
so the serve died before the first request (INC-088). The deploy target is untouched —
`NITRO_PRESET` is set by the e2e build alone and otherwise resolves `cloudflare-module`.

Parity is not abandoned: the nightly workflow runs `cloudflare-parity-smoke`, which
builds with `bun run build:e2e:cloudflare` and serves through
`bun run serve:e2e:built:cloudflare` (wrangler) for one smoke spec.

Every e2e job verifies `dist/server/index.mjs` exists before serving; the parity job
verifies `dist/server/wrangler.json` instead.

## Zero-test evidence and platform-origin labelling

A source whose `results.json` records zero tests died in `webServer`/global setup. Its
log is summarized, never tailed raw: every line matching `/✘|ERROR|error:|Error:|exited
with code/` from the whole log (capped at 30, oldest first) then the final 10 lines.
`scripts/fixtures/e2e-log-boot-crash.log` locks the behaviour in the reporter self-test.

The report prefixes a `PLATFORM-ORIGIN?` line when the run's head commit subject is
`Lovable update` or `Work in progress` (`E2E_HEAD_COMMIT_MESSAGE`).

## The render invariant (DEC-045b PART D)

`gotoReady` and the categories twin helper `findRow` call
`assertNoStringifiedLeak`: after the page is hydrated, the rendered body text
may not contain `[object Object]`, a standalone `undefined` token or `NaN`.
This is a CLASS rule, not one bug's patch — a stringified object reaching the
screen (the attributes Options column joined its option objects) is the same
defect family as an undefined slot or a NaN price. The failure names the token
and dumps the first 2 000 characters of the page text. INC-796 (2026-10-20): its
first line also names where the token is — the nearest data-testids, the element
and the text around it — because the token can sit past the dump and the failure
report shows fewer lines.

## DEC-048 — the `E2E_UI_LOGIN` knob is deleted

DEC-029 landed session injection behind a pre-committed revert knob:
`E2E_UI_LOGIN=1` sent every caller back to the real UI door. DEC-041 (amended)
then made the routing unconditional — the job-scoped identity pool ALWAYS
injects in node, while private mints (`mintPrivateSuperAdmin`, `switchUser`,
`signIn`) and the auth specs ALWAYS drive the real form. From that landing the
knob could no longer revert anything: nothing read it except
`sessionInjectionEnabled()`, which itself had no caller outside
`e2e/helpers/session.ts`.

Deleted in this landing:

- `E2E_UI_LOGIN: "1"` from all four E2E jobs in `.github/workflows/ci.yml`
  (`nightly-e2e.yml` never set it);
- `E2E_UI_LOGIN=1` from the mirrored runtime env of `e2e:local` in
  `package.json`, so the local run and CI stay byte-comparable;
- `sessionInjectionEnabled()`, plus the now-dead `uiLoginForced()` and
  `isAuthSpec()` it alone consumed, from `e2e/helpers/session.ts`.

Nothing else in the workflows changed. The LAW that auth specs prove the door
with real flows is unchanged — it is now carried by the call sites (DEC-041),
not by a path-sniffing predicate.

FROZEN RULE (pre-committed with this DEC): the next push run and the next
nightly must be green with the knob gone. Any behaviour change in a
`@private-identity` test reverts this DEC in full — restore the four workflow
lines, the `e2e:local` env entry and the three helpers as one revert.

DEC-059: the teardown retries each pooled-user delete three times with backoff and, when only those users survive, warns and exits normally — the residue reaper owns them (J3); a survivor it did not fail to delete is still an error, and the out-of-namespace guard is untouched. The failure reporter extracts post-test lines (`[e2e:teardown]`, trailing `Error:` blocks) from every source's log tail: a red form gets a "Post-test errors" section, a green form a "Post-test warnings: n" line. A green shard is never failed by cleanup, and cleanup never goes unseen. The reporter's `--self-test` renders into a temp directory and never touches the tracked evidence file (INC-191).

Deletions are declared either by the `[intentional-delete]` commit-message marker or by a line the same push adds to `docs/tracking/intentional-deletions.txt` (INC-192) — the executor cannot author commit messages, so the manifest is its door. The reporter's post-test window starts at the final Playwright summary line, so a failing test's own error is never reported twice (INC-194).

## R-TR34 — the G28 law: whole-export comparisons strip same-run scratch rows

A comparison of two WHOLE exports (a before/after capture, a round-trip no-op
assertion) strips same-run scratch rows through ONE helper:
`stripScratchRows` in `e2e/helpers/exports.ts`. A concurrent worker — or the
other viewport project — may mint and destroy its own `e2e_`/`e2e-` fixtures
between the two captures; those rows are another test's business (J6) and
never part of the invariant, which is the STABLE roster. The CSV form splits
RFC 4180 records (quotes respected), preserves the BOM and header, drops every
record naming the stem anywhere in the record, and returns the surviving row
count for the `unchanged` assertion; the parsed-row form applies the same
rule to rows already out of the file. An optional live-identity set
(INC-214 — `scratchIdentities` censused by the caller at each capture's own
time) additionally drops rows keyed by a scratch id whose own cells mention
nothing of the stem. Adopted by AT-20 (admin-attributes), CT-18
(admin-categories-lifecycle) and TR-34 (admin-translations-data); the class
was hit three times (G28) before it became a law. No assertion is weakened:
the comparison still covers every real row.

## R-EVID — evidence that survives a hard test timeout

Two failure classes cost a whole CI run because the evidence they carried was
produced by machinery that a timeout skips. Both are now laws.

**A full-walk test's per-step ladder is ATTACHED, not printed.** Timings kept in
a local array and surfaced through an expect message plus a trailing
`console.log` are lost exactly when they are needed: if the TEST budget expires,
no expect ever refuses and no trailing statement runs, so the report carries a
footer snapshot and nothing else (run 35501302989, PW-30 on both projects). The
ladder therefore lives in a describe-scoped array and is attached from the
`afterEach` via `test.info().attach("step-timings", …)` — the same hook the
fixture cleanup uses, and for the same reason (J3: an `afterEach` survives a
body timeout, a body `finally` does not). The attachment is unconditional, so a
green run publishes its measurement too.

That attachment immediately paid for itself: PW-30's ladder showed the walk
finishing in 17 s of a 172 s budget, with both Amharic reads passed, and the
trace named the hang as `click [data-testid="language-option-en"] timeout: 0` —
an UNBOUNDED click in a trailing `switchLanguage(page, "en")` restore that
`.catch(() => undefined)` could never neutralise, because an unbounded click
does not reject. The restore asserted nothing and Playwright gives every test
its own context, so it was deleted rather than bounded.

**An instrumented refusal is only evidence if it ALWAYS fires.** A dump built
after a bounded retry loop is dead code when a Playwright action timeout throws
out of the loop first — LS-11's dump (menu items, the browser's own
`/api/locations` body and codes, whether the scratch market was listed) never
printed in that run, leaving only `locator.click: Timeout 10000ms exceeded`.
Every click inside such a loop is therefore a bounded ATTEMPT: a lost click
spends one attempt and continues, so the loop can only end at the evidence.

**Which label source an Amharic option read asserts** (censused for PW-30):
option records are NOT entities in the translation bundle — they live inside the
definition's `options` array — so `entityName` never sees them. Both the
specification form (`step-specifications.tsx`) and the review
(`step-review.tsx`, through `attributeDisplayValue`) resolve option labels with
`optionLabel(option, lang)`, which is the record's own overlay: `label_am` under
Amharic, `label_en` beneath it. A test therefore sets `label_am` on the scratch
option and asserts it; there is no DB tier above the record, so no D3 overlay
assertion and no entity-translation approval apply.

## INC-276 / INC-274 — scratch categories and audit retention

- The global-setup category reaper covers every `e2e-` slug older than one hour (not only `e2e-cat-`), paged past the 1000-row cap and deleted in id batches of 100. Non-cascading dependents go first: listings in those categories, both ends of `category_tree_pointers`, legacy `category_attributes`, category `entity_translations`; attribute links, exclusions and the rail order cascade. Staging's one-off sweep: 553 hour-old leftovers before, 0 after.
- Audit retention: after the actor-list door, `maintenance_prune_e2e_audit(cutoff, include_orphans, batch)` (service_role only, ≤ 50,000 rows a call) removes rows older than 24 h whose actor is an e2e user, whose actor no longer exists (opt-in; staging only, since `adminClient()` refuses any other URL), or whose `entity_id` / `meta.slug` / `meta.key` is e2e-namespaced. Setup loops 20k-row calls until one removes nothing.

## DEC-077 — photo storage reaper

Rule: the DEC-062 reaper removes every storage object under `default/<seller_id>/<listing_id>/` for each scratch listing it reaps, in the same setup pass, and re-lists the prefix afterwards — a non-empty re-list throws. A bounded backlog sweep removes listing folders under e2e sellers whose listing no longer exists.

- Key law (`src/server/media/storage.ts`): `default/<userId>/<listingId>/<photoId>/<variant>.<ext>` in bucket `listing-photos`.
- Enumeration is storage-side (DEC-077 part 2): the backlog pages `list("default", { limit: 1000, offset })` until a short page; each entry is a seller folder. Not a live auth user (the full `listUsers` census) → orphan-user folder, every listing folder purged; a live e2e seller → only folders whose listing is gone; a live non-e2e user → kept, never touched. Reason: a reaped user's listing rows cascade away from `auth.users` while its objects stay, so enumerating live sellers could never find them.
- Bound: at most 5,000 backlog objects per run (checked before each listing folder), then `more remain: yes` and the next run continues; removals go in batches of 100; any storage error throws.
- Proof on every run that owns the maintenance pass (`E2E_MAINTENANCE=1`: lane 1 on its temporary backend, the nightly's first run on staging — DEC-369): a 1-byte object at `default/e2e-proof-<runId>/e2e-proof-listing/e2e-proof-photo/card.txt` is uploaded and purged; the count must be exactly 1 and the re-list empty, else setup throws (an unreachable bucket is a failure, not a pass). Logs `[e2e:setup] photo reaper proof: ok`.
- Supabase provider only; an R2 target is out of the harness.
- Setup logs `[e2e:setup] photo objects removed: <n> under <m> reaped listing(s); orphan-user folders: <a>; orphan listing folders: <b>; kept (live sellers): <c>; more remain: yes|no`.

## DEC-078 — flaky bodies

A flaky test's first failed attempt is quoted in the merged report, with its error context uploaded even from a green job; see `docs/features/ci-guards.md` (DEC-078).

## DEC-083 — server-error census

DEC-083 — Server-error census (2026-09-28). Every run, green or red, writes a "Server errors — census" section: [ssr-error] lines from every source, counted by normalised message. Messages on docs/tracking/ssr-error-allowlist.txt are counted but quiet; an allowlist entry must name the test that provokes it, and a message no test can be shown to provoke stays off the list. Gating rule, pre-committed: the census is non-gating for 14 days from 2026-09-28. During that window any SQL-class line on a green run (SQLSTATE classes 22, 23 or 42 — messages containing "violates", "does not exist" or "null value") receives an INC the same day. From 2026-10-12, once five consecutive runs have carried zero off-allowlist SQL-class lines, the merged verdict fails on any new off-allowlist SQL-class line; a message added to the allowlist after that date needs a DEC.

INC-625 (2026-10-14, bundle 15 turn 1) — the census counts what the lines say, so they say it by one rule: server code takes a caught error's text through `errorText` or `errorWithStack` (src/lib/error-text.ts; the rule is in docs/features/listings.md). An upstream HTML error page is counted as "upstream returned an HTML error page (<status>)" and an error with no message as "no message (<type>)" — never as "<html>" or "undefined" (run 38590378235, shard 6). A plain message keeps its words, so the allowlist's entries still match.

R1 (INC-326, 2026-09-28): every source (smoke, shards, email) uploads its log on every outcome (`if: always()`), and each section — the census and the accessibility summary — opens with the line "Logs read: <sources> · unavailable: <sources or none>"; a section names any expected log it could not read as "log unavailable" and never states zero for it. The a11y spec is tagged `@a11y` and runs once, in the smoke tier; the shards exclude it. A new parser-less file under a prettier glob lands with its .prettierignore line in the same turn, and format:check runs on the whole tree before reporting.

- Implementation (`scripts/e2e-failure-report.ts`): `allSsrLines` reads every line, with no cap (quoting keeps the 20-line cap). `normaliseSsr` strips the server logger's `[req <id>]` prefix wherever it stands (INC-1371, cursor bundle C4, EFR-8), the path prefix, ANSI codes, UUIDs, numbers and quoted values. `ssrCensus` judges quietness per line, against the key and the redacted line, so a pattern can name a quoted constraint. `ssrCensusSection` renders in `renderSources` and `renderGreen`. Verdicts and promote are unchanged.
- Self-test fixture: `scripts/fixtures/e2e-ssr-census/job.log.txt`, a real local capture.
- W2 allowlist additions (2026-09-28, from run 36494534782), each deliberately provoked: `export_failed permission denied` (AT-16), `preview_failed permission denied` (AT-23, CT-22), `commit_failed step-up required` (CT-23), `strings emptyFile` (IG-4), `commit_failed duplicate key value violates unique constraint` (AT-58, INC-327). `listing not found` stays OFF: no test provokes it deliberately — a scratch seller's debounced autosave reaches the door after the afterEach has deleted the draft (the page fixture outlives the hook).

INC-894 (Foundations turn 23): a stream render error ("Error in renderToReadableStream:" / renderToPipeableStream) is written with the `[ssr-error] render` tag by src/lib/error-capture.ts, so the census counts every page that fails to render on the server; an abandoned request's unhandled-500 stack (INC-893) is one `[aborted]` warning (row 33).

## DEC-084 — accessibility pass

DEC-084 — Accessibility pass (2026-09-28). The smoke tier runs axe-core on the marketplace home, /auth, and wizard steps 1, 3 and 5, at mobile-360 and desktop-1280, and the report carries serious and critical counts per page and project. The public listing page and the seller storefront join the roster in the turn that builds each of them; a build prompt for either page that does not add it is incomplete. Gating rule, pre-committed: non-gating until five consecutive runs have carried zero serious and zero critical violations; from the sixth such run, the merged verdict fails on any new serious or critical violation. A violation may be exempted only by a DEC naming the rule id and the page.

- Implementation: `e2e/a11y.spec.ts` (A11Y-1, A11Y-2) is on the smoke tier's file list in `ci.yml`. It prints `[a11y] <page> <project> serious=<n> critical=<n>` and then fails on any serious or critical violation (gating flip 2026-09-29, W5: seven consecutive clean CI runs, 611e109 → 4de0e33). The reporter's `grepA11y` and `a11ySection` render one line in both forms. `@axe-core/playwright` is pinned at 4.13.0, and only the test runner imports it.
- The one audit (cursor bundle C12, 2 Dec 2026): `auditPage` (`e2e/helpers/a11y.ts`) is the only function that runs axe, and it reads the page after `settled` (A11Y-2's wizard-5 contrast finding came and went on this computer — 3 of 10 base A11Y-2 runs failed on it, none of 10 after); the smoke's `audit` calls it, and so does the failure crawl (`e2e/helpers/failure-crawl.ts`), which audits every page it opens at its first and last width (360 and 1280 px) as the page's own audience, and prints `[a11y] <row id> <mobile|desktop> serious=<n> critical=<n>` (the same shape, so `grepA11y` reads both). Today's violations on the crawl's pages are `a11y <route> [as <audience>] <rule id>` lines of `scripts/conformance/failure-crawl-allowlist.txt`, each ending on `2026-12-31` (the gating rule above, "exempted only by a DEC", binds the smoke's five screens as written; the crawl's lines are the C12 brief's own allowance: each names the rule and the page, carries an end, and the crawl fails a line whose page no longer shows the rule). The fixes are a Lovable lane's, which retires the lines. See `docs/features/failure-crawl.md`. The census refuses a second builder: CF-HELPERS-17 (`scripts/conformance/e2e-helpers.test.ts`) fails any e2e file other than `e2e/helpers/a11y.ts` that imports `@axe-core/playwright` or constructs `AxeBuilder`, so the house-style fixture's HS-2 audits through `auditPage` too (INC-1463).

- INC-323 afterEach rule (2026-09-29): a hook that purges drafts takes `{ page }` and runs `await page.goto("about:blank")` BEFORE any purge, so the page's debounced autosave cannot reach a deleted draft. Applied in post-wizard, a11y, photo-pipeline. W5 (2026-09-29): the step is `stopPageBeforePurge(page)` — wait for network quiet (bounded), then blank — because a save already in flight is still processed server-side after the browser aborts it.

## DEC-087 — timing census and the file-is-the-shard-unit rule

DEC-087 — Timing census (2026-09-29, non-gating). Every run, green or red, writes a "Timing (DEC-087, non-gating)" section: per source (smoke, shard n, email, changed) the wall time from its results.json (`stats.startTime` / `stats.duration`); per spec FILE the summed test duration (every attempt counted) and the source(s) that ran it; the 15 slowest tests (title, project, duration). The section opens with "Results read: <sources> · unavailable: <sources or none>", as in DEC-083; a source without a results.json is named, never counted as zero.

- Implementation (`scripts/e2e-failure-report.ts`): `testTimings` walks a results.json; `timingSection` renders in `renderSources` and `renderGreen`. Verdicts and promote are unchanged.
- Self-test fixture: `scripts/fixtures/e2e-timing/results.json`, a real local capture (the before-split shard 3/6 run, 98 tests).

THE FILE IS THE LANE UNIT. `playwright.config.ts` sets `fullyParallel: false`, and the lane plan (DEC-375 b) distributes whole spec files: one large file is one lane's long pole. No spec file carries more than ~25 tests; a file that grows past that is split by area, helpers moved to `e2e/helpers/` unchanged, every test keeping its exact title and body, and its afterEach/afterAll hooks travelling with its tests (J3).

- CI-T1 split (2026-09-29): `post-wizard.spec.ts` (76 tests) became `post-wizard-category` (20), `post-wizard-specs` (23), `post-wizard-pricing` (13), `post-wizard-resets` (8), `post-wizard-place` (12); `admin-attributes.spec.ts` (64) became `admin-attributes-library` (20), `admin-attributes-import` (16), `admin-attributes-links` (11), `admin-attributes-editor` (17). The attribute console's module-level locators and fixture helpers moved to `e2e/helpers/admin-attributes.ts`; the wizard's describe-scoped helpers and its afterEach are repeated in each wizard file that uses them. Total listed tests 922 before and after; tag selections unchanged (@global-state 16, @a11y 4, @private-identity 34).

JUDGE (pre-committed, DEC-087): the split is kept as a win if the median push→report wall time over the next three green CI runs is ≤ 19 minutes (80 % of the current ~24-minute median); if not, the timing section names the new long pole and nothing else changes without a new DEC.

## DEC-097 — E2E account pool (adopted provisionally 2026-10-01)

Why: staging was minting about 4,000 users a day (one per test), and deleting a user does not take it off the monthly-active count.

- `leaseUser()` (`e2e/helpers/users.ts`) returns a confirmed account `e2e-pool-<lane>-<NNN>@ethio-e2e.invalid`. Lanes are `s<shard>a` / `s<shard>b` on CI (alternating by run-number parity, so a run never shares accounts with the cancelled run before it), `nightly` (set by `playwright.nightly.config.ts`) and `local`. Lanes never share accounts.
- Class (i) also covers a test that exhausts a per-user budget (INC-377) and a test whose subject is the minted address itself (INC-378). User rows are found by search or a unique filter, never by page position (G28).
- The reaper clears every per-account meter: `rate_limits` rows keyed by the user id and by the user's listing ids. The import preview budget (server memory) and the catalogue-find limit (hashed address) are not per-account database rows.
- Decision rule: bring-up fixes for deterministic failures are allowed until the first fully green run; from then, three consecutive green runs with no pool-traceable flake ADOPT, and any pool-traceable red or flake REVERTS.
- Seat = `parallelIndex × 10 + n`, where n is the account's order within its test. The pool's size per lane is workers × the most accounts any one test leases, not the number of tests.
- Accounts are created on first lease if they are missing, and are idempotent. Teardown and the nightly sweep never delete them, because both only match `e2e+` addresses.
- At every lease the account is reaped back to the state `handle_new_user()` leaves: listings (with cascades), rate-limit rows, every role except the base `user` role, profile and directory defaults (ET / ip_guess, active), MFA factors and the ban. It also gets a fresh random password, kept in memory only, and every session is revoked. Roles a test grants therefore last only until the next lease.
- Keep minting with `createUser()`: mfa-stepup, auth-reset, auth-signin-errors, auth-callback, `@private-identity` (`mintPrivateSuperAdmin`), admin-users TARGET accounts, and the PW category "stranger" deny proof.
- Each run prints `[e2e:teardown] accounts signed in this run: <n> (pool <p>, fresh <f>)`. The count comes from `.state/accounts.log` plus the setup's own mints, read per id against `last_sign_in_at` after the run started.
- Decision rule: ADOPT after three consecutive full green runs with no flake-ledger entry traceable to a shared account, where each run's count is ≤ pool size + the minting tests. Otherwise revert to per-test minting.

- INC-379: helpers that read "any" reference row (locations, categories, attributes) exclude `e2e`-prefixed scratch rows and pick by a fixed order (slug / attr_key).
- INC-383 / G28: every destroy helper throws with the database's message on a failed delete (category pointers first, both edges); a scratch root pointer sorts at display_order ≥ 2,000,000, after every real root; roster tests find a real row by `category-search` (`anchorRealRow`), never by its place on page one.
- INC-384: no box is read while an animation runs; a helper that opens an overlay ends with `settled(page)` (e2e/helpers/ui.ts).
- INC-1328 (cursor-bundle-8c-3c): `settled(page)` waits two animation frames before it lists the running animations, so a transition the page begins on its next style update (the ad page's segment fade, which made SAP-1 retry on WebKit) is awaited too. The added wait is two frames per call (about 33 ms at 60 Hz). SAP-4 (e2e/sage-ad-page.spec.ts) proves it: a transition begun in the frame after the call is awaited, red on the base helper.
- INC-940: boxes a test compares are read together, once the layout has stopped moving — `layoutBoxes({ name: locator, … })` (e2e/helpers/ui.ts) reads every box in one frame after `settled(page)` and returns them only when a read two frames later agrees; never `.boundingBox()` one by one (the census scripts/conformance/layout-reads.test.ts; its allowlist shrinks file by file under INC-946).

### DEC-099 — reset by census (INC-380)

The reaper resets what `e2e/helpers/pool-reset-map.ts` marks RESET; everything else holding a user id is EXEMPT with a reason. `src/test/pool-reset-map.test.ts` scans `types.ts` (columns user_id, seller_id, actor_id, target_id, actor, reviewer, \*\_by) and fails on any table in neither list. Tests also undo their own writes on leased accounts. Decision rule (replaces DEC-097's count, restarted at zero on this landing): three consecutive green runs with no pool-traceable flake ADOPT; any pool-traceable red or flake REVERTS the pool to per-test accounts, no further bring-up.

- DEC-104 (2026-10-02, fixes INC-385): every service-role client in e2e/ (`adminClient`) passes `retryingFetch` (`e2e/helpers/net-retry.ts`) as `global.fetch`; a THROWN fetch is retried at most 3 times (300 / 1,500 / 5,000 ms), any Response is returned as it is, every method retries, and teardown prints "[e2e:teardown] transport retries this run: N" by method, by cause code and ran-out count. ADOPT after five consecutive full CI runs with no transport-error failure or flake in a service-client call and the teardown line in every source; a failure traced to a replayed insert removes the POST retry only.

## Choosing specs by what changed (DEC-115, bundle 3)

`bun run scripts/e2e-select.ts` prints the specs a change must run: one table
maps source areas to spec globs; a changed spec selects itself; a changed e2e
helper selects every spec importing it (transitively); a migration selects the
areas on its `-- e2e-areas:` header line (no line → ALL); an unmapped src file
or a harness file (playwright.config.ts, global setup/teardown,
serve-e2e-node.ts) selects ALL. `bun run e2e:changed` runs the list locally;
on ALL it prints and stops — CI carries the rest. The build job runs
`--self-test`: every spec reachable from an area, no stale area glob. INC-1500
(cursor-stage2-b12): `deadSourceGlobs` (SEL-5, `scripts/e2e-select.test.ts`) fails
when any area's SOURCE glob matches no file at the tree's head, so a folder a
rename left or one never made cannot select nothing in silence; INC-1492: the
`admin-safety` area (the safety screens' folder and routes) selects the admin
services spec, where their browser tests sit, instead of ALL.

## Byte-batched service reads (Bundle 6 Part G, INC-454, DEC-138)

- Every `.in(...)` list the service client builds from an unbounded source (the scratch-role, seller-listing, photo-folder, category and ratified-am reaper reads in `e2e/global-setup.ts`; a pool account's listing meters in `e2e/helpers/users.ts`; a location's descendants in `e2e/helpers/locations.ts`) is cut by `chunkByLength(values, maxChars = 4000)` in `e2e/helpers/chunk-by-length.ts`: order kept, nothing lost, an over-long value its own batch. The category reap uses half the cap because its pointer step names each batch twice. Lists bounded by a test's own input stay as they are.
- EN baseline heal (INC-175, INC-493, DEC-160): runs in EVERY setup, before the maintenance gate and whatever `E2E_SHARD` is, so no lane (shards 2–6, smoke, email, fast, nightly, local) starts its tests against an old English text; the reaper, the prunes, the storage sweep and the tripwire stay behind the gate (`E2E_MAINTENANCE=1`, set by lane 1 and the nightly's first run — DEC-369; a shard named `1`, which no job sets, also passes it). It reads the `en` rows of `ui_translations` one REST page at a time (`readAllPages`, ordered by key), compares them in memory with the compiled catalog through the pure `staleEnKeys` (scripts/en-baseline-heal.ts, tested beside it), and writes only the rows that differ or are not approved (value = compiled, status approved, machine false, flagged false, flag_note null, origin sync). Scratch keys (`e2e.scratch.`) and Amharic are never touched.
- `[e2e:setup] healed <n> stale EN rows (INC-175; probe complete; <ms> ms)` — or `(INC-175; probe INCOMPLETE: <message>; <ms> ms)` when a page of the probe could not be read; an incomplete probe does not fail the setup.
- `[e2e:teardown] transport retries this run: … ran out: <n>` — when n > 0 it is followed by the exhausted calls, method and path without query string, e.g. `ran out: 2 (GET /rest/v1/ui_translations ×2)`.
- The pooled super admin's baseline (INC-173b, INC-1071 — `resetLanguageBaseline` in `e2e/helpers/ui.ts`, run by `signInJobSuperAdmin` before every borrower): the slot's `rate_limits` rows (key = its user id) are deleted — a leased account's go with `reapPoolAccount`, the slot is never reaped, so one lane's borrowers counted on one key (the `account_pref` dial of `user_set_preferred_language`, spent once per borrower by the first page load's language save) — logged `[e2e:pool] slot <n> counter baseline cleared <k> rate_limits row(s) (INC-1071)`; then `profiles.preferred_language` back to NULL, logged `… language baseline cleared <code> → null (INC-173b)`. The two other fixed identities have no acquire helper to carry the rule: the state file's base test user (`layout`, `shell`, `auth-callback`, `phone-frame`, `auth-signin-errors` sign it in themselves, and its preference, once saved, stays) and `legal-doors.spec.ts`'s password sign-in of pool slot 0 (an aal1 proof) — named, not reset.

## Scratch attribute definitions reaper (INC-458, DEC-142, 2026-10-06)

In the setup's maintenance block, after the scratch-category reaper: `public.attributes` rows whose `attr_key` starts with `e2e_` or `e2e-` and whose `created_at` is older than the 3h fixture window (`cutoff`). The selection is the pure `planAttributeReap` (e2e/helpers/attribute-reap-plan.ts, tested in src/test/attribute-reap-plan.test.ts); a key also counts as scratch when `e2e_` or `e2e-` follows a hyphen directly (a family prefix such as `pricing_type-e2e_…`, INC-463); any other key is never chosen, and a stale definition that a kept definition depends on stays for a later run. Per batch (chunkByLength, ≤ 4,000 characters): links → translations (`entity_type` 'attribute') → definitions, a dependant first; every step throws with its name. Log line: `[e2e:setup] reaped <n> stale scratch attribute definition(s); kept <m>`. Runs on the maintenance owner: `E2E_MAINTENANCE=1`, which lane 1 and the nightly's first run set (DEC-369), and a local run may set.

## Scratch target languages reaper (INC-1584, Stage 2 b9, 2026-12-11)

In the setup's maintenance block, straight after the fence-language sweep: `public.languages` rows that `scratchTarget` (e2e/helpers/ad-translation.ts) made and a killed run left, so they stay in the public list every page reads. A scratch target language has two marks, drawn in one place (the pure e2e/helpers/language-reap-plan.ts, tested in src/test/language-reap-plan.test.ts, SLP-1 to SLP-6): its code is `q` and seven letters, and its English name is the scratch list's `languageName` (`E2E ad translation `) and the code. The maker (`drawScratchLanguageCode`, `scratchLanguageName`) and the plan (`planLanguageReap`) read that one form. A spec that needs a code the verdict's shape must read as none (INC-1588, PLT-3's malformed codes) takes it from `malformedLanguageCodes` (the same file, SLP-6), made from one scratch code, never as a language-code literal; a spec that creates a language through the guided picker (TR-25) takes it from `drawPickerLanguage` (e2e/helpers/translations.ts), which draws one of the picker's offered languages that no `languages` row holds (`drawFreePickerLanguage`, SLP-7), never `sw`. The sweep reads `languages` by `likePrefix(SCRATCH_PREFIXES.languageName)` made before the last hour; the plan keeps every row that lacks either mark (a real code that begins with `q`, an eight-letter code under a real name) and every row whose date cannot be read. For each language it plans: first the rows of `listing_translations` held in it (the table's `language` has no ON DELETE, so a held language cannot go; a translation is derived data and never an ad, so no ad is deleted here), then the language (its `ad_translation_jobs` cascade). A failure is logged and never fails the setup (`reapStaleScratchLanguages`, e2e/global-setup.ts): this is residue, not state, and the next run tries again. Log lines: `[e2e:setup] reaped <n> stale scratch language(s)`, and on a failure `[e2e:setup] reaping the scratch language <code> failed: <message>` (or `reaping the translations in <code>`, or `reading the stale scratch languages`). Runs on the maintenance owner, as the attribute reaper does.

## The app under test must point at staging (INC-464, DEC-146, 2026-10-06)

Rule: before any browser test runs, the setup proves that the app under test points at ethio-staging, not only the service client. `assertAppTargetsStaging` (e2e/helpers/app-target.ts) runs in the global-setup preflight right after the `E2E_SUPABASE_URL` check: it throws unless `VITE_SUPABASE_URL` contains the staging ref, and when `SUPABASE_URL` is set it must contain it too. On success the setup logs `[e2e:setup] app target is staging = true`.

The refusal message (URL only, never a key):

```text
[e2e:setup] the app under test does not point at ethio-staging (VITE_SUPABASE_URL = <value or "(unset)">). Start local runs with: bun run e2e:local
```

Local runs start only with `bun run e2e:local` (builds and serves with the staging environment) or `bun run e2e:changed` (which calls `e2e:local`). A plain `playwright test` reads the committed `.env`, whose address is not staging, and now stops in setup.

## Bundle 7 spec files

- `e2e/posting-routes-catalog.spec.ts` (posting routes): PR-34–39; scratch catalogue, leased sellers; each seller's `seller_places` row is deleted before scratch places.
- `e2e/post-wizard-recent.spec.ts` (posting wizard): PW-171, the "used before" chips.
- PW-172 (details), PW-173 (where), PW-174 (resets).
  Seeders' cleanup rule: rows that point at a scratch place or category are removed before it, in an afterEach that throws on failure.

## Bundle 7 Part E specs

- `e2e/admin-categories-home.spec.ts` (CT-38..CT-41, categories area): delete refusals, home path, door-only writes.
- `e2e/admin-attributes-safety.spec.ts` (AT-73..AT-77, attributes area): holders, merge refusal, preview holders, order rule.
  Both seed scratch rows through the service client before navigating and reap them in `finally` with destroys that throw.

## Bundle 7 additions

- New spec files and areas: e2e/admin-attributes-safety.spec.ts (holders, merge refusal, order rule), e2e/admin-categories-home.spec.ts (home path, delete refusals), e2e/post-wizard-removed.spec.ts (removed answers, D5). IB-3 joins e2e/i18n-bundle.spec.ts; it waits for the provider's settled gate state before reading the page, because the server-rendered shell is present before the catalog effect runs.
- Seeders remove every scratch row they create in a hook that survives a timeout. `destroySpecSet` is handed attribute keys and throws when handed something shaped like a row id.

## The public category menu's one reader (INC-170's class; bundle 11 turn C3, 2026-10-12)

Other tests' scratch roots (slugs `e2e-…`, J1) sit in the public rail and drawer while a test reads them. Three times a reader judged them as the catalogue — INC-170, INC-170b and INC-561 (the i18n coverage check read PW-171's scratch category, named by its slug's last three letters, as an English label). The class is now a guard:

- **The one reader:** e2e/helpers/category-menu.ts — `catalogueRows(scope, element?)` (the catalogue's own rows, never a scratch root: "the first category", a row's label, the catalogue's rows), `anyMenuRows(scope)` (every row: an absence, or the order of a test's own scratch roots), `ANY_MENU_ROW` (the selector, for code that runs in the page), `slugOfRow(testid)` and `isScratchSlug(slug)`. An exact row is read by its own testid as before (`rail-category-<slug>`, `rail-category-all`).
- **The check:** scripts/e2e-menu-readers.ts refuses, in any .ts file under e2e/ but the helper, a hand-built prefix selector on `rail-category-`, a pattern that strips it or a replace of it (comments are not read). Run by the unit tests: CMR-1, CMR-2 on planted text, CMR-3 on the tree (it refused sixteen readers in shell.spec.ts, category-nav.spec.ts and i18n-coverage.spec.ts before this turn moved them to the helper).
- Moved, with their meaning kept: shell.spec.ts — the menu's geometry anchor and navigation subject (catalogue rows), the Marketplace panel's first row (catalogue rows), the account panel's absence of rows (every row), the fitted row height (catalogue rows); category-nav.spec.ts — C-6..C-8's first category (catalogue anchors in the nav) and C-5's order of its own two scratch roots (every row); i18n-coverage.spec.ts — the Amharic labels check (the selector passed into the page; scratch slugs left out).

## Two pooled accounts a test at most (INC-555's class; DEC-174, bundle 11 turn C5, 2026-10-12)

A pooled lease (`leaseUser`) resets its account with about 21 calls one after another (the read-only lease study of turn 26), so a test's leases are most of its time. Three times a test that leased three accounts ran past its 60 s budget (L1b, L2, L4b — INC-555's class). The class is now a guard:

- **The rule:** an e2e test leases at most two pooled accounts; a `beforeAll` hook likewise. A test that needs a third person is split, every assertion kept, each part seeding its own rows.
- **The check:** scripts/e2e-leases.ts reads every .ts file under e2e/ with the TypeScript parser. `leaseUser` is one lease; every other function — a helper exported from e2e/helpers/ (`leaseSeller`) or a file's own (`seller(page)`, `seedWaiting()`, `scratchHolder()`) — counts the leases its body makes, through any depth; a test counts its body and every `beforeEach` of the describes around it; a lease inside a loop or an array method's callback (`map`, `forEach`, …, `poll`, `toPass`) has no fixed count and is refused; both arms of an `if` count. The job super admin (`signInJobSuperAdmin`) and `createUser` are not pooled leases. Run by the unit tests (scripts/e2e-leases.test.ts): EL-1..EL-3 on planted files, EL-4 on the tree — on the tree before this turn it refused exactly IMP-3, SC-4, SC-8 and PR-24 (754 tests and hooks counted: 351 lease none, 370 one, 29 two, 4 three).
- **Split in this turn:** IMP-3 → IMP-3 (the self target, a super-admin target) and IMP-5 (a caller who is not a super admin); SC-4 → SC-4 (a person with no role) and SC-16 (a reviewer without a fresh second factor); SC-8 → SC-8 (a person who is not a reviewer) and SC-17 (a reviewer without a second factor reveals, logged once); PR-24 → PR-24 (refused without a public name, a person without a first name) and PR-44 (a business with its name publishes).
- **Its run time (INC-571, bundle 11 turn C8):** EL-4 timed out at vitest's 5 s default in CI's component job on `6a9b0dda`: it parsed the whole e2e tree (about ninety files, 2.3 MB) twice, once for `counts` and again inside `check`. It now parses once (`overLimit` judges the counts already made) and carries a 20 s limit, its cause written beside it.
- **Not in this decision:** the reset itself (its calls made in parallel) is a harness change under G22 and needs its own DEC; the pool is not resized.
- **JUDGE (pre-committed, DEC-174):** over the ten CI runs after this landing, count the matrix-lane timeouts (flake ledger and failures) of tests that lease two pooled accounts. 0–1: the limit stays at two. 2 or more: the parallel reset becomes the next harness item, under its own DEC with its own rule; the limit is unchanged until it lands.

## A test's own page carries its headers (INC-569, bundle 11 turn C6, 2026-10-12)

VP-11 timed out on 2fb73b85 with no line to read: it opened a second browser context only to set the edge header `cf-ipcountry`, and a test that never touches the `page` fixture leaves the run no page snapshot ("context file not found") and none of the fixture's server- and client-error capture. LS-3, LS-4 and LS-6..LS-10 (shell.spec.ts) did the same; LS-6's flakes (INC-285, INC-428, INC-502) were diagnosed without either.

- **The rule:** a test that needs request headers or cookies sets them on its own page's context (`page.context().setExtraHTTPHeaders(…)`, `page.context().addCookies(…)`). It opens a second context only for a second person or a second, isolated browser state (LS-11: a context that has never asked the routes; the multi-user tests).
- **Moved in this turn:** VP-11, LS-3, LS-4, LS-6, LS-7, LS-8, LS-9, LS-10 — every assertion kept. The census of the fifteen `browser.newContext(` calls in e2e/: these eight set headers only; the other seven hold a second person or an isolated cache (auth-callback, post-wizard-where, post-wizard-bundle2, photo-pipeline, post-wizard-category, LS-11).
- VP-11's timeout itself (one pooled account and a sign-in; 97.8 s on desktop, shard 8) is a HYPOTHESIS until its next failure can be read: the lease's ~21 calls under load (INC-555's class; DEC-174's judge).

## Refusals in the failure report (DEC-175, bundle 11 turn C8, 2026-10-12)

INC-562's class (INC-430, INC-449, INC-533, INC-562: a posting step's Next does not advance, or a save does not reach the draft) has been read four times without the answer that refused it: the fixture's client-error capture names page errors, console errors and every 5xx (INC-109), never a 4xx or a door's `ok: false`.

- **The capture** (e2e/fixtures.ts, `armRefusalCapture`, kept apart from the client errors so it never pushes one out): every 4xx answer of the app's own routes (`/api/…`) and of the database and sign-in services (`/auth/v1/…`, `/rest/v1/…`, `/functions/v1/…`) — method, path, status, the body's first 200 characters, never the query; and a 200 from a posting door (`/api/listings/draft`, `/identity`, `/publish`) that says `ok: false`, with its refusals. The last twelve are printed as `[client-error]` lines, only when the test fails, and the failure report quotes them under "Client errors" for that shard.
- **The failed requests** (e2e/fixtures.ts, `armFailedRequestCapture`; cursor-bundle-8c-3c, INC-1327): a request the browser itself failed (a refused connection, an abort, a network error) is kept as `request failed: <method> <path> (<the browser's reason>)` — the path only, never the query or the fragment; an address that is not http(s) by its scheme alone. The last twelve, in their own buffer, join the same lines after the refusals, only when the test fails. It records; it changes no retry, timeout or assertion, and INC-1327 stays open until a record names the cause.
- **`nextToStep`** (e2e/helpers/posting.ts) also names the identity save's answer, which the contact step's Next waits on.
- **JUDGE (pre-committed, DEC-175):** evidence only, kept unless over the next five completed runs it costs a source of the failure report (the reporter's own crash) or a job log past its limit; either reverts it. The posting class's fix is written from the first failure it explains.

## A flaky body carries its attempt's client errors (DEC-177, bundle 11 turn C10, 2026-10-12)

DEC-175's capture prints a failed test's refusals as `[client-error]` lines, but the failure report quoted those lines only in its shard-wide "Client errors" section, which it writes only for a source with a hard failure. The posting class (INC-449, INC-533, INC-562) shows mostly as flaky tests — failed, then passed on retry — so their refusals were printed and never read: run 38241194130 had twelve flaky tests and no client-error line in its report.

- **The body:** a flaky test's body in "Flaky bodies (DEC-078)" ends with its first failed attempt's own `[client-error]` lines, read from that attempt's stdout in results.json (`attemptClientErrors`, scripts/e2e-failure-report.ts), redacted, at most 24, under "--- client errors of this attempt (DEC-177) ---". Other stdout lines are left out; the flake ledger's line is unchanged.
- **Proof:** the reporter's self-test reads a real capture (scripts/fixtures/e2e-results-flaky-stdout.json, Playwright 1.58.1: a test whose first attempt printed two `[client-error]` lines and one other line, then passed): the body carries exactly the two; the older capture, with no stdout, carries no block. Without the change the self-test fails.
- **JUDGE (pre-committed, DEC-177):** evidence only, kept unless over the next five completed runs it crashes the reporter or puts e2e-last-failure.md past its publish limit; either reverts it.
- **First reading, in the same run (run 38241194130):** PW-57's body read "[INC-562] step 5 did not come after Next. Saves (draft, identity): draft 200 after 682 ms, ok=true | draft 200 after 1328 ms, ok=true. Refusal lines shown: none.", with "Test timeout of 60000ms exceeded" first: both saves answered and agreed; the test's 60 s budget ran out. Turn C10 also routes `reachStep7` (post-wizard-place.spec.ts, PW-112 and PW-13 in that run) through `nextToStep`.

## PR-33 counts in one clock hour (INC-572, bundle 11 turn C10)

PR-33 sent sixty-one map fallback reports one after another and went past its 60 s budget three times in seven days on a slow staging (the DEC-030 threshold). The door counts with one atomic `INSERT … ON CONFLICT DO UPDATE … RETURNING` (`consume_rate_limit`), so the first sixty now go ten at a time and the 61st after all sixty have answered. The count lives in clock-hour windows, so a run starting in the last 30 s of an hour polls the clock until the next hour has begun. Every assertion is kept.

## The category finder answers as the test decides (DEC-178, INC-577, bundle 11 turn C13, 2026-10-12)

In CI every browser test reaches `/api/catalog/find` from one address (no edge header), so the route's E2E dial — two an hour on that one key (src/server/catalog-find.server.ts) — refused nearly every search and let a few through. A search that got through was answered from the finder's index, which holds no scratch leaf made since its last rebuild, so a test's own leaf could drop out of step 1's list (PW-157, run 38218977877, "post-category-hit … element(s) not found"). The refusals were also printed beside the posting doors' own: PW-59's DEC-177 block names `/api/catalog/find` for its 429, and INC-533's two unnamed 429s were most likely the same.

- **The stub:** every fixture page (e2e/fixtures.ts, `finderStub`, auto) answers `**/api/catalog/find**` with the route's own spent-dial answer — 429, `{ "error": "rateLimited" }` — so step 1 shows the name matches and the name-only notice, as nearly every test saw before. A test that needs the finder routes it itself, and its route runs first: PW-85 gives each request its own key; PW-86 and PW-105 answer it. Pages a helper opens itself are not stubbed.
- **The evidence:** the stub's answers carry `x-e2e-finder-stub: 1`; DEC-175's refusal capture skips them, and the client-error capture skips the browser's "Failed to load resource" line whose location is a stubbed request. A finder 429 that still appears in a body came from the real route.
- **JUDGE (pre-committed, DEC-178):** kept unless, over the next ten completed runs, a failure body shows a test that needed the finder's real answer and got the stub, or PW-85, PW-86 or PW-105 fails because of it; either reverts it.

## The tidy-up round, turn T2 — two shared-row reads and a purge that raced (INC-586, INC-398)

- **INC-586 (CO-2).** CO-2 compares the countries roster's total with the service client's count of markets. The page read its total once, so a scratch market another test created or removed after that read kept the two apart for the whole wait: three retried passes in seven days. Each try now reads the database count, reloads the roster (hydration awaited), reads the page's total and reads the database again. A try whose two database counts differ saw a write in between and does not count; one whose counts agree must show that total (G28: a total on a roster other tests' fixtures change is read in a window no write crosses).
- **INC-398 ("listing not found").** The server-error census listed `[ssr-error] /api/listings/draft listing not found` 6 to 11 times a run: an autosave reaching a draft a test had already purged. Census of the 27 specs that purge listings: two open the posting form without INC-323's `stopPageBeforePurge` — e2e/post-wizard-recent.spec.ts (its `afterEach` took no page; PW-171's chip saves a draft) and e2e/photo-pipeline.spec.ts (`page.goto("about:blank")` alone, which lets a save already sent land after the purge). Both now stop the page first. **JUDGE:** INC-398 closes after three consecutive completed runs that list the message at most twice (PR-15 provokes it twice on purpose); more, and its cause is read again.

## The tidy-up round, turn T5 — a test's import never places a scratch top-level category among the real ones (INC-497)

- **Cause.** The category import's order pass (`admin_commit_category_import`, migration 20261005165621, the INC-187 pass) renumbers every sibling of a row whose place the file states, 0 to N−1, ranking the stated row by the file's value and every other row by its current place. CT-20's retire and reactivate rows stated `display_order` "0" for a scratch top-level category stored at 2,000,000, so the pass put it next to the first real top-level category and moved every real one after it by one. Each undo of a scratch top-level row renumbers them back. CT-18 exports the whole roster and previews it: when CT-20 ran between the two in the other project, its preview read "15 changed" (16 real top-level categories, all but the first moved). Turn T2's measurement on ethio-staging read the real places as 0, 2, 3 … 16, which is that trace.
- **Fix.** CT-20's rows state no place: a row without `display_order` keeps its stored one and runs no order pass. A control in CT-20 reads the top level through the service client after the seed and after each commit: the scratch category sorts after every real one.
- **Rule (G27; INC-437's sibling, the class's second occurrence).** A test's import file never states a place for a scratch row among real rows. It states that row's stored place (`storedRootLine`), a place under a scratch parent, or none. Census of 2026-10-13: CT-20 was the only file row at the top level with a stated place; the import-security rows state one but are previews, which write nothing.
- **JUDGE.** INC-497 closes after seven days with no CT-18 line reading "changed", counted from the first completed run on T5's commit. One line is allowed: the first undo of a scratch top-level row after T5 renumbers the real places from 0, 2–16 to 0–15 once.

## INC-398's evidence — which test wrote a server line (the tidy-up round, turn T7)

Turn T2's fix did not lower the count (run 38343868418 on 4959bbc4: `listing not found` ×8, shards 3, 5 and 6; the judge's first run failed). The census could not say which test wrote the lines: a server line names no test. Every line off the allowlist now carries the tests that finished next in the same log (`ssrNeighbours`, `nextLine` in scripts/e2e-failure-report.ts). The list reporter prints a test's line when it finishes, so with two workers the test that was running is one of the next two. Counted over a run, the most frequent name is the test that keeps provoking the message. The self-test proves it on the real capture behind the census: its two `listing not found` lines were followed by A11Y-2, the wizard walk that purged its seller's draft. INC-398's judge restarts from the first run that carries the names.

## A fixed slot's leftovers from another run (INC-598, bundle 12 turn T15)

A fixture that uses a fixed slot clears its own stale leftovers first (INC-428). `releaseStaleScratchAlias` (e2e/helpers/users.ts), which AU-12 runs before it assigns its reserved handle, spared every scratch holder younger than ten minutes. A run cancelled by a newer push never runs its `finally`, so its AU-12 account kept the handle, and the next run's AU-12, minutes later, was refused "That seller alias is already taken." on both attempts (run 38407106478, after run 38406458515 was cancelled). A scratch address carries its run's id (`mintEmail`: `e2e+<run>-<shard>-…`). An account from another run is now released at once; the ten-minute guard applies only to this run's own accounts. Every holder left in place is named in a `[e2e:alias] … is still held by` line, with the reason. The same guard by age alone remains in `seedGuessFixture` (e2e/helpers/locations.ts), whose scratch slugs carry the shard, not the run: watched with INC-502 (LS-6 / LS-7), one flaky line since 2026-10-08.

## Every burst against a clock-window dial stays in one window (INC-617, bundle 13 turn 15)

`consume_rate_limit` counts in fixed windows floored to the epoch — an hour's window begins on the clock hour, a day's at 00:00 UTC (supabase/migrations/20260917000149_7145d6e9-….sql). PR-9 spends the finder's E2E dial (two an hour on the test's own key) and expects the third call refused; on run 38540279452 the third call was answered 200 (2026-10-14, mobile, shard 3). The mechanism is read in the code; the moment is not observed (the job's log is not public): the run's browser tests ran across 10:00Z, and a burst that crosses the hour opens a fresh count for its third call. INC-572 (PR-33, 2026-10-12) was the same class with its own inline wait; this is its second occurrence, so the rule is written and the wait is one helper.

- **The helper:** `inOneWindow(windowSeconds, needMs, tag)` (e2e/helpers/rate-window.ts), called just before a test's first counted call. When fewer than `needMs` remain in the current window by the runner's clock, it polls the clock until the next window has begun, and the test's own budget grows by that wait (its named cause, G38). Otherwise it returns at once.
- **Census of 2026-10-14 (every spec that spends a real dial and expects a refusal):** PR-9 (the finder, 3,600 s), PR-7 (draft, 3,600 s), PR-26 (the imitation bucket, 86,400 s), PW-41 (geocode, 3,600 s), PP-9 (upload — its counter is written into the current hour's window, 3,600 s), VP-4 (viewing_place, 3,600 s), PR-27 to PR-32 through `twice` (revise, 3,600 s) and PR-33 (the map reports, 3,600 s — its inline wait replaced). The tests that answer a rate refusal by route mocking (post-wizard-bundle2, post-wizard-specs, the finder stub) spend no dial.
- **Rule.** A test that spends a dial and expects the next call refused makes every counted call in one window: `inOneWindow` first.

## CT-18 names the cell that moved (INC-497 reopened, bundle 13 turn 15)

INC-497's judge allowed one CT-18 "changed" line after turn T5 (the compaction, "15 changed", run 38394886154). A second came on 2026-10-14 — "0 added · 16 changed · 0 retired · 0 reactivated · 0 deleted · 137 unchanged · 0 refused" (run 38493145138, mobile, shard 1) — so the judge is not met and the cause is not the whole story. CT-18 read only the counts line. The preview's own answer already names each changed row (`items`: `op: "update"`, its slug, the changed cells and their names — `cat_import_plan`, supabase/migrations/20261005165621_78683470-….sql). CT-18 now keeps that answer, and when any count is not zero its failure message carries `[ct18-dump]` lines: the top-level rows at the export and now (the real ones' places, each scratch one by slug and place), then up to ten changed rows, each with its changed cells, its line in the file sent and its line in a second export read at once. Its assertions are unchanged. The next retried pass names the cell and the scratch rows alive while it moved; the fix follows from it.

## PR-26's status line names the answer (INC-616, bundle 13 turn 15)

PR-26 passed on retry three times in seven days. Two first-attempt bodies were read: 2026-10-11, a 504 from staging at sign-in; 2026-10-14 (run 38505679902, the staging outage of turn 7), a 503 from the identity route (the door never reached, INC-574) and an `afterEach` timeout — both class (b). The third (2026-10-12) was overwritten before it was read. The status assertion now carries the call's number and the answer, so the next retried pass says which.

## The step-up helpers and the countries console's wait (bundle 14 turn 2; INC-620, INC-623)

- **`staleStepUpOnClient(page)` and `afterTotpStep(spentStep)`** (e2e/helpers/ui.ts; `totpStep()` in e2e/helpers/totp.ts) replace `clearStepUpFreshness`, which wrote a stamp nothing has read since INC-167 (INC-620). The first makes the next guarded action open the modal over an injected aal2 session; the second waits, by polling the clock, for the TOTP step after the one the injected session spent, and grows the test's budget by that wait (at most one step). The rule: docs/features/step-up-auth.md, "Bundle 14 turn 2".
- **`awaitConsole(page)`** (e2e/helpers/countries.ts; `awaitRoster` calls it, and so does CO-2) waits 20 s for the countries console's search box, as before. When it does not come, the failure carries `[country-dump]` lines: the address, which of the table's states the page was in (`admin-section-countries`, `data-table-loading`, `data-table-error`, `step-up-modal`) and the start of the main text. INC-623: CO-5 passed on retry three times in seven days and CO-1 twice on 2026-10-14, each after 20 s without the box, with a snapshot ending in the footer; the next retried pass names the state, and the fix follows from it.

## Temporary test backends (D228, DEC-209) — phase 1

The separate `.github/workflows/local-backend-proof.yml` runs on dev pushes and
manual dispatch, gates nothing, and changes no existing CI or promotion job. It
starts a temporary Supabase CLI 2.120.0 stack, replays every repository migration
unchanged (with two operator-created buckets inserted in its working copy first),
builds the E2E app against that stack, and runs the same four smoke files and both
viewport projects as staging CI. The runner disposes the backend after the run.
The prerequisite census and phase 2 gaps are in `docs/features/ci-local-backend.md`.

Since DEC-283 (Foundations turn K4) the workflow runs nineteen lanes: the eighteen
(smoke, email and the sixteen numbered lanes) and `repeat`, which repeats the spec
files a push changed — and the specs importing a changed e2e helper — chosen by
`bun run scripts/e2e-select.ts --repeat`, up to six times on each project with
`--retries 0` under a 720-second test cap, starting no backend when nothing is
selected ("nothing to repeat"); scripts/conformance/repeat-lane.test.ts guards it.
Since DEC-375 (b) (the speed turn) the cap is the slowest planned lane's seconds at
one worker (`bun scripts/ci/lane-plan.ts --repeat-budget`), so the repeat lane ends
within that lane.

Since DEC-415 (the tests and CI turn 2, ruling 3) the repeat lane runs two passes under
that one deadline. The parallel pass repeats the selected specs' tests outside
`@global-state` and `@a11y`. The serial pass then repeats the same specs' `@global-state`
tests in the Chromium pair with `--workers=1`, the lane's own `--repeat-each` and
`--retries 0`. Before DEC-415 the lane left `@global-state` tests out, so a test the
serial tag moved (SMN-E13, INC-1015) was proven once a push and never repeated. `@a11y`
tests stay out of both passes; they run once a push in the smoke lane. The planner in
the select step counts both passes: one `--list` per pass, each keeping out the tags its
command keeps out, with `--pass-with-no-tests` so a spec one list leaves empty is no
error. So `REPEAT_EACH`, the per-spec fit and the time cap hold both passes, and a spec
of only `@global-state` tests is repeated too. A pass with no test to run is skipped; the
lane is red when either pass fails. Playwright empties `test-results/` before each run,
so the parallel pass's directory is set aside (an empty report when that pass ran no
test) and `bun run scripts/ci/repeat-cap.ts --merge` joins it back: one `results.json` (suites and errors in pass order, stats
summed) and both passes' error contexts, read by the cap and by the failure reporter.
The serial pass gets what is left of the deadline. When nothing is left, or the cap
stops it before a test loads, `local-backend-repeat.txt` says so on a
`- Not repeated (time cap):` line. Its `- Repeat serially (DEC-415):` line names the
serial tests and their repetitions. CF-LANES-5 (`scripts/conformance/lanes.test.ts`)
reads the workflow. It requires a serial pass for `@global-state` at one worker with the
lane's `--repeat-each`, joined back by `--merge`, and the planner's two lists keeping out
the same tags as the two commands. Its planted cases remove the serial pass, remove its
count, and change its workers, count or tags. CF-LANES-3 takes the most workers any of a
lane's runs uses.

Since cursor-bundle-8c-2a (INC-1333, INC-1311) the planner counts the lane's time in
measured seconds, not a figure assumed a test. `bun scripts/e2e-select.ts --repeat-plan`
(the select step's one call) reads the planner's two lists, the lane-weights copy the
sixteen lanes read (`--weights`, the same `chooseWeights` fallback, said on the evidence
line) and the budget, and costs every selected test as one title in one file: for each
project the list shows it in, the file's measured seconds in that project over its tests
there, summed (a file or project the weights lack costs the weights' median; the `@webkit`
pair is costed by the file's `mobile-360` measure, twice). When every selected test fits at
two repetitions, all are repeated, `each` the most the budget allows (at most six).
Otherwise, in the selector's order, a spec that fits whole is repeated whole; a spec that
does not fit has its tests whose ids stand on lines the push changed repeated first (the
parallel pass takes them by `--grep` over those ids), and the rest is named on the
`- Not repeated: <spec> (<n> tests)` lines, never dropped silently. A `@global-state` test repeats
only with its spec whole, in the serial pass. `local-backend-repeat.txt` gains a
`- Repeat by id` line and a `- Repeat cost` line (weights source, mean seconds a repeated
test, the tests costed at the median). Before this the planner charged 4.7 s a test on
both projects: run 46081846257 planned every selected test at two repetitions for 841 s and
Playwright's global timeout cut it at 961 s; the crawl files measure 606.2 s over their tests
on `mobile-360` and 0.7 s on `desktop-1280`. CF-LANES-8 (`scripts/conformance/lanes.test.ts`)
refuses a literal seconds a test in the select step and requires the plan call; RPL-4
(`scripts/conformance/repeat-lane.test.ts`) plans a captured list on that run's weights and
holds the sum within the budget, and RPL-3 reads the same planner.

Since DEC-375 (b) (the speed turn) every per-push Chromium test runs in exactly one
lane. Lanes 1 → 16 run SPEC FILES split by measured seconds, not `--shard`:
`scripts/ci/lane-plan.ts` reads `playwright test --list --reporter=json` over the two
Chromium projects and `scripts/ci/lane-weights.json` (seconds and test count per file
and project, from a green dev run's lane results; `scripts/ci/lane-weights.ts` makes
it offline), places the heaviest file first in the least-loaded lane, gives a file
heavier than a lane's mean share a lane to itself, weighs a file the weights lack by
the median file, and hands the lane its list through `--test-list`. The `smoke` lane is
the serial lane: `--grep "@a11y|@global-state" --workers=1`, so it no longer re-runs
specs the sixteen run. J8's `@global-state` tests run there, serially, on every push
since the app-fixes turn (INC-1135; `SERIAL_TAGS` holds both tags and `NIGHTLY_TAGS`
none): TR-30 failed there on the speed turn's first run for a cause in the pseudo
generator (INC-1137), not in its fixture. CF-LANES-1 has no allowlist line, and its
planted cases find an `@a11y` or a `@global-state` test in no lane. Lanes 1 → 16 run two
workers since the CI turn (DEC-378 a; the smoke, e-mail, WebKit and repeat lanes one,
CF-LANES-3). DEC-376's two workers had met its revert rule on the speed turn's first run (ATR-1
read a level rank that MON-16's scratch level moved, in the same lane's backend); INC-1136,
below, removed that class.
Since the CI turn (INC-1136) no scratch row moves a shared value in a split lane: a test
whose write changes a value that rows it did not create carry (a level's rank, the public
language list, a job's pause), or whose subject is a value other tests' own rows change
(the monetisation strip's first unpriced pair, MON-16/17), runs in the serial lane
(`@global-state`, its reason in a `global-state` annotation); any other writer goes
through a helper whose placement moves none — `seedProduct` places its row after every
row of its kind, `seedScratchReaches` its reaches above every real one,
`ensureFenceLanguage` a language never public. LG-33's rank snapshot is keyed to the
real levels. `scripts/conformance/shared-value-tables.txt` names each shared-value table
(why, the doors that write it, the sanctioned helpers) and each table a migration gives
a statement-level trigger whose writes move no such value ("read, not shared").
CF-LANES-4 (`scripts/conformance/shared-values.ts`, run by `lanes.test.ts`) reads every
service-client write under `e2e/` on those tables (`.from("<table>")…insert|update|
upsert|delete(`, and `.rpc("<door>"` for a door the manifest names); the helper is the
unit, so a writing function's calls are the sites. A site outside `@global-state` and
the sanctioned helpers fails unless `shared-values-allowlist.txt` names it, and a table
with a statement-level trigger that the manifest does not name fails.
Since the tests and CI turn 2 (INC-1015) a table can also be "shared with its readers"
(`<table> | shared with its readers | why | readers`): its writes move a value only some
tests read, so the readers run serially and the writers are not judged. A new root joins
the rail, and the rail's rows share its height (D247), so `category_tree_pointers` names the
tests whose verdict a root another worker adds can change: they read the rail and what they
judge against it in separate moments, or choose their branch from a count read before.
They are SMN-E4, SMN-E7, SMN-E9, SMN-E10, SMN-E13, ROWS-E1, ROWS-E3, ROWS-E4 and BND-E3,
each `<file>::<test id>`. CF-LANES-4 (`readerFindings`) fails a named reader without
`@global-state`, on itself or a describe around it, and a name no test of its file answers
to (stale); a looped test's id is its templated title's head. A new test that measures the
rail joins the row. SMN-E13 reads the menu's rows with its own scratch root already on the
rail, then grows its branch to one row more than they hold (`growScratchBranch`,
`e2e/helpers/posting.ts`).
Each numbered lane's evidence carries its `- Plan (DEC-375 b):` line and the plan's
line; the summary's `- Lane plan (DEC-375 b):` line adds planned against test seconds
per lane. Guards: CF-LANES-1 → 4 (`scripts/conformance/lanes.test.ts`, the one-worker
lanes in `lanes-allowlist.txt`) and LWM-1/2 (`scripts/ci/lane-weights.test.ts`). The
weights are refreshed by running the maker on a newer green run when they are the
cause of a lane more than 25 % over the mean.
Since cursor-ci-speed the plan reads the newest measured weights: a green run whose 16
numbered lanes all completed with results writes `docs/tracking/lane-weights.json` to its
evidence, `backend-images` reads the newest one once per run and hands it to the lanes
(`--weights`, `--weights-source`), and the committed file is the fallback the plan line
names with its reason (docs/features/ci-local-backend.md). The lanes' measured spread is
a finding line, `- Measured lane spread (DEC-375 b): …`, in the run's summary and the
failure file, never a verdict. Guards: CF-LANES-7, LWM-3 → 9.
Since Stage 2 b13 (INC-1587) the weights' maker leaves out a file `e2e/` no longer holds
(`weightsFrom`'s `holds`; LWM-13), so a split is re-weighed from the last green run in the
same commit without the old name (LWM-11 reads the weights' names against the tree). The files a
split makes are unweighed until a run publishes them: LWM-12 costs each spec file the lanes run
that the committed weights lack at its tests times `medianCost` (`costUnweighed`,
`scripts/ci/lane-plan.ts`) and fails a plan with a lane over the mean by more than `SPREAD_LIMIT`;
a planted unweighed file shows it. `listPlaywrightTests` is the one `playwright test --list`
the censuses (CF-LANES, CFC-7, LWM-12) read.
Since housekeeping turn 3c (INC-1107) the E2E report's head carries the lane's
coverage — `- Repeat: <U> of <T> tests repeated — specs directly changed <a>/<b>,
importers of a changed helper <c>/<d>; budget <B> s` — wherever `repeat` is an
expected source (docs/features/ci-status-reporter.md).
Since Foundations turn K5 (INC-967) the selector ranks its list — the spec files the
push changed come first, then the importers of a changed helper (`--repeat --ranks`)
— and the lane takes rank one before rank two within its budget; the time cap is read
only by scripts/ci/repeat-cap.ts (INC-966), which answers "capped" solely for
Playwright's own global-timeout message.

The proof's working copy carries named fixes (one skipped never-applied file, three
patches, six fixtures; the list in `docs/features/ci-local-backend.md`), never edits
to landed migrations. DEC-209 criterion (1) counts the migrations hosted applied.

Evidence (timings, migration result and CLI error tail, smoke counts and failing
test titles) lands only on ci-evidence at `docs/tracking/local-backend-proof.md`
for a dev run, and at `docs/tracking/branches/<ref>/local-backend-proof.md` for a
run on another ref (DEC-321, housekeeping turn 3); the workflow also keeps the
JSON reporter output and prints a notice. No hosted service credentials are used; local keys are masked. Actions permissions are
job-scoped: the one evidence-producing job has contents write, but checkout
persists no credential and only the publication step receives the write token.

The staging fence retains its default. Only `E2E_LOCAL_BACKEND=1` permits the
exact `http://127.0.0.1:31321` service/client URL; an explicitly configured server
URL must match it too. With that flag, staging-looking and production URLs are
refused with the unchanged messages. The CI-only config lives in the proof
workflow, never the platform-owned `supabase/config.toml`.

**DEC-209 — the rule, fixed before any number exists:** PROCEED to phase 2 when the proof's evidence file (docs/tracking/local-backend-proof.md on ci-evidence) shows, for two consecutive proof runs on dev commits: (1) every repository migration applied on the temporary backend; (2) every smoke-tier test that passes on staging in the CI run of the same commit passes on the temporary backend, or is named in the census with its cause; (3) the backend's start, migrations included, within 300 seconds. A failure of (1) or (2) with a named cause is fixed in turn 14b inside the proof's own working copy — never by editing a landed migration. ABANDON (staging stays the CI backend; the proof workflow is removed) if (3) still exceeds 300 seconds after those fixes, or if more than one smoke-tier spec file cannot run on a temporary backend at all.

This turn is a CI wait, not an end-to-end conclusion. The next brief reads the
proof evidence; the operator dispatches the separate FV-1 Flake check (DEC-184).

## INC-817 — a scratch market's code comes from the worker's own slot

scratchCountryCode draws from the user-assigned codes whose position modulo 8 equals the worker's TEST_PARALLEL_INDEX, so two workers running at the same moment never pick the same market (CO-7 collided on XR with two workers, bundle 22 turn 22b). CI runs two workers in lanes 1 → 16 since DEC-378 (a) (the serial, e-mail, WebKit and repeat lanes one); local runs default to two.

INC-1586 — the maker reaps before it refuses. A code is free only when no `countries` row holds it, and a market whose removal failed held its code until the setup's three-hour sweep, so two failed local runs of a test that made two markets used up a worker's five codes. When every code of the slot is held, `scratchCountryCode` (e2e/helpers/countries.ts) asks the pure plan `planSlotDraw` (e2e/helpers/country-slot.ts, tested in src/test/country-slot.test.ts, CSR-1 to CSR-5) and reaps the rows it names through the one market remover (`destroyCountry`, which `removeScratchMarketRows` serves), once, then draws; it refuses only when nothing could be reaped. A row is reaped only when it holds all four marks: a code of this worker's own slot, the scratch market's name (`SCRATCH_PREFIXES.countryName`), a creation time before the running test's start (its first draw, which the maker reads from `test.info()`'s test id and retry, because a TestInfo carries no start time; so a market the test made is kept), and a code this process has not handed out and not yet destroyed (a market a hook made and a later test still uses); a date that cannot be read keeps the row. A failed reap throws with the step named (J3); nothing is drawn while a code is free, so a healthy run reaps nothing.

## Authoring laws (Knowledge J1–J9)

Knowledge v3.11 (2026-10-23, DEC-238) binds these nine laws from here; they are the v3.10 text, verbatim, identifiers unchanged. Read them before touching e2e/\*\*.

J. TEST AUTHORING J1 Every mutable fixture is namespaced run × job (E2E_SHARD) × worker × project × test tag; every scratch slug/key starts with e2e- (letters-only prefix where a door forbids digits). J2 Global-sweep tests run in a fence language per project; real catalog keys are read-only to specs. J3 Never edit real reference rows in ANY project; per-axes scratch entities, deleted in a hook that survives a timeout (afterEach, not only a body finally) by a destroy that throws on failure; lane 1 of every pull-request run and the nightly's first run own the maintenance pass that reaps residue (DEC-369), and every setup heals the EN rows. J4 Bulk/count assertions read per-key DB truth via the service client; summaries asserted for visibility only; mismatches throw with the page/query-cache/audit dump. J5 Locators via the viewport-aware twin helpers, never bare prefix + .first(); fixtures via service-client TABLE operations; bulk tests carry a budget and named phases; anchor on structure, never English. J6 Tests mutating a global list run in ONE project; invariants and public-surface anchors exclude other tests' rows; never locate a real row by page position on a shared roster (search or DB truth). J7 Seed before navigate; assert seeded rows render before acting; polls shorter than the budget so failures assert with values. J8 @global-state tests run serial-only in the serial lane, on every push (`SERIAL_TAGS`, scripts/ci/lane-plan.ts); flaky passes are ledgered (DEC-030), 3-in-7-days → INC. J9 Identity: the pool for consumers; tests mutating their own auth state carry @private-identity and take the real door.

A test that polls database truth or navigates after a wizard change calls awaitDraftSaved(page) first (e2e/helpers/ui.ts) — INC-809.

`data-app-ready` is set once the browser has hydrated the placed first screen (DEC-266: src/client.tsx waits for React to place every streamed segment before it hydrates).

A test that picks a language while signed in on a shared account restores it before it ends. D237 (the operator, 2026-10-24): "the language picked in the menu becomes the device's favourite and the account's, every tab follows, the ★ folds into the pick (a menuitemradio — G17) … Consequence: a test that picks a language while signed in on a shared account restores it before it ends" — a pooled account's pick reaches every later borrower of it.

`window.__ethioSupabase` arrives when the client's chunk has loaded, not at mount (DEC-261: the E2E hand-off asks the door for it) — a test reaches it only through e2e/helpers/browser-client.ts (INC-959, Foundations turn C3): `awaitBrowserClient(page)` waits for the hand-off (15 s) and fails in one message naming it when the client never arrived; `inBrowserClient(page, (client, arg) => …, arg)` runs the test's code in the page with the client as its first argument, typed once (`BrowserClient` — a call a test needs is added there), no `eval` in the page (BCL-1…5). CF-BC-1 (scripts/conformance/browser-client.test.ts) names any other file that reads it; the files written before the helper hold their counts in scripts/conformance/browser-client-allowlist.txt until INC-959, each leaving when its spec is next touched.

A test reads a colour through the one reader, `okLchOf` (e2e/helpers/colors.ts: `oklch()` and `oklab()` as Chromium reports them, with their alpha — INC-910), and judges it with `isRedFill` / `isGoldFill`, which count a colour as a fill only at an alpha of 0.5 or more; `rgbOf` reads `rgb()` the same way. Its guard is src/test/e2e-colors.test.ts, EC-1…6.

`window.__ethioClientOff`, set by a test's init script, turns that E2E hand-off off, so the page behaves as a production visitor's (SBE-1…5).

A test that refuses a chunk's download waits for the app's one reload for a failed chunk (src/lib/stale-chunk.ts, INC-640) and for the page it lands on before it types — the reload drops what was typed (`refuseScripts` and `openAfterTheOneReload`, e2e/helpers/on-demand.ts: SBE-4, SBE-5, ODE-1). Only a page's first failed download may reload it (turn 34b-1, INC-922), so a later failure on that page is answered on screen.

A route handler that fetches or reads the real answer goes through `whilePageLives` (e2e/helpers/route-guard.ts, INC-934): a request whose page has gone (a reload, a navigation, the test's end) ends there; every other error fails the test. CF-RG-1 (scripts/conformance/route-guard.test.ts) names a fetching handler outside it. Since turn 34c-4 "gone" is read from the page itself, and since Foundations turn C1 (INC-961) from its document (`routeDocumentGone`: the page has closed, or its main frame has navigated since the handler began, waiting up to 2 s for that navigation): the same words on an open page whose document is still the one that asked fail the test, and only `whilePageLives` by name guards a handler — one passed through any other wrapper is named.

The browser's stored session is found by the app's own names for it (turn 34c-4): `storageKey()` and `besideSessionKey(name)` in e2e/helpers/session.ts, built from src/lib/session-key.ts — the rule the app's door reads — and the stored-session helpers there (`waitForStoredSession`, `readStoredSession`, `editStoredSession`, `forgetStoredSession`, `supabaseNamesIn`, and `sessionsIn` — every project's stored session, read by a sign-out's "no session" check, SO-11…13, Foundations turn C2). A test never searches the storage for "any sb-…-auth-token" or builds a clock's name by hand: CF-PROJECT-3 (scripts/conformance/project-reads.test.ts) names an e2e file that does.

A level's word is read through the one helper, `levelNameFor(key, language)` (e2e/helpers/level-overrides.ts; P-2 (c) c2a, ruling 6 §5): the `listing_packages` level row of the key through the service client, named in the language by the app's own rule (`catalogText` from src/i18n/entity.ts), and a throw when the row is missing or names nothing — never a quoted level word, never a spec's own read of the names, never a default language (G37).

**One act, one helper (housekeeping turn 2; INC-1065, INC-1049, INC-1073, INC-1100).** A test does one thing one way, through the shared helper: a door called as a person, as the anonymous visitor or with a bearer through `asPerson`, `asAnonymous` and `asBearer`, and from the signed-in page through `pageDoor` (e2e/helpers/door-callers.ts); a named role through `grantRole(userId, roleName)` and a scratch role holding exactly the permissions a test names through `grantScratchRole(userId, wanted, reap)` (e2e/helpers/users.ts: the role's id joins `reap` at once, and an unknown permission fails); the pooled super admin through `signInJobSuperAdmin(page)` (e2e/helpers/ui.ts — a harness helper is named by its verb, never `use…`). The language a test runs in lives in e2e/helpers/account-language.ts: `setDeviceAmharic(page)` before the first paint; `setAccountLanguage(page, userId, code)` on a signed-in page — it waits for the session-start save (D239), picks the language in the switcher as a person does, reads the account's column until it holds `code`, and proves it on a reload (`<html lang>` and the switcher's own `lang`); `seedAccountLanguage(userId, code)` is the J5 write before a session, for a test whose subject is D239 itself; `restoreAccountLanguages()` in afterEach puts every touched account back to NULL. CF-HELPERS-1 … 3 (scripts/conformance/e2e-helpers.test.ts, allowlist e2e-helpers-allowlist.txt) name a spec's own copy of a shared helper's name, any e2e file that disables `rules-of-hooks`, and a spec's direct write of `profiles.preferred_language`. Since housekeeping turn 3b CF-HELPERS-1 also refuses a spec's inline `.from("roles").insert(`: a role a test needs is `grantScratchRole`'s (LGA-22 moved onto it; INC-1049). Since cursor-bundle-2 two more acts have one helper each. **A filter's value is chosen by `chooseFilter(page, panel, filter, value?)` (e2e/helpers/filters.ts; INC-1237):** `panel` is the table's Filters button (`location-filters`), `filter` the group (`location-level-filter`), `value` the choice (`""` is `all`; no value is a one-choice toggle such as `category-missing-filter`); it opens the panel when it is not open, presses the filter's own control first when the choice is not in view, presses the choice, presses Escape while the panel is visible (at most twice: a row that opens a list inside the panel closes that list first) and expects the panel gone. The four copies (countries, places, translations, categories' `toggleMissingAssets`) are gone and `chooseFilter` joined CF-HELPERS-1's names; a test that opens the panel only to look at it (HS-5's pressed state, a pill's count) keeps its own press. **A new pin's precision is chosen by `choosePinShow(page, precision)` (e2e/helpers/posting.ts; the type is `PinPrecision` of src/features/posting/map/pin.ts)** before Save — `"exact"` for a test that meant no choice — so a spec never leans on the dialog's starting value. **A wait that is keyed on a value a repetition reuses (INC-1244):** `waitForOpenMarket(page, code, timeoutMs, { anchorId })` ends only when the held open-markets list carries the code WITH this seed's anchor; a test that reads the market's name on a page passes it (MON-16).

**The page says when its language is settled (housekeeping turn 3b; INC-1103, DEC-367).** The i18n provider's account rule (src/i18n/provider.tsx, D239) writes `data-lang-settled="1"` on `<html>` when it has run to its end for this session start: a published code applied, the device's language saved to an empty account (after the save answers), an unpublished code kept, a failed read, a `?lang=` view, or no one signed in. A new identity's read removes it, and a read that a newer identity overtook settles nothing. `switchLanguage` (e2e/helpers/ui.ts) waits for it through `waitForLanguageSettled(page)` before it opens the switcher, so no account read can replace a pick at any site; a page that never settles fails with "the page never said its language was settled (DEC-367)". `setAccountLanguage`'s reloads wait the same way. The turn-2 watch (`watchAccountLanguage`, `consumeAccountLanguage`) is gone. CF-HELPERS-5 refuses a spec that arms a watch, and the attribute's name outside the provider, its unit test and e2e/helpers/. The provider's unit test (src/i18n/provider-d239.test.tsx, LANG-D239-U9 … U12) proves every branch. One gap remains: an in-page sign-in leaves the signed-out attribute in place until the rule's effect runs, so a pick in that same instant does not wait.

**Every scratch prefix, one list (housekeeping turn 3b; INC-1104).** `e2e/helpers/scratch.ts` holds every prefix a scratch row's slug, key, name or e-mail starts with (`SCRATCH_PREFIXES`, by kind: `e2e-`, `e2e_`, `e2e_scratch_role_`, `e2e-loc-`, `e2e-cat-`, `e2e-cat-listing-`, `e2e-post-`, `E2E-Scratch-`, `e2e.scratch.`, `E2E ad translation ` (the scratch target languages' names, INC-1584), `e2e+`, the fence codes `zxx` / `zxy`, and the stem `e2e` the real-row filters exclude), the scratch users' domain (`SCRATCH_USER_DOMAIN`), and each prefix's LIKE form: `likePrefix(prefix)` and `likeAnywhere(prefix)` escape `\`, `_` and `%` (LIKE reads `_` as any one character; `-`, `.` and `+` are literal). The reaper (e2e/global-setup.ts) and the location helpers sweep only through those two; the roles sweep reads `e2e-` and `e2e_scratch_role_` (the roles `grantScratchRole` makes were never matched by `e2e-%`). Every maker reads its prefix from the list: the posting stems through one builder, `scratchStem(kind)` (and `shortScratchStem()` for keys that also carry a family prefix); `FENCE_PREFIXES` (global-setup.ts), `SCRATCH_PREFIX` (translations.ts), `SCRATCH_STEM` (exports.ts) and the attribute plan's key test are the list's values under their old names; the teardown and `scripts/en-baseline-heal.ts` read the user prefix, the domain and the scratch-key prefix from it. The pool's names (`e2e-pool-…`, `ended_reason: "e2e_pool_reset"`) are never swept and stay where they are. CF-HELPERS-6 (scripts/conformance/e2e-helpers.test.ts) refuses a scratch shape written in a harness file outside the list, and a sweeper's LIKE that is not `likePrefix` / `likeAnywhere` over it; its unit case reads the reaper's sweeps, matches a name under each prefix by LIKE's own rules, and requires every prefix of the list to fall under a swept one, except the kinds `UNSWEPT_KINDS` names with their reasons. The specs' own literals are left for a later turn. The scratch reach rows (`e2e_lvl_r…`, `listing_packages`) have no reaper sweep: their caller removes them, and a run that dies first leaves them behind (the turn's report, §13).

**Every drawn picture fits its frame, in both engines (the pictures turn; INC-1121, DEC-371).** `expectPicturesFit(page, scope?, { atLeast })` (e2e/helpers/pictures.ts) waits for every visible `img` under the scope to load (a lazy one scrolled into view), reads in one frame its natural size, content box, computed `object-fit` / `object-position` and its frame (`closest("[data-picture-frame]")`, which `Picture` writes), and fails, naming the picture's test id and its natural, drawn and frame sizes, unless each image is drawn through `Picture`, has loaded, lies within its frame (±1 px), takes its frame's fit, fills the frame when cropped and, when whole, keeps its ratio (±1 %) touching two opposite edges; a visible failed-load state fails it, and so does a screen that drew fewer than `atLeast` pictures (default 1; `0` where a screen may draw none). The judge, `pictureFitProblems`, is pure and unit-tested. CF-HELPERS-8 (scripts/conformance/e2e-helpers.test.ts) holds every spec that names a test id of `PICTURE_SCREENS` to calling it. Real pictures of every shape come from `scratchPictures()` (e2e/helpers/photos.ts): `seedShapedPhoto(listingId, shape)` uploads the four sizes of a portrait, landscape or square photo (`PHOTO_SHAPES`) under the scratch prefix and inserts its `listing_photos` row; `categoryPicture(shape)` and `giveCategoryPicture(categoryId, shape)` upload a card or square category picture (`CATEGORY_PICTURE_SHAPES`); `cleanup()` removes every uploaded key. A test that measures a picture uses them, never a fake path. The `@webkit` tag (`{ tag: "@webkit" }` on the test) puts a test in the WebKit pair, `webkit-1280` (Desktop Safari at 1280 × 800) and `webkit-390` (iPhone 13), whose `grep` runs the tagged tests alone; locally `bun run e2e:local -- <files> --project=webkit-1280 --project=webkit-390` after `bunx playwright install webkit` (the browser guard names a missing WebKit and its remedy, and admits Chromium and WebKit only). A tagged test branches on the layout, never on a project's name: `layoutOf(page)` (e2e/helpers/layout.ts) answers `desktop` at 1024 px and wider, else `mobile`, from the page's viewport; `projectLayoutOf(testInfo)` reads the project's viewport for a test whose own `test.use` sets the page's. CF-HELPERS-9 refuses a spec that compares `testInfo.project.name` (or `test.info().project.name`) with a literal; the files still doing so are lines of e2e-helpers-allowlist.txt (INC-1123), to fall to zero. Two tests that measure a picture stay out of WebKit, their screens measured there by the tests named for them: AP-30 (the clipboard permission is Chromium's alone) and AP-44 (mobile WebKit takes no mouse wheel). STG-1 runs in WebKit since a download the leaving page abandons no longer reloads it (INC-1127, src/lib/stale-chunk.ts). SCS-1 reads the dark card's edge through `okLchOf` (e2e/helpers/colors.ts) as numbers — lightness, chroma and hue at the token's precision, 0.001 — so WebKit's `167.600006` is the token's `167.6` (EC-7). DLG-E8 runs in WebKit since the dialog takes the opening press as its opener where Safari leaves the focus on the page (INC-1126, design-foundation.md).

**A read that takes `data` takes its `error` (cursor-bundle-3; INC-1245).** A test's read of a Supabase answer that takes `data` (or `count`) and never `error` reads a failed read as an empty one — a list nothing is in, a row that is absent — and the test passes or fails for the wrong reason. A helper's read destructures `error` and throws with the helper's name and the error's text (`readAttribute: …`, `bearerOf: …`); a dump that builds a failure's own message (`lifecycleDump`, `rosterDump`) names the failed read inside its text instead, so it never hides the failure it was called for. No default, retry or wait changed with it. CF-HELPERS-10 (scripts/conformance/e2e-helpers.test.ts) finds the sites by definition (a destructure, a callback's parameter, `(await …).data`, a held Supabase answer whose `.data` is read and `.error` is not) in every file under `e2e/`; the specs' remaining reads are on `scripts/conformance/e2e-helpers-allowlist.txt` as one line a file with its count, `<file> drops-error (<n>)`, each until INC-1245.

**Owed tests after a contract change (INC-996, CI-1).** After a change to a shared contract (the language rule, the session, the shell), the turn's owed-test census greps the specs and helpers for the contract's observable effects (for the language rule: `html lang`, the language records `ethio.lang` / `ethio.lang.star` / `ethio_lang_star`, and `preferred_language`), not only the specs the selector picks by changed files. Every hit is run whole or named with why it is safe.

### DEC-313 (Foundations turn CI-4): the backend's migrations apply with nothing else running

The CI backend now starts on an empty schema, holds pg_cron's jobs and autovacuum, applies the migrations in one session, then restores both and proves REST, the sign-up hook and the scheduler before any test (docs/features/ci-local-backend.md). A failed apply prints the CF-CI-START-1 line (cron jobs, appliers, autovacuum, other sessions). Migration proofs key scratch rows on their own scratch key (CF-PROOF-KEY-1, scripts/conformance/migration-proof-keys.test.ts).

### The mail sink and the account tests (cursor bundle 5; DEC-437)

`e2e/helpers/mail-sink.ts` (`hasMailSink`, `mailFor(address)`) reads the subjects of the messages the temporary backend's auth service sent to one address, from the sink at 127.0.0.1:31324; it is for `E2E_LOCAL_BACKEND=1` only, and a test that needs it skips elsewhere (staging has none). ACS-E3 (a pending e-mail change survives a reload) and ACS-E4 (the password-changed notice arrives with the subject `supabase/templates/subjects.json` holds) use it; ACS-E1 and ACS-E2 run on staging too.

### The staff helper (cursor bundle 6; DEC-461)

A staff session holds its authority only at aal2 with a verified factor. `e2e/helpers/staff-factor.ts` is the one way a test becomes staff: `signInStaff(page, account)` (the browser holds the aal2 session) and `staffSession(account)` (node: the session's own tokens). CI-2, CI-2b, CI-3, TR-scope, CI-4b and every gate-reach test that reads a staff table or door as a scratch account at aal1 move onto it. The moved tests run on staging before the migration is applied (aal2 is a superset of aal1); the staff-session rule's own proofs are the migration's.

**The challenge's 500 (cursor bundle 7c Part 4, INC-1303, DEC-480).** `aal2Session` (e2e/helpers/ui.ts), the one node mint behind the pool's sessions and this helper, makes a challenge per attempt. The auth server's unexplained 500 on a challenge is retried once inside the attempt loop with a fresh challenge, and each retry prints `[e2e:setup] challenge 500 on attempt <n> for <label>` in the lane log; any other refusal of the challenge, or a second 500, ends the mint as before. The lane's auth capture (`scripts/ci/auth-log-capture.py`) counts the server's 500s and keeps each 500 request line's `error` field, where the server (v2.197.0, under the CLI pin) writes the cause — ids masked, redacted, cut at 200 characters (CF-AUTHLOG-5). The CLI exposes no auth log level, so the lane's level is the server's default. When a capture names a cause the harness controls, it is fixed at that cause in the lane that next owns the harness.

**No code-step wait in the mint (cursor-ci-speed, DEC-488).** `aal2Session` makes its first challenge and verify at once. Bundle 6's wait for an unused code step (`untilUnusedStep`) is gone: the auth server CI pins (supabase/auth v2.197.0, `verifyTOTPFactor`) keeps no record of a used code step — only a challenge is single-use — so a code is accepted again in its step with a fresh challenge, and the wait guarded nothing while the staff specs ran 3.01 times slower. The attempts, their fresh challenges, the pause between them and DEC-480's challenge retry are unchanged; each refused verify prints `[e2e:pool] <label> verify refused on attempt <n>: <the refusal's text>` (no code, secret or token). CF-HELPERS-11 (scripts/conformance/e2e-helpers.test.ts) refuses a timer or any awaited call but the mint's own auth requests before its first verify request; planted: the mint at 5cfe8b0c2. DEC-488's judge: over the ten completed runs on dev after the merge, a staff sign-in that fails after its last attempt with the server's invalid-code answer, on two of them, brings a wait back as the retry's pause, never before the first verify. `afterTotpStep` and its spec callers stay until DEC-488's judge has its ten runs (INC-1325): only a challenge is single-use, not a code, so the wait the callers make for the next step is not what keeps a code from being refused, and the judge's count decides whether it goes; the comments in `e2e/helpers/totp.ts`, `e2e/staff-gate.spec.ts` and `e2e/mfa-stepup.spec.ts` say so. At cursor-bundle-8c-3c's STEP 4 the judge had nine completed runs on dev after `f4775290e` (`3c9086dc0` to `6f184c0ea`), so the helper and its callers stayed.

**One TOTP enrolment body (cursor-bundle-8c-2a; INC-1326).** `enrolTotpFactor(accessToken, friendlyName, label)` (e2e/global-setup.ts, beside `authFetch`) posts the factor enrolment (`/factors`) and answers `{ factorId, secret }`, throwing `[e2e:setup] <label>: …` when the answer holds no factor id or no secret of at least ten characters. The pooled super admin's mint (`mintPooledSuperAdmin`) and the staff helper (`enrolFactor`, e2e/helpers/staff-factor.ts) both enrol through it, so the narrowing of the answer lives once. CF-HELPERS-13 (scripts/conformance/e2e-helpers.test.ts) refuses the `"/factors"` path in any e2e file but the setup; planted: staff-factor.ts at 3c9086dc0. The challenge and verify bodies (`authFetch`'s proof verify in the setup, `aal2Session` and the client's `challengeAndVerify` in e2e/helpers/ui.ts) are other bodies of the same family and are the report's K2 list.

**The scratch legal chain, one helper (cursor-bundle-8c-2a; INC-1334).** The chain's every write lives in one pure home, `e2e/helpers/legal-chain.ts` (cursor stage 2 B4, ruling 2; DEC-596): each function takes its caller's client (`SupabaseClient<Database>`) and it imports only the client's type, the generated types, `chunkByLength` and `SCRATCH_PREFIXES`. `e2e/helpers/legal-scratch.ts` is the specs' binding: it keeps every name and signature below, binds `adminClient()` to the home and writes no table itself; the scratch market's remover (`e2e/helpers/scratch-market-rows.ts`) reaches the chain with its own client by `removeMarketLegalChain(client, scope, code)`, which reads the market's documents by `country_code` and removes them with their chain (LG-34: `destroyCountry` alone removes a market holding a document with a published version). The binding seeds and removes a scratch legal document and its versions: `seedLegalDocument(scope, kind, country)`, `seedLegalVersion(scope, row)` (answers `{ id, label }`), `destroyLegalKind(scope, kind)` (every document of the kind), `destroyLegalChain(scope, { documentIds, versionIds })` and `deleteLegalVersions(scope, ids)` (the bare delete, answered as the client answers it: LG-3's proof that the service role's cleanup of a published scratch row is allowed). The keys are RESTRICT, so a removal runs acceptances, then notices, then versions (the listed ones and every version of the listed documents), then documents, each delete throwing `[e2e:<scope>] <phase>: <text>`; lists are cut by `chunkByLength`. A kind without the scratch prefix (`SCRATCH_PREFIXES.dash`) is refused by every seed and every removal — through the version's document too — so no test edits or removes a real legal document. Nine files use it (`legal-admin`, `legal-accept`, `auth-signup`, `auth-caller-gates`, `legal-history`, `legal-pages`, `legal-certify`, `legal-doors`, and the failure crawl's fixture, e2e/helpers/crawl-fixtures.ts); each keeps its kinds, its version fields and its assertions. The acceptances a test makes as its subject stay in the test (the removal takes them by version); the pool's delete of acceptances by user (e2e/helpers/users.ts) is not the chain. CF-HELPERS-14 refuses, outside the home (`e2e/helpers/legal-chain.ts`; the binding included), an insert, upsert or delete on `legal_documents` or `legal_versions` and a delete of `legal_acceptances` or `legal_notices` by version; planted: legal-accept.spec.ts at 3c9086dc0.

**Two more sweeps in the shard-1 setup (cursor-bundle-8c-2a; INC-1334).** After the location import revisions, the maintenance pass removes (a) `error_reports` rows whose message holds the tag of ERB-1/ERB-2 (`SCRATCH_PREFIXES.errorReportStaff`, `e2e-erb`) or of ER-1/ER-2 (`errorReportSender`, `e2e-erep`) and whose `created_at` is older than the three-hour cutoff — never by `seen_at`, since ERB-1 dates its rows three days back — and (b) the scratch legal documents (kind starting `SCRATCH_PREFIXES.dash`, `created_at` older than the cutoff) through `destroyLegalChain`; a failed delete fails the setup, as the other sweeps do. CF-HELPERS-6 reads both prefixes as swept kinds; a test in the same file holds the two specs' tags to the list's values. The seeded-table census (every table an e2e file inserts or upserts into, and what removes a dead run's rows) is the cursor-bundle-8c-2a report's §13.

**A sign-out that is still in flight (cursor-ci-speed, INC-1324).** The shell shows the signed-out header as soon as `signingOut` is set (src/components/app-shell.tsx), before `signOut()` has had the server's answer and cleared the stored session; a session written into that gap is cleared by the sign-out's own removal, and the init script's per-user sentinel does not write it again on the reload. `untilSignOutCleared(page)` (e2e/helpers/session.ts) polls the page until its stored session is gone, with its own failure text; `signInStaff` calls it after `signOutViaUi`. When `signInStaff` finds no session after its write, the failure carries `[staff-dump]` lines: the store key's presence, whether the account menu or the sign-in link shows, and the page's path. CF-HELPERS-12 refuses, in the innermost function around a `signOutViaUi(` call, a later session write (`injectSession(`, `localStorage.setItem(`) with no `untilSignOutCleared(` between; planted: staff-factor.ts at 5cfe8b0c2. STAFF-E4 (e2e/staff-gate.spec.ts) is the wait's positive control: the key it polls holds the signed-in session, a sign-out through the screen clears it, and the wait returns only then. A timing red-first was not landed: `signInStaff` reads the account menu at once after its reload, before the header has drawn the signed-in state, so on a signed-in page it often skips the sign-out altogether, and a test cannot make the base helper take that branch.

### The staff Errors pages (cursor bundle 8c-1; INC-1331)

`e2e/admin-errors.spec.ts` holds ERB-1 and ERB-2 for `/admin/errors` and `/admin/errors/$group`. Its reports are service-client rows of `error_reports` (closed to the browser roles), each message starting `e2e-` and carrying the test's tag, each of the kind `upstream` — a kind the server alone writes — so the kind filter keeps the table to the test's own rows beside whatever staging holds; a row is found by its group key (md5 of its message), never by position. Rows are removed by id in `afterEach` after `stopPageBeforePurge`, by a destroy that throws. ERB-1: a staff member (the `admin` role holds `errors:view`) sees the seeded group; a 1-day window leaves out a report seeded three days earlier; the group opens to its report; Back returns with the window and kind kept. ERB-2: signed out, the visitor lands on the shared landing (DEC-279) and no report draws; a moderator, who holds the staff panel but not `errors:view`, is refused to the panel's landing with `admin.accessDenied` and no report draws. The spec joins the `error-reports` area of `scripts/e2e-select.ts` and has its entry in `scripts/ci/lane-weights.json`, estimated from a local run until a green dev run's lane results replace it. The failure crawl's rows FCR-79 and FCR-80 (e2e/helpers/crawl-pages.ts, `admin-content`) cover both pages; the group page's address is a group key no report holds (`NO_ERROR_GROUP`, e2e/helpers/crawl-fixtures.ts), so no row is seeded.

### The card twin and the serial pass (cursor-bundle-8c-2b; INC-1336, INC-1343)

**One twin rule.** `isCardTwin(page, boundary)` (e2e/helpers/layout.ts) says whether a table draws its rows as cards at the page's width: below the boundary it does, from it a table row; a page with no viewport reads as wide. The boundary is the table's own (`cardUntil`: the primitive's default 928 px with the menu open, `lg` 1024 px, `xl` 1280 px), so each console's helper or spec keeps its `TWIN_BOUNDARY` and passes it; a call without it is a type error. Eight definitions became this one body; CF-HELPERS-15 (scripts/conformance/e2e-helpers.test.ts, planted on admin-guides.spec.ts at b355cbe00) fails any other e2e file that declares `isCardTwin`, and the name joins CF-HELPERS-1's list. Cursor-bundle-8c-3c (INC-1336's remainder) moved thirteen inline rules onto it — `admin-services` (two), `my-listings-promote`, `admin-categories-console`, `helpers/categories.ts` (`bandOnly`), `admin-screening`, `admin-screening-reject` (three), `admin-audit`, `name-check-queue` (two) and `admin-ai-calls` — each with its table's own boundary in a `*_BOUNDARY` constant (`admin-audit` reads 928 px, the primitive's default, where it read 768). CF-HELPERS-15 now also fails a comparison of `<page>.viewportSize()?.width` (with or without a `??` fallback) against a number or a `*_BOUNDARY` name that picks a twin: the condition of a conditional whose branch draws `data-table-cards` or a `-card` id, or a name such a conditional of the same block reads; planted: admin-services.spec.ts at 6493ccfff. It does not see a width read into a name first and compared later.

**CO-6 runs in the serial pass (INC-1343).** The rail dialog of `e2e/admin-countries.spec.ts` lists every active root category and its save sends the whole list; the door refuses the list when an id in it is no longer an active root. A test beside CO-6 that seeds or removes a root category between the dialog's read and the save made it refuse, so CO-6 carries `@global-state` and the smoke lane runs it at one worker.

### Browser-test hygiene (cursor bundle C4, Part E; INC-1369, INC-1367, INC-1364)

**No real AI switch (INC-1369).** CF-E2E-AI-1 (scripts/conformance/e2e-ai-keys.test.ts) refuses any spec that writes a real `ai_features` key (`AI_FEATURES`, src/server/ai/meter.ts): an insert, update, upsert or delete on that table, or a call of `admin_set_ai_feature` or `ai_record_spend`, whose `feature` value is a real key or a literal not beginning `e2e-`; a file that writes names its `scratchFeature()` helper. `e2e/admin-services.spec.ts` is the only writer; its refused-door calls in SV-1 use `e2e-sv-no-such-feature`. CF-E2E-AI-2 plants each form.

**No code typed for a row (INC-1588).** CF-E2E-CODE-1 (scripts/conformance/e2e-codes.test.ts) refuses a spec that gives a code-shaped literal (two or three letters, or a const in its scope that holds one) to a scratch row's writer: a `code` property or a `code` filter (`.eq`, `.in`, `.match`) of an `.insert`, `.update`, `.upsert` or `.delete` chain on `languages`, `countries` or `currencies`, or the argument of `ensureFenceLanguage`, `seedCountry` or `destroyCountry` (the helpers under e2e/helpers that write such a row from a `code`; the test fails a helper missing from its list). A code is drawn: `drawScratchLanguageCode`, `malformedLanguageCodes`, `drawFreePickerLanguage` (e2e/helpers/language-reap-plan.ts) and `scratchCountryCode` (e2e/helpers/countries.ts). A code a test points at (a listing's `country`, a door's `p_language`) is a reference to a real row and is not read. There is no allowlist: TR-25's `sw` was moved onto a draw when the census landed. CF-E2E-CODE-2 plants each form and the forms that pass.

**Scratch removal in a hook (INC-1367, J3).** CF-E2E-FINALLY-1 (scripts/conformance/e2e-scratch-removal.test.ts) counts, per file, the `finally` blocks inside a test's body whose body calls `destroy*`, `reap*`, `drop*`, `cleanup*`, `purge*` or a `.delete(` on a `.from(` chain; a hook's own `finally`, a browser close, a restore and a helper's `finally` are not counted. The count of a file not yet moved is a line of e2e-scratch-removal-allowlist.txt (`<file>#<count>`, it only falls). Five specs moved whole: `admin-services`, `i18n-bundle`, `one-line-slots` (OLS-5), `mfa-stepup` (INC-1234's category) and `i18n-sign-in-language` (D239-E6) — a file-level list or fixture instance is filled before the first await that makes a row, and the file's `afterEach` removes what it holds. CF-E2E-FINALLY-2 plants the forms.

**A spec file's size (INC-1364).** CF-E2E-SIZE-1 (scripts/conformance/e2e-spec-size.test.ts) reads the limit from rule 20's sentence and counts tests by `titlesIn`; the files over it are lines of e2e-spec-size-allowlist.txt (`<file>#<tests>`, it only falls). Since cursor-stage2-b12 (INC-1564) a line also has a ceiling in the census itself (`CEILINGS`, scripts/conformance/e2e-spec-size.test.ts): CF-E2E-SIZE-3 fails a line whose count is above its ceiling (an allowance raised to fit a spec that grew), a line with no ceiling (a file over the limit is split, not listed) and a ceiling with no line (a split removes both); a ceiling only falls, and raising one is a guard change. The screening spec was split by area under it: e2e/screening-pipeline.spec.ts keeps SCP-1..7, SCD-1..15 and SRA-1 (23 tests), and SWL-1..4 (e2e/screening-words.spec.ts), SDP-9..12 (e2e/screening-photos.spec.ts) and SPT-1, SPT-4, SPT-5 (e2e/screening-test-sets.spec.ts) each have a file of their own, with the reads they share in e2e/helpers/screening-reads.ts (names the INC-1534 census knows).

**A test records the branch its assertion follows (INC-1512).** TR-49 passed whichever way the language's test ended and did not say which, so a green run did not show that the passed half was ever exercised. A matcher whose expected value is a conditional (`toBe(cond ? a : b)`) sits in a test that pushes `testInfo.annotations.push({ type: "branch", description })`, and the report names the branch taken; TR-49 does (e2e/admin-translations-governance.spec.ts). CF-BRANCH-1 (scripts/conformance/e2e-branches.test.ts, allowlist e2e-branches-allowlist.txt: `<file> (<count>)`, it only falls) fails a conditional-valued matcher outside such a test; CF-BRANCH-2 plants one. The existing sites, which read the layout or a measured page state rather than a door's answer, are lines of the allowlist until their tests are next touched. Rule 20's Proof laws carry the sentence since cursor-stage2-b14 (it names CF-BRANCH-1 and CF-BRANCH-2); "a branch never taken in seven days of runs gets its own fixture" (CI's run history, not this tree) is reported, not written here.

**A test judges a page by the page's own read (INC-1608, INC-1609).** TR-30 sampled the roster's publish switch once, right after it drew, while the coverage read that disables it for the pseudo-language had not answered, then clicked a switch that went dead (INC-1608); ASF-3 built the Dials page's expected rows from its own earlier read of the markets while another test of the lane added one (INC-1609, run 49197905186: 18 rows expected, 24 drawn). A control's state is taken only after the read that decides it has answered for the page, and an expected row count of a list other tests grow is built from the answers the page itself received, never from a read made before the page loaded. The waits are the harness's own: the page's response (`page.waitForResponse`, registered before the navigation that makes the call, its `ok()` asserted with the read named) and a polling assertion on what the read draws (a coverage cell's figures, a pager's range or total), carrying a message that names the read. A test's own calls stay only for what the page does not show (ASF-3's holder's private values). CF-E2E-READ-1 (scripts/conformance/e2e-reads.test.ts, no allowlist) fails an awaited `.isEnabled()` or `.isDisabled()` (also through `.catch`) under e2e/ unless the statement directly before it is such a wait: an `await expect(<another locator>, "<the read, in words>")` with a polling matcher (the sampled control's own visibility is not the read), an `await expect.poll(…)`, or an await of the page's own response; a poll's callback is not read. CF-E2E-READ-2 plants each form. TR-30, ASF-3's `exceptionRow`, and CT-29's pager walk hold the wait.

**SCP-1's tables are read from the migrations (INC-1575).** `screeningTables()` (e2e/helpers/screening-tables.ts) names every `public.screening_*` table a migration creates and the pipeline's one unprefixed table (`listing_translations`), never `screening_verdicts` (older, judged on its own terms): a table a later part adds joins SCP-1 without a line in the spec. Its unit tests are STB-1..3 (src/test/screening-tables.test.ts).

**The emergency stop runs in one project (INC-1557).** `admin_stop_screening` sets to 0 every switch row that is on, every market's, so two projects pressing it at once on a shared database close each other's scratch markets between a test's two reads (SCD-4 read 0 where it expected 1; CI is not hit, each lane having its own backend). A test whose body calls the door by name is `@global-state` and `test.skip(projectLayoutOf(testInfo) !== "desktop", …)`; CF-HELPERS-19 (scripts/conformance/e2e-helpers.test.ts) fails one that is not. ASF-5 (e2e/admin-services.spec.ts) presses the same stop through its screen at both widths and stays as it is: its drawer row is its own coverage, so the census reads the door call only.

**The storage purge queue (INC-1566).** Deleting a scratch photo row queues its file in `storage_purges` (a key of the scratch prefix, often an object that never existed); the `storage-purge` job drops each queued row, a missing file counting as deleted. The setup's reaper (e2e/global-setup.ts) drops the rows of that key the job never tried (`attempts` 0) older than its cutoff, which stand only where no job runs; a row the job tried and failed stays for its retry. CF-HELPERS-18 (scripts/conformance/e2e-helpers.test.ts) fails a setup without the line.

**A stale scratch market's staff account and notices (INC-1589, INC-1590).** The setup's market reaper first removes, by `removeScopedBaseHolders` (e2e/global-setup.ts), the scratch staff account that kept its base `user` role scoped to the market — `user_roles_protect` refuses to delete that role row while its account exists, and a stale market stopped the maintenance pass there (QM, XC and XK on ethio-staging) — and only an account in the scratch namespace (`inScratchNamespace`, e2e/helpers/scratch.ts, which the teardown's deletes read too): `planScopedBaseReap` (e2e/helpers/scoped-base-roles.ts, SBR-1…3 in src/test/scoped-base-roles.test.ts) refuses any other holder, and the setup stops naming it. `removeScratchMarketRows` then takes the market's staff notices (`notices.country_code`) with the rest. A stale market that still stands on ethio-staging is cleared by the operator's step, never by a test.

**A helper's name is read, not listed (INC-1534).** CF-HELPERS-1 refuses a spec's own declaration — a `function`, or a `const` holding one, at any depth — of every function an `e2e/helpers` module exports (`helperExportNames`, `copiedNames`: read from the TypeScript tree, so a new helper joins by being exported) and of the retired names no module exports now (`RETIRED_NAMES`). The declarations that carried a helper's name before the census read them are lines of e2e-helpers-allowlist.txt (`<file> <name>`, dated); admin-screening-reject.spec.ts's `statusOf` went onto the shared one (e2e/helpers/posting.ts).

**An admin section's menu row has one reader (INC-1503).** `adminMenuRow(page, sectionId, read, { leave })` (e2e/helpers/ui.ts) reads a section's row where the menu draws it — the drawer below 768 px, the group's side panel from it (D240) — derived from `ADMIN_SECTIONS` and `sectionGroupId`, offered or not; `read` is handed the group's row (`"group"`) and the section's row (`"row"`). `railOffers` (admin-shell.spec.ts), `legalRows` (legal-admin.spec.ts) and `openFromMenu` / `expectNotOffered` (admin-services.spec.ts) are thin callers of it. CF-MENUROW-1 (scripts/conformance/e2e-menu-rows.test.ts) counts, per file, the code lines naming `rail-item-ad-` or `admin-group-` outside the helper; the files that read the rows' own geometry are lines of e2e-menu-rows-allowlist.txt (`<file>#<lines>`, it only falls, dated).

**The lane seed opens the screening gates on a temporary backend alone (DEC-627).** `supabase/lane-seed/screening-gates.sql` widens the site band of `second.pass_mark` to [0, 1] (sealing it, its value left at 0), turns on the switches `screening_first`, `screening_second` and `ad_translation`, and proves its own end state in a read-only block; it sets no mark's value, writes no market's row and no list word, and leaves `first.pass_mark.new` unsealed and the two test-queue switches off. It is not a migration: `apply_lane_seed <file>` (scripts/ci/local-backend-db.sh) runs it as the database's superuser in one transaction, and the one step that applies the migrations in `.github/workflows/local-backend-proof.yml` calls it after the ledger check, so every lane that has migrations has the seed; a refusal fails the lane's setup with one line in `local-backend-failure.txt`. db:proof never applies it, the hosted apply reads `supabase/migrations` alone, and scripts/conformance/lane-seed.test.ts (CF-LSEED-1 to 5) refuses any other file that names the folder, any statement wider than its two update shapes, and a step order or a second caller that moves it. A test reads which state it is on through `laneSeeded()` (e2e/helpers/lane-seed.ts: from the rows, never the environment; a half-seeded backend is a failure): SJA-13 (an appeal overturned by the second AI through the screen route's start, under a scratch market's own mark inside the band), SST-12 (the start claims the ad's job) and PLT-7 (the ad page's read answers the checked translation through its door) skip where the gates are shut; the preconditions that name a gate shut (SJA-9, SST-5, SPT-4, PLT-1) judge each state and record the branch they took. The ad translation worker's own run needs the jobs route's signature, which no lane holds: its figures stay with ADT-1 to ADT-8.

### The style page and the language list (cursor-bundle-c7; INC-1411's siblings, INC-1420, INC-1421)

**One opening of /dev/style.** `gotoStyle(page)` (e2e/helpers/ui.ts) is the only way a test opens `/dev/style`: it waits for the theme grid (`style-sage-grid`) that mounts when the theme data's download ends, and for the page to stop moving, so a click lands where the control is and a scroll is read against the page's final height. `e2e/house-style.spec.ts` (HS-1…6, HS-29, SLH-1, SLH-2), `e2e/dark-cards.spec.ts` (DCC-1, DCC-2) and `e2e/sage-tiers.spec.ts` (STG-6) open it so; CF-HELPERS-16 (scripts/conformance/e2e-helpers.test.ts) fails a `gotoReady(page, "/dev/style")` or `page.goto("/dev/style")` anywhere else.

**The language list is read once the menu has drawn.** The switcher's menu code arrives on demand after the click, so a read taken at once lists nothing, and an Escape pressed before the menu drew is lost: the menu then opens behind it and stays open. `publicLanguages` in `e2e/one-line-slots-admin.spec.ts` (OLS-6, every part) waits for the menu's own `language-option-en` row and for it to be still before it reads and closes. Shown red with the overlay module slowed by three seconds: the old read answered an empty list, the new read passed.

**A walk of a growing list is declared one test a part (INC-1556, INC-1560).** A browser test that walks a list which grows with the product — the admin sections registry (`ADMIN_SECTIONS`), a list of covered routes, the public languages read at run time — declares its tests at file level, one for each part `parts(items, size)` gives (`e2e/helpers/parts.ts`: consecutive parts of at most `size` items, in order, each item once, the last part shorter when the list does not divide; a size below 1 or above `MOST_PAGES`, six, throws), and walks at most six pages a test. A new section joins a part with no test edit; a red names its part, a third or a sixth of the registry, never all of it. A test that walks a group of the registry whole asserts `expect(<group>.length).toBeLessThanOrEqual(MOST_PAGES)` before its walk (A-5, the Categories group). The failure crawl's one test per page is the size-1 case of the same form. A part's title opens with the test's id and ends `part ${index + 1} of ${total}`, so `--grep "<id>"` runs every part. The census `scripts/conformance/registry-walks.test.ts` (CF-WALK-1…9; `walkFaults` and `treeWalkFaults` read every browser spec with the TypeScript compiler API) refuses a test that navigates inside a loop over a registry imported from `src/` (or an array derived from one by `.map`, `.filter` or `.slice`) unless the test is declared inside a loop over `parts(…)` and walks only its own part, and a test that navigates inside a loop over a literal list of more than six routes; it has no allowlist. Why: OLS-10 walked every section added since OLS-9 was written, times the modes and the public languages, in one 60-second test and timed out; the phone frame's super admin walk named sixteen routes by hand and missed every section added since.

### The public readers and the edit's input (cursor stage 5 C-2; INC-846, INC-1439, INC-1440, INC-447)

`e2e/public-readers.spec.ts` holds PBR-1…4 and reads nothing but what a signed-out visitor can: PBR-1 and PBR-2 call `sitemap_listing_page` and `sitemap_listing_count` with the publishable key alone (`asAnonymous`) and expect the database's refusal naming the function, then ask `/sitemap-ads.xml` and `/sitemap.xml` and expect the XML (the routes read through the server's own client). PBR-3 and PBR-4 ask `/sitemap.xml` with a `Host` header the request carries: an unlisted host (`unlisted.localhost`, which the dev server also lets through) gets every `<loc>` on `CANONICAL_ORIGIN` (imported from `src/server/site-origin.ts`, so the domain cutover moves the test with the list) and a listed one (`localhost`, with the served port) gets its own. The file writes no row, so it has no fixture and no cleanup; its area in `scripts/e2e-select.ts` is `public-readers`. PBR-1's second half is the browser's first proof that `/sitemap-ads.xml` answers while ads exist: the route had left `p_after` out of its first read, and the reader has no default for it (the call found no function), so the route answered 500 whenever an ad was public; the first page now asks with a JSON null (SMP-12 holds the arguments).

`e2e/my-listings-doors.spec.ts` gains EDC-1…4: a scratch seller's own active ad, edited through `edit_my_listing` with one malformed field each (`price_amount`, `price_bp`, `price_negotiable`, `price_currency`); each answers `badShape:<field>` and the ad row and its revision count are unchanged. The staff door's casts are proved by file 7's own `DO` proof (a malformed `category_id` and a malformed photo id answer `badShape:<key>` through `admin_edit_listing`, the snapshot unchanged), and ERRO-9 (the site-wide ceiling of the error intake) is file 4's proof line, because the ceiling cannot be reached from a test without moving the real dial row (DEC-927).
