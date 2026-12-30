# CI Status (auto-generated — do not edit by hand)

- Commit: `e1aa213ef7d407bb94f669d3572dd11852271334` (short `e1aa213`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T17:21:52Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52798149815
- Lanes: skipped — the code tree was proven by run 52789726431 (pull_request, cursor/judges-net, head 24977c2)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Lovable branch guard ran (INC-1460) | success |
| Changed test files, each alone | success |
| Gitleaks secrets scan | success |
| Scope (docs-only push, DEC-365) | success |
| Build, typecheck, lint | success |
| Component tests | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| E2E preflight (migration parity, staging) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Migration linter (with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Import gate guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Hardcoded string scan (enforcing) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
