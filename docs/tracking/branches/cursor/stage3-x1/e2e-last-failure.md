# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50640523490
- Commit: `315de1922700b7db2b61b83cd936483bbec4f9a3`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-07ef40eee43d… (0 read)
- Repeat: 106 of 1732 tests repeated — specs directly changed 5/5, importers of a changed helper 7/146; budget 1037 s
- Measured lane spread (DEC-375 b): mean 575 s, largest 687 s (lane 1, +19 %); within the 25 % limit
- Written (UTC): 2026-12-20T15:17:19.460Z
- Passed: 3547 · Skipped: 476 · Failed: 6
- Gating failures: 6 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 2
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `shard 7`
- Project: `mobile-360`

```text
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:04:29.001Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:04:28.748418+00:00","delivered_at":"2026-12-20T15:04:28.753+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:04:28.906+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:04:28.748418+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:28.896516+00:00","run_after":"2026-12-20T15:04:28.877629+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:28.962404+00:00","run_after":"2026-12-20T15:04:28.940368+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.711414+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.723765+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.746551+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.889465+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.897813+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.955321+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.963698+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:04:28.57+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:28.983+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:28.994+00:00"}]} after {"now":"2026-12-20T15:04:29.029Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:04:28.748418+00:00","delivered_at":"2026-12-20T15:04:28.753+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:04:28.906+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:04:28.748418+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:28.896516+00:00","run_after":"2026-12-20T15:04:28.877629+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:28.962404+00:00","run_after":"2026-12-20T15:04:28.940368+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.711414+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.723765+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.746551+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.889465+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.897813+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.955321+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.963698+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:04:28.57+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:28.983+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:28.994+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:04:29.001Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:04:28.748418+00:00","delivered_at":"2026-12-20T15:04:28.753+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:04:28.906+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:04:28.748418+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:28.896516+00:00","run_after":"2026-12-20T15:04:28.877629+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:28.962404+00:00","run_after":"2026-12-20T15:04:28.940368+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.711414+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.723765+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.746551+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.889465+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.897813+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.955321+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.963698+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:04:28.57+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:28.983+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:28.994+00:00"}]} after {"now":"2026-12-20T15:04:29.029Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:04:28.748418+00:00","delivered_at":"2026-12-20T15:04:28.753+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:04:28.906+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:04:28.748418+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:28.896516+00:00","run_after":"2026-12-20T15:04:28.877629+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:28.962404+00:00","run_after":"2026-12-20T15:04:28.940368+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.711414+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.723765+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.746551+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.889465+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.897813+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.955321+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:28.963698+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:04:28.57+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:28.983+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:28.994+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  371 |     const rowsRead = `before ${JSON.stringify(rowsBefore)} after ${JSON.stringify(rowsAfter)}`;
  372 |     expect(late.error, `MSJ-3: the fallback after the proof ${rowsRead}`).toBeNull();
> 373 |     expect(late.data, `MSJ-3: the fallback delivers ${rowsRead}`).toBe("delivered");
      |                                                                   ^
  374 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  375 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  376 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:373:67
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-mobile-360`; this run carried 2 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `shard 7`
- Project: `desktop-1280`

```text
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:06:56.720Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:06:56.486234+00:00","delivered_at":"2026-12-20T15:06:56.489+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:06:56.637+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:06:56.486234+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:56.628968+00:00","run_after":"2026-12-20T15:06:56.610763+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:56.685806+00:00","run_after":"2026-12-20T15:06:56.668425+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.455247+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.463214+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.484279+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.620693+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.62988+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.679622+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.68667+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:06:56.32+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:56.705+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:56.713+00:00"}]} after {"now":"2026-12-20T15:06:56.734Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:06:56.486234+00:00","delivered_at":"2026-12-20T15:06:56.489+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:06:56.637+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:06:56.486234+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:56.628968+00:00","run_after":"2026-12-20T15:06:56.610763+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:56.685806+00:00","run_after":"2026-12-20T15:06:56.668425+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.455247+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.463214+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.484279+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.620693+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.62988+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.679622+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.68667+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:06:56.32+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:56.705+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:56.713+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:06:56.720Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:06:56.486234+00:00","delivered_at":"2026-12-20T15:06:56.489+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:06:56.637+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:06:56.486234+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:56.628968+00:00","run_after":"2026-12-20T15:06:56.610763+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:56.685806+00:00","run_after":"2026-12-20T15:06:56.668425+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.455247+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.463214+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.484279+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.620693+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.62988+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.679622+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.68667+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:06:56.32+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:56.705+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:56.713+00:00"}]} after {"now":"2026-12-20T15:06:56.734Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:06:56.486234+00:00","delivered_at":"2026-12-20T15:06:56.489+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:06:56.637+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:06:56.486234+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:56.628968+00:00","run_after":"2026-12-20T15:06:56.610763+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:56.685806+00:00","run_after":"2026-12-20T15:06:56.668425+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.455247+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.463214+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.484279+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.620693+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.62988+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.679622+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:56.68667+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:06:56.32+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:56.705+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:56.713+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  371 |     const rowsRead = `before ${JSON.stringify(rowsBefore)} after ${JSON.stringify(rowsAfter)}`;
  372 |     expect(late.error, `MSJ-3: the fallback after the proof ${rowsRead}`).toBeNull();
> 373 |     expect(late.data, `MSJ-3: the fallback delivers ${rowsRead}`).toBe("delivered");
      |                                                                   ^
  374 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  375 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  376 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:373:67
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-desktop-1280`; this run carried 2 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `mobile-360`

```text
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:04:18.271Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:04:17.926392+00:00","delivered_at":"2026-12-20T15:04:17.933+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:04:18.127+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:04:17.926392+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:18.115618+00:00","run_after":"2026-12-20T15:04:18.087277+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:18.201709+00:00","run_after":"2026-12-20T15:04:18.168749+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.864269+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.874336+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.92433+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.105906+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.118004+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.190688+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.203359+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:04:17.699+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:18.226+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:18.264+00:00"}]} after {"now":"2026-12-20T15:04:18.288Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:04:17.926392+00:00","delivered_at":"2026-12-20T15:04:17.933+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:04:18.127+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:04:17.926392+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:18.115618+00:00","run_after":"2026-12-20T15:04:18.087277+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:18.201709+00:00","run_after":"2026-12-20T15:04:18.168749+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.864269+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.874336+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.92433+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.105906+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.118004+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.190688+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.203359+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:04:17.699+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:18.226+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:18.264+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:04:18.271Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:04:17.926392+00:00","delivered_at":"2026-12-20T15:04:17.933+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:04:18.127+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:04:17.926392+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:18.115618+00:00","run_after":"2026-12-20T15:04:18.087277+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:18.201709+00:00","run_after":"2026-12-20T15:04:18.168749+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.864269+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.874336+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.92433+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.105906+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.118004+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.190688+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.203359+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:04:17.699+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:18.226+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:18.264+00:00"}]} after {"now":"2026-12-20T15:04:18.288Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:04:17.926392+00:00","delivered_at":"2026-12-20T15:04:17.933+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:04:18.127+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:04:17.926392+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:18.115618+00:00","run_after":"2026-12-20T15:04:18.087277+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:06:18.201709+00:00","run_after":"2026-12-20T15:04:18.168749+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.864269+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.874336+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:17.92433+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.105906+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.118004+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.190688+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:04:18.203359+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:04:17.699+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:18.226+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:04:18.264+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  371 |     const rowsRead = `before ${JSON.stringify(rowsBefore)} after ${JSON.stringify(rowsAfter)}`;
  372 |     expect(late.error, `MSJ-3: the fallback after the proof ${rowsRead}`).toBeNull();
> 373 |     expect(late.data, `MSJ-3: the fallback delivers ${rowsRead}`).toBe("delivered");
      |                                                                   ^
  374 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  375 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  376 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:373:67
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-mobile-360`; this run carried 2 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `mobile-360`

```text
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:06:57.873Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:06:57.584897+00:00","delivered_at":"2026-12-20T15:06:57.589+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:06:57.773+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:06:57.584897+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:57.763931+00:00","run_after":"2026-12-20T15:06:57.746071+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:57.838801+00:00","run_after":"2026-12-20T15:06:57.817486+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.547883+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.558933+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.582417+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.756988+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.764925+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.830572+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.839842+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:06:57.389+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:57.858+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:57.867+00:00"}]} after {"now":"2026-12-20T15:06:57.886Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:06:57.584897+00:00","delivered_at":"2026-12-20T15:06:57.589+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:06:57.773+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:06:57.584897+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:57.763931+00:00","run_after":"2026-12-20T15:06:57.746071+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:57.838801+00:00","run_after":"2026-12-20T15:06:57.817486+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.547883+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.558933+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.582417+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.756988+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.764925+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.830572+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.839842+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:06:57.389+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:57.858+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:57.867+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:06:57.873Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:06:57.584897+00:00","delivered_at":"2026-12-20T15:06:57.589+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:06:57.773+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:06:57.584897+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:57.763931+00:00","run_after":"2026-12-20T15:06:57.746071+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:57.838801+00:00","run_after":"2026-12-20T15:06:57.817486+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.547883+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.558933+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.582417+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.756988+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.764925+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.830572+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.839842+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:06:57.389+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:57.858+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:57.867+00:00"}]} after {"now":"2026-12-20T15:06:57.886Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:06:57.584897+00:00","delivered_at":"2026-12-20T15:06:57.589+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:06:57.773+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:06:57.584897+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:57.763931+00:00","run_after":"2026-12-20T15:06:57.746071+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:08:57.838801+00:00","run_after":"2026-12-20T15:06:57.817486+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.547883+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.558933+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.582417+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.756988+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.764925+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.830572+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:06:57.839842+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:06:57.389+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:57.858+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:06:57.867+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  371 |     const rowsRead = `before ${JSON.stringify(rowsBefore)} after ${JSON.stringify(rowsAfter)}`;
  372 |     expect(late.error, `MSJ-3: the fallback after the proof ${rowsRead}`).toBeNull();
> 373 |     expect(late.data, `MSJ-3: the fallback delivers ${rowsRead}`).toBe("delivered");
      |                                                                   ^
  374 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  375 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  376 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:373:67
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-mobile-360`; this run carried 2 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:09:40.439Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:09:40.176407+00:00","delivered_at":"2026-12-20T15:09:40.18+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:09:40.348+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:09:40.176407+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:11:40.338906+00:00","run_after":"2026-12-20T15:09:40.322226+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:11:40.407261+00:00","run_after":"2026-12-20T15:09:40.388172+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.145914+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.154583+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.174854+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.332775+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.339827+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.399944+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.408144+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:09:39.991+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:09:40.425+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:09:40.433+00:00"}]} after {"now":"2026-12-20T15:09:40.452Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:09:40.176407+00:00","delivered_at":"2026-12-20T15:09:40.18+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:09:40.348+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:09:40.176407+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:11:40.338906+00:00","run_after":"2026-12-20T15:09:40.322226+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:11:40.407261+00:00","run_after":"2026-12-20T15:09:40.388172+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.145914+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.154583+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.174854+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.332775+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.339827+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.399944+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.408144+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:09:39.991+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:09:40.425+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:09:40.433+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:09:40.439Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:09:40.176407+00:00","delivered_at":"2026-12-20T15:09:40.18+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:09:40.348+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:09:40.176407+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:11:40.338906+00:00","run_after":"2026-12-20T15:09:40.322226+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:11:40.407261+00:00","run_after":"2026-12-20T15:09:40.388172+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.145914+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.154583+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.174854+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.332775+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.339827+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.399944+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.408144+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:09:39.991+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:09:40.425+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:09:40.433+00:00"}]} after {"now":"2026-12-20T15:09:40.452Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:09:40.176407+00:00","delivered_at":"2026-12-20T15:09:40.18+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:09:40.348+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:09:40.176407+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:11:40.338906+00:00","run_after":"2026-12-20T15:09:40.322226+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:11:40.407261+00:00","run_after":"2026-12-20T15:09:40.388172+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.145914+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.154583+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.174854+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.332775+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.339827+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.399944+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:09:40.408144+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:09:39.991+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:09:40.425+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:09:40.433+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  371 |     const rowsRead = `before ${JSON.stringify(rowsBefore)} after ${JSON.stringify(rowsAfter)}`;
  372 |     expect(late.error, `MSJ-3: the fallback after the proof ${rowsRead}`).toBeNull();
> 373 |     expect(late.data, `MSJ-3: the fallback delivers ${rowsRead}`).toBe("delivered");
      |                                                                   ^
  374 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  375 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  376 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:373:67
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-desktop-1280`; this run carried 2 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:12:23.419Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:12:23.149891+00:00","delivered_at":"2026-12-20T15:12:23.153+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:12:23.326+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:12:23.149891+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:14:23.317362+00:00","run_after":"2026-12-20T15:12:23.298956+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:14:23.389331+00:00","run_after":"2026-12-20T15:12:23.36953+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.119485+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.128435+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.148271+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.309777+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.31831+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.380788+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.390206+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:12:22.96+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:12:23.407+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:12:23.414+00:00"}]} after {"now":"2026-12-20T15:12:23.433Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:12:23.149891+00:00","delivered_at":"2026-12-20T15:12:23.153+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:12:23.326+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:12:23.149891+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:14:23.317362+00:00","run_after":"2026-12-20T15:12:23.298956+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:14:23.389331+00:00","run_after":"2026-12-20T15:12:23.36953+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.119485+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.128435+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.148271+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.309777+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.31831+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.380788+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.390206+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:12:22.96+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:12:23.407+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:12:23.414+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers before {"now":"2026-12-20T15:12:23.419Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:12:23.149891+00:00","delivered_at":"2026-12-20T15:12:23.153+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:12:23.326+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:12:23.149891+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:14:23.317362+00:00","run_after":"2026-12-20T15:12:23.298956+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:14:23.389331+00:00","run_after":"2026-12-20T15:12:23.36953+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.119485+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.128435+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.148271+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.309777+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.31831+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.380788+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.390206+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:12:22.96+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:12:23.407+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:12:23.414+00:00"}]} after {"now":"2026-12-20T15:12:23.433Z","messages":[{"id":"[account id]","seq":1,"sender_id":"[account id]","state":"delivered","judged_at":"2026-12-20T15:12:23.149891+00:00","delivered_at":"2026-12-20T15:12:23.153+00:00","hidden_code":null},{"id":"[account id]","seq":2,"sender_id":"[account id]","state":"delivered","judged_at":null,"delivered_at":"2026-12-20T15:12:23.326+00:00","hidden_code":null},{"id":"[account id]","seq":3,"sender_id":"[account id]","state":"pending","judged_at":null,"delivered_at":null,"hidden_code":null}],"jobs":[{"item_id":"[account id]","state":"done","stage":"apply","tries":2,"outcome":"applied","lease_until":null,"run_after":"2000-01-01T00:00:00+00:00","claim_source":"run","applied_at":"2026-12-20T15:12:23.149891+00:00"},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:14:23.317362+00:00","run_after":"2026-12-20T15:12:23.298956+00:00","claim_source":"run","applied_at":null},{"item_id":"[account id]","state":"claimed","stage":"second","tries":1,"outcome":null,"lease_until":"2026-12-20T15:14:23.389331+00:00","run_after":"2026-12-20T15:12:23.36953+00:00","claim_source":"run","applied_at":null}],"verdicts":[{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.119485+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.128435+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.148271+00:00","language":"en","rules_version":"e2e-judge+c9d6bb044aa9","pass":"second","decision":"refuse","tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.309777+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.31831+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.380788+00:00","language":null,"rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"rules","decision":null,"tier":null},{"item_id":"[account id]","created_at":"2026-12-20T15:12:23.390206+00:00","language":"en","rules_version":"c7.f3.s3.a3.a76f89bb+c9d6bb044aa9","pass":"first","decision":null,"tier":null}],"proven":{"en|c7.f3.s3.a3.a76f89bb+c9d6bb044aa9":false,"en|e2e-judge+c9d6bb044aa9":true},"trustDays":1,"trustCount":1,"senderCreatedAt":"2026-12-17T15:12:22.96+00:00","standing":{"list":[],"frozen":false,"posting":{"strikes":0,"limit_ends":null},"strikes":0,"messaging":{"strikes":0,"limit_ends":null}},"runs":[{"kind":"test","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:12:23.407+00:00"},{"kind":"attack","lang_code":"en","rules_version":"e2e-judge+c9d6bb044aa9","state":"passed","finished_at":"2026-12-20T15:12:23.414+00:00"}]}

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  371 |     const rowsRead = `before ${JSON.stringify(rowsBefore)} after ${JSON.stringify(rowsAfter)}`;
  372 |     expect(late.error, `MSJ-3: the fallback after the proof ${rowsRead}`).toBeNull();
> 373 |     expect(late.data, `MSJ-3: the fallback delivers ${rowsRead}`).toBe("delivered");
      |                                                                   ^
  374 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  375 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  376 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:373:67
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-desktop-1280`; this run carried 2 context file(s); of the same spec: none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `smoke` · admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state — Error: pseudo text never landed for admin.translations.title
- FLAKY (passed on retry) · `mobile-360` · source `shard 8` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state

- Source: `smoke`
- Project: `desktop-1280`

```text
Error: pseudo text never landed for admin.translations.title

expect(received).toBe(expected) // Object.is equality

Expected: "machine|true|true|true"
Received: "missing"

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: pseudo text never landed for admin.translations.title

expect(received).toBe(expected) // Object.is equality

Expected: "machine|true|true|true"
Received: "missing"

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate

  2236 |       expect(baseValue, `[e2e:u4i] TR-30 probe key ${probe} has no EN source`).not.toBe("");
  2237 |
> 2238 |       await expect
       |       ^
  2239 |         .poll(
  2240 |           async () => {
  2241 |             const { data, error } = await adminClient()
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-governance.spec.ts:2238:7
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: POST /rest/v1/rpc/admin_machine_translation (net::ERR_FAILED)
[client-error] request failed: POST /rest/v1/rpc/admin_machine_translation (net::ERR_FAILED)
[client-error] request failed: POST /rest/v1/rpc/admin_machine_translation (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e811]: Contact
      - navigation "Help" [ref=e812]:
        - heading "Help" [level=2] [ref=e813]
        - list [ref=e814]:
          - listitem [ref=e815]:
            - generic [ref=e816]: Safety
          - listitem [ref=e817]:
            - link "Why ads are refused" [ref=e818] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e819]:
        - heading "Legal" [level=2] [ref=e820]
        - list [ref=e821]:
          - listitem [ref=e822]:
            - link "Terms" [ref=e823] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e824]:
            - link "Privacy" [ref=e825] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e827]: © 2026 ethio.com — All rights reserved.
```
```

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 8`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  32 |     await expect(line).toHaveCount(0);
  33 |     await expect(page.getByTestId("saved-empty")).toBeVisible();
> 34 |     await expect(page.getByTestId("on-demand-failed")).toHaveCount(0);
     |                                                        ^
  35 |   });
  36 | });
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the overlay primitives failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/overlays-impl-C_AFyW_o.js
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-CgirBaAv.js
[client-error] request failed: GET /assets/overlays-impl-C_AFyW_o.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-look-DAS1ruQi.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-DsT9Fajr.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-wQ8kwqZH.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/sw-register-CgirBaAv.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-xE67lUOs.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e167]: Contact
      - navigation "Help" [ref=e168]:
        - heading "Help" [level=2] [ref=e169]
        - list [ref=e170]:
          - listitem [ref=e171]:
            - generic [ref=e172]: Safety
          - listitem [ref=e173]:
            - link "Why ads are refused" [ref=e174] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e175]:
        - heading "Legal" [level=2] [ref=e176]
        - list [ref=e177]:
          - listitem [ref=e178]:
            - link "Terms" [ref=e179] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e180]:
            - link "Privacy" [ref=e181] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e183]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] first refused transport` | 6 | shard 8, shard 11, shard 14 |
| `screening-start screening job [account id] rules refused transport` | 6 | shard 5, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 2, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 2, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `screening-start screening job [account id] apply refused transport` | 3 | shard 8, shard 11 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 8 |
| `categories file too large` (quiet) | 2 | shard 14 |
| `categories nulByte` (quiet) | 2 | shard 14 |
| `categories unknownColumn` (quiet) | 2 | shard 14 |
| `countries badHeader` (quiet) | 2 | shard 14 |
| `countries nulByte` (quiet) | 2 | shard 14 |
| `countries tooManyRows` (quiet) | 2 | shard 14 |
| `countries unknownColumn` (quiet) | 2 | shard 14 |
| `countries wrongFile` (quiet) | 2 | shard 14 |
| `definitions nulByte` (quiet) | 2 | shard 14 |
| `definitions tooManyRows` (quiet) | 2 | shard 14 |
| `definitions unknownColumn` (quiet) | 2 | shard 14 |
| `links unknownColumn` (quiet) | 2 | shard 14 |
| `locations badHeader` (quiet) | 2 | shard 14 |
| `locations file too large` (quiet) | 2 | shard 14 |
| `locations nulByte` (quiet) | 2 | shard 14 |
| `locations unknownColumn` (quiet) | 2 | shard 14 |
| `locations wrongFile` (quiet) | 2 | shard 14 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 8, shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · ASF-11 after an admin page opens, pointing at a menu group opens its side panel  ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 6 · Sources: shard 5, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · DLG-E12 a filter row's list opens in the panel's flow under its row with its cho ×1 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 3 · Sources: shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FCR-2 /$name as visitor: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 172 of 172

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-20T15:01:18.888Z | 6.9 min |
| email | 2026-12-20T15:02:55.339Z | 0.3 min |
| webkit | 2026-12-20T15:01:56.967Z | 10.7 min |
| shard 1 | 2026-12-20T15:01:49.178Z | 11.5 min |
| shard 2 | 2026-12-20T15:01:54.264Z | 10.7 min |
| shard 3 | 2026-12-20T15:01:28.013Z | 8.5 min |
| shard 4 | 2026-12-20T15:03:20.108Z | 8.4 min |
| shard 5 | 2026-12-20T15:01:11.416Z | 9.3 min |
| shard 6 | 2026-12-20T15:01:53.671Z | 10.9 min |
| shard 7 | 2026-12-20T15:01:19.313Z | 8.4 min |
| shard 8 | 2026-12-20T15:02:11.085Z | 10.3 min |
| shard 9 | 2026-12-20T15:02:38.074Z | 9.1 min |
| shard 10 | 2026-12-20T15:01:17.265Z | 8.9 min |
| shard 11 | 2026-12-20T15:02:00.154Z | 9.6 min |
| shard 12 | 2026-12-20T15:01:51.703Z | 10.2 min |
| shard 13 | 2026-12-20T15:06:51.584Z | 8.8 min |
| shard 14 | 2026-12-20T15:01:58.367Z | 11.2 min |
| shard 15 | 2026-12-20T15:01:10.876Z | 8.6 min |
| shard 16 | 2026-12-20T15:01:02.518Z | 8.9 min |
| repeat | 2026-12-20T15:02:09.509Z | 14.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 14.8 min | webkit, shard 11, repeat |
| `shell.spec.ts` | 234 | 10.9 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.3 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 4 |
| `import-security.spec.ts` | 36 | 7.5 min | shard 14 |
| `admin-services.spec.ts` | 48 | 7.4 min | smoke, shard 8 |
| `admin-translations-console.spec.ts` | 48 | 7.0 min | smoke, shard 6 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 12 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 11 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 5 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.6 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 9 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 5 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.1 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.1 min | shard 2 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 13 |
| `failure-crawl-public.spec.ts` | 30 | 4.7 min | shard 8 |
| `admin-translations-governance.spec.ts` | 32 | 4.6 min | smoke, shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 9 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 3.8 min | webkit, shard 4 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 14 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 13 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.4 min | shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 3 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 16 |
| `admin-guides.spec.ts` | 24 | 3.2 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 3.2 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 18 | 3.1 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 3.0 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 20 | 3.0 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 6 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 2 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 13 |
| `sage-ad-page.spec.ts` | 34 | 2.0 min | webkit, shard 15 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 15 |
| `ad-page-doors.spec.ts` | 90 | 1.4 min | shard 7, repeat |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 1 |
| `press.spec.ts` | 22 | 1.3 min | shard 16 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 6 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 5 |
| `notifications-core.spec.ts` | 60 | 0.9 min | shard 16, repeat |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 9 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 14 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 3 |
| `notice-control.spec.ts` | 42 | 0.8 min | shard 12, repeat |
| `messages-safety.spec.ts` | 48 | 0.8 min | shard 12, repeat |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 3 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 8 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 7 |
| `settings.spec.ts` | 16 | 0.7 min | shard 16 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 13 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `ad-translation-counts.spec.ts` | 42 | 0.6 min | smoke, shard 12, repeat |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 14 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `messages-judge.spec.ts` | 36 | 0.6 min | shard 7, repeat |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 13, repeat |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 9 |
| `messages-seller-tools.spec.ts` | 36 | 0.5 min | shard 10, repeat |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 2 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 7 |
| `offline.spec.ts` | 2 | 0.3 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 14 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 9 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 12 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 2 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 11, repeat |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 7 |
| `feed-bench-path.spec.ts` | 6 | 0.2 min | shard 10, repeat |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 10 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 12, repeat |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 125.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.1 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 85.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 79.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 64.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 63.2 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 50640523490-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50640523490-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50640523490-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50640523490-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 70 (pool 4, fresh 66)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 67 user(s) owned by process 50640523490-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 51 (pool 3, fresh 48)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 65 user(s) owned by process 50640523490-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50640523490-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 50640523490-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 50640523490-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 44 (pool 4, fresh 40)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 50640523490-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 37 (pool 4, fresh 33)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 50640523490-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 50640523490-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 50640523490-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50640523490-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 4, fresh 60)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 67 user(s) owned by process 50640523490-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50640523490-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 3, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50640523490-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 3, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 50640523490-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 47 (pool 3, fresh 44)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 50640523490-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 287 (pool 2, fresh 285)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 326 user(s) owned by process 50640523490-local-repeat
[e2e:teardown] accounts signed in this run: 10 (pool 1, fresh 9)
[e2e:teardown] deleted 10 user(s) owned by process 50640523490-local-repeat
```

## Server errors: shard 7

No `[ssr-error]` lines in the `shard 7` log (or no log was uploaded).

## Client errors: shard 7

No `[client-error]` lines in the `shard 7` log (or no log was uploaded).

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
