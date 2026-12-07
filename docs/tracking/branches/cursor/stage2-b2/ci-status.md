# CI Status (auto-generated — do not edit by hand)

- Commit: `b9242e67bf3d2faa4f5a5566e8521c73eef39542` (short `b9242e6`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-07T00:02:13Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47718779544
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Migration linter (with self-test) | success |
| Changed test files, each alone | success |
| Semgrep (enforcing on ERROR) | success |
| Lovable branch guard ran (INC-1460) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Component tests | failure |
| i18n used-on map is fresh (U4i ②) | success |
| Build, typecheck, lint | failure |
| Gitleaks secrets scan | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Hardcoded string scan (enforcing) | success |
| Import gate guard (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Listing-write seam guard (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
