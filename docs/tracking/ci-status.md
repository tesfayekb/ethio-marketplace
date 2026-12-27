# CI Status (auto-generated — do not edit by hand)

- Commit: `609ebbace50b5968f4920462f9348475ebb18820` (short `609ebba`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T05:02:49Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52059193399
- Lanes: skipped — the code tree was proven by run 52053827586 (pull_request, cursor/stage3-x3, head 0314470)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Lovable branch guard ran (INC-1460) | success |
| Changed test files, each alone | success |
| Component tests | success |
| Migration linter (with self-test) | success |
| Gitleaks secrets scan | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Build, typecheck, lint | success |
| Listing-write seam guard (with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Import gate guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Semgrep (enforcing on ERROR) | success |
| Hardcoded string scan (enforcing) | success |
| E2E preflight (migration parity, staging) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
