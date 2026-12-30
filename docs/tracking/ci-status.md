# CI Status (auto-generated — do not edit by hand)

- Commit: `861b6da381a4097432c697b526acb721e371b89d` (short `861b6da`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T10:58:17Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52732842775
- Lanes: skipped — the code tree was proven by run 52729080858 (pull_request, lovable/next, head 9c1798e)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Lovable branch guard ran (INC-1460) | success |
| Build, typecheck, lint | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Gitleaks secrets scan | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Component tests | success |
| Listing-write seam guard (with self-test) | success |
| Import gate guard (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Migration linter (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Changed test files, each alone | success |
| Hardcoded string scan (enforcing) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
