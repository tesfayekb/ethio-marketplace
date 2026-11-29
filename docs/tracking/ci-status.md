# CI Status (auto-generated — do not edit by hand)

- Commit: `f450a9ed07be22f2c211c8d53fc3e64d9b52bb40` (short `f450a9e`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-11-29T10:32:01Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46251683127
- Lanes: skipped — the code tree was proven by run 46250054274 (pull_request, lovable/next, head 5d1128a)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Hardcoded string scan (enforcing) | success |
| Gitleaks secrets scan | success |
| Scope (docs-only push, DEC-365) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Component tests | success |
| Import gate guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Migration linter (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Listing-write seam guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Build, typecheck, lint | success |
| Semgrep (enforcing on ERROR) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
