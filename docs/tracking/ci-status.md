# CI Status (auto-generated — do not edit by hand)

- Commit: `529c0a3126ebcadf0a39297eb7b2c0ce69d79133` (short `529c0a3`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-28T09:30:12Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52264690621
- Lanes: skipped — the code tree was proven by run 52260863232 (pull_request, lovable/next, head 5b8d05c)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Lovable branch guard ran (INC-1460) | success |
| Gitleaks secrets scan | success |
| Component tests | success |
| Import gate guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Changed test files, each alone | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Build, typecheck, lint | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Semgrep (enforcing on ERROR) | success |
| E2E preflight (migration parity, staging) | success |
| Migration linter (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Listing-write seam guard (with self-test) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
