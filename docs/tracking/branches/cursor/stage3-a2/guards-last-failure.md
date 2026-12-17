# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50078135070
- Commit: `8f5c94bf442d44bb3cd731e96bd3724fd131d4af`
- Attempt: 1
- Written (UTC): 2026-12-17T14:53:27.120Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
STAGING BEHIND: apply 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql
  - 20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql
  - 20261217135247_b9637458-32ed-4182-80db-d9700ad781a8.sql
  - 20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql
  - 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql
STAGING BEHIND: apply 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql
  - 20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql
  - 20261217135247_b9637458-32ed-4182-80db-d9700ad781a8.sql
  - 20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql
  - 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql
STAGING BEHIND: apply 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql
  - 20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql
  - 20261217135247_b9637458-32ed-4182-80db-d9700ad781a8.sql
  - 20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql
  - 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql
STAGING BEHIND: apply 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql
  - 20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql
  - 20261217135247_b9637458-32ed-4182-80db-d9700ad781a8.sql
  - 20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql
  - 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql
STAGING BEHIND: apply 20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/63f59541-78c9-4ef7-a9b3-8ad1e8e708dd' before making global git config changes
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
