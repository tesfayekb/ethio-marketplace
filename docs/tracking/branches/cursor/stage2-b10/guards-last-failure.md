# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48919884236
- Commit: `bd690ce5dda4ed53b664650f731a2c7f5b26c800`
- Attempt: 1
- Written (UTC): 2026-12-12T02:49:37.674Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
STAGING BEHIND: apply 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261212010600_97faa70d-9b13-4da9-9d59-35e744568455.sql
  - 20261212010700_90668941-2466-4e75-9a65-abf7d8dacc0b.sql
  - 20261212010800_93608ba0-de6b-498d-b81c-ab21b28accf0.sql
  - 20261212010900_ef4b15a2-a3b3-4d37-b9e2-864ca97fcb40.sql
  - 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql
STAGING BEHIND: apply 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261212010600_97faa70d-9b13-4da9-9d59-35e744568455.sql
  - 20261212010700_90668941-2466-4e75-9a65-abf7d8dacc0b.sql
  - 20261212010800_93608ba0-de6b-498d-b81c-ab21b28accf0.sql
  - 20261212010900_ef4b15a2-a3b3-4d37-b9e2-864ca97fcb40.sql
  - 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql
STAGING BEHIND: apply 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261212010600_97faa70d-9b13-4da9-9d59-35e744568455.sql
  - 20261212010700_90668941-2466-4e75-9a65-abf7d8dacc0b.sql
  - 20261212010800_93608ba0-de6b-498d-b81c-ab21b28accf0.sql
  - 20261212010900_ef4b15a2-a3b3-4d37-b9e2-864ca97fcb40.sql
  - 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql
STAGING BEHIND: apply 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261212010600_97faa70d-9b13-4da9-9d59-35e744568455.sql
  - 20261212010700_90668941-2466-4e75-9a65-abf7d8dacc0b.sql
  - 20261212010800_93608ba0-de6b-498d-b81c-ab21b28accf0.sql
  - 20261212010900_ef4b15a2-a3b3-4d37-b9e2-864ca97fcb40.sql
  - 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql
STAGING BEHIND: apply 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/2c737a32-dcb8-40d0-b0c9-c30701883bdf' before making global git config changes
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
