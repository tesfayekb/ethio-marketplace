MIGRATION — cursor-stage3-set1 part A: six migrations (the Seen setting, Seen both ways, what waits, the decision, the held ad, the bot's audit)
DONE: parts STEP 0, STEP 1 (census below), STEP 2 (migrations and the standing lists they demand), STEP 3
LEFT: parts STEP 4 (types patch, the server, the guard), STEP 5 (browser tests), STEP 6 (documents, final report)
CI: for dev `a7680c80b`, the task's base (no run on this branch yet)
# CI Status (auto-generated — do not edit by hand)

- Commit: `a7680c80b92c78bc07a3ed96165592d56fc97743` (short `a7680c8`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T05:12:31Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53091832814
FILES:
docs/governance/briefs/cursor-stage3-set1.md
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/messages-store.test.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/uncalled-writers-allowlist.txt
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/notices/audit-actions.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/lib/door-codes.generated.ts
supabase/migrations/20270101061600_437c2c7f-f878-4936-8082-bd31bc4fa67e.sql
supabase/migrations/20270101061601_629894a4-4092-4d88-97fc-126a6e50002c.sql
supabase/migrations/20270101061602_c031a194-340c-40ea-9aae-f0bddec8b617.sql
supabase/migrations/20270101061603_e032dc4f-141a-4db5-9f76-fb43ab5a23c6.sql
supabase/migrations/20270101061604_180fbead-73b8-428c-8f2a-ab0ec5ec03c5.sql
supabase/migrations/20270101062600_c23b8c0a-61bd-4dcb-8176-642fa051d000.sql
Review: READY · 0 BLOCKER · 0 MAJOR · 4 MINOR · on cb3d37f · tree d419a5e5162431299b5a38277ad7b416a11b1d60

## What is needed

Apply the six files on ethio-staging (Apply migrations), in name order, then paste the supervisor's answer here.

## The files

1. `20270101061600_437c2c7f-f878-4936-8082-bd31bc4fa67e.sql`
   - sha256 `a88d43b1ccb7045f8c54421f02a0947e4e6a4ce0998b66f0d488979fbae13b8b`, mark `20270101090000`
   - Creates: table `messaging_prefs` (born closed), `my_messaging_prefs()`, `my_messaging_pref_set(text,boolean)` (contracts 1, 2).
   - Proofs: grants, policies, flags, bodies; default with no row; off and on; `badValue:key`, `badValue:on`; no caller.
2. `20270101061601_629894a4-4092-4d88-97fc-126a6e50002c.sql`
   - sha256 `27bd6e0caceecad30a9134ccaf58940dddea745e4824bf17a2665839c0703d21`, mark `20270101090100`
   - Redeclares: `conversation_messages` (contract 3).
   - Proofs: the mark with both switches on, either off, both off, on again; unread counts equal in every case; `conversation_seen` records.
3. `20270101061602_c031a194-340c-40ea-9aae-f0bddec8b617.sql`
   - sha256 `2c36336ab09558c14cb7275423af436f299000e2bfd3c324bc588df44ffdedd2`, mark `20270101090200`
   - Creates: indexes `screening_verdicts_hold_idx`, `standing_strikes_severe_open_idx`; service-only `screening_waiting_item(text,uuid)`. Redeclares: `admin_screening_exceptions` with `waiting` (contract 7).
   - Proofs: grants, bodies, indexes (`pg_index`); the list over failed, severe, doubt, refused and released items (3 messages and 2 questions wait); keys; another market's staff sees none; `held` and `appeal` keys; `badValue:kind`.
4. `20270101061603_e032dc4f-141a-4db5-9f76-fb43ab5a23c6.sql`
   - sha256 `a7f3c369b3ca9deb1cdbe4a30ff1b0c58e08ab1c9e1819bda0c3922b9b6f76f5`, mark `20270101090300`
   - Changes by computed insertion: `screening_apply` (a waiting message a person releases passes the release gate). Creates: service-only `screening_question_decide`, `screening_waiting_decide`; door `admin_decide_waiting(text,uuid,text,text)` (contract 8).
   - Proofs: grants and bodies; member, own words, no reason, unknown decision and kind, gone item; release of a severe hold ends the stop; doubt; open appeal closed overturned; waiting message delivered; refusal under the code `other`; waiting message of a limited sender stays hidden `releasedUndelivered`; severe answer refused; failed and private questions released; shown answered question refused; ten audit rows.
5. `20270101061604_180fbead-73b8-428c-8f2a-ab0ec5ec03c5.sql`
   - sha256 `6aa62eaecffd2cf156438d41b9ccf788661701c8418687d78c192cb6c5a8ceda`, mark `20270101090400`
   - Changes by computed insertion: `transition_listing_core` (contract 9).
   - Proofs, scratch market with deciding on: held severe ad removed by staff leaves a person's refusal and ends the stop; a removed ad with an undecided strike, restored, judged, staff-edited, closed and reopened, stays stopped; a staff hold lifts nothing and the release does.
6. `20270101062600_c23b8c0a-61bd-4dcb-8176-642fa051d000.sql`
   - sha256 `7f1d91cd8cbe2d2d1bdb0c66959764a500c624435d1367ff17d3eaa1fd75b207`, mark `20270101090500`
   - Creates: service-only `site_bot_audit(uuid,text)` (contract 4's audit row).
   - Proofs: closed to browser roles; one row per permitted attempt with its outcome; member, no actor and unknown outcome leave none.

## Apply pairing

apply 437c2c7f → expect mark 20270101090000
apply 629894a4 → expect mark 20270101090100
apply c031a194 → expect mark 20270101090200
apply e032dc4f → expect mark 20270101090300
apply 180fbead → expect mark 20270101090400
apply c23b8c0a → expect mark 20270101090500

## Function bodies, `md5(replace(prosrc, chr(13), ''))`

| function | md5 | how |
|---|---|---|
| `my_messaging_prefs` | `fe16ecd2012fb4e66223ddfda1e0e64f` | new |
| `my_messaging_pref_set` | `f64bdaab6e278805b940b9208e59e940` | new |
| `conversation_messages` | `66545d7908d94a3d5f246324b961d735` | redeclared (was `019a99108dc470e32860f23861b2d163`) |
| `screening_waiting_item` | `66d12792c969936e68a2e5eb95af4aa6` | new |
| `admin_screening_exceptions` | `8457177a8797286d76c1c876835d365a` | redeclared (was `973b306065e3bb6cabcd49a76ce28f90`) |
| `screening_apply` | `cfd7c089e4b816252d9545d55ff50eff` | inserted (was `6f0232e8f4906d8050dc8a81f0ebdce3`) |
| `screening_question_decide` | `1b5393ddcb06561443eef7549f0e76a5` | new |
| `screening_waiting_decide` | `17da6318577a943c358ea1e6fc4b2662` | new |
| `admin_decide_waiting` | `d2b8ea68678ecf1a47abfa7103a88fba` | new |
| `transition_listing_core` | `1230229aa648c816cf9b23fd80d8e78a` | inserted (was `47b1d4fbd8e95dfe07721044da4c62a2`) |
| `site_bot_audit` | `b51d2e0b787c4ac591d4955ae2dfb1c8` | new |

## Checks

pre-stop scan: 8 of 8, 437c2c7f 629894a4 c031a194 e032dc4f 180fbead c23b8c0a

`bash scripts/check-migrations.sh`, on the final files:

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
Mark guard OK (floor 20261219010000).
EXPLAIN-text guard OK (floor 20261219010000).
Migration guard OK.
```

`bun run db:proof --fresh`, on the final files:

```
db:proof PASS — applied 838/838, acceptance check OK (233 write doors), CLI 2.120.0, cold, 225 s
db:proof PASS (production-shaped) — applied 838/838, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (233 write doors), CLI 2.120.0, cold, 225 s
```

`bunx vitest run scripts --maxWorkers=2`, on the final files:

```
 Test Files  239 passed (239)
      Tests  1380 passed | 1 skipped (1381)
   Duration  249.21s
```

`bun run typecheck` and `bun run lint`: exit 0.

`bun run checks` ran whole before the self-review's fix (which changed file 4 only; the guard, `db:proof` and the laws above ran again after it): `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1132s`. NOT RUN, by reason:

- Only in a GitHub run (Actions API, artifacts, SARIF upload): `scope` (2), `lovable-guard-ran` (1), `red-law` (2), `e2e` (6), `semgrep` upload and its warning (2).
- Only CI promotes: `promote` (4).
- Staging credentials: `e2e-preflight` (4).
- Dependencies already installed: six `Install dependencies` steps.
- Pinned linux/x64 binary on a darwin/arm64 machine: actionlint, gitleaks (2).
- Would make this clone shallow: `component-tests › Read dev's job times` (1).

Expected stop red: the staging preflight until the apply. No browser test was run.

## Census (STEP 1)

- consumers:
  - The other side's mark is shown by `conversation_messages` alone (`seen_seq`), read by `messages-service.ts:294` and drawn by `message-bubble.tsx:11`.
  - The caller's own counts (unchanged): `my_conversations`, `shop_conversations`, `my_shops`, `my_unseen`, `message_remind_core`, `message_mail_returned`, `conversation_seen`, `message_store`, `shop_member_add`; the staff case's `person_seen_seq` (`case_seen`, `my_case`, `my_cases`).
  - `setBotWebhook`: `scripts/notices/telegram-webhook.ts` alone. `registerWebhook`: that script and its test.
  - `telegramWebhookSecret`: `src/routes/api/public/telegram.ts:109` and the script.
  - `admin_screening_exceptions`: no SQL caller. `safety-service.ts` (held, appeal), `exceptions-page.tsx`, `safety-tabs.tsx`, `sections.ts`, `review-state-line.tsx`; `screening-pipeline.spec.ts` (391, 445, 481 `badValue:kind`, 1251), `screening-judge.spec.ts:319`, `ad-translation-jobs.spec.ts:627` (exact row keys 654, 674), `admin-services.spec.ts` (864, 900, 1652, 1693), `scripts/conformance/messages-doors.ts` (45, 50).
  - Callers of `transition_listing_core` that can move a held ad: `admin_decide_exception` (active, rejected), `admin_review_listing` (active, reduced, rejected, held), `admin_move_listing_core` (the staff target, removed included), `screening_apply` (the verdict's status), `admin_decide_appeal` (active). An owner is refused `severeRemove` on a held ad. `minor_close_core` skips held ads; `designation_sweep_core` takes active and reduced; `resume_listing` and `set_listing_level` take paused; `appeal_decision_undo` takes live ads.
  - Not shown with no road to a person:
    - A failed job of any kind on a pending or hidden item, an appeal's job included: listed (`failed`).
    - A hold that names a severe code or that a person placed, or an open severe strike: listed (`stopped`).
    - A judge's hold that names no rule: listed (`doubt`).
    - Not listed: the two cases under Findings, and an item that is gone.
- definition: the mark's person is the other party; a shop's side is its owner. A provider caller is a call through `bot.ts` `call`.
- tests: the proofs above; `src/server/telegram/bot.test.ts`, `scripts/notices/telegram-webhook.test.ts`, `src/routes/api/admin/site-channels/check.test.ts`. Seen mark in browser specs: `messages-seller-tools.spec.ts` SLT-3 reads the other side's `seen_seq` (default on: same values); `messages-deny.spec.ts` and `messages-safety.spec.ts:608` read the caller's own `last_seen_seq` (unchanged). SCD-8, SCD-10, SCD-15, SIB-4, SIB-5, SIB-6, STL-1, SEC3-B2 were not run: `message_frozen` and `screening_posting_gate`, which their gates read, are unchanged, and staging does not hold these files yet. `SET1-` is free (`rg -n "SET1-" src scripts e2e`: no hit).
- lists: manifest, three new lines; `conversation_messages` and `admin_screening_exceptions` cells unchanged. Exact key list of `conversation_messages`' answer in `e2e/` or `src/`: none found; `messages-seller-tools.spec.ts:99` asks `toContain("seen_seq")`. Reset map: `messaging_prefs` EXEMPT. Route census (`routes.test.ts`): STEP 4.
- old-file-readers: the key keeps its name; the app's reader takes null (`messages-service.ts:302`).

```
$ rg -n --sort path "seen_seq|seenSeq" src e2e scripts | cut -c1-130
e2e/messages-deny.spec.ts:147:      .select("user_id, role, last_seen_seq, archived_at, country_code")
e2e/messages-deny.spec.ts:187:      last_seen_seq: 1,
e2e/messages-deny.spec.ts:193:    ).toMatchObject({ last_seen_seq: 0, archived_at: null });
e2e/messages-deny.spec.ts:593:    expect(await row(buyer)).toMatchObject({ last_seen_seq: 2, archived_at: null });
e2e/messages-deny.spec.ts:594:    expect(await row(seller)).toMatchObject({ last_seen_seq: 0, archived_at: null });
e2e/messages-deny.spec.ts:600:    expect(seen).toEqual({ ok: true, last_seen_seq: 1 });
e2e/messages-deny.spec.ts:601:    expect(await row(seller), "MSD-8: the caller's row rose").toMatchObject({ last_seen_seq: 1 });
e2e/messages-deny.spec.ts:603:      last_seen_seq: 2,
e2e/messages-deny.spec.ts:609:    expect(lower, "MSD-8: it never falls").toEqual({ ok: true, last_seen_seq: 1 });
e2e/messages-deny.spec.ts:616:      last_seen_seq: 2,
e2e/messages-safety.spec.ts:608:      .select("user_id, role, last_seen_seq, archived_at, ended_at")
e2e/messages-seller-tools.spec.ts:88:  async function seenSeqOf(person: TestUser, conversation: string, what: string) {
e2e/messages-seller-tools.spec.ts:99:    expect(Object.keys(answer), `${what}: the reader names the Seen mark`).toContain("seen_se
e2e/messages-seller-tools.spec.ts:100:    return answer["seen_seq"];
e2e/messages-seller-tools.spec.ts:375:    ).toMatchObject({ ok: true, last_seen_seq: 1 });
e2e/messages-seller-tools.spec.ts:377:      await seenSeqOf(scene.buyer, conversation, "SLT-3: the buyer reads"),
e2e/messages-seller-tools.spec.ts:381:      await seenSeqOf(scene.seller, conversation, "SLT-3: the seller reads before writing"),
e2e/messages-seller-tools.spec.ts:393:      await seenSeqOf(scene.seller, conversation, "SLT-3: the seller reads after writing"),
e2e/messages-seller-tools.spec.ts:404:    ).toMatchObject({ ok: true, last_seen_seq: 2 });
e2e/messages-seller-tools.spec.ts:411:    ).toMatchObject({ ok: true, last_seen_seq: 2 });
e2e/messages-seller-tools.spec.ts:413:      await seenSeqOf(scene.seller, conversation, "SLT-3: the seller reads the risen mark"),
scripts/acceptance-doors-allowlist.txt:168:conversation_seen(uuid,bigint) | account | Writes only the caller’s own conversation_pa
scripts/conformance/messages-store.test.ts:153:  "  UPDATE public.conversation_parties SET last_seen_seq = 1 WHERE user_id = v_uid
scripts/conformance/messages-store.test.ts:722:      expect(store?.body).toContain("last_seen_seq = v_seq");
scripts/conformance/messages-store.test.ts:730:        "  UPDATE public.conversation_parties SET last_seen_seq = 1, archived_at = 
scripts/conformance/messages-store.ts:220:const MOVES_MARKS = /\bSET\b[^;]*\b(?:last_seen_seq|archived_at)\b\s*=/i;
src/features/messages/conversation-view-states.test.tsx:81:): ConversationRead => ({ messages, open: true, blockedByMe: false, see
src/features/messages/conversation-view-states.test.tsx:174:    service.readMessages.mockResolvedValue(read([], { seenSeq: null })
src/features/messages/conversation-view.tsx:349:                    <MessageBubble message={message} seenSeq={poll.seenSeq} />
src/features/messages/message-bubble.tsx:8:function stateKey(sent: ConversationMessage, seenSeq: number | null): MessageKey {
src/features/messages/message-bubble.tsx:11:  return seenSeq !== null && sent.seq <= seenSeq ? "messages.state.seen" : "messages.s
src/features/messages/message-bubble.tsx:22:  seenSeq,
src/features/messages/message-bubble.tsx:25:  seenSeq: number | null;
src/features/messages/message-bubble.tsx:62:                {t(stateKey(message, seenSeq))}
src/features/messages/messages-service.test.ts:173:        seen_seq: null,
src/features/messages/messages-service.test.ts:190:      seenSeq: null,
src/features/messages/messages-service.test.ts:193:      ok({ messages: [], open: false, blocked_by_me: true, seen_seq: 4 }),
src/features/messages/messages-service.test.ts:199:      seenSeq: 4,
src/features/messages/messages-service.test.ts:209:        seen_seq: null,
src/features/messages/messages-service.test.ts:220:    state.rpc.mockResolvedValue(ok({ ok: true, last_seen_seq: 7 }));
src/features/messages/messages-service.test.ts:522:        seen_seq: null,
src/features/messages/messages-service.test.ts:534:      seen_seq: null,
src/features/messages/messages-service.test.ts:543:      seenSeq: null,
src/features/messages/messages-service.test.ts:890:      seen_seq: null,
src/features/messages/messages-service.test.ts:913:      seen_seq: null,
src/features/messages/messages-service.ts:85:  seenSeq: number | null;
src/features/messages/messages-service.ts:294:  const seen = answer["seen_seq"];
src/features/messages/messages-service.ts:302:    seenSeq: seen === null || seen === undefined ? null : count(seen, door),
src/features/messages/messages-service.ts:315:  count(answer["last_seen_seq"], door);
src/features/messages/shop-messages.test.tsx:210:      <MessageBubble message={first} seenSeq={null} />
src/features/messages/shop-messages.test.tsx:211:      <MessageBubble message={{ ...first, seq: 2, member: null }} seenSeq={null} 
src/features/messages/use-conversation-poll.test.tsx:36:  seenSeq: null,
src/features/messages/use-conversation-poll.test.tsx:65:      .mockResolvedValueOnce(read([theirs(2)], { seenSeq: 1 }));
src/features/messages/use-conversation-poll.test.tsx:75:    expect(result.current.seenSeq).toBe(1);
src/features/messages/use-conversation-poll.ts:26:  seenSeq: number | null;
src/features/messages/use-conversation-poll.ts:42:  seenSeq: null,
src/features/messages/use-conversation-poll.ts:132:          seenSeq: answer.seenSeq,
src/integrations/supabase/types.ts:1705:          last_seen_seq: number
src/integrations/supabase/types.ts:1717:          last_seen_seq?: number
src/integrations/supabase/types.ts:1729:          last_seen_seq?: number
src/integrations/supabase/types.ts:8733:          person_seen_seq: number
src/integrations/supabase/types.ts:8775:          person_seen_seq?: number
src/integrations/supabase/types.ts:8817:          person_seen_seq?: number
```

- second-readers: the conversation fixtures in `messages-service.test.ts`, `conversation-view-states.test.tsx`, `shop-messages.test.tsx` and `use-conversation-poll.test.tsx` carry null or a number and stay. The bot's stand-in (`stand-in.ts`) stays; STEP 4 decides what it answers for the held address.
- environments: nothing reads an environment value anew; STEP 4's route uses the two readers the script uses.
- mechanisms: `conversation_messages`, `conversation_seen` and `my_notice_pref_set` were read in their newest declarations in `supabase/migrations/`, not on the `db:proof` stack (rule 50 allows no query of it); each redeclared body's md5 is pre-checked by its file. The route mechanism and `check.ts` are the model; `routes.test.ts` gains the line in STEP 4.
- cell-meaning: `my_messaging_pref_set` spends `notice_pref`, one person's changes of their own setting in an hour; neither setting door names a row's country.
- callee-codes: the setter's `badValue:key`, `badValue:on`. `admin_decide_waiting`: a refusal raised by `message_person_decide`, the question's core or `standing_apply` passes the shell as it is; `screening_apply` answers its own refusals as JSON, so the core checks the item's state afterwards and raises if the decision did not take, leaving nothing. The listing codes on its manifest line come from the shared apply's ad branch. Contract 9 adds nothing a removing door's caller reads.
- premises: all twelve confirmed at their lines.
- existing-rows: no row in the new table; no stored row or mark changes. The `db:proof` stack keeps no waiting item: the proofs roll their rows back (file 3 planted 5: 3 messages, 2 questions).
- whole-app-calls: none.
- chunk-graph, first-download: not applicable, no browser file changes by hand. The app reads the two generated files, and the first-download check passed with them (`bundle-budget`). STEP 4's body schema is named with its import in the final report.
- findings: below.
- gate-reach, seeded-gates: as the brief writes them; each proof opens a scratch market and rolls it back.
- user-cases: not applicable, no screen changes.
- permission-owner: not applicable, no permission added or moved.
- queued: INC-1789's open lines stay with their owners; DEC-756 is not built.

Lock census: one holder the brief's line misses, `screening_record` (the ad `FOR NO KEY UPDATE`, then the job; `20261231101503…sql:322-330`).

## Departures

- A sixth file, `site_bot_audit`: contract 4's audit row needs a writer in the database.
- `screening_apply` is changed in file 4: without it a released waiting message skipped the release gate.
- The two list indexes are proven by `pg_index`, not by an `EXPLAIN`.
- Edits a standing guard demanded: `door-codes.generated.ts` and `door-permissions.generated.ts` (under `src/`), `admin_decide_waiting` on the `CF-MSG-3` reader list (`messages-store.test.ts`), and lines in the allowlists listed under FILES. Allowances for the doors' missing caller end by 2027-03-31; `site_bot_audit`'s goes in STEP 4.
- The 9(b) proof seeds a removed ad with an undecided strike, the state an earlier removal left.
- A staff restore of an ad removed from hold keeps the person's refusal on the same fingerprint, so a re-screening of unchanged words rejects it, as after a rejection.

## Review (rule 80)

One MAJOR found and fixed before this report (`cb3d37f`): the release gate for a waiting message. Standing MINOR:

1. The waiting list evaluates every message and question that ever had a hold verdict, so its cost grows with history.
2. Files 3 (31 KB) and 4 (38 KB) are above rule 30's 25 KB; each is one concern and mostly proofs.
3. No `EXPLAIN` in file 3's proof (the EXPLAIN-text guard refuses comparing plan text).
4. No proof decides a question under an open appeal (a message under one is proven).

## Findings (beyond this task)

1. A question or answer a judge refused under codes that are all fixable gets no strike, so no appeal, and is not on the waiting list (`20261231101504…sql:381`, `:393`). The writer can ask again; no person is asked.
2. An answer hidden on a question whose item already holds the asker's strike gives the answerer no strike and no appeal: one strike per item (`20261231153500…sql:106`, `standing_strikes_item_once`, `20261219160100…sql:79`).

## Limits

No screen in this task, so a waiting item is decided by nobody until the Lovable lane is published; the bot is connected by the script until then. No browser test has run. Local scratch for the operator to remove: `/tmp/ethio-scratch/cursor-stage3-set1/`.
