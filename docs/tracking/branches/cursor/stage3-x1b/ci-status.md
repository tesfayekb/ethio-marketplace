# CI Status (auto-generated — do not edit by hand)

- Commit: `e6a2a2aa38d35004f69bf94bdb530368651fb320` (short `e6a2a2a`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T13:05:53Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51055882592
- Lanes: skipped — the code tree was proven by run 51051207766 (pull_request, cursor/stage3-x1b, head 6d36d5a)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | success |
| Build, typecheck, lint | success |
| Semgrep (enforcing on ERROR) | success |
| Hardcoded string scan (enforcing) | success |
| E2E preflight (migration parity, staging) | success |
| E2E lanes | skipped (proven tree) |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Gitleaks secrets scan | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Changed test files, each alone | success |
| Lovable branch guard ran (INC-1460) | success |
| Migration linter (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Import gate guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Red law: no third push after two reds (INC-1681) | success |
| Listing-write seam guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Promote to main (fast-forward on green) | skipped |
