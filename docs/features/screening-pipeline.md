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
