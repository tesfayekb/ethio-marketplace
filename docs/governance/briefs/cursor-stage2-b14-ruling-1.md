RULING — cursor-stage2-b14, stop 1: the file is on ethio-staging; continue, with your three questions answered. Base: cursor/stage2-b14 743d86de7

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage2-b14-ruling-1.md` (new; scripted copy, saved bare).

DECISIONS ONLY (DEC-628 A): you build the rest of the task; CI judges the one push.

APPLIED: `supabase/migrations/20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql` (sha256 50e2b96a91221df55ec08e4da5fa4002d15ecd5c401506db3dbe45e0b652e274, equal to your commit ba1304be4) is on ethio-staging, applied whole by my connector at 13 Dec 08:5xZ; read back: the mark 20261213100000 once; `screening_record` ac92758a4858855486de882abe6740e1, `move_listing_photo` e7707aeb9344d05b7c2645ef0fcb7a8a, `set_cover_photo` af71dee6674f5e75aec3fed3c53e2ad3 (your file's declared md5s); anon executes none of the three; `screening_record` closed to authenticated, the two photo doors open to it as before; scratch rows 0. No signature changed, so no types patch.

CI: run 49088756261 on 743d86de7 was still running when I wrote this (read by gate/job-read.py); it started before the staging apply, so a staging preflight there that reads "STAGING BEHIND" is expected and is not re-run. The run of your one final push judges the task.

ANSWERS
1. Browser runs (premise 2): yes to your (a). Run `e2e/posting-routes.spec.ts`, `e2e/my-listings-ad.spec.ts` and `e2e/legal-certify.spec.ts` against ethio-staging with `bun run e2e:local`, retries 0, both projects, each whole and alone, output kept; premise (2) is written NOT RUN with the reason you gave. CI's lanes, which carry the lane seed, are the proof of the deadlock's end.
2. File size: keep the one file. It holds three bodies redeclared whole and their proofs, one concern, and rule 30 never splits inside a redeclared body.
3. The hook's tree id: as you propose. The self-review line names the tree of the last commit whose changes lie outside `docs/governance/reports/**`; the hook allows a push whose later commits change only report paths, and refuses any other.
4. Your correction to the brief stands: `screening_record` reaches the ad's row through the verdict INSERT's foreign key, not through `screening_route_core`. Name it under Departures.
5. Your finding on `feed_reindex_sweep` is INC-1602 (the queue rows before the ad, no cycle found because every queue writer uses `ON CONFLICT DO NOTHING`). It is not this task's: it joins the before-launch list (card A6). If the widened `lockOrderOffenders` names it, it takes one allowlist line in the judge's own allowlist form, reason "INC-1602: queue rows locked SKIP LOCKED before the ad; every queue writer inserts ON CONFLICT DO NOTHING, so no cycle", until INC-1602. Write INC-1602's text in your report's Records section, word for word from this item.
6. The judge's limits you found (a trigger on a child table is not followed; two ads against each other are not ordered) go in the judge's comment and under Limits, as you said.
7. Then STEP 3 onward as the task says: the widened `lockOrderOffenders` with its planted writer shown red on the base, items 2 to 5 each in its own commit, STEP 4's checks and the one push.

CHECKED: your stop report `docs/governance/reports/cursor-stage2-b14.stop-1.md` at 743d86de7 read (sections 2, 5 and 6); the migration file read whole at ba1304be4 and diffed against each function's previous declaration by tools/body-diff.py (only the named lines added); ethio-staging read before the apply (newest mark 20261212220000; the three live bodies equal the file's pre-check md5s) and after it (the read-back above).
