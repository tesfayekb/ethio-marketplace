# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47596614195
- Commit: `302fe39837486d6d4998ca6888eacc2f06441cbf`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-b3a20d673c56… (0 read)
- Repeat: 37 of 37 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 960 s
- Measured lane spread (DEC-375 b): mean 517 s, largest 622 s (lane 12, +20 %); within the 25 % limit
- Written (UTC): 2026-12-06T02:31:50.551Z
- Passed: 2991 · Skipped: 422 · Failed: 16
- Gating failures: 16 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: smoke
- Errors outside any test (INC-589): none

## Gating failures

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-47 the verdict approves where the switch is on, holds where it is off, and is the service role's alone

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1534:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-47-the-verdict-approves-where-the-switch-is-on-holds-where-it-is-off-and-is-the-service-role-s-alone-mobile-360` — Playwright's name `admin-translations-governa-80935-is-the-service-role-s-alone-mobile-360`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-48 the route's verdicts through the app: approved by the checks, held on a code or a review fault, passed where the switch is off, stale on another English text

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1706:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-48-the-route-s-verdicts-through-the-app-approved-by-the-checks-held-on-a-code-or-a-review-fault-passed-where-the-switch-is-off-stale-on-another-English-text-mobile-360` — Playwright's name `admin-translations-governa-019c2-ale-on-another-English-text-mobile-360`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-47 the verdict approves where the switch is on, holds where it is off, and is the service role's alone

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1534:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-47-the-verdict-approves-where-the-switch-is-on-holds-where-it-is-off-and-is-the-service-role-s-alone-desktop-1280` — Playwright's name `admin-translations-governa-80935-is-the-service-role-s-alone-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-48 the route's verdicts through the app: approved by the checks, held on a code or a review fault, passed where the switch is off, stale on another English text

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1706:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-48-the-route-s-verdicts-through-the-app-approved-by-the-checks-held-on-a-code-or-a-review-fault-passed-where-the-switch-is-off-stale-on-another-English-text-desktop-1280` — Playwright's name `admin-translations-governa-019c2-ale-on-another-English-text-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-47 the verdict approves where the switch is on, holds where it is off, and is the service role's alone

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1534:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-47-the-verdict-approves-where-the-switch-is-on-holds-where-it-is-off-and-is-the-service-role-s-alone-mobile-360` — Playwright's name `admin-translations-governa-80935-is-the-service-role-s-alone-mobile-360`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-48 the route's verdicts through the app: approved by the checks, held on a code or a review fault, passed where the switch is off, stale on another English text

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1706:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-48-the-route-s-verdicts-through-the-app-approved-by-the-checks-held-on-a-code-or-a-review-fault-passed-where-the-switch-is-off-stale-on-another-English-text-mobile-360` — Playwright's name `admin-translations-governa-019c2-ale-on-another-English-text-mobile-360`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-47 the verdict approves where the switch is on, holds where it is off, and is the service role's alone

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1534:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-47-the-verdict-approves-where-the-switch-is-on-holds-where-it-is-off-and-is-the-service-role-s-alone-mobile-360` — Playwright's name `admin-translations-governa-80935-is-the-service-role-s-alone-mobile-360`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-48 the route's verdicts through the app: approved by the checks, held on a code or a review fault, passed where the switch is off, stale on another English text

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1706:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-48-the-route-s-verdicts-through-the-app-approved-by-the-checks-held-on-a-code-or-a-review-fault-passed-where-the-switch-is-off-stale-on-another-English-text-mobile-360` — Playwright's name `admin-translations-governa-019c2-ale-on-another-English-text-mobile-360`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-47 the verdict approves where the switch is on, holds where it is off, and is the service role's alone

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1534:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-47-the-verdict-approves-where-the-switch-is-on-holds-where-it-is-off-and-is-the-service-role-s-alone-mobile-360` — Playwright's name `admin-translations-governa-80935-is-the-service-role-s-alone-mobile-360`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-48 the route's verdicts through the app: approved by the checks, held on a code or a review fault, passed where the switch is off, stale on another English text

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1706:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-48-the-route-s-verdicts-through-the-app-approved-by-the-checks-held-on-a-code-or-a-review-fault-passed-where-the-switch-is-off-stale-on-another-English-text-mobile-360` — Playwright's name `admin-translations-governa-019c2-ale-on-another-English-text-mobile-360`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-47 the verdict approves where the switch is on, holds where it is off, and is the service role's alone

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1534:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-47-the-verdict-approves-where-the-switch-is-on-holds-where-it-is-off-and-is-the-service-role-s-alone-desktop-1280` — Playwright's name `admin-translations-governa-80935-is-the-service-role-s-alone-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-48 the route's verdicts through the app: approved by the checks, held on a code or a review fault, passed where the switch is off, stale on another English text

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1706:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-48-the-route-s-verdicts-through-the-app-approved-by-the-checks-held-on-a-code-or-a-review-fault-passed-where-the-switch-is-off-stale-on-another-English-text-desktop-1280` — Playwright's name `admin-translations-governa-019c2-ale-on-another-English-text-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-47 the verdict approves where the switch is on, holds where it is off, and is the service role's alone

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1534:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-47-the-verdict-approves-where-the-switch-is-on-holds-where-it-is-off-and-is-the-service-role-s-alone-desktop-1280` — Playwright's name `admin-translations-governa-80935-is-the-service-role-s-alone-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-48 the route's verdicts through the app: approved by the checks, held on a code or a review fault, passed where the switch is off, stale on another English text

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1706:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-48-the-route-s-verdicts-through-the-app-approved-by-the-checks-held-on-a-code-or-a-review-fault-passed-where-the-switch-is-off-stale-on-another-English-text-desktop-1280` — Playwright's name `admin-translations-governa-019c2-ale-on-another-English-text-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-47 the verdict approves where the switch is on, holds where it is off, and is the service role's alone

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr47a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1534:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-47-the-verdict-approves-where-the-switch-is-on-holds-where-it-is-off-and-is-the-service-role-s-alone-desktop-1280` — Playwright's name `admin-translations-governa-80935-is-the-service-role-s-alone-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-48 the route's verdicts through the app: approved by the checks, held on a code or a review fault, passed where the switch is off, stale on another English text

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"
--- further error 1 ---
Error: [e2e:stage2-t2] tr48a language create failed: new row for relation "languages" violates check constraint "languages_ai_approval_tasks_check"

  194 |         { onConflict: "code" },
  195 |       );
> 196 |     if (error) throw new Error(`[e2e:stage2-t2] ${tag} language create failed: ${error.message}`);
      |                      ^
  197 |     return entry;
  198 |   }
  199 |
    at kitLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:196:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:1706:16
```

Context: context file not found for `admin-translations-governance-U4g-bulk-approval-order-and-orphans-TR-48-the-route-s-verdicts-through-the-app-approved-by-the-checks-held-on-a-code-or-a-review-fault-passed-where-the-switch-is-off-stale-on-another-English-text-desktop-1280` — Playwright's name `admin-translations-governa-019c2-ale-on-another-English-text-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 19 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

`smoke`: log unavailable.

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 12, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

`smoke`: log unavailable.

132 page×project check(s): serious=0 critical=0 — FCR-50 mobile serious=0 critical=0 · FCR-50 desktop serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-51 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0 · FCR-60 mobile serious=0 critical=0 · FCR-60 desktop serious=0 critical=0 · FCR-61 mobile serious=0 critical=0 · FCR-61 desktop serious=0 critical=0 · FCR-62 mobile serious=0 critical=0 · FCR-62 desktop serious=0 critical=0 · FCR-63 mobile serious=0 critical=0 · FCR-63 desktop serious=0 critical=0 · FCR-65 mobile serious=0 critical=0 · FCR-65 desktop serious=0 critical=0 · FCR-66 mobile serious=0 critical=0 · FCR-66 desktop serious=0 critical=0 · FCR-67 mobile serious=0 critical=0 · FCR-67 desktop serious=0 critical=0 · FCR-77 mobile serious=0 critical=0 · FCR-77 desktop serious=0 critical=0 · FCR-78 mobile serious=0 critical=0 · FCR-78 desktop serious=0 critical=0 · FCR-79 mobile serious=0 critical=0 · FCR-79 desktop serious=0 critical=0 · FCR-80 mobile serious=0 critical=0 · FCR-80 desktop serious=0 critical=0 · FCR-81 mobile serious=0 critical=0 · FCR-81 desktop serious=0 critical=0 · FCR-83 mobile serious=0 critical=0 · FCR-83 desktop serious=0 critical=0 · FCR-84 mobile serious=0 critical=0 · FCR-84 desktop serious=0 critical=0 · FCR-85 mobile serious=0 critical=0 · FCR-85 desktop serious=0 critical=0 · FCR-86 mobile serious=0 critical=0 · FCR-86 desktop serious=0 critical=0 · FCR-40 mobile serious=0 critical=0 · FCR-40 desktop serious=0 critical=0 · FCR-41 mobile serious=0 critical=0 · FCR-41 desktop serious=0 critical=0 · FCR-20 mobile serious=0 critical=0 · FCR-20 desktop serious=0 critical=0 · FCR-21 mobile serious=0 critical=0 · FCR-21 desktop serious=0 critical=0 · FCR-22 mobile serious=0 critical=0 · FCR-22 desktop serious=0 critical=0 · FCR-23 mobile serious=0 critical=0 · FCR-23 desktop serious=0 critical=0 · FCR-24 mobile serious=0 critical=0 · FCR-24 desktop serious=0 critical=0 · FCR-25 mobile serious=0 critical=0 · FCR-25 desktop serious=0 critical=0 · FCR-26 mobile serious=0 critical=0 · FCR-26 desktop serious=0 critical=0 · FCR-42 mobile serious=0 critical=0 · FCR-42 desktop serious=0 critical=0 · FCR-43 mobile serious=0 critical=0 · FCR-43 desktop serious=0 critical=0 · FCR-44 mobile serious=0 critical=0 · FCR-44 desktop serious=0 critical=0 · FCR-30 mobile serious=0 critical=0 · FCR-30 desktop serious=0 critical=0 · FCR-31 mobile serious=0 critical=0 · FCR-31 desktop serious=0 critical=0 · FCR-32 mobile serious=0 critical=0 · FCR-32 desktop serious=0 critical=0 · FCR-33 mobile serious=0 critical=0 · FCR-33 desktop serious=0 critical=0 · FCR-34 mobile serious=0 critical=0 · FCR-34 desktop serious=0 critical=0 · FCR-35 mobile serious=0 critical=0 · FCR-35 desktop serious=0 critical=0 · FCR-36 mobile serious=0 critical=0 · FCR-36 desktop serious=0 critical=0 · FCR-37 mobile serious=0 critical=0 · FCR-37 desktop serious=0 critical=0 · FCR-74 mobile serious=0 critical=0 · FCR-74 desktop serious=0 critical=0 · FCR-75 mobile serious=0 critical=0 · FCR-75 desktop serious=0 critical=0 · FCR-76 mobile serious=0 critical=0 · FCR-76 desktop serious=0 critical=0 · FCR-1 mobile serious=0 critical=0 · FCR-1 desktop serious=0 critical=0 · FCR-2 mobile serious=0 critical=0 · FCR-2 desktop serious=0 critical=0 · FCR-3 mobile serious=0 critical=0 · FCR-3 desktop serious=0 critical=0 · FCR-4 mobile serious=0 critical=0 · FCR-4 desktop serious=0 critical=0 · FCR-5 mobile serious=0 critical=0 · FCR-5 desktop serious=0 critical=0 · FCR-6 mobile serious=0 critical=0 · FCR-6 desktop serious=0 critical=0 · FCR-7 mobile serious=0 critical=0 · FCR-7 desktop serious=0 critical=0 · FCR-8 mobile serious=0 critical=0 · FCR-8 desktop serious=0 critical=0 · FCR-9 mobile serious=0 critical=0 · FCR-9 desktop serious=0 critical=0 · FCR-10 mobile serious=0 critical=0 · FCR-10 desktop serious=0 critical=0 · FCR-11 mobile serious=0 critical=0 · FCR-11 desktop serious=0 critical=0 · FCR-12 mobile serious=0 critical=0 · FCR-12 desktop serious=0 critical=0 · FCR-13 mobile serious=0 critical=0 · FCR-13 desktop serious=0 critical=0 · FCR-82 mobile serious=0 critical=0 · FCR-82 desktop serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| email | 2026-12-06T02:12:08.407Z | 0.3 min |
| webkit | 2026-12-06T02:12:58.840Z | 11.5 min |
| shard 1 | 2026-12-06T02:12:34.670Z | 9.1 min |
| shard 2 | 2026-12-06T02:12:50.563Z | 9.7 min |
| shard 3 | 2026-12-06T02:12:52.009Z | 8.9 min |
| shard 4 | 2026-12-06T02:11:52.397Z | 7.7 min |
| shard 5 | 2026-12-06T02:15:01.175Z | 7.8 min |
| shard 6 | 2026-12-06T02:12:13.304Z | 8.2 min |
| shard 7 | 2026-12-06T02:12:01.416Z | 7.9 min |
| shard 8 | 2026-12-06T02:11:50.887Z | 8.7 min |
| shard 9 | 2026-12-06T02:12:26.822Z | 9.2 min |
| shard 10 | 2026-12-06T02:12:12.313Z | 7.7 min |
| shard 11 | 2026-12-06T02:12:54.325Z | 8.7 min |
| shard 12 | 2026-12-06T02:13:01.555Z | 10.4 min |
| shard 13 | 2026-12-06T02:12:23.267Z | 7.5 min |
| shard 14 | 2026-12-06T02:13:02.189Z | 9.1 min |
| shard 15 | 2026-12-06T02:15:41.480Z | 8.9 min |
| shard 16 | 2026-12-06T02:15:56.429Z | 8.5 min |
| repeat | 2026-12-06T02:16:35.618Z | 14.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-governance.spec.ts` | 106 | 13.3 min | shard 14, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.8 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.1 min | shard 3 |
| `admin-listings.spec.ts` | 82 | 7.6 min | webkit, shard 9 |
| `failure-crawl-admin-system.spec.ts` | 18 | 7.5 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 5 |
| `import-security.spec.ts` | 36 | 7.1 min | shard 12 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 8 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 6 |
| `admin-translations-console.spec.ts` | 46 | 5.8 min | shard 7 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 11 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 16 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 5.3 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 15 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 4.4 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 3 |
| `photo-pipeline.spec.ts` | 74 | 4.0 min | webkit, shard 13 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 8 |
| `screening-pipeline.spec.ts` | 174 | 3.9 min | shard 3, repeat |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 1 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 5 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 2 |
| `failure-crawl-public.spec.ts` | 28 | 3.3 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.2 min | shard 4 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 12 |
| `admin-monetisation.spec.ts` | 30 | 3.1 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 16 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 2 |
| `legal-certify.spec.ts` | 48 | 2.7 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 12 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 4 |
| `admin-countries.spec.ts` | 18 | 2.4 min | shard 9 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 5 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 9 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 8 |
| `one-line-slots-admin.spec.ts` | 10 | 1.6 min | shard 15 |
| `admin-guides.spec.ts` | 14 | 1.6 min | shard 16 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 12 |
| `admin-services.spec.ts` | 18 | 1.2 min | shard 6 |
| `admin-categories-images.spec.ts` | 4 | 1.2 min | webkit, shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 8 |
| `phone-frame.spec.ts` | 18 | 1.2 min | shard 15 |
| `press.spec.ts` | 22 | 1.1 min | shard 1 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 12 |
| `name-check-queue.spec.ts` | 6 | 0.9 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 4 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 2 |
| `settings.spec.ts` | 16 | 0.7 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 0.6 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 3 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 6 |
| `legal-doors.spec.ts` | 32 | 0.6 min | shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 3 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 16 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 11 |
| `shell-bands.spec.ts` | 14 | 0.3 min | shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 10 | 0.3 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 2 | 0.3 min | shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `i18n-bundle.spec.ts` | 2 | 0.1 min | shard 3 |
| `submenu-touch.spec.ts` | 6 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `submenu-look.spec.ts` | 2 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 277.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 79.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 67.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 64.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 61.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.6 s |

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47596614195-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 47596614195-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 35 (pool 4, fresh 31)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 47596614195-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 47596614195-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 58 (pool 3, fresh 55)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 55 user(s) owned by process 47596614195-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 2, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47596614195-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47596614195-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47596614195-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47596614195-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 47596614195-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47596614195-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47596614195-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47596614195-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 47596614195-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47596614195-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47596614195-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47596614195-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47596614195-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 159 (pool 2, fresh 157)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 158 user(s) owned by process 47596614195-local-repeat
[e2e:teardown] accounts signed in this run: 14 (pool 1, fresh 13)
[e2e:teardown] deleted 14 user(s) owned by process 47596614195-local-repeat
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).

## Server errors: shard 14

No `[ssr-error]` lines in the `shard 14` log (or no log was uploaded).

## Client errors: shard 14

No `[client-error]` lines in the `shard 14` log (or no log was uploaded).

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).

## smoke: no results file

smoke: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `door-guard` (outcome failure) — check-doors live FAIL: missing-line admin_start_translation_test(text) — browser-callable, no manifest line (live:170)

```text
Step door-guard: outcome failure
  check-doors self-test OK: 36 finding kinds fired on their planted fixtures, the clean pair fired nothing
  check-doors live FAIL: grant-without-caller admin_set_language_ai_approval(text,boolean) — a browser grant nothing in the tree calls by name (live:153)
  check-doors live FAIL: grant-without-caller admin_start_translation_test(text) — a browser grant nothing in the tree calls by name (live:170)
  check-doors live FAIL: line-without-door admin_list_entity_translations(text,text,text,integer,integer,jsonb) — no such function (manifest.txt:75)
  check-doors live FAIL: line-without-door admin_list_translations(text,text,boolean,text,integer,integer,boolean,text) — no such function (manifest.txt:83)
  check-doors live FAIL: missing-line admin_list_entity_translations(text,text,text,integer,integer,jsonb,text) — browser-callable, no manifest line (live:71)
  check-doors live FAIL: missing-line admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text) — browser-callable, no manifest line (live:79)
  check-doors live FAIL: missing-line admin_set_language_ai_approval(text,boolean) — browser-callable, no manifest line (live:153)
  check-doors live FAIL: missing-line admin_start_translation_test(text) — browser-callable, no manifest line (live:170)
```

```text
(no log tail was uploaded for this source)
```
