# CI Status (auto-generated — do not edit by hand)

- Commit: `3a0d79ccb7a202c11baa412846d7e2d413b9c7cd` (short `3a0d79c`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-05T10:45:59Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47510242718
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Build, typecheck, lint | failure |
| Gitleaks secrets scan | success |
| Hardcoded string scan (enforcing) | success |
| Semgrep (enforcing on ERROR) | success |
| Component tests | failure |
| Import gate guard (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Lovable branch guard ran (INC-1460) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Changed test files, each alone | success |
| E2E preflight (migration parity, staging) | success |
| Listing-write seam guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Migration linter (with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
