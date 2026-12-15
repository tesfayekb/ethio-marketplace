# CI Status (auto-generated — do not edit by hand)

- Commit: `5efb98725987608ed9e2dab2c073a6dac25af721` (short `5efb987`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-15T12:07:26Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49533131324
- Lanes: skipped — the code tree was proven by run 49529676546 (pull_request, cursor/stage3-a1, head 9f6aad5)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Gitleaks secrets scan | success |
| Changed test files, each alone | success |
| Component tests | success |
| Build, typecheck, lint | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| Scope (docs-only push, DEC-365) | success |
| Migration linter (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Import gate guard (with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| E2E preflight (migration parity, staging) | success |
| i18n used-on map is fresh (U4i ②) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | skipped |
