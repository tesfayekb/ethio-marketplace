# CI Status (auto-generated — do not edit by hand)

- Commit: `744aacc9c32bf7e2d9dd75fa1d7ff63a24500d1a` (short `744aacc`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-24T18:00:54Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51637282999
- Lanes: skipped — the code tree was proven by run 51631698464 (pull_request, lovable/next, head ec93529)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Gitleaks secrets scan | success |
| Changed test files, each alone | success |
| Build, typecheck, lint | success |
| Semgrep (enforcing on ERROR) | success |
| Lovable branch guard ran (INC-1460) | success |
| Hardcoded string scan (enforcing) | success |
| Migration linter (with self-test) | success |
| Listing-write seam guard (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Component tests | success |
| E2E preflight (migration parity, staging) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Import gate guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
