# CI Status (auto-generated — do not edit by hand)

- Commit: `9c4ad7f92b6077a16a61e164c8782dbca5e6a148` (short `9c4ad7f`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-26T19:53:10Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51998848733
- Lanes: skipped — the code tree was proven by run 51996494612 (pull_request, lovable/next, head 116c953)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Lovable branch guard ran (INC-1460) | success |
| Semgrep (enforcing on ERROR) | success |
| Scope (docs-only push, DEC-365) | success |
| Component tests | success |
| Build, typecheck, lint | success |
| Changed test files, each alone | success |
| Hardcoded string scan (enforcing) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Import gate guard (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Gitleaks secrets scan | success |
| Listing-write seam guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Migration linter (with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
