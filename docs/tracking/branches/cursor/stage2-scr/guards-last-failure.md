# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51793108433
- Commit: `0525d51236d09b858ee26e77972b0e9d9c3ff5db`
- Attempt: 1
- Written (UTC): 2026-12-25T13:59:51.185Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 22 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 23 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql
STAGING BEHIND: apply 20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/cb727a91-a5a5-47d4-987e-29dbe9196bc9' before making global git config changes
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
[90mstderr[2m | src/features/messages/conversation-view-states.test.tsx[2m > [22m[2mone conversation (LX1 part 1, INC-1689)[2m > [22m[2mMCNV-5 a failed send keeps the words and Try again sends them with the same client id; changed words are a new message uf:S24.11
[22m[39mfailure-notice conversation-failed server (reader pending)
[22m[39mfailure-notice conversation-failed server 503
[22m[39mfailure-notice conversation-failed answered none
[22m[39m[error-report] send failed unreachable
[22m[39mfailure-notice conversation-archive-failed network
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[22m[39mfailure-notice find-read-failed server 500
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mINC-1605 the Dials market filter[2m > [22m[2mDMF-5 a failed markets read is the filter's failure notice with Retry, the dials table still drawn uf:A32.15
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mINC-1605 the Dials market filter[2m > [22m[2mDMF-5 a failed markets read is the filter's failure notice with Retry, the dials table still drawn uf:A32.15
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/my-listings/appeal-box.test.tsx[2m > [22m[2mAPB Ask a person on the seller's appeal[2m > [22m[2mAPB-7 360px en a failed send says so and keeps Ask a person pressable for a second press
[90mstderr[2m | src/features/my-listings/appeal-box.test.tsx[2m > [22m[2mAPB Ask a person on the seller's appeal[2m > [22m[2mAPB-7 360px am a failed send says so and keeps Ask a person pressable for a second press
[90mstderr[2m | src/features/admin-notices/notice-control-page-states.test.tsx[2m > [22m[2mNCP the notice control page (Stage 3, LS3A)[2m > [22m[2mNCP-2 a failed read is said once with Retry, never as empty tables; Retry reads again
[90mstderr[2m | src/features/admin-notices/notice-control-page-states.test.tsx[2m > [22m[2mNCP the notice control page (Stage 3, LS3A)[2m > [22m[2mNCP-2 a failed read is said once with Retry, never as empty tables; Retry reads again
[90mstderr[2m | src/features/admin-safety/words-page-states.test.tsx[2m > [22m[2mWRD the Words page (INC-1630)[2m > [22m[2mWRD-2 at 360px a failed read and a malformed one draw the failure with Retry and no rows; an empty list says so uf:A41.1
[90mstderr[2m | src/features/admin-safety/words-page-states.test.tsx[2m > [22m[2mWRD the Words page (INC-1630)[2m > [22m[2mWRD-2 at 360px a failed read and a malformed one draw the failure with Retry and no rows; an empty list says so uf:A41.1
[90mstderr[2m | src/features/admin-notices/notice-control-page-states.test.tsx[2m > [22m[2mNCP the notice control page (Stage 3, LS3A)[2m > [22m[2mNCP-2 a failed read is said once with Retry, never as empty tables; Retry reads again
```

### Tail (last 60 lines)

```text
 [32m✓[39m [30m[42m unit [49m[39m src/lib/answered-id.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 13[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/lib/safety-log-search.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 6[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/components/select-list-loader.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 7[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/components/shell/view-as-bar-look.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/lib/collator.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 26[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/admin-listings/undo-words.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/admin/legal/unknown-version.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/lib/country-name.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 23[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/components/ui/dialog-parts-look.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/admin/translations/counted-label.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/i18n/entity.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/lib/whole-number.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/lib/compare-codes.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/components/shell/sign-in-return.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/posting/step-details-limits.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/routes/root-reads-once.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/admin-screening/use-screening-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/admin-listings/listing-refusals-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/admin/users/admin-users-service-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m

[31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m

[41m[1m FAIL [22m[49m [30m[42m unit [49m[39m scripts/conformance/seller-roles.test.ts[2m > [22ma seller's usual role and the role questions (cursor-stage2-scr)[2m > [22mCF-SUR-2 one helper says which keys are role questions; a planted second pattern fails
[31m[1mError[22m: Test timed out in 30000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".[39m
[36m [2m❯[22m scripts/conformance/seller-roles.test.ts:[2m140:3[22m[39m
    [90m138|[39m   )[33m;[39m
    [90m139|[39m
    [90m140|[39m   [34mit[39m(
    [90m   |[39m   [31m^[39m
    [90m141|[39m     "CF-SUR-2 one helper says which keys are role questions; a planted…
    [90m142|[39m     () [33m=>[39m {

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m


[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m1101 passed[39m[22m[90m (1102)[39m
[2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m8217 passed[39m[22m[90m (8218)[39m
[2m   Start at [22m 13:34:51
[2m   Duration [22m 835.77s[2m (transform 37.08s, setup 214.32s, import 328.99s, tests 1401.16s, environment 373.06s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/602f933c-0815-4ef2-8856-bce6086e54aa' before making global git config changes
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
