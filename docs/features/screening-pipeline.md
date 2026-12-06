# The screening pipeline — the base (Stage 2, pull request A, part 1; DEC-550, DEC-551, DEC-553, DEC-554)

**Concern.** Every ad that enters review is judged by the same pipeline, and what the pipeline
decides is made by code in the database, never by a model's word or a client's. This part lays the
base only: the tables, the job every ad in review has, the worker's three doors, the law of the
ad's state, the census that no hook is forgotten, a provider's block as its own answer and the
audit's element lines. No model is called here and no ad is moved by the worker while a market's
switch is off (it ships off everywhere).

## The tables (all born closed: service role only, RLS on)

| Table                                                             | Holds                                                                                                                                                                        |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `screening_kinds`                                                 | the kinds of thing judged (`listing` built, `message` not); a new surface is one row                                                                                         |
| `screening_policy`                                                | the codes: `severe`, `rule`, `fixable`; five severe codes are seeded; a severe row cannot be removed, retired or given a country; `provider_block` is one (DEC-455)          |
| `screening_dials`                                                 | the site's rows (`auto_decide.listing` off, `tries.max`, the pass marks) and a market's own rows, only inside the site's floor and ceiling; limits are sealed once           |
| `screening_jobs`                                                  | one job per ad in review: `queued` → `claimed` → `done` or `failed`; stage `rules`, `first`, `second`, `apply`; outcome `applied`, `shadow`, `stale`, `superseded`, `failed` |
| `screening_verdicts`                                              | what each pass answered; append-only for every session (an update, a delete or a truncate is refused)                                                                        |
| `screening_appeals`, `screening_readings`, `listing_translations` | later parts' homes, born closed now                                                                                                                                          |

## The material and the fingerprint

`screening_material(kind, item)` builds the words and facts a judge may read; the street and the
directions go to the rules check alone. The fingerprint is the sha256 of that material's text
(`screening_fingerprint_of`, `screening_fingerprint`). A verdict counts only for the exact content
it was recorded for.

## The enqueue

A trigger on `listings` (`screening_entry`, `screening_listing_entry`) calls `screening_enqueue`
when an ad enters `screening` (a publish, or an edit of typed text that sends a live ad back to
review): one open job, reset when the content changes. The migration also queues the ads already in
review.

## The worker's three doors (service role only)

1. `screening_claim(limit, rules_version)` takes due jobs oldest first (`run_after`, `created_at`),
   skips an ad no longer in review (`stale`), fails a job past `tries.max`, and returns the material.
   A job whose content has a verdict already for this rules version goes straight to `apply`.
2. `screening_record(job, fingerprint, pass, answer)` checks the shape of the answer, writes the
   verdict and routes (`screening_route`): rules with a severe code → `hold`; otherwise `first`,
   then `second` (always forced while `screening_language_proven` is false); a judged answer passes
   only under its pass mark. A failed or blocked answer retries or holds.
3. `screening_apply(job)` re-checks the fingerprint, reads the newest decision verdict and, with the
   market's `auto_decide.listing` on, moves the ad through `transition_listing_core`; with it off the
   job closes `shadow` and the ad stays in review.

## The state law

`screening_gate(kind, item, new_status)` is called by `transition_listing_core`: a service-role move
out of `screening` is refused `autoOff` while the market's switch is off and `noVerdict` unless the
newest verdict for exactly this content is the decision of the status asked for. A service-role move
out of `held` is refused `personOnly`. A person's move (`admin_review_listing`) writes a `person`
verdict itself (`screening_person_verdict`) and closes the open job `superseded`; a staff edit of a
live ad (`admin_edit_listing_core`) writes one too.

## The pin door (INC-1468, DEC-554)

`set_listing_pin` on an ad that is not a draft refuses a typed street or directions line that
differs from the stored one (`notEditable:street_address`, `notEditable:directions`); the pin itself
still moves, and a cleared line (the Edit's Remove pin) is not typed text and is not refused. A
`held` ad is refused `pinNotEditable:held`.

## The census

`scripts/conformance/screening-hooks.ts` with the list `screening-hooks.txt`: every door a member or
a visitor calls, and every non-admin write route, has one line with its class (`hook`, `at-publish`,
`own-path`, `no-content`, `later`) and its reason. A `hook` door must reach `screening_enqueue`
(`walkChain`), a `hook` route must call a `hook` door, and every function that writes `screening`
into an ad's status must be listed (CF-SHK-1..8).

## A provider's block (INC-1270)

The text and image calls to Gemini read `promptFeedback.blockReason` and a candidate's
`finishReason`: a block is its own answer (`blocked`), the gateway's `providerBlocked`, never an
unusable answer. The photo check holds the photo for a person with the block's code; a translation
chunk fails its keys; a seller name is marked unusable. The audit row records the call as
`unusableAnswer` (the `ai_calls.outcome` list has no word for a block yet; a new word needs a
migration, the `AI_OUTCOMES` list and admin label keys).

## The audit's element lines (INC-1467)

`auditPage` prints `[a11y-nodes] <name> <where> <rule> <selector>[ fg=… bg=… ratio=…] | …` for the
first three elements of each serious or critical rule; the failure report prints them under
"Elements of the findings".

## How the tests move an ad out of review

`e2e/helpers/screening-moves.ts` holds both ways (K1): the reviewer's move (a scratch person with
`listings:review`, signed in at aal2, calls `admin_review_listing`) and the pipeline's move (the
service client through the three doors in a scratch market whose `auto_decide.listing` row the
helper writes and removes). `pass` is the one decision the routing cannot reach while the pass
marks are sealed at 0, so the helper records it as a verdict row and applies it through
`screening_apply`. `e2e/screening-pipeline.spec.ts` (SCP-1..SCP-7) proves the closed tables, the
refused doors, the job on publish and on edit, shadow, a market's switch, the final verdict and the
pin door.

## The doors for the screens (Stage 2, pull request A, part 4; DEC-563, DEC-564, DEC-566)

**Concern.** The screens of the screening area (Lovable's Stage 2 screens bundle, which follows this
pull request's merge) read and write only through doors. This part lays them, and no screen.

- **The permission `screening`** has the actions `view`, `decide`, `switch`, `dials`, `policy` and
  `stop`; each door asks its own one at its shell (`door_context`), a write after a fresh second factor.
- **Staff readers** (`screening:view`): `admin_screening_overview`, `admin_screening_dials`,
  `admin_screening_policy`, `admin_screening_exceptions` and `admin_screening_log`. A pass mark's
  number and a verdict's risk are answered only to a holder of `screening:dials`; every other caller
  reads whether the row is set (the private-number law). `admin_screening_queue` and
  `admin_screening_facts` read the review queue under `listings:review`.
- **Staff writers**: `admin_set_screening_dial` and `admin_seal_screening_dial` (`screening:dials`; a
  market's row lies inside the site's limits, a seal is once), `admin_set_screening_policy`
  (`screening:policy`), `admin_stop_screening` (`screening:stop`: every switch row that is on goes
  off, the site's and each market's, in one audit row) and `admin_open_screening_market`
  (`screening:switch`: a market's switch opens by its own door, never typed, and never while a pass
  mark is unset: `passMarkUnsealed`).
- **A person's decision**: `admin_decide_exception` releases or refuses a held ad;
  `admin_decide_appeal` upholds or overturns a person's appeal (`staleAppeal` when the appeal was
  closed meanwhile). Both are `screening:decide`, and a decider who is not a reviewer decides.
- **The seller's doors**: `appeal_listing` (one open appeal for a refused ad, under the dial `appeal`
  of 10 a day per account, every attempt counted, and the window `appeal.window_days`),
  `appeal_to_person` (only after the second AI has upheld; `notYourAppeal` for another's) and
  `my_listing_result` (the result of each path as its own keys: never a number, a model, a rules
  version or evidence). `screening_reasons` is the public reader of the active rule and fixable
  codes, as code and kind only.
- **The posting gate** (`screening_posting_gate`): an ad held in a market that decides posts nothing
  at any posting door (`postingHeld`), the day's refusals by the machine stop a send at the dial
  `refused_tries.per_day` (`tooManyTries` on the publish door), and a renewal with the switch on goes
  back to review with its time kept unless a pass stands for its present content. The hook census
  (`scripts/conformance/screening-hooks.txt`, CF-SHK-9) asks every hook and at-publish door for it.
- **The lock order** (DEC-566): an ad's row is locked first, then its appeals
  (`screening_appeal_close_core` is the one writer of an appeal's state), so a decider and a seller
  who meet on one ad wait in one order.

**What guards it.** The migration guard gains three rules in the reader's `--real-rows` mode, for the
files stamped `20261204060000` or later (`scripts/conformance/migration-guards.ts`, MGR-16 to MGR-19):
a proof statement that writes a site row of `screening_dials` (`country_code IS NULL`) must carry
`-- park (DEC-350)`; a proof that calls a dial-writing door with a literal dial must use an
`e2e_mig_` one; a function that locks a `screening_appeals` row before the ad's is refused.

**The tests.** `e2e/screening-pipeline.spec.ts` SCD-1 to SCD-14 prove each door's refusals in the
door's order (a refused call writes nothing), the private-number law, the stop, the switch, the
decisions, the appeal and its race with a publish, the posting gate, the refused-tries dial, the
renewal and the public reasons. `e2e/helpers/screening-paths.ts` holds what they need beside
`screening-moves.ts` (scratch staff, scratch markets, planted dial rows, verdicts and refusals), and
`e2e/helpers/scratch-market-rows.ts` is the one remover of a scratch market's screening rows: the
market's own remover and the stale-market reaper of `e2e/global-setup.ts` call it first (INC-1475;
SCD-14).

**Beside it** (Part F): the changed test files, each alone, have a job of their own and a cap
(`changed-tests`, `CHANGED_TESTS_BUDGET_SECONDS`; `scripts/conformance/changed-tests.ts`, CF-CID-12,
INC-1473); `src/lib/fill.ts` is a shared shell module (INC-1469); the usage map, the destructive-red
check and the action-label check also read `tv("key", values)` (INC-1470).

## Exceptions screen (Stage 2 screens, Part B, turn 3)

`/admin/safety/exceptions` is the `safetyExceptions` section under AI and safety, gated by
`admin_screening_exceptions`. Its two independent DataTables display the door's oldest-first held
ads and person appeals. Each uses DataTable's keyset controls, not local slicing or page numbers;
the accepted door takes an offset, and its returned total is a caption outside the pager.

`CodeList` preserves raw codes beside policy names, draws a box as written in the small code face, and draws
evidence and appeal sentences as text. Ad links require `admin_listing_detail`. Every Exceptions
viewer can open Its verdicts at `/admin/safety/log?ad=<id>`; both reader doors ask `screening:view`.

Release/Refuse call `admin_decide_exception`; Uphold/Overturn call `admin_decide_appeal`, each through
its own `useMayCall` gate. Both doors currently share `screening:decide`; UI gates do not authorize.
Every decision asks for the shared reason and confirmation, then runs through StepUpGate. Success
refreshes both exception lists, Overview and the log; changed-row refusals refresh the lists and keep the
confirmation's reason and the family's words. Cancellation sends no decision.

The earlier paragraphs' “no screen” and “later parts' homes” describe their historical database
parts, not the current screens. No backend, browser fixture or browser spec is introduced here.

## Decision log (Stage 2 screens, Part B, turn 4)

`safetyLog` follows Exceptions in the section register. Its address reader keeps only a UUID-shaped
`ad`. One DataTable reads `fetchSafetyLog`, with the shared decision and local-day filters, Columns,
Guide and keyset pager. Next follows the door's `more`; Previous uses the pages already read. The
log has no total. All ads are newest first; one ad is first to last, with its id, permission-gated
Open ad and Every ad control above the table. Dates use the house filter's bounds and stored-pair
validation, so a reversed pair is never sent.

The columns preserve the door's recorded pass, decision, codes, language, block, rules, model and
outcome. Risk exists only when a row brings its key, with null named None and numbers formatted by
`formatNumber`; no permission-derived blank risk column is invented. `useLanguageName` reads the
existing public-language catalogue for this page, listing certifications, user legal history and
error reports. Its adjacent census refuses a copied language-key builder.
