# CI Status (auto-generated — do not edit by hand)

- Commit: `0a8bf76c0d71c595e305cb8cc9f684f5ad674e4d` (short `0a8bf76`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-01T07:23:32Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46596228501
- Lanes: skipped — the code tree was proven by run 46592045778 (pull_request, cursor/bundle-c8, head 816d82a)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| i18n used-on map is fresh (U4i ②) | success |
| Build, typecheck, lint | success |
| Component tests | success |
| Semgrep (enforcing on ERROR) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Gitleaks secrets scan | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Hardcoded string scan (enforcing) | success |
| Scope (docs-only push, DEC-365) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Migration linter (with self-test) | success |
| Import gate guard (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Listing-write seam guard (with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
