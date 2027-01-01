# CI Status (auto-generated — do not edit by hand)

- Commit: `ac8874de67ef426410259d2e40cb5c01acc5c189` (short `ac8874d`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T19:21:56Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53185495425
- Lanes: skipped — the code tree was proven by run 53182539744 (pull_request, lovable/next, head 7f9311c)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | success |
| Build, typecheck, lint | success |
| Migration linter (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Lovable branch guard ran (INC-1460) | success |
| Listing-write seam guard (with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Import gate guard (with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Gitleaks secrets scan | success |
| Changed test files, each alone | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Semgrep (enforcing on ERROR) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| E2E preflight (migration parity, staging) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| E2E lanes | skipped (proven tree) |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
