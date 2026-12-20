# CI Status (auto-generated — do not edit by hand)

- Commit: `ad4d9eff98f4a575879f3ba7deb1cbcb0c8bddec` (short `ad4d9ef`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-20T18:17:36Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50659965288
- Lanes: skipped — the code tree was proven by run 50656317847 (pull_request, lovable/next, head 3f5f7e4)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Build, typecheck, lint | success |
| Component tests | success |
| Semgrep (enforcing on ERROR) | success |
| Gitleaks secrets scan | success |
| Lovable branch guard ran (INC-1460) | success |
| Changed test files, each alone | success |
| Hardcoded string scan (enforcing) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Listing-write seam guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Migration linter (with self-test) | success |
| Import gate guard (with self-test) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Scope (docs-only push, DEC-365) | success |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
