# CI Status (auto-generated — do not edit by hand)

- Commit: `0a1be9e91b32dbe7ab5750e072b21d6486e5464c` (short `0a1be9e`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T16:32:50Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52136242276
- Lanes: skipped — the code tree was proven by run 52133084056 (pull_request, lovable/next, head 2d0e609)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | success |
| Gitleaks secrets scan | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Import gate guard (with self-test) | success |
| Changed test files, each alone | success |
| Lovable branch guard ran (INC-1460) | success |
| Hardcoded string scan (enforcing) | success |
| Scope (docs-only push, DEC-365) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Migration linter (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| Build, typecheck, lint | success |
| Listing-write seam guard (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
