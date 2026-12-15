# Admin — AI and safety

Stage 2 screens, part A. Four staff screens steer automatic screening through the existing screening doors; none reads a table directly.

## Pages and who sees them

- Every page of the area draws one purpose line (`safety-purpose`, `admin.safety.purpose.<tab>`, held on each `TABS` entry) under its title, outside the tab row, so a viewer with one page still reads it; on a computer each tab link's tooltip is its page's purpose (INC-1606).
- The Decision log's ad cell names each ad by its title, its id as a quiet line below it, and a row without a title is a failed read (INC-1582).
- Dials has a market filter (the shared table filters, kept per table): no choice shows every row, a market shows its row of every dial beside the whole site's, Whole site shows the whole site's rows alone; its choices come from the Overview read the page already makes, and that read's failure is said by the filters' own notice with Retry (INC-1605).
- Models and languages and Quality draw a short "What this page is for" block (`admin.safety.about.*`): no AI is trained here, what a test set and a run are, what sealed means, and that a language is proven before its market's automatic decisions.

- **Overview** (`/admin/safety`): a holder of `admin_screening_overview` reads the answered jobs, decisions, waiting work, provider blocks and market switches. AI spend is a link to the existing AI page, not a second spend read.
- **Dials** (`/admin/safety/dials`): a holder of `admin_screening_dials` reads whole-site and market values. `admin_set_screening_dial` edits a sealed numeric value; `admin_seal_screening_dial` seals the whole site's value and limits once. Seal never appears on a market row. A row drawn with no action names why (INC-1615): a switch row says it is turned on and off on the Emergency stop page, and a market row of an unsealed numeric dial tells a viewer who may seal to seal limits on the Whole site row first.
- **Policy** (`/admin/safety/policy`): a holder of `admin_screening_policy` reads codes. `admin_set_screening_policy` adds or changes one code whole. Active off retires; Active on restores. There is no delete. `provider_block` always stays severe, active and for every market.
- **Words** (`/admin/safety/words`, lane LWORDS, INC-1630): the forcing word list. A holder of `admin_screening_words` reads every word with its market, its state and the day it was added; an ad whose text holds an active word always goes to the second judge. `admin_set_screening_word` adds a word (Add word: the form trims, NFKC-normalises and lower-cases what is typed, shows the result and sends it; `screening_word_ok` judges it), retires it or brings it back, each with a reason and the second factor; nothing is deleted. Its refusals are read through `WORD_REFUSALS` and `WORD_BAD_VALUES`. The list is private: rows are keyed by the word's id, a success line names the action only, the reason must not hold the word, and the page writes no word to the console, a notice or an error report.
- **Models and languages, the job line and the proof line** (INC-1627, INC-1622, INC-1625): while any run on the page is running, a viewer who may call `admin_job_health` reads the `screening-test-run` job's line through `JobHealthLine` (which now takes its job and words by props; the seller-name re-check is its default); a held line (paused, over the day budget, switched off) links to AI features, and a paused job offers Resume to a holder of `admin_job_resume`. The proof cell draws the line true for its state (`proofLine`): proven means the newest test run and the newest attack run both passed; not proven names the run that has not passed, or that a run was judged under an earlier policy.
- **Emergency stop** (`/admin/safety-stop`): a holder of `admin_stop_screening` can stop automatic decisions everywhere. A holder of the Overview read also sees market states; a holder of `admin_open_screening_market` and that read may be offered Turn on for an Off market. The server permits the super admin alone to open a market; the client has no super-admin fact and draws the server's `superAdminOnly` refusal.

The area's tab links are permission-filtered and draw only when the viewer has at least two. Emergency stop also has its own Services menu entry. Its address is deliberately **not nested** below `/admin/safety`: the shell's first-matching-section rule would otherwise require the Overview permission and mark two menu items current, excluding a stop-only holder.

## Tab row and Start here (INC-1603, INC-1604)

- The tab row is one line at every width. When it does not fit it scrolls sideways inside its own box, its scrollbar showing that more pages follow (no arrows: they cost about 1 KiB on every page of the area, INC-1603); on load the strip, never the page, scrolls the open link into view. The open link takes the shell's current-segment style (`BAND_SEGMENT_CURRENT`), the one the breadcrumb's current item uses.
- The Overview opens with **Start here**, three steps in order: every language's test set proven (the Models and languages read, `admin_screening_tests`, `proven` per language; an empty list is not done), the pass marks sealed (the Overview's `pass_marks_set`), and a market turned on (the Overview's market switches). Each step links to its page (Models and languages, Dials, Emergency stop) only when the viewer may call that page's door; a step whose read is loading says Checking…, one whose read failed is the failure notice with Retry (`safety-overview-start-languages-error`), one that may not be read says Could not be checked, never Not done. With every step done the list folds into "Screening is set up", the steps one tap away.
- While no market is on, the waiting jobs section says the ads wait for a person, linking to the Screening queue when the viewer may call `admin_screening_queue`.

## Private numbers and unsealed dials

A private dial's value and limits are drawn only when its own answer carries them. An answer carrying only `set` draws Set or Not set. Private numbers never enter a query key, test id or write answer.

An unsealed dial has no chosen setting in force. It draws **Not set**, with no seeded number or limits, for every viewer. Seal opens with empty required fields so the holder types every number. A market cannot be turned on while any dial is unsealed (`passMarkUnsealed`).

## Door calls and outcomes

Every read and write is typed in `src/features/admin-safety/safety-service.ts`. A failed or malformed read is a typed `ReaderError`; writes are followed by the relevant fresh read. Every writer uses the shared reason-and-confirm piece and its page's second-factor guard. Cancelling that factor sends nothing and draws no message; an unavailable factor draws the shared hint.

`admin_stop_screening` returns the numeric count of switches it closed. Zero means automatic decisions were already off everywhere and nothing changed. A positive count uses the count form and explains that held ads and appeals now wait for a person. `admin_open_screening_market` opens one listed market; `alreadyOn` and `unknownMarket` trigger a fresh states read, and `passMarkUnsealed` links to Dials.

Component tests mock every door. No component test presses Stop against real states or turns a real market on. The failure crawl covers FCR-83 through FCR-86; its browser runs are turn 4's work.
