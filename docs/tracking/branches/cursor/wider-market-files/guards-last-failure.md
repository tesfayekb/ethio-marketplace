# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52320389826
- Commit: `f0d637966bb63560707a7618f6df69b44ad2f927`
- Attempt: 1
- Written (UTC): 2026-12-28T15:13:19.070Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql
STAGING BEHIND: apply 20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261229150000_97254708-52d9-46eb-bba8-86b7c6e0a55a.sql
  - 20261229150100_693002e1-2ebd-4e26-acec-55ad76672b98.sql
  - 20261229150200_aa557637-9896-45ef-b5b0-79f4d5b32046.sql
  - 20261229150300_6dcdef84-fbc2-46e8-a111-e90ae1952203.sql
  - 20261229150400_e2787d5d-5787-47f7-af60-4f3b9d0b8e9b.sql
  - 20261229150500_0fee3373-bb8a-4843-8db6-1e90471621a0.sql
  - 20261229150600_fdfad98f-2afd-4b52-b6ec-ed9c1351d01f.sql
  - 20261229150700_70d020be-de5a-4084-acb9-85b1171ee7fa.sql
  - 20261229150800_10063ae8-08b0-4370-ae71-0662d2730cce.sql
  - 20261229150900_0e24087a-f73e-4acd-ad46-0ed30b85750c.sql
  - 20261229151000_6c6b399e-08db-43f0-9675-dd8e1fe438c6.sql
  - 20261229151100_5379be7e-96e5-44a7-bb5a-75998bf2e954.sql
  - 20261229151200_b0cf3aa6-b493-4e4d-82c2-724090a13119.sql
  - 20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql
STAGING BEHIND: apply 20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261229150000_97254708-52d9-46eb-bba8-86b7c6e0a55a.sql
  - 20261229150100_693002e1-2ebd-4e26-acec-55ad76672b98.sql
  - 20261229150200_aa557637-9896-45ef-b5b0-79f4d5b32046.sql
  - 20261229150300_6dcdef84-fbc2-46e8-a111-e90ae1952203.sql
  - 20261229150400_e2787d5d-5787-47f7-af60-4f3b9d0b8e9b.sql
  - 20261229150500_0fee3373-bb8a-4843-8db6-1e90471621a0.sql
  - 20261229150600_fdfad98f-2afd-4b52-b6ec-ed9c1351d01f.sql
  - 20261229150700_70d020be-de5a-4084-acb9-85b1171ee7fa.sql
  - 20261229150800_10063ae8-08b0-4370-ae71-0662d2730cce.sql
  - 20261229150900_0e24087a-f73e-4acd-ad46-0ed30b85750c.sql
  - 20261229151000_6c6b399e-08db-43f0-9675-dd8e1fe438c6.sql
  - 20261229151100_5379be7e-96e5-44a7-bb5a-75998bf2e954.sql
  - 20261229151200_b0cf3aa6-b493-4e4d-82c2-724090a13119.sql
  - 20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql
STAGING BEHIND: apply 20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/76fdb1db-4bd4-4c08-9bf6-dc0fb28a0366' before making global git config changes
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
