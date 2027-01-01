RECORDS TURN R23 — everything since block S97 into the repository, and every finding's later word: spec-ledger block S98 (records turn R22; the pull requests since; DEC-634 to DEC-758, DEC-850 to DEC-949 and DEC-970 to DEC-992; the lanes' Records sections, which the apply script reads from the reports themselves, word for word), the findings since INC-1609 from the three chats' running records with their later words, the later words of older findings a lane closed, the register rows from the lanes' Records, the changelog, the roadmap, the launch gate's section, system-state, instructions v1.22 and v1.23 and the slips in docs/governance/instructions-amendments.md, the Privacy text's four lines on automated decisions in both languages, the page of the Stage 3 review's fixes, the handoff, this brief and its records list.

Base: dev 296c4ba9c

THE DATA travels as ONE ATTACHED FILE, `records-turn-r23.sh`: a plain-text bash script in which every data file stands between its own marker lines as a quoted heredoc; it writes them to `/tmp/r23/r23-data/` and ends with `sha256sum -c data-shas.txt`. The message names its sha256. Copy the attachment into your sandbox with your copy tool, byte for byte (never retyped, never opened and rewritten). If the tool writes only inside the repository, copy it to `.r23-in/` at the repository root, and delete that folder before the turn ends: it is never committed.

IN THIS ORDER (your branch is `lovable/next`; your sandbox's `edit/<id>` name is never a stop)
1. Check the base: `git rev-parse --short=9 HEAD` prints 296c4ba9c. A platform commit of your own made before you start counts as dev's head only if `git diff --stat 296c4ba9c` shows no record path and no path under `scripts/`. Otherwise STOP and say so: every sha256 below assumes that base.
2. Check the copied file by `sha256sum` against the message's line; run it with `bash`; then, from the repository root, `python3 /tmp/r23/r23-data/r23_apply.py /tmp/r23/r23-data .` once, and `sha256sum -c /tmp/r23/r23-data/expected.txt` (every line OK).
3. A STOP line from the script, or a mismatch, is a STOP: report it and change nothing by hand.
4. Commit what the script wrote, titled "Records turn R23: block S98, the findings since INC-1609 and every later word".
5. Then `bunx prettier --check docs/tracking/incidental-findings.md roadmap.md docs/_changelog.md` and `bunx vitest run scripts/conformance/open-items.test.ts src/features/legal/legal-markdown.test.ts --reporter=verbose`; copy the two lines that open with `[OPN` into your reply.
6. LAST STEP: write back from 296c4ba9c every path outside the ones the script printed that the platform changed (`.lovable/**`, `package.json`, `bun.lock`, `src/integrations/supabase/**`), commit that, and paste `git diff --name-only 296c4ba9c HEAD`. The tests that need `git init` are the supervisor's to run on its own clone: do not run them.

THE RULES
- These files are the supervisor's records, imported word for word (G11, G41). Never edit their text, numbering or formatting. A defect you notice in them goes in your reply under FINDINGS, unchanged in the files.
- Your reply: step 2's last lines, step 5's lines, step 6's list, FINDINGS (or "none").

The supervisor then reads the commit in a fresh fetch, opens the pull request into dev with the body line `Records list: docs/governance/briefs/records-turn-r23.records.sha256 sha256 ad3bd1b7f7c361e039dd767311a4b5af300a2d3fbd68723a27317e25baba6234` (the Lovable branch guard's records exception, DEC-432), and merges it after CI is green (DEC-622).

THE OPERATOR'S TIME: hands none for this task; wait none; again never

EXPECTED (step 2; this brief's own line and its list's are in `expected.txt`)
99ef67bbaf299f9eceb3dcaa587b874c371e078891d6e0aaa129477201aa57aa  docs/_changelog.md
abb94d044538d5dd197a9fc2d30aa6c708d7e1e6f32960bdfa7de0d5e4f63afd  docs/governance/handoffs/2027-01-01-records-turn-r23-handover.md
b872e62bfea34c1fa91edf25eade201638f882b0d7448ae698f51930d4ee0472  docs/governance/instructions-amendments.md
36873a65f5aebe7a2887cf106d385feaf9696028e668aa43d808faf57758bbd7  docs/governance/launch-gate.md
31cd25eab08ed6cf08a9dbdca7f94c9fe867880915472a8a48cd495cd1bc1a82  docs/governance/mechanisms.md
4b0bfafd87a94b6c8c698ef642683a1bd410ca5c22bebc3adb33ef9678be66f0  docs/governance/reviews/stage3-review-fixes.md
8ee5171c1a9478841874ae98dab582b5874f34653eb816a06d1cfea54d7c766a  docs/governance/system-state.md
c57d2e196262293e3869346b977136907853c0aed715819bd102fac52846b2be  docs/spec/legal/privacy-policy-v1.am.md
b47a8c7e2a1469bcdd11b35021731f98e156b5389a647b48a8b93b2ee54aa205  docs/spec/legal/privacy-policy-v1.en.md
a667213de6207366e529312ad227a08213968283e1ea525ab450bef25a20086f  docs/spec/spec-ledger.md
ae4a25a8748ac5da305adf56bd05e3a92a48e1bf70fbae9a29a711cbbc0aa97c  docs/tracking/incidental-findings.md
35aa4bf0ce540daf2fa4436384abc9bea1580410c37573c91c77f05a803da2ff  roadmap.md

CHECKED (records turn R23, base 296c4ba9c; the turn simulated on a fresh worktree of the base by r23_apply.py, 14 paths, and run again from the attached file alone on a second one, the same tree byte for byte): the census scripts/conformance/open-items.test.ts passes (1748 findings headed, 766 with a status, OPN-4 996 against 996); the whole `bunx vitest run scripts` on the simulated tree of the build before #313's merge line: Test Files 240 passed (240), Tests 1388 passed (1388); src/features/legal/legal-markdown.test.ts passes; prettier --check on the formatted files: All matched files use Prettier code style!; the added text swept for keys, tokens, telephone numbers and addresses: none but the site's own sending address
