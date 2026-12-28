# CI Status (auto-generated — do not edit by hand)

- Commit: `3906eedee718eb93d85f8da89f5a95a35f16a83d` (short `3906eed`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-28T05:46:03Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52232629731
- Lanes: skipped — the code tree was proven by run 52228301121 (pull_request, lovable/next, head 73e9f77)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Changed test files, each alone | success |
| E2E preflight (migration parity, staging) | success |
| Migration linter (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Lovable branch guard ran (INC-1460) | success |
| Semgrep (enforcing on ERROR) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Hardcoded string scan (enforcing) | success |
| Component tests | success |
| Gitleaks secrets scan | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Listing-write seam guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Import gate guard (with self-test) | success |
| Build, typecheck, lint | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
