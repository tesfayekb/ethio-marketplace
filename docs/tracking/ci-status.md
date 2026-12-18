# CI Status (auto-generated — do not edit by hand)

- Commit: `8ab1797c3971fa3f921f47636f5990bf11cdee6f` (short `8ab1797`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-18T08:44:45Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50257434169
- Lanes: skipped — the code tree was proven by run 50248929184 (pull_request, lovable/next, head f488c82)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Lovable branch guard ran (INC-1460) | success |
| Scope (docs-only push, DEC-365) | success |
| Gitleaks secrets scan | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Component tests | success |
| Build, typecheck, lint | success |
| Listing-write seam guard (with self-test) | success |
| Changed test files, each alone | success |
| Migration linter (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Hardcoded string scan (enforcing) | success |
| Import gate guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Semgrep (enforcing on ERROR) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
