# CI Status (auto-generated — do not edit by hand)

- Commit: `015a44286d3a3093301ece448e531af21455703a` (short `015a442`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-01T22:36:32Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46759044124
- Lanes: skipped — the code tree was proven by run 46687216518 (pull_request, lovable/next, head 5db3a0c)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Migration linter (with self-test) | success |
| Gitleaks secrets scan | success |
| Import gate guard (with self-test) | success |
| Component tests | success |
| Listing-write seam guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Build, typecheck, lint | success |
| E2E preflight (migration parity, staging) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Hardcoded string scan (enforcing) | success |
| Scope (docs-only push, DEC-365) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | failure |
| Semgrep (enforcing on ERROR) | success |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | skipped |
