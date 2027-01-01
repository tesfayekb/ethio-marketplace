# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53173481555
- Commit: `a86d85d121df375fef0f7a7be15097615930f778`
- Attempt: 1
- Written (UTC): 2027-01-01T17:45:24.428Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20270101153903_78c08341-3ffb-4215-a6df-d36a8851b8d2.sql
  - 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql
STAGING BEHIND: apply 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20270101153858_ad1926dd-b266-4082-9ce6-dba53d4f3b91.sql
  - 20270101153859_1bc7ee4a-e627-4330-9bb7-cb70aa096246.sql
  - 20270101153900_cecfccf5-fd73-43e6-981a-4b0773ed7f79.sql
  - 20270101153901_7d88c317-009b-4d5c-acf6-f8ea71fa82bd.sql
  - 20270101153902_29f40af8-9408-4334-8408-3f76e73ea2e5.sql
  - 20270101153903_78c08341-3ffb-4215-a6df-d36a8851b8d2.sql
  - 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql
STAGING BEHIND: apply 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20270101153858_ad1926dd-b266-4082-9ce6-dba53d4f3b91.sql
  - 20270101153859_1bc7ee4a-e627-4330-9bb7-cb70aa096246.sql
  - 20270101153900_cecfccf5-fd73-43e6-981a-4b0773ed7f79.sql
  - 20270101153901_7d88c317-009b-4d5c-acf6-f8ea71fa82bd.sql
  - 20270101153902_29f40af8-9408-4334-8408-3f76e73ea2e5.sql
  - 20270101153903_78c08341-3ffb-4215-a6df-d36a8851b8d2.sql
  - 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql
STAGING BEHIND: apply 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20270101153858_ad1926dd-b266-4082-9ce6-dba53d4f3b91.sql
  - 20270101153859_1bc7ee4a-e627-4330-9bb7-cb70aa096246.sql
  - 20270101153900_cecfccf5-fd73-43e6-981a-4b0773ed7f79.sql
  - 20270101153901_7d88c317-009b-4d5c-acf6-f8ea71fa82bd.sql
  - 20270101153902_29f40af8-9408-4334-8408-3f76e73ea2e5.sql
  - 20270101153903_78c08341-3ffb-4215-a6df-d36a8851b8d2.sql
  - 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql
STAGING BEHIND: apply 20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/fe6d734f-a6c3-47af-9972-ad3bf95dd2b3' before making global git config changes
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
