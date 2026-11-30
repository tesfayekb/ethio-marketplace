CURSOR BUNDLE C3b — the package turn: the router family to its newest release with its own reload removed by a Bun patch (INC-1128, DEC-533); nine unused packages removed (DEC-532); the audit gate holds a build-only advisory up to 62 days while the build proves it absent (DEC-531). Base: dev 8ad79b829

Stem: `cursor-bundle-c3b` (brief `docs/governance/briefs/cursor-bundle-c3b.md` (new); report `docs/governance/reports/cursor-bundle-c3b.report.md` (new)). Tier B (packages, the build, CI's dependency gate; no database, no door, no sign-in code). FLAGS: no-migration, no-new-string, no-agents-change. NO PLANNING STOP (card A5); NO MIGRATION STOP.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

THE ORDER (DEC-529): the second and last turn of Cursor's last lane. A package change is its own turn (rule 13): this brief names every package it changes, each pinned.

PREVENTION (G70): DEC-531 — the exception list's 14-day ceiling (DEC-405) was written for advisories a patch will close; picomatch has no patched release, so the ceiling forced a renewal decision every two weeks for a package the built site does not carry. DEC-531 lets a longer hold stand only while the build proves the package absent, so a hold cannot outlive its reason. DEC-532 — nine packages no file imports stayed installed (a stale dependency is attack surface and install time); the new census refuses an unused dependency. INC-1128 — the router's own reload on a module-load error sat outside the one reloader (`src/lib/stale-chunk.ts`); the patch removes it and the one-reloader census reads the installed router, so a version bump that drops the patch fails.

PART A. THE ROUTER FAMILY TO ITS NEWEST RELEASE, ITS RELOAD REMOVED (INC-1128, DEC-533)
THE SYSTEM (G0)
CONCERN: a failed download of the app's own code reloads the page at most once and never while the page is leaving, through one reloader; the router library reloads nothing itself.
MECHANISM: `reloadOnStaleChunk` with `hearLeaving` (`src/lib/stale-chunk.ts`), installed once by the root route; guard `scripts/conformance/stale-reload.test.ts`.
CONSUMERS: the router's `lazyRouteComponent` (`node_modules/@tanstack/react-router/dist/esm/lazyRouteComponent.js` and `dist/cjs/lazyRouteComponent.cjs`, the block that sets `tanstack_router_reload:<message>` in sessionStorage and calls `window.location.reload()`), present in the installed 1.170.41 and in npm's newest 1.170.46 (read by the supervisor from the published package on 30 Nov); every route chunk the router plugin splits reaches it.
COVERED HERE: `package.json` pins `@tanstack/react-router` `1.170.46`, `@tanstack/react-start` `1.170.0` and `@tanstack/router-plugin` `1.170.0` (react-start 1.170.0 itself pins react-router 1.170.46; the siblings follow from the lockfile); a Bun patch, `patches/@tanstack%2Freact-router@1.170.46.patch`, made by Bun's patch command and its commit form, removes that block from both files and nothing else (the error is then thrown to the route's error boundary and the one reloader); `package.json` gains its `patchedDependencies` line. `bunfig.toml`'s `minimumReleaseAge` (one day) stands: every version named here is older than a day.
CONFORMANCE GUARD: `scripts/conformance/stale-reload.test.ts` gains CF-RELOAD-ROUTER (new id; grep it free): the installed router's two `lazyRouteComponent` files hold no `location.reload` and no `tanstack_router_reload`, and `package.json`'s `patchedDependencies` names the exact version `package.json` pins for `@tanstack/react-router`. Proven red on the unpatched install (red-first, rule 20: a local run before the patch is committed), green after. Its header comment drops "INC-1128 stays open for a package turn".
EXCEPTIONS: none.
FIVE LENSES — security: no new code path; one reload fewer · performance: the router's own bytes shrink by the removed block · failure modes: a stale chunk is handled by the one reloader with its leaving mark (INC-1127), never a reload over a navigation · consistency: one reloader · future growth: a router bump that does not carry the patch fails CF-RELOAD-ROUTER before it lands.
THE JUDGE (DEC-533, frozen on 30 Nov before any result; the record's words): the upgrade is adopted only if every CI job of this lane's final push is green and every page stays inside its limit (`node scripts/check-bundle-size.mjs` on your build, and CI's budget job); otherwise the family stays at 1.170.41 / 1.168.60 / 1.168.42 with the same patch made for 1.170.41, in this turn, and the report says which branch the judge took. A page that grows is no limit raised for the router: it is the judge's "otherwise".

PART B. NINE UNUSED PACKAGES REMOVED (DEC-532)
THE SYSTEM (G0)
CONCERN: every dependency `package.json` declares is imported by the repository, or is a type package, a build plugin the config preset loads, or a peer another dependency needs.
MECHANISM: NONE YET — built here as `scripts/conformance/unused-deps.test.ts` (new) through `kit.ts`, allowlist `scripts/conformance/unused-deps-allowlist.txt` (`name | reason | until`), its caller named in `scripts/conformance/wired.test.ts`.
CONSUMERS: the nine with no importer outside `bun.lock`, `package.json` and `docs/` (the supervisor's `rg` on dev, 30 Nov): `react-hook-form`, `@hookform/resolvers`, `@radix-ui/react-context-menu`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-scroll-area`, `embla-carousel-react`, `react-resizable-panels`, `recharts` (named only by `scripts/check-marketplace-imports.mjs`, which forbids it: that line stays as a guard).
COVERED HERE: the nine leave `package.json` and `bun.lock` (`bun remove` names each; one commit). Kept by DEC-532, each read as used by the census rule's kinds or by an allowlist line with its reason: `date-fns` (`react-day-picker` needs it), `@types/leaflet` (the map's types), `eslint-config-prettier` (the lint config's recommended set), `@tailwindcss/vite` and `@tanstack/router-plugin` (Lovable's build preset loads them), and every `@types/*`; which kinds the rule reads and which take a line is yours to decide and name.
CONFORMANCE GUARD: `scripts/conformance/unused-deps.test.ts` (new) enumerates `dependencies` and `devDependencies`; a name is used when an import or require of it, or of a subpath, appears in `src/`, `scripts/`, `e2e/`, the config files at the root, or `.github/`; fails on a planted unused name; the allowlist's stale or expired lines fail (kit.ts).
EXCEPTIONS: the allowlist lines named above, each with its reason.
FIVE LENSES — security: nine fewer packages in the install · performance: a smaller install; no page changes (none imported them) · failure modes: a removal that breaks a build fails typecheck and the build here · consistency: one census for every declared package · future growth: a package added and never used fails at once.

PART C. THE AUDIT GATE HOLDS A BUILD-ONLY ADVISORY WHILE THE BUILD PROVES IT ABSENT (DEC-531)
THE SYSTEM (G0)
CONCERN: an advisory the dependency gate passes over is a recorded, expiring decision; a longer hold stands only while its reason is proven on every push.
MECHANISM: `scripts/audit-exceptions.ts` (`parseExceptions`, `EXCEPTION_CEILING_DAYS = 14`), read by `scripts/audit-gate.sh`; its test `scripts/audit-gate.test.ts`.
COVERED HERE: a line may carry a fifth cell, `build-only <package>`; such a line's `until` may be up to 62 days after the day the gate runs (`BUILD_ONLY_CEILING_DAYS = 62`), and every other rule stands (a DEC, an expiry, a well-formed id). A build-only line is valid only while the build proves the package absent from what visitors download and what the server runs: the build's module records (the client's `dist/.chunk-modules.json`, written by `scripts/chunk-modules-plugin.mjs`, and a server record the same plugin writes for the server environment — you add it, beside the client's, never under a served folder) hold no module key under `node_modules/<package>/`. That proof runs in the job that builds (`build-and-check`) as a named step that fails naming the package and the chunk; the dependency gate itself does not build. `scripts/audit-exceptions.txt`'s picomatch line becomes: `GHSA-fc5q-39xc-vjpf | picomatch <= 4.0.7: ReDoS through single-branch repeated extglobs; no patched version; a build and test tool only, reading patterns the repository writes | until 2027-01-31 | DEC-531 | build-only picomatch` (the operator's choice of 30 Nov: hold to 31 Jan 2027; npm's newest is still 4.0.7, read 30 Nov). The file's header gains the fifth cell's rule.
CONFORMANCE GUARD: `scripts/audit-gate.test.ts` gains: a build-only line at 62 days passes, at 63 fails; a build-only line without the fifth cell's package fails as malformed; a 15-day line without the cell still fails (DEC-405 unchanged); and the absence step fails on a planted module key `node_modules/picomatch/index.js` in a fixture record. Ids: the next free in the file's series (grep it).
EXCEPTIONS: none.
FIVE LENSES — security: a build tool's advisory is held only while no visitor or server downloads the package; the day it enters the build the gate fails · performance: one file read after the build · failure modes: a missing record fails the step, never passes it · consistency: one exception list, one more cell · future growth: another build-only advisory is one line.

PART D. THE INSTALLABLE APP'S PACKAGE — OPEN, NOT BUILT
REQ-039 (`docs/governance/launch-gate.md:102`): whether the installable app needs any package is the operator's decision (G42); a hand-written manifest and service worker need none. This turn adds no package for it. Your census reads REQ-039's text and the launch gate's line and states, in §13, what a package-free build would need (files only); nothing is built.

SCOPE, by area (the census narrows it to files; each source file's own tests included): `package.json`, `bun.lock`, `patches/` (the one patch); `scripts/conformance/stale-reload.test.ts`, `scripts/conformance/unused-deps.test.ts` (new) with `scripts/conformance/unused-deps-allowlist.txt` (new), `scripts/conformance/wired.test.ts`; the audit gate, `scripts/audit-gate.sh` with `scripts/audit-gate.test.ts` (it tests the exception parser and list beside the gate, which Part C changes); the build's module-record plugin beside the build config (Part C's server record), with the test the census finds for it, `vite.config.ts` only if the server record needs its plugin entry; the build-only absence step: a script under `scripts/` with its test, and its one step in `.github/workflows/ci.yml`'s `build-and-check` job; `docs/features/dependency-audit.md`; and the standing allowance.

THE TURN, IN THIS ORDER
STEP 0 — on the lane: fetch, `git switch -c cursor/bundle-c3b origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c3b.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-bundle-c3b.md (Cursor's last lane, turn 2). Previous: ` + the line as it stands after C3a. Commit `cursor-bundle-c3b: task saved`.
STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — Part A: every importer of the three router packages and of `lazyRouteComponent` or `createLazyFileRoute` (`rg` across `src/`, `scripts/`, `vite.config.ts`); the preset's peer range for `@tanstack/react-start` (`node_modules/@lovable.dev/vite-tanstack-config/package.json`); the root `overrides` block (does any override touch the family?). Part B: each of the nine and each candidate the census rule would call unused. Part C: every reader of `scripts/audit-exceptions.txt` and of `EXCEPTION_CEILING_DAYS`.
<!-- CENSUS-ITEM: definition -->
- definition — the consumers by each concern's definition, not by a COUNT; the difference listed.
<!-- CENSUS-ITEM: tests -->
- tests — the unit and browser tests that exercise route loading and the stale-chunk reloader (`rg -n "stale-chunk|reloadOnStaleChunk|hearLeaving" src e2e`), each marked affected | not affected.
<!-- CENSUS-ITEM: lists -->
- lists — `scripts/conformance/wired.test.ts`; `scripts/conformance/stale-reload-allowlist.txt` (unchanged); the new allowlist; `scripts/route-budgets.mjs` (the build's page sizes after the router bump: your build's numbers, chunk by chunk, for every page that moves).
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — readers of the exception list's line format and of the gate's messages (`rg -F` of each message across `src/`, `e2e/`, `scripts/`, `.github/` and `docs/`).
<!-- CENSUS-ITEM: second-readers -->
- second-readers — the CI Status Reporter's reading of the dependency-audit job (rg `dependency-audit` across `scripts/` and `.github/`).
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — the router's chunks in the entry's closure before and after (`dist/.chunk-modules.json`), and the router patch's effect on `lazyRouteComponent`'s chunk.
<!-- CENSUS-ITEM: environments -->
- environments — Cursor's install on the operator's computer; CI's install (`scripts/ci/with-deadline.sh`); Lovable's preview, which installs from `bun.lock` and applies `patchedDependencies` (Bun applies patches at install).
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — `src/lib/stale-chunk.ts`; `scripts/audit-exceptions.ts`; `scripts/chunk-modules-plugin.mjs`; `scripts/conformance/kit.ts`.
<!-- CENSUS-ITEM: first-download -->
- first-download — every page's first download before and after, from your build; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
<!-- CENSUS-ITEM: premises -->
- premises — every premise above you find wrong.
  - SOURCE: the supervisor's trial on a worktree of dev 9049f8c26 (30 Nov): the three pins and the nine removals installed (`bun install`: "Removed: 9"); typecheck and lint exit 0; the patch made by Bun's patch command removes only the reload block from each of the two files; CF-LOCK-1 failed there only because the supervisor's sandbox wrote a lockfile without registry addresses (its install, not the change): your install must keep every address on registry.npmjs.org, which CF-LOCK-1 judges.
  - SOURCE: `npm view` on 30 Nov: react-router newest 1.170.46 (2026-10-22), react-start and router-plugin newest 1.170.0 (2026-11-28), react-start 1.170.0's dependency `@tanstack/react-router: 1.170.46`; picomatch newest 4.0.7, advisory GHSA-fc5q-39xc-vjpf covers <= 4.0.7.
  - OPEN: whether `@tanstack/react-start` 1.170.0 changes any server function or route API this repository uses (read its changelog from 1.168.60; name every breaking line and the files it touches).
  - CONTROL: CF-RELOAD-ROUTER red on the unpatched install, green after; the unused-deps census red on a planted name. SOURCE: the two tests named in Parts A and B.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — CENSUS-ITEM callee-codes: not applicable — no door changes.
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — the root route's error boundary and the one reloader on a failed route chunk; unchanged calls otherwise.
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — the dependency gate's reach is unchanged except the fifth cell; the absence step runs on every push in `build-and-check`.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — CENSUS-ITEM user-cases: not applicable — no screen changes; a failed route chunk's screen is the root error boundary's, unchanged.
<!-- CENSUS-ITEM: queued -->
- queued — `rg "INC-1128|DEC-531|DEC-532|DEC-533|DEC-495|REQ-039"` across docs/governance/briefs, docs/governance/reports and roadmap.md; each item built here | left.
STEP 2 — Part B first (`bun remove` of the nine; its census and test), commit `cursor-bundle-c3b part B: nine unused packages removed`.
STEP 3 — Part A (the pins, `bun install`, the patch, CF-RELOAD-ROUTER red-first then green), commit `cursor-bundle-c3b part A: router family newest, its reload patched out`.
STEP 4 — Part C (the fifth cell, the server record, the absence step, the picomatch line), commit `cursor-bundle-c3b part C: a build-only hold proven by the build`.
STEP 5 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run build` and `node scripts/check-bundle-size.mjs` (paste every page that moved; a ceiling line changes only by DEC-296's form with its cause); `bash scripts/audit-gate.sh`; `bun run checks`; the browser tests that load routes on demand by `--grep` (the ids the tests item names); `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c3b.md --at <STEP 0's commit>`. Then the self-review (rule 80).
STEP 6 — ONE push after the checks and the self-review; `gh pr checks <number> --watch --interval 60`; no comment or other write on GitHub beyond rule 00's own.
STEP 7 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: the allowlist lines' wording; whether a kind (types, a preset plugin, a peer) is read by the census rule or by a line; the absence step's script name — each under §10 with its law.

RECORDS: INC-1128 FIXED (the router's reload removed by the patch; CF-RELOAD-ROUTER). "DEC-531 (the operator's word, 2026-11-30 00:22 New York, 'change the gate') — an audit exception line may carry `build-only <package>`; such a line may run up to 62 days and stands only while the build proves the package absent from the client and server output; picomatch held to 2027-01-31." "DEC-532 (the operator's word, 2026-11-30 00:22) — the nine unused packages removed; a census refuses an unused dependency." "DEC-533 (the operator's word, 2026-11-30 00:22) — the router family to its newest release with a Bun patch removing its own reload and a guard test that fails if an upgrade drops it; frozen judge: adopted only if every CI job is green and every page stays inside its limit, otherwise the current version with the patch."

TOLERANCES (G60), by defect: a red whose failure names a path this turn changed is a STOP; another red is named under Limits and CI judges; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: the patch is proven by CF-RELOAD-ROUTER and a build; a stale-chunk navigation in WebKit is proven only by CI's webkit lane.

CHECKED (cursor task, base dev 8ad79b829): `bun scripts/brief/check-go.ts` on this text at 8ad79b829 — [check-go] no finding; my list checks (task-lists.py) pass; routing (my route.py): 12 of 14 files force Cursor (packages, guards, CI); the two it calls Lovable's — the patch file and docs/features/dependency-audit.md — ride with the package change they describe, so the lane is not split; my trial on a worktree of dev 9049f8c26 (C3a since touched only scripts/conformance/wired.test.ts of this lane's files): install with the three pins and the nine removals, the Bun patch, typecheck and lint exit 0, the build green, every page 0.36–0.49 KiB smaller (`node scripts/check-bundle-size.mjs`: 0 pages over); the unit suite was cut off at 25 minutes by a shared machine, its one red seen CF-LOCK-1 from my sandbox's lockfile (no registry addresses), so the full suite is yours on your install.
