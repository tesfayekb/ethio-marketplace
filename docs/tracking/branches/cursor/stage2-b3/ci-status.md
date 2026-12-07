# CI Status (auto-generated — do not edit by hand)

- Commit: `6f91eb09f8a1fabb889379f69bac71af4c6b97f8` (short `6f91eb0`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-07T09:18:03Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47786108950
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Gitleaks secrets scan | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Build, typecheck, lint | success |
| Hardcoded string scan (enforcing) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Component tests | success |
| Changed test files, each alone | success |
| i18n used-on map is fresh (U4i ②) | success |
| Migration linter (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| E2E preflight (migration parity, staging) | failure |
| Import gate guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Listing-write seam guard (with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| Semgrep (enforcing on ERROR) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
