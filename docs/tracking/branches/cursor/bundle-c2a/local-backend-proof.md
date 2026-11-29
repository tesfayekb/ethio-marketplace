# Local backend proof (non-gating)

- Commit: `09b2ae1eef64408ef281030e3bf45b95cc1228fb`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46258317966

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | no evidence (job did not finish) | — | — | — | — | — | — | — |
| email | no evidence (job did not finish) | — | — | — | — | — | — | — |
| webkit | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 1 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 2 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 3 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 4 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 5 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 6 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 7 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 8 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 9 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 10 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 11 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 12 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 13 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 14 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 15 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 16 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| repeat | no evidence (job did not finish) | — | — | — | — | — | — | — |
| TOTAL | — | — | — | 0 | 0 | 0 | 0 | 0 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: none 0 s
- Repeat lane (DEC-283): no evidence
- Database session samples during each start (INC-944): none
- Lane plan (DEC-375 b): no evidence; planned/test seconds: 1 ?/?, 2 ?/?, 3 ?/?, 4 ?/?, 5 ?/?, 6 ?/?, 7 ?/?, 8 ?/?, 9 ?/?, 10 ?/?, 11 ?/?, 12 ?/?, 13 ?/?, 14 ?/?, 15 ?/?, 16 ?/?
- Teardown:
  - smoke: no evidence
  - email: no evidence
  - webkit: no evidence
  - 1: no evidence
  - 2: no evidence
  - 3: no evidence
  - 4: no evidence
  - 5: no evidence
  - 6: no evidence
  - 7: no evidence
  - 8: no evidence
  - 9: no evidence
  - 10: no evidence
  - 11: no evidence
  - 12: no evidence
  - 13: no evidence
  - 14: no evidence
  - 15: no evidence
  - 16: no evidence
  - repeat: no evidence
- Working copy:
not written
- Parity:
not written
- Status:
not written

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
