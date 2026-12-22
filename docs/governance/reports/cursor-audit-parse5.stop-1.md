STOP — cursor-audit-parse5 STEP 1: the repository's hook refuses `bun update parse5`

DONE: STEP 0; STEP 1's census.

LEFT: STEP 1's change, STEP 2, STEP 3 (the completion report).

CI: dev at the base, read from `ci-evidence`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `4d521258a8d8b8ef6639057f12e8859ce9a05fc7` (short `4d52125`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-21T16:46:52Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50845924759
```

This pull request's own dependency audit job is expected to fail: the patch is
not in.

FILES:

```
docs/governance/briefs/cursor-audit-parse5.md
roadmap.md
```

Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on aa73c00 · tree 02746b5ef8d3857268a44554c212790548f192af

## The question

The brief's STEP 1 orders `bun update parse5`, then
`bun scripts/restore-lock-addresses.ts`, as one change. I ran the two together
and the hook refused the whole command:

> Refused by rule 50 (package-change): adding, removing or updating a package is
> a turn of its own, never part of another. A refusal is final: do not look for
> another way to do the same thing.

I made no other attempt. `bun.lock` and `package.json` equal the base
(`git diff --numstat 4d521258a -- bun.lock package.json` prints nothing).

**How is the lockfile change to be made?**

The conflict:

- Rule 50 lists "`bun add`, `npm install <pkg>`, `bun update` or any lockfile
  change the brief did not name". This brief names it.
- `.cursor/hooks/judge-packages.ts:51` refuses `bun update`, and `:39` admits
  only `add`, `remove`, `rm`, `install` and `i` in a package turn. No brief can
  admit `update`.

The ruling is also needed for STEP 2's `rm -rf node_modules`. I did not run it.
By its code the same hook refuses it (`.cursor/hooks/judge-programs.ts:8-9`,
`node_modules` itself is not build output), and rule 50 bars `rm -rf` outside
build output.

## The census so far

- Consumers, `rg -n '"parse5"|"entities"' bun.lock`: line 785 (`entities@8.0.0`),
  line 901 (`jsdom@30.0.1`, asks `parse5` `^8.0.1`), line 995 (`parse5@8.0.1`,
  asks `entities` `^8.0.0`). Both premises hold.
- The definition, `bash scripts/audit-gate.sh` on the base: fails on one high
  advisory, GHSA-wp8c-jm64-5g84 (`jsdom › parse5`); the recorded picomatch
  exception only warns.
- `bunfig.toml`'s 24-hour release-age guard does not stand in the way:
  `bun pm view` dates `parse5` 8.1.1 to 2026-11-07 and `entities` 9.0.0 to
  2026-10-29.

## Checks on this tree

`bun run typecheck` and `bun run lint` exit 0.
`bunx vitest run scripts --maxWorkers=2`: 210 files passed; 1274 tests passed,
1 skipped. `bun run checks` was not run: no code changed.
