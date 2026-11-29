# CI Status (auto-generated — do not edit by hand)

- Commit: `2aa63b581aa9b093044172d1e39c270714b5ba0b` (short `2aa63b5`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-11-29T16:22:54Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46282311466
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | failure |
| i18n used-on map is fresh (U4i ②) | success |
| Scope (docs-only push, DEC-365) | success |
| Build, typecheck, lint | failure |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Migration linter (with self-test) | success |
| Gitleaks secrets scan | success |
| Import gate guard (with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Semgrep (enforcing on ERROR) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| E2E preflight (migration parity, staging) | failure |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
