# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52962954662
- Commit: `056ddcc5def2641c1edd7854dcbc1f89416cb2e8`
- Attempt: 1
- Written (UTC): 2026-12-31T12:30:54.456Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261231101505_0b207e7e-ad1b-4518-b156-040623e8ca4c.sql
  - 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql
STAGING BEHIND: apply 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261231101500_30c88cc6-7854-4ccd-9cff-1427ed2e1861.sql
  - 20261231101501_68e460c4-8f9e-4eb0-b0b8-4ad15bd1e62a.sql
  - 20261231101502_b5543bf4-2cc6-4b56-a5eb-296c80b43e8d.sql
  - 20261231101503_29df78ab-ebba-40a6-93cc-fc97a5011949.sql
  - 20261231101504_447e0dbf-1270-4d6b-b7d5-81bfee8cb665.sql
  - 20261231101505_0b207e7e-ad1b-4518-b156-040623e8ca4c.sql
  - 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql
STAGING BEHIND: apply 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261231101500_30c88cc6-7854-4ccd-9cff-1427ed2e1861.sql
  - 20261231101501_68e460c4-8f9e-4eb0-b0b8-4ad15bd1e62a.sql
  - 20261231101502_b5543bf4-2cc6-4b56-a5eb-296c80b43e8d.sql
  - 20261231101503_29df78ab-ebba-40a6-93cc-fc97a5011949.sql
  - 20261231101504_447e0dbf-1270-4d6b-b7d5-81bfee8cb665.sql
  - 20261231101505_0b207e7e-ad1b-4518-b156-040623e8ca4c.sql
  - 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql
STAGING BEHIND: apply 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261231101500_30c88cc6-7854-4ccd-9cff-1427ed2e1861.sql
  - 20261231101501_68e460c4-8f9e-4eb0-b0b8-4ad15bd1e62a.sql
  - 20261231101502_b5543bf4-2cc6-4b56-a5eb-296c80b43e8d.sql
  - 20261231101503_29df78ab-ebba-40a6-93cc-fc97a5011949.sql
  - 20261231101504_447e0dbf-1270-4d6b-b7d5-81bfee8cb665.sql
  - 20261231101505_0b207e7e-ad1b-4518-b156-040623e8ca4c.sql
  - 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql
STAGING BEHIND: apply 20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/15861b39-eba6-441d-bc96-24a00d58bff2' before making global git config changes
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
