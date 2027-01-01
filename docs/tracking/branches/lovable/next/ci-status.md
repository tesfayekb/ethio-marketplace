# CI Status (auto-generated — do not edit by hand)

- Commit: `f61bd084b827a581e58480d40ac429a71aff6820` (short `f61bd08`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T20:31:41Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53194134935
- Lanes: skipped — the code tree was proven by run 53190558560 (pull_request, lovable/next, head e91604f)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| i18n used-on map is fresh (U4i ②) | success |
| Scope (docs-only push, DEC-365) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Import gate guard (with self-test) | success |
| Component tests | success |
| Red law: no third push after two reds (INC-1681) | success |
| Build, typecheck, lint | success |
| Gitleaks secrets scan | success |
| Changed test files, each alone | success |
| Lovable branch guard ran (INC-1460) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Hardcoded string scan (enforcing) | success |
| Listing-write seam guard (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Migration linter (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | skipped |
