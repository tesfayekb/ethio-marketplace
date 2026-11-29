# CI Status (auto-generated — do not edit by hand)

- Commit: `78dfbce5a90b2d959b28acfcfa2078dd39219dce` (short `78dfbce`)
- Conclusion: **CANCELLED**
- Completed (UTC): 2026-11-29T07:33:33Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46238470506
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c2f643f5885e… (1 read: 46234601928 not green)

## Jobs

| Job | Conclusion |
| --- | ---------- |
| Component tests | cancelled |
| Build, typecheck, lint | cancelled |
| Gitleaks secrets scan | success |
| Import gate guard (with self-test) | success |
| i18n used-on map is fresh (U4i ②) | cancelled |
| Browse-path guard (no RBAC seam on the marketplace path, with self-test) | success |
| Hardcoded string scan (enforcing) | success |
| Migration linter (with self-test) | cancelled |
| Scope (docs-only push, DEC-365) | success |
| Dependency vulnerability audit (enforcing on high/critical) | success |
| E2E preflight (migration parity, staging) | success |
| Marketplace weight guard (no heavy deps on the first-paint path) | cancelled |
| Semgrep (enforcing on ERROR) | cancelled |
| Listing-write seam guard (with self-test) | success |
| First-paint bundle budget (gzipped ceiling) | cancelled |
| E2E lanes / Backend images (DEC-309) | cancelled |
| E2E lanes / Summarize temporary backend lanes | success |
| E2E lanes / Lane ${{ matrix.lane }} on temporary Supabase | cancelled |
| E2E (Playwright, ethio-staging) | failure |
| Promote to main (fast-forward on green) | cancelled |
