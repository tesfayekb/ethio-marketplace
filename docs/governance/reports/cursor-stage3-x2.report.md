cursor-stage3-x2 — interim, at ruling 1's early push (the full report replaces this file at the end of the turn)

Review: READY · 0 BLOCKER · 2 MAJOR · 5 MINOR · on 44e2428 · tree da8185933321115993cf37fbcb43cfbc93b5dce8

## What this push carries

- Ruling 1 (`docs/governance/briefs/cursor-stage3-x2-ruling-1.md`), the types patch, file 13 with the words of the
  ruling's patch, one line in file 13's proof, and twelve admin pages' ceilings.
- File 13: `supabase/migrations/20261223231200_6a0c94f2-5d17-4b83-9e2a-c83f51d7b213.sql`, sha256
  `5cc97794c4631232561745d9c7f8c91897cd80767d27a6607c37851b81a343bd`.
  Apply `6a0c94f2`, expect mark `20261224031200`.
- `db:proof PASS (production-shaped) — applied 743/743, the turn's 13 file(s) applied after the reference rows were
  planted, acceptance check OK (196 write doors), CLI 2.120.0, cold, 182 s`
- `checks: 39 PASS · 0 FAIL · 30 NOT RUN · 1037s`

## Departures

- The types patch also adds `find_bench`, `find_passing` and `find_takes_periods`.
- File 13's proof failed on `db:proof` with `badValue:country`: its scratch country had no market row. One line was
  added to the proof block (`INSERT INTO public.markets … 'open' … ON CONFLICT DO NOTHING`); no function changed. The
  file's sha256 is therefore not the patch's.
- Twelve admin pages' ceilings rose by one (the patch's words): `/admin`, `/admin/`, `/admin/ai`, `/admin/audit`,
  `/admin/errors`, `/admin/monetisation`, `/admin/notices`, `/admin/safety-stop`, `/admin/safety_/exceptions`,
  `/admin/safety_/log`, `/admin/screening`, `/admin/users_/$userId`. Each line names its cause.

## Open from the self-review

- MAJOR: `src/server/messages/contact-hold.ts` reads the other side by "not me"; it is changed in STEP 5.
- MAJOR: the feature guides under `docs/features/` are not written yet.
- MINOR: files above 25 KB; `checkContactPref` refuses `preferred`; allowance lines that wait for STEP 5 or LX2; no
  query plan measured for the new lists; the lock orders not run with two sessions at once.

## CI

The staging preflight is red until file 13 is applied.
