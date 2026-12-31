# CI Status (auto-generated — do not edit by hand)

- Commit: `61876f15ffb04afeb19435e247005f68c143ef64` (short `61876f1`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-31T02:21:48Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52883526622
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Build, typecheck, lint | success |
| Changed test files, each alone | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Hardcoded string scan (enforcing) | success |
| Semgrep (enforcing on ERROR) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | failure |
| Red law: no third push after two reds (INC-1681) | success |
| E2E preflight (migration parity, staging) | success |
| Lovable branch guard ran (INC-1460) | success |
| Component tests | success |
| Gitleaks secrets scan | success |
| Migration linter (with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Import gate guard (with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped |
| First-paint bundle budget (gzipped ceiling) | skipped |
| Promote to main (fast-forward on green) | skipped |
