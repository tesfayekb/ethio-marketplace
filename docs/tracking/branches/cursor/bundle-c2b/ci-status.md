# CI Status (auto-generated — do not edit by hand)

- Commit: `cf78b62c7602e6149d7cba3854da9f213405e986` (short `cf78b62`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-11-30T01:23:36Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46333079267
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Build, typecheck, lint | success |
| E2E preflight (migration parity, staging) | failure |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Gitleaks secrets scan | success |
| i18n used-on map is fresh (U4i ②) | success |
| Migration linter (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Component tests | success |
| Import gate guard (with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
