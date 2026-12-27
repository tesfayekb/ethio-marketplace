# CI Status (auto-generated — do not edit by hand)

- Commit: `bbea5f558678a1becb82814fa89dbb6695d4563c` (short `bbea5f5`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T12:31:57Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52106941229
- Lanes: skipped — the code tree was proven by run 52103318202 (pull_request, cursor/stage3-x4, head da8976f)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Build, typecheck, lint | success |
| Changed test files, each alone | success |
| Component tests | success |
| Import gate guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| Gitleaks secrets scan | success |
| Scope (docs-only push, DEC-365) | success |
| E2E preflight (migration parity, staging) | success |
| Listing-write seam guard (with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| Hardcoded string scan (enforcing) | success |
| Migration linter (with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
