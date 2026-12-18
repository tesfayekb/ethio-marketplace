# Admin shell & navigation (Phase U0)

The admin epoch's frame: a permission-gated layout route, a section register that
is the single source of truth for nav/breadcrumbs/deep-link guarding, and one
i18n'd empty-state page per section. No section functionality ships in U0.

## Routes

| Route               | File                              | Purpose                                   |
| ------------------- | --------------------------------- | ----------------------------------------- |
| `/admin`            | `src/routes/admin.tsx`            | Layout: gate, sidebar (md+), `<Outlet />` |
| `/admin`            | `src/routes/admin.index.tsx`      | Landing: permitted-section cards or empty |
| `/admin/users`      | `src/routes/admin.users.tsx`      | Section empty state (U2)                  |
| `/admin/roles`      | `src/routes/admin.roles.tsx`      | Section empty state (U2)                  |
| `/admin/audit`      | `src/routes/admin.audit.tsx`      | Section empty state (U3)                  |
| `/admin/locations`  | `src/routes/admin.locations.tsx`  | Locations group overview                  |
| `/admin/places`     | `src/routes/admin.places.tsx`     | Places console                            |
| `/admin/categories` | `src/routes/admin.categories.tsx` | Section empty state (U5)                  |
| `/admin/attributes` | `src/routes/admin.attributes.tsx` | Section empty state (U6)                  |
| `/admin/images`     | `src/routes/admin.images.tsx`     | Section empty state (U8)                  |

## Section → permission map

Source of truth: `src/features/admin/sections.ts` (`ADMIN_SECTIONS`).

| Section id   | Path                | Permission        |
| ------------ | ------------------- | ----------------- |
| `users`      | `/admin/users`      | `profiles:view`   |
| `roles`      | `/admin/roles`      | `roles:view`      |
| `audit`      | `/admin/audit`      | `audit_logs:view` |
| `locations`  | `/admin/places`     | `locations:view`  |
| `categories` | `/admin/categories` | `categories:view` |
| `attributes` | `/admin/attributes` | `categories:view` |
| `images`     | `/admin/images`     | `categories:view` |

TAGS (REQ-041) is intentionally absent: it gets its own resource and permission
in U7 and must never be gated on a borrowed permission.

### `roles:view` posture

The seeded `admin` role does **not** hold `roles:view`; only the superadmin
short-circuit reaches the Roles section today. This is a deliberate default-deny,
not a seed bug — role administration is the privilege-escalation surface. It is
grantable later through the U2 role console itself. Consequence: an `admin`
fixture sees six of the seven sections.

## Gating behaviour

- Entry gate: `/admin` requires `admin_panel:access`. Missing → **redirect** to
  `/`, never a dead-end denied page.
- Deep-link guard: a section route resolves only if the user holds that
  section's permission; otherwise the layout redirects to `/admin` and the
  landing renders a translated refusal notice (`admin-access-notice`), cleared
  as soon as a permitted section is opened.
- Page acts (cursor bundle C1, INC-1363): a route may declare `staticData: { acts: [{ door: … }] }`
  (`src/features/permissions/route-acts.ts`, typed as `CallTarget`). The layout reads the acts of
  the page the body shows (the router's committed matches, as the section follows the shown
  pathname) and treats a page none of whose acts the viewer may call as a section they may not
  see: no flash of the page, back to `/admin`, the same notice. A failed permission read stays the
  failure notice. The listing editor declares `admin_edit_listing` (`listings:enforce`); the legal
  editor declares none (two acts by two permissions; which opens it is INC-1370). Visibility only:
  the door still decides. CF-RAC-1/2 (`scripts/conformance/route-acts.test.ts`) fail when an admin
  `.edit.tsx` page declares no acts, allowlist `route-acts-allowlist.txt`.
- While auth/permissions settle, the layout renders a polite loading status —
  no flash of sections.
- Law F3: all of the above governs what the UI **renders**. RLS and
  `has_permission()` on the server remain the only authorization authority.

## Layout (U0b, INC-069)

Section navigation lives in the SHELL, exactly like Account and My Listings:
`src/features/admin/rail-items.ts` derives `ADMIN_NAV_ITEMS` from
`ADMIN_SECTIONS` (icons only are added). The rail's existing `visibleItems()` filter
uses the permissions the shell has ALREADY fetched — no new read. Zero
permitted sections → the panel simply shows no items.

The admin navigation layer (housekeeping turn 4, INC-1042): the shell never imports
the sections, the rail items or the menu alerts. `src/features/admin/nav-layer.ts`
gathers them (`ADMIN_NAV_LAYER`: items, sections with their group, groups,
`useNavAlerts`; the alerts' labels are the shell's, §Menu alerts) and hands them to the shell's store (`provideAdminNav`,
`src/components/shell/admin-nav-layer.ts`) when its module runs. The admin layout
(`src/routes/admin.tsx`) imports it and declares `staticData.adminNav`, so the layer rides
the admin layout's chunk: the router loads that chunk before it draws an admin page, on the
server and on hydration, and the shell holds the layer in that page's first render. The
rail (`app-rail.tsx`) and the breadcrumbs (`breadcrumbs.tsx`) read it through
`useAdminNav()`, which answers it only where an admin page is shown (a match declaring
`adminNav`, or the admin panel active, which `panelOf` makes only under `/admin`);
`src/config/panels.ts` leaves the admin panel's `items` empty. The admin panel without the
layer draws no rows and the trail Home › Admin. BC-16 (`scripts/check-bundle-size.mjs`)
fails a build whose entry closure holds a module under `src/features/admin/`;
`scripts/conformance/entry-admin-allowlist.txt` holds no line (DEC-372, the app-fixes turn:
the impersonation banner, its hook and its service arrive on demand, for staff only).

- 360px: the in-place menu lists the permitted sections; the landing still renders
  full-width tappable cards (`min-h-16`, ≥44px targets) as its index content;
  inside a section, a `Back` affordance remains (`md:hidden`).
- md+: the shell rail lists the sections with active styling on the current
  one. The page-internal sidebar is REMOVED (`admin-nav-sidebar` no longer
  exists); `/admin` renders only the section body.
- All spacing/colour via design tokens; logical properties only (`text-start`,
  `ms-*`/`me-*`); every string comes from `src/i18n/locales` (EN + AM).

### Group-owned pages (L2c)

C3-UX-2 is amended: **a group MAY own a page; only then is its header a link**.
The Locations group links to `/admin/locations`, whose overview shows markets,
places by level and coverage plans plus permission-filtered links. Catalog has
no group path, so `admin-group-categories` remains today's non-interactive
header. On a child page, the Locations breadcrumb segment links to the group;
on the overview it is the current final segment.

## Testid inventory

| Testid                     | Rendered by                                        |
| -------------------------- | -------------------------------------------------- |
| `admin-panel-root`         | `admin.tsx` layout                                 |
| `admin-nav-cards`          | `admin-nav.tsx` (cards; absent when zero sections) |
| `admin-section-link-<id>`  | `admin-nav.tsx` cards                              |
| `rail-item-ad-<id>`        | `shell/app-rail.tsx` (rail + drawer section items) |
| `breadcrumbs`              | `shell/breadcrumbs.tsx` (the ONLY breadcrumb nav)  |
| `breadcrumb-admin`         | `shell/breadcrumbs.tsx` (Admin segment)            |
| `breadcrumb-admin-section` | `shell/breadcrumbs.tsx` (current section)          |
| `drawer-panel-switcher`    | `shell/panel-switcher.tsx` (mobile drawer header)  |
| `admin-landing`            | `admin.index.tsx`                                  |
| `admin-no-sections`        | `admin.index.tsx`                                  |
| `admin-access-notice`      | `admin.index.tsx`                                  |
| `admin-section-<id>`       | `section-page.tsx`                                 |
| `panel-tab-admin`          | `shell/panel-tabs.tsx` (`panel-tab-${panel.id}`)   |

## E2E coverage (`e2e/admin-shell.spec.ts`)

- **A-6 admin fixture** — expected sections are derived from the live seed
  (`roles → role_permissions → permissions`), so seed drift fails loudly rather
  than silently changing what the test proves. Asserts card count, each link,
  section page + breadcrumb, a deep link into a second permitted section, and a
  refusal (redirect + notice) for a section the role lacks. U0b adds: phone menu
  items + tap-to-navigate (mobile), rail items + active highlight (desktop),
  and `admin-nav-sidebar` absent on both viewports.
- **A-7 moderator fixture** — asserts the seed grants zero sections, the Admin
  tab still shows (`admin_panel:access`), the landing shows `admin-no-sections`
  with the nav container absent, zero admin items in the rail/menu, and
  `/admin/users` refused.
- **A-8 regular user** — `/admin` redirects home; no admin tab logged out.

Fixtures are minted per test via the service role; `grantRole` uses a plain
INSERT (matching `e2e/rbac.spec.ts`) because the `user_roles` UNIQUE is
`(user_id, role_id, scope_type, scope_country)` and each fixture user is fresh.

## U0c — operator render-walk refinements (2026-08-12)

- **One breadcrumb.** `src/features/admin/admin-breadcrumb.tsx` is DELETED.
  Admin routes feed the shell breadcrumb seam (`shell/breadcrumbs.tsx`), which
  derives its segments from the route (INC-058): `Home > Admin` on `/admin`,
  `Home > Admin > <Section>` inside a section. Home and Admin are links; the
  current segment is not a link and is emphasized (underline + heavier weight,
  `aria-current="page"`).
- **No Back button.** `admin-section-back` is gone at every width — the Admin
  breadcrumb segment is the way back.
- **Phone menu.** Below 768px the icon strip widens in place to show the active
  panel's permitted rows and their names. It has no logo block, panel heading or
  switcher; the bottom bar switches panels. The signed-in identity is pinned in
  its foot, and selecting a row closes the menu.

## U0d — landing cards + panel-header band (2026-08-12, INC-070)

- **Landing cards (standing rule).** `/admin` presents its permitted sections
  as clickable cards in the body (`AdminNav`, `admin-nav-cards`), each carrying
  the section title and its "arrives in Un" description. A-6 now asserts both
  texts per card, derived from the live seed permissions.
- **Panel-header band.** `src/components/shell/panel-header.tsx` is the single
  panel-identity component: the active panel's name plus the switcher dropdown
  (`panelsForUser`, ≥44px targets, rail/drawer stays open, heading-only when a
  single panel is visible). Surface token: `bg-sidebar-accent/40` — the sidebar
  token family, never `bg-muted` (INC-042).
- **Placement.** Rendered as its own band directly BELOW the logo cell in the
  md+ rail and the mobile drawer identically. The logo cell's geometry,
  background and height are untouched, so the corner-block / one-band top-bar
  invariants hold unmodified. On the collapsed desktop rail the band is hidden.
- **Superseded.** `src/components/shell/panel-switcher.tsx` is DELETED — fully
  replaced by `PanelHeader`. Test hooks re-anchored: `drawer-panel-title` →
  `panel-header-title`, `drawer-panel-switcher` → `panel-header-switcher`,
  `drawer-panel-option-*` → `panel-header-option-*`.

## U0e — panel activation is navigation (INC-071)

Every panel in `src/config/panels.ts` carries a `homePath`: Marketplace `/`,
Account `/settings`, Admin `/admin`, My Listings `null` (no route until its own
build lands). Both activation surfaces — the top panel tabs
(`src/components/shell/panel-tabs.tsx`) and the rail/drawer panel header
(`src/components/shell/panel-header.tsx`) — call the single
`useSwitchPanel()` helper in `src/components/shell/use-switch-panel.ts`, which
navigates to `homePath`. Only a `null`-homePath panel still uses the legacy
`setActivePanel` state path, marked with an INC-071 grandfather comment.

Consequence: `/admin` is the ONLY admin rendering. The former state-path admin
body (the "coming in its own feature" placeholder) is deleted; the placeholder
now renders solely for My Listings on the feed route.

The mobile drawer stays OPEN through a panel switch: the Sheet closes only when
`navOpen` is set false, which navigation alone does not do. Its logo block
mirrors the top bar — same `h-14` height, same `border-b border-border`
divider.

## U0f — fixed panel header, scrollable item region

`src/components/shell/app-rail.tsx` renders three regions in both the md+ rail
and the mobile drawer, identically:

1. Fixed head — the logo cell (rail, grid row 1) / logo block (drawer) and the
   `PanelHeader` band. Never scrolls; heights unchanged from U0d/U0e, so the
   corner-block, one-band and tablet geometry invariants still hold.
2. Scroll region — `RailBody` inside `data-testid="rail-scroll"`
   (`min-h-0 flex-1 overflow-y-auto overscroll-contain`, touch momentum, no
   horizontal overflow at 360px).
3. Pinned foot — `RailFoot` (Sign out) below the scroll area, reachable without
   scrolling. Its `mt-auto` pinning is preserved; the flex parent now carries
   `min-h-0` so the scroll region, not the foot, absorbs the overflow.

### Viewport-bound rail (U0f root cause)

Scroll containment only works if the rail itself cannot grow. The md+ `<aside>`
therefore carries `md:sticky md:top-0 md:h-screen md:h-dvh md:max-h-dvh
md:overflow-hidden` (`h-screen` first as the fallback where `dvh` is
unsupported): it is pinned to the viewport and capped at its height, so the
inner `rail-scroll` is the ONLY scrolling region and a long category or admin
list never lengthens the page. The drawer is untouched — the sheet already
bounds itself. Grid rows/columns, the logo cell, the top bar, collapsed widths
and all tokens are unchanged.

### Desktop layout laws (U0g, revised by U0g-2)

Four laws govern the md+ shell; below md a 52px fixed bar and 48px icon strip
frame the stacked layout, with the full drawer opened from the strip. U0g-2 replaced sticky positioning with FIXED positioning everywhere in
the shell chrome: the rail must never move at any scroll offset, including the
page bottom, where sticky used to creep upward against the footer.

- **L1 — fixed top band.** The logo cell and the top bar live inside one
  wrapper (`data-testid="shell-band"`) that is fixed at every width:
  `fixed inset-x-0 top-0 z-30 md:flex md:h-14`. Below md its content sets
  its height; the open search row is the first row of the sticky sub-band and pushes the page down (INC-749); from md up it is 56px. Inside
  it the corner block is preserved by construction: the logo cell is
  `md:w-64 md:h-14 md:shrink-0` (`md:w-16` when `html[data-rail=collapsed]`)
  and the top bar is `md:flex-1`. Measured at 1280: logo 0/256×56, bar
  256/1024×56 — identical to the sticky band it replaced.
- **L2 — fixed rail beneath it.** The `<aside>` is
  `md:fixed md:start-0 md:top-14 md:bottom-[var(--rail-bottom-inset,0px)]
md:z-20 md:w-64 md:overflow-hidden` (`md:w-16` when collapsed). Its bottom
  follows the footer inset, which also bounds the phone strip. The inner `rail-scroll` remains the only rail scrolling region
  and `RailFoot` stays pinned at its bottom.
- **L3 — content column + full-width footer.** The content stack offsets
  itself with `md:pt-14 md:ms-64` (`md:ms-16` collapsed) so it starts under the
  band and beside the rail, and the page scrolls normally. The footer sits in
  normal flow after it, spanning the FULL viewport width from x=0. U0h REVERSED
  the painting order: the footer wrapper is `relative z-40 bg-card`, above the
  rail's `z-20`, so at the page bottom the FOOTER paints over the rail and the
  rail visually ENDS at the footer's top edge — it never runs beside or below
  the footer. The surface is opaque in BOTH themes (`bg-card` on the wrapper
  and on `<footer>`), so no rail pixel shows through. So the footer's own
  content stays readable, its wrapper applies
  `md:[&>footer>*]:ps-64` (`ps-16` collapsed) — the padding lands on the
  footer's inner blocks, so the background and border keep spanning the full
  width while the links and copyright are inset past the rail's column.
- **L4 — only content scrolls.** With a tall body, page scroll moves the
  content while the band's and the rail's on-screen rects stay byte-identical,
  at 600px and at the very bottom of the document.

E2E (`desktop layout laws (U0g)` in `e2e/shell.spec.ts`) injects a tall
test-only spacer into the content column (`#main`) via `page.evaluate`, GROWING
it until `document.scrollingElement.scrollHeight - innerHeight` really reaches
the requested offset — a scroll assertion on a non-scrollable page would pass
vacuously. Geometry is read with `getBoundingClientRect()` rather than
`locator.boundingBox()` — the latter scrolls the element into view and would
move the very elements under test. L3 additionally asserts the footer rect is
x=0 / full viewport width while its first inner link starts at x >= 256, and
(U0h) reads the compositor at x=128 inside the rail column:
`elementFromPoint(128, footerTop + 8)` must resolve inside
`shell-footer-wrapper` and NOT inside `app-rail`, while
`elementFromPoint(128, footerTop - 8)` must still resolve inside the rail. The
same check is repeated after toggling the theme, proving the footer surface is
opaque in dark mode too.

### i18n chrome coverage guard (U0h)

`e2e/i18n-coverage.spec.ts` runs the shell in Amharic (the language is written
to `localStorage` in an init script, so no English frame is ever measured) on
`/`, on the mobile drawer and on `/admin` with an `admin`-role fixture. It walks
the text nodes of the chrome regions (`shell-topbar`, `panel-tabs`,
`panel-header`, `breadcrumbs`, `shell-footer-wrapper`, `app-rail`,
`admin-nav-cards`) and asserts (a) no rendered string equals the English value
of a key that HAS a distinct Amharic value — i.e. nothing fell back through
`messages[key] ?? en[key]` — and (b) no raw dot-notation key name rendered.
Keys whose Amharic value is intentionally identical (brand wordmark, language
endonyms/short codes, the sample email placeholder) are allow-listed in the
spec. DATA-DRIVEN CATEGORY ROWS ARE EXCLUDED: category names come from
`public.categories` (`name_en` / `name_am`), so their Amharic coverage is a
data/U5 launch-gate item, not a chrome-string concern.

Every rail row now carries `data-testid={node.testid}` — routed `Link` leaves,
`onSelect` buttons and path-less rows alike — so items whose page is a later
feature (for example `rail-item-ac-overview`) are addressable in tests. No
behaviour change beyond the attribute.

E2E: `e2e/shell.spec.ts` "rail scroll regions (U0f)" proves overflow, the fixed
header (`panel-header-title` y unchanged after scrolling), the last item coming
into view on scroll and the pinned Sign out — at 360×480 (drawer) and 1280×500
(rail); the md+ case also asserts the aside's box height equals the viewport
height (±1px) — the viewport-bound invariant. The drawer switcher test scopes `panel-header-switcher` to the drawer
locator (both surfaces render a band); the switcher's OPTIONS live in a portal
and stay page-scoped.

## U0j — sign-out is a hard reset (INC-072)

Every sign-out affordance (rail/drawer foot, header account menu) calls
`requestSignOut()` from the shell context, which (since U0k) performs the
reset immediately on one click, in order: `signOut()` awaited → the
`my-permissions` query is REMOVED from the cache → panel/category/location/
drawer state reset → `navigate({ to: "/", replace: true })`.

Gated routes (`/admin/**`, `/settings`) subscribe to live auth state rather
than checking on mount, so a sign-out in this tab, in another tab, or a token
expiry evacuates the surface immediately. `usePermissions` also reports an
empty set whenever the read is disabled, so a signed-out shell can never
derive a grant from a stale cache entry.

Later word (bundle 16 turn 2b, INC-627): the gated set is `/admin`, `/settings`,
`/account` and `/my-listings`. `/account` and `/my-listings` have their own
sign-in redirect (`beforeLoad`, D20), so the live guard evacuates them only once
a session this tab held has gone; a fresh signed-out visit goes to
`/auth?return=…` and back. `/admin` and `/settings` are evacuated as before.

Later word (bundle 17 turn 4, INC-668): "a session this tab held" is
`useAuth().hadSession` — true from the first auth event that carries a user,
before the INC-661 status read answers — not the user the shell has rendered,
which that read delays; a sign-out arriving while the read is pending is still
a sign-out, not a fresh signed-out visit.

Later word (DEC-279; Foundations turns 34c-4 and C2): every sign-out lands on one page,
named once — `SIGN_OUT_LANDING` in src/lib/sign-out-landing.ts — whose code the shell
fetches ahead for a signed-in visitor, so an offline sign-out still draws it (CF-SOL-1
names a landing written as a literal "/").

Later word (F1-7d, INC-1218, DEC-411): sign-out ends the session on this device only
(`signOut({ scope: "local" })`, src/features/auth/sign-out.ts, ASC-10); "Sign out other
devices" and a credential change still end the others. The end of a session is ONE state
(src/features/auth/session-end.ts): this tab's sign-out, the session policy's expiry, an auth
event that the session is gone, or any reader or door answering 401 or `notSignedIn` reaches
`hardReset(notice, event, code)` once, which writes the one console line
`[session] ended: <event> <code or none> <seconds since this tab's last sign-in or none>
<visibility>` (never a token or an id) and offers sign-in in the existing words
(`session.expired`). A 401 is read against the stored session first: a failed read decides
nothing (INC-914), no session is the end, and a session still stored has its failed reads
read again once (a race with a fresh sign-in). The query client
(src/features/auth/session-query-client.ts, the router's) never retries an answer that ended
the session and keeps every other query's own retry rule (a watched query three, a fetch with
no rule of its own none, as TanStack has it); the impersonation poll stops on it.
Browser tests: SO-14 (a revoked session ends once and a fresh sign-in sticks), SO-15 (a
forgotten session ends by a reader's 401 and the poll stops), SO-16 (two tabs, a sign-out and a
fresh sign-in: the new session stays).

## Session policy (U0k)

Sign-out is ONE CLICK: every affordance (rail/drawer foot, account menu) calls
`requestSignOut`, which performs the U0j hard reset immediately — no
confirmation dialog exists (`sign-out-dialog.tsx` was deleted).

`src/features/session/session-policy.ts` is the single source of truth for the
client-side session limits: idle 30 min (staff) / 4 h (regular), absolute 12 h
(staff) / 7 d (regular), warning 60 s before idle expiry. Staff = permissions
include `admin_panel:access`; while permissions are unresolved the STRICT tier
applies (fail-safe). Clocks persist in `sb-<ref>-last-activity-at` and
`sb-<ref>-session-started-at`, which makes the policy survive reloads and apply
across tabs. Expiry runs the same hard reset and shows a translated notice.

### The clocks are session-scoped (INC-223)

Operator evidence (2026-09-18/19): a correct sign-in landed on the marketplace
signed out, with "Signed out for inactivity"; the second sign-in worked. The
race, reproduced locally: the clocks were GLOBAL, and `useSessionPolicy` ran a
SYNCHRONOUS first tick in an effect declared BEFORE the shell effect that
started the clocks. So the first tick read the stamps left behind by a PREVIOUS
session (a session that ended without the hard reset — tab closed, token
expiry) and judged the brand-new session idle. Trace:

```text
[inc223] tick   05:15:59.738  startedAt/lastActivityAt = now - 5 h
[inc223] EXPIRE idle 05:15:59.742
[inc223] startSessionClocks 05:15:59.743   ← too late
```

Two laws now hold:

1. **Identity.** A third stamp, `sb-<ref>-session-ref`, records WHICH session
   the clocks describe: the issuing instant of the live access token
   (`expires_at - expires_in`, read synchronously from the persisted supabase
   token — no supabase call, so it is safe inside an auth-state effect, law I5).
   A stamp set whose `sessionRef` differs from the live session is treated as
   ABSENT, and a fresh window starts.
2. **Ordering.** The shell starts this session's clocks in the SAME effect that
   flips the policy `active` (`clocksReady`), and the hook no longer ticks
   synchronously — the first read happens one interval later.

A full-page reload of a live session keeps its clocks (same `sessionRef`), so
refreshing never silently extends the idle or absolute window. The limits, the
warning and the cross-tab activity sharing are unchanged. Proof: SP-6 (stale
stamps, staff limits → stays signed in, stamps re-keyed) and SP-7 (reload keeps
the clocks) in `e2e/auth-signout.spec.ts`, alongside SP-1/SP-3.

This is UX enforcement only; the authoritative bound is the Supabase Auth
refresh-token / session configuration (operator item). Law F3 is unchanged.

## The table law (U1b, INC-075)

`src/components/shell/data-table.tsx` is the ONE list primitive for every admin
section. It is co-located with `page-card.tsx` because a DataTable renders
inside a `PageCard` and shares its shell-law status.

API as landed:

```tsx
<DataTable
  columns={[{ key, header, cell, priority, align?, width?, sortable? }]}
  rows rowKey rowTestId rowHref?
  caption emptyState loading loadingState error errorState
  pagination sortKey? sortDirection? onSort?
/>
```

`priority` drives responsiveness — never scrolling:

- `primary` — always rendered (360 cards and the md+ table);
- `secondary` — rendered in the card body and the md table;
- `detail` — hidden at 360 (reachable through the row link), shown in the
  table only from `lg`.

NO-HORIZONTAL-OVERFLOW LAW: no admin page may scroll horizontally at 360, 768
or 1280, and the DataTable container may not carry an inner horizontal scroll
at 1280 either. `e2e/shell-table-law.spec.ts` ("admin tables never overflow
horizontally") asserts this on `/admin/users` in both projects. Long text
truncates with a `title` tooltip, emails break, dates use the short format and
chips wrap; the `overflow-x-auto` on the table wrapper is a last resort for
data wider than any layout, not a design tool.

Testids: container `data-table`, card list `data-table-cards`, header cell
`data-table-col-<key>`, table row `rowTestId(row)`, card
`${rowTestId(row)}-card`, plus `data-table-loading` / `data-table-error` /
`data-table-empty` for the three non-row states.

CLASS RULE: every admin list uses DataTable. A hand-rolled table plus a
parallel card list is the INC-075 defect.

## The Categories menu group (C3-UX-2)

`ADMIN_GROUPS` in `src/features/admin/sections.ts` collects Categories ·
Attributes · Images under ONE rail/drawer item (`rail-item-ad-group-categories`);
Brands and Tags join it when they land. The group is DERIVED from the same
section register — there is no second list.

The group itself holds NO permission. Each sub-item keeps its own gate, so a
user who may see none of them sees no group either, and every deep link is
still refused per section (law F3 — the server remains the only authority).
The group renders `defaultOpen`, and the rail also expands it whenever a
descendant is active.

Breadcrumbs read Group › Section: `breadcrumb-admin-group` sits before
`breadcrumb-admin-section` for any grouped page.

E2E: `e2e/admin-shell.spec.ts` A-5.

### The session ref is the JWT `session_id` (U6-C1-R3a rider)

The first fix keyed the clocks on the token's issuing instant
(`expires_at - expires_in`), which a token REFRESH changes — so a refresh
restarted the absolute window. The ref is now the access token's `session_id`
claim, decoded client-side from the token payload: it is stable across every
refresh of the same session and differs for every new sign-in. The issuing
instant survives only as the fallback for a token whose payload cannot be read,
which keeps a stale marker from being treated as foreign on every tick.

## The phone frame (bundle 9, Part C2b)

Below 768 px: fixed top bar, 48 px icon strip (not on the posting wizard), and the bottom bar (Home · My listings · Post · Account). The Admin panel has no bar item; it is opened from the strip's menu button through the drawer's panel switcher, whose band then reads the admin panel's name.

### Bundle 9 C2c — phone Admin entry

Admins have a fifth bottom-bar entry after Account, linking to `/admin` and current on the Admin panel. Helpers use that entry when the bar is present, retaining the drawer path on the posting wizard. The desktop rail remains unchanged.

From 768 to 1023 px the admin rail is icons only; » / « opens the in-place menu with names. The current row uses `bg-nav-active` (bundle 9 C2h).

## The menu's own order, and Admin settings (LS3B, INC-1658, INC-1659, DEC-702)

The menu's order is the sections' order (`ADMIN_SECTIONS`) with one placement of the menu's own
(`src/features/admin/rail-items.ts`): a section that carries a panel's unseen count
(`safetyNotices`, the row "Notifications") is placed first as a top row, in no group, so the
panel's red dot always leads to a row in sight. The menu has NO ROW OF ITS OWN: every row is a
section, gated by its door's permission, or a section's group, so no row is drawn before the
person's permissions are read (ASF-6: a row with no permission was drawn ahead of every other).

The last row is the group "Admin settings" (`ADMIN_GROUPS.settings`, `admin-group-settings`,
`admin.nav.group.settings`): the SITE-WIDE settings, area by area, and nothing personal (a
person's own settings live in My settings and Seller settings, docs/features/settings-surface.md).
Its first area is Notification control (`noticeControl`, `/admin/notices`), which left System; the
trail there reads Home › Admin › Admin settings › Notification control. The group has no page and
no permission of its own, so a person who may open no area sees no such row. The sections' list
(members and order), the home cards and the gate are unchanged. The staff notices
page has no AI and safety tab (SAT-1) and no purpose line; `safety-purpose.census.test.ts` names
its file as the one page file of that folder outside the area (SPC-3). Tests: AMR-1, AMR-5, AMR-6, AMR-7, NCS-1, BRC-2.

## Menu alerts (bundle 22 turn 20, DEC-219)

A section in `src/features/admin/sections.ts` may name an `alert`. `useNavAlerts` (`src/features/admin/nav-alerts.ts`) reads each alert as one server boolean — today `legalReview`, from `legal_review_overdue()`, for users with legal:view — and the rail draws a dot on that section's icon, with the alert's words in the entry's accessible name and `data-alert="true"` on the row. Never a count; the server decides.

Each alert's read lives in nav-alerts.ts itself (a query on the server boolean, under the admin legal query key), so the first paint carries no admin feature code. Since housekeeping turn 4 (INC-1042) the rail calls `useNavAlerts` through the admin navigation layer (`layer.useNavAlerts`), never by import; the alert labels (`NAV_ALERT_LABELS`) are the shell's own, in `src/components/shell/admin-nav-layer.ts`, because the rail draws them outside the strings gate (`src/routes/__root.tsx`), so their keys stay in the base layer (ruling 3; CF-SL-1 judges).

## Sage S2b — shared content tracks and rail header (D265/D266)

The panel tabs, breadcrumb trail and location row read `BAND_TRACK`, `BAND_SEGMENT` and `BAND_SEGMENT_CURRENT` from shell/band-row.ts. Active tabs and current crumbs have exactly the chosen location's card surface, segment lift, nav ink and semibold text. The breadcrumb variants (public ad, seller listing and admin details) share the same track and use CutText for the five-grapheme name floor; separators remain and the trail never wraps. CURRENT_PILL now belongs only to the phone bottom bar.

D266 reverses P-S7: the panel header reads RAIL_HEADER (sidebar surface, band label, one bottom groove), alongside BAND_ROW for its unchanged 40 px height. Its compact form, heading and switch are unchanged. CF-BAND-1 defines this as the rail header, without an allowance; CF-ROWS-1 also refuses a header that bypasses the constant. SGB-1/5 change their old look assertions, SGB-6 covers 360 px EN/AM crumb trails, and A-6 changes underline to the raised segment.
