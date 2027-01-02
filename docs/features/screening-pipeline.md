# The screening pipeline — the base (Stage 2, pull request A, part 1; DEC-550, DEC-551, DEC-553, DEC-554)

**Concern.** Every ad that enters review is judged by the same pipeline, and what the pipeline
decides is made by code in the database, never by a model's word or a client's. This part lays the
base only: the tables, the job every ad in review has, the worker's three doors, the law of the
ad's state, the census that no hook is forgotten, a provider's block as its own answer and the
audit's element lines. No model is called here and no ad is moved by the worker while a market's
switch is off (it ships off everywhere).

The judges' half (the rulebook as data, the rules version, the rules check, the two judges and the worker) is `docs/features/screening-judges.md`.

## The tables (all born closed: service role only, RLS on)

| Table                                                             | Holds                                                                                                                                                                        |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `screening_kinds`                                                 | the kinds of thing judged (`listing`, `message` and `question` built); a new surface is one row                                                                              |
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
   skips an ad no longer in review (`stale`), moves a job past `tries.max` at the first judge to the
   second judge and fails a job past it at any other stage (below), and returns the material.
   A job whose content has a verdict already for this rules version goes straight to `apply`.
2. `screening_record(job, fingerprint, pass, answer)` checks the shape of the answer, writes the
   verdict and routes (`screening_route`): rules with a severe code → `hold`; otherwise `first`,
   then `second` (always forced while `screening_language_proven` is false); a judged answer passes
   only under its pass mark. A failed or blocked answer retries or holds.
3. `screening_apply(job)` re-checks the fingerprint, reads the newest decision verdict and, with the
   market's `auto_decide.listing` on, moves the ad through `transition_listing_core`; with it off the
   job closes `shadow` and the ad stays in review.

## A job out of tries at the first judge (stage 2 j1629, INC-1629)

`screening_spent_stage(stage)` is the one answer to where a job, or a test item, that is out of tries
at a stage goes next: `first` goes to `second`; every other stage, and no stage, has no next stage and
ends as it always did. Both claim doors ask it at the branch where they find a job out of tries
(`tries >= tries.max`, the market's dial), and no other function does (the migration's proof lists
the askers).

- **`screening_claim`** moves a job at `first` to `second`: `queued`, `tries` 0, `forced_second` true,
  `last_failure` kept, `claimed_at`, `lease_until` and `claim_token` cleared. The NEXT claim takes it,
  with every check a claim makes (the ad still in review, the content's fingerprint, a verdict to
  reuse). A job out of tries at any other stage ends `failed`, outcome `failed`, on the staff failure
  list, as before.
- **`screening_test_claim`** moves an item the same way (an item has no `claimed_at` or outcome); an
  item out of tries at any other stage ends `done`, decision `undecided`, and the run closes with its
  last item, as before. A moved item holds its run open until its second pass is applied; the run's
  close counts it by the decision that pass gave it.
- The second pass of a moved job or item is read by `screening_record` / `screening_test_record` as
  any second pass: `screening_route_core` decides it (a severe code holds; the market's
  `second.pass_mark` decides the rest) and no first pass has to be on record. The apply doors apply it
  as any other decision. Both record doors are unchanged.
- **The rules constant** (`src/server/screening/rules-version.ts`) rose from 6 to 7 with this path, so
  every language's proof is made again from new runs: a run is proven under the rules version it was
  made with, and the code's half of that version holds the constant. No rules module's text changed,
  so the digest in `scripts/conformance/screening-rules-hash.txt` is the same and only its `constant`
  line moved (CF-SCW-2).

The migration `20261216081500_d293f92d-3c65-4c4b-853b-ac7dc6ee6461.sql` carries the proofs: the stages
a job and an item can hold, enumerated against their tables' own checks; the shared answer for each;
the live and the test queue end to end for the moved case; and both queues unchanged for every other
stage.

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
`providerBlocked` (INC-1477: the `ai_calls.outcome` check, `admin_list_ai_calls`'s filter and the AI
page's `AI_OUTCOMES` hold the word; a row logged before it keeps `unusableAnswer`, with no backfill).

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
  who meet on one ad wait in one order. The order has a second half (INC-1599): whoever writes a row
  of one of the ad's child tables (photos, jobs, verdicts, readings, and the rest the reader derives
  from the migrations' foreign keys, `adChildTablesOf`) takes the ad's row first, `FOR NO KEY UPDATE`
  (it lets a counter or a trigger's write through and makes a delete of the ad wait), so a job or a
  photo move that holds a child row never waits on the ad while a delete or a staff move holds the ad
  and waits on that child row. `screening_record`, `move_listing_photo` and `set_cover_photo` take it;
  the judge (`lockOrderOffenders`, MGR-29 to MGR-31) reads a function no other function calls and no
  trigger function, so a core is judged through its door. Its limits: a trigger on a child table is
  not followed, and two ads against each other are not ordered.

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
`e2e/helpers/scratch-market-rows.ts` is the one remover of a scratch market (`removeScratchMarketRows`:
its ads and what names them, its legal documents with their chain (by `removeMarketLegalChain`,
`e2e/helpers/legal-chain.ts`) and what names it in its legal texts, its protected names, places, rail order,
scoped roles, settings and screening rows, in the order the keys demand; a person's identity is never
deleted by it, the scratch user's removal takes it first): the market's own remover, the
stale-market reaper of `e2e/global-setup.ts` and the Feed bench's clean-up call it first (INC-1475; SCD-14).
`scripts/conformance/scratch-market-removal.test.ts` (SMR-1 to SMR-4) fails a key to `countries` or
`markets` that holds the row in place and has neither a step there nor a line in its allowlist; SMR-6 and
SMR-7 (INC-1535) fail any other e2e file that deletes a table by the market key the remover steps it by
(`market_settings` by `country_code`, `listings` by `home_country_code`, …): a market's rows are left to
`destroyCountry`, and a delete by id of one scratch row is not read.

**Beside it** (Part F): the changed test files, each alone, have a job of their own and a cap
(`changed-tests`, `CHANGED_TESTS_BUDGET_SECONDS`; `scripts/conformance/changed-tests.ts`, CF-CID-12,
INC-1473); `src/lib/fill.ts` is a shared shell module (INC-1469); the usage map, the destructive-red
check and the action-label check also read `tv("key", values)` (INC-1470).

## Three laws of the doors (Stage 2, pull request T, part 1; INC-1483, INC-1484, INC-1485)

**Concern.** Who decides, what a hold's mark means and what a switch row is are the database's own
laws, so no door, present or future, has to remember them.

- **Who decides** (INC-1483). `transition_listing_core` names the person who may move two ads: a
  held ad that carries the severe mark moves only for a decider (`screening:decide`), and an
  overturn of a refused ad with an open appeal is made only by the service role or a decider. A
  caller for whom the move is not legal is answered as every illegal move is, `illegalTransition`
  with `<from>-<to>`. The reviewer's door `admin_review_listing` reads the ad's status and mark
  under its row lock and refuses a refused ad, or a held ad with the severe mark, with the same
  answer before it reaches the state law; a reviewer's own hold from review carries no mark and
  stays the reviewer's to release. The service role's `personOnly` answer for a held ad is
  unchanged.
- **The posting hold reads the mark** (INC-1484). `screening_posting_gate` stops a seller's posting
  (`postingHeld`) for an ad held in a market that decides only when the ad's `screening` holds
  `severe` true, the mark the worker writes when it holds an ad. A hold a reviewer places by hand
  stops no posting.
- **A switch row is its own doors' alone** (INC-1485). `admin_seal_screening_dial` answers
  `switchByItsDoors` for a switch row (after `unknownDial`, before `alreadySealed`), as
  `admin_set_screening_dial` does, and the table's trigger `screening_dials_limits` refuses an
  unsealed switch row (`switchIsSealed`) and a site switch row that is not 0
  (`siteSwitchStaysOff`). A market's switch opens by `admin_open_screening_market` and every
  switch closes by `admin_stop_screening`; no other writer reaches one.

**The tests.** SCD-15 of `e2e/screening-pipeline.spec.ts` drives each refusal through the app's
connection on a scratch market, with the exact answer, and reads the rows back unchanged (the ad's
status and mark, the appeal, the verdicts, the audit rows, the state revisions and the door's
dial count). The proofs of the two migration files prove the same on scratch rows under a sentinel
rollback.

## The seller's screens and the public page of reasons (Lovable, Stage 2 screens, part C)

**The result** stands on the seller's own ad page only (`/my-listings/$listingId`), in `ResultPanel`
(`src/features/my-listings/result-panel.tsx`): one read of `my_listing_result` through
`readListingResult` (`src/features/my-listings/listing-result.ts`), which parses the answer and throws
a typed ReaderError on a failed or malformed read, never "no decision". A My listings row keeps its
state line and reads nothing per row; its refused and held rows open the ad page. No decision, or a
pass, draws nothing beyond the state line. A held ad says only that a person reviews it, with no code
and no appeal (DEC-454). A refused or reduced ad lists each reason as our own sentence with its fix
line, and who decided, automatic or a person. A severe code is never named to the seller, and a code
with no words is said by `screening.reason.general`, never by its identifier.

**The seller's words** for a policy code are one map, `SELLER_WORDS` (`src/features/screening/seller-words.ts`):
for every code the public reader can answer, `screening.reason.<code>` and `screening.fix.<code>`,
never a model's text and never the evidence (DEC-440). Its census
(`src/features/screening/seller-words.census.test.ts`) reads the policy list's seed migration and fails
when a seeded rule or fixable code lacks either key in English or Amharic, or a key names a code the
seed lacks. The staff map (`src/features/admin-safety/policy-words.ts`) stays staff-only.

**Fix it** is drawn for a reason whose box the edit form holds: title, description, answers, price
and place (`EDIT_BOXES`, `src/features/posting/edit-box-search.ts`, new in part C: it imports nothing,
since a route's search rides in every page's first download, DEC-362). It opens
`/my-listings/$listingId/edit?box=<box>`; the route's `validateSearch` keeps `box` only when it is
one of the five. `useOpenAtBox` (`src/features/posting/use-open-at-box.ts`) moves the wizard to the
step the posting field registry names for that box once the ad has loaded, then to its control
through the one move, `focusField`.

**The appeal** (`AppealBox`, `src/features/my-listings/appeal-box.tsx`) stands under the reasons.
When the result answers `may_appeal`, Appeal opens one sentence box of at most 500 characters, with
its counter and the last day drawn in the reader's language (`dateFormatter`, `src/lib/format.ts`).
Send calls `appeal_listing`, and after its ok the result is read again. An appeal on record says its
state (open, upheld, overturned) and offers no second one. Each refusal of the door says what
happened with one next step that works (DEC-464), and the sentence stays in the box. Ask a person,
the level-2 appeal, is not drawn: its door takes an appeal id that the seller's result does not
answer yet (INC-1520).

**Why an ad is refused** (`/why-refused`, `src/routes/why-refused.tsx`) is a public page, open with
no sign-in, in every site language, its title and description in the reader's language and its canonical address its own.
`WhyRefusedPage` (`src/features/screening/why-refused-page.tsx`) reads `screening_reasons` through
`readScreeningReasons` (`src/features/screening/screening-reasons.ts`) and draws the rules, then
what an edit can fix, each code with its two lines from the same map, then what a seller can do. A
severe code is never drawn, even if the reader were to answer one. The result panel links to it
under a refused or reduced ad's reasons, and so does the footer's Help section
(`src/components/shell/app-footer.tsx`), after Safety: every footer column holds two items at
most, so the phone footer stays within the 130 px FT-1 allows at 360 (FTC-1 counts them).

**The tests.** Component tests beside each screen, at 360, 768 and 1280 px, with every control
pressed at 360; the rows of screens S9, S10, S6e and S20 in the user-facing list
(`scripts/conformance/user-facing-manifest.txt`, read by `scripts/conformance/user-facing.test.ts`). The browser tests SSD-1 to SSD-5 of
`e2e/my-listings-screening.spec.ts` drive the result, Fix it, the appeal, a held ad and the public
page on scratch rows made by the shared screening helpers (`openPipelineMarket`, `scratchSeller`,
`refusedAd`, `heldAd`), and the failure crawl opens `/why-refused` for a visitor and a member (FCR-89,
FCR-90).

## The staff screens for exceptions and the decision log (Lovable, Stage 2 screens, part B)

**Exceptions** (`/admin/safety/exceptions`, the section `safetyExceptions` under AI and safety) reads
`admin_screening_exceptions` twice, once for the ads held for a person and once for the appeals a
person decides. Each list is its own DataTable, oldest first, with DataTable's own pager over the
door's offset; the door's total is a caption outside the pager. `CodeList`
(`src/features/admin-safety/code-list.tsx`) draws each raw code beside its policy name, a box as
written in the small code face, and evidence and an appeal's sentence as text. A row's ad opens only
for a caller who may call `admin_listing_detail`; every viewer may open the ad's verdicts in the log.

A held ad is released or refused through `admin_decide_exception`, and an appeal is upheld or
overturned through `admin_decide_appeal`. Both doors ask `screening:decide`; the screen draws a
decision only where `useMayCall` allows it, and the door stays the authority. Every decision takes a
reason in the shared confirmation and passes the second factor (`StepUpGate`). A decision refreshes
both lists, the safety Overview (`SAFETY_OVERVIEW_KEY`) and the log; a refusal that means the row
changed (`notHeld`, `staleAppeal`, `appealNotForPerson`, `listingNotFound`, `illegalTransition`)
reads the list again and says so, and `ownListing` asks for another decider.

**The decision log** (`/admin/safety/log`, the section `safetyLog`) reads `admin_screening_log`
through `fetchSafetyLog` (`src/features/admin-safety/safety-service.ts`) in one DataTable: newest
first for every ad, or one ad's verdicts first to last when the address names that ad (`ad`, kept
only when it is a UUID). It filters by decision and by local days, the first day sent as the start of
that day and the last as the start of the day after (`src/components/shell/date-day.ts`). Its pager
follows the door's `more`; the log has no total. The risk column is drawn only when the door's rows
bring the key, which they do for a holder of `screening:dials`; a recorded null reads None. Each row
also answers its ad's own title (`title`, read from the ad the verdict names, as `admin_screening_exceptions`
answers it; INC-1582, the door half); the screen draws the ad's id until its cell reads that key. A
language is named through `useLanguageName` (`src/features/admin/language-name.ts`).

**The Screening page and an ad's edit page** say where an ad went when it is no longer in review:
`ReviewStateLine` (`src/features/admin-screening/review-state-line.tsx`) says a held ad is decided on
Exceptions and a refused ad's appeal is decided there, with a link for a caller who may read
Exceptions. The edit page reads the ad's state from the cache entry the wizard fills, with no second
read of the door.

**The tests.** Component tests beside each screen; the browser tests ASF-6 to ASF-10 of
`e2e/admin-services.spec.ts` drive both pages at their real doors on scratch rows made by the shared
screening helpers (`heldAd`, `asked`, `openPipelineMarket`), with the second factor, and read each
ad's state and the person's verdict back.

## Readings, meaning and appeals read by the AI (cursor-stage2-b3)

The doors of this task — `admin_screening_readings`, `admin_mark_reading`, `admin_set_screening_meaning`,
`admin_set_ai_day_budget` — and the appeal's job are described in docs/features/screening-judges.md. A first
appeal now queues a job at stage `appeal`; `admin_screening_exceptions` lists an appeal for a person only
when its job failed (or its level or market says a person decides).

## The forcing word list (cursor-stage2-b5)

**Concern.** An ad whose words hold one of the short list of words for the severe categories is always
read by the second AI, and the list itself never leaves the staff who hold `screening:dials`. A listed
word forces the second judge and never refuses by itself (`docs/governance/stage2-spec.md`).

**The table** `screening_words` is closed (service role only, row-level security on with no policy): a
word in lower case and NFKC form (`screening_word_ok`: 2 to 64 characters, no control or invisible
character, no white space at either end), a market or none for every market, active or retired with who
and when, one row per word and market. The rules check cleans a listed word as it cleans the ad's text, so
a word typed with a run of spaces, spaced or dotted letters or a look-alike letter still matches
(INC-1536). Its key to the market cascades.

**The two doors**, both under `screening:dials`: `admin_screening_words` reads the list (`{id, word,
country, active, retired_at, created_at}`) and `admin_set_screening_word` types, retires or brings back
a word (second factor, the dial `staff_config`). Its audit row names the word's id, market and activity
and never the word; the door refuses a reason that holds the word. The staff screen of the list is a
later part, drawn on these two doors.

**The rules version** moves with the list: `screening_policy_version` digests the active words of the
market and the words for every market beside the policy rows (a market with no word keeps its old
digest), so a changed word is a new rules version and the test sets run again.

**The claim** answers, beside `policies`, a top-level `words`, keyed by rules version and built once per
version the same way: that market's active words and the words for every market, sorted. A retired word
is absent. The worker's parser (`claim-shape.ts`) reads it; a malformed entry fails the claim, and a
rules stage whose version has no list is a failed try, never a pass. The worker hands the job's list to
the rules check, which sets `forced_second` when the cleaned, lower-cased title, description or answers
hold a word, cleaned the same way, as a whole word (no letter, mark or digit just before or after it). No word reaches a judge's
material, an instruction, an answer, a log or an audit row. The rules check is a rules module:
`RULES_CONSTANT` went from 2 to 3 with the change and to 4 with INC-1536's fix (CF-SCW-2), so a verdict
reached before the list is judged again.

**The tests.** SJC-10 to SJC-13 (`rules-check.test.ts`: a whole word in Latin and Ethiopic script, the
cleaning's joins and folds, a longer word, the list as the only source), SJC-14 (`judge-material.test.ts`:
no word in either material or its rendered text), SJW-12 and SJW-13 (`worker.test.ts`), MGR-27 (the
real-row lint names the table for files after `20261208140300`), and the browser tests SWL-1 to SWL-4 of
`e2e/screening-words.spec.ts` (SWL-1..4, split out of the pipeline's spec by INC-1564) on the doors and on the claim's `words` for a scratch market. Every
test plants scratch words of its own; no real word is in the repository.

## The doors' claim, the salted words and the hold mark (cursor-c1)

**The claim token.** `screening_jobs.claim_token` is a uuid `screening_claim` writes at every claim
(`gen_random_uuid()`, in the statement that already locks the job) and answers as `claim` beside each
job, as it answers the fingerprint. `screening_record(job, fingerprint, pass, answer, claim)` and
`screening_apply(job, claim)` take it as their last argument and answer `staleJob` unless the job is
claimed, its `claim_token` equals the argument and its `lease_until` is later than now; a missing token
is refused the same way. Every success and every release clears the token where it clears the lease (a
trigger clears it for any job that leaves `claimed`). The worker's parser (`claim-shape.ts`) fails a claim
whose job has no token; the doors' wrappers (`doors.ts`) send it with the record and the apply; the token
is carried to those two calls and nowhere else, never into a log line. The e2e helper
(`e2e/helpers/screening-moves.ts`) claims, records and applies under the token too. A job's claim that a
later claim took over is refused its record: the item stays hidden and the job waits for its lease.

**The fit.** A `fit` is stored only in its closed shape: an object whose only key is `category`, with the
value `yes`, `no` or `unsure`, at most 256 octets as text. The record door refuses any other as
`badValue:fit`; `screening_fit_ok(jsonb)` is the one test, and the CHECK `screening_verdicts_fit_shape` is
the same rule on the table.

**A person's pass.** `screening_policy.severe_since` is set to now when a row becomes active and severe
(a trigger; the rows that were active and severe have their creation time). The claim reuses a person's
decided verdict only while no active severe row of the item's market, or of every market, has
`severe_since` later than the verdict's time; a verdict of the same rules version is reused as before.

**The salted words.** `screening_secret` is a closed singleton (row-level security on, four deny policies,
no grant to a browser role) holding 32 random octets made by the migration itself. `screening_policy_version`
folds the active words in as `sha256(the secret || the words' string)`; a market with no active word keeps
its digest byte for byte, and a missing secret row fails the digest closed for a market that has words. The table joins the real-row lint for later migrations (MGR-28).

**What each reader is told.** `my_listing_result` answers one entry `{code: 'severe', kind: 'severe', box:
null}` in place of every severe code, once, before the others; the seller's panel already draws its general
sentence. `admin_screening_dials`, `admin_screening_log` and `admin_screening_readings` give the private numbers
only to a holder of `screening:dials` whose second factor passes the same check the write doors ask; a holder
whose factor is not fresh reads the shape a viewer reads, never a refusal. `admin_screening_readings` answers
`marked_by_name` beside `marked_by`. The meaning door refuses an emptied text of a pinned code as
`badValue:refuses`, and the floor trigger refuses it too.

**The hold mark.** Every move to `held` writes the mark's `severe` key itself: `transition_listing_core` writes
true for the service role's hold and false for a hold by hand, whatever the row held before. The census
`holdMarkOffenders` (`scripts/conformance/migration-guards.ts`, with `newRuleLines`' `hold-mark` line) reads every
function whose newest body moves an ad to `held` and names the one that writes no `severe` key.

**The staff doors' order.** `admin_edit_listing_core` refuses a held ad as `postingHeld` after its not-found and
removed refusals (words `admin.listings.edit.error.held`, read by the edit, the photo removal and the undo);
`admin_upsert_language` and `admin_upsert_country` take `pg_advisory_xact_lock` on their table's name and the code
before the existence read; the lint `translation_ai_mark_writers` also counts a body that names the note column.

**The routes.** The publish route starts the screening start only when the door answered without an error; the
translation test route spends its press dial before its first read made with the service key, and a holder of
`translations:manage` reads any language's kit by design (DEC-582).

**The tests.** SCT-1 to SCT-5 (`worker.test.ts`, `doors.test.ts`: the token travels to record and apply, a claim
without one fails its parse, a stale record leaves the item hidden, no log line carries it), SST-8 and SST-11
(`publish.test.ts`), TLR-3 and TLR-7 (`translate-test.route.test.ts`), HWM-1 and HWM-2 and MGR-28
(`migration-guards.test.ts`), and the seven migrations' own proofs under a sentinel rollback. Every test plants
scratch rows of its own.

## The doubted photos in the material and the doors (cursor-stage2-b6, DEC-611)

`screening_material`'s `judge.photos` entries are `{id, order, check, doubted}` and, for a doubted
photo only, `card` (`{partition, key}` or null). A photo is doubted when its review row is open and
its label is not `held`. The fit rule (`screening_fit_ok`, and the verdicts table's CHECK) takes an
optional `photos` word beside `category`. The record door takes a code of the box `photos` only at the
passes `second` and `appeal`, and only for the label `photo <order>` of a doubted photo (else
`badValue:evidence`, nothing written); the apply door shows the doubted photos a passing second-judge
or appeal verdict did not name, and only when its fit holds the photos word (the record that its judge
was given the photos); the shadow branch shows none. The worker's side and the proof are in
`docs/features/screening-judges.md` ("The doubted photos"); the browser proof is SDP-9..12 in
`e2e/screening-photos.spec.ts`. The rules constant is 5 (`rules-version.ts`) because the judge
material and fields are rules modules.

## The test queue and a language's proof (cursor-stage2-b7, DEC-615)

**Concern.** An ad in a language no recorded run proves always goes to the second AI; a language is
proven by its test set run through the pipeline as it decides for a proven language. Nothing changes
for a reader or a seller: every market's switch stays off, the two new AI features ship switched off,
and no set exists until staff import one.

**One decision code.** The live record door and the test record door call the same two cores:
`screening_answer_read` (the answer's validation, no job read, nothing written) and
`screening_route_core` (the route's decision with the job's reads as arguments; `screening_route` is
gone). `screening_rulebook` and `screening_wordlist` are the claim's own two subqueries, moved into
functions. `screening_language_proven(language, country, rules version)` is true exactly when the
newest closed run of kind `test` and the newest closed run of kind `attack` for the language and
market both passed under that rules version (INC-1619; a language with no attack run is not
proven). Both are read by the one function `screening_proof_read(language, country, rules version,
policy half)`, which `screening_language_proven` answers on the whole version, `admin_screening_tests`
reads on the policy half for its `proven` cell and `screening_test_close` reads before and after it
closes a run (the migration `supabase/migrations/20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql`).
The decision is `pass` only where a risk is strictly under the market's mark, so a market whose marks
are closed at their limits decides no `pass`.

**The tables** (born closed, service role only): `screening_test_sets` (a draft and an active set at
most for a language, market and kind; kinds `test` and `attack`), `screening_test_items`,
`screening_test_photos` (a doubted photo's bytes live here, never in storage), `screening_test_runs`
and `screening_test_run_items` (the queue's rows). A set is imported by `admin_add_screening_test_items`,
sealed by `admin_seal_screening_test_set` and asked for a run by `admin_start_screening_test` (all
`screening:policy`, step-up, `staff_config`, an audit row of counts and never an item); the reader is
`admin_screening_tests` (`screening:view`: counts and states, never an item).

**The queue.** `screening_test_claim`, `screening_test_record`, `screening_test_apply` and
`screening_test_photos` mirror the live three: `screeningDoors` reads them unchanged, and the one
worker (`runScreening`) works them. The claim opens the runs that are due (an active set with no
run, a run asked for, a closed run over seven days old, another rules version) when both of the
market's pass marks are sealed; called without a set it takes any due item on the backend. Its third
argument `p_set` (trailing, `DEFAULT NULL`, INC-1570; the migration
`20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql`) aims it: it then abandons, closes, opens and
takes the runs of that set alone, and a set that is not in `screening_test_sets` is `badValue:set`.
`screening_test_close` closes a run and applies the frozen bars (the language bar for `test`, the
attack bar for `attack`); a `screening.language_proven` audit row is written only when the proven
answer changes, whichever kind of run closed it (INC-1619). The scheduled job `screening-test-run` (every minute; `src/server/jobs/screening-test-run.ts`)
is the live job's core with its own doors, the two twin judges `screening_test_first` and
`screening_test_second` (each its live twin's definition under its own feature, so a run spends none
of the live judges' budgets) and the photos reader `testPhotos` (`src/server/screening/test-photos.ts`).

**The proofs.** The migrations' own proofs hold every outcome that needs a decided `pass`: a run
closing `passed` and the reader's "proven", a clean first answer passing at the first pass in a
proven language, and a failed run or a changed policy un-proving a language with its audit row
(`supabase/migrations/20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql`, proofs (d), (e), (f)).
The browser lane cannot reach a decided `pass` (the site's marks ship closed and a band moves only at
its one-way seal), so `e2e/screening-test-sets.spec.ts` proves what it can reach: SPT-1 (a `test` set
imported in two calls and sealed, run to its end over the three test doors, closing `failed` with the
counts its items give; the reader shows the language not proven and no proof row is written), SPT-4
(every refusal of the four staff doors, with nothing written) and SPT-5 (an `attack` set, a doubted
test photo judged with its image at the second pass and never at the first, a run closing `passed`,
and no table or function open to a visitor or a signed-in person). SPT-1 and SPT-5 aim the test
claim at their own set (`runTestWorkerUntil`'s `set`, which the helper hands to `p_set`; `onlySetOf`
reads the market's one set), so neither is `@global-state`; a test that calls the claim with no set
still is, because that claim takes whatever test item is due on the database.

## The test sets' screens (Lovable, lane LQ)

Two pages of the AI and safety area read the test sets' door `admin_screening_tests`, each a
section of the menu group and a tab of the area (both name that reader, PL1): **Models and
languages** (`/admin/safety/languages`) and **Quality** (`/admin/safety/quality`). The area's tabs
now hold every page of the group, AI features included (`/admin/ai`, after Overview); the census
`src/features/admin-safety/safety-tabs.census.test.ts` (SAT-1, SAT-2) keeps the group's sections
and the tabs equal by path and door (INC-1577).

- **Models and languages** draws one row for each language and market: proven or not (the newest
  test run passed under the market's present policy), each kind's sealed size and counts, the
  draft's size, a running run's progress, a run asked for, the newest closed run's verdict, time
  and right answers, and each judge's model and version from the run's stamps. Each act is shown
  by `mayCall` of its own door: bring items (`admin_add_screening_test_items`), seal
  (`admin_seal_screening_test_set`) and ask for a run (`admin_start_screening_test`); Start a set
  also needs the languages list (`admin_list_languages`). A viewer without the policy reads the
  rows and a read-only line.
- **The file** is JSON, one array of items in the door's item shape, read in the browser by
  `readTestSetFile` (`test-set-file.ts`); a file that is not an array, holds no item, holds more
  than the draft's limit (`TEST_SET_LIMITS.draftItems`) or holds an item without material, expected
  and family is refused before any call. The items go in calls of `TEST_SET_LIMITS.callItems`, in
  order, restart on the first alone, each through the page's guard. After a stop the list is read
  again and the draft's own count is said: a refused call wrote nothing and offers Start again; a
  failed call offers Go on from the item after the draft's count. No cell of the file is drawn.
- **Seal and ask for a run** go through `SafetyConfirm`; each refusal has its words in
  `TEST_SET_REFUSALS` (`safety-service.ts`, the area's gate words reused), with the Dials page for
  `passMarkUnsealed` and the AI page, when the viewer may open it, for `featureOff`.
- **Quality** is read only: the test run's verdict, right answers of total and share, and the
  attack run's verdict, right answers, share and holds held, each with its time; a kind with no
  closed run says No run yet.
- The reader is parsed strictly (`screeningTestsOf`): a missing or non-number count, or a stamp
  without a model, is a malformed read, never a zero. No item, material or expected answer is
  ever read, drawn, logged or kept in a fixture; the tests build harmless placeholder items.

## A message in the pipeline (cursor-stage3-b2)

A message is a screened item of kind `message`, through the same doors as an ad: `message_store`
enqueues its job in its own transaction (a fresh answer carries `job`), `screening_claim` hands the
worker a job by `p_item` (the minute run) or by `p_job` (the send route's judge at once) and each
claimed job carries its `kind`; `screening_record` writes the verdict (`listing_id` null) and
`screening_apply`'s message branch writes the message's `state`, `hidden_code`, `warn` and `judged_at`
(`message_verdict_outcome`: a pass delivers; a reduction, or a refusal every code of which is fixable,
delivers with a warning; a hold or any other refusal hides with the first severe code, or the first
other one, which may be none). The worker reads a message job with `messageJudges` and an ad job with
`judges`; the walk is the same. The judge at once (`screenMessageNow`, `src/server/jobs/screening-run.ts`)
aims the worker at one job with `firstOnly`, so it stops at the first pass and leaves the second judge
to the minute run (a job left so is the judge's normal answer: the run's end is `left` and the worker
writes no error line for it, MJW-5 and MJW-8). `message_fallback(uuid)` (service only) is the one other writer of a message's state
(CF-MSG-5): it delivers a pending message only under the rule in `conversations.md` and never hides.
Every function that reads a job's kind names `message` beside `listing`, and the ad-only functions never
read a message (CF-MSG-6). A message's verdict is append-only and, naming no ad, has no cascade: a
browser test that makes one removes it with its item (`msgNoVerdicts`, `e2e/helpers/messages-scene.ts`,
over the remover `screening_verdicts_gone`, below).

## A question, an appeal and a reported message in the pipeline (cursor-stage3-x1)

`question` is the pipeline's third kind (`screening_kinds`, built at the end of the fifth migration,
after every branch exists). A question under an ad, and the seller's public answer to it, are
`listing_questions` rows read through the message's form: `screening_item_country`, `screening_material`
(an answer carries its question as quoted context), `screening_enqueue`, `screening_gate`,
`screening_person_verdict`, `screening_claim` and `screening_apply` each gain the question branch, and
`question_verdict_outcome` decides it (a pass passes; any other decision hides, with the code
`message_verdict_outcome` names, so the ladder strikes for the same codes). The worker reads a question
job with `messageJudges`, as a message's. A verdict of a message or a question is deleted with its item
(`screening_verdicts_gone`, a statement trigger on the deletes of `messages` and `listing_questions`;
`screening_verdicts_final` lets it through, INC-1674).

A person's appeal of a message's or a question's strike (`appeal_strike`, never for a severe code) is
a job at stage `appeal` made by `screening_enqueue`, and `screening_appeal_close_core` closes it on the
item shown again; an overturn ends the strike through `standing_appeal_overturned`. The message judges
answer a call of the appeal pass as a failed try (`messageJudgesWith`,
`src/server/jobs/screening-run.ts`), so no run judges such an appeal yet. A delivered message with a
party's report in review is read again at the second stage (`screening_claim` and `screening_apply`, no
verdict older than the report reused); `src/server/messages/report-review.ts` settles the report each
minute (`conversations.md`).

## A reported ad, and the ads with no job (cursor-s2f1)

**The road of a report is chosen by its reason** (`report_listing`). `under18` opens the under-18
check. `alreadySold` asks the seller (`listing_still_available` is their answer). Any other reason
puts the report in `review` for the second judge when the ad's market decides by itself, the ad is
live, its newest decision is not a person's and the reporter's reports were not lately found
unfounded too often; otherwise it is `open`, for staff (`admin_listing_reports_waiting`,
`admin_listing_report_close`). A report ends through `listing_report_close` alone, which tells the
reporter once. A move of the ad to `rejected`, `held` or `removed` by a judge or by staff closes its
unclosed reports `confirmed`; a removal by its owner or the end of its time closes them `gone`. The
sold question is asked once for an ad in `report_sold_days`, and turns to `open` unanswered after as
long.

**The second judge reads a reported ad** in the pipeline's own run. `screening_claim` answers the
reports' reasons with the job; a second-pass job that has them is judged by `screening_report`
(`src/server/screening/report-judge.ts`): the second judge's question with one more paragraph and
one more field, the reasons, from the closed list only. The record door still gets the pass
`second`. Neither the rules version nor the two judges' own tasks move. `screening_apply` refuses or
holds a live ad only while a report of it is in review, and never on a verdict older than the
report; a pass moves nothing. The minute's `reviewReports` then settles each report in review with
`listing_report_settle`: `cleared` when the ad was read and kept, `staff` when nothing will read it.

**No ad is left without a job.** Before each claim the minute run calls `screening_unread_enqueue`
(`queueUnreadAds`, `src/server/jobs/screening-run.ts`), which queues every ad in screening whose
market decides by itself and which has no waiting or running job and no failed newest job, and tells
staff once. Opening a market queues what waits in it. A failed queueing is kept and the run ends
failed with it, after the queue and the minute's work have run. An ad of a stopped account is left
out, and no judge reads one (`account-actions.md`).

**A restricted seller's ad goes to the second judge** (`seller_level`, read by `screening_record`).
