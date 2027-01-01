# CI Status (auto-generated — do not edit by hand)

- Commit: `a7680c80b92c78bc07a3ed96165592d56fc97743` (short `a7680c8`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T05:12:31Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53091832814
- Lanes: skipped — the code tree was proven by run 53088814521 (pull_request, cursor/stage3-sec1, head 734d874)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | success |
| Scope (docs-only push, DEC-365) | success |
| Migration linter (with self-test) | success |
| Changed test files, each alone | success |
| Hardcoded string scan (enforcing) | success |
| E2E preflight (migration parity, staging) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| Import gate guard (with self-test) | success |
| Lovable branch guard ran (INC-1460) | success |
| Build, typecheck, lint | success |
| Listing-write seam guard (with self-test) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Gitleaks secrets scan | success |
| Semgrep (enforcing on ERROR) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
