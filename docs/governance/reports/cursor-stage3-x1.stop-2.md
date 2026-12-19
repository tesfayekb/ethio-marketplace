MIGRATION — cursor-stage3-x1 ruling 1: the five migration files corrected in place (same names, same marks)
DONE: STEPS 1 to 3; ruling 1 points 1, 2, 3, 5 and 6 (the files and their lists), point 8 (this report)
LEFT: STEPS 4 to 8 (the types patch; `src/server/messages/report-review.ts`; the guards CF-MSG-7, CF-MSG-8 with ruling 1 point 4's allowlist lines, CF-MSG-9 with their planted bypasses; MQS-1 to MQS-3 and MSJ-1 to MSJ-3 as browser tests; the feature guide; the gate, the review, the report)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `149e873d0c6f3d4b8f80b2228604958273ed1caf` (short `149e873`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-19T16:53:26Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50512257426
FILES:
docs/governance/briefs/cursor-stage3-x1-ruling-1.md
docs/governance/briefs/cursor-stage3-x1.md
docs/governance/reports/cursor-stage3-x1.stop-1.md
e2e/helpers/notice-panel-paths.ts
e2e/helpers/pool-reset-map.ts
e2e/messages-judge.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/door-words-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/messages-store.test.ts
scripts/conformance/messages-store.ts
scripts/conformance/notice-events-allowlist.txt
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/shared-value-tables.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/notices/events.txt
scripts/public-surface-allowlist.txt
src/features/ad-page/ad-page-refusals.ts
src/features/notices/notice-words.census.test.ts
src/features/notices/notice-words.test.ts
src/features/notices/notice-words.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-member.ts
src/lib/door-codes.generated.ts
src/lib/notice-events.ts
supabase/migrations/20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql
supabase/migrations/20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql
supabase/migrations/20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql
supabase/migrations/20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql
supabase/migrations/20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql

Review: READY · 0 BLOCKER · 1 MAJOR · 5 MINOR · on 8f85a38 · tree 747686f957bf8445e7b31f12025b807c158273fd

Base dev e0c44b777; `origin/dev` read at e0c44b777 when this report was written (no movement). The ruling was saved
by scripted copy as `docs/governance/briefs/cursor-stage3-x1-ruling-1.md`; its sha256 equalled the stated value
(commit 4574b11e3). The CI read above is the branch's run on stop 1's commit: its one red is "E2E preflight (migration
parity, staging)" (`gh pr checks 237`; the jobs after it skipped), the STOP RED the brief names. None of the five files
is applied anywhere; ethio-staging's newest mark is 20261219020300, as the ruling states.

## Apply order and pairing lines

Unchanged from stop 1: the files chain from task b2's mark 20261219020300. Apply in this order, one at a time, each
followed by its mark's read-back:

apply 3c1f7a52 → expect mark 20261219170000
apply a8d24e91 → expect mark 20261219170100
apply 6e0b9c47 → expect mark 20261219170200
apply d47f1a08 → expect mark 20261219170300
apply 1b95e3c6 → expect mark 20261219170400

The pull request's preflight job reports "STAGING BEHIND" until ethio-staging holds 20261219170400, as expected
(STOP REDS).

## The files (bytes by `wc -c`, sha256 by `shasum -a 256`, this tree)

| File | Path | Bytes | sha256 | Changed by ruling 1 |
|---|---|---|---|---|
| 1 | `supabase/migrations/20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql` | 41754 | `868b3db74dcfebda393610784daf6b72a0eafc3240b842ccd74e0af6ec671de8` | no |
| 2 | `supabase/migrations/20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql` | 88464 | `d5506b2a10108f57534d8bb390d3ee6df469fc44078135ddb59956dede1247c9` | no |
| 3 | `supabase/migrations/20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql` | 71287 | `b72764005298691a0cf4818856236c11d6c649cc3b0d178635869d8143fa10d0` | yes |
| 4 | `supabase/migrations/20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql` | 72856 | `c782338c0210cd0564760707d0d7f48c59cd97fcd20075feb68744516f6cfb3c` | yes |
| 5 | `supabase/migrations/20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql` | 241884 | `e6cf9a027e540d7fb03f672c39305a2916478fede33f112479169c3e7eb8b4c5` | yes |

Correction to stop 1: file 2's size was given as 88448, the file's character count. It is 88464 bytes; its sha256 is
the one stop 1 gave, so the file is unchanged.

### File 3: block, end, report (ruling 1 points 2 and 5)

- `message_gate` gains a fourth argument, `p_other uuid DEFAULT NULL`: the other person when the sender is the ad's
  seller (the asker of a private answer). Without it, the other person is the ad's seller, as before.
- New service function `message_gate_answer(text)`: the gate's answer in the store's form,
  `{ok:false, code}`, or for `messagingLimited:<end>` the code cut at its first colon and the end in `resets_at`. Its
  grants are service_role only.
- The store's two gate steps return it, so `src/server/messages/send.ts` is unchanged. The question doors keep
  `messagingLimited:<end>` through `message_gate_refuse` (file 5).
- New proofs: (d) also blocks through `p_other` (`blocked` four times). (g) adds two strikes, and the store answers
  `messagingLimited` with `resets_at` equal to the limit's `ends_at`; `message_gate_answer('paused')` answers
  `{ok:false, code:'paused'}`.

### File 4: seller tools (ruling 1 point 3, DEC-706)

- Removed from the file:
  - the service pair `seller_texts_to_judge` and `seller_text_verdict`;
  - the column `seller_tools.away_state`, its check and its index;
  - the column `saved_replies.state` and its index.
- `seller_away_set` and `saved_reply_set` write the text only; `my_seller_tools` reads no state.
- The store gains `p_question uuid DEFAULT NULL`, in the same DROP and CREATE (seven arguments). File 4's store
  refuses a non-NULL value; file 5's opens it to its one caller.
- The Away reply:
  - it is written by the store as kind `auto`, state `pending`, with its own message job (`screening_enqueue`);
  - `screening_apply` delivers or hides it like any message;
  - it still comes only after a buyer's message, once per conversation (its own client id), and not while the seller
    has a live strike or a freeze.
- THE STORE'S NAMED RULE is narrowed to `message_starter_answer`'s answers: only they are stored delivered and skip
  the judge. The store's COMMENT says so.
- Proofs:
  - (a) asserts the judgement columns are absent.
  - (b) the Away reply at seq 2 is pending with a queued job, and it comes once in four messages.
  - (c) saved replies up to the limit.

### File 5: the question kind (ruling 1 points 1, 2 and 6)

- **Point 1, appeal of a message's or a question's strike.** New door `appeal_strike(p_strike uuid, p_sentence text)`
  on the door shell (`door_context('owner', …, 'appeal')`).
  - Only the strike's own person may appeal, and only kinds `message` and `question`.
  - It refuses `severeNoAppeal` for a severe strike or a severe policy code (DEC-447).
  - The part the strike was given for must still be hidden: the message (read through the caller's own party row,
    CF-MSG-3), or the caller's part of the question.
  - The verdict must be the newest decided one on the item's content as it stands, not decided by a person, and
    within `appeal.window_days`.
  - One appeal per strike (`alreadyAppealed`, also on a unique violation).
  - The sentence is cleaned and bounded as `appeal_listing` cleans it.
  - It inserts the `screening_appeals` row, then calls `screening_enqueue(kind, item, appeal)`.
  - The kind-switched functions answer the appeal stage:
    - `screening_claim` treats an appeal job on a hidden message, question or answer as refused;
    - `screening_gate` lets an open appeal move a hidden message to delivered and a hidden question to passed;
    - `screening_apply` closes the appeal stale when the item moved, and otherwise applies the appeal judge's
      verdict: an overturn delivers or publishes, and anything else upholds;
    - `screening_appeal_close_core` is redeclared with message and question branches.
  - An overturn ends the strike and its limit through `standing_appeal_overturned` (file 2's trigger) and sends the
    notice `appeal.result`.
  - The door joins the manifest, the public-surface allowlist, the acceptance-doors allowlist (`account`),
    check-doors' grant-without-caller lines (until its screen), the screening hooks (`own-path`, DEC-447) and the
    refusal classes. CFRR-10 named its five new codes; they join the existing 400 class "a rule over the rows related
    to the one named".
- **Point 2, a private answer is a message (DEC-707).**
  - `listing_question_answer`, called privately, runs these steps:
    - it marks the question answered privately (`answer_public` false, `answered_at`); the question keeps no text and
      gets no job;
    - it then calls `message_store(seller, ad's public id, NULL, md5(question || ':answer'), text, 'person', question)`.
  - THE STORE'S SECOND NAMED CASE, written in the store and in its COMMENT:
    - with `p_question` alone, the ad's seller writes to the asker of a passed question on the seller's own ad,
      answered privately and holding no text;
    - the message goes into the ad's conversation with the asker as buyer, opened if none exists;
    - every `message_gate` check applies, with the asker as the other person;
    - the message is pending with its own job, and its delivery tells the asker `messages.received_buying`.
  - The door spends `message_send`; the store spends `conversation_open` when it opens one.
  - A store refusal raises through `message_gate_refuse` (or `rateLimited` with its end), and the door's exception
    block takes the question's mark back.
  - A public answer is refused (`nothingChanged`) while an appeal of that question is open, so a re-answer cannot
    replace the appeal's job.
  - New table checks: `answer_whole` (the answer's text, state and public flag agree) and `answer_after` (only a
    passed question is answered).
- **Point 6.** `screening_material`'s question branch carries the question as quoted context for an answer
  (`answers.question`, G54 b), once the question has passed and an answer exists.
- Proofs:
  - (f) is rewritten. A private answer is a message in the asker's conversation, pending with a queued job. The
    question has no text and no job and stays unpublished. A second private answer, and a public answer after it,
    are `nothingChanged`. The message passing tells the asker `messages.received_buying`.
  - (g) pages two public pairs.
  - (j), message appeal:
    - a refused message gives a second strike and a limit, and `appeal_strike` opens the appeal;
    - a second appeal, a severe strike's appeal and another person's strike answer
      `alreadyAppealed,severeNoAppeal,badValue:strike`, and one appeal row stands;
    - the job is queued at stage `appeal`;
    - when the appeal judge passes, the message is delivered, the appeal overturned, the strike overturned and the
      limit ended, and `appeal.result` is sent.
  - (k), answer appeal: a refused public answer gives the seller a strike, and the appeal's sentence is cleaned.
    When the judge passes, the pair is published, the appeal and strike are overturned, and `appeal.result` and
    `questions.published` are sent.
  - The rollback check also counts `screening_appeals` and `standing_strikes`.

## The md5 of every new or redeclared body, `md5(replace(prosrc, chr(13), ''))`

Each value is also compared with the live body by its file's post-check, which db:proof ran. Files 1 and 2 are as at
stop 1; a value marked ⟳ changed in this correction, and ✚ is new.

| File | Function | md5 |
|---|---|---|
| 1 | notice_outbox_pace | fd4d83cdf2a941747a94f965a2728a2e |
| 1 | message_mail_returned | 56d9fe72abd94f67faac9437845e1f2b |
| 1 | message_notify_received | 125d8e389ad2c84b08e46efaddaeeff8 |
| 1 | message_remind_core | a3046741c50543a1791444e8ae19b445 |
| 1 | message_remind_run | daf1cdfef2df68de55c8f119f0cd5544 |
| 1 | saved_gone_notify | 58565906522c564c869a04f568e2fa4e |
| 2 | standing_state | 07b74362f2149dc42b699869847ccd11 |
| 2 | standing_apply | 588cb7208559d9a2a2edb642275c8bee |
| 2 | my_standing | 83088cfa17d8643b8e7d03254b62c97e |
| 2 | standing_appeal_overturned | f7b96ed595e28f2a51fd330ac0068aa9 |
| 2 | message_gate | 9e331797c9cce640fb7a88ba8eedf995 |
| 2 | message_fallback | c6b6d001cdd553f2c9b0aa0e7efcfc45 |
| 2 | screening_posting_gate | c441f8b0e218064e1598d5de1e55e372 |
| 2 | reveal_listing_contact | 81a4981ddf3e24b3fe1db83408edb8eb |
| 2 | screening_apply | 68a03fc081460df5b4a6ccd70959e49a |
| 3 | message_gate ⟳ | f61a742d624b1f445f5b442a06a1485c |
| 3 | message_gate_answer ✚ | aaa2ea9ff729c5cdf4ef16825a4751f9 |
| 3 | message_store ⟳ | 10e21a685007bcf72fd6c7844e264df8 |
| 3 | conversation_messages | 77bbd9b6de4d99015deb3093143308cc |
| 3 | conversation_block | c2b2faf0d1df4ff29e7b07520d43c83c |
| 3 | conversation_end | 6c2bf051c6da85aa3c875a6e35539dcf |
| 3 | conversation_report | 62ea4f4af255867bf87f95fb4d27d664 |
| 3 | message_report_settle | 862bb28185218f47ba94b7f50e98bd5d |
| 3 | conversation_unblock_staff | 64c2a71dc1087323afabc64d67d5be92 |
| 4 | message_store ⟳ | f349c650a3a167a6858aecc1ec1b15ca |
| 4 | conversation_messages | 7805bacf53f70ee1b6bc2aa99876f2bc |
| 4 | seller_away_set ⟳ | 3934d9d0087239e135c8e853d5672ee3 |
| 4 | saved_reply_set ⟳ | 986ce8d7f11fdfdd3ed6fe12028f74a5 |
| 4 | saved_reply_delete | 91dc2ce68ef3bf70e6cf24067eab29d3 |
| 4 | my_seller_tools ⟳ | bd38d3f5994e99e0c4eea574c4ffdb32 |
| 4 | seller_reply_speed | c9afc560cee1cbae2f452282fc727650 |
| 4 | message_starter_answer | 31cb8fc7b24cae6d764524aa39b0d37a |
| 4 | reply_speed_core | e1a012528ea8859f5a7c5825e50826eb |
| 4 | reply_speed_run | f2b4782cd309369cd09e7325e4dc6b47 |
| 5 | question_verdict_outcome | 619ff7625317ac64bd0bfdf8a5f1cc01 |
| 5 | message_gate_refuse | 51a56f13f5c67803a9df464c62e53234 |
| 5 | screening_item_country | 97e3e5b61d9debaf667dd16c96c3dd97 |
| 5 | screening_material ⟳ | 8bc00a8b8ba0c7eca8b36bc0ca966a22 |
| 5 | screening_enqueue | 7c89cefe2f861411d4d3086ced152031 |
| 5 | screening_gate ⟳ | 01e754d4f12232aac855afc2b6e28da4 |
| 5 | screening_person_verdict | 9d45b9801f699938153ba7182b159b98 |
| 5 | screening_claim ⟳ | d62ee0467c5ca98d79215c50d91bc6c0 |
| 5 | screening_apply ⟳ | d4ec4cccfcbb2db40edf8173860b212b |
| 5 | screening_verdicts_final | 9bf2c53b7eb8a02cd79851788339eeac |
| 5 | screening_appeal_close_core ✚ | 6dbdce758d111df62b09ce7fec64f79c |
| 5 | screening_verdicts_gone | 944709ebca720dc21ffef752c8981305 |
| 5 | message_store ✚ | 31fbed7244e443b582d2d9da517b8dfd |
| 5 | listing_question_ask | d2df44d5c741b682d8b20a45c47d9874 |
| 5 | listing_question_answer ⟳ | bac2959fb10bd7a1f9f9bcd33e128aac |
| 5 | listing_questions | 7d128d9678499c6f0711c0853753ee4e |
| 5 | appeal_strike ✚ | a17c95b2bbabc9d36e95e98167e91f07 |

Removed from file 4: `seller_texts_to_judge` (stop 1: a0f244da746d3458219b81df450649f7) and `seller_text_verdict`
(0f52fdef0dfc45a2facdf01b434a66b9). A function redeclared in more than one file (`message_gate`, `message_store`,
`conversation_messages`, `screening_apply`) is live at its last file's value once every file is applied:
`message_store` at file 5's.

## The lists ruling 1 moved

- `scripts/doors/manifest.txt`:
  - `appeal_strike` added (owner, authenticated, dial `appeal`, class `account`, codes `alreadyAppealed`,
    `appealWindowClosed`, `badValue`, `notRefused`, `notSignedIn`, `personDecided`, `severeNoAppeal`, `unknownDial`);
  - `listing_question_answer` gains `rateLimited`.
- `src/lib/door-codes.generated.ts` regenerated by `bun scripts/doors/door-types.ts`.
- `scripts/public-surface-allowlist.txt`: `appeal_strike` added; the lines for `seller_away_set`, `saved_reply_set`
  and `listing_question_answer` reworded, with no "judged once when saved".
- `scripts/conformance/screening-hooks.txt`: `door#appeal_strike(uuid,text)` added; `seller_away_set` (DEC-706) and
  `listing_question_answer` (DEC-707) reworded.
- `scripts/doors/permission-register.txt`: `saved_replies` and `seller_tools` name no judge function.
- `scripts/acceptance-doors-allowlist.txt`, `scripts/doors/check-doors-allowlist.txt`: `appeal_strike`.
- `scripts/conformance/refusal-classes.txt`: the five appeal codes.
- `scripts/conformance/pause-switches.ts` and `.test.ts`:
  - the store's gate step may answer through `message_gate_answer(v_gate)`;
  - a new test proves it on a good body and a planted other code.
- `scripts/conformance/messages-store.ts` and `.test.ts`:
  - `screening_appeal_close_core` joins `KIND_FUNCTIONS` (CF-MSG-6);
  - the doc comments carry the narrowed named rule;
  - CF-MSG-3's exact list of browser-callable readers of `messages` gains `appeal_strike` (an assertion whose shape
    changed: one name added).

## Guard lines (`bash scripts/check-migrations.sh`, this tree)

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
Random-text guard OK (floor 20261115000000).
Mark guard OK (floor 20261219010000).
EXPLAIN-text guard OK (floor 20261219010000).
Migration guard OK.
```

`bun run db:proof --fresh` on this tree, last line:

```
db:proof PASS (production-shaped) — applied 701/701, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (164 write doors), CLI 2.120.0, cold, 125 s
```

The first fresh run on the corrected tree failed in file 5's own proof: (j) and (k) planted a code object with no
`box` and no `evidence`, which `screening_codes_ok` refuses. The proofs now plant whole code objects; the run above is
on the final files.

`bunx vitest run scripts --maxWorkers=2` on this tree: `Test Files  208 passed (208)`, `Tests  1250 passed | 1 skipped
(1251)`. Its first run on the corrected tree had 5 failures, each fixed at its root:
- CF-MSG-1 to 3: `appeal_strike` read `messages` without the caller's party row. It now reads through it.
- CFRR-10: the five appeal codes had no class.
- CF-SHK-1: the hook line named no DEC.

`bun run typecheck` and `bun run lint` are green. `bun scripts/doors/check-doors.ts`:
`check-doors static OK: 303 manifest lines reconcile with the migrations' catalogue`.

## Departures and notes

- File sizes (MAJOR, as at stop 1): file 5 grew from 146128 to 241884 bytes, mostly the post-checks of the larger
  redeclared `screening_claim` and `screening_apply` and the new proofs (j) and (k). Each file is still one concern
  with its proofs (ruling 1 point 7 accepts the sizes as they stand).
- Ruling 1 point 4 (CF-MSG-8's allowlist lines `code | LX1 draws its sentence with its screen | 2027-01-31` for
  `blocked`, `conversationEnded`, `frozen`, `messagingClosed`, `messagingLimited`, `noPublicName`, `savedReplyLimit`,
  `contactHeld`) is carried to STEP 8, where CF-MSG-8 lands (MINOR).
- The window between applying files 2 and 3 (MINOR): file 2's gate answers `messagingLimited:<end>`, and task b2's
  store returns it raw until file 3 is applied. In those minutes a limited person's send fails with a server error.
  Applied in the order above, one at a time, the window lasts as long as the apply of file 3.
- The kind is built on the line before the mark (MINOR, as at stop 1).
- Stop 1's departure "an Away reply spends the seller's `message_send` dial" no longer holds: the Away reply is written
  inside the buyer's own call and spends nothing. A private answer spends `message_send` (the door) and, when it opens
  the conversation, `conversation_open` (the store) (MINOR).
- A private answer opens a conversation on a live ad only (`listingNotAvailable` otherwise), as a buyer's first message
  does (MINOR).
- No browser test ran: the five files are not on ethio-staging. CI's temporary backend, built from every migration, is
  the proof.
- Generator and edit scripts used for the files live under `/tmp/ethio-scratch/cursor-stage3-x1/` (the operator's to
  remove).
