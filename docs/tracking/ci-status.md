# CI Status (auto-generated — do not edit by hand)

- Commit: `f06e93a3e01755641b66a39b665d1ae3c28cc8ff` (short `f06e93a`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-23T20:22:30Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51427868110
- Lanes: skipped — the code tree was proven by run 51423567977 (pull_request, lovable/next, head 622b783)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Gitleaks secrets scan | success |
| Lovable branch guard ran (INC-1460) | success |
| Build, typecheck, lint | success |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Component tests | success |
| Semgrep (enforcing on ERROR) | success |
| Migration linter (with self-test) | success |
| Scope (docs-only push, DEC-365) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| Changed test files, each alone | success |
| Hardcoded string scan (enforcing) | success |
| i18n used-on map is fresh (U4i ②) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | success |
| E2E preflight (migration parity, staging) | success |
| Listing-write seam guard (with self-test) | success |
| Import gate guard (with self-test) | success |
| Red law: no third push after two reds (INC-1681) | skipped |
| E2E (Playwright, ethio-staging) | success |
| First-paint bundle budget (gzipped ceiling) | skipped (proven tree) |
| E2E lanes | skipped (proven tree) |
| Promote to main (fast-forward on green) | success |
