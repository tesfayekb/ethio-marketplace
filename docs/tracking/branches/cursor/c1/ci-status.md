# CI Status (auto-generated — do not edit by hand)

- Commit: `0b1207d4ec4a9e91a29227ef7635f18c635c7fb6` (short `0b1207d`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-09T06:03:41Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48238893125
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | success |
| Gitleaks secrets scan | success |
| Scope (docs-only push, DEC-365) | success |
| Hardcoded string scan (enforcing) | success |
| Import gate guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Migration linter (with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Changed test files, each alone | success |
| Build, typecheck, lint | failure |
| Semgrep (enforcing on ERROR) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| E2E preflight (migration parity, staging) | failure |
| i18n used-on map is fresh (U4i ②) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
