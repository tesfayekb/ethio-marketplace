# CI Status (auto-generated — do not edit by hand)

- Commit: `b24a991444cd5b53750b6ca5be403180a2bdc595` (short `b24a991`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-25T10:55:50Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51772261613
- Lanes: skipped — the code tree was proven by run 51769483640 (pull_request, lovable/next, head c9b9619)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Changed test files, each alone | success |
| Scope (docs-only push, DEC-365) | success |
| Component tests | success |
| Build, typecheck, lint | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Lovable branch guard ran (INC-1460) | success |
| Migration linter (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Import gate guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| E2E preflight (migration parity, staging) | success |
| Listing-write seam guard (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| Hardcoded string scan (enforcing) | success |
| Gitleaks secrets scan | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
