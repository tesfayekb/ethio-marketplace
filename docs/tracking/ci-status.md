# CI Status (auto-generated — do not edit by hand)

- Commit: `0efc304758ba4945d61696a1596a1e15ce566844` (short `0efc304`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-01T04:01:31Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46570474301
- Lanes: skipped — the code tree was proven by run 46562595790 (pull_request, cursor/bundle-c6, head 37cd536)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Migration linter (with self-test) | success |
| Component tests | success |
| Semgrep (enforcing on ERROR) | success |
| Import gate guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Build, typecheck, lint | success |
| Gitleaks secrets scan | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| E2E preflight (migration parity, staging) | success |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
