# The installable app (REQ-039, Lovable L7)

A person can install ethio.com, open it from the home screen and, after one visit, see the offline
page when the network fails. No package (G2): a manifest, four icons and a hand-written service
worker.

- **Manifest:** `public/manifest.webmanifest` — name and short name `ethio.com`, `start_url` `/`,
  `display` `standalone`, `theme_color` and `background_color` the hex in the tokens' own comments
  (`--primary`, `--background`, `src/styles.css`), four icons (`icon-192.png`, `icon-512.png`,
  `icon-maskable-512.png` maskable, `apple-touch-icon.png` 180). The icons are the operator's files,
  proven by sha256; a new app icon replaces the four files and nothing else.
- **Head:** `src/routes/__root.tsx` links the manifest and the apple-touch icon and sets
  `theme-color` (the same hex as `--primary`).
- **Offline (INC-1774):** nobody asked for the worker, so on a device that is offline its download
  waits for the network (`src/lib/when-online.ts`) and says nothing.
- **Worker's browser test (INC-1416):** `e2e/app-worker.spec.ts`, tagged `@webkit` (AW-1 → AW-4): the
  registrar's chunk is held, released or refused by its address; a page left by a navigation or by
  a link while it is held reaches the next page with no notice and no error of its own; a worker
  registered by hand is removed by the registrar (the E2E build's refusal, the positive control that
  the registrar ran); a refused download is said through `reportOnDemandFailure`. What a page said
  while it was being left (WebKit reports its cancelled download as a failure) is recorded as the
  test's `said-while-left` annotation, never as the next page's.
- **Worker:** `public/sw.js`, registered as `/sw.js?v=<version>` by `src/lib/sw-register.ts`, which
  the root fetches after the first paint through `loadOnce`; a failed download or registration is
  reported through `reportOnDemandFailure` (the shell's one notice). Refused, and our `/sw.js`
  registration removed, in development, inside a frame (the editor's preview) and with `?sw=off`.
  The E2E build (`isE2E`) is refused as development is, so its fetches reach Playwright's route
  stubs (INC-1415). Caches are named `ethio-shell-<version>` and `ethio-assets-<version>`; activate deletes every other
  `ethio-` cache. Install stores `/offline` and the built files it names; built files (`/assets/`)
  are cache-first; pages are network-first and never stored, answered by `/offline` when the network
  fails. Never handled: `/api/`, a non-GET, another origin, a request with an Authorization header.
- **Offline page:** `src/routes/offline.tsx` — `offline.title`, `offline.body`, Try again
  (`common.tryAgain`, reads the page afresh); `noindex`.
- **Install:** `src/components/shell/install-control.tsx` on `/settings` (the App part), reading
  `src/lib/install-offer.ts`: Install when the browser fires `beforeinstallprompt`; nothing when
  installed or nothing is offered; a dismissed prompt is spent until the browser offers again;
  Telegram's or Facebook's in-app browser: open in Chrome; an iPhone: Share, then Add to Home Screen.
- **Version (ACT-034):** `vite.config.ts` defines `import.meta.env.VITE_APP_VERSION` — the first 12
  characters of `GITHUB_SHA` on GitHub Actions, else the build's UTC stamp (`20261130T131500Z`);
  `src/lib/app-version.ts` keeps it only when it meets the error report's `appVersion` rule. The
  error-report sender sends it; the worker's caches carry it. A Lovable publish exposes no commit to the build, so its
  version is the UTC stamp.
- **Guard:** `scripts/conformance/installable.test.ts` (SWC-1 to SWC-5) runs the worker in a vm and
  fails on a missing icon, colours that differ from the tokens, a cache not named by the version, or
  a handled `/api/`, sign-in-header, write or cross-origin request.
- **Limits:** offline works only in the published app (never in the editor's preview frame); the
  install offer's listener starts after the first paint, so a prompt the browser fires before it is
  missed until the next page load; the Telegram and Facebook detection reads the user agent, which
  not every in-app browser marks.
