# CI Status (auto-generated — do not edit by hand)

- Commit: `1803a4db7902e9482d34d2c365b4e2ea4cc3cca0` (short `1803a4d`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-13T10:57:49Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49099669795
- Lanes: skipped — the code tree was proven by run 49097880004 (pull_request, cursor/stage2-b14, head c86337a)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Gitleaks secrets scan | success |
| Migration linter (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| Build, typecheck, lint | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Import gate guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Changed test files, each alone | success |
| Component tests | success |
| Hardcoded string scan (enforcing) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Semgrep (enforcing on ERROR) | success |
| E2E preflight (migration parity, staging) | success |
| Listing-write seam guard (with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | skipped |
