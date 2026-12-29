# CI Status (auto-generated — do not edit by hand)

- Commit: `ee683453135f801fd1e2b02aa8e0cd60720dad1b` (short `ee68345`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-29T21:45:56Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52618687205
- Lanes: skipped — the code tree was proven by run 52580005990 (pull_request, lovable/next, head 9411f4d)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Build, typecheck, lint | success |
| Changed test files, each alone | success |
| Component tests | success |
| Migration linter (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Gitleaks secrets scan | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Lovable branch guard ran (INC-1460) | success |
| Semgrep (enforcing on ERROR) | success |
| Scope (docs-only push, DEC-365) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Import gate guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Listing-write seam guard (with self-test) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
