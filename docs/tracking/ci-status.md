# CI Status (auto-generated — do not edit by hand)

- Commit: `3ca00e4c5e826e49da78443eb48e94654a447437` (short `3ca00e4`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T18:17:48Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53177574502
- Lanes: skipped — the code tree was proven by run 53174948871 (pull_request, lovable/next, head 0be5214)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Migration linter (with self-test) | success |
| Import gate guard (with self-test) | success |
| Gitleaks secrets scan | success |
| Build, typecheck, lint | success |
| Changed test files, each alone | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Listing-write seam guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Component tests | success |
| Lovable branch guard ran (INC-1460) | success |
| E2E preflight (migration parity, staging) | success |
| Semgrep (enforcing on ERROR) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
