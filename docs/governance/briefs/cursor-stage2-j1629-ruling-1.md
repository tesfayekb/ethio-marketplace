RULING — cursor-stage2-j1629, stop 1: the one file applied on ethio-staging and read back; the client types patch; one list line; your notes answered; continue with STEP 3. Base: cursor/stage2-j1629 cc05589ff

**MODEL — Claude Sonnet 5.5, in the SAME Cursor chat (the brief's ONE CHAT, DEC-628 E).** This ruling is the continue; work from STEP 3.

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage2-j1629-ruling-1.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier A.

FLAGS (the lane's, unchanged): no-package-change, no-agents-change, no-new-string.

1. CONTINUE. Stop 1 is read and accepted. The file `d293f92d` (sha256 `29af4c81627e40937facca7aaa5f2ee07b18e9d979e72714ac5f55c7f81545f5`, the value your report gives) was read whole before any apply: the pre-checks of the previous mark and the two live bodies, each redeclared body diffed against the body it replaces (the out-of-tries branch alone differs), the proofs' sentinel rollback and scratch rows, the grants and the mark. It is on ethio-staging (the operator's paste, 16 Dec) and read back: the mark `20261216100000`; `screening_claim` md5 `be6c956c686b60e528a06a658c16841e`, `screening_test_claim` md5 `006ca3436976dbd959c6203a4c72112e`, `screening_spent_stage` md5 `7bcc797bd0a92ce22092d98652cc888a`; both doors definer and volatile as before, the new function immutable; anon and authenticated execute none of the three, the service role all three; no scratch row left.

2. THE TYPES: `git apply` the file `cursor-stage2-j1629-types.patch` from this ruling's folder (sha256 `56f494dbb4796ce18b36ec2ecb79f88aa9ab0b510f0e99268eda4e0cf72024af`). It adds one entry to the public schema's Functions, `screening_spent_stage`, in its alphabetical place, rendered by the generator's line rule from the signature read on ethio-staging; it changes no other line.

3. ONE LIST LINE, in scope, with this exact text. `WORKER_FUNCTIONS` in `e2e/helpers/screening-reads.ts` holds the worker's doors and the helpers beneath them, and the new function is such a helper. Right after the line of `screening_proof_read`, add exactly this line: `  ["screening_spent_stage", { p_stage: "first" }],`. Name it under Departures.
OWED RUN: the specs that import `e2e/helpers/screening-reads.ts` at the Base are `e2e/screening-photos.spec.ts`, `e2e/screening-pipeline.spec.ts`, `e2e/screening-test-sets.spec.ts` and `e2e/screening-words.spec.ts`; the list `WORKER_FUNCTIONS` is read whole by SCP-2 in `e2e/screening-pipeline.spec.ts`; run SCP-2 by id after the line, with the types patch in.

4. YOUR NOTES, ANSWERED.
   - Next call, not same call: accepted as built. Do not build the same-call variant.
   - The 68 KB file: stands as one file, as briefed.
   - Proofs (c) and (e) not shown red on a mutated body: accepted; name it under Limits.
   - The guard's form (the migration's own proofs): accepted, as the brief's register row says.

5. YOUR TWO FINDINGS, NUMBERED. Add both to the brief's RECORDS for §14, word for word.
   - "INC-1633 OPEN (found by cursor-stage2-j1629 at its stop, 16 Dec): `screening_route_core` gives every clean second pass the reading disagreement, so a job moved to the second judge by `screening_spent_stage` carries that reading although no first judge answered. Owner: the judges lane before launch."
   - "INC-1634 OPEN (found by cursor-stage2-j1629 at its stop, 16 Dec): the ad-translation job ends its tries on a literal 3 where the screening queues read the `tries.max` dial. Owner: Cursor's next database lane before launch."
   Change neither in this lane.

6. THE RUN ON YOUR STOP: run [49755870256](https://github.com/tesfayekb/ethio-marketplace/actions/runs/49755870256) on cc05589ff failed one job, the staging preflight ("STAGING BEHIND"), because staging was behind until the operator's paste. Do not re-run it; your final push runs it again.

7. YOUR SCRATCH: `/tmp/ethio-scratch/cursor-stage2-j1629/` is yours; remove it at the end of STEP 4, after the gate, and say so in the report.

8. THEN STEPS 3 TO 5, as the brief writes them.

CHECKED (cursor, base cc05589ff, head cc05589ff+edits): `720 test files run, Tests  5360 passed (5360);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 2 changed files, no ERROR)` — `presend.sh` on a worktree of cc05589ff holding the types patch and the `WORKER_FUNCTIONS` line; the read-back of ethio-staging by the Supabase connector after the paste (gate/db-reads.jsonl).
