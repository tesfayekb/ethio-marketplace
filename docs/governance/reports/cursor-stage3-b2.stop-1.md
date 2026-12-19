MIGRATION — cursor-stage3-b2 step 2: four migrations (message columns and dials; pipeline branches; fallback and doors; kind built), with three QUESTIONs
DONE: steps 0, 1, 2, 3
LEFT: steps 4, 5, 6, 7, 8
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `e7c7b28e19ffd9c33bea3338e8a8c19ffebf8de4` (short `e7c7b28`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-18T14:11:16Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50309883847
FILES:
docs/governance/briefs/cursor-stage3-b2.md
roadmap.md
scripts/doors/manifest.txt
src/lib/door-codes.generated.ts
supabase/migrations/20261218183000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql
supabase/migrations/20261218183100_0a385a09-a96f-4433-8937-e7d543b48c31.sql
supabase/migrations/20261218183200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
supabase/migrations/20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
Review: READY · 0 BLOCKER · 2 MAJOR · 3 MINOR · on c1e22c4 · tree 6e31bc9b1874a21ebb42ae6ce4bbeec78c1be6cb

The base is `e7c7b28e1`; `origin/dev` is still `e7c7b28e19ffd9c33bea3338e8a8c19ffebf8de4`, so the brief's anchors hold. The CI lines above are dev's root `ci-status.md` for that base; this branch has no CI run yet (its first push is this stop's).

## The apply pairing (in this order)

```
apply 9d75af88 → expect mark 20261218210000
apply 0a385a09 → expect mark 20261218210100
apply 704dbce2 → expect mark 20261218210200
apply 5ac71272 → expect mark 20261218210300
```

The marks were chosen at the commits: the four files were committed at 19:10 UTC on 18 Dec, so the base is 21:00 (that hour rounded up, plus one hour), +100 per later file. Every mark is above the ledger's newest, 20261218080300. Each file's pre-check requires the previous mark: file 1 requires 20261218080300, and each later file requires the mark of the file before it.

## The files

**1. `20261218183000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql`** — message columns, trust dials, notice event (contract 2's columns, contract 4's dials, contract 6's event row)
- sha256 `fc46e6fdb2fe490bd5843826e8f8ecf90fd0304f8d891a6f7775e91b10a243c2`; mark 20261218210000.
- Objects:
  - `messages.warn boolean NOT NULL DEFAULT false`;
  - `messages.hidden_code text NULL`, with the CHECK `messages_hidden_code_check` (`^[a-z][a-z0-9_]{1,40}$`, the policy code's form);
  - `messages.judged_at timestamptz NULL`;
  - the CHECK `messages_hidden_code_state` (a code only on a hidden message);
  - the site dial rows `message_trust_days` (7, from 1 to 30, sealed) and `message_trust_count` (3, from 1 to 20, sealed);
  - the `notice_events` row `messages.received`: member, cap 20 an hour, group messages, important, panel account, not locked;
  - the `notice_event_channels` row (`messages.received`, `email`, may mute, **enabled false**).
- Proofs:
  - (a) the columns, both checks, and the table still closed to the browser roles;
  - (b) the dials, as read by `screening_dial`;
  - (c) the event row and its channel row;
  - (d) on a scratch message, each check refuses; `notify_emit` writes the event once with its facts and no outbox row, gives the same id for the same cause, and refuses a country on this member event.

**2. `20261218183100_0a385a09-a96f-4433-8937-e7d543b48c31.sql`** — the message branches of the pipeline (contracts 1, 2 and 6; the kind stays not built)
- sha256 `4fbc2dbf0db265b37535410462becd28a10d5bfce4bd4d1dae7442727e60577f`; mark 20261218210100.
- New, service-only:
  - `message_verdict_outcome(text, jsonb)`: the one mapping of a verdict to what a message becomes;
  - `message_notify_received(uuid)`: the receiver's one notice.
- Redeclared whole, each with its pre-check md5 and post-check:
  - `screening_item_country`;
  - `screening_material`;
  - `screening_enqueue`;
  - `screening_gate`;
  - `screening_person_verdict`;
  - `screening_claim`;
  - `screening_apply`, which takes the conversation row lock before the job's (the store's order).
- Proofs:
  - (a) the catalog of all nine functions;
  - (b) the kind not built, so enqueue and the material refuse a message;
  - (c) the material, country, fingerprint, enqueue (one job, `listing_id` NULL, the same job twice) and claim;
  - (d) every verdict through the apply door:
    - a pass is delivered, the job applied, an audit row written without the text, one notice;
    - a fixable refusal and a reduce are delivered with `warn` and no second notice while one is unseen;
    - a rule code is hidden with its code; a hold is hidden with its severe code; a refusal with no code is hidden with none;
    - a message the fallback delivered and later judged hidden keeps `delivered_at`; judged a pass, it tells no one again;
    - once the panel is seen, the next delivery tells again;
    - the gate refuses a move its verdict does not make;
  - (e) the stale paths at the apply door and at the claim; a person's verdict on a message names no ad; another kind is refused.

**3. `20261218183200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql`** — fallback, severe stop, the two read doors (contracts 2, 4 and 5; INC-1669, INC-1670)
- sha256 `fda4dd320546a5039a9e91df6044d9a0b6bf49a4d26fd01d9d2f6c707f2fed0a`; mark 20261218210200.
- **Red-first, before any change**: a block on the base bodies shows both defects and fails unless each shows.
  - INC-1669: two conversations of one time; the old list's page 1, then page 2 from that time, answer one conversation between them.
  - INC-1670: a message hidden while pending is answered to the receiver as `{"seq": 1, "state": "hidden"}`.
- New, service-only:
  - `message_frozen(uuid)`: DEC-454's stop;
  - `message_fallback(uuid) RETURNS text`: contract 4.
- Redeclared:
  - `message_gate`, gaining step `frozen` after `accountDeactivated`;
  - `my_conversations`: `DROP` of `(text, boolean, timestamptz, integer)`, then `CREATE` of `(p_role text, p_archived boolean, p_before timestamptz, p_before_id uuid, p_limit integer)`, keyset on the pair; a lone `p_before` or `p_before_id` is `badValue`;
  - `conversation_messages`: the other party's hidden message appears only when `delivered_at` is set, and their delivered message carries `warn`.
- Proofs:
  - (a) the catalog: both doors are callable by `authenticated` only (not anon), and the old signature is gone;
  - (b) the same two conversations across two pages, each once, the second page last; both lone arguments are `badValue`; a further page's plan uses `conversation_parties_user_idx` and `conversations_pkey`;
  - (c) hidden before delivery is absent for the receiver and present for the sender; delivered then hidden is a stub; `warn` is true and false on delivered messages;
  - (d) every branch of the fallback, on the scratch market's own dial rows, with the site rows parked (DEC-350):
    - a message that is not there answers NULL; one already moved answers its state;
    - the other party has not written: pending;
    - the sender's account under the trust days: pending; a market row of one day lets the same account through;
    - under the trust count: pending;
    - no language read: pending; a language whose runs failed: pending;
    - a proven language: delivered, with `judged_at` NULL, the job still queued, and the receiver told once;
    - a second delivery while the notice is unseen tells no one; after the panel is seen, the next one tells again; the receiver's own new account holds nothing;
  - (e) a hold-verdicted hidden message freezes its sender:
    - the gate answers `frozen`; the store answers `{"ok": false, "code": "frozen"}`; the door's `open` is false;
    - the receiver is not frozen;
    - a person's pass lifts the freeze;
    - an ad held with the severe mark freezes its seller while the market's switch is on, and not when it is off.

**4. `20261218183300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql`** — the kind built, its job stored (contract 1's last line, contract 3 via premise (4))
- sha256 `c9cfd0a70911e8a3314a037e026a04d91934023823d54537486ba69fd4c1f3fb`; mark 20261218210300.
- Changes:
  - `UPDATE screening_kinds SET built = true WHERE kind = 'message'`;
  - `message_store` redeclared: after a new message it calls `screening_enqueue('message', id)` in its own transaction, under the conversation lock, and the answer gains `job`.
- Proofs:
  - (a) the kind is built; the store's grants, flags and body;
  - (b) a first message writes one queued message job with no ad, named by the answer; a retry under the same client id answers `replay` true with the same message and no second job; a second message gets its own job.

Every file carries `-- e2e-areas: messages`. Every new function restates `REVOKE ALL … FROM PUBLIC, anon, authenticated` and `GRANT EXECUTE … TO service_role`. The two doors keep b1's `authenticated, service_role`.

## md5 of every new or redeclared body (`md5(replace(prosrc, chr(13), ''))`)

| function | new | was |
|---|---|---|
| message_verdict_outcome | 7d5922d254fbe6117d92b04bc8d5f8bc | (new) |
| message_notify_received | e1a39f46d6224b573501df0351a6b040 | (new) |
| screening_item_country | e2847f628b485061975bb94685517ed4 | ce4f90df9ba8e71ec63e98b0ecd365f3 |
| screening_material | 459dc8e4b4ced61ec684ed16f3106fb6 | 969fd7e39ceb5eb31d0a04e64195e263 |
| screening_enqueue | b47c23d7c031b3dedfad79b795a0abed | b9ae6db94b7ab6836f299ada1a479f03 |
| screening_gate | 03066dfc67a1728fe003f892946b9576 | 8e15f72e568be67fd2d8375da9307571 |
| screening_person_verdict | da0a8690d9b1330353b235882b9a299c | f89cd9ce48915bcb9ffe3f1bdcfc805a |
| screening_claim | 57d79e609b002e59c16cb99fdee20c64 | be6c956c686b60e528a06a658c16841e |
| screening_apply | dd878f330a4c33821b95e4eb59b1d554 | d005967889ef6626705882867a81b360 |
| message_frozen | 1b9435076fe927d687707d90c47dd81b | (new) |
| message_fallback | ff432d77988420602caf96371f6897b2 | (new) |
| message_gate | b439491493fabcd428c0c8f572a89b74 | 6b53d0c9740dc8406b28e9840ac98925 |
| my_conversations | 4fa01857edd95059a6ec22651d21e5c7 | 6aa8238684b9f9ec6644360f1bd39b09 (old signature) |
| conversation_messages | 479925472c8862729ad53d1ef07f3b03 | b9bc020728c0b50e0b036fc31d93036e |
| message_store | 30aa50fae1f5f42b245ef9a0f978dad8 | b3473f6c742b28543b9a5e8d7e901dba |

## The checks on the stop's tree

- `bun run db:proof --fresh`, last two lines:
  - `db:proof PASS — applied 695/695, acceptance check OK (155 write doors), CLI 2.120.0, cold, 117 s`
  - `db:proof PASS (production-shaped) — applied 695/695, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (155 write doors), CLI 2.120.0, cold, 115 s`
- `bash scripts/check-migrations.sh`: exit 0. Its guard lines:
  - `Born-closed guard OK (floor 20261007143529).`
  - `Definer guard OK.`
  - `Self-marking guard OK (floor 20260817054246).`
  - `Public-surface guard OK (floor 20261003215043).`
  - `Real-row proof guard OK (floor 20261007000000).`
  - `Spanning-literal guard OK (floor 20261109000000).`
  - `Raw-md5 guard OK (floor 20261205090000).`
  - `Random-text guard OK (floor 20261115000000).`
  - `Migration guard OK.`
  - Every self-test line also reads OK.
- pre-stop scan: 8 of 8, 9d75af88 0a385a09 704dbce2 5ac71272.
  - Point 8 is the 17 files that read `supabase/migrations` plus `scripts/doors`: `Test Files 17 passed (17)`, `Tests 172 passed (172)`.
  - Point 5: each proof block draws one `gen_random_uuid()` and derives its tag and its scratch language from it.
  - Point 4: the trust dials and `auto_decide.listing` are parked as the scratch market's own rows; no site dial row is written.
- `bunx vitest run scripts --maxWorkers=2`, whole, on the stop's tree:
  - `Test Files  207 passed (207)`
  - `Tests  1241 passed | 1 skipped (1242)`
- `bun run typecheck`: exit 0. It was run because `src/lib/door-codes.generated.ts` changed.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-b2.md`: `[check-go] no finding`.
- One db:proof iteration failed during the work, and the cause is fixed. A file 3 check called `message_fallback` and read its effects in the same `IF` expression. One expression reads under one snapshot, and its evaluation order is not fixed, so the check failed. Rule 30 says "a call and the check of its effect are separate statements". Every call is now its own statement, including file 2's second enqueue. Three later fresh runs passed.

## QUESTIONS for the ruling

1. **The events file and `messages.received` (contract 6 against NTC-10 and CF-NTC-4).**
   - NTC-10 (`e2e/notifications-core.spec.ts:504`) holds that the rows of `notice_events` equal `scripts/notices/events.txt`. Once file 1 is applied to ethio-staging, that test is red on every lane that runs it until the file gains `messages.received | member | -`.
   - Adding that line makes CF-NTC-4 (`scripts/conformance/notice-events.test.ts:85`) require the key in `src/lib/notice-events.ts`. That file is outside this task's writing areas, and an entry there would also need words under the notice-words census (`src/features/notices/notice-words.census.test.ts`), which FLAG no-new-string forbids.
   - The events file and `EVENT_CONTROL` (`e2e/helpers/notice-panel-paths.ts:91`) are therefore left as they stand.
   - Asked: may this lane add the line to `scripts/notices/events.txt`, the `EVENT_CONTROL` row `["messages.received", { group: "messages", priority: "important", panel: "account", locked: false }]`, and the key in `src/lib/notice-events.ts` (outside scope)? If so, how are the words handled under no-new-string? Or is the event row held back from this lane?
2. **E-mail off for this event (contract 6 against NCT-7).**
   - File 1 ships the event's e-mail row with `enabled = false`, as contract 6 says ("e-mail off by default for this event").
   - NCT-7 (`e2e/notice-control.spec.ts:534–569`) holds that "every event-channel row is enabled". In a1's form, e-mail is off at the channel level (`notice_channels`, NCT-5), not per event.
   - After the staging apply, NCT-7 is red on every lane until this PR's STEP 7 changes it.
   - Asked: may STEP 7 narrow NCT-7 to exclude this one row (an exception named in the test)? Or should the row ship `enabled = true`, leaving e-mail off only through the channel's own switch?
3. **HELD reads the sender only (contract 4).**
   - The fallback holds a message when the SENDER's account is under `message_trust_days` or has fewer than `message_trust_count` delivered messages, as contract 4 words it.
   - DEC-497's "two people in good standing" could read the receiver's account too; the proof shows a receiver's new account holds nothing.
   - Asked: is the sender alone right, or should both parties be read?

The apply's sequencing also affects other lanes. After the staging apply and before this PR merges, `e2e/messages-deny.spec.ts:309,353,622` call `my_conversations` with the old four arguments (`PGRST202` on staging). The NTC-10 and NCT-7 reds above fall in the same window. STEP 7 changes all three tests in this PR; the window between the apply and the merge is the supervisor's to rule.

## Departures and decisions named (DECIDE-AND-NAME)

- **Contract 6's cause.**
  - `notify_emit` folds a repeated `(event, cause, user)` forever (premise (10)), so a cause of the conversation alone would tell a person once per conversation for ever.
  - The cause is `<conversation>:<seq>` instead, and `message_notify_received` writes only when the receiver has no unseen `messages.received` notice whose `facts.conversation` is this one. Unseen is `created_at` after the receiver's latest `notice_seen` mark of the event's panel and of `member`, as the panel reads it.
  - `<country>` is NULL because a member event refuses a country.
  - The facts are `{conversation, listing: the ad's public_id}`.
- **Premise (2), the warning class.**
  - No policy class means "deliver with a warning".
  - Proposed in `message_verdict_outcome`: a refusal whose every code is of class `fixable`, and a person's `reduce`, are delivered with `warn`.
  - Any other refusal, and a hold, are hidden with the first code that is not fixable (a hold: its first severe code). An unknown code counts as not fixable.
  - The smallest form, with no new column or class. Named for the ruling.
- **Premise (3), the freeze.**
  - No stored freeze exists. `message_frozen` derives it from two states:
    - the posting gate's own test: an ad held with the severe mark in a market whose `auto_decide.listing` switch is on;
    - a hidden message whose newest decided verdict is `hold`.
  - A person's later verdict on that message lifts it.
  - The first half repeats `screening_posting_gate`'s predicate (K2; see MINOR below).
- **Premise (4), where the enqueue lives.**
  - It is in `message_store` (file 4): one job per message under a retry, because the replay branch answers before the enqueue.
  - The store's answer gains the key `job`. STEP 5's send core needs it for `screening_claim(p_job)`.
  - The current `StoreAnswer` in `src/server/messages/send.ts` is a non-strict `z.object`, so the extra key is stripped until STEP 5 reads it.
- **Premise (7), a message's language.** It is the newest verdict that read a language on this message, else on the sender's newest judged message of this conversation, checked by `screening_language_proven(lang, the conversation's country, that verdict's rules_version)`. None read is not proven, and the message waits.
- **A new refusal reaches `conversation_messages`.**
  - The door now reaches `screening_dial` through `message_gate` → `message_frozen`, so its manifest line gains `unknownDial` (DOORS-4 named it). `src/lib/door-codes.generated.ts` was regenerated with `bun scripts/doors/door-types.ts`, the generated door list the brief names under "lists".
  - The refusal comes only if the site's `auto_decide.listing` row is missing (seeded).
  - The order a caller reaches it: `notSignedIn`, `badValue`, `conversationNotFound`, then `unknownDial`.
  - The door's callers: `e2e/messages-deny.spec.ts` only; no screen.
  - `message_store` (service-only) reaches the same refusal through the gate.
- **The message gate's comment numbering.** The new step is written `-- 1a.` so the gate's existing numbered steps keep their numbers.

## The census (STEP 1), by item

- **consumers.** After this task the kind-switched functions answer `message` as follows:
  - `screening_item_country`: the message's `country_code`;
  - `screening_material`: the message's text as `description`, the ad's title as `title`, `{}` for the rules part, nothing of either party;
  - `screening_fingerprint`: kind-free, it hashes the material; unchanged;
  - `screening_enqueue`: a missing message is `badValue:item`; `listing_id` is NULL;
  - `screening_gate`: `pending`→`delivered|hidden` and `delivered`→`hidden`, only by the newest decided verdict on the fingerprint whose outcome is that state; else `noVerdict:<state>` / `badValue:status`;
  - `screening_person_verdict`: allows `message`, with `listing_id` NULL;
  - `screening_claim`: a message job lives while the message is pending, or delivered with `judged_at` NULL;
  - `screening_apply`: the message branch.
- **definition.** On the last declarations, the writers of `messages.state` are `screening_apply` and `message_fallback`. `message_store` inserts `pending` (an insert, not a state change). The CF-MSG-5 guard is STEP 5's.
- **tests.** Each existing test and what it reads after this task:
  - `scripts/conformance/messages-store.test.ts:227` (the readers are `conversation_messages` and `my_conversations`): green;
  - `e2e/messages-deny.spec.ts:309,353,622` (`my_conversations` with four arguments): changed in STEP 7;
  - `e2e/notifications-core.spec.ts:504` NTC-10 and `e2e/notice-control.spec.ts:534` NCT-7: QUESTIONS 1 and 2;
  - `scripts/doors/check-doors.test.ts` DOORS-4 and DOORS-6: red until the manifest lines changed, green now.
  - No test asserts `screening_kinds` (`scripts/doors/permission-register.txt:109` lists the table as reference data).
- **lists.**
  - `scripts/doors/manifest.txt:244` (`my_conversations`, the new arguments) and `:211` (`conversation_messages` + `unknownDial`), read by `scripts/doors/check-doors.test.ts`;
  - `src/lib/door-codes.generated.ts`, read by `bun scripts/doors/door-types.ts --check` in the laws;
  - `scripts/public-surface-allowlist.txt:310`: keyed by name, so unchanged, and still true (the public-surface guard is OK);
  - `message_fallback`, `message_frozen`, `message_verdict_outcome` and `message_notify_received` are service-only, so no manifest line is needed (DOORS-4 is green, as for `message_store`);
  - the residue reaper's map: not applicable — `e2e/helpers/scratch-market-rows.ts:184` deletes a scratch market's `screening_dials` rows by country, not by a list of dials;
  - the notice events' census: `scripts/notices/events.txt` with `scripts/conformance/notice-events.test.ts`, QUESTION 1.
- **old-file-readers.** The readers of `my_conversations` are `e2e/messages-deny.spec.ts:309,353,622` (STEP 7), `scripts/doors/manifest.txt` (done), `scripts/public-surface-allowlist.txt` (name-keyed), `scripts/conformance/messages-store.test.ts:227` (name-keyed), and `src/integrations/supabase/types.ts:8437` (the supervisor's types patch, STEP 4). No screen calls it.
- **second-readers.** Not applicable — no export moves.
- **chunk-graph.** Not measured at this stop. The only `src/` change is the types-only `src/lib/door-codes.generated.ts`, which is erased at build. STEP 8's build measures the server changes.
- **environments.** None new.
- **mechanisms.**
  - the pipeline's functions of the MECHANISM line;
  - `notify_emit`, reached only through `message_notify_received`;
  - `door_context` / `door_refuse` (the two doors are unchanged in their gates);
  - `screening_dial` for the new dials;
  - `screening_language_proven`;
  - the gateway's deadline (premise (5)).
- **first-download.** No page's code changes at this stop.
- **premises.**
  - (1) A message reaches claim → record → apply.
    - Kind-free and unchanged: `screening_record`, `screening_route_core` and `screening_answer_read` (reached), and `screening_fingerprint`.
    - Not reached and unchanged: the appeal functions, `screening_listing_entry` and the status mappings, and the test-run functions.
  - (2) As named above (fixable → warning).
  - (3) As named above.
  - (4) In the store, as named above.
  - (5) The gateway's deadline is per TASK (`task.timeoutMs`, `src/server/ai/gateway.ts:260,288,322`), not per call. A 3-second judge at once needs a task of its own or a per-call limit, which is STEP 5's choice. The route's own deadline is STEP 5's (`src/server/route.ts`, cited only).
  - (6) An account's age is `profiles.created_at`; its delivered messages are `messages` with `sender_id` and `state = 'delivered'`.
  - (7) As named above.
  - (8) The minute run claims message jobs once the kind is built (the claim is kind-free in its queue). The rest is named for b3:
    - `notify_job_failed` raises `staff.item_failed` with country NULL for a message (no listing);
    - `staff.severe_hold` is emitted only by the listing trigger (`supabase/migrations/20261212010800_93608ba0-de6b-498d-b81c-ab21b28accf0.sql:86`), so a severe message raises no staff alarm;
    - `admin_screening_overview` / `admin_screening_exceptions` JOIN `listings` and so drop message jobs.
  - (9) a1's rows: `notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, enabled, locked)` and `notice_event_channels (event, channel, may_mute, enabled)`. File 1 follows them.
  - (10) `notify_emit` folds `(event, cause, user)` forever, so the unseen check is used (see above).
  - (11) The screening specs plant verdicts through `e2e/helpers/screening-moves.ts` (the claim, record and apply doors with a scratch verdict), not a model. Whether the AI stand-in (`standInMode`, `src/server/stand-in.ts`) can answer a severe code is not settled at this stop; STEP 7 reads it, and a test it cannot reach becomes a proof's line.
  - (12) Shown red-first in file 3's first block (above).
  - (13) Shown red-first in the same block.
  - (14) STEP 5 (IBR-1 red-first).
- **callee-codes.**
  - `screening_enqueue`: an unbuilt kind and a missing item are refusals (P0D01); otherwise the open job's id, the same id on a repeat.
  - `screening_claim`: a job envelope, or none (stale / gone).
  - `screening_record`: kind-free, unchanged.
  - `screening_apply`: `{ok, applied, state}` for a message, or the stale / `noVerdict` answers. The worker reads only `ok` and `applied` (`appliedOf`).
  - `notify_emit`: an id, or NULL at the hourly cap; it raises on an unknown event or a country on a member event.
  - `screening_language_proven`: boolean.
  - The send core's use of each is STEP 5's (MJA-1..10).
- **whole-app-calls.**
  - The live door census (`check-doors --live` on the smoke lane) is affected (the manifest is changed here).
  - The notice tables' e2e censuses NTC-10 and NCT-7 are affected (QUESTIONS 1 and 2).
  - `e2e/messages-deny.spec.ts` is affected (STEP 7).
  - No other enumerating test reads these doors.
- **findings.**
  - There is no shadow switch for messages: `auto_decide.listing` is the ads' switch; a message's verdict applies at once.
  - A severe message raises no staff alarm (b3, premise (8)).
  - The staff screening overview and exceptions drop message jobs (b3).
  - A person-verdicted message stays `pending` until its job is applied (b3).
  - The judge's prompt describes "one classified ad"; a message goes through it with the ad's title as context (contract 1 says so; the prompt's words are STEP 5's question if needed).
  - The posting gate (`screening_posting_gate`) does not read a frozen messenger. DEC-454 reads one way here; whether a held message also stops posting is the supervisor's.
  - A `contact_in_text` rule on the ad's title would flag every message of that ad (the title is in the material as context).
  - The dials page shows the two new dials by raw id (no words, no-new-string).
  - A sender's own hidden message carries no code in the door (the route gives it, STEP 5).
  - `my_conversations` excludes conversations with no message once `p_before` is set (b1's behaviour, unchanged).
- **gate-reach.** As the brief's GATE REACH. The proofs open every branch on a scratch market with `messaging_open` true and its own dial rows.
- **seeded-gates.** Every market's `messaging_open` stays false. The two dials ship at 7 and 3, sealed. No real dial or market row is written (the proofs park theirs). `screening_kinds.message` is built by file 4.
- **user-cases.** Not applicable — nothing a person meets changes in this task.
- **permission-owner.** No staff screen reads message verdicts in this task (phase 5's).
- **queued.** The Stage 3 plan's phase 1, `roadmap.md`, and b1's report findings R1–R9 and §13 were read in STEP 1; nothing there changes this stop's files.

## The review (rule 80), on `git diff e7c7b28e1..c1e22c4`

- 0 BLOCKER.
- MAJOR 1: QUESTION 1 — the events file is left without `messages.received`, so NTC-10 is red after the apply.
- MAJOR 2: QUESTION 2 — NCT-7 against contract 6's e-mail-off row.
- MINOR 1: `message_frozen` repeats `screening_posting_gate`'s held-severe predicate rather than sharing it (K2; both read the same columns and dial; one helper for both is a change to the posting gate, outside this task's contracts).
- MINOR 2: `docs/features/` is not yet updated for the message kind; that comes with the server changes in STEP 8's report.
- MINOR 3: `message_store`'s answer gains `job`, a body key beyond the numbered changes (needed by STEP 5; named above).
- Scope: every file is in the writing areas, the standing allowance, or the generated door list the brief names.
- K4: the scratch codes `XZ` / `XTS` are recorded inline in each file's header.
- No `?? 'ET'`-class default is introduced; the `coalesce(screening->>'severe','false')` is copied from the posting gate.
- No grant reaches anon; no real row is a fixture.

## Records (for the records turn, unnumbered)

- changelog — cursor-stage3-b2 (migration stop): the message kind joins the screening pipeline. Messages gain `warn`, `hidden_code` and `judged_at`. The trust dials `message_trust_days` (7) and `message_trust_count` (3) are added. The notice event `messages.received` is added. The fallback `message_fallback` and the severe stop `message_frozen` (`message_gate` step `frozen`) are added. `my_conversations` pages by (`last_message_at`, id) (INC-1669). `conversation_messages` hides a message hidden before delivery and carries `warn` (INC-1670). The store writes each message's job, and the kind is built.
- register row — the screening pipeline: kinds: listing, message (cursor-stage3-b2).
- manifest — `my_conversations(text,boolean,timestamp with time zone,uuid,integer)`; `conversation_messages` codes + `unknownDial`.
- INC — INC-1669 and INC-1670 are closed by contract 5 (files 3's red-first and proofs); INC-1671 is left to STEP 5.
