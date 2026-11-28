# CI Status (auto-generated — do not edit by hand)

- Commit: `3b3642a6888f7601aba7448dfa6db777c135d6f2` (short `3b3642a`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-11-28T23:51:04Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46202811948
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| i18n used-on map is fresh (U4i ②) | success |
| Gitleaks secrets scan | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Migration linter (with self-test) | success |
| Build, typecheck, lint | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Import gate guard (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| Hardcoded string scan (enforcing) | success |
| Scope (docs-only push, DEC-365) | success |
| E2E preflight (migration parity, staging) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Listing-write seam guard (with self-test) | success |
| Component tests | failure |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped |
| E2E lanes | skipped |
| Promote to main (fast-forward on green) | skipped |
