# Admin menu by relation (INC-1499) — plan

Branch: sandbox `edit/ast-XPUZ7QUR` standing on lovable/next; head `53d9453c07012241eab9f3531c6d36ea41fbebf1` (merge of #174). Nothing changed this turn.

## Premises (read this turn)
- The four safety routes exist: `admin.safety.tsx`, `admin.safety_.dials.tsx`, `admin.safety_.policy.tsx`, `admin.safety-stop.tsx`.
- COUNT: `rg -l -e ADMIN_SECTIONS -e ADMIN_GROUPS -e ADMIN_NAV_ITEMS -e admin/sections src scripts e2e | wc -l` = 27 (list in K2 / files section).
- OPEN answered: `sectionForPath` → `sectionAt` (`src/components/shell/admin-nav-layer.ts` :76) returns the FIRST section in list order whose path equals the pathname or is its prefix + `/`. With Overview (`/admin/safety`) listed before Dials (`/admin/safety/dials`), `/admin/safety/dials` resolves to Overview. M2's marking needs either list order Dials, Policy before Overview (which breaks M1's menu order, since the rail's order is the list's) or a longest-match rule in `sectionAt` (file outside SCOPE). Question 1.
- Mechanisms: the rail's order is `ADMIN_SECTIONS` order; a group sits at its first member's place (`rail-items.ts` :104-130); the current item is `sectionForPath`; a group's own page is `groupAt` (exact path). Nothing new is needed besides Question 1.
- Dials and Policy pages draw `admin-section-safety-dials` / `admin-section-safety-policy` (`dials-page.tsx` :93, `policy-page.tsx` :60). SEC-FR-1 requires `admin-section-<id>`. Question 2.

## M1 — eight groups, one list
Reorder `ADMIN_SECTIONS` so the derived rail reads:
1. listings group: listings, screening
2. services group (id kept, title "AI and safety"): safety (Overview), safetyDials, safetyPolicy, safetyStop, ai
3. categories group (Catalog): categories, attributes, images
4. locations group (path `/admin/locations` kept): locations, countries
5. people group (new): users, roles
6. content group (new): translations, legal
7. monetisation group: monetisation
8. system group (new): operations, errors, audit

`operations` leaves `services` for `system`. Three new `ADMIN_GROUPS` entries and three `GROUP_ICONS` (Question 4).

## M2 — Dials and Policy as sections
Two entries: `/admin/safety/dials` door `admin_screening_dials`; `/admin/safety/policy` door `admin_screening_policy`; group `services`; two `SECTION_ICONS`. Tabs unchanged. Marking per Question 1.

## M3 — home cards
Card texts replace "arrives in U1/U2/U3/U5/U8"; new cards for Dials and Policy (see THE WORDS). Home reads `section.bodyKey`, no code change in `admin-nav.tsx`.

## M4 — ids and keys
Kept: `admin-group-listings`, `-services`, `-categories`, `-locations`, `-monetisation`; every `ad-<section>` id; `admin.nav.group.*` keys kept with services' value changed.
Added: `admin-group-people`, `-content`, `-system`; `ad-safetyDials`, `ad-safetyPolicy`; keys below.

## Census (INC-1499)
`src/i18n/stage-codes.census.test.ts`: every value of every `en-*`/`am-*` catalog checked against a stage-code pattern (U\d+, L\d+, P-\d+, D\d{2,}, DEC-\d+, INC-\d+, S\d+ as whole words); a planted value proves the red; allowance lines `key | reason | until` (stale/expired fail, kit.ts). First build step runs it at base and reports every hit before any allowance (Question 5).

## User cases (tests that read them)
- All doors: 8 groups as M1 at 360/768/1280; home 21 cards. rail-items.test (order), sections.test, admin-shell-states.test; e2e A-1-family in admin-shell.spec.
- `screening:view` alone (+ admin_panel:access): listings group absent unless listings doors held; services group with Overview, Dials, Policy (all three readers ask screening:view per the door manifest read in turn 4); no Emergency stop, no AI features; home 3 cards. A-7 (moderator: listings, screening?, audit, safety + dials + policy) updates its `mine`.
- No safety door: services group shows AI features only if `admin_ai_features` held, else absent; ASF-2 proves menu absence and four refusals (now five addresses incl. both new entries already covered).

## Files and tests
- `src/features/admin/sections.ts`, `rail-items.ts`; tests `sections.test.ts`, `rail-items.test.ts` (Monetisation-after-Listings test rewritten to the new order — Question 3), `admin-shell-states.test.tsx`, `section-frames.census.test.ts` (unchanged, must pass).
- `src/i18n/locales/en-base.ts` (+ `am-base.ts` by your text), new `src/i18n/stage-codes.census.test.ts`.
- `scripts/conformance/`: none expected (admin-guides and door-permissions read ids generically); confirmed by their runs.
- e2e: `admin-shell.spec.ts` (A-7 list, group places), `admin-services.spec.ts` (Operations no longer under services: :823 hover path), `admin-listings.spec.ts` (:1479 unchanged), `submenu.spec.ts` (unchanged), `admin-guides.spec.ts` (sections walk), `one-line-slots-admin.spec.ts` (read; change if it names a place).
- Checks at the end: those files' tests, the censuses by name, `bun run typecheck`, format check.

## First download
Not measured this turn (plan mode runs no build). Last figure on record: `/admin/ai` local 319.640 KiB, ceiling 321 (route-budgets.mjs :48). Expected growth: sections.js and admin.js (two entries, three icons, new words in shared-shell.js). Question 6.

## THE WORDS
Changed shipped strings (sync after Publish):
- `admin.nav.group.services`: "AI & services" → "AI and safety" (menu group)
- `admin.section.safety.title`: "AI and safety" → "Overview" (menu item, home card, page title)
- `admin.section.ai.title`: "AI" → "AI features"
- `admin.section.ai.body`: → "Each AI feature's switch, budget, price, spend and recent calls."
- `admin.section.users.body`: → "Find staff and members, see their roles and sessions, and act on an account."
- `admin.section.roles.body`: → "The roles, the permissions each one holds, and who holds them."
- `admin.section.audit.body`: → "Every staff action and security event, with who, what and when."
- `admin.section.categories.body`: → "The category tree: names, order, parents and what each category asks for."
- `admin.section.images.body`: → "The pictures the categories show."
New keys:
- `admin.nav.group.people`: "People"; `admin.nav.group.content`: "Content"; `admin.nav.group.system`: "System"
- `admin.section.safetyDials.title`: "Dials"; `.body`: "The screening's numbers and limits, each with its seal."
- `admin.section.safetyPolicy.title`: "Policy"; `.body`: "The codes the screening uses and what each kind does."
Amharic: yours (DEC-559).

## Questions
1. Marking Dials/Policy: change `sectionAt` to the longest matching path (`src/components/shell/admin-nav-layer.ts`, plus its test) — grant that file? The alternative (list order) breaks M1.
2. New ids `safetyDials`/`safetyPolicy` with the two pages' frames renamed to match (as `safetyStop` was; `dials-page.tsx` :93, `policy-page.tsx` :60 and their readers in tests and e2e) — grant, or ids `safety-dials`/`safety-policy` to keep the frames?
3. Monetisation moves from 2nd to 7th: D290's "right after Listings" is withdrawn by M1 — confirm.
4. Icons for People, Content, System: Users, Languages, Server (lucide; reuse where already imported) — accept?
5. If the stage-code census finds hits beyond the five, rewrite them in this turn or allowance lines?
6. Measure the admin first download now from a build (a state-changing command), or on the build turn?

## K2
- `sectionAt` first-match rule (admin-nav-layer.ts :76) is the only path→section resolver; prefix sections rely on order.
- Section frames spelled by hand in `admin-safety/*-page.tsx` (`safety-dials`, `safety-policy`) do not follow `admin-section-<id>` once they are sections.
- `policy-page.tsx` :259 guide next `{ section: "safety" }` stays valid.
