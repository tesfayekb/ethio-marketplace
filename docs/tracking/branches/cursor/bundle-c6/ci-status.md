# CI Status (auto-generated — do not edit by hand)

- Commit: `fc0a1074aa98788d9041905ea54ee3e36000128d` (short `fc0a107`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-01T03:19:18Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46565876939
- Lanes: skipped — the code tree was proven by run 46562595790 (pull_request, cursor/bundle-c6, head 37cd536)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Build, typecheck, lint | success |
| Scope (docs-only push, DEC-365) | success |
| Migration linter (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Gitleaks secrets scan | success |
| Import gate guard (with self-test) | success |
| Component tests | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Listing-write seam guard (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| i18n used-on map is fresh (U4i ②) | success |
| E2E preflight (migration parity, staging) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | skipped |
