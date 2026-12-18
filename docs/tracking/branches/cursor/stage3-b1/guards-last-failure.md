# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50249013030
- Commit: `8bdc9aca7ada65f001acfee89f29c82ae957c83b`
- Attempt: 1
- Written (UTC): 2026-12-18T07:47:46.376Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql
STAGING BEHIND: apply 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261218063000_1806662f-36dc-4705-9dec-36413a3a8241.sql
  - 20261218063100_e6872adf-abaa-402a-afe2-aa4ff2ae0cfd.sql
  - 20261218063200_ec349601-c632-4d5e-8f8c-b82c7c18c00d.sql
  - 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql
STAGING BEHIND: apply 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261218063000_1806662f-36dc-4705-9dec-36413a3a8241.sql
  - 20261218063100_e6872adf-abaa-402a-afe2-aa4ff2ae0cfd.sql
  - 20261218063200_ec349601-c632-4d5e-8f8c-b82c7c18c00d.sql
  - 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql
STAGING BEHIND: apply 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261218063000_1806662f-36dc-4705-9dec-36413a3a8241.sql
  - 20261218063100_e6872adf-abaa-402a-afe2-aa4ff2ae0cfd.sql
  - 20261218063200_ec349601-c632-4d5e-8f8c-b82c7c18c00d.sql
  - 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql
STAGING BEHIND: apply 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261218063000_1806662f-36dc-4705-9dec-36413a3a8241.sql
  - 20261218063100_e6872adf-abaa-402a-afe2-aa4ff2ae0cfd.sql
  - 20261218063200_ec349601-c632-4d5e-8f8c-b82c7c18c00d.sql
  - 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql
STAGING BEHIND: apply 20261218063300_d0c2eabb-584d-4697-98a3-73a10d250af6.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/5619c045-9c49-4858-8bb1-9fb6a86fe8dc' before making global git config changes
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
