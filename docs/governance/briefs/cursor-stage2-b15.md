Stage 2, Cursor's task b15: INC-1582's door half — the safety log's door answers each row's ad title. Stage 2's last finding. One small task (DEC-628 C). Base: dev 7185bb553

Stem: `cursor-stage2-b15` (brief `docs/governance/briefs/cursor-stage2-b15.md` (new); report `docs/governance/reports/cursor-stage2-b15.report.md` (new)). Tier A (a redeclared staff door). FLAGS: no-package-change, no-agents-change, no-new-string. ONE MIGRATION STOP (card A5). ONE CHAT for the whole task (DEC-628 E).

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat (the design is written here, card A5).**

DESIGN: approved by the operator's words of 13 Dec 18:58 New York ("yes 1582"). The door `admin_screening_log` gains ONE key in each row's object, `'title', l.title`, read from the ad the verdict names; nothing else of its body, header, grants or refusals changes. The screen half (the cell drawing the title beside the id, and the census IDC-1) is Lovable's next lane and is not this task's: no file under `src/` changes here.

THE SYSTEM (G0)
CONCERN: a staff list names an ad by its title, with the id as the quiet second line, never by the id alone (INC-1529's class; INC-1562 was its second instance).
MECHANISM: the door's row object — `admin_screening_exceptions` already answers the ad's title in both of its lists: `l.title` at `supabase/migrations/20261211062200_37d58506-1f99-4a32-af0e-3c63890918f1.sql:57`; `admin_screening_log` is the one screening list door without it (`supabase/migrations/20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql`, its newest body, to be confirmed by your census).
CONSUMERS: the door `admin_screening_log`; its client reader in `src/features/admin-safety/safety-service.ts` (reads `listing_id`, ignores an unknown key; unchanged here); the browser tests that call it, `e2e/screening-pipeline.spec.ts` and `e2e/admin-services.spec.ts`.
COVERED HERE: the door's answer. LEFT: the screen's cell and the census IDC-1 — INC-1582's screen half, Lovable's lane after this merge.
CONFORMANCE GUARD: the migration's own proof (a scratch ad's verdict row answers the scratch ad's title; an ad outside the caller's markets answers no row, as today) and one browser assertion in `e2e/screening-pipeline.spec.ts`, where the log of a held ad is already read, that each row's `title` is the ad's title. The census of screens (IDC-1) lands with the screen half.
EXCEPTIONS: none.
FIVE LENSES — security: the title is answered only for rows the door already answers (the same market filter and the same `screening:view` check; no new grant, no new refusal); a title is the seller's own text and the screen draws it as text · performance: one join by primary key on at most 50 rows a page · failure modes: none new; the ad always exists (the list's own join) · consistency: the three screening list doors answer the ad the same way · future growth: none.
FORWARD-SCAN: Stage 3's lists follow the same form. REGISTER: a new row in the report's Records: "a staff list names an account or an ad by its name, the id as the second line" (the doors that answer the name; the census IDC-1 when the screen half lands).

GATE REACH: the log door's rows are gated by no switch; the held ad whose log `e2e/screening-pipeline.spec.ts` reads is made by that test's own seeded verdicts.

SEEDED GATES: none read by the new assertion; this task changes no dial or switch.

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/stage2-b15 origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-stage2-b15.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-stage2-b15.md (Stage 2 b15: the safety log's door answers the ad's title, INC-1582). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: the newest body of `admin_screening_log` in `supabase/migrations` with its md5; every reader of its rows by `rg -n "admin_screening_log" src e2e scripts`, the command and its hits pasted, each with what it reads after this task.
- definition: a screening list door is a staff-reader door of `screening:view` that answers rows naming an ad.
- tests: every test that compares a log row's whole object or its key list (an exact-object assertion would fail on the new key); each named with what it reads after this task.
- lists: `scripts/doors/manifest.txt`, `scripts/doors/permission-register.txt` and `scripts/public-surface-allowlist.txt` name the door; the signature, the permission and the grants do not change, so no line moves — confirm by running their tests.
- old-file-readers: not applicable — no answer key is removed or renamed; one key is added.
- second-readers: not applicable — no export moves between modules.
- chunk-graph: not applicable — no file under `src/` changes.
- environments: no new secret and no new setting.
- mechanisms: the door shell (`door_context`), the redeclaration form of rule 30 for a door (its body written out whole, md5 before and after, DEC-383).
- callee-codes: not applicable — the door calls no new function.
- cell-meaning: not applicable — no dial and no country cell changes.
- first-download: not applicable — no file under `src/` changes.
- premises: (1) the newest body of the door is the one in the file cited above, OPEN: your census answers it by md5; (2) no test compares a log row's whole object, OPEN: your census answers it; (3) INC-1582 RED-FIRST: STEP 3's browser assertion fails on the base's door (no `title` key in a log row) before the migration is applied locally, its output kept.
- whole-app-calls: not applicable — no route or screen changes.
- findings: anything major outside the task, file and line.
- gate-reach: as GATE REACH above.
- seeded-gates: as SEEDED GATES above.
- user-cases: not applicable — nothing a person sees changes until the screen half.
- permission-owner: not applicable — no new door and no new permission.
- queued: INC-1582's recorded Fix in `docs/tracking/incidental-findings.md`; b12's report (the item was assigned to it and never entered its task, S1213).

STEP 2 — ONE migration file (rule 30, the pre-stop scan): `admin_screening_log` redeclared whole from its live body with the one added key, every header attribute, the comment and the grants restated as they stand; proofs on scratch rows; then STOP with `bun run db:proof --fresh` PASS and the pairing line "apply <fragment> → expect mark <value>". The supervisor applies it on ethio-staging by the connector (no DROP, DEC-628 B), reads it back and sends "continue".

STEP 3 — after "continue": the browser assertion in `e2e/screening-pipeline.spec.ts` (inside the test that already reads the held ad's log, or a new test with a free id, DECIDE-AND-NAME), shown red on the base's door.

STEP 4 — the browser run, both projects, retries 0, the file run whole and alone against your local stack, its output kept: `e2e/screening-pipeline.spec.ts`. Then `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b15.md --at 7185bb553` (its output pasted); the self-review (rule 80); mark the pull request ready (`gh pr ready <n>`) FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`.

OWED RUN: `e2e/screening-pipeline.spec.ts`, whole; on CI, every lane. This task changes no helper under `e2e/helpers/`.

STEP 5 — the report while CI runs: rule 60's headings; §14 Records word for word; the operator's steps: the production apply of the one migration file after the merge.

DECIDE-AND-NAME: the test's id (free, grep-checked) or the existing test it joins; the proof's scratch rows; the commit titles; a list a census demands that this brief did not name (in scope, named under Departures, G60).

RECORDS: the register row named above; the changelog line "Stage 2 b15: the safety log's door answers the ad's title (INC-1582, the door half)"; INC-1582's later word "the door half FIXED in cursor-stage2-b15; the screen half is Lovable's" with its commit.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this task changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: the screen still draws the id until Lovable's lane lands.

CHECKED (cursor, base 7185bb553): `bun scripts/brief/check-go.ts` on this file at 7185bb553; gate/task-lists.py; the cited lines read at 7185bb553 (the door's body in `supabase/migrations/20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql`, the exceptions door's title at `supabase/migrations/20261211062200_37d58506-1f99-4a32-af0e-3c63890918f1.sql:57`, the cell `CutText` at `src/features/admin-safety/log-page.tsx:63`). Not run: a prototype of the migration, by DEC-628 A and D (the design is one added key; db:proof, the staging apply and CI judge it).
