# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50520247302
- Commit: `b6857f69b7ea9e3e25dd593e4b33feebe24531bd`
- Attempt: 1
- Written (UTC): 2026-12-19T18:10:33.489Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
STAGING BEHIND: apply 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql
  - 20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql
  - 20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql
  - 20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql
  - 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql
STAGING BEHIND: apply 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql
  - 20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql
  - 20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql
  - 20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql
  - 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql
STAGING BEHIND: apply 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql
  - 20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql
  - 20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql
  - 20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql
  - 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql
STAGING BEHIND: apply 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql
  - 20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql
  - 20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql
  - 20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql
  - 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql
STAGING BEHIND: apply 20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/20c048cf-8576-40aa-b404-5b2a349cd844' before making global git config changes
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
