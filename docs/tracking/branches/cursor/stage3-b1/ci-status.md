# CI Status (auto-generated — do not edit by hand)

- Commit: `8bdc9aca7ada65f001acfee89f29c82ae957c83b` (short `8bdc9ac`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-18T07:47:35Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50249013030
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | success |
| Build, typecheck, lint | success |
| Scope (docs-only push, DEC-365) | success |
| Import gate guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Lovable branch guard ran (INC-1460) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Hardcoded string scan (enforcing) | success |
| E2E preflight (migration parity, staging) | failure |
| Gitleaks secrets scan | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Changed test files, each alone | success |
| Listing-write seam guard (with self-test) | success |
| Migration linter (with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
