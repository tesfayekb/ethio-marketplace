# Local backend proof (non-gating)

- Commit: `c8364ecc0a5e3fae92e85e7cc48ae8c20e221bb7`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53245824155

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| email | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| webkit | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 2 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 3 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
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
- Database session samples during each start (INC-944): smoke not run, email not run, webkit not run, 1 not run, 3 not run, 4 not run, 5 not run, 6 not run, 7 not run, 8 not run, 9 not run, 10 not run, 11 not run, 12 not run, 14 not run, 15 not run, 16 not run, repeat not run
- Lane plan (DEC-375 b): no evidence; planned/test seconds: 1 ?/not run, 2 ?/?, 3 ?/not run, 4 ?/not run, 5 ?/not run, 6 ?/not run, 7 ?/not run, 8 ?/not run, 9 ?/not run, 10 ?/not run, 11 ?/not run, 12 ?/not run, 13 ?/?, 14 ?/not run, 15 ?/not run, 16 ?/not run
- Teardown:
  - smoke: not found
  - email: not found
  - webkit: not found
  - 1: not found
  - 2: no evidence
  - 3: not found
  - 4: not found
  - 5: not found
  - 6: not found
  - 7: not found
  - 8: not found
  - 9: not found
  - 10: not found
  - 11: not found
  - 12: not found
  - 13: no evidence
  - 14: not found
  - 15: not found
  - 16: not found
  - repeat: not found
- Working copy:
- skipped 20260922120000: never applied on hosted (INC-266); 20260922121913 restates it
- patched 20260830091427 (10d1e2493220 -> ec49d56298cd): the service_role proof checks each table by oid
- patched 20260830091455 (ad9ad9937fb4 -> b84ca0b721a1): the service_role census checks each table by oid
- patched 20260924084437 (e04f82beab8f -> 29f7e1b761d4): PROOF 5 reports the size instead of refusing
- patched 20261029073342 (3dd11fa31551 -> 4287abad5fa3): CL-3's ahead check reads the clock just before the call (INC-1028, DEC-316)
- fixture 00000000000001: hosted defaults: no browser-role default grants; the platform's RLS event trigger (needed by 20260911223744 and by every table created without its own ENABLE ROW LEVEL SECURITY)
- fixture 20260809010129: four accounts: the bootstrap account by its landed e-mail and id, and three plain ones ([e-mail]); the auth server's text columns '' (INC-808)
- fixture 20260917112955: the currencies of ET, US, GB, DE, KE and CA (ISO 4217), which no migration sets
- fixture 20260921092129: a 'voltage' definition with the three digit-led values the proof names
- fixture 20260927045939: home country ET for the three plain accounts
- fixture 20260929201600: the sub-city Bole under Addis Ababa
- Parity:
not written
- Status:
certutil: present

## Lane smoke
- Step failure:
Step backend: outcome cancelled
  
- No JSON results; smoke skipped

## Lane smoke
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
Seeding globals from roles.sql...
Starting containers...
Waiting for health checks...
```

## Lane email
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane webkit
- Step failure:
Step restore-backend-images: outcome cancelled
  (no log kept by step restore-backend-images)
- No JSON results; smoke skipped

## Lane 1
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 3
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 4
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
Step backend: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 7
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

## Lane 8
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 9
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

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
Step load-backend-images: outcome cancelled
  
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
