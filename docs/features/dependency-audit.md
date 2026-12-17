# Dependency Audit Rulings

## 2026-07-30 Audit

### Findings

- 5 high-severity vulnerabilities reported.
- Single root cause: `brace-expansion` reachable only through the `eslint` devDependency chain:
  - `eslint@9` → `minimatch@3` → `brace-expansion@1.1.14`
- Nested `brace-expansion@5.0.5` exists under the `@typescript-eslint` dependency tree.

### Ruling

All findings are **accepted** under the `DEV-ONLY-ACCEPTED` rationale:

1. **Not in production tree.** `npm --omit=dev` shows zero copies of `brace-expansion`.
2. **Dormant.** The only consumer is `eslint .` running on our own trusted repository files in CI. No user input reaches glob expansion.
3. **No in-range patch.** The `brace-expansion` 1.x line used by `minimatch@3` has no available patch within the current semver range.
4. **Nested 5.x floor-bump blocked.** A targeted bump of the nested `brace-expansion@5.0.5` to `>=5.0.9` is not cleanly expressible on Bun (Bun rejects nested `resolutions`; the only flat form would force the entire `eslint` chain onto `brace-expansion@5.x`, which is a broad, risky change outside the safe envelope of this task).

Therefore, the nested 5.0.5 item is also accepted and tracked alongside the major toolchain upgrade.

### Deferred Tracked Tasks

1. `eslint` 9 → 10 major toolchain upgrade (flat-config breaking changes, full CI re-verify).
2. Add a CI dependency-audit gate on GitHub's hosted runner (the sandbox has no audit endpoint, so no standing gate exists today).

### Scope Note

No `package.json` or lockfile change was made for this task; only the audit record.

## Now enforced in CI (P1-g Step B/D, 2026-08-03)

The `dependency-audit` job in `.github/workflows/ci.yml` runs
`bun audit --audit-level=high` on every run and FAILS the build on high or
critical advisories — law H2, no known-error debt. It reports three outcomes,
not two: clean, findings, and _advisory service unreachable_. The last one fails
with its own distinct message, because a 404 from the advisory service is not a
clean bill of health. `bun audit` cannot reach that service from the build
sandbox, so CI is the authoritative run.

## 2026-08-04 Audit — 8 high findings, REMEDIATED (INC-025)

Three transitive dev/build-chain packages, cleared by `package.json` `overrides`:

```json
"overrides": {
  "brace-expansion": "^1.1.17",
  "postcss": ">=8.5.18",
  "js-yaml": ">=4.3.0"
}
```

Resolved: `brace-expansion@1.1.18`, `postcss@8.5.25`, `js-yaml@5.2.3`.

`brace-expansion` is pinned inside 1.x deliberately. The obvious flat floor
`>=1.1.17` resolves the entire tree to 5.x, whose API is incompatible with
`minimatch@3` — `eslint .` then dies with `TypeError: expand is not a function`.
Bun has no scoped/nested overrides, so 1.1.18 for everyone is the only expressible
fix that is both patched and working. This supersedes the INC-008 acceptance.

Zero runtime exposure: none of the three is in the production dependency tree.
Typecheck, lint, build and format:check all pass on the regenerated lockfile.
The clean-audit verdict itself comes only from CI — `bun audit` 404s in the sandbox.

## 2026-08-12 Audit — GHSA-2v37-7h3g-55p8 (nanoid), REMEDIATED

- Advisory: GHSA-2v37-7h3g-55p8, `nanoid` < 3.3.18 (predictable output).
- Path: `vite` → `postcss` → `nanoid` (transitive, build chain).
- Remediation: `package.json` `overrides` gains `"nanoid": "^3.3.18"`.
  The advisory's floor is `>=3.3.18`; the range is pinned inside 3.x because
  `postcss@8` requires `nanoid@^3.3.16` and a flat `>=3.3.18` resolves the tree
  to `nanoid@6`, a different (ESM-only) API. `3.3.18` is both patched and the
  only expressible working fix on Bun (no nested overrides).
- Resolved: `nanoid@3.3.18` in `bun.lock`.
- Verification: build green, typecheck/lint/format clean. `bun audit` cannot
  reach the advisory service from the build sandbox (404), so the clean-audit
  verdict comes from the CI `dependency-audit` job.

### Standing note

Transitive advisories are remediated by `overrides` in the same push that
detects them — never deferred, never accepted merely because the package is
not in the runtime tree (law H2).

## 2026-09-01 Audit — browserslist / update-browserslist-db, REMEDIATED

- Packages: `browserslist` (build-chain, reached through `vite` and
  `@babel/helper-compilation-targets`) and its `update-browserslist-db` CLI.
- Action: `bun update browserslist update-browserslist-db`. A version at or
  above the advisories' fix EXISTS, so the fix was LANDED — no ruling, no
  deferral (law H2).
- Resolved in `bun.lock`: `browserslist@4.28.8`, `update-browserslist-db@1.3.2`,
  `caniuse-lite@1.0.30001810`.
- Expressed as `package.json` `overrides`, not as direct dependencies. `bun
update` on a transitive package promotes it into `dependencies`, which would
  falsely declare a build-chain package as application code; the override form
  also pulls the NESTED `@babel/helper-compilation-targets` copy (previously
  pinned at 4.28.2) onto the same patched version, leaving exactly one
  `browserslist` in the tree.
- Verification: install clean, lockfile regenerated, typecheck/lint/build/
  format:check green. `bun audit` cannot reach the advisory service from the
  build sandbox (404), so the clean-audit verdict comes from the CI
  `dependency-audit` job — which fails on high/critical and treats a transport
  failure as its own distinct red, never as a pass.

### Ruling mechanism (restated)

There is no blanket skip and no `|| true`. When a fix version does NOT exist,
the finding is recorded here as a DATED ruling naming the package, the reason
it cannot be remediated ("build-time-only transitive; not in the shipped
bundle"), and an explicit RE-CHECK DATE (detection + 14 days); the CI gate then
points reviewers at this file. Nothing is accepted merely because it is not in
the runtime tree.

## 2026-09-29 Audit — undici via jsdom, REMEDIATED (INC-344)

- Advisories: GHSA-rfgv-xxqx-mfg5, GHSA-w293-vg96-wgc3, GHSA-vp8m-p9jh-q5pm
  (3 high), `undici` >=8.0.0 <8.10.2.
- Path: `jsdom` → `undici` (devDependency, unit/component test environment only).
- Remediation: `package.json` `overrides` gains `"undici": "^8.10.2"`. The range
  stays inside 8.x because `jsdom@30` requires `undici@^8.9.0`; a fix version
  exists, so it is LANDED, not ruled (law H2).
- Resolved: `undici@8.11.2` in `bun.lock`.
- Verification: unit and component tests (jsdom) 130/130 green. `bun audit`
  cannot reach the advisory service from the build sandbox, so the clean-audit
  verdict comes from the CI `dependency-audit` job.

## 2026-09-30 Audit — brace-expansion < 1.1.19, REMEDIATED (INC-348)

- Advisories: GHSA-6j4f-fj2g-mc7p, GHSA-qhr7-859c-m2p7 (2 high), `brace-expansion`
  < 1.1.19 (DoS via uncontrolled recursion).
- Paths: `eslint` › `@eslint/eslintrc` › `minimatch` › `brace-expansion` and
  `typescript-eslint` › … › `minimatch` › `brace-expansion` (dev tooling only).
- Remediation: `package.json` `overrides` raises `"brace-expansion"` from
  `"^1.1.17"` to `"^1.1.19"`, still inside 1.x for the reason recorded on
  2026-08-04 (a flat floor drags `minimatch@3` onto 5.x and `eslint` dies).
- Resolved: `brace-expansion@1.1.21` in `bun.lock`, one copy in the tree.
- Verification: `eslint .` runs with 0 errors. `bun audit` 404s in the build
  sandbox, so the clean-audit verdict comes from the CI `dependency-audit` job.

## 2026-10-20 Audit — launch-editor and vite (GHSA-587h-7wmj-h5pm), REMEDIATED (INC-800, DEC-213)

- Advisory: GHSA-587h-7wmj-h5pm (CVE-2026-112942), 2 high — on Windows, launch-editor's `fs.existsSync()` check can be bypassed by a crafted path (the dev server's open-in-editor tooling; not in the production serve path).
- Paths: `vite` itself (>=8.0.0 <8.1.6), and `@lovable.dev/vite-tanstack-config` › `@tanstack/devtools-vite` › `launch-editor` (<=2.14.1).
- Remediation: `vite` ^8.0.16 → ^8.1.6 (package.json); `overrides` gains `"launch-editor": "^2.14.2"`.
- Resolved: `vite@8.1.6`, `launch-editor@2.14.2`.
- Rule (DEC-213, fixed before the run): keep when the commit's CI and proof runs pass; revert when a failure's body names vite, nitro, the build or the dev middleware.
- The clean-audit verdict comes from CI's `dependency-audit` job (the build sandbox cannot reach the advisory service).

## 2026-10-24 Audit — zod and undici, REMEDIATED (DEC-243)

- Advisories: GHSA-mrhx-c7xc-m3w5 (`zod` <4.6.6), GHSA-xjj6-f33q-929c (`undici` <8.12.2), both high.
- Paths: `zod` is a direct dependency unused under `src/`, and is resolved by `@tanstack/router-generator`, `@tanstack/router-plugin` and `@tanstack/start-plugin-core`; `undici` is reached through `jsdom` (devDependency, unit/component test environment only). Neither is carried in the shipped application bundle.
- Remediation: dependencies `"zod": "^3.24.2"` → `"zod": "^4.6.6"`; overrides `"undici": "^8.10.2"` → `"undici": "^8.12.2"`, plus `"zod": "^4.6.6"` so nested copies share the patched version.
- Resolved: `zod@4.6.7`, `undici@8.12.3` in `bun.lock`. The nested `@tanstack/router-generator/zod` entry is deduplicated onto the root `zod` entry, as are the other two TanStack consumers. The lockfile resolves to the platform's cache (INC-420).
- Rule (DEC-243, frozen before the run): keep when this commit's CI passes — build, unit and component tests, every lane; revert the whole turn when a failure's body names zod, the router generator, the start plugin, jsdom or the build.
- The clean-audit verdict comes from CI's `dependency-audit` job (the build sandbox cannot reach the advisory service).

## 2026-11-18 — the exception list (DEC-405), GHSA-fc5q-39xc-vjpf (picomatch)

- Advisory: GHSA-fc5q-39xc-vjpf, `picomatch` <= 4.0.7 (ReDoS through single-branch repeated extglobs), high. GitHub's record has no first patched version and the registry's newest release is 4.0.7, so an `overrides` entry cannot clear it (INC-1194).
- Path: a build and test tool only (vite, vitest, the TanStack Start plugin, unplugin, tinyglobby, the devtools); it reads patterns the repository writes and is not in the built app.
- Mechanism: `scripts/audit-exceptions.txt`, read by `scripts/audit-exceptions.ts`, called by `scripts/audit-gate.sh` (the `dependency-audit` job runs the gate; `ci.yml` is unchanged). Proven by `scripts/audit-gate.test.ts` (AGX-1…10) on planted lines.
- Form: one line per advisory, four cells — `GHSA-xxxx-xxxx-xxxx | reason | until YYYY-MM-DD | DEC-n`. The id is the advisory's GHSA id and nothing else (never a package, never a severity).
- What the gate does: each valid line becomes one `--ignore=<id>` on the `bun audit` call and one `::warning::` naming the advisory, its expiry and its DEC. A line that is expired (its date is before today, UTC), malformed (not four cells, an id not shaped as above, a date that is not a calendar day written ISO), undecided (no `DEC-n` cell), a duplicate, or dated more than 14 days after the day the gate runs fails the gate by naming itself, before any audit. A finding that is not listed fails at once, as before; the transport retry is unchanged.
- Ceiling and renewal: an exception is the operator's decision (a security trade-off), recorded as a DEC, for at most 14 days. A longer date fails the gate; a renewal is a new line under a new DEC, never an edited date.
- Ending: the line is removed in the package turn that applies the patch. `bun audit --json` reports each advisory's id, severity and vulnerable range but no patched version, so the tool cannot end a line early when a patch appears: the expiry alone governs, and the package turn watches the registry.
- This entry supersedes nothing above: the 2026-09-01 "Ruling mechanism" (a dated ruling with a re-check date) now has its enforcing form in the list.

## 2026-11-30 — a build-only hold, proven by the build (DEC-531, cursor bundle C3b part C)

- Why: the 14-day ceiling (DEC-405) was written for advisories a patch will close. picomatch has no patched release (newest 4.0.7, as recorded under INC-1194 above), so the ceiling forced a renewal decision every two weeks for a package the built site does not carry.
- Form: a line may carry a fifth cell, `build-only <package>` (`GHSA-xxxx-xxxx-xxxx | reason | until YYYY-MM-DD | DEC-n | build-only <package>`). Its `until` may be up to `BUILD_ONLY_CEILING_DAYS` = 62 days after the day the gate runs; every other rule stands (a DEC, an expiry, a well-formed id, no duplicate). A fifth cell that is not `build-only <package>` is malformed; a line without the cell still ends at 14 days.
- Proof: a build-only line is valid only while the build proves the package absent from what visitors download and what the server runs. The build writes two module records beside the served folders: `dist/.chunk-modules.json` (the client's, DEC-362) and `dist/.chunk-modules-server.json` (the `ssr` and `nitro` builds, each chunk keyed `<environment>/<file>`, `serverModulesPlugin` in `scripts/chunk-modules-plugin.mjs`, entered in `vite.config.ts`). `scripts/check-build-only.ts`, the step `Build-only audit holds are absent from the build (DEC-531)` of `ci.yml`'s `build-and-check` job (after `Build`, every push), fails naming the package and the chunk when a module key sits under `node_modules/<package>/`; a missing or unreadable record fails, never passes. The dependency gate itself does not build and does not run it.
- Proven by `scripts/audit-gate.test.ts` AGX-11…15: a build-only line at 62 days passes and at 63 fails; a fifth cell without a package, with another word or with a sixth cell is malformed; a 15-day line without the cell still fails; the step fails on a planted `node_modules/picomatch/index.js` in either record and on a record that is missing or unreadable; the step sits after the build in the job that builds.
- The picomatch line (GHSA-fc5q-39xc-vjpf) is now `until 2027-01-31 | DEC-531 | build-only picomatch` (the date the brief names). It is removed in the package turn that applies a patch, or earlier by the step's failure the day picomatch enters the build.

2026-12-01 — GHSA-ghv9-86vm-4v8m (critical, cross-spawn `>=7.0.0 <7.1.0`, command injection on Windows when spawning batch files; reached only through eslint, a lint tool run on Linux), REMEDIATED (INC-1422): `bun.lock` resolves cross-spawn 7.1.2, a release eslint's own range `^7.0.6` admits; no exception line was added (cursor bundle C8).

## 2026-12-01 Audit — GHSA-37g9-w4hg-h9qr (ws), REMEDIATED (INC-1434)

- Advisory: GHSA-37g9-w4hg-h9qr, `ws` >=8.0.0 <8.23.0, high (memory exhaustion through unbounded automatic pong answers). Published the day every CI run began to fail the dependency audit's enforcing step.
- Path: `@lovable.dev/vite-tanstack-config` › `@tanstack/devtools-vite` › `@tanstack/devtools-event-bus` › `ws`, a development tool; not in what visitors download or what the server runs.
- Remediation: `package.json` `overrides` gains `"ws": "^8.23.0"` (the advisory's floor, held inside 8.x); then `bun install` and `bun scripts/restore-lock-addresses.ts`. No exception line was added.
- Resolved: `ws@8.23.1` in `bun.lock` (was 8.21.0); the diff is one line of `package.json` and two of `bun.lock`.
- Verification: `bunx vitest run scripts/conformance/lockfile-hosts.test.ts` passes; the clean-audit verdict comes from CI (`bun audit` cannot reach the advisory service from this machine).

## 2026-12-16 Audit — vite (GHSA-p4f5-76q4-ffq7), REMEDIATED (INC-1656, DEC-701)

- Advisory: GHSA-p4f5-76q4-ffq7, 1 critical — a vite development server that is open to a network permits remote code execution; the published site serves built files and runs no development server.
- Paths: `vite` itself (>=8.0.0 <8.1.7), and through `@tanstack/react-start`, `@tanstack/router-plugin`, `@vitejs/plugin-react`, `nitro`, `vite-tsconfig-paths` and `vitest` › `@vitest/mocker`.
- Remediation: `vite` ^8.1.6 → ^8.1.7 (package.json), the lockfile held on the 8.1 line.
- Resolved: `vite@8.1.7` in `bun.lock`, with its own `rolldown` inside `~1.1.7`.
- Rule (DEC-701, frozen before the run): keep when the commit's CI run passes; revert when a failure's body names vite, rolldown, nitro or the build and one fix inside the task's files does not clear it.
- The clean-audit verdict comes from CI's `dependency-audit` job.
