# CI Status (auto-generated — do not edit by hand)

- Commit: `8c5ea52adaf1bc5cacfcb98ab14b2fb579db77b2` (short `8c5ea52`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-10T14:41:35Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48567415678
- Lanes: skipped — the code tree was proven by run 48563215496 (pull_request, cursor/stage2-b7, head 419dadb)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Semgrep (enforcing on ERROR) | success |
| Component tests | success |
| Build, typecheck, lint | success |
| E2E preflight (migration parity, staging) | success |
| Import gate guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Lovable branch guard ran (INC-1460) | success |
| Gitleaks secrets scan | success |
| Scope (docs-only push, DEC-365) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Migration linter (with self-test) | success |
| Changed test files, each alone | success |
| i18n used-on map is fresh (U4i ②) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | skipped |
