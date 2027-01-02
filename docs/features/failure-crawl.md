# The failure crawl (DEC-459 (c), INC-1278 in part — cursor bundle 8a)

**Concern.** Every page a person can open meets each failure of each read it makes on load — a
dropped network, a server error, an answer of the wrong shape — and shows the one failure notice
with its next step, or a default the design names; never a blank, a raw error or a silent
default. Every page fits 360, 768 and 1280 px with no sideways scrolling and no control cut by the
viewport. Every page is also judged for serious and critical accessibility violations by the one
audit (`e2e/helpers/a11y.ts`, cursor bundle C12), as its own audience.

**Mechanism.** The crawl, `e2e/helpers/failure-crawl.ts` (`crawlPage`), with its pure judge
`e2e/helpers/failure-crawl-judge.ts`, its table `e2e/helpers/crawl-pages.ts` and the one audit
`e2e/helpers/a11y.ts` (`auditPage`, shared with the smoke's `e2e/a11y.spec.ts`). Eleven spec files
over nine areas, each declaring its own tests from `crawlArea`
(`e2e/helpers/failure-crawl-tests.ts`: the rows, the titles, the body, the cleanup) — a test
belongs to the file that calls `test(`, which the lanes and the e2e areas read:
`failure-crawl-public`, `-member-public`, `-member-account`, `-member-listings`,
`-admin-catalog`, `-admin-content`, `-admin-legal`, `-admin-people`, and the area `admin-system`
in three, each taking its rows of the area by route: `-admin-system-site` (the translation,
error and operations pages), `-admin-system-controls` and `-admin-system-records` (the safety
console's controls, and its overview, log, readings, languages, quality and notices) — the e2e
area `failure-crawl`. Each runs in a phone's project
only (the crawl sets its own widths), so a spec file's whole time is one worker's: a lane's two
workers each take whole files per project, and a file longer than half a lane's share sets that
lane's wall time (INC-1381: `admin-content` held twelve rows, 659 s, and its lane ran 677 s
against a 500 s mean; it is now three areas of 182, 242 and 228 s. INC-1587: `admin-system`
held fifteen rows, 656 s in one group against a 639 s ceiling; its rows' seconds in that run sum
to about 259, 182 and 215 s over the three files). A crawl area stays under
that share plus the spread limit: `heavyGroups` (`scripts/ci/lane-plan.ts`) reads it from the
committed weights, and LWM-11 (`scripts/ci/lane-weights.test.ts`) fails a file over it. A split
by route leaves each row to exactly one file: CFC-7 (`scripts/conformance/failure-crawl.test.ts`,
`rowRunFindings`) lists the crawl's tests and fails a row no file runs, a row two files run and a
crawl test no row leads.

## What one page's crawl does

1. Signs in as its audience — a visitor, a member from the pool (`leaseUser()`), staff through
   `e2e/helpers/staff-factor.ts` — and opens its start page (`/dev/tall` for visitors and
   members, `/admin/` for staff) and lets it settle; a page's own reads are the ones its start
   page did not make.
2. Opens the page at 1280, 768 and 360 px: no page error, no `[client-error]` line, no sideways
   scroll, no control cut by the viewport (`judgeNormal`). The reads of the 360 load are
   recorded, each under its key (`readOf`: `rpc <name>`, `rest <table> <method>`, `api <path>`
   with a row's id as `:id` and a market's code as `:country`, `auth <path>`, `storage …`,
   `serverFn <hash>`), and the alerts it shows are the baseline. At the first and the last of
   those widths (360 and 1280, the phone's and the desktop's), once the page has settled
   (`settled`) and before any failure is forced, the one audit runs (`auditPage`, a11y.ts): it
   prints `[a11y] <row id> <mobile|desktop> serious=<n> critical=<n>` (the line the reporter's
   `grepA11y` reads), `[a11y-rules] …` naming each rule and its nodes, and `[a11y-nodes] <row id>
<width> <rule> <selector> …` naming the first three elements of each serious or critical rule
   with their colours and ratio (INC-1467; the report prints them). `judgeA11y` fails a
   serious or critical violation no `a11y` allowance line names (the rule, its node tally, the
   width), an audit that threw (a page is never skipped), and an `a11y` line whose page shows
   no such rule at either width (judged only when both audits ran).
3. For each recorded read, loads again at 360 with that read alone failed: a dropped network,
   and the provider's real server error (`src/test/provider-errors.ts`, `PROVIDER_ERRORS`,
   captured from the tools — CF-PROVERR-1); the page's first read once more answers a body of
   the wrong shape — its first in the keys' plain code-unit order that no allowlist line excuses
   (`malformedProbe`, CRD-1 and CRD-2), never the first a run happened to record (INC-1383). A page whose first read comes from the server's stream is reached by a
   client navigation (`via: "client"`), where the loader's read is the browser's.
4. Waits until the screen says so, or the page has been quiet for 4.5 s, or 45 s passed — the
   cap covers a data read tried four times by the query client and four times by the data
   client on each (`@supabase/postgrest-js`, a GET). "Says so" is the failure notice
   (`data-failure-reason`), the on-demand notice, the in-place one, the router's page-failed
   answer (`route-error-refresh`), or a screen's own words in an alert the ordinary load did not
   show. `judgeForced` then fails a page error, a blank page, a raw failure's words (the forced
   body, the provider's message) on screen, and a read that failed with nothing said.

## The allowlist — `scripts/conformance/failure-crawl-allowlist.txt`

Grammar `key | reason | until` (`until`: a date, an INC or DEC number, or `permanent` for a
designed default):

- `page <route>` — a page route the crawl does not open (the staff shell's layout route; the
  impersonation page, which no crawl can hold a session for, `| INC-1278`);
- `footer <key>` — a footer item with no page yet (`| DEC-463`): its route's landing makes the
  line stale, and the page is owed;
- `read <route> <read key>` — a read whose failure the page meets by design with no notice; with
  ` (<forced>)` one forced failure of it only; `read <route> as <audience> …` for one audience;
  `read * <read key>` a shell-wide read on every page (asked on some loads only, so no one page
  calls it stale);
- `default <file> <function>` — a designed default the crawl does not meet on a page's load
  (INC-1305's reads that wait for a person's step);
- `a11y <route> <rule id>` — a serious or critical accessibility violation the page shows today
  (axe's rule id), its reason saying in a person's words what the rule found there and on how
  many places; `a11y <route> as <audience> <rule id>` for one audience only (a route two
  audiences open takes the line without `as` only when both show the rule). Today's findings end
  on `2026-12-31`; their fixes are a Lovable lane's, which retires the lines.

A `permanent` `read` line excuses the silence only. A line whose `until` names a reported defect
(`| INC-1278`, with its file and line) excuses every problem of that forced failure — those
defaults are not fixed in the crawl's lane; each is a finding of its report, fixed by its own
turn, which retires the line.

## Guards

- **CF-CRAWL-1** (`scripts/conformance/failure-crawl.ts`, `failure-crawl.test.ts` CFC-1…6): every
  page route of `src/routeTree.gen.ts` (a route whose file is a `.tsx` page) is a row of the
  table or a `page` line; every footer item with no route is a `footer` line; a `default` line's
  function still lives in its file; a `read` line belongs to a crawled route (or `*`); an `a11y`
  line belongs to a row of the table, the audience's own when it names one (CFC-6, planted: a
  route no row opens, an audience that does not open the page, the staff shell's layout route);
  a planted route fails, a row on no page route fails, a stale line fails. Named in
  `wired.test.ts`.
- **FCJ-1…18** (`src/test/failure-crawl.test.ts`): the judge's readings, with a planted page
  answer that swallows a failure (FCJ-3), the per-failure, per-audience and shell-wide lines,
  and a reported defect's line against a designed one; FCJ-13…18 judge the accessibility audit
  on a captured axe run (`/dev/primitives`, `e2e/failure-crawl-public.spec.ts` FCR-11): a
  violation no line names, a named one, a line whose rule the page shows at no width, an audit
  that threw, the line's grammar, and that the reporter's `grepA11y` reads the crawl's `[a11y]`
  lines beside the smoke's.
- The crawl itself: FCR-1…80 (60 rows), one test a page and audience
  (`e2e/helpers/crawl-pages.ts`).

## Reads that say so since lane LSET8 (INC-1278)

The readers now throw the typed failure instead of answering as if nothing was there, and the
page draws it in `FailureNotice` with Retry: an ad's questions (`readPostingSchema`), the country of
its place (`readPlaceCountry`), its row out of shape (`readDraft`), the seller's line
(`readSellerLine`), how long a sold ad is still seen (asked for a sold ad alone), whether the
viewer saved the ad (`listingViewerState`), the check of the owner's name on their own ad page, and
the staff's read of an ad (`readAdminListing`). The public ad page names its places from its own
document and asks for no country's tree. Each is held by SFD-1…14; the allowlist lost their lines.

Lane LSET9 did the same for the staff's pages: the attributes' category list, the audit's counts,
the coverage of names and the list of languages in Translations, a user's roles and countries, a
user's own read, and whether a View as session is open (SFD-15…21); and for the posting form's
contact step (SFD-22).

## It misses

An accessibility violation that shows only after the load (a press, an open menu or dialog, a
later step) or at a width between the two audited (768 px); a failure a read meets after the
load (a press, a later step); a page drawn by a route the
generated tree does not list; a read the server makes for the page (its stream's first feed page,
`readFirstFeedPage`, is crawled through its client re-read only).
