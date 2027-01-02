# Local backend proof (non-gating)

- Commit: `501ba2251596e021150114416695387041dbdeb3`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53245032033

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | no evidence (job did not finish) | — | — | — | — | — | — | — |
| email | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| webkit | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 4 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 5 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 9 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 10 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 13 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 14 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 0 | 0 | 0 | 0 | 0 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: none 0 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): email not run, webkit not run, 1 not run, 2 not run, 3 not run, 5 not run, 6 not run, 7 not run, 8 not run, 10 not run, 11 not run, 12 not run, 14 not run, 15 not run, 16 not run, repeat not run
- Lane plan (DEC-375 b): no evidence; planned/test seconds: 1 ?/not run, 2 ?/not run, 3 ?/not run, 4 ?/?, 5 ?/not run, 6 ?/not run, 7 ?/not run, 8 ?/not run, 9 ?/?, 10 ?/not run, 11 ?/not run, 12 ?/not run, 13 ?/?, 14 ?/not run, 15 ?/not run, 16 ?/not run
- Teardown:
  - smoke: no evidence
  - email: not found
  - webkit: not found
  - 1: not found
  - 2: not found
  - 3: not found
  - 4: no evidence
  - 5: not found
  - 6: not found
  - 7: not found
  - 8: not found
  - 9: no evidence
  - 10: not found
  - 11: not found
  - 12: not found
  - 13: no evidence
  - 14: not found
  - 15: not found
  - 16: not found
  - repeat: not found
- Working copy:
not written
- Parity:
not written
- Status:
not written

## Lane email
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane webkit
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 1
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 2
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 3
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 5
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 6
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 7
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 8
- Step failure:
Step backend: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 8
## Migration/start failure
Last migration line: no migration reached
Cause:
```text
no ERROR/SQLSTATE line in the log
```
Server record (DEC-340): not captured (the apply did not begin)
Statement:
```text
no statement echo in the log
```
Last 20 lines:
```text
WARN: config section [inbucket] is deprecated. Please use [local_smtp] instead.
Starting database...
Initialising schema...
```

## Lane 10
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 11
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 12
- Step failure:
Step restore-backend-images: outcome cancelled
  (no log kept by step restore-backend-images)
- No JSON results; smoke skipped

## Lane 14
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 15
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 16
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
