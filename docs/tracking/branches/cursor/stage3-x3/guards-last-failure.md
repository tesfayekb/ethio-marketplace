# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51989754630
- Commit: `59ea2c352a0016029d65d6406aab2b9f82f733c8`
- Attempt: 1
- Written (UTC): 2026-12-26T18:41:45.870Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql
STAGING BEHIND: apply 20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261227110000_1d6f3b82-7c40-4e95-a2b8-5f09c3e7d101.sql
  - 20261227110100_2e7a4c93-8d51-4fa6-b3c9-60ad14f8e202.sql
  - 20261227110200_3f8b5da4-9e62-4b17-84da-71be25f90313.sql
  - 20261227110300_4a9c6eb5-af73-4c28-95eb-82cf36fa1424.sql
  - 20261227110400_5bad7fc6-b084-4d39-a6fc-93d047ab2535.sql
  - 20261227110500_6cbe80d7-c195-4e4a-b70d-a4e158bc3646.sql
  - 20261227110600_7dcf91e8-d2a6-4f5b-b81e-b5f269cd4757.sql
  - 20261227110700_8ed0a2f9-e3b7-4a6c-892f-c6a37ade5868.sql
  - 20261227110800_9fe1b30a-f4c8-4b7d-9a30-d7b48bef6979.sql
  - 20261227110900_a0f2c41b-05d9-4c8e-ab41-e8c59cf07a8a.sql
  - 20261227111000_b103d52c-16ea-4d9f-bc52-f9d6ad018b9b.sql
  - 20261227111100_c214e63d-27fb-4ea0-8d63-0ae7be129cac.sql
  - 20261227111200_d325f74e-380c-4fb1-9e74-1bf8cf23adbd.sql
  - 20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql
STAGING BEHIND: apply 20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261227110000_1d6f3b82-7c40-4e95-a2b8-5f09c3e7d101.sql
  - 20261227110100_2e7a4c93-8d51-4fa6-b3c9-60ad14f8e202.sql
  - 20261227110200_3f8b5da4-9e62-4b17-84da-71be25f90313.sql
  - 20261227110300_4a9c6eb5-af73-4c28-95eb-82cf36fa1424.sql
  - 20261227110400_5bad7fc6-b084-4d39-a6fc-93d047ab2535.sql
  - 20261227110500_6cbe80d7-c195-4e4a-b70d-a4e158bc3646.sql
  - 20261227110600_7dcf91e8-d2a6-4f5b-b81e-b5f269cd4757.sql
  - 20261227110700_8ed0a2f9-e3b7-4a6c-892f-c6a37ade5868.sql
  - 20261227110800_9fe1b30a-f4c8-4b7d-9a30-d7b48bef6979.sql
  - 20261227110900_a0f2c41b-05d9-4c8e-ab41-e8c59cf07a8a.sql
  - 20261227111000_b103d52c-16ea-4d9f-bc52-f9d6ad018b9b.sql
  - 20261227111100_c214e63d-27fb-4ea0-8d63-0ae7be129cac.sql
  - 20261227111200_d325f74e-380c-4fb1-9e74-1bf8cf23adbd.sql
  - 20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql
STAGING BEHIND: apply 20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/7e962848-c1be-46db-bcc9-f58b5db67232' before making global git config changes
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
