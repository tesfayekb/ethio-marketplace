# CI Status (auto-generated — do not edit by hand)

- Commit: `a52431a2c5183fd3870758b94c136fbdf9912940` (short `a52431a`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-24T12:28:09Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51583449317
- Lanes: skipped — the code tree was proven by run 51560562547 (pull_request, lovable/next, head b7df262)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Migration linter (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Changed test files, each alone | success |
| Component tests | success |
| Hardcoded string scan (enforcing) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Import gate guard (with self-test) | success |
| Gitleaks secrets scan | success |
| Lovable branch guard ran (INC-1460) | success |
| Listing-write seam guard (with self-test) | success |
| Build, typecheck, lint | success |
| E2E preflight (migration parity, staging) | success |
| Semgrep (enforcing on ERROR) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
