# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47976368626
- Commit: `b65fb1239c89a29f8632212597e8bb90c95ed990`
- Attempt: 1
- Written (UTC): 2026-12-08T03:23:02.790Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql
STAGING BEHIND: apply 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261208025000_bc181d3a-0e4c-48ef-948c-9a902cfae127.sql
  - 20261208025100_6cca3e54-1443-49f9-a16a-91ac2a4b25a1.sql
  - 20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql
  - 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql
STAGING BEHIND: apply 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261208025000_bc181d3a-0e4c-48ef-948c-9a902cfae127.sql
  - 20261208025100_6cca3e54-1443-49f9-a16a-91ac2a4b25a1.sql
  - 20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql
  - 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql
STAGING BEHIND: apply 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261208025000_bc181d3a-0e4c-48ef-948c-9a902cfae127.sql
  - 20261208025100_6cca3e54-1443-49f9-a16a-91ac2a4b25a1.sql
  - 20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql
  - 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql
STAGING BEHIND: apply 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261208025000_bc181d3a-0e4c-48ef-948c-9a902cfae127.sql
  - 20261208025100_6cca3e54-1443-49f9-a16a-91ac2a4b25a1.sql
  - 20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql
  - 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql
STAGING BEHIND: apply 20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/9df24215-5355-4373-a47a-4f1bf07a4425' before making global git config changes
Adding repository directory to the temporary git global config as a safe directory
[command]/usr/bin/git config --global --add safe.directory /home/runner/work/ethio-marketplace/ethio-marketplace
[command]/usr/bin/git config --local --name-only --get-regexp core\.sshCommand
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'core\.sshCommand' && git config --local --unset-all 'core.sshCommand' || :"
[command]/usr/bin/git config --local --name-only --get-regexp http\.https\:\/\/github\.com\/\.extraheader
http.https://github.com/.extraheader
[command]/usr/bin/git config --local --unset-all http.https://github.com/.extraheader
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'http\.https\:\/\/github\.com\/\.extraheader' && git config --local --unset-all 'http.https://github.com/.extraheader' || :"
[command]/usr/bin/git config --local --name-only --get-regexp ^includeIf\.gitdir:
[command]/usr/bin/git submodule foreach --recursive git config --local --show-origin --name-only --get-regexp remote.origin.url
Cleaning up orphan processes

```

## Component tests — failure

### Evidence lines

```text
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 1360[2mms[22m[39m
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 3315[2mms[22m[39m
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
[22m[39m[screening] decision failed Error: illegalTransition
[22m[39m[screening] decision failed Error: illegalTransition
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
     [33m[2m✓[22m[39m CFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand [33m 443[2mms[22m[39m
[22m[39m[error-report] send failed unreachable
     [33m[2m✓[22m[39m SMP-10 an ads page is read once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed or past-the-last page is never held (INC-1392) [33m 2513[2mms[22m[39m
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 658[2mms[22m[39m
   [33m[2m✓[22m[39m UFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14 [33m 326[2mms[22m[39m
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
     [33m[2m✓[22m[39m SAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10 [33m 330[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstdout[2m | scripts/conformance/session-reads.test.ts[2m > [22m[2ma session that could not be read is unknown, never signed out (INC-914)[2m > [22m[2mCF-SESSION-1 every reader of currentSession() reads its `failed`
[22m[39m[session-reads] currentSession() calls: 22; without failed: 0
     [33m[2m✓[22m[39m CF-SESSION-1 every reader of currentSession() reads its `failed` [33m 2343[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWO-2 a failed ask for free names draws the failure notice with Retry, never no names (INC-1305)
[22m[39mfailure-notice post-who-alias-suggestions-failed server (reader pending)
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWO-2 a failed ask for free names draws the failure notice with Retry, never no names (INC-1305)
[22m[39mfailure-notice post-who-alias-suggestions-failed network
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mUFW-33 a failed identity read says so and Retry reads it again uf:S7s7.1
[22m[39mfailure-notice post-who-read-failed network
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWSF-3 a failed save that named no refusal keeps the line's own words
   [33m[2m✓[22m[39m UFW-33 a failed identity read says so and Retry reads it again uf:S7s7.1 [33m 366[2mms[22m[39m
[22m[39m[screening] decision failed Error: listingNotFound
[22m[39m[screening] decision failed Error: ownListing
[22m[39m[screening] decision failed Error: illegalTransition
[22m[39m[screening] decision failed Error: severeRestore
[22m[39m[screening] decision failed Error: rateLimited
[90mstderr[2m | src/components/ui/overlay-facade-failure.test.tsx[2m > [22m[2mthe overlay facades when the module fails to arrive (DEC-259, DEC-260)[2m > [22m[2mOVF-16 a failed download keeps the closed dialog; the next click asks again and opens it
[22m[39m[screening] decision failed Error: permissionDenied
     [33m[2m✓[22m[39m OVF-9 a failed download keeps the closed trigger; the next press asks again and opens the menu [33m 377[2mms[22m[39m
[22m[39m[screening] decision failed Error: noteRequired
[22m[39m[screening] decision failed Error: noteTooLong
[22m[39m[screening] decision failed Error: noFreeSlot
[22m[39m[screening] decision failed Error: badValue:status
[90mstderr[2m | src/features/admin-screening/screening-page-states.test.tsx[2m > [22m[2mUFA-23 queue loading, empty, failed words and Retry reread, then pager reads the next page uf:A8.10
[90mstderr[2m | src/features/admin-screening/screening-page-states.test.tsx[2m > [22m[2mUFA-23 queue loading, empty, failed words and Retry reread, then pager reads the next page uf:A8.10
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px en loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px en loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px en loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px en loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px en loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px en loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px am loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px am loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px am loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px am loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 360px am loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 768px en loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 768px en loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 768px en loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 768px en loading, empty and failed read with Retry draw their own answers uf:A36.3
[90mstderr[2m | src/features/admin-safety/log-page-states.test.tsx[2m > [22m[2mSAF-L decision log answers[2m > [22m[2mSAF-L2 768px en loading, empty and failed read with Retry draw their own answers uf:A36.3
```

### Tail (last 60 lines)

```text
 [32m✓[39m src/features/posting/step-details-limits.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/components/shell/sign-in-return.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/features/admin/users/admin-users-service-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 6[2mms[22m[39m
 [32m✓[39m src/features/admin-screening/use-screening-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/features/admin-listings/listing-refusals-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m

[31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m

[41m[1m FAIL [22m[49m scripts/conformance/proof-readers.test.ts[2m > [22ma proof reads a STABLE reader into a variable (CF-PROOF-1)[2m > [22mPRF-5 no DO block of a migration at or past the floor asserts a pg_get_*def text by LIKE; a planted one is found, an older one and a catalog read are not
[31m[1mAssertionError[22m: expected [ …(7) ] to deeply equal [][39m

[32m- Expected[39m
[31m+ Received[39m

[32m- [][39m
[31m+ [[39m
[31m+   "supabase/migrations/20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql:29 asserts a deparsed definition by LIKE; read the catalog's columns",[39m
[31m+   "supabase/migrations/20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql:29 asserts a deparsed definition by LIKE; read the catalog's columns",[39m
[31m+   "supabase/migrations/20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql:44 asserts a deparsed definition by LIKE; read the catalog's columns",[39m
[31m+   "supabase/migrations/20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql:44 asserts a deparsed definition by LIKE; read the catalog's columns",[39m
[31m+   "supabase/migrations/20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql:116 asserts a deparsed definition by LIKE; read the catalog's columns",[39m
[31m+   "supabase/migrations/20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql:116 asserts a deparsed definition by LIKE; read the catalog's columns",[39m
[31m+   "supabase/migrations/20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql:116 asserts a deparsed definition by LIKE; read the catalog's columns",[39m
[31m+ ][39m

[36m [2m❯[22m scripts/conformance/proof-readers.test.ts:[2m177:9[22m[39m
    [90m175|[39m             `${finding.file}:${finding.line} asserts a deparsed defini…
    [90m176|[39m         )[33m,[39m
    [90m177|[39m       )[33m.[39m[34mtoEqual[39m([])[33m;[39m
    [90m   |[39m         [31m^[39m
    [90m178|[39m       [34mexpect[39m([34mpastDeparseFloor[39m([32m"20261104000000_a.sql"[39m))[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
    [90m179|[39m       [34mexpect[39m([34mpastDeparseFloor[39m([32m"20261103235959_a.sql"[39m))[33m.[39m[34mtoBe[39m([35mfalse[39m)[33m;[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m


[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m896 passed[39m[22m[90m (897)[39m
[2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m5944 passed[39m[22m[90m (5945)[39m
[2m   Start at [22m 03:08:10
[2m   Duration [22m 868.00s[2m (transform 26.28s, setup 475.39s, import 249.42s, tests 867.48s, environment 830.67s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/22528e5b-4159-462d-931f-2395d92bc15f' before making global git config changes
Adding repository directory to the temporary git global config as a safe directory
[command]/usr/bin/git config --global --add safe.directory /home/runner/work/ethio-marketplace/ethio-marketplace
[command]/usr/bin/git config --local --name-only --get-regexp core\.sshCommand
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'core\.sshCommand' && git config --local --unset-all 'core.sshCommand' || :"
[command]/usr/bin/git config --local --name-only --get-regexp http\.https\:\/\/github\.com\/\.extraheader
http.https://github.com/.extraheader
[command]/usr/bin/git config --local --unset-all http.https://github.com/.extraheader
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'http\.https\:\/\/github\.com\/\.extraheader' && git config --local --unset-all 'http.https://github.com/.extraheader' || :"
[command]/usr/bin/git config --local --name-only --get-regexp ^includeIf\.gitdir:
[command]/usr/bin/git submodule foreach --recursive git config --local --show-origin --name-only --get-regexp remote.origin.url
Cleaning up orphan processes

```
