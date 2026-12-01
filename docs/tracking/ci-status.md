# CI Status (auto-generated — do not edit by hand)

- Commit: `e2fe414e399974bc9e9a2c44ef77888239659a98` (short `e2fe414`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-01T09:29:50Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46615462417
- Lanes: skipped — the code tree was proven by run 46603831207 (pull_request, cursor/bundle-c9, head 6463518)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | success |
| Scope (docs-only push, DEC-365) | success |
| Semgrep (enforcing on ERROR) | success |
| Hardcoded string scan (enforcing) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Migration linter (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Build, typecheck, lint | success |
| i18n used-on map is fresh (U4i ②) | success |
| Gitleaks secrets scan | success |
| Import gate guard (with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| E2E preflight (migration parity, staging) | success |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
