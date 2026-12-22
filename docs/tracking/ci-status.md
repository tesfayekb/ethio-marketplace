# CI Status (auto-generated — do not edit by hand)

- Commit: `a4c35bec30fd777d46054c29b71942e548e2362c` (short `a4c35be`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T12:57:04Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51059155787
- Lanes: skipped — the code tree was proven by run 51054233024 (pull_request, lovable/next, head 7d37fd4)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Build, typecheck, lint | success |
| Lovable branch guard ran (INC-1460) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Import gate guard (with self-test) | success |
| Component tests | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Listing-write seam guard (with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| Changed test files, each alone | success |
| Migration linter (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| E2E preflight (migration parity, staging) | success |
| Gitleaks secrets scan | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
