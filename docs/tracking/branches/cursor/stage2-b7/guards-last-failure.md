# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48504107669
- Commit: `1e104c23aabd4a9ef25b7063cd2ff8140d9bbaf2`
- Attempt: 1
- Written (UTC): 2026-12-10T08:38:16.383Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
STAGING BEHIND: apply 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql
  - 20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql
  - 20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql
  - 20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql
  - 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql
STAGING BEHIND: apply 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql
  - 20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql
  - 20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql
  - 20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql
  - 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql
STAGING BEHIND: apply 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql
  - 20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql
  - 20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql
  - 20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql
  - 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql
STAGING BEHIND: apply 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql
  - 20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql
  - 20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql
  - 20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql
  - 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql
STAGING BEHIND: apply 20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/cbe01b7a-06bd-44e0-816a-64909f1e2517' before making global git config changes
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
