QUESTION — cursor-stage3-x2 STEP 3: one more red on the stop's pull request, `PHL-1`, waits for words (adds to `cursor-stage3-x2.stop-1.md`, which stays the migration stop)
DONE: STEP 0 to STEP 3 (as in stop-1); pull request 257 opened as a draft; its first CI run read
LEFT: STEPS 4 to 8
CI: run 51481695566 on `95752eb56`: FAILURE, completed 2026-12-24T01:36:35Z. 21 checks passed, 4 skipped, 2 failed: the staging preflight (expected) and Component tests (not expected, below). https://github.com/tesfayekb/ethio-marketplace/actions/runs/51481695566
FILES: the list of stop-1, and this file
Review: READY · 0 BLOCKER · 5 MAJOR · 6 MINOR · on a83b870 · tree c54e3adf6a6a3d87ff7ccf587226841b90961f84

The review line is stop-1's with one MAJOR more: the red below. No code changed since `a83b870`.

## The two reds

1. **E2E preflight (migration parity, staging)**: `STAGING BEHIND: apply 20261223231100_e5190b7c-….sql`. Expected
   (STOP REDS) until ethio-staging holds the twelve files.
2. **Component tests**: 1 file failed, 1052 passed (1053). The test is `PHL-1 every permission the door map and the
   panel markers name has its help line in en-admin.ts`, `src/features/permissions/permission-help.test.ts:62`. Its body:

   ```
   AssertionError: expected [ 'conversations:act', …(5) ] to deeply equal []
     "conversations:act", "conversations:read", "conversations:view",
     "standing:decide", "standing:view", "support:answers"
   ```

## The cause, and why it is not repaired here

`door-permissions.generated.ts` now names the new doors' permissions, and the test asks a help line
`admin.roles.perm.help.<resource>.<action>` for each. `am-admin.ts` is typed by `en-admin.ts`'s keys, so each line needs
its Amharic in the same change. The package holds no such words and I write no Amharic. The test existed at the BASE, so
it is not edited, and no fix was pushed.

## Correction to stop-1

- It names the preflight as the only expected red. There are two.
- It says the lack of words is held by allowance lines. That is true of `perm-vocabulary-allowlist.txt`, not of this test.
- Its list of `src` tests left out `src/features/permissions`, though the generated map there had changed. A run of that
  folder would have shown this red before the push.

## QUESTION (it widens question 2 of stop-1)

1. **The words of the six permissions PHL-1 asks**, EN and AM, with keys `admin.roles.perm.help.` + `conversations.view`,
   `conversations.read`, `conversations.act`, `standing.view`, `standing.decide`, `support.answers`. The pull request
   stays red until they land. My English, for the supervisor to take or change:

   | key's end | English |
   | --- | --- |
   | `conversations.view` | See who is in a conversation and how many messages it has, never the words. |
   | `conversations.read` | Read a conversation's words, with a reason. Each opening is logged. |
   | `conversations.act` | End a conversation or lift a block, with a reason. |
   | `standing.view` | See a person's strikes, limits and pauses, and the cases about them. |
   | `standing.decide` | Decide the cases about a person, and keep the age check's phrases. |
   | `support.answers` | Write, change and delete the help desk's saved answers. |

2. **The six permissions the test does not see**: `support:view`, `support:work`, `privacy_requests:view`,
   `privacy_requests:work`, `legal_requests:view`, `legal_requests:work`. Their doors take the permission from the case's
   desk, so they stand in `ROW_RESOURCE_DOORS`, which this test does not read. The role editor would show them with no
   help line, and adding the lines today would turn `PHL-2` red as stale. I propose that the ruling hands over their words
   too and allows one edit of the test: `askedPermissions` also reads `ROW_RESOURCE_DOORS`.

The twelve migration files do not depend on either answer: they can be read, and applied to ethio-staging, as they are.
