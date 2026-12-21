# CI Status (auto-generated — do not edit by hand)

- Commit: `7880c7db221797bed219d3ed47e2b04fc93b59ad` (short `7880c7d`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-21T00:38:21Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50700132765
- Lanes: skipped — the code tree was proven by run 50697458360 (pull_request, cursor/stage2-1642, head a11f1cb)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Build, typecheck, lint | success |
| i18n used-on map is fresh (U4i ②) | success |
| Gitleaks secrets scan | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| Changed test files, each alone | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Component tests | success |
| Semgrep (enforcing on ERROR) | success |
| Listing-write seam guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Import gate guard (with self-test) | success |
| Migration linter (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | skipped |
