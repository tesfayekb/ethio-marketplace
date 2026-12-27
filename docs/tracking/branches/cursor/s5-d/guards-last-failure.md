# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52124938185
- Commit: `01fb3cf8bf1d0efb8eb6f7010287cbabcc318a74`
- Attempt: 1
- Written (UTC): 2026-12-27T15:00:28.196Z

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
  - 20261228090000_9b6f1c3e-27d4-4a58-9e0b-5d1c7a42f6e3.sql
  - 20261228100000_4e7b91c3-2d68-4f05-9a3e-b1c06d8f5a27.sql
  - 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql
STAGING BEHIND: apply 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261228090000_9b6f1c3e-27d4-4a58-9e0b-5d1c7a42f6e3.sql
  - 20261228100000_4e7b91c3-2d68-4f05-9a3e-b1c06d8f5a27.sql
  - 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql
STAGING BEHIND: apply 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261228090000_9b6f1c3e-27d4-4a58-9e0b-5d1c7a42f6e3.sql
  - 20261228100000_4e7b91c3-2d68-4f05-9a3e-b1c06d8f5a27.sql
  - 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql
STAGING BEHIND: apply 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261228090000_9b6f1c3e-27d4-4a58-9e0b-5d1c7a42f6e3.sql
  - 20261228100000_4e7b91c3-2d68-4f05-9a3e-b1c06d8f5a27.sql
  - 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql
STAGING BEHIND: apply 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261228090000_9b6f1c3e-27d4-4a58-9e0b-5d1c7a42f6e3.sql
  - 20261228100000_4e7b91c3-2d68-4f05-9a3e-b1c06d8f5a27.sql
  - 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql
STAGING BEHIND: apply 20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/fa6127eb-f7c2-425b-a1a0-2dda4d08c4b3' before making global git config changes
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
