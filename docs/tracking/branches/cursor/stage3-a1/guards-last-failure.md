# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49502345121
- Commit: `536a25d640e6fc695b721c8b7c794bba5e085567`
- Attempt: 1
- Written (UTC): 2026-12-15T09:11:09.102Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql
STAGING BEHIND: apply 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261215080100_77c7a3cd-a5b7-4ab5-a121-634fed63c62f.sql
  - 20261215080200_5591262e-d41a-47e9-8dd4-a0c153b739a4.sql
  - 20261215080300_fa56ab9d-56c0-49e1-8aab-c49ba3a48e70.sql
  - 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql
STAGING BEHIND: apply 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261215080100_77c7a3cd-a5b7-4ab5-a121-634fed63c62f.sql
  - 20261215080200_5591262e-d41a-47e9-8dd4-a0c153b739a4.sql
  - 20261215080300_fa56ab9d-56c0-49e1-8aab-c49ba3a48e70.sql
  - 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql
STAGING BEHIND: apply 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261215080100_77c7a3cd-a5b7-4ab5-a121-634fed63c62f.sql
  - 20261215080200_5591262e-d41a-47e9-8dd4-a0c153b739a4.sql
  - 20261215080300_fa56ab9d-56c0-49e1-8aab-c49ba3a48e70.sql
  - 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql
STAGING BEHIND: apply 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261215080100_77c7a3cd-a5b7-4ab5-a121-634fed63c62f.sql
  - 20261215080200_5591262e-d41a-47e9-8dd4-a0c153b739a4.sql
  - 20261215080300_fa56ab9d-56c0-49e1-8aab-c49ba3a48e70.sql
  - 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql
STAGING BEHIND: apply 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/588e1964-4a65-4c80-be7d-1f60fdac9ea6' before making global git config changes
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
