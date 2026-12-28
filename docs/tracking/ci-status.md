# CI Status (auto-generated — do not edit by hand)

- Commit: `7d819786deb35c329d6d240c8db707e44c00ea41` (short `7d81978`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-28T11:56:23Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52288158313
- Lanes: skipped — the code tree was proven by run 52284200928 (pull_request, cursor/wider-market-core, head 26fd17d)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | success |
| Gitleaks secrets scan | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Build, typecheck, lint | success |
| Hardcoded string scan (enforcing) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Listing-write seam guard (with self-test) | success |
| Changed test files, each alone | success |
| Scope (docs-only push, DEC-365) | success |
| Migration linter (with self-test) | success |
| Import gate guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Lovable branch guard ran (INC-1460) | success |
| Semgrep (enforcing on ERROR) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
