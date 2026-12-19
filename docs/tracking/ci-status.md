# CI Status (auto-generated — do not edit by hand)

- Commit: `e0c44b777b0a2701c0666b50201506b57e922f24` (short `e0c44b7`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-19T12:44:49Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50487577762
- Lanes: skipped — the code tree was proven by run 50483057327 (pull_request, cursor/stage3-b2, head 256e4c7)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Gitleaks secrets scan | success |
| Component tests | success |
| E2E preflight (migration parity, staging) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Changed test files, each alone | success |
| Semgrep (enforcing on ERROR) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Hardcoded string scan (enforcing) | success |
| Lovable branch guard ran (INC-1460) | success |
| Migration linter (with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Build, typecheck, lint | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Import gate guard (with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
