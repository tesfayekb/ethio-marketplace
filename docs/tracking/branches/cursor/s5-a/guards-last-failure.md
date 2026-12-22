# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51110159326
- Commit: `a030b3765c5b060d85ff1db75f197dc7b27e37da`
- Attempt: 1
- Written (UTC): 2026-12-22T16:45:55.497Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261222150400_f2b5a340-3419-4073-a098-41bcd3743380.sql
  - 20261222150500_815d953a-cc40-4fdc-b724-b8b570b6b211.sql
  - 20261222150600_9e6d9d4e-06f6-4011-8159-5ac798b162bd.sql
  - 20261222150700_1fc57625-f196-468d-b12b-5fffcbb610d2.sql
  - 20261222150800_7cea8c0d-f1f7-41db-8631-f855bf24365e.sql
  - 20261222150900_0443d16a-eeb0-4bba-b9ea-7da1da92c805.sql
  - 20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql
STAGING BEHIND: apply 20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261222150000_4b901512-1a5b-410e-8958-65d9b49b950c.sql
  - 20261222150100_b742f8cc-c8a0-48c1-b129-0a63371499fd.sql
  - 20261222150200_078759d5-b2db-4388-8307-ae75c4784f54.sql
  - 20261222150300_25f6ddfc-7bac-42ca-85cf-4a9187265a56.sql
  - 20261222150400_f2b5a340-3419-4073-a098-41bcd3743380.sql
  - 20261222150500_815d953a-cc40-4fdc-b724-b8b570b6b211.sql
  - 20261222150600_9e6d9d4e-06f6-4011-8159-5ac798b162bd.sql
  - 20261222150700_1fc57625-f196-468d-b12b-5fffcbb610d2.sql
  - 20261222150800_7cea8c0d-f1f7-41db-8631-f855bf24365e.sql
  - 20261222150900_0443d16a-eeb0-4bba-b9ea-7da1da92c805.sql
  - 20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql
STAGING BEHIND: apply 20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261222150000_4b901512-1a5b-410e-8958-65d9b49b950c.sql
  - 20261222150100_b742f8cc-c8a0-48c1-b129-0a63371499fd.sql
  - 20261222150200_078759d5-b2db-4388-8307-ae75c4784f54.sql
  - 20261222150300_25f6ddfc-7bac-42ca-85cf-4a9187265a56.sql
  - 20261222150400_f2b5a340-3419-4073-a098-41bcd3743380.sql
  - 20261222150500_815d953a-cc40-4fdc-b724-b8b570b6b211.sql
  - 20261222150600_9e6d9d4e-06f6-4011-8159-5ac798b162bd.sql
  - 20261222150700_1fc57625-f196-468d-b12b-5fffcbb610d2.sql
  - 20261222150800_7cea8c0d-f1f7-41db-8631-f855bf24365e.sql
  - 20261222150900_0443d16a-eeb0-4bba-b9ea-7da1da92c805.sql
  - 20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql
STAGING BEHIND: apply 20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/c596682b-fc5b-47db-aa18-a6542fd342e8' before making global git config changes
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
