# CI Status (auto-generated — do not edit by hand)

- Commit: `8bff68dd747a82c39528c5d19026a936dd06eb1a` (short `8bff68d`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-01T05:18:50Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46580933625
- Lanes: skipped — the code tree was proven by run 46576666797 (pull_request, cursor/bundle-c7, head 8412d24)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| i18n used-on map is fresh (U4i ②) | success |
| Scope (docs-only push, DEC-365) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Hardcoded string scan (enforcing) | success |
| Import gate guard (with self-test) | success |
| Migration linter (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| Dependency vulnerability audit (enforcing on high/critical) | failure |
| Build, typecheck, lint | success |
| Gitleaks secrets scan | success |
| Component tests | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Listing-write seam guard (with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | skipped |
