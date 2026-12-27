STOP — cursor-stage3-x3 STEP 8: the gate fails on dev's published job time (CF-JOBTIME-1); the last push is not made
DONE: stop 3's fix, committed as 71bdb24 (SIB-3 sends its own x-forwarded-for): prettier, eslint, typecheck clean,
the laws 1349 passed, SIB-3 2 passed in both projects
LEFT: the push, the pull request marked ready, every check green
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `05e61691471a22b34f0b1ea163535f338955e533` (short `05e6169`), dev
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T02:24:33Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52042246643

THE RED (`bun run checks` on 71bdb24: `39 PASS · 1 FAIL · 30 NOT RUN`; component tests 1 failed, 8578 passed):

```
FAIL  |unit| scripts/ci/job-time.test.ts > a job's time against its ceiling (cursor-stage3-x2) >
      CF-JOBTIME-1 no fixed-name job is past 80 in 100 of its ceiling on dev
AssertionError: expected [ Array(1) ] to deeply equal []
+   "Component tests took 993 s of its 1200 s ceiling (run 52042246643)",
```

THE CAUSE. Run 52042246643 is dev's own green push run on 05e616914 (#273). Its component tests job took 993 s; the
guard refuses past 960 s. The reporter published that time on `ci-evidence`, and every later run reads it. Dev's two
runs before took 604 s and 628 s, this branch's last run 597 s. Why that one run was slow is not established.

Nothing of this task is in that run. CI's component tests job on a push of this branch reads the same file, so it
would be red until a later green dev run publishes a time of 960 s or less. The one allowed push is therefore kept.

This stop report is committed and NOT pushed: pushing it would push 71bdb24 and be that push.

THE QUESTION. The guard, its times file and ci.yml are outside this task, and I changed none of them. Either:
(a) push once a later green dev run has published a time of 960 s or less, or
(b) the supervisor repairs the cause on dev first, then I push.

FILES (against the last pushed commit, 282421fdc):
e2e/staff-inbox.spec.ts
docs/governance/reports/cursor-stage3-x3.report.md
docs/governance/reports/cursor-stage3-x3.stop-4.md

Review: READY · 0 BLOCKER · 1 MAJOR · 1 MINOR · on 71bdb24 · tree 44e56e711ec2da1a905508d8c5e7217255af72bd

The MAJOR is the FAIL above. The MINOR is the one the report names.
