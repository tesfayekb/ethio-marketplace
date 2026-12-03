# CI Status (auto-generated — do not edit by hand)

- Commit: `ca5890ccafcdfdc98b043252e358bb347eb93899` (short `ca5890c`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-03T15:46:28Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47139685129
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Gitleaks secrets scan | success |
| Hardcoded string scan (enforcing) | success |
| Component tests | failure |
| Scope (docs-only push, DEC-365) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Semgrep (enforcing on ERROR) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Build, typecheck, lint | failure |
| Import gate guard (with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| E2E preflight (migration parity, staging) | failure |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| Migration linter (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| E2E (Playwright, ethio-staging) | success |
| Promote to main (fast-forward on green) | skipped |
