# CI Status (auto-generated — do not edit by hand)

- Commit: `58bcadfa42c79366a30b5dc2948c9bab5587a241` (short `58bcadf`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-26T04:55:22Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51898473421
- Lanes: skipped — the code tree was proven by run 51895780186 (pull_request, lovable/next, head 03bbeb5)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | success |
| i18n used-on map is fresh (U4i ②) | success |
| Semgrep (enforcing on ERROR) | success |
| Hardcoded string scan (enforcing) | success |
| Listing-write seam guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| E2E preflight (migration parity, staging) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Migration linter (with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| Build, typecheck, lint | success |
| Import gate guard (with self-test) | success |
| Gitleaks secrets scan | success |
| Changed test files, each alone | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
