# CI Status (auto-generated — do not edit by hand)

- Commit: `a3eee6bcd48f6c5b8d73cd75ae71db5e3b283d35` (short `a3eee6b`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-02T08:57:06Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46844610332
- Lanes: skipped — the code tree was proven by run 46836596989 (pull_request, lovable/next, head 7f7a360)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Build, typecheck, lint | success |
| Import gate guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Gitleaks secrets scan | success |
| Scope (docs-only push, DEC-365) | success |
| Listing-write seam guard (with self-test) | success |
| Migration linter (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Component tests | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Semgrep (enforcing on ERROR) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
