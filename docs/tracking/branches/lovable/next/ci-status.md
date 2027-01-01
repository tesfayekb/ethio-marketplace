# CI Status (auto-generated — do not edit by hand)

- Commit: `5c2ac67b32f992db54515a5e2d147fb70ddb9cd6` (short `5c2ac67`)
- Conclusion: **FAILURE**
- Completed (UTC): 2027-01-01T20:53:51Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53196228019
- Lanes: skipped — the code tree was proven by run 53190558560 (pull_request, lovable/next, head e91604f)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Lovable branch guard ran (INC-1460) | failure |
| Component tests | success |
| Changed test files, each alone | success |
| Build, typecheck, lint | success |
| Migration linter (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| E2E preflight (migration parity, staging) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Red law: no third push after two reds (INC-1681) | success |
| Scope (docs-only push, DEC-365) | success |
| Import gate guard (with self-test) | success |
| Gitleaks secrets scan | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Listing-write seam guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | skipped |
