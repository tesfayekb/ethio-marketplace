# CI Status (auto-generated — do not edit by hand)

- Commit: `688f71910582d092ac8d318d3fa25059921468cc` (short `688f719`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T12:31:57Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53137144969
- Lanes: skipped — the code tree was proven by run 53131600675 (pull_request, cursor/stage3-set1, head 3e65af9)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Component tests | success |
| Changed test files, each alone | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Build, typecheck, lint | success |
| Semgrep (enforcing on ERROR) | success |
| Gitleaks secrets scan | success |
| Import gate guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Migration linter (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Listing-write seam guard (with self-test) | success |
| E2E preflight (migration parity, staging) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
