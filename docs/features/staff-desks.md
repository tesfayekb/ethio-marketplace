# Staff desks, shops and market features (Stage 3 x2)

The database and server half of the staff's desks, the reading door, shops and a market's feature
switches. No screen is part of this task.

## A market's features

`market_feature_kinds` names the features (`messages`, `shops`, `paid_ads`), and `market_features`
holds one row per market and feature (`not_ready`, `off`, `on`), with the row for every other market
under a NULL country. `market_feature_on(country, feature)` is the one reader (CF-MKF-1); a new
market and a new feature are filled by the trigger `market_features_fill` (CF-MKF-2). Staff with
`markets:update` mark a feature ready (`admin_market_feature_ready`) and switch it
(`admin_market_feature_set`), each with a note. Opening a market switches on every ready feature
that charges nobody.

## Cases and letters

`staff_cases` has a desk (`support`, `privacy`, `legal`, `standing`), an owner, a due time and the
assistant's sort. A case's letters are written by `case_letter_write` alone (CF-CASE-1); a member's
readers (`my_cases`, `my_case`) never answer an internal note (CF-CASE-2). Members write through
`case_open` and `case_reply`; staff work through `admin_cases`, `admin_case`, `admin_case_take`,
`admin_case_assign`, `admin_case_reply`, `admin_case_note` and `admin_case_state`, each under its
desk's permission.

## The contact route

`POST /api/public/contact` (`src/routes/api/public/contact.ts`) takes a letter, signed in or not.
The body has a byte ceiling; the dials `contact:network` and `contact:address` are spent after it
parses. A signed-in letter opens a `contact` case for the caller. A signed-out one is stored with
its address unconfirmed, and one confirmation e-mail goes to that address with a one-time link to
`/api/public/contact/confirm`, which answers every token the same. Staff replies to such a case are
mailed by `src/server/desk/case-mail.ts`. The mail's words are catalogue keys (`mail.*`); while they
are not in the catalogue the confirmation is not sent, and the staff replies wait unclaimed (a claim
counts as a try, and the third try ends a reply).

## The desk assistant

`src/server/desk/assistant.ts` sorts a new case (`desk_sort`) and, for a signed-in person's `help`
case, picks one approved answer (`desk_answer`). It never writes text of its own. The minute job
(`src/server/jobs/case-minute.ts`) runs it on the feature `desk_assistant`, which has its own switch,
deadline and day budget.

## The under-18 check

A report of reason `minor`, the word check or the person's own later words open a case. The word
check (`src/server/age/age-words.ts`) reads the phrase rows staff manage; it holds no phrase of its
own. `minor_check` and `minor_appeal` (`src/server/age/age-tasks.ts`, run by `age-run.ts` on the
feature `age_check`) are the only tasks that judge an age. A pause stands only on a quote found in
the person's own words (CF-AGE-1). A kept appeal, a failed job and a second pause go to a person.
While a market's switch is 0, every AI answer is recorded and a person decides.

## Reading conversations

`admin_conversations` lists conversations without any text. `admin_conversation_open` answers the
text to staff with `conversations:read`, a fresh second sign-in and a reason, after writing the
opening's log and audit rows; it is the one staff door that answers a message's body (CF-MSG-14).

## Shops

A shop is its owner's selling identity, with `owner`, `manager` and `agent` members. A person joins
by a short-lived code. Every shop door asks the shop-right function on every call (CF-SHOP-2), and
shop rights and staff permissions never meet (CF-SHOP-1). Every conversation door asks
`conversation_side` or `acts_for` (CF-MSG-15). A buyer reads the shop's name alone. An automatic
message moves no seen or archive mark (CF-MSG-16).

## Guards

`scripts/conformance/`: `market-features`, `market-dials` (CF-MKD-1: a limit is read with its
market's row; dated exceptions in `market-dials-allowlist.txt`), `public-id-doors`, `case-store`,
`age-check`, `shop-rights` and `messages-store` (CF-MSG-14 to CF-MSG-16).
