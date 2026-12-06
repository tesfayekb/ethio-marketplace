# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47668191496
- Commit: `af383fb0ce05f3bfcea72141af857792322c26e5`
- Attempt: 1
- Written (UTC): 2026-12-06T15:53:30.777Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261206150243_72338c26-0636-4c94-bbf6-74f2620cefc0.sql
  - 20261206150343_91de744b-17ac-46a5-82bf-8d527f7c77ac.sql
  - 20261206150443_81313935-77b3-40b2-9782-fd1a4c457f53.sql
  - 20261206150543_70081f04-270c-4d6c-8c18-bfdecbd2ee78.sql
  - 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql
STAGING BEHIND: apply 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261206150143_2d8072e3-c63d-4dd3-a8b7-b9063fc2e3fc.sql
  - 20261206150243_72338c26-0636-4c94-bbf6-74f2620cefc0.sql
  - 20261206150343_91de744b-17ac-46a5-82bf-8d527f7c77ac.sql
  - 20261206150443_81313935-77b3-40b2-9782-fd1a4c457f53.sql
  - 20261206150543_70081f04-270c-4d6c-8c18-bfdecbd2ee78.sql
  - 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql
STAGING BEHIND: apply 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261206150143_2d8072e3-c63d-4dd3-a8b7-b9063fc2e3fc.sql
  - 20261206150243_72338c26-0636-4c94-bbf6-74f2620cefc0.sql
  - 20261206150343_91de744b-17ac-46a5-82bf-8d527f7c77ac.sql
  - 20261206150443_81313935-77b3-40b2-9782-fd1a4c457f53.sql
  - 20261206150543_70081f04-270c-4d6c-8c18-bfdecbd2ee78.sql
  - 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql
STAGING BEHIND: apply 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261206150143_2d8072e3-c63d-4dd3-a8b7-b9063fc2e3fc.sql
  - 20261206150243_72338c26-0636-4c94-bbf6-74f2620cefc0.sql
  - 20261206150343_91de744b-17ac-46a5-82bf-8d527f7c77ac.sql
  - 20261206150443_81313935-77b3-40b2-9782-fd1a4c457f53.sql
  - 20261206150543_70081f04-270c-4d6c-8c18-bfdecbd2ee78.sql
  - 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql
STAGING BEHIND: apply 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/1b3c0572-412a-49e9-a26c-5ae30a1c6429' before making global git config changes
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
