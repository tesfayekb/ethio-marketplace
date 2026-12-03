# Records turn R19 — brief (sha256 4190db887c1629bf1ce8002ece80f99d4ecbb6294eec18dabdba8b6ae89b7ded)

````text
RECORDS TURN R19 — the records of block S94 brought into the repository (G41), run by Lovable from the supervisor's package (DEC-432), in TWO PARTS on `lovable/next` and ONE pull request; its data travels as plain text inside 9 messages (the operator's word of 2026-12-02). This is the second sending: it replaces every R19 message sent before it in this chat, and none of those is run. PART 1 — spec-ledger block S94 (records turn R18 landed; the merged lanes #107 → #164; DEC-475 → DEC-543, ACT-034 → ACT-036; the Records section of every lane report of the block, word for word, which the apply script reads from the reports themselves), INC-1304 → INC-1461 (each with the lanes' Records lines that name it and the supervisor's later word, records turn R18's form) and the later words of 46 older findings, the register rows from 185 (from the lanes' register lines), the changelog, the roadmap (records turn R18, the order of 2026-11-25 and the instructions v1.20 ticked; the order of 2026-12-02 and this turn added; line 3 names this brief), system-state, the launch gate's lines of 2026-12-02, this brief and its records list. PART 2 — the version notes of the instructions v1.20 and v1.21, the rules in force since v1.19 continued (2026-11-25 → 2026-12-02), the slips S794 → S965, the handoff of 2026-12-02 and the Knowledge mirror v3.18. Records only: no code, no migration, no plan phase. No other lane is open.

Base: dev b442922d3

THE DATA travels as PLAIN TEXT inside the messages (no archive, no encoding), 9 messages in all: part 1 in messages 1 to 7, part 2 in messages 8 and 9 (a message holds at most 95,000 characters, S794; each message says which it is). Every data file stands between its own marker lines as a quoted heredoc (`cat > <file> <<'R19_EOF_<NAME>'` … `R19_EOF_<NAME>`); run each message's commands exactly as they stand, by a scripted copy of the message text, never retyped. Each message ends with a `sha256sum -c` of every file it wrote: a FAILED line is a STOP, and nothing is written in the repository. Part 1's files go to `/tmp/r19/r19-data-1/`, part 2's to `/tmp/r19/r19-data-2/`: `plan.json`, the record files, `r19_apply.py` (the supervisor's script: read it, change nothing in it), and the sha256 list of the folder, `data-shas.txt`, with `expected.txt`, both written by the message that runs the part. Your sandbox's `/tmp` does not survive a turn (S939), so the last message of each part first rebuilds its folder in its own turn, by running the blocks of the part's earlier messages again from this chat (by script, never retyped); a rebuilt file that is missing or changed is a STOP. Every other message after the first of its part first runs the message before it again from this chat and checks it, so a chat read that fails shows at that turn, not at the part's last message.

PART 1, IN THIS ORDER (your branch is `lovable/next`; your sandbox's `edit/<id>` name is never a stop)
1. Check the base: `git rev-parse --short=9 HEAD` prints b442922d3. A platform commit of your own made before you start counts as dev's head only if `git diff --stat b442922d3` shows no record path. Otherwise STOP and say so: every sha256 below assumes that base.
2. Message 1 saves files only; messages 2 to 6 first run the message before each again from this chat and check it, then save their own files; each ends the turn. Message 7 rebuilds the folder from messages 1 to 6, saves its file, writes `data-shas.txt` and `expected.txt`, and then, in `/tmp/r19/r19-data-1`, runs `sha256sum -c data-shas.txt`: every line OK, or STOP.
3. From the repository root run `python3 /tmp/r19/r19-data-1/r19_apply.py /tmp/r19/r19-data-1 .` once. It checks every file it changes against the base, writes the records and the records list, and prints one sha256 line per path. Then from the repository root run `sha256sum -c /tmp/r19/r19-data-1/expected.txt`: every line OK. A STOP line from the script, or a mismatch, is a STOP: report it and change nothing by hand.
4. Then the steps under BOTH PARTS, and end the turn: the platform commits (records turn R18's form). The commit then holds exactly the paths step 3 printed.

PART 2, IN MESSAGES 8 AND 9 (the supervisor sends them after reading part 1's commit and names that commit in them)
5. `git rev-parse --short=9 HEAD` prints the commit the message names; otherwise STOP.
6. Message 8 saves files only and ends the turn. Message 9 rebuilds the folder from message 8, saves its files, writes `data-shas.txt` and `expected.txt`, and in `/tmp/r19/r19-data-2` runs `sha256sum -c data-shas.txt`: every line OK, or STOP.
7. From the repository root run `python3 /tmp/r19/r19-data-2/r19_apply.py /tmp/r19/r19-data-2 .` once, then `sha256sum -c /tmp/r19/r19-data-2/expected.txt`: every line OK; a STOP or a mismatch is a STOP.
8. Then the steps under BOTH PARTS, and end the turn: the platform commits.

BOTH PARTS
- These files are the supervisor's records, imported word for word (G11, G41). Never edit their text, numbering or formatting. A defect you notice in them goes in your reply under FINDINGS, unchanged in the files.
- Run `bunx prettier --check docs/tracking/incidental-findings.md roadmap.md docs/_changelog.md` (part 1 only; `docs/spec/` and `docs/governance/` are prettier-ignored). It must pass; the supervisor ran it on the simulated result. The tests that need `git init` (`scripts/conformance/briefs.test.ts`, `scripts/ci/docs-only.test.ts`) are the supervisor's to run on its own clone (S795): do not run them.
- As the last step of each turn, write back from b442922d3 every path outside the ones the script printed that the platform changed (`.lovable/**`, `package.json`, `bun.lock`, `src/integrations/supabase/**`), and list the paths (INC-1168).
- Your reply: steps 2 and 3 (or 6 and 7) with their last lines, `git diff --name-only b442922d3`, the prettier line, the write-back list, FINDINGS (or "none").

The supervisor then reads both commits in a fresh fetch, runs the two `git init` tests and the repository's checks on the head, opens the pull request into dev with the body line `Records list: docs/governance/briefs/records-turn-r19.records.sha256 sha256 14e63055ce5253bc255e610dcb6889c395a653e8f1afed263db5dce98b43d2a3` (the Lovable branch guard's records exception, DEC-432), and the operator merges after CI is green.

EXPECTED, PART 1 (step 3; this brief's own line is in `expected.txt`)
113d9ab522b8cf0caf2457fdf64110b9d454b2d0b3757ca2648f535249eee863  docs/spec/spec-ledger.md
f10959cda639a6216f2e46fc8434b84e07a6843b71f766a4082e806f376b6867  docs/tracking/incidental-findings.md
69f1e946d255b817d2f08cf24bcc8688bfd75e1dc676b55c5166d376a3ffb542  docs/governance/mechanisms.md
ac18112714e3d407eb38f2b7d70c3425275a08f895942ce5457827ee38972e51  docs/_changelog.md
6a0f010a72c30b66c0b058fa44c0972728138c8bd24493251c3334786a022728  roadmap.md
0897c289f3ed9d321f902e249398e3aeb6449b62879a8c0d6eb45f0eaf79db8f  docs/governance/system-state.md
d7b735ce03da72076f4ef3590a59c9b4a3049bc649f77f58c0b3669e19ac407f  docs/governance/launch-gate.md
14e63055ce5253bc255e610dcb6889c395a653e8f1afed263db5dce98b43d2a3  docs/governance/briefs/records-turn-r19.records.sha256

EXPECTED, PART 2 (step 7)
1d7ca72d33d6c7387ecb0b6a374a169f4eb85cdf0b4e2b4727c102c78c13c2df  docs/governance/instructions-amendments.md
c1c051c43d58311ff29b8d8c4f4403e78b4662b12ca8aa89abf24c6010aaf530  docs/governance/handoffs/2026-12-02-records-turn-r19-handover.md
f764c287b2cbeab5d2eccdd0b2c090052e141bae7e5f03f3c48f343d256f21ae  docs/governance/lovable-knowledge.md

CHECKED (records turn R19, base b442922d3; the two parts simulated on a fresh worktree of the base by r19_apply.py, the expected lines above its output; written by build/checked.py from each command's output): check-go at the simulated head 31ba165a9: no finding; scripts/conformance/briefs.test.ts and scripts/ci/docs-only.test.ts: Tests  38 passed (38); bunx vitest run scripts: Tests  1046 passed (1046); prettier --check on the 2 files the turn writes that prettier does not ignore (docs/_changelog.md, roadmap.md): All matched files use Prettier code style!; find_entries.py on the three ledgers as applied: 479 entries; 0 not found word for word; 0 blocks missing from the files; later words and Records lines: 158 INC sections read, 256 quotes checked, 0 failing; ACTs named by lanes: 0 failing; launch-check.py with the later words: 101 numbers on the list, 157 later words read, 27 allowance counts recounted, nightly names ['INC-1175'], 0 failing (11 older numbers kept, each with its read reason); problems.py on the addenda written at R19 (87 → 92): 68 entries read, 0 incomplete; numbers.py on addendum 92 against the next free that stood before it (DEC-544, INC-1460, S961, ACT-037): pass (1 assigned); the next free after it: DEC-544, INC-1462, S966, ACT-037
````
