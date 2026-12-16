# CI Status (auto-generated — do not edit by hand)

- Commit: `65a4d4e040a23f154daa788389d1d05792a31cf4` (short `65a4d4e`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-16T04:01:56Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49713238304
- Lanes: skipped — the code tree was proven by run 49710447244 (pull_request, cursor/stage3-a1, head 6f93146)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Lovable branch guard ran (INC-1460) | success |
| Gitleaks secrets scan | success |
| Build, typecheck, lint | success |
| Scope (docs-only push, DEC-365) | success |
| Hardcoded string scan (enforcing) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Component tests | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Changed test files, each alone | success |
| i18n used-on map is fresh (U4i ②) | success |
| Import gate guard (with self-test) | success |
| Migration linter (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Semgrep (enforcing on ERROR) | success |
| Listing-write seam guard (with self-test) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
