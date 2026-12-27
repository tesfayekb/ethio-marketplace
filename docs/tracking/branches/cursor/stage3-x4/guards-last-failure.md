# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52073584386
- Commit: `b52c8282fab3c4c470fb05cc41b1f5487790b0fa`
- Attempt: 1
- Written (UTC): 2026-12-27T07:31:50.212Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261227111600_31251cfa-f53c-46d2-80bc-9c733924abc8.sql
  - 20261227111700_fd137776-e8ed-4673-9c1a-16c69e0559d2.sql
  - 20261227111800_3d9ac726-b6f6-42e7-994e-3c4f1bee1747.sql
  - 20261227111900_f798135f-e070-404d-9a0f-2ffbad7a1f34.sql
  - 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql
STAGING BEHIND: apply 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261227111500_0fd4fb15-6e96-4f71-b11b-4abc95abec58.sql
  - 20261227111600_31251cfa-f53c-46d2-80bc-9c733924abc8.sql
  - 20261227111700_fd137776-e8ed-4673-9c1a-16c69e0559d2.sql
  - 20261227111800_3d9ac726-b6f6-42e7-994e-3c4f1bee1747.sql
  - 20261227111900_f798135f-e070-404d-9a0f-2ffbad7a1f34.sql
  - 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql
STAGING BEHIND: apply 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261227111500_0fd4fb15-6e96-4f71-b11b-4abc95abec58.sql
  - 20261227111600_31251cfa-f53c-46d2-80bc-9c733924abc8.sql
  - 20261227111700_fd137776-e8ed-4673-9c1a-16c69e0559d2.sql
  - 20261227111800_3d9ac726-b6f6-42e7-994e-3c4f1bee1747.sql
  - 20261227111900_f798135f-e070-404d-9a0f-2ffbad7a1f34.sql
  - 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql
STAGING BEHIND: apply 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261227111500_0fd4fb15-6e96-4f71-b11b-4abc95abec58.sql
  - 20261227111600_31251cfa-f53c-46d2-80bc-9c733924abc8.sql
  - 20261227111700_fd137776-e8ed-4673-9c1a-16c69e0559d2.sql
  - 20261227111800_3d9ac726-b6f6-42e7-994e-3c4f1bee1747.sql
  - 20261227111900_f798135f-e070-404d-9a0f-2ffbad7a1f34.sql
  - 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql
STAGING BEHIND: apply 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/291939ea-c57e-49c6-b6eb-a67ffb485452' before making global git config changes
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
