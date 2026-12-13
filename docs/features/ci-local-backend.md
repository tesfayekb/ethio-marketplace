# Temporary CI backend census (D228, DEC-209) — phase 1

Measured 2026-10-20 against dev `7bdeb9feda28705fed4b4c53a7a64b348644fc9d`.
This is a prerequisite census, not a claim of local-stack parity. The proof gates
nothing; hosted staging remains unchanged. CLI version: **2.120.0**.

## Evidence commands

- `git grep -in 'create extension' -- supabase/migrations`
- `git grep -n 'storage.buckets\|storage.objects' -- supabase/migrations`
- `git grep -n 'cron.schedule' -- supabase/migrations`
- `git grep -n 'jatpuhfdjfzctjipklmk'`
- `rg -n 'safeupdate|unaccent|pgcrypto|gen_random_uuid' supabase/migrations`
- `rg -n 'E2E_FAKE|GEMINI_FAKE' src/server src/routes .github/workflows/ci.yml`
- `rg -n '\.from\(|\.rpc\(' e2e`
- ethio-prod read tool: `select version()` → PostgreSQL **17.6**, x86_64 Linux.
- Staging-only service client, URL checked against the staging ref before use:
  `createClient(process.env.E2E_SUPABASE_URL, process.env.E2E_SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })`;
  each named table: `.from(table).select('*', { count: 'exact', head: true })`;
  bucket flags: `.storage.listBuckets()` (only id and public flag reported).
  No credential or personal row was printed. Counts below are live totals, **not
  seed sizes**: ongoing CI scratch writes changed categories from 166 to 160 and
  attributes from 222 to 217 between reads. Phase 2 must filter scratch rows and
  freeze the selected reference records, not copy those totals or test identities.

## Hosted dependencies and local gaps

| What it is                                                                                                                                                                                                        | Where it lives today; evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | CLI 2.120.0 local provision                                                                                                      | Gap and phase 2 closure                                                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| (a1) Postgres 17.6                                                                                                                                                                                                | Production `select version()` above                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `[db].major_version = 17`                                                                                                        | Same major, not proof of identical image/minor; record actual local version in proof.                                                                                                                                                                                                           |
| (a2) `pg_trgm`                                                                                                                                                                                                    | `supabase/migrations/20260903033520_7d1627a4-07be-44a4-bdf6-eeb6536282f4.sql:22`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Supabase Postgres extension, repository creates it                                                                               | Replay unchanged; first failing file belongs in proof evidence.                                                                                                                                                                                                                                 |
| (a3) `pg_cron`                                                                                                                                                                                                    | `supabase/migrations/20261002013936_a35e45fa-1bd1-4eae-a750-01bc675230f1.sql:574`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Supabase Postgres supports cron                                                                                                  | Replay schedules; verify actual extension availability in the proof, not assume success.                                                                                                                                                                                                        |
| (a4) API safe-update / UUID / unaccent                                                                                                                                                                            | `supabase/migrations/20261005021121_9347e038-8b61-48f2-9ea3-de2f571decaf.sql:60` sets `safeupdate.enabled`; `20260804174739_0ce87c13-1bf0-4cc8-8d61-8dd8212d961c.sql:13` uses `gen_random_uuid`; `20260924084437_231d2821-bdd1-4447-996a-60cfc3009497.sql:2` explicitly excludes unaccent                                                                                                                                                                                                                                                                                                                                                                                   | UUID generation is built into PG17; extension creation search finds pg_trgm and pg_cron only                                     | Hosted pg-safeupdate API preload (INC-432) is an assumption, not independently read here. Verify local PostgREST session/preload parity; do not add unaccent.                                                                                                                                   |
| (b1) Before User Created hook                                                                                                                                                                                     | Hosted Auth hook; `supabase/migrations/20261015110000_ed5dcaf6-f56d-41f7-94d4-eb1a1bad15d0.sql:9932,9959-9960`; `e2e/auth-signup.spec.ts:190-220`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `[auth.hook.before_user_created]`, enabled, `pg-functions://postgres/public/hook_before_user_created`                            | Replay body and auth-admin grant; prove disposable-domain refusal. Dashboard setting not separately read; test documents dependency.                                                                                                                                                            |
| (b2) TOTP, AAL2, worker super admin                                                                                                                                                                               | `e2e/global-setup.ts:282-379`; `e2e/helpers/totp.ts:31-53`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `[auth.mfa] max_enrolled_factors=10`; TOTP enrollment/verification true                                                          | Existing setup enrolls/verifies locally; no hosted factors or identities copied.                                                                                                                                                                                                                |
| (b3) Confirmation, password, recovery, redirects                                                                                                                                                                  | `e2e/auth-signup.spec.ts:67-76,157-181`; `e2e/helpers/users.ts:81,105`; `src/features/auth/auth-service.ts:18-36,190-201,420-460`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Signup enabled, password minimum 8, refresh rotation, JWT expiry 3600; site URL 127.0.0.1:4173 and both localhost callback globs | Smoke uses preconfirmed admin-created users. Config intentionally has email confirmations false as supplied; phase 2's real signup/recovery tests need confirmations and inbox-link retrieval, not SMTP delivery to hosted sink. Hosted password/redirect settings remain dashboard-unverified. |
| (b4) OAuth and email throttles                                                                                                                                                                                    | `e2e/auth-google.spec.ts`; `e2e/auth-reset.spec.ts`; `e2e/auth-signup.spec.ts`; smoke file list `.github/workflows/ci.yml:538`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Inbucket on 31324; no Google provider configured                                                                                 | Auth-Google mock flows must stay mocked; distinguish real provider coverage. Census/test full auth rate limits before moving email lane. Inbucket replaces external email, not a fake signup success.                                                                                           |
| (c1) `category-assets` **public**                                                                                                                                                                                 | Hosted bucket read above; `supabase/migrations/20260903105611_6f3acd98-5d43-484d-b422-6f10d76581e6.sql:6-11`; `20260903114705_81fd36ba-7244-4f5d-aebe-a2ce13ab0bf0.sql:2-15` asserts public                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Local Storage enabled, 50MiB limit                                                                                               | Runtime-only earliest `00000000000000_ci_local_buckets.sql` inserts public bucket before repository assertions; seed any real image dependencies in phase 2.                                                                                                                                    |
| (c2) `listing-photos` **private**                                                                                                                                                                                 | Hosted bucket read above; `supabase/migrations/20260804174739_0ce87c13-1bf0-4cc8-8d61-8dd8212d961c.sql:378-413`; `20261015102153_cb2ce284-09ce-4a1e-adab-baf061d8910e.sql:170-172,214-219`; `src/server/media/storage.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Local Storage API and service client                                                                                             | Same earliest runtime-only bucket seed, private; scratch photo uploads remain generated by tests, no production objects copied.                                                                                                                                                                 |
| (d) Scheduled jobs                                                                                                                                                                                                | `cron.schedule` search: catalog-find-sweep `20261002013936_a35e45fa-1bd1-4eae-a750-01bc675230f1.sql:575`, amended to 5min at `20261003005802_7423f49a-182c-47a8-b92e-d6417ed57452.sql:1607`; seller-name-sweep `20261004011235:1118`; listing-expiry-sweep/name-folds-rebuild `20261004144146:1794,1798`; feed-reindex-drain/feed-index-check `20261009052418:268,502`; rate-limits-prune `20261015110000:9997` (timestamp prefixes uniquely identify files)                                                                                                                                                                                                                | PG cron schedules are replayed, not external cron                                                                                | Smoke does not explicitly wait for a schedule. Full suite's finder/feed/expiry tests must be censused for eventual-job assumptions, seed/rebuild derived indexes deliberately, keep nightly elapsed-time tests on staging.                                                                      |
| (e1) categories **160**, attributes **217**, category_attribute_links **229**, category_tree_pointers **158**                                                                                                     | Counts above; readers `e2e/ad-page.spec.ts:287`, `e2e/feed-screens.spec.ts:74`, `e2e/admin-attributes-editor.spec.ts:909`, `e2e/helpers/category-menu.ts`; migration category/attribute seeds `20260810065832:57,269`                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Migrations provide some historical rows, not the current curated catalogue                                                       | Export clean graph, option records, exclusions and order from staging read-only; filter scratch; preserve IDs/links. Smoke's electronics route needs catalogue availability.                                                                                                                    |
| (e2) locations **297**, countries **249**, currencies **156**, coverage_plans **1** (dropped by P-2 (c) M-3c-b)                                                                                                   | `e2e/helpers/locations.ts:204`, `e2e/helpers/countries.ts:43,63`, `e2e/post-wizard-category.spec.ts:1304`; historical country inserts `20260729110912:20`, location proof inserts `20260810075629:153,156`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Schema plus historical/proof inserts, not assured open-market tree                                                               | Seed countries, active/open coverage and currency data with parent graph; proof scratch inserts are not reference seeds. Capture clean immutable fixture output.                                                                                                                                |
| (e3) ui_translations **42808**, entity_translations **181**, languages **15**                                                                                                                                     | `e2e/i18n-bundle.spec.ts:122`; `e2e/i18n-coverage.spec.ts:347`; `e2e/helpers/translations.ts:200,221`; `e2e/global-setup.ts:526,603`; language seed `20260901225202:112`, translations `20260829050332:300-346`                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Compiled fallback and partial historical seeds; EN healer updates existing rows                                                  | Seed approved published language/translation coverage, exclude scratch fence languages/keys; do not treat empty catalogue as complete.                                                                                                                                                          |
| (e4) reserved-name family: protected_names **762**, protected_handles **2964**, protected_handles_am **39**, name_rule_words **68**, exact_only_words **101**, site_words **331**, blocked_email_domains **9892** | Counts above; `e2e/helpers/users.ts` alias-release/pool reset; signup hook `20261015110000:9932`; `e2e/auth-signup.spec.ts:190-220`; `rg -n 'protected_names                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | protected_handles                                                                                                                | name_rule_words                                                                                                                                                                                                                                                                                 | exact_only_words                                                                                                                                       | site_words                                                                                                                                           | blocked_email_domains' supabase/migrations e2e` | Tables and some migrated lists; not a guaranteed current maintained corpus | Freeze real policy dictionaries and aliases, exclude scratch. `reserved_names` is not a public table; these are its actual tables. |
| (e5) legal_settings **1**, legal_documents **3**, legal_versions **3**, listing_policy **1**                                                                                                                      | `e2e/legal-admin.spec.ts:23`, `e2e/legal-doors.spec.ts:752`, `e2e/legal-certify.spec.ts:260,681`, `e2e/admin-listings.spec.ts:2119`; settings seed `20261019063500:136`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Legal singleton seeded by migration; legal docs/version publication is runtime data                                              | Seed only required reference legal state/snapshot facts, no personal acceptances; retain test scratch-kind isolation and refusal checks.                                                                                                                                                        |
| (e6) roles **104**, resources **16**, permissions **67**, role_permissions **92**, rate_dials **14**, ai_features **7**                                                                                           | `e2e/shell.spec.ts:47-57`, `e2e/ad-page-doors.spec.ts:145-168`, `e2e/admin-screening.spec.ts:266-288`, `e2e/admin-services.spec.ts:100-115`; counts above                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Migrated RBAC/dials, possible hosted edits; totals include scratch roles                                                         | Seed only real RBAC/policy settings and grants required by setup, preserve `super_admin` behavior; no hosted user_roles or user IDs.                                                                                                                                                            |
| (f1) Geocode/maps                                                                                                                                                                                                 | `src/server/geo/geocode.ts:60,74,78`; `.github/workflows/ci.yml:491-492`; `rg -n 'E2E_FAKE_GEOCODE                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | page.route                                                                                                                       | route.fulfill' e2e src/server/geo`                                                                                                                                                                                                                                                              | `E2E_FAKE_GEOCODE=1`; test-specific browser route mocks                                                                                                | Search/reverse are fake; maps tiles/outlines not thereby globally fake. Phase 2 inventories real network calls/fixtures, keeps explicit route mocks. |
| (f2) Translation, AI screening/category pictures                                                                                                                                                                  | `.github/workflows/ci.yml:489-492`; `src/server/category-images/gemini.ts:19-31`; `rg -n 'E2E_FAKE_TRANSLATE                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | GEMINI_FAKE' src/server src/routes`                                                                                              | `E2E_FAKE_TRANSLATE=1`; category-image fallback without GEMINI_API_KEY (or GEMINI_FAKE)                                                                                                                                                                                                         | Existing fake behavior, no provider secret needed by proof; full phase 2 maps screening provider calls separately, not assumed covered by translation. |
| (f3) Photos/background removal/email                                                                                                                                                                              | `src/server/media/background.ts:29,56,86`; `e2e/photo-pipeline.spec.ts`; `.github/workflows/ci.yml:475`; `e2e/auth-signup.spec.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Background fake inherits E2E_FAKE_TRANSLATE; local private storage; Inbucket                                                     | Photo codecs still real. Smoke excludes email-signup project; full phase 2 adapts email link handling and avoids hosted email sink.                                                                                                                                                             |
| (g) Staging-ref census                                                                                                                                                                                            | `git grep` matches: ci.yml **380,432,434,476,479,481,617,620,622,764,767,769,892,895,897**; feed-bench.yml **34**; flake-check.yml **43,47,49**; guard-proof.yml **19,22,24**; nightly-e2e.yml **37,41,43,285,288,290**; global-setup.ts **22**; helpers/session.ts **23-24** (comment); src/test/app-target.test.ts **5**; scripts/feed-bench.ts **26**. Documentary matches: docs/features/auth-google-door.md:24, e2e-harness.md:72, bundle-10-ruling-turn-14.md:131,379, bundle-10.md:121,234, bundle-22-turn-14-v2.md:40, 2026-10-05-bundle4-close-handover.md:124,458, docs/tracking/nightly-last-failure.md:259, scripts/fixtures/e2e-ssr-census/job.log.txt:375,377 | New proof sets local URLs dynamically; current workflows unchanged                                                               | Part C narrowly permits exact loopback under flag. Session derives storage key from URL, comment not a hard gate; feed bench stays hosted. Docs/archive/captured evidence unchanged.                                                                                                            |
| (h) Secrets/variables                                                                                                                                                                                             | `.github/workflows/ci.yml:473-483`: E2E_SHARD, E2E_EMAIL_SINK variable, E2E_SUPABASE_PUBLISHABLE_KEY variable, E2E_SUPABASE_SERVICE_ROLE_KEY secret; global-setup.ts:428 optional E2E_USER_PASSWORD; ci.yml:487-492 flags                                                                                                                                                                                                                                                                                                                                                                                                                                                   | CLI local ANON_KEY/SERVICE_ROLE_KEY, masked and step environment; generated passwords; E2E_SHARD=localproof                      | No hosted Supabase credentials or provider key. GitHub token exposed only to publication step; one write-capable job is necessary for one-job evidence publishing (Actions permissions are job-scoped, not step-scoped).                                                                        |
| (i) Pool and fresh accounts                                                                                                                                                                                       | `e2e/helpers/users.ts:134-164,396-405`; `e2e/global-setup.ts:282-379,428-498`; docs/features/e2e-harness.md:340-363                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Empty database per job; existing lane pool creates missing seats on demand, worker admin minted locally                          | Phase 1 unchanged identity default. Phase 3 retires CI pool; fresh/private identity subjects stay real doors; no shared hosted MAU, staging pool kept only until its separately ruled tidy-up.                                                                                                  |

| (j) Default grants in public | B3: all six rows in the hosted read-back below | Local twin: proof's `Default grants in public:` parity line | Compare the local image's defaults; no browser-role or service*role default grants on tables, sequences or functions in the fixture. |
| (k) Platform RLS event trigger | B1 owner `postgres`; B2 `ensure_rls`, `ddl_command_end`, enabled `O`, tags `CREATE TABLE`, `CREATE TABLE AS`, `SELECT INTO`, function `rls_auto_enable()` | Function body copied exactly into the workflow; one event trigger | B4: RLS on 76 of 76 public tables; local twin in the proof's parity line. Other platform triggers are not copied. |
| (l) Hosted migration ledger | B5: 322 rows; both version differences in the hosted read-back below | Repository versions except `20260922120000`, plus every runtime `\*\_ci_local*\*.sql`version | Literal hosted/repository timestamps differ beyond the never-applied file; report them, do not rewrite landed migrations. The supervisor's tracing (2026-10-20;`git log --all --name-status -- supabase/migrations`): four pairs are one file each, renamed by the platform after the tool recorded its first stamp — 20260729110912/…110913, 20260822050500/…050200, 20260822065530/…065542, 20260822073000/…072304 (R100 renames, same SQL). Three hosted versions have files only on the platform's side branches, never on dev — 20260830084410 and 20260830084458 (lovable-sync; service_role grant sweeps that 20260830091427 and 20260830091455 restate on dev) and 20260907065759 (lovable-sync-1788764600; public.admin_export_attributes, redefined on dev by 20260907173330, 20260907181251 and 20260907221756; its mark 20260907070000 exists on hosted only). 20260922120000 never applied anywhere (INC-266). 20261004212627, 20261015110000 and 20261017044823 were applied by the operator from the raw file (G39), which writes no tool-ledger row. No SQL ran on hosted that dev's files do not hold. |

## The working copy (turn 14b)

- Skip `20260922120000` (INC-266): never applied on hosted; its own proof asserted `update` where the planner says `change`; `20260922121913` restates it.
- Patch `20260830091427`: service-role privilege proof uses table oid; the name-based check ran before its namespace filter (`relation public.buckets does not exist`).
- Patch `20260830091455`: service-role census uses table oid; the same name-before-namespace error.
- Patch `20260924084437`: PROOF 5 reports catalogue size as a warning, not a refusal; migrations' catalogue answered 2,111 bytes, above hosted's 2,048-byte bound.
- Patch `20261029073342` (INC-1028, DEC-316): CL-3's ahead check reads the clock just before its call (`… + 62`), not the proof's earlier `v_now + 61`; a second's tick between the two clocks left it inside job_run_claim's 60 s window, which answered `refused:replay`.
- Fixture `00000000000001`: no browser-role or service_role default grants on tables, sequences or functions, and the hosted RLS event trigger; `20260810075629` P5 otherwise permits `home_country_code` update, and `20260911223744` fails `function public.rls_auto_enable() does not exist`. Its functions line (INC-846, turn 33) revokes all default grants from PUBLIC, anon, authenticated and service_role, matching the hosted row `postgres=X/postgres`. The local image's explicit birth grants, not PUBLIC's built-in EXECUTE, exposed the nine additional functions in run 40008732750's artifact. When the lint count differs from the baseline, every anon-executable function's name and ACL goes to the lane's kept evidence (`local-proof-<lane>`), keeping the log to counts (DEC-132); the log line and warning are unchanged.
- Fixture `20260809010129`: bootstrap and three plain accounts, no password or sign-in; serves `20260809010130`, `20260809103904`, `20260817061418`, `20260917210349` and `20260917210459`; without them, `bootstrap failed: no auth.users row`.
- Fixture `20260917112955`: currencies for ET, US, GB, DE, KE and CA; `20260917112956` P5b otherwise refuses `price_currency required`.
- Fixture `20260921092129`: voltage definition and three digit-led values; `20260921092130` otherwise refuses `PROOF setup: voltage definition absent`.
- Fixture `20260927045939`: home country ET for the three plain accounts; `20260927045940` otherwise refuses `no active seller`.
- Fixture `20260929201600`: active Bole sub-city under Addis Ababa; `20260929201601` otherwise refuses `PROOF setup failed: places`.

Supervisor's replay, 2026-10-20: a local PostgreSQL 16 stand-in applied the 322 migrations hosted applied, in order, each in one transaction, with these fixes and no others, in 132 to 143 seconds; RLS on 76 of 76 public tables. Unproven there: the CLI's Postgres 17 image, its default grants, event-trigger privilege, the real Auth and Storage schemas.

Turn 14c: the start step records the reason of any failure after `supabase start` (local-backend-failure.txt), the status variables' names and the key names it used (local-backend-status.txt); proof run #2 (7464c799) applied every migration in 106 s and then failed with no reason recorded.

<!-- prettier-ignore -->
Turn 14d: proof #3 (a4dee36c) applied every migration in 100 s; the CLI printed both key pairs (ANON_KEY and SERVICE_ROLE_KEY were used); the ledger check failed on an assumed container name — the step now finds the single supabase_db_ container. The evidence keeps its own commit unmasked.

Turn 14e: proof #4 (efb581af) passed — applied 329/329, start 106 s, smoke 186 passed / 0 failed / 60 skipped of 246 in 733 s, RLS on 76 of 76; the stack had been named after production's ref (the CLI read `SUPABASE_PROJECT_ID` from the repository's .env), now set to `ethio-ci-local` in the proof job's env.

### Hosted read-backs (turn 14b; SELECT only)

B1 — owner: `postgres`; `def` (the executable copy lives in the workflow):

```sql
CREATE OR REPLACE FUNCTION public.rls_auto_enable()
 RETURNS event_trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$function$
```

B2 — `evtname | evtevent | evtenabled | evttags | evtfoid` (all rows):

```text
ensure_rls | ddl_command_end | O | {"CREATE TABLE","CREATE TABLE AS","SELECT INTO"} | rls_auto_enable()
issue_graphql_placeholder | sql_drop | O | {"DROP EXTENSION"} | extensions.set_graphql_placeholder()
issue_pg_cron_access | ddl_command_end | O | {"CREATE EXTENSION"} | extensions.grant_pg_cron_access()
issue_pg_graphql_access | ddl_command_end | O | {"CREATE EXTENSION"} | extensions.grant_pg_graphql_access()
issue_pg_net_access | ddl_command_end | O | {"CREATE EXTENSION"} | extensions.grant_pg_net_access()
pgrst_ddl_watch | ddl_command_end | O | NULL | extensions.pgrst_ddl_watch()
pgrst_drop_watch | sql_drop | O | NULL | extensions.pgrst_drop_watch()
```

B3 — `role | defaclobjtype | defaclacl` (all rows):

```text
postgres | S | {postgres=rwU/postgres}
postgres | f | {postgres=X/postgres}
postgres | r | {postgres=arwdDxtm/postgres,service_role=Dxtm/postgres}
supabase_admin | S | {postgres=rwU/supabase_admin,anon=rwU/supabase_admin,authenticated=rwU/supabase_admin,service_role=rwU/supabase_admin}
supabase_admin | f | {postgres=X/supabase_admin,anon=X/supabase_admin,authenticated=X/supabase_admin,service_role=X/supabase_admin}
supabase_admin | r | {postgres=arwdDxtm/supabase_admin,anon=arwdDxtm/supabase_admin,authenticated=arwdDxtm/supabase_admin,service_role=arwdDxtm/supabase_admin}
```

B4 — `rls_on: 76; tables: 76`.

B5 — all results:

```text
Rows: 322
Repository versions not in hosted ledger: 20260729110912, 20260822050500, 20260822065530, 20260822073000, 20260922120000, 20261004212627, 20261015110000, 20261017044823
Hosted versions not in repository: 20260729110913, 20260822050200, 20260822065542, 20260822072304, 20260830084410, 20260830084458, 20260907065759
Versions (ordered):
20260729110913
20260730015333
20260730021240
20260730094625
20260803075756
20260803100407
20260804133231
20260804150657
20260804152522
20260804174739
20260804213701
20260809010130
20260809010922
20260809014125
20260809061244
20260809103904
20260809105042
20260810065832
20260810071215
20260810073508
20260810074522
20260810075629
20260816092211
20260816120338
20260817023555
20260817033146
20260817052646
20260817054246
20260817055252
20260817055438
20260817061418
20260817100845
20260822050200
20260822065542
20260822072304
20260829050332
20260829060103
20260829060155
20260829060329
20260829084528
20260830034154
20260830041754
20260830045700
20260830080548
20260830084410
20260830084458
20260830091427
20260830091455
20260830113828
20260831052750
20260831060745
20260831062918
20260831064939
20260831065057
20260831071056
20260831101616
20260831105914
20260901143032
20260901165322
20260901181602
20260901193740
20260901205020
20260901225202
20260901234603
20260902021248
20260902025514
20260902031625
20260902031954
20260903022519
20260903025501
20260903033520
20260903042028
20260903044526
20260903052438
20260903054922
20260903061515
20260903064413
20260903073853
20260903080633
20260903083012
20260903085419
20260903105611
20260903114705
20260904050152
20260904053127
20260905082325
20260906021852
20260906024322
20260906033048
20260906035541
20260906043420
20260906043646
20260906050949
20260906204408
20260907033910
20260907050122
20260907053238
20260907065759
20260907173330
20260907181251
20260907185010
20260907191856
20260907194932
20260907202049
20260907221756
20260908022337
20260908024055
20260908032617
20260908034033
20260908041703
20260908050101
20260908072145
20260908111546
20260909034642
20260909035515
20260909035656
20260909045217
20260909054432
20260909054514
20260909140408
20260909142634
20260910042749
20260910045047
20260910053535
20260910064921
20260911100932
20260911193208
20260911223202
20260911223744
20260911224612
20260912002709
20260912061005
20260913053747
20260913054138
20260913060622
20260913114828
20260914095503
20260914140901
20260915114812
20260915134912
20260915162131
20260915162505
20260915170752
20260915172839
20260915190024
20260915232928
20260915235233
20260916013820
20260916215832
20260916235955
20260917000149
20260917112956
20260917113152
20260917205429
20260917210006
20260917210349
20260917210459
20260917210704
20260917214504
20260917214536
20260919054044
20260919061105
20260919134523
20260919134621
20260920035859
20260920072310
20260920074901
20260920075213
20260920082208
20260920090257
20260920150901
20260920151236
20260920151351
20260921081850
20260921092130
20260921092804
20260921094000
20260922001023
20260922050704
20260922121913
20260922150126
20260923070512
20260923070813
20260923072520
20260924002531
20260924084437
20260924084544
20260924084606
20260924084639
20260924084700
20260924084727
20260924084745
20260924084842
20260924090042
20260924091805
20260924092749
20260924104238
20260924110035
20260924215854
20260925004046
20260927003341
20260927003818
20260927004035
20260927013608
20260927045940
20260928002133
20260928013646
20260928034942
20260928054510
20260928072330
20260928135721
20260928140742
20260929045106
20260929093107
20260929201601
20260929205914
20260930172006
20261002013936
20261003005802
20261003012503
20261003215007
20261003215042
20261003221958
20261004010309
20261004011235
20261004021819
20261004034256
20261004055007
20261004055819
20261004072852
20261004144146
20261004144628
20261005021121
20261005165621
20261005171442
20261005172453
20261006005138
20261006010039
20261006225254
20261007033719
20261007063049
20261007143529
20261007150540
20261007222234
20261009032615
20261009052418
20261009060703
20261009070008
20261009092434
20261010055801
20261010065637
20261010103356
20261010145454
20261011085637
20261011124548
20261011143218
20261012042142
20261012101642
20261013053246
20261013073618
20261013142425
20261013150607
20261013161059
20261013184636
20261013195204
20261013200740
20261014022725
20261014080034
20261014084432
20261014094752
20261014103719
20261014155221
20261014194317
20261014212353
20261014230715
20261015012743
20261015023155
20261015071455
20261015081040
20261015083928
20261015102153
20261015113334
20261015130915
20261015204631
20261016150556
20261016183525
20261017060602
20261017091410
20261017091554
20261017092635
20261017092747
20261017092854
20261017093039
20261017093157
20261017093325
20261017103843
20261017105713
20261017105751
20261017115807
20261017122742
20261017132201
20261017135824
20261017153217
20261018142444
20261018142627
20261018163842
20261018165306
20261018165354
20261019063500
20261019063635
20261019084720
20261019103558
20261019103756
20261019115742
20261019115951
20261019140533
20261019222105
20261019223105
20261019223222
20261019224505
20261019232513
20261020041607
```

## Phase 2 — the full suite (turn 15)

Proof #6 (`244b1e71`): every lane 329/329; start 90–118 s; slowest lane 1,251 s;
2,076 passed, 36 failed, 7 flaky, 154 skipped of 2,273 — 23 tests in nine causes:
the ad page and photo pipeline (AP-9, AP-19, AP-36, AP-41, AP-48, AP-49, AP-50,
PP-12, PP-21, PP-22, PP-23, PP-27, PP-28); the attributes import's per-user preview
budget (AT-27, AT-70, AT-71); the translations coverage gate (TR-6); Google sign-in
(G-1); the card ribbon (FS-15); the staff listing card (LGC-3); Edit's place
(MLA-15, MLA-17); and the price page (PW-162). These are the brief's named causes,
not yet reporter-body diagnoses; its enumeration contains eight groups and 24
distinct test IDs, despite its stated nine causes and 23 tests. The summary now
runs CI's failure reporter (`docs/tracking/local-backend-last-failure.md`).

### Reference data — staging and the temporary backend

Read-only staging census at turn 15b, with the URL checked against the exact
staging reference before any select. Only reference fields and aggregate counts
were read; no profile, account or listing text. The local side is the supervisor's
migration replay, not a local query. Scratch reference rows are observations,
not a mandate to seed them. Legal publication is marked by `legal_versions.status`.

| Reference data      | Staging                                                                                                                                                  | Temporary backend (supervisor)           |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Languages           | 15: am, en (base), om, ti, zxa, zxx, zxx-d, zxx-de, zxx-m, zxx-mo, zxy, zxy-d, zxy-de, zxy-m, zxy-mo; all admin-enabled; only am/en public-enabled       | 4: am, en (base), om, ti                 |
| `ui_translations`   | am/en: 2,938 approved each; om/ti: 2,938 untranslated each; zxa: 2,861 machine and 75 untranslated; each of the ten zxx/zxy variants: 2,805 untranslated | 0 rows                                   |
| Active countries    | ET, US                                                                                                                                                   | ET, US                                   |
| ET active locations | country 1; region 8; city 11; `sub_city` 2; inactive 0                                                                                                   | region 6; city 9; one `sub_city` fixture |
| US active locations | country 1; region 6; city 9; inactive 0                                                                                                                  | region 6; city 9                         |
| Legal documents     | 3 scratch kinds, global (`country_code` null), one document each; no terms/privacy document                                                              | 0                                        |
| Legal versions      | 3 published, one per scratch kind; publication column `status`                                                                                           | 0                                        |
| `rate_dials`        | 14 (below)                                                                                                                                               | 14 from migrations                       |
| `rate_overrides`    | 0                                                                                                                                                        | Not supplied by the supervisor           |

| Action                   | Staging `max_count` | Staging `window_seconds` |
| ------------------------ | ------------------- | ------------------------ |
| `alias_check`            | 60                  | 3600                     |
| `contact_reveal`         | 30                  | 86400                    |
| `contact_reveal_sellers` | 10                  | 86400                    |
| `draft`                  | 600                 | 3600                     |
| `identity`               | 20                  | 86400                    |
| `listing_read`           | 600                 | 3600                     |
| `options_read`           | 400                 | 3600                     |
| `post`                   | 10                  | 86400                    |
| `report`                 | 10                  | 86400                    |
| `review_reveal`          | 60                  | 3600                     |
| `revise`                 | 120                 | 3600                     |
| `save`                   | 200                 | 86400                    |
| `schema_read`            | 120                 | 3600                     |
| `viewing_place`          | 60                  | 3600                     |

DEC-209 VERDICT — PROCEED: proof #4 (`efb581af`) and proof #5 (`3f064e01`)
both applied every migration hosted applied (329/329 with the working copy),
started in 106 s and 99 s, and ran the smoke tier 186 passed, 0 failed, 0 flaky,
60 skipped of 246 (733 s and 637 s, against about 22 minutes on staging).
Staging's smoke tier on the same commit `3f064e01` passed (run 1065, 09:52Z);
each of the 60 local skips is a viewport or project skip in the four smoke specs,
none depending on the backend. Every smoke test that passed on staging passed on
the temporary backend. This verdict is the operator's frozen brief; the published
CI evidence read at the start of turn 15 still named run 1063.

The non-gating proof now runs thirteen lanes: smoke and shards 1–12, each on its
own temporary backend, with its own unchanged migration working copy, build and
Chromium. The smoke lane keeps `E2E_SHARD=localproof`; shards use `local-<n>`. (Since
housekeeping turn 3c, lane 1's proof step also sets `E2E_MAINTENANCE: "1"`, so it alone runs the
maintenance pass on its backend — DEC-369, CF-CID-7.)
The shard lanes use twelve slices of the two CI viewport projects, excluding
`@global-state|@a11y`. `email-serial` is not run. Only the summary job publishes:
it gathers lane fragments, JSON results and logs, lists missing evidence, totals
the counts and names the slowest lane. Hosted staging CI continues to gate.

DEC-211 — THE RULE FOR SWITCHING, fixed before any number exists: CI's gating E2E moves from hosted staging to temporary backends (turn 16, which also retires the account pool for CI) when TWO CONSECUTIVE full-suite proof runs on dev commits show: (1) every lane's backend started and applied every migration hosted applied; (2) every test that passed in the same commit's staging CI run passes on the temporary backends, or is named in docs/features/ci-local-backend.md with its cause and the turn that fixes it — at most 10 tests so named; (3) the slowest lane, start included, finishes within 25 minutes. The e-mail lane (project email-serial) stays on staging until its own proof. The named gaps are fixed in the proof's working copy, its seed or the test helpers (turns 15b, 15c), never by weakening a test (G38). ABANDON phase 2 (staging stays the CI backend; the proof stays non-gating) if two fix turns still leave more than 10 named gaps.

Turn 15c (proof #7, `78b96e25`, the first with failure bodies): 2,081 passed, 30 failed, 8 flaky, 154 skipped of 2,273. The 30 failures were 16 tests in four causes: the API answered over http while the app keeps only https photo links (INC-789 — the temporary backend now serves https from a certificate authority made for each run, trusted by Chromium through the runner's NSS database and by Node and Bun through `NODE_EXTRA_CA_CERTS`); the languages page measured a language by its own rows (INC-790); a save run queued before a Next carried it (INC-791); the attributes import spec outpaced the preview budget (INC-792). None is a named gap under DEC-211.

Turn 15d (proof #8, `6baac306`): 2,112 passed, 1 failed, 6 flaky, 154 skipped of 2,273; every lane 329/329; the slowest lane 1,143 s. Proof #7's four causes are gone. The flaky tests (AP-41, MLA-15, MLA-17) flake on staging too. The one failure, LGC-3 at 360, rendered “undefined” on the staff ad page; its body was lost because the lane masked its results file as raw text and the e-mail rule broke a JSON escape (INC-794). The lane now masks that file as data, string by string. Under DEC-211 proof #8 does not count: LGC-3's cause could not be named.

Turn 15e (proof #9, `643b49b6`): 2,111 passed, 1 failed, 7 flaky, 154 skipped of 2,273; every lane 329/329; the slowest lane 1,120 s; every lane's results reached the report (INC-794 fixed). LGC-3 failed at 1280 and passed on retry at 360: the staff ad page rendered “undefined” (INC-795), and the guard's page text ended before the token, so the guard now names the element (INC-796). Under DEC-211 proof #9 does not count: LGC-3's cause could not yet be named.

Turn 15f (proof #10, `17e867e2`): the guard named LGC-3's element — the staff history printed “Status: undefined → Waiting for review” because no label existed for the draft status (INC-795, fixed with its key and a test that every status has one). Staging hid it: its history usually arrives after the page is checked. Lane 1 ran on a slow runner (start 359 s) and was cancelled at 45 minutes; lanes now have 60, and DEC-211's criterion (3) still judges each at 25. Under DEC-211 proof #10 does not count (criterion 3).

Turn 15g (proof #11, `1a5b21bd`): 2,113 passed, 0 failed, 6 flaky, 154 skipped of 2,273; every lane 329/329; the slowest lane 1,166 s; LGC-3 green (INC-795). Under DEC-211 proof #11 counts, the first of two. Its retried passes — MLA-15, MLA-17 and AP-41, in both projects and in every proof since #7 — opened a page before the public tree's 15-second copy carried the fixture's new places; every fixture now waits for the route to serve them first (INC-797).

Turn 15h (proof #12, `99e4e619`): 2,119 passed, 0 failed, 0 flaky of 2,273 — every test at its first attempt — but the slowest lane took 1,771 s: turn 15g's route wait (up to the route's 15-second copy) ran in about 115 test calls per project, where only a few read the served place. Under DEC-211 proof #12 does not count (criterion 3) and the pair restarts. A test now waits for the route only when its outcome reads output built from the served place tree; the factories take the wait as an option.

Proof #14 (`cbc98cba`, turn 15j v3): 2,119 passed, 0 failed, 0 flaky of 2,273; every lane 329/329; the slowest lane 1,139 s. With proof #13 it is DEC-211's second consecutive proof, and run 1074 on the same commit passed: the switch is decided (turn 16).

## Phase 3 — the switch (turn 16)

DEC-211 VERDICT — SWITCH: proofs #13 (`54dbf7ad`) and #14 (`cbc98cba`)
each applied 329/329 in every lane; 2,118 and 2,119 passed, zero failed;
the slowest lanes took 1,170 s and 1,139 s. The same commits' staging runs
passed their browser tests. These are the two consecutive qualifying proofs.

CI now calls `local-backend-proof.yml` as `e2e-lanes`: thirteen lanes, smoke
and slices 1–12, each on its own throwaway Supabase built from the repository's
migrations, without hosted secrets. The staging email job remains, with its
staging preflight and shared build. The merged `e2e` verdict requires every
temporary-backend lane and email to succeed, carries smoke, email and 1–12 in
its report, and gates the fast-forward promotion of main.

The staging smoke tier, six staging shards and changed-spec fast lane are
retired. The account pool is retired for hosted CI browser coverage; DEC-097
keeps it for the nightly, email job and manual Flake check. Temporary lanes
create their own accounts through the existing lane-scoped helper. Staging
keeps the nightly full run and the operator's walks.

DEC-214 — THE SWITCH'S KEEP RULE, fixed before any run: KEEP when the CI run on this turn's commit and the next completed run each (1) carry every source in the merged report — smoke, email, 1 to 12, none missing; (2) give a verdict that agrees with the jobs (green only when every lane and the email job are green); (3) promote main on an all-green run. REVERT (git revert of this turn's commits; staging gating comes back whole) when a WIRING failure — a missing source, a verdict that disagrees with its jobs, promote skipped on an all-green run, a lane that fails before its tests start for a reason outside the tests — happens in two of the first three runs. A test that fails is a test failure, fixed as always, not a wiring failure.

Owed later turn: move the email tests to the temporary backend's inbox; until
that proof, email is the last gating browser coverage still on hosted staging.

Turn 17: the smoke lane also runs the write-door guard (DEC-215) against the temporary backend, before its tests.

## Phase 2 plan

1. Read-only capture and review the clean reference-data graph, real RBAC/dials,
   published translations and legal snapshots; use actual output as fixtures.
   Counts are observations, not a mandate to copy scratch or personal data.
2. Put seeds only in the CI working copy after every unchanged migration;
   preserve bucket public flags and ensure needed reference media is present.
3. Read proof's first failed migration/error; fix named replay causes in turn 14b's
   working copy only. Never edit a landed migration to make local replay pass.
4. Verify Auth hook, MFA/AAL2, password/recovery/confirmation/rate limits;
   adapt email tests to the local inbox and document external provider mocks.
5. Build/rebuild required derived indexes, audit eventual cron assumptions,
   and move twelve per-group CI shards to independent stacks only after DEC-209.
   Staging retains nightly full coverage and operator walks; current gates do not change.
6. Follow phase 3 for CI account-pool retirement and separately authorized staging
   tidy-up. FV-1's settlement cause stays a hypothesis until the manual Flake check.

## DEC-209 proof judge

Proceed only after two consecutive dev proof runs show every repository migration
applied; every smoke-tier test passing in staging CI for the same commit also
passes locally, or has a named cause here; and startup including migrations is
within 300 seconds. Fix named migration/smoke causes in turn 14b, in the proof's
working copy only. Abandon if startup still exceeds 300 seconds after fixes, or
more than one smoke-tier spec cannot run locally at all. No verdict exists yet.

## Turn 17c — two workers per lane (DEC-217) and the fixture accounts (INC-808)

DEC-217 — lanes run two workers, smoke stays serial (DEC-024). Scratch identities carry run × shard × worker × project × test, and pool seats are per worker. Baseline run 1080: slowest lane 8 1,156 s; lane 1 1,093 s; lane 7 1,054 s. The next two CI runs judge the change, under the rule frozen before any number:

KEEP when the first two CI runs after it have 0 failed lane tests, no test retried that did not retry in runs 1076/1077 (0 flaky then), and the slowest lane's job ≤ 900 s; REVERT to 1 worker (DEC-024's rule) at the first cross-worker interference failure or a new flaky test, or if the slowest lane does not drop below 1,000 s.

INC-808 evidence: all thirteen lanes in runs 1079 and 1080 reported `[e2e:teardown] WARNING could not list users for process <run>-<lane>: [e2e:teardown] listUsers page 1 failed: {} — the nightly sweep will reap them.` No lane deleted its accounts. Auth-js 2.110.9 maps HTTP 500–504 to AuthRetryableFetchError with the Response stringified as `{}`, hiding the auth server's reason.

**Hypothesis, not an observed auth-server diagnosis:** the fixture's four manually inserted auth.users accounts leave text columns NULL where the auth server expects strings; admin list reads those fixture rows, unlike sign-in for another account. The CI working-copy fixture now sets each listed text column to `''` where NULL, only if the column exists in that backend's schema. Hosted auth-created accounts already use empty strings. This changes no landed migration or hosted account.

The harness's `authErrorText` retains class, positive HTTP status and message for every auth-admin error it prints in setup, teardown and user helpers; existing WARNING/throw behavior is unchanged. The next CI run proves the fixture change: every lane's post-test band must say `[e2e:teardown] deleted N user(s) owned by process …`, or name the error's class and status. E1/E2 are CI-only; staging checks do not establish their result.

## Turn 18 — the e-mail tests on the temporary backend (DEC-218, D228 phase 4)

D228 requires every gating browser test to run on a throwaway backend, without
staging dependence or hosted secrets. Until this turn, the remaining staging
email job ran the four tests of `e2e/auth-signup.spec.ts` in the `email-serial`
project (A-1+A-2, SU-3, SU-1, SU-2), consuming the shared staging build alone.
That job and build are removed; the merged verdict requires `e2e-lanes` alone.
The staging migration preflight remains, including DEC-171's wait.

DEC-218 adds a fourteenth lane, `email`, with its own temporary backend and one
worker. `E2E_EMAIL_SINK=1` enables the unchanged tests: mail goes to the backend's
own recipient-agnostic Inbucket inbox. The temporary backend now uses
`enable_confirmations = true` for parity with hosted sign-up: A-1 reaches the
check-email view and SU-3 confirms before signing in. Other accounts are created
by the service client with `email_confirm: true`. `auth.rate_limit.email_sent = 30`
replaces the CLI's default of two sends per hour; the email lane sends three
(A-1's sign-up and resend, SU-3's sign-up).

KEEP when the first two completed runs on dev after it each run the four tests of e2e/auth-signup.spec.ts in the email lane — none skipped — and pass them without a retry; REVERT (e2e-build and e2e-email restored from 6a175a74's ci.yml, the email lane removed) when, after one fix turn, a run still fails an email-lane test for a cause in the temporary backend's mail or auth settings rather than in the app.

Ethio-staging is now used by in-turn runs and the preflight only, not by any
gating browser job. The sandbox has no Docker; the next CI run is the proof of
the temporary backend's email/auth settings and workflow graph, while the same
four tests are exercised on staging during this turn.

INC-808: every lane fragment includes the last deleted-users or WARNING teardown
line, redacted like other evidence, or `not found`. The proof summary lists these
under `- Teardown:` in smoke, email, 1–12 order, using `no evidence` for a missing
fragment. They are visible even on green runs in
`docs/tracking/local-backend-proof.md`. The nine auth-admin error-only messages
in the five affected specs now use `authErrorText` without changing their
existing failure behavior; SU-2 and SU-3 also exercise the account list on the
temporary backend.

## Turn 22 — one worker per lane again (DEC-230)

Run 1088 (39588958890, db01a7fd): CO-6 failed in lane 2 on both tries — a test in the lane's other worker removed a root category while CO-6 saved the rail order, and the dialog's cached root list sent it again (INC-814). DEC-230's rule (the operator, 2026-10-21) applied with no further exception: every lane runs one test worker (local-backend-proof.yml, E2E_WORKERS). DEC-217's measurement: a lane takes about 19 minutes with one worker.

## Turn 22c — 16 lanes of one worker (DEC-232)

With one worker a lane (DEC-230) a run took about 22 minutes (run 39598287446: lane 8 1,226 s). The numbered lanes go from 12 to 16 (local-backend-proof.yml's matrix and --shard, and E2E_EXPECTED_SOURCES in both workflows), each still one worker. DEC-232's rule, frozen before any number: KEEP when each of the first two CI runs has its slowest numbered lane at most 1,000 s, no lane failed by the layout itself, and the whole run at most 18 minutes from its commit; REVERT to 12 lanes when either run misses the first or the third.

## The speed turn — lanes by measured time (DEC-375 b, DEC-376)

The 16 numbered lanes no longer split by `--shard` (an equal count of files): `scripts/ci/lane-plan.ts` splits the spec files by the seconds `scripts/ci/lane-weights.json` measured (run 43431755160 on dev 203907b3d, lanes 1 → 16, one worker: 115 files, 10,255 s, a mean of 641 s a lane; the plan's largest lane 643 s), and each lane runs its list with `--test-list`. Every lane computes the same plan from `playwright test --list --reporter=json` on the same tree. The `smoke` lane is the serial lane (`--grep "@a11y" --workers=1`): it stops re-running `smoke-auth-i18n.spec.ts`, `shell.spec.ts` and `auth-signout.spec.ts`, which the numbered lanes also run. The `@global-state` tests ran in it on the turn's first run (run 43457682073) and TR-30 failed there, so they stayed with the nightly and INC-1135 stayed open (CF-LANES-1's allowlist line). The app-fixes turn returned them: the serial lane runs `--grep "@a11y|@global-state"` (`SERIAL_TAGS`, `NIGHTLY_TAGS` empty, the allowlist line gone), TR-30's cause having been the pseudo generator (INC-1137). DEC-376 returned lanes 1 → 16, `webkit` and `repeat` to two workers for that run; its revert rule (a red or flaky test caused by two workers sharing a backend that is not a fix of that test's own scratch state) was met on it — ATR-1 (`admin-listings.spec.ts`) read premium's feed rank as 3, not 2, while MON-16 or MON-17 (`admin-monetisation.spec.ts`, the same lane) held a scratch level at sort 0 — so every lane runs one worker again (`E2E_WORKERS: "1"`). The repeat lane's budget is the slowest planned lane's seconds. The CI turn returned lanes 1 → 16 to two workers (DEC-378 a; the smoke, e-mail, WebKit and repeat lanes one) once no scratch row moves a shared value in a split lane (INC-1136, CF-LANES-4). Guards: CF-LANES-1 → 4, LWM-1/2.

## Turn 34e — every job and outside call carries a deadline; the backend's ports reserved (INC-935, DEC-275)

Run 40397087967 (9eeb83cc) lost two lanes to the runner, not the code: lane 16's `Install Chromium` hung 58 minutes until the job's 60-minute timeout, and lane 10's `supabase start` failed — "failed to bind host port for 0.0.0.0:54324 … address already in use". The same start failure lost lanes 16, 8 and 7 on 2026-10-24 → 10-26 (ports 54324 and 54322): the CLI binds fixed host ports inside Linux's ephemeral range (32768–60999), so an outgoing connection made while its images download can already hold one. Each lane now reserves 54320–54329 from the ephemeral range in its first step (`net.ipv4.ip_local_reserved_ports`), before any connection is made, and a failed start writes who held the ports into the start log the evidence step reads. Every install (bun, the browser, the certificate tools) runs through `scripts/ci/with-deadline.sh` — a deadline per try and one retry, announced as a `ci-retry` warning so a retry is never silent — and every job and every step that reaches outside declares `timeout-minutes`. CF-CID-1 (scripts/conformance/ci-deadlines.test.ts) holds every workflow to these rules; WDL-1…4 hold the wrapper. DEC-275's judge: KEEP when, over the next 20 completed runs on dev, no lane fails its start by a port already in use and no step outruns its deadline unseen; a step that needs its retry in three or more of those runs is an incident (the retry hides a cause).

## Records turn R5 — a package install runs once; the browser's download and libraries apart (INC-943, DEC-276)

Turn 34e's first run (40519893778, `a308c6b3`) lost lanes 3, 5 and 12 to its own deadline: `bunx playwright install --with-deps chromium` ran past 300 s on its first try and failed at once on its second (`ci-deadline … failed with exit 1 on try 2 of 2`). The 300 s was not measured. Measured afterwards over 371 lane runs (2026-10-25 → 10-27), the combined install took 14 s at the median, 582 s at the 90th percentile, 809 s at the 99th and 895 s at most — 66 of the 371 (18%) ran past 300 s, and passed slowly before turn 34e. A package install cut off part-way leaves the system's package manager interrupted, so its retry cannot succeed. Now each browser install is two steps: `bunx playwright install-deps chromium` (the system libraries) once with 1500 s, then `bunx playwright install chromium` (the browser, a download that may be repeated) with 900 s a try and one retry; the certificate tools' `apt-get install` runs once and `apt-get update` keeps its retry, both with 600 s. CF-CID-1 gains the fifth rule — a package install (`apt-get install`, `playwright install-deps`, `playwright install --with-deps`) runs with one try — and CF-CID-2 its planted breach. DEC-276: every deadline is set from CI's own measured step times (the maximum over at least 300 runs of the step, with at least half again as margin; the brief shows the median, the 99th percentile and the maximum), and a retry only where re-running is safe. Its judge: KEEP when, over the next 20 completed runs on dev, no install step fails by its deadline; when one does, its measured times are read and its deadline set again from them.

## Foundations turn K3 — every action has its deadline; a failed start names the database's busy sessions (INC-941, INC-944, DEC-282)

CF-CID-1 gains its sixth rule: every step that uses an action (checkout, setup-bun, setup-node, setup-python, setup-cli, caches, artifacts, gitleaks, the SARIF upload, the status report's script, the ZAP scan) declares its own `timeout-minutes`, and pip's installs and git's downloads (`git clone`, `git fetch`) count as installs — through `scripts/ci/with-deadline.sh` — while `git push` carries its step deadline. The semgrep rules are fetched as the pinned commit only (`git init`, then one `git fetch --depth 1` of the pinned SHA through the wrapper), so a retry is safe. The action steps' deadlines are DEC-282's wide ceilings until their times are measured (DEC-276). INC-944: while `supabase start` applies the migrations, the database's busy sessions are sampled every 5 seconds from inside its container (time, pid, application, state, wait, the first 120 characters of the query); a failed start appends the last sample to the start log the evidence step publishes, and the run's proof (docs/tracking/local-backend-proof.md on ci-evidence) lists each lane's sample count (`Database session samples during each start (INC-944)`) — a count of 0 on a green run means the sampler could not read the database — so the next deadlock names the other session.

## Foundations turn K5 — the repeat lane takes what a push changed first (INC-967, INC-966)

The repeat lane's evidence line now ends "directly changed: <taken> of <n> repeated; importers of a changed helper: <taken> of <m>", counting the specs of each rank (`scripts/e2e-select.ts --repeat --ranks`) the budget let it repeat.

Housekeeping turn 3c (INC-1107): when specs were selected and none fits the budget, the selection step writes the same line with `0 repeated` (and `0 of <n>` for each rank), never "nothing to repeat", which stays the line of a push that selected nothing. `local-backend-repeat.txt` rides in the lane's `e2e-log-*` upload, so the E2E report reads it.

### DEC-284 — the backend's ports below the ephemeral range (INC-991)

Run 40854479197 lost lane 3's start: "failed to bind host port 0.0.0.0:54324" while Runner.Worker held an established connection on local port 54324, opened at job start before the INC-935 reservation could run. The reservation cannot reach such a connection, so the CI-local config's four ports moved to the block 31320–31329 (API 31321, database 31322, shadow 31320, Inbucket 31324), below Linux's ephemeral range (32768–60999), where no outgoing connection is given a port. `e2e/global-setup.ts`, `e2e/helpers/app-target.ts` and their tests accept only `https://127.0.0.1:31321`. CF-CID-3/4 (scripts/conformance/ci-deadlines.test.ts) refuse a config port outside the block. The 54320–54329 reservation step stays until the rule closes. Rule (frozen): over the next 20 completed CI runs, zero lanes lost to a bind failure on the backend's ports → KEEP; any such loss → a new INC and a revisit.

### INC-992 — every failed lane step reaches the evidence

The lane job's run steps use `scripts/ci/step-shell.sh` (GitHub's own bash flags, output also kept under `$RUNNER_TEMP/step-logs/<step id>.log`); every lane step carries an id. "Name failed steps (INC-992)", `if: always()`, immediately before "Write lane evidence", reads `toJSON(steps)` and appends each step whose outcome is not success/skipped — `Step <id>: outcome <outcome>` and its last 20 lines — to `local-backend-failure.txt`, which appears under "## Lane N" in local-backend-proof.md, redacted. A step that `uses:` an action keeps no log and says so; steps after the naming step (evidence, uploads, disposal) are not named. INC-984's outbound-calls lines stay as the guard's own exact FAIL lines. SFE-1…3 judge.

## Foundations turn CI-3a — the backend images once per run (DEC-309)

The image registry the CLI pulls from (ECR Public, `public.ecr.aws`) refused anonymous pulls four times in 26 hours. The `backend-images` job now runs once per run, before every lane. It learns the image set from the CLI itself: one start on an empty working copy, with no migration and the lanes' excludes, then `docker ps`. It saves the images as one gzip tarball with images.txt beside it, to the Actions cache only. The cache key is the CLI version plus a hash of the excludes and `scripts/ci/local-backend-config.toml`, which is now the one CI-local config that the lanes copy. Each lane restores the exact key, `docker load`s the tarball and `docker image inspect`s every name before its one `supabase start`. A failed restore or load falls back to `scripts/ci/pull-images.sh`: 4 tries with jittered backoff of 5, 15 and 45 s. If that gives up, the lane fails before the start, classified "registry refusal — infrastructure". The lane's evidence line `Backend images (DEC-309)` names the source (cache or pull) and the images. On a cache miss, the job's summary prints ghcr=yes/no per image for the fallback. Guard: CF-CI-IMG-1 (scripts/conformance/ci-images.test.ts).

## Foundations turn CI-4 — the migrations apply with nothing else running (INC-1028, DEC-313)

The lane's start now has four phases in one step (`Start backend and apply all migrations`, id `backend`):

1. `supabase start` on `.ci-local` with its migrations folder moved aside, so every service starts on an empty schema. The start runs once, outside any loop (CF-CI-IMG-1 unchanged). A failure here is reported as "start failed before any migration ran".
2. Hold: after a check that pg_cron has `cron.launch_active_jobs` (otherwise the lane fails with "STOP (DEC-313)"), `cron.launch_active_jobs = off` and `autovacuum = off` are set with `ALTER SYSTEM` and `pg_reload_conf()` by the container's `supabase_admin`. This affects the temporary backend only.
3. Apply: `supabase migration up --local` applies every migration in one session. It is never retried. The INC-944 session sampler (now with a backend column) runs around this phase only. A failure appends the last sample and the CF-CI-START-1 line (`scripts/ci/classify-start-failure.ts`).
4. Restore and prove, all before any test:
   - both settings reset, with `on on 1` read back (both settings on, one scheduler session);
   - no ledger row without a name or statements;
   - the existing applied N/N ledger check;
   - PostgREST serving `job_runs` (a late migration's table) after `NOTIFY pgrst, 'reload schema'`;
   - one sign-up through the before_user_created hook. Its scratch account is deleted, and a 5xx or a hook error fails the step as infrastructure.

Why autovacuum is held too: the deadlock run's last sample (d2e9bb36 lane 2) names process 306 as `autovacuum: VACUUM ANALYZE public.categories`, the session that blocked the migration.

### DEC-340 — a failed apply names the database server's own error record (INC-1051)

The CLI prints a migration failure as pgconn's one line (`ERROR: <message> (SQLSTATE …)`, with DETAIL when set; HINT, CONTEXT and STATEMENT never — supabase/cli v2.120.0 `pkg/migration/file.go` formatError), so INC-999's excerpt, sound over the CLI's log, could show `feed_tier_rank: unknown tier …` with no stack (run 41863913123). The server's log carries every ERROR with its DETAIL, HINT, the PL/pgSQL CONTEXT frames and the STATEMENT. This extends the INC-999 excerpt (`scripts/ci/start-failure-excerpt.mjs`, still the one place a failure log is cut) with that record:

- Capture (the `backend` step, on a failed apply only): `apply_began` is read in UTC before `supabase migration up`; `db_error_capture` writes, raw and only under `$RUNNER_TEMP/db-error-capture/`, `meta.txt` (began, container, one line per channel), the **stream channel** `docker logs --since "$apply_began" --tail 20000` (the container's stderr: `supabase/postgres:17.11.0.004` installs `postgresql-stdout-log.conf` — `logging_collector = off`, so the image writes no log file; `log_line_prefix = '%h %m [%p] %q%u@%d '`), and the **file channel** probed from the server's live `logging_collector`, `log_directory` and `data_directory` (`file=not written (logging_collector off; …)` on this image; the newest file's last 4 MiB when an image does write one). Every docker call carries a `timeout`; the function is called as `db_error_capture || echo … >> local-backend-failure.txt`, so the capture can never fail the step.
- Redaction (the lane's "Write lane evidence" step): the step's own `redact()` rewrites every capture file into `$RUNNER_TEMP/db-error-capture.redacted/`; nothing but it reads the raw copy, and the raw log reaches no artifact.
- The cut (`startFailureExcerpt(text, captureDir)`): the LAST record — from the last non-indented line carrying the `ERROR:` token (a space before it, two after) through the same record's field lines (DETAIL, HINT, QUERY, CONTEXT, LOCATION, STATEMENT) and their tab-led continuations; the first other non-indented line is the next record's and ends it; the STATEMENT line kept as one line cut to 200 characters, its body lines dropped and counted; 80 lines at most; the stream answers first, the file when the stream holds no record. Keyed on the tokens and the indentation, never on the prefix's layout. Without a capture argument the output is byte-identical to INC-999's (SXC-1…3).
- Consumers: the fragment's "## Migration/start failure" gains `Server record (DEC-340, <channel>):` after the Cause block (or the one line `no ERROR record in the database log (<n> lines read since <began>; channels: …)`, or `not captured (the apply did not begin)`); the summary copies the whole section as before; `local-backend-start-failure.txt` carries the record's lines after the Cause lines, so the merged reporter's "## Backend start failure (INC-973)" shows the stack; `local-backend-db-error.txt` (the record alone) rides in the `e2e-log-<lane>` artifact.
- Admission (DEC-340's frozen rule): a run with a planted failing migration (`dec340_planted_raise()`, commit 1 of lane ci-db-error-record, run 41966759770) showed the record with its three CONTEXT frames on every lane; the capture was admitted and the planted file removed. Guard: `scripts/ci/start-failure-excerpt.test.ts` SXC-5/SXC-6 over the REAL `local-backend-db-error.txt` of that run (`scripts/ci/fixtures/start-failure-db-error.txt`), and the reporter's self-test over the real `local-backend-start-failure.txt` (`scripts/fixtures/local-backend-start-failure.dec340.txt`).

## Turn db-proof — the local database for proofs (DEC-343)

A migration is applied to a database on the operator's computer before it is pushed: `bun run db:proof` (`scripts/db-proof.sh`) gives in seconds the verdict a CI lane gives in half an hour. It is the CI lanes' own apply, not a copy of it:

- One preparation: `scripts/ci/prepare-local-backend.sh <workdir> <notes-file>` makes the working copy (the bucket seed, the skipped file, the named patches, the hosted-platform and account fixtures, the config). The lane job's "Prepare temporary working copy" step calls it with `.ci-local local-backend-working-copy.txt`; db:proof with its own folder. The text moved out of the workflow unchanged apart from its paths and two portability changes (`sed -i.orig` then `rm`, which BSD and GNU sed both read; a `sha256sum` shim over `shasum -a 256`); run against the base step's text on the same computer, the two copies' 394 files had the same sha256 (an empty diff), and the four patches' hashes equal dev's CI evidence.
- One set of database steps: `scripts/ci/local-backend-db.sh` (sourced) holds `admin_sql`, `hold_background_work`, `db_error_capture <dir> <began> <container>`, `restore_background_work`, `ledger_check <workdir> <result-file>` and `apply_lane_seed <seed-file>` (DEC-627: the lane's seed, called by the lane's start step after the ledger check and by nothing else, CF-LSEED-4); the lane's start step sources it and calls them in DEC-313's order, and keeps only what CI alone does (the keys into the job's environment, the INC-944 sampler, the classifier, the start proofs, the parity census). Their lines go to `$LOCAL_BACKEND_STATUS` / `$LOCAL_BACKEND_FAILURE` (CI's file names by default).
- db:proof: the CLI version and the services left out are read from the workflow (`SUPABASE_CLI_VERSION`, `BACKEND_EXCLUDES`); the CLI is fetched once from its GitHub release into `<checks cache>/supabase-cli/<version>/<os>_<arch>/` (the root is `CHECKS_CACHE` of `scripts/ci/checks-cache.ts`, read through `bun -e`; `~/.cache/ethio-checks` by default — CF-DBP-8), checked against the pinned sha256 (the release's `checksums.txt`, matched by GitHub's asset digests), and run only by that path — never a `supabase` on the PATH. Every `SUPABASE_*`, `VITE_*`, `E2E_*`, `PG*` and `DATABASE_URL` name it inherits is cleared (`bun run` loads the committed `.env`, whose project id renamed the first stack) and `SUPABASE_PROJECT_ID=ethio-ci-local` is set as the lanes set it. The working copy lives under `~/.cache/ethio-db-proof/`, outside the repository; a throwaway self-signed localhost certificate keeps the config CI's (ruling 1 B). The stack starts with no migrations, then the holds, the apply, the restore (`on on 1`) and the ledger (`applied N/N`); a failed apply runs the shared capture and prints `scripts/ci/start-failure-excerpt.mjs`'s excerpt, the server record included.
- The stack stays up. A re-run applies only files newer than the last applied one; an applied file changed or gone, a file sorting before the last applied one, a changed config or a missing record runs fresh, its reason printed first (ruling 1 D). `--stop` keeps the data; `--fresh` wipes it. A failed file leaves nothing (the CLI applies each file in one transaction; the same planted file failed twice in a row with the same RAISE).
- Verdicts, one last line each: `db:proof PASS — applied N/N, CLI <version>, cold|restart|warm, <n> s`; `db:proof FAIL — <file> failed (server record: <channel>)`; `db:proof NOT RUN — <reason>` for Docker not answering, a tool missing, another run holding the lock, a port held (by its process name), the registry refusing a pull, the start's or the apply's deadline (900 s each), or Docker's disk full.
- The production-shaped second pass (INC-1399, cursor bundle C3a): when the turn adds or changes a migration file (against `origin/dev`: committed, changed or untracked; `turn_files` in `scripts/db-proof.sh`), the run has two passes and each ends in its own line — the pass above, then `--shaped` (also callable alone): a fresh stack where every older file applies, `plant_reference_rows` (`scripts/ci/local-backend-db.sh`) plants what ethio-prod holds and a bare stack lacks — a published global terms, privacy and publishing version, and every pause switch paused then resumed with its `since` and `changed_by` written — each by the SQL of the door that writes it (`admin_save_legal_draft`, `admin_publish_legal_version`, `admin_set_pause`) under a scratch `e2e-mig` account, then the turn's files apply last. Its line reads `db:proof PASS (production-shaped) — applied N/N, the turn's K file(s) applied after the reference rows were planted, …`. It leaves the planted rows, so it clears the record of what the stack holds and the next run starts fresh. No `origin/dev` ref answers `db:proof NOT RUN`. CF-DBP-9 holds the order (hold, apply, plant, restore, apply) and the rows.
- Measured on the operator's computer (macOS arm64, 18 GiB; Docker Desktop with 7.65 GiB), on dev c89271ca2's 392 migrations: fresh 50 s; warm 3 s; restart from kept data 28 s; the first run, CLI download and image pulls included, 163 s to the start. Images 3.52 GB (postgres 17.11.0.004 1.75 GB, storage-api 1.39 GB, kong 212 MB, gotrue 89 MB, mailpit 49 MB, postgrest 27 MB); the database volume 168 MB; the six containers about 500 MiB of memory together; the CLI 84 MB.
- Only this computer reaches the stack (INC-1063, rulings 2 and 4): the pinned CLI spawns `docker` by name and writes each port as `<hostPort>:<containerPort>[/<protocol>]` with no host address, and this computer's Docker (Docker Desktop, engine 28.5.1) honours only an explicit host address (probed: neither a network's `host_binding_ipv4` nor the daemon's `ip` changes the binding). The CLI's `start` — the one call that creates containers (`migration up` talks to the database; `stop` only removes) — runs with `scripts/db-proof-docker.sh` linked as `docker` first on its PATH: each `-p` / `--publish` value without an address of a `run` / `create` gains `127.0.0.1:`, every other argument passes untouched, and the real docker runs by the absolute path db:proof resolved before (`DB_PROOF_REAL_DOCKER`); the wrapper never prints, logs or stores its arguments. The port check proves it: after every start (cold, restart, warm) and before the holds and `migration up`, db:proof reads the published ports of the project's containers from Docker itself (`scripts/db-proof-ports.sh`: `stack_ports`, `ports_refusal`); any binding beyond 127.0.0.1 or ::1 stops the stack with `--no-backup` and answers `db:proof NOT RUN — the stack's ports are open beyond this computer — the docker wrapper did not reach every mapping (has the pinned CLI's argument form changed?); nothing applied`. Measured: `--fresh` PASS 392/392 cold in 47 s, warm 4 s; Docker published db 127.0.0.1:31322, kong 127.0.0.1:31321, inbucket 127.0.0.1:31324 and nothing else, and macOS listened on 127.0.0.1 only. CF-DBP-5 holds the check's place, CF-DBP-6 its parser, CF-DBP-7 the wrapper's rewrite and its place.
- Guard: `scripts/conformance/db-proof.test.ts` CF-DBP-1…7 — the workflow calls the preparation and the database steps in order and no other workflow or script carries their text; db:proof clears the inherited names, runs no `link`, `login`, `db push`, `status -o env`, `--db-url` or `psql`, names no address but the CLI's release download, and pins a checksum of the workflow's CLI version for darwin_arm64 and linux_amd64.
- Each file's time (INC-1523, DBP-30): the shared databases end a statement at two minutes, so db:proof applies the files of the lane's last stamp or later one at a time, each timed (`scripts/ci/migration-time.ts held` names them; `apply_pending` in `scripts/db-proof.sh` applies them and prints `db:proof: timed <file>: <n> s`), and `judge` fails a file stamped `20261207130000` or later (its own `migration_marks` version, else its name's) that took more than 30 s, naming file and time. Files under the floor are never judged. Test: `DBP-30` in `scripts/conformance/db-proof.test.ts`, proven on a planted slow file and on files under the floor.
- Admission (DEC-343's frozen rule, ruling 1 A): db:proof passes on dev's head and fails on a planted file (never committed) with the server record through the shared `db_error_capture` — both shown on this computer; and CI's lanes stay green on the extracted steps with `applied N/N`, the restore line unchanged and dev's exact before → after hashes in the "Working copy" lines — judged by the pull request's run. Anything else reverts both steps.

## Housekeeping turn 3 — the browser's system libraries survive one apt mirror (INC-1101, DEC-366)

Four of turn 2's runs (43033934604, 43036501908 and its re-run, 43041366407) lost lanes at `Install Chromium's system libraries`: `Temporary failure resolving 'azure.archive.ubuntu.com'`, then `E: Unable to fetch some archives`. The runner's apt already fails over: `ubuntu.sources` reads `URIs: mirror+file:/etc/apt/apt-mirrors.txt`, three tab-separated lines (Azure, then the public archive, then security — actions/runner-images `configure-apt-sources.sh`; the green run's 144 B "Mirrorlist" is that file). The captured tails show the failover tried and failed with the Azure host's error carried onto the others, so the record cannot tell whether the public archive resolved at that moment. Every CI site (the lanes, flake-check, guard-proof, nightly-e2e twice) now installs the libraries only through `scripts/ci/install-browser-deps.sh`, run as `bash scripts/ci/with-deadline.sh 1500 1 -- bash scripts/ci/install-browser-deps.sh`, so one deadline covers the whole script and a second run never outlives the step's 27 minutes. Before the install it resolves (`getent hosts`) every host apt will use and prints the table (`ci-mirror probe: <host> → ok | no address`, the first record of which mirror fails). A host that does not resolve is dropped from the mirror list, announced as `::warning title=ci-mirror::<host> does not resolve — dropped`. A runner with plain deb822 `URIs:` gets the host swapped for the public archive host that resolves. When no host resolves, the probe repeats every 30 s, five times at most, then fails with `::error title=ci-mirror::no apt mirror resolves (<hosts>)`. `playwright install-deps chromium` runs once. A failure at apt's fetch stage (a resolve or fetch error and no `Unpacking` / `Setting up` line; apt fetches every archive before it unpacks one) gets one re-probe and ONE more run. Any failure after unpacking began, or a second fetch-stage failure, is final (DEC-276). CF-CID-1's seventh rule refuses a workflow line that runs `playwright install-deps` or `playwright install --with-deps` itself, and holds the script to the other rules (a deadline, the wrapper, one try). CF-INSTALL-1…6 (`scripts/ci/install-browser-deps.test.ts`) run the script against a fake `getent` and `bunx` under a temporary root (`INSTALL_DEPS_ROOT`), over the captured install output of a green lane (run 43074440038) and a lost one (ci-evidence 612e89e9c). The certificate tools' `apt-get install` (the lane's certificate step) is left: it was reached in none of the last 40 lane records, and it moves onto the probe the first time it runs red.

## Housekeeping turn 3 — the lanes' three mechanisms once (concern 5)

- **One redaction.** `scripts/ci/redact.py` holds the lanes' evidence redaction (account ids, the
  staging keys' values, JWTs, Supabase keys, e-mail addresses, the CLI's storage key rows, long hex
  with the run's own commit kept). The three heredoc programs that redact import it — "Write lane
  evidence", "Write proof summary and notice" (both steps set `PYTHONPATH: scripts/ci`) and the
  backend step's status-error program (`PYTHONPATH=scripts/ci` on its line; it keeps its
  300-character cut). The separate account-id passes before the fragment and the summary are gone:
  `redact` masks account ids first. A failed import fails the step loudly, never a raw write.
  Guards: CF-REDACT-1 (`scripts/ci/redact.test.ts`: the module on the INC-794 probes and every
  pattern), CF-REDACT-2 (no workflow defines `redact`/`safe` or masks account ids itself; every
  program calling `redact(` imports the module; a planted copy is named), LFE-1…3.
- **One rule set for every evidence writer (housekeeping turn 3b, DEC-368).** The rules live in
  `scripts/ci/redaction-rules.json`, an ordered list both writers read: redact.py and the E2E
  reporter's `redact` (scripts/e2e-failure-report.ts). The order is ANSI colour codes, account ids,
  the two staging keys' values (an environment rule), JWTs, `sb_` keys, `sb-…-auth-token` storage
  key names, e-mail addresses, the CLI's storage key rows, then 32+ hex strings except the
  `GITHUB_SHA` value (`keep_env`). Every pattern is one both engines read alike: Python compiles
  under `re.ASCII`, and no pattern uses `\s` or `\S`. A replacement names groups as `$1` … `$9`,
  which redact.py translates at load. Each loader refuses an unknown key, a `$` that names no group
  and a pattern its engine cannot compile, so a missing or malformed file fails the writer loudly.
  INC-1114 (housekeeping turn 4): the `sb_` key rule ends with its character class, not a word
  boundary, so a key whose last character is `-` is masked whole; CF-REDACT-1 and CF-REDACT-3 hold
  a key ending in `-` and one ending in `_` as fixed cases, the same bytes from both writers.
  The reporter's own identifiers never pass through the rules: the run, the commit, the attempt,
  the lanes and the ledger's commit are written from its `ReportMeta`. The reporter's self-test
  proves the head block keeps a 40-hex commit after the rules run. CF-REDACT-3
  (`scripts/ci/redact.test.ts`) runs both writers on the probes and one string per rule, requires
  byte-identical output, and plants a Python-only and a JavaScript-only rule, each refused by the
  other engine's loader.
- **The CLI version once.** The top-level `SUPABASE_CLI_VERSION` is the only literal: both setup-cli
  steps read `${{ env.SUPABASE_CLI_VERSION }}` and the lane evidence prints the env's value.
  CF-CI-IMG-5 (`scripts/conformance/ci-images.test.ts`) names any line that restates it. The pin
  has one reader, `scripts/ci/cli-pin.ts` (`cliPin`, `readCliPin`; INC-1106, ruling 2): the
  outbound-calls guard (`scripts/check-outbound-calls.ts`), `db-proof.sh` (through `bun -e`) and the
  tests read it there. CF-CI-IMG-6 runs the guard on the real pin; CF-CI-IMG-7 names any file under
  `scripts/`, `e2e/` or `src/` that reads the pin by a pattern of its own (the workflow's path, the
  `SUPABASE_CLI_VERSION:` line or a setup-cli `version:` line, in a regex or a sed).
- **One config derivation.** `scripts/ci/backend-config.py <variant> <out> [source]` derives a
  variant of `scripts/ci/local-backend-config.toml`; `images` (the backend-images job's learning
  start) turns TLS and the before_user_created hook off and fails when either switch is not found
  exactly once. `prepare-local-backend.sh` keeps its whole copy (the identity). The images' cache
  key hashes the program beside the toml. Guards: CF-BCFG-1/2 (`scripts/ci/backend-config.test.ts`:
  only those two lines change; an unknown variant or a missing switch fails; the job calls it).

## The pictures turn — the picture screens in WebKit (DEC-371, INC-1121)

My listings' table drew a picture 80 × 480 in an 80 × 60 cell in Safari's engine alone, so the
picture screens now run in WebKit too, in one dedicated lane beside the nineteen: `webkit` runs the
`@webkit`-tagged tests (every screen that draws a picture, and the layout checks they lean on) in
the projects `webkit-1280` (Desktop Safari at 1280 × 800) and `webkit-390` (iPhone 13), with
`--grep-invert "@global-state|@a11y"` like the shards. The shards keep `--project=mobile-360
--project=desktop-1280`, so no Chromium lane runs a WebKit project. A step "Choose the lane's
browsers (DEC-371)" writes `PROOF_BROWSERS`: `webkit` on the WebKit lane, `chromium webkit` on the
repeat lane when a repeated spec has `@webkit` tests, `chromium` elsewhere. Both installs read it —
`install-browser-deps.sh $PROOF_BROWSERS` (its arguments are a browser list, chromium when empty;
a name beyond chromium and webkit is refused before the mirror probe; CF-INSTALL-7) and `playwright
install $PROOF_BROWSERS` — and the browser cache's key ends with the list
(`playwright-<os>-<version>-<list>`). The two steps keep their names and ids ("Install Chromium's
system libraries", "Install Chromium"): the failure reporter's infrastructure list reads the ids.
The repeat lane's selection lists `mobile-360` and `webkit-1280` together, so a changed spec's
tagged tests count once more in the budget, and repeats them in `webkit-1280` and `webkit-390` too
(`REPEAT_WEBKIT_PROJECTS`); its evidence adds `- Repeat in WebKit (DEC-371): <n> of the repeated
tests`. The summary counts twenty lanes, and `webkit` joins its lane list, its evidence pattern and
the lane reporter's expected sources. CF-CID-8 (`scripts/conformance/ci-deadlines.test.ts`) holds
every job of every workflow to installing, browser and system libraries both, each engine of the
projects its Playwright runs name (a `$NAME` argument read through its assignments), proven on the
real lanes with webkit taken out of the list and on a planted job (CF-CID-9). The full suite in
WebKit is a roadmap line.

The lane matrix is the one list (INC-1124, ruling 2). The lane's first run (43319295611) was red in
WebKit while the merged report in ci.yml, whose `E2E_EXPECTED_SOURCES` did not list `webkit`, named
no failing test: the second lane a list missed (INC-966: `repeat`). ci.yml's merged report now reads
`smoke,email,webkit,1,…,16,repeat?`, and CF-CID-10 (`scripts/conformance/repeat-lane.test.ts`, the
file that reads both workflows) holds every reader to the matrix of `local-backend-proof.yml`: the
summary's `lanes = [...]`, the lane reporter's and the merged report's expected sources equal it in
order (both reporters write `repeat?`); the summary's evidence pattern, a regular expression, holds
the same lanes in any order. A lane planted out of each of the four is named, and so is a reader
naming a lane the matrix lost.

## The platform's performance lints (cursor-bundle-7a, DEC-472, CF-ADVISOR-1)

The smoke lane's step "Performance advisor lints (DEC-472)" (`local-backend-proof.yml`, after "Database
security lints") runs `supabase db advisors --local --workdir .ci-local --type performance --level info
--output-format json`, writes stdout to a file under `$RUNNER_TEMP` and hands it to
`scripts/ci/advisor-lints.ts`. A non-zero exit of the CLI fails the step. The judge reads exactly the
pinned CLI's shape (CLI 2.120.0, read from its bundled code): one JSON object `{"results":[…],
"message":"db advisors"}`, each finding with a non-empty string `name`; an empty, non-JSON or
unreadable answer (a bare list and the hosted API's `lints` object included) fails, never reads as
clean, and a change of `SUPABASE_CLI_VERSION` re-reads the shape. A finding named `auth_rls_initplan` or
`duplicate_index` fails the step; every other lint's count is printed and never fails it; a finding's
`detail` and `metadata` are never printed. The judge's self-test runs first, and the step prints its
seconds (DEC-472's frozen judge: at most 60 s over the first ten smoke runs). Test:
`scripts/ci/advisor-lints.test.ts` (CF-ADVISOR-1a → 1f), its caller named in
`scripts/conformance/wired.test.ts`.

## cursor-ci-speed — lanes planned from fresh measured times; the libraries from the sources they need (INC-1323, DEC-487)

The lane plan's weights are read once per run: the `backend-images` job's step "Read the lane weights
(DEC-375 b)" runs `scripts/ci/lane-weights-read.sh` (the run's token, `with-deadline.sh` 60 s and two
tries per read, `continue-on-error`, no install). It reads branch `ci-evidence` at one commit, lists
every `docs/tracking/lane-weights.json` and `docs/tracking/branches/<ref>/lane-weights.json` there,
takes the newest run's (`source.run`), and hands it to every lane as the job outputs `weights` and
`weights_source`. Each lane writes it to `$RUNNER_TEMP/lane-weights.json` and runs
`lane-plan.ts --weights <file> --weights-source <line>`; the repeat lane's budget reads the same copy.
The read never fails the run: no answer, no file, or a copy of another shape falls back to the
committed `scripts/ci/lane-weights.json`, and the plan line names the source and the reason. The
verdict job writes `docs/tracking/lane-weights.json` (`runWeights`, `scripts/ci/lane-weights.ts`)
only when the merged verdict is green and all 16 numbered lanes completed with results;
`publish-evidence.sh` publishes it with the run's other files. The lanes' measured spread against the
25 % limit is a finding line in the run's summary and the failure file, never a verdict. Guards:
CF-LANES-7 (the wiring), LWM-3 → 9.

The browser's system libraries no longer depend on a source they do not need: on 27 Nov run
46000329861's Lane 10 lost its install to `packages.microsoft.com` answering 403 (`E: The repository
… is no longer signed.` stops apt's update). After the mirror probe, `install-browser-deps.sh` copies
`ubuntu.sources` (as the probe left it) into a scratch directory and writes one apt file of its own,
`apt.conf.d/99ci-browser-deps-sources`, naming it as `Dir::Etc::sourceparts`; `sources.list` stays
as it is. `playwright install-deps` (its `apt-get update` and `install`) then reads only the
distribution's sources; the table line `ci-mirror sources: the install reads ubuntu.sources only;
left out: <lists>` names the rest. No runner file is edited or deleted; a trap removes the apt file
and the scratch directory on every exit, and a leftover apt file is overwritten. The probe, the
deadline and the one retry are unchanged. CF-INSTALL-8 (red on the base script, over the captured
403 output `scripts/fixtures/install-deps-third-party-403.txt`) and CF-INSTALL-9 (nothing left after
a success, a failure, or a stop before the install). The certificate tools' `apt-get update`
(`local-backend-proof.yml`, the lane's certificate step) still reads every list.

## Cursor bundle C4, D2 and D3 — the acceptance check and the production's shape in every lane

- The acceptance check's live half is `acceptance_doors_check <catalogue-file>` in `scripts/ci/local-backend-db.sh`: the live catalogue of browser-callable functions, `scripts/check-acceptance-doors.ts` against `scripts/acceptance-doors-allowlist.txt`, and the three `acceptance_guard` triggers. The smoke lane's "Acceptance-doors guard" step calls it, and `bun run db:proof` calls it after the ledger check (a refusal ends the run with `db:proof FAIL — the acceptance check refused this stack's catalogue`, the guard's last twelve lines printed first; the PASS line names the write-door count). CF-DBP-12.
- CI's start step applies plainly; it does NOT plant the reference rows. The first CI run of this turn did (the production's shape, as `db:proof --shaped` proves it, for a change that carries a migration): `plant_reference_rows` publishes global terms, privacy and publishing versions, and a lane's database serves browser tests, so every signed-in user met `/legal/accept` and the lanes with staff screens, sign-up and the failure crawl went red. The shaped proof is `db:proof`'s alone; `scripts/ci/turn-migrations.sh <ref>` is its one definition of "the migration files this change adds or changes" (`turn_files` reads it); a landed file corrected in place (a CHANGED file whose version sorts before the newest file of `<ref>`, INC-1414) is not named, because applied after its successors it would refuse out of order; an ADDED file is named wherever it sorts. A shaped proof in CI needs a database of its own, away from the lanes (open). CF-DBP-10 refuses a lane start step that plants rows; CF-DBP-11 holds the script.
