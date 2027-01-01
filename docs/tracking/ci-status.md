# CI Status (auto-generated — do not edit by hand)

- Commit: `1a2cbfe4431daac9da27bb7cf2a2b0fc34c2cee2` (short `1a2cbfe`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T16:05:17Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53161760599
- Lanes: skipped — the code tree was proven by run 53158711033 (pull_request, lovable/next, head 28ff8f9)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Scope (docs-only push, DEC-365) | success |
| Lovable branch guard ran (INC-1460) | success |
| Hardcoded string scan (enforcing) | success |
| Import gate guard (with self-test) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Gitleaks secrets scan | success |
| Changed test files, each alone | success |
| Semgrep (enforcing on ERROR) | success |
| Listing-write seam guard (with self-test) | success |
| Component tests | success |
| i18n used-on map is fresh (U4i ②) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| E2E preflight (migration parity, staging) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Build, typecheck, lint | success |
| Migration linter (with self-test) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
