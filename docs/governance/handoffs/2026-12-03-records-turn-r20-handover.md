# Handoff 2026-12-03 — records turn R20 on Cursor C12's merge: one checked list of what is open, and its census

Written by records turn R20 (the supervisor's package, DEC-432). The successor reads, in this order: this file, docs/governance/system-state.md, the tail of docs/spec/spec-ledger.md (blocks S94 and S95), the root roadmap.md, the brief roadmap line 3 names, the ci-evidence branch and the tail of docs/tracking/incidental-findings.md (G53).

## Where things stand

- dev = main = `45c9eec96` (#163, Cursor C12: the accessibility audit on every page the crawl opens), its run 47057742202 green (its browser lanes skipped: run 47053658116 had proven the same tree on the pull request's head, every lane run). This records turn is built on it. Records turn R19 merged before it as `bd3b172aa` (#165), its run 47049745651 green.
- Cursor C12's seven accessibility allowance lines are `scripts/conformance/failure-crawl-allowlist.txt` lines 91 to 97, each ending 2026-12-31 (INC-1462; Lovable lane L12). Its two other findings, INC-1463 and INC-1464, are a Cursor lane's.
- DEC-544 → DEC-546 (the operator, 3 Dec 01:27 New York): Cursor lane C13 before 31 December (the three allowance lines a Lovable branch may not change, INC-1461's Cursor half, INC-1460's CI side); Stage 2's first Cursor bundle starts beside Lovable's close-out lanes and does not wait for them; the redesign is a stage of its own, placed later in the staged work.
- The nightly (G77): its newest run is 2 Dec's on `a3eee6bcd`, FAILED — the staging mail sink (INC-1175) and the Cloudflare parity smoke (INC-1459), both on the before-launch list. The Feed bench's last run is 29 Nov (yielded, nothing measured). The flake check's last run concluded success.
- ethio-prod and ethio-staging hold every migration through the mark 20261202010000 (read on 3 Dec); #165 and #163 hold no migration.

## What this turn changed

- The before-launch list is docs/governance/launch-gate.md, one file: its section of 2026-12-03 at the end names C12's findings, and the older lines above it were read against the findings' later words and the code at `45c9eec96` — the finished ones ticked with what finished them, the ones that still hold work saying what remains.
- The finished old lines of roadmap.md are ticked, each with what finished it; the order of work from 2026-12-03 replaces the order of 2026-12-02.
- `scripts/conformance/open-items.test.ts` (register row 229) fails when an unticked line of the launch gate or the roadmap names only finished findings without saying what remains, when an open finding is on no unticked line, when a finding from INC-1304 on has no status, or when the older findings without a status grow in number. A records turn that gives an older finding its later word lowers `OLDER_WITHOUT` in the same change.

## Next

- Lovable: lane L11b (the other count messages; `src/i18n/message-values-allowlist.txt` ends 2026-12-31), then lane L12 (INC-1462). Cursor: lane C13, then Stage 2's first bundle (docs/governance/stage2-spec.md, DEC-458). Then Stages 3 to 8.
- Every allowance line ending 2026-12-31 must be gone or re-ended by a decision before 2027-01-01, or every run goes red the day after.

## Facts recorded beside the numbers

The facts and the supervisor's own decisions (G17) recorded beside the numbers stay in the Project's running record, `claude/supervisor-running-record-2026-12-03-addendum-93.md` → `claude/supervisor-running-record-2026-12-03-addendum-99.md`; the numbers themselves are in spec-ledger block S95 (DEC), docs/tracking/incidental-findings.md (INC) and docs/governance/instructions-amendments.md §Slips.
