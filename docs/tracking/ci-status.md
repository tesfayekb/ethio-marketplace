# CI Status (auto-generated — do not edit by hand)

- Commit: `f201fd6fd6f747e63f14f31f2507bc1c2cec8f22` (short `f201fd6`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T23:21:06Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53213923641
- Lanes: skipped — the code tree was proven by run 53210875207 (pull_request, lovable/next, head 3526ac7)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Migration linter (with self-test) | success |
| Gitleaks secrets scan | success |
| Changed test files, each alone | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Build, typecheck, lint | success |
| Scope (docs-only push, DEC-365) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Hardcoded string scan (enforcing) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Listing-write seam guard (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Semgrep (enforcing on ERROR) | success |
| Lovable branch guard ran (INC-1460) | success |
| Component tests | success |
| Import gate guard (with self-test) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
