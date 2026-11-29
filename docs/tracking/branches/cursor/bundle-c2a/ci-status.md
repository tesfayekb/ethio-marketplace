# CI Status (auto-generated — do not edit by hand)

- Commit: `4f4a3438f297f5e00da2b990949d6a6d0d29daf6` (short `4f4a343`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-11-29T09:24:01Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46245980582
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Migration linter (with self-test) | success |
| E2E preflight (migration parity, staging) | failure |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Scope (docs-only push, DEC-365) | success |
| Component tests | failure |
| Build, typecheck, lint | failure |
| i18n used-on map is fresh (U4i ②) | success |
| Gitleaks secrets scan | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Hardcoded string scan (enforcing) | success |
| Listing-write seam guard (with self-test) | success |
| Import gate guard (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
