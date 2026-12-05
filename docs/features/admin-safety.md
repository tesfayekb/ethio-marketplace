# Admin — AI and safety

Stage 2 screens, part A. Four staff screens steer automatic screening through the existing screening doors; none reads a table directly.

## Pages and who sees them

- **Overview** (`/admin/safety`): a holder of `admin_screening_overview` reads the answered jobs, decisions, waiting work, provider blocks and market switches. AI spend is a link to the existing AI page, not a second spend read.
- **Dials** (`/admin/safety/dials`): a holder of `admin_screening_dials` reads whole-site and market values. `admin_set_screening_dial` edits a sealed numeric value; `admin_seal_screening_dial` seals the whole site's value and limits once. Seal never appears on a market row.
- **Policy** (`/admin/safety/policy`): a holder of `admin_screening_policy` reads codes. `admin_set_screening_policy` adds or changes one code whole. Active off retires; Active on restores. There is no delete. `provider_block` always stays severe, active and for every market.
- **Emergency stop** (`/admin/safety-stop`): a holder of `admin_stop_screening` can stop automatic decisions everywhere. A holder of the Overview read also sees market states; a holder of `admin_open_screening_market` and that read may be offered Turn on for an Off market. The server permits the super admin alone to open a market; the client has no super-admin fact and draws the server's `superAdminOnly` refusal.

The area's tab links are permission-filtered and draw only when the viewer has at least two. Emergency stop also has its own Services menu entry. Its address is deliberately **not nested** below `/admin/safety`: the shell's first-matching-section rule would otherwise require the Overview permission and mark two menu items current, excluding a stop-only holder.

## Private numbers and unsealed dials

A private dial's value and limits are drawn only when its own answer carries them. An answer carrying only `set` draws Set or Not set. Private numbers never enter a query key, test id or write answer.

An unsealed dial has no chosen setting in force. It draws **Not set**, with no seeded number or limits, for every viewer. Seal opens with empty required fields so the holder types every number. A market cannot be turned on while any dial is unsealed (`passMarkUnsealed`).

## Door calls and outcomes

Every read and write is typed in `src/features/admin-safety/safety-service.ts`. A failed or malformed read is a typed `ReaderError`; writes are followed by the relevant fresh read. Every writer uses the shared reason-and-confirm piece and its page's second-factor guard. Cancelling that factor sends nothing and draws no message; an unavailable factor draws the shared hint.

`admin_stop_screening` returns the numeric count of switches it closed. Zero means automatic decisions were already off everywhere and nothing changed. A positive count uses the count form and explains that held ads and appeals now wait for a person. `admin_open_screening_market` opens one listed market; `alreadyOn` and `unknownMarket` trigger a fresh states read, and `passMarkUnsealed` links to Dials.

Component tests mock every door. No component test presses Stop against real states or turns a real market on. The failure crawl covers FCR-83 through FCR-86; its browser runs are turn 4's work.
