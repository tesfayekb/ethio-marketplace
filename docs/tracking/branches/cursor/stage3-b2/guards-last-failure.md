# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50369757200
- Commit: `40bce1e83d1018ac47b546c1928448fe47d3d5de`
- Attempt: 1
- Written (UTC): 2026-12-18T19:34:08.070Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261218183000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql
  - 20261218183100_0a385a09-a96f-4433-8937-e7d543b48c31.sql
  - 20261218183200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
  - 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261218183000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql
  - 20261218183100_0a385a09-a96f-4433-8937-e7d543b48c31.sql
  - 20261218183200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
  - 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261218183000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql
  - 20261218183100_0a385a09-a96f-4433-8937-e7d543b48c31.sql
  - 20261218183200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
  - 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261218183000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql
  - 20261218183100_0a385a09-a96f-4433-8937-e7d543b48c31.sql
  - 20261218183200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
  - 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/bfede2d7-88ae-41f7-9b09-1302462e30f0' before making global git config changes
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
