# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50755147560
- Commit: `7143649474e938a78bd1d4c42f8d93ec94616368`
- Attempt: 1
- Written (UTC): 2026-12-21T08:10:20.212Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql
  - 20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql
  - 20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql
  - 20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql
  - 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql
STAGING BEHIND: apply 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261221061500_6eb78057-e127-4470-95f4-3613c62f1d56.sql
  - 20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql
  - 20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql
  - 20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql
  - 20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql
  - 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql
STAGING BEHIND: apply 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261221061500_6eb78057-e127-4470-95f4-3613c62f1d56.sql
  - 20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql
  - 20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql
  - 20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql
  - 20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql
  - 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql
STAGING BEHIND: apply 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261221061500_6eb78057-e127-4470-95f4-3613c62f1d56.sql
  - 20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql
  - 20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql
  - 20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql
  - 20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql
  - 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql
STAGING BEHIND: apply 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/6f379edd-967a-4855-a520-da5ec2866ef5' before making global git config changes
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
