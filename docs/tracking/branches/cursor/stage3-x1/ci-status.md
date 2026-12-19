# CI Status (auto-generated — do not edit by hand)

- Commit: `b6857f69b7ea9e3e25dd593e4b33feebe24531bd` (short `b6857f6`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-19T18:10:22Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50520247302
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Gitleaks secrets scan | success |
| Hardcoded string scan (enforcing) | success |
| Changed test files, each alone | success |
| Semgrep (enforcing on ERROR) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Component tests | success |
| Migration linter (with self-test) | success |
| Import gate guard (with self-test) | success |
| Build, typecheck, lint | success |
| Lovable branch guard ran (INC-1460) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| E2E preflight (migration parity, staging) | failure |
| Listing-write seam guard (with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
