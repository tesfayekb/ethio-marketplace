# CI Status (auto-generated — do not edit by hand)

- Commit: `1db4c08b9be7eba16db19a7f7bcf5e7bcfdadd69` (short `1db4c08`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T11:15:36Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51040158084
- Lanes: skipped — the code tree was proven by run 51018950273 (pull_request, lovable/next, head b9e07e7)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Lovable branch guard ran (INC-1460) | success |
| Build, typecheck, lint | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Gitleaks secrets scan | success |
| Component tests | success |
| Semgrep (enforcing on ERROR) | success |
| E2E preflight (migration parity, staging) | success |
| Import gate guard (with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Changed test files, each alone | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Hardcoded string scan (enforcing) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Migration linter (with self-test) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
