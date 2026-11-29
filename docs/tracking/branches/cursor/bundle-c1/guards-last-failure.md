# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46234601928
- Commit: `583a24af981208c0e352bd7faa612cfbcc861d92`
- Attempt: 1
- Written (UTC): 2026-11-29T07:01:43.111Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## First-paint bundle budget (gzipped ceiling) — failure

### Evidence lines

```text
dist/client/assets/use-retry-failed-D-d4dA4Y.js                    0.54 kB │ gzip:   0.36 kB
node_modules/.nitro/vite/services/ssr/assets/use-retry-failed-C5H26kyW.js                         1.45 kB │ gzip:   0.78 kB
[warn] `inlineDynamicImports` option is ignored because the `codeSplitting` option is specified.
dist/server/_ssr/use-retry-failed-C5H26kyW.mjs                    1.68 kB │ gzip:   0.90 kB
NEAR band failed (DEC-296):
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
    247.1 / 248 KiB  /admin/impersonation_/$sessionId
    295.9 / 297 KiB  /admin/legal
    292.0 / 293 KiB  /admin/legal_/$versionId
    295.7 / 296 KiB  /admin/legal_/edit
    340.8 / 342 KiB  /admin/listings
    341.6 / 342 KiB  /admin/listings_/$listingId
    424.4 / 425 KiB  /admin/listings_/$listingId_/edit
    282.3 / 283 KiB  /admin/locations
    324.7 / 325 KiB  /admin/monetisation
    323.1 / 324 KiB  /admin/places
    304.7 / 305 KiB  /admin/roles
    284.5 / 285 KiB  /admin/roles_/$roleId
    361.9 / 363 KiB  /admin/screening
    321.0 / 322 KiB  /admin/translations
    322.4 / 323 KiB  /admin/translations_/$lang
    302.7 / 303 KiB  /admin/users
    303.5 / 304 KiB  /admin/users_/$userId
    224.9 / 226 KiB  /auth
    210.7 / 212 KiB  /auth_/callback
    218.1 / 219 KiB  /auth_/reset
    228.8 / 230 KiB  /c/$slug
    232.9 / 234 KiB  /dev/primitives
    268.4 / 269 KiB  /dev/style
    209.6 / 211 KiB  /dev/tall
    254.6 / 256 KiB  /l/$slug
    213.6 / 214 KiB  /legal/$kind
    219.2 / 220 KiB  /legal/accept
    215.0 / 216 KiB  /legal/publishing
    316.2 / 317 KiB  /my-listings
    326.6 / 327 KiB  /my-listings_/$listingId
    411.8 / 413 KiB  /my-listings_/$listingId_/edit
    411.7 / 413 KiB  /post
    411.7 / 413 KiB  /post_/$listingId
    213.4 / 214 KiB  /privacy
    284.2 / 285 KiB  /settings
    213.4 / 214 KiB  /terms
Tier flag: card pages only (CF-TIER-3) — ok

NEAR band failed (DEC-296):
  /admin/countries: 320.7 KiB sits within the NEAR band (0.3 KiB) of its ceiling of 321 KiB — DEC-296: set it to ceilingFor(size) = 322
  /admin/legal_/edit: 295.7 KiB sits within the NEAR band (0.3 KiB) of its ceiling of 296 KiB — DEC-296: set it to ceilingFor(size) = 297
  /admin/monetisation: 324.7 KiB sits within the NEAR band (0.3 KiB) of its ceiling of 325 KiB — DEC-296: set it to ceilingFor(size) = 326
  /admin/roles: 304.7 KiB sits within the NEAR band (0.3 KiB) of its ceiling of 305 KiB — DEC-296: set it to ceilingFor(size) = 306
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/768570c1-6892-457a-aba7-649548118d0f' before making global git config changes
Adding repository directory to the temporary git global config as a safe directory
[command]/usr/bin/git config --global --add safe.directory /home/runner/work/ethio-marketplace/ethio-marketplace
[command]/usr/bin/git config --local --name-only --get-regexp core\.sshCommand
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'core\.sshCommand' && git config --local --unset-all 'core.sshCommand' || :"
[command]/usr/bin/git config --local --name-only --get-regexp http\.https\:\/\/github\.com\/\.extraheader
http.https://github.com/.extraheader
[command]/usr/bin/git config --local --unset-all http.https://github.com/.extraheader
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'http\.https\:\/\/github\.com\/\.extraheader' && git config --local --unset-all 'http.https://github.com/.extraheader' || :"
[command]/usr/bin/git config --local --name-only --get-regexp ^includeIf\.gitdir:
[command]/usr/bin/git submodule foreach --recursive git config --local --show-origin --name-only --get-regexp remote.origin.url
Cleaning up orphan processes

```
