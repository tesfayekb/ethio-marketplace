# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46225564333
- Commit: `055126745ad546b6102825450f29d751634fb311`
- Attempt: 1
- Written (UTC): 2026-11-29T04:45:41.173Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Build, typecheck, lint — failure

### Evidence lines

```text
[36;1m  *) echo "::error::actionlint self-test: the bad fixture failed for another reason"; exit 1 ;;[0m
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
+ react-dom@19.2.5
+ react-hook-form@7.73.1
+ react-resizable-panels@4.10.0
+ recharts@2.15.4
+ sonner@2.0.7
+ tailwind-merge@3.5.0
+ tailwindcss@4.2.4
+ tw-animate-css@1.4.0
+ vaul@1.1.2
+ vite-tsconfig-paths@6.1.1
+ zod@4.6.7

542 packages installed [1.67s]
##[group]Run bun run typecheck
[36;1mbun run typecheck[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
$ tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json
##[group]Run bun run format:check
[36;1mbun run format:check[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
$ prettier --check "src/**" "e2e/**" "docs/**" "*.{json,js,ts,md}"
Checking formatting...
All matched files use Prettier code style!
##[group]Run bun run lint
[36;1mbun run lint[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
$ eslint . --max-warnings 0
##[group]Run bun run scripts/e2e-select.ts --self-test
[36;1mbun run scripts/e2e-select.ts --self-test[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
e2e-select self-test OK: every spec is reachable; every area glob matches.
##[group]Run bun run scripts/check-root-routes.ts --self-test
[36;1mbun run scripts/check-root-routes.ts --self-test[0m
[36;1mbun run scripts/check-root-routes.ts[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
[root-routes] self-test: 12 allowed, 5 refused
[root-routes] sitemap[.]xml.ts → /sitemap[: five or more characters, no hyphen, not a site word
[root-routes] sitemaps.pages[.]xml.ts → /sitemaps: five or more characters, no hyphen, not a site word
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/da6a9819-e8a3-409d-929c-df2dbd5349a7' before making global git config changes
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
