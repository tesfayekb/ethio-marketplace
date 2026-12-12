# CI Status (auto-generated — do not edit by hand)

- Commit: `f5bf78fed949c63055e1a994cf04dc1fc96f19bd` (short `f5bf78f`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-12T20:57:47Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49023952652
- Lanes: skipped: draft pull request

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Gitleaks secrets scan | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Migration linter (with self-test) | success |
| Import gate guard (with self-test) | success |
| Component tests | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Build, typecheck, lint | success |
| Listing-write seam guard (with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Semgrep (enforcing on ERROR) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Hardcoded string scan (enforcing) | success |
| Changed test files, each alone | success |
| E2E preflight (migration parity, staging) | failure |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped |
| E2E lanes | skipped |
| Promote to main (fast-forward on green) | skipped |
