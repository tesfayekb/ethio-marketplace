# CI Status (auto-generated — do not edit by hand)

- Commit: `7fe6324e88a8fd0cf2e8ed9c4e710d821fa183e4` (short `7fe6324`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-01T01:26:58Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46552156847
- Lanes: skipped — the code tree was proven by run 46543500114 (pull_request, lovable/next, head 076c797)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Gitleaks secrets scan | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Component tests | success |
| Build, typecheck, lint | success |
| Import gate guard (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| i18n used-on map is fresh (U4i ②) | success |
| E2E preflight (migration parity, staging) | success |
| Migration linter (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Listing-write seam guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
