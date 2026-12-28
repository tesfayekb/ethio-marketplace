# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52263325057
- Commit: `a21760e8486e0d1d2bea923c62e3c1276152549a`
- Attempt: 1
- Written (UTC): 2026-12-28T09:29:07.724Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
STAGING BEHIND: apply 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261229130000_87c20176-d8ad-40a1-a70d-52c50be48e9c.sql
  - 20261229130100_75ff259d-bf7b-4409-8686-4b0fc9cd23e2.sql
  - 20261229130200_685fc9da-4c19-4724-ae8b-b244d41628f6.sql
  - 20261229130300_fb4ff0f1-2b33-4201-8d1e-a07d6a73dae4.sql
  - 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql
STAGING BEHIND: apply 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261229130000_87c20176-d8ad-40a1-a70d-52c50be48e9c.sql
  - 20261229130100_75ff259d-bf7b-4409-8686-4b0fc9cd23e2.sql
  - 20261229130200_685fc9da-4c19-4724-ae8b-b244d41628f6.sql
  - 20261229130300_fb4ff0f1-2b33-4201-8d1e-a07d6a73dae4.sql
  - 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql
STAGING BEHIND: apply 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261229130000_87c20176-d8ad-40a1-a70d-52c50be48e9c.sql
  - 20261229130100_75ff259d-bf7b-4409-8686-4b0fc9cd23e2.sql
  - 20261229130200_685fc9da-4c19-4724-ae8b-b244d41628f6.sql
  - 20261229130300_fb4ff0f1-2b33-4201-8d1e-a07d6a73dae4.sql
  - 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql
STAGING BEHIND: apply 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261229130000_87c20176-d8ad-40a1-a70d-52c50be48e9c.sql
  - 20261229130100_75ff259d-bf7b-4409-8686-4b0fc9cd23e2.sql
  - 20261229130200_685fc9da-4c19-4724-ae8b-b244d41628f6.sql
  - 20261229130300_fb4ff0f1-2b33-4201-8d1e-a07d6a73dae4.sql
  - 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql
STAGING BEHIND: apply 20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/7f27c8ef-0b9a-4dc8-bd78-d9b209277b5c' before making global git config changes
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
