# CI Status (auto-generated — do not edit by hand)

- Commit: `99da02fa02e13e870c4e8b9c4f5bae568481a28c` (short `99da02f`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-31T06:27:12Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52914364715
- Lanes: skipped — the code tree was proven by run 52907635199 (pull_request, cursor/audit-ws, head 683a7d8)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | success |
| Build, typecheck, lint | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Changed test files, each alone | success |
| Hardcoded string scan (enforcing) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Gitleaks secrets scan | success |
| Lovable branch guard ran (INC-1460) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Migration linter (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| E2E preflight (migration parity, staging) | success |
| Listing-write seam guard (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| Import gate guard (with self-test) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
