# Lovable L7 — the installable app (REQ-039), ACT-034, INC-1412 — PLAN

Branch lovable/next, head 85ae103e5 (= dev). Sandbox name edit/ast-HPPC4VRT (not a stop).
CI dev (raw ci-evidence ci-status.md): c2e4f24 SUCCESS, 2026-11-30T10:46:37Z, run 46401877983 (lanes skipped, tree proven by 46398393024). No completed run for 85ae103e5 is published yet; no red to fix.

## consumers
- Part 1: `public/manifest.webmanifest` (new). Test: `scripts/conformance/installable.test.ts` (new, part 6).
- Part 2: `public/icon-192.png`, `public/icon-512.png`, `public/icon-maskable-512.png`, `public/apple-touch-icon.png` (new, written by your script, proven by sha256).
- Part 3: `public/sw.js` (new, hand-written) and `public/offline.html` (new, the network-failure answer). Tests: the part-6 census; `src/lib/sw-rules.test.ts` (new) for the shared request rule.
- Part 3/6: `src/lib/sw-rules.ts` (new): one pure `mayCache(url, method, headers)`; the census proves `public/sw.js` carries the same rule text (a worker file cannot import a module).
- Part 4: `src/routes/__root.tsx` (head: manifest link, `theme-color` meta, apple-touch-icon link; one post-paint effect); `src/lib/sw-register.ts` (new, loaded by `loadOnce`, reports through `reportOnDemandFailure`). Tests: `src/lib/sw-register.test.ts` (new); `scripts/conformance/on-demand-failure.test.ts` gains its caller (census list line only if the kit asks).
- Part 5: `src/components/shell/install-control.tsx` (new) + `src/lib/install-offer.ts` (new: holds the `beforeinstallprompt` event, classifies Telegram/Facebook in-app and iPhone Safari). Mount in the settings page's existing "App" part (see OPEN). Tests: `install-control.test.tsx`, `install-offer.test.ts`.
- Part 7: `vite.config.ts` (define `import.meta.env.VITE_APP_VERSION`), `src/vite-env.d.ts` if the type needs it, `src/lib/error-report-send.ts` (line 76), its test. `public/sw.js`'s cache name: the build cannot rewrite a `public/` file without a plugin, so the worker reads the version from its registration URL (`/sw.js?v=<version>`, `self.location.search`); the census proves the cache names derive only from it.
- Part 8: `src/features/posting/price-line.ts` (`language: string`), callers that the typecheck names: `listing-detail.tsx:374`, `step-review.tsx:425`, `listing-card.tsx:51,77`, `my-listings-page.tsx:304`, `admin-screening/screening-page.tsx:538`, `src/test/own-key-sites.test.ts:47`, `price-line.test.ts:36,43`. Test: PLN-1 (new) in `listing-detail` tests asserts Amharic-reader digits/commission.
- Lists/strings: `scripts/conformance/user-facing-manifest.txt`, `src/i18n/locales/en-member.ts`/`am-member.ts` (or base, per the layer census of the mount), `docs/features/installable-app.md` (new; H1).

## definition
- Head: composed only by route `head()` in `__root.tsx:353-385` (`pageHead`, `links`, `scripts: THEME_INIT_SCRIPT`); no other route adds a manifest/theme-color.
- Shell menu: `app-rail.tsx` (items), `app-header.tsx` (☰). Settings: `src/routes/settings.tsx` + `settings-states.test.tsx`.
- First paint: entry + `__root.tsx`; the weight guards (`check-bundle-size.mjs`, `bundle-closure.mjs`) judge it.
- Readers of `public/`: the build (copies to client output), `check-bundle-size.mjs:80` (reads `.output/public/_build`, JS only — PNGs and sw.js are not chunks), `fonts.test.ts:10,39` (scans `public/`; new files contain no font). Difference from the task's list: `public/offline.html` and `src/lib/sw-rules.ts`, `install-offer.ts`, `sw-register.ts` are added beyond the parts named.

## lists
- user-facing-manifest: rows under the settings screen (next free numbers at build): Install button offered; installed (button gone); dismissed (button stays, prompt re-offered only by browser); in-app nudge; iPhone hint; offline page. IDs: INST-1..6 (free: `rg -n "INST-|SWR-|PLN-|SWC-"` src e2e scripts → no hits, rechecked at build).
- Strings: new keys below, settings layer (member).
- route-budgets: `/settings` grows by the control (est. <1 KiB); the shell entry grows only by the `loadOnce` call (~100 B) on every page — measured by you (DEC-390).

## old-file-readers
`rg -n "manifest|serviceWorker|beforeinstallprompt|webmanifest" src e2e scripts public` → only bundle-closure's route manifest, db-proof's, check-deletions' manifest and conformance manifest.txt files; no web manifest, no worker, no `beforeinstallprompt`.

## second-readers
`rg -n "worker-src|manifest-src" src` → `src/server/security-headers.ts:89` worker-src 'self' blob:, `:90` manifest-src 'self'. No policy change needed. `appVersion` readers: `error-report-send.ts:76`, schema `error-report.ts:43`, server `error-reports.ts:155` (not mine, K2).

## chunk-graph
`sw-register.ts` and `install-offer.ts` are their own on-demand chunks via `loadOnce`, called in a `requestIdleCallback`/`load` effect in `__root.tsx`; the entry gains only the loader call. `install-control.tsx` rides the settings route's chunk. Pages moving: every page by the entry's few bytes (map line), `/settings` by the control.

## environments
Android Chrome 360 (prompt, install, standalone, offline repeat visit); iPhone Safari (no prompt; hint); Telegram/Facebook in-app (UA `Telegram`, `FBAN|FBAV`; nudge); desktop Chrome 1280 (prompt in settings). Offline only in the published app: registration refused in dev, iframes and Lovable preview hosts (platform rule), plus `?sw=off` unregisters.

## mechanisms
`loadOnce`, `reportOnDemandFailure` (registration failure → shell notice), tokens `--primary`/`--background`, settings page parts, conformance kit (`kit.ts`, allowlist format, wired.test.ts caller line).

## premises
1. "theme_color from the design tokens, never a typed colour": a JSON manifest and `<meta name=theme-color>` cannot read a CSS variable; the manifest must carry a literal. Proposal: hex from the tokens' own comments (`--primary` #1E5A43 `styles.css:315`, `--background` #EEF3EF `:309`), and the census fails when the manifest's hex differs from the token comment. Ruling needed.
2. "cache name tied to the build": `public/` is copied verbatim, so the version reaches the worker by its registration URL, not by text substitution (no plugin, G2).
3. Platform rule conflict: the Lovable PWA guidance prefers vite-plugin-pwa over a hand-written worker; G2 (no package) is your ruling, so I follow it and keep the platform's preview guards.
4. "offline page": none exists; caching `/`'s SSR HTML would replay a feed. `public/offline.html` is static, so its words cannot be keys (D1): it carries the two supplied texts (EN+AM) literally, and `check-hardcoded-strings.sh` needs an allowance line for it. Ruling needed.
5. ACT-034 commit: CI (GitHub Actions) exposes `GITHUB_SHA` → first 12 chars. The Lovable publish: I cannot confirm any commit variable from here; fallback UTC stamp `YYYYMMDDTHHMMSSZ`. Both fit `^[0-9A-Za-z._-]{1,40}$`.

## callee-codes: not applicable — no database call.
## whole-app-calls: none new.
## findings
- `src/lib/schemas/error-report.ts:35-37` a sibling field is capped at 20 chars; appVersion at 40 is fine.
- Two worker kinds must stay apart: none exists today.
## gate-reach: no gate changes.

## user-cases → tests
offered → INST-1 (click calls prompt()); installed (`appinstalled` / display-mode standalone) → INST-2 hidden; dismissed → INST-3; not offered (desktop Firefox) → INST-4 nothing drawn; in-app browser → INST-5 nudge; iPhone → INST-6 hint; offline → SWR-1..3 (mayCache refuses /api/, Authorization, non-GET) + census SWC-1..4 (icons exist, cache name from version, /api/ excluded, offline.html precached). Widths 360/768/1280 in component tests by container width; the worker's real offline answer is a browser test (Cursor, e2e/**).

## queued
`rg "REQ-039|installable|manifest"` → `briefs/cursor-bundle-c3b.md:42,86`, `briefs/cursor-bundle-c3a.md:7`, `reports/cursor-bundle-c3b.report.md:90` (+§13 list). REQ-039 left there; built here.

## new keys (English; Amharic from you)
- settings.app.install.action: "Install app"
- settings.app.install.help: "Add ethio.com to your home screen."
- settings.app.inApp.hint: "To install, open this page in Chrome."
- settings.app.ios.hint: "To install, tap Share, then Add to Home Screen."
- (offline.html literal) "You are offline. Pages you opened before still work."

## conflicts and questions
1. OPEN — where Install lives: proposed /settings (one part "App"), not the ☰ menu (menu rows stay navigation). Agree?
2. Premise 1 literal hex with census, premise 4 offline.html literal words + allowance.
3. `public/**` and `vite.config.ts` are outside my ROLE's named areas; your task opens them — please confirm in the ruling.
