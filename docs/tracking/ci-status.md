# CI Status (auto-generated — do not edit by hand)

- Commit: `de4b608840aa1e5b8701de083f15986b9668e90a` (short `de4b608`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T22:07:08Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51180337723
- Lanes: skipped — the code tree was proven by run 51176005555 (pull_request, lovable/next, head 38dffca)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Build, typecheck, lint | success |
| Lovable branch guard ran (INC-1460) | success |
| Scope (docs-only push, DEC-365) | success |
| Component tests | success |
| Semgrep (enforcing on ERROR) | success |
| Gitleaks secrets scan | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Changed test files, each alone | success |
| Migration linter (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Hardcoded string scan (enforcing) | success |
| Import gate guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Listing-write seam guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
