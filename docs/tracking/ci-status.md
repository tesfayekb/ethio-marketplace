# CI Status (auto-generated — do not edit by hand)

- Commit: `4011f3961fea053c44bcfcbb827e975fdcbce278` (short `4011f39`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T05:09:22Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50976523865
- Lanes: skipped — the code tree was proven by run 50971750523 (pull_request, cursor/audit-parse5, head e977496)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Lovable branch guard ran (INC-1460) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Component tests | success |
| Gitleaks secrets scan | success |
| Changed test files, each alone | success |
| Build, typecheck, lint | success |
| Scope (docs-only push, DEC-365) | success |
| Hardcoded string scan (enforcing) | success |
| Migration linter (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Semgrep (enforcing on ERROR) | success |
| Import gate guard (with self-test) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
