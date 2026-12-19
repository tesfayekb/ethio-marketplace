# CI Status (auto-generated — do not edit by hand)

- Commit: `149e873d0c6f3d4b8f80b2228604958273ed1caf` (short `149e873`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-19T16:53:26Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50512257426
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Changed test files, each alone | success |
| Semgrep (enforcing on ERROR) | success |
| Build, typecheck, lint | success |
| E2E preflight (migration parity, staging) | failure |
| Migration linter (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Listing-write seam guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Import gate guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Scope (docs-only push, DEC-365) | success |
| Lovable branch guard ran (INC-1460) | success |
| Gitleaks secrets scan | success |
| Component tests | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
