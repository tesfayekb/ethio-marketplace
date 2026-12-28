# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52205000605
- Commit: `0a569fc290d48865fc55b8e94dd09d6f89eb3c7a`
- Attempt: 1
- Written (UTC): 2026-12-28T02:05:27.300Z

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
  - 20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql
  - 20261229100100_b94e7a13-08d6-4f2c-9a51-e3c7206fb85d.sql
  - 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql
STAGING BEHIND: apply 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql
  - 20261229100100_b94e7a13-08d6-4f2c-9a51-e3c7206fb85d.sql
  - 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql
STAGING BEHIND: apply 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql
  - 20261229100100_b94e7a13-08d6-4f2c-9a51-e3c7206fb85d.sql
  - 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql
STAGING BEHIND: apply 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql
  - 20261229100100_b94e7a13-08d6-4f2c-9a51-e3c7206fb85d.sql
  - 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql
STAGING BEHIND: apply 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql
  - 20261229100100_b94e7a13-08d6-4f2c-9a51-e3c7206fb85d.sql
  - 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql
STAGING BEHIND: apply 20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/d295ac14-095f-4c97-a198-8d9cba9e3837' before making global git config changes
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
