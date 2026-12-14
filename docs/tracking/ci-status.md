# CI Status (auto-generated — do not edit by hand)

- Commit: `5651e4550afbc7c67fcaf5151cc4b0f70553010a` (short `5651e45`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-14T09:25:02Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49251887099
- Lanes: skipped — the code tree was proven by run 49247432107 (pull_request, cursor/stage2-b16, head da6651f)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Migration linter (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Semgrep (enforcing on ERROR) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Component tests | success |
| Changed test files, each alone | success |
| Gitleaks secrets scan | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| Scope (docs-only push, DEC-365) | success |
| Listing-write seam guard (with self-test) | success |
| Build, typecheck, lint | success |
| Import gate guard (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
