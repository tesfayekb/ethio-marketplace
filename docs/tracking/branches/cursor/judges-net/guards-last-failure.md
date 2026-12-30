# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52767770047
- Commit: `599863959a4ce5a6629b26e6d265af0f9718cb62`
- Attempt: 1
- Written (UTC): 2026-12-30T14:29:47.062Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 23 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261230120726_ed6f27eb-6c48-43e9-b44b-212a4b5983a9.sql
  - 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261230120726_ed6f27eb-6c48-43e9-b44b-212a4b5983a9.sql
  - 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261230120726_ed6f27eb-6c48-43e9-b44b-212a4b5983a9.sql
  - 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261230120726_ed6f27eb-6c48-43e9-b44b-212a4b5983a9.sql
  - 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261230120726_ed6f27eb-6c48-43e9-b44b-212a4b5983a9.sql
  - 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql
STAGING BEHIND: apply 20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/1622487e-0e29-4efa-becd-77430fb27d0b' before making global git config changes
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
