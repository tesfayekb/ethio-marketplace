# CI Status (auto-generated — do not edit by hand)

- Commit: `db1a1b0bf31673d8909c6f93cfe151b6cd18c2ec` (short `db1a1b0`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-11-30T16:53:33Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46464340274
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Build, typecheck, lint | success |
| Gitleaks secrets scan | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Migration linter (with self-test) | success |
| E2E preflight (migration parity, staging) | failure |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Component tests | success |
| Semgrep (enforcing on ERROR) | success |
| Hardcoded string scan (enforcing) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Listing-write seam guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Import gate guard (with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
