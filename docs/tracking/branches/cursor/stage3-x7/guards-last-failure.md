# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52706362372
- Commit: `12643fffb39649f39cb1ceec26bcbe81431b9b8c`
- Attempt: 1
- Written (UTC): 2026-12-30T08:05:15.175Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261230110000_bc15879f-bd5e-4c27-9124-e97cee85130e.sql
  - 20261230110100_7ec381d0-388b-4c9e-8e1c-ed7abd97994b.sql
  - 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql
STAGING BEHIND: apply 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261230110000_bc15879f-bd5e-4c27-9124-e97cee85130e.sql
  - 20261230110100_7ec381d0-388b-4c9e-8e1c-ed7abd97994b.sql
  - 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql
STAGING BEHIND: apply 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261230110000_bc15879f-bd5e-4c27-9124-e97cee85130e.sql
  - 20261230110100_7ec381d0-388b-4c9e-8e1c-ed7abd97994b.sql
  - 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql
STAGING BEHIND: apply 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261230110000_bc15879f-bd5e-4c27-9124-e97cee85130e.sql
  - 20261230110100_7ec381d0-388b-4c9e-8e1c-ed7abd97994b.sql
  - 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql
STAGING BEHIND: apply 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261230110000_bc15879f-bd5e-4c27-9124-e97cee85130e.sql
  - 20261230110100_7ec381d0-388b-4c9e-8e1c-ed7abd97994b.sql
  - 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql
STAGING BEHIND: apply 20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/20386d50-4c6a-411f-a659-c05b72e9b5c9' before making global git config changes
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
