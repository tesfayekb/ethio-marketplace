# CI Status (auto-generated — do not edit by hand)

- Commit: `7f5ee8dc280576693273d892b3d8376fa20f4a12` (short `7f5ee8d`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T17:38:44Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51122495172
- Lanes: skipped — the code tree was proven by run 51118100539 (pull_request, lovable/next, head 080d4d9)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Build, typecheck, lint | success |
| Changed test files, each alone | success |
| Semgrep (enforcing on ERROR) | success |
| E2E preflight (migration parity, staging) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Component tests | success |
| Listing-write seam guard (with self-test) | success |
| Migration linter (with self-test) | success |
| Import gate guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Gitleaks secrets scan | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
