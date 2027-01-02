# CI Status (auto-generated — do not edit by hand)

- Commit: `7a3a2cb6127c9d584a90576e68cb14af94de3098` (short `7a3a2cb`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-02T09:02:58Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53274325947
- Lanes: skipped — the code tree was proven by run 53272132541 (pull_request, lovable/next, head a8d6ca0)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Lovable branch guard ran (INC-1460) | success |
| Gitleaks secrets scan | success |
| Migration linter (with self-test) | success |
| Build, typecheck, lint | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Semgrep (enforcing on ERROR) | success |
| Changed test files, each alone | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Hardcoded string scan (enforcing) | success |
| Listing-write seam guard (with self-test) | success |
| Component tests | success |
| Import gate guard (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
