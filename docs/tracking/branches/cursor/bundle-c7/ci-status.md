# CI Status (auto-generated — do not edit by hand)

- Commit: `b7ad13dbc9f84d60c2f9637035690666e9ae7890` (short `b7ad13d`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-01T05:08:45Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46579197976
- Lanes: skipped — the code tree was proven by run 46576666797 (pull_request, cursor/bundle-c7, head 8412d24)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Gitleaks secrets scan | success |
| Semgrep (enforcing on ERROR) | success |
| Build, typecheck, lint | success |
| Migration linter (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | failure |
| Component tests | success |
| Listing-write seam guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Scope (docs-only push, DEC-365) | success |
| E2E preflight (migration parity, staging) | success |
| Import gate guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | skipped |
