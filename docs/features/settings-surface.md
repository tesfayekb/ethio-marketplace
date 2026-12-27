# Settings surface (P1-f)

Status: CLOSED 2026-08-03. Trimmed per DEC-012.

Route: `src/routes/settings.tsx` (auth-required, mobile-first).
Service: `src/features/auth/auth-service.ts`.

LAYOUT-1 places Settings in the shared wide `PageShell`, with `PageHeader` and a
responsive `ContentGrid` of `Section` cards: one column on a phone, two at `lg`,
and three at `2xl`. Authentication behavior and action selectors are unchanged.

## Scope and the two operator rulings

- **Sessions:** "Sign out other devices" only (`signOut({ scope: 'others' })`). A full
  device list is DEFERRED to the Additional-auth-doors phase.
- **Display-name editing:** EXCLUDED. The first free-text profile input waits for the
  REQ-021 screening gateway. The name renders read-only.

Three sections: identity (name, email, member-since — all read-only), sign-in methods
(one row per identity, last-used pill; read-only, with no link or unlink control since
DEC-435), security (password change, email change, sign out other devices with a confirm
step).

## Census — identity APIs (@supabase/auth-js 2.110.9)

- `getUserIdentities(): Promise<{ data: { identities: UserIdentity[] }, error: null } | { data: null, error: AuthError }>`
  — requires a signed-in user.
- `linkIdentity(credentials: SignInWithOAuthCredentials): Promise<OAuthResponse>` —
  requires **Enable Manual Linking**. Since DEC-435 no screen calls it, and manual linking
  is off at the server (see "Account security" below).
- `unlinkIdentity(identity: UserIdentity): Promise<{ data: {}, error: null } | { data: null, error: AuthError }>`
  — the SDK documents: "The user must have at least 2 identities in order to unlink an
  identity." The refusal is enforced by GoTrue, not the SDK: HTTP 422,
  `error_code: single_identity_not_deletable`, message "User must have at least 1
  identity after unlinking". Mapped to `auth.errorLastMethod` in `toErrorKey`. Since
  DEC-435 no screen calls it.
- Last-used timestamp: `UserIdentity.last_sign_in_at?: string` (siblings: `created_at`,
  `updated_at`, `identity_id`, `provider`). Optional — absent renders
  `settings.lastUsedNever`.

## Census — password change with "Secure password change" ON

`updateUser({ password })` never accepts a current password. With the toggle ON, GoTrue
requires a **reauthentication nonce** only when the session was NOT created in the last
24 hours: `supabase.auth.reauthenticate()` emails a 6-digit OTP, which is then passed as
`updateUser({ password, nonce })`.

Mechanism chosen for current-password verification: a **throwaway Supabase client**
(`persistSession: false`, `storage: undefined`) calls `signInWithPassword` with the
supplied current password. A wrong password fails there and `updateUser` is never
reached — nothing changes, and the signed-in session in this browser is untouched
because the throwaway client shares no storage. Why not the nonce flow: it verifies
mailbox possession, not knowledge of the current password, and it depends on email
delivery, which is a launch-gate item.

Known limit, surfaced not hidden: if the session is older than 24 hours, GoTrue will
reject `updateUser({ password })` and demand a nonce. That failure is surfaced as a
translated error; no silent success is possible (law F4). A nonce step can be added
later without changing the verification mechanism.

## Last-method guard

- **Primary (real) guard:** the GoTrue server refusal above, surfaced verbatim-in-meaning
  through `auth.errorLastMethod`.
- **Secondary:** none since DEC-435. The Unlink control is gone, so
  `settings.lastMethodGuard` is no longer drawn; the server's refusal is the whole guard.

## Operator deny tests (manual — not automatable in CI)

A linked Google identity cannot be minted headlessly, so these are operator-run:

- **U-1** — with email + Google linked, unlink Google: succeeds; email sign-in still works.
- **U-2** — with email + Google linked, unlink email: observe whether GoTrue permits it,
  and whether Google sign-in still resolves to the same user id.
- **U-3 (ghost password)** — the question being hunted: **after the email identity is
  unlinked, does the password survive server-side?** If a subsequent
  `signInWithPassword` with the old credentials succeeds, or the password hash is still
  present on the user row, that is a live credential with no visible sign-in method — a
  finding to report immediately, NOT to patch with a trigger.

## Deny-test results — executed 2026-08-03 against ethio-prod

Executed by `scripts/deny-tests/p1f-identity-unlink.ts` (bun, service-role key from env
only — no secret is hardcoded, committed, or printed). The operator performed the
OAuth-consent steps CI cannot: unlink Google via the UI, then re-link via consent.

- **U-1 — PASS (guard bites server-side).** A throwaway single-identity user calling
  `DELETE /auth/v1/user/identities/{id}` on its sole identity is refused with HTTP 422,
  `{"code":422,"error_code":"single_identity_not_deletable","msg":"User must have at
least 1 identity after unlinking"}`. The throwaway user was deleted afterwards.
- **U-2 — PASS.** After the operator's UI unlink + OAuth re-link, `getUserById` shows
  both `email` and `google` identities on the same user id, and the password was alive.
- **U-3 — FIXED 2026-08-03 (was: GHOST DOOR CONFIRMED, INC-024).** The `email` identity
  was unlinked (HTTP 200) leaving `google` only. Read-back afterwards:
  `auth.identities → [google]` while `auth.users.encrypted_password IS NOT NULL` was
  still **true**, and the operator signed in live with that password — a working
  credential that no sign-in-methods list shows and no user can manage.
  Closed by migration `20260803100407_…` (see "Unlink semantics" below). Recheck
  evidence, `--recheck` phases 1 and 2 against ethio-prod:
  password signs in before the unlink → after the email identity is deleted with a
  second identity remaining, the same password returns `invalid_credentials`, and
  `has_password` reads **false**; operator-account read-back `has_password = false`.

## Unlink semantics (INC-024)

Removing the email identity **kills its password**. `public.handle_email_identity_unlink()`
(SECURITY DEFINER, `search_path = public`, EXECUTE revoked from PUBLIC/anon/authenticated)
runs AFTER DELETE ON `auth.identities` WHEN `OLD.provider = 'email'` and nulls
`auth.users.encrypted_password` **only when another identity remains** — a full account
deletion, which empties identities, is left alone. GoTrue already behaves this way in the
identity _replace_ path (D-8); the trigger extends the same semantics to _unlink_, so the
sign-in-methods list is the whole truth. A one-time correction in the same migration
nulled every password that had no email identity (the operator's account, proven live).

Operator ruling 2026-08-03: option A — unlink tells the truth.

### Password-presence mechanism (which field was used)

GoTrue's admin API returns **no** password field — `encrypted_password` is never
exposed on the admin user object. The sign-in error taxonomy cannot substitute for it:
GoTrue answers `invalid_credentials` / "Invalid login credentials" for both _wrong
password_ and _no password on this user_. The script therefore records the wrong-password
probe as evidence only and prints **OPERATOR PROBE REQUIRED**; the authoritative fact was
read outside the script with SQL on the connected project:
`select encrypted_password is not null from auth.users where email = …` → `true`.

### State warning

The operator's account is now **google-only**. Re-linking email
requires the operator to set a password via the reset flow or re-link through the
settings surface. No automatic restore was attempted — the admin API cannot recreate an
email identity without the password.

## E2E coverage vs manual

Automated (mobile-360 only; desktop `testIgnore`):

- **S-1** — unauthenticated `/settings` lands on `/auth`.
- **S-2** — signed-in user sees all three sections, the email identity row, a DISABLED
  Unlink control and the `settings.lastMethodGuard` text.
- **S-3 (U-4 automated)** — wrong current password rejected with a visible alert and an
  intact session; correct current password succeeds; after sign-out the OLD password is
  rejected and the NEW one signs in.

Manual: U-1/U-2/U-3 (Google linking), and the email-change double-confirmation flow,
which needs two real mailboxes — blocked on the custom SMTP launch-gate item.

## Navigation and shared code

- Entry point: the app header renders a **Settings** link to `/settings` for signed-in
  users, immediately before Sign out (`settings.navLabel`, EN/AM). At 360px the display
  name truncates harder (`max-w-[6rem]`) and the header's existing flex-wrap row lets the
  two controls drop to a second line rather than shrink below their 44px targets.
- Relative "last used" formatting lives in `src/lib/relative-time.ts` — the single law-B2
  source of truth. Intl only, no date dependency.

## Locator note (S-3)

"Sign out other devices" collides with any unanchored `/sign out/i` probe. The spec and
the shared `expectSignedIn`/`expectSignedOut` helpers use the anchored `/^sign out$/i`;
keep new sign-out-adjacent labels in mind when writing session probes.

## Final semantics

The sign-in-methods list is the whole truth: unlinking the email identity deletes the
password (INC-024 trigger on `auth.identities`), the last method is unremovable
server-side (U-1, HTTP 422 `single_identity_not_deletable`), and the disabled Unlink
control is honesty only, never authorization. The P1-g polish sweep still owes the UI
copy warning before an email unlink (the password deletion is real and not recoverable
without re-linking or reset).

## Superseded by the P1-g truth model (2026-08-03)

The sign-in-methods list no longer derives the password from the `email` identity
row. The password is its own row, answered by `public.has_password()`, and it can
be removed directly via `public.remove_own_password()` when another door exists.
The INC-024 trigger above still stands — unlinking the email identity still kills
its password — but it is now one of two paths to a passwordless account rather
than the only one. See `docs/features/auth-password-recovery.md`.

## Passwords confirmed and typed twice (bundle 11 turn C4; D143, the operator's walk of C2, 2026-10-12)

- **Remove password** asks for the current password in its confirmation (`#remove-password-current`; "Yes, remove" stays greyed until it is filled). The password is checked on a throwaway client that persists nothing — the same check Change password uses (`verifyCurrentPassword` in src/features/auth/auth-service.ts) — before `remove_own_password` is called; a wrong password keeps the confirmation open with "That current password is not correct." Cancel clears it. The server door's own guard (another sign-in method must remain) is unchanged.
- **Change password** asks for the new password twice (`#new-password-confirm`); two that differ are refused on the form ("The passwords do not match.") and nothing is sent.
- Tests: S-3 (a mismatch refused, then the wrong current password, then the change); S-4 unchanged. A successful removal needs a second sign-in method (a Google identity), which the e2e accounts cannot hold; its check is the one Change password's S-3 proves.

## Each outcome beside its control (bundle 11 turn C8; INC-570, the operator's walk of C4, 2026-10-12)

Settings drew every refusal and confirmation once, under the page header. On a phone the Security section starts several screens below, so Change password looked like it did nothing ("doesnt do anything, doesnt give alert"), although its checks ran. Each action now answers beside its own control through `ActionMessage` (docs/features/display-primitives.md), which also brings the message into view when it appears:

- **Sign-in methods** — Unlink, Link Google's refusal and Remove password's success: under the section (`settings-message-methods`).
- **Remove password** — a refusal (a wrong password) inside its confirmation, above "Yes, remove" (`settings-message-removePassword`); the confirmation stays open.
- **Change password** — too short, the mismatch, a wrong current password and "Your password has been changed.": inside its form, above its button (`settings-message-password`).
- **Change email** — inside its form, above its button (`settings-message-email`).
- **Sign out other devices** — under its button (`settings-message-devices`).

Tests: SETM-1..SETM-4 (src/test/settings-messages.test.tsx — each outcome inside its own form or block; SETM-1 and SETM-2 failed on the base); S-3 now finds every outcome inside the Change password form and on screen (`toBeInViewport()`) on both projects.

## Turn 30 (2026-10-23, DEC-242) — the password-removal proof

**Remove password** still asks for the current password in its confirmation, and the check is still a password sign-in on a throwaway client — but that sign-in is now the PROOF the server reads: the client keeps the verifier's session alive until `remove_own_password` has answered (`currentPasswordProof` in src/features/auth/auth-service.ts returns a `release()`), and the door's `public.require_recent_password()` finds that password sign-in (another session of the same account, within 5 minutes) in `auth.mfa_amr_claims`, removes the password, deletes the proof session and writes the audit row `account.password_removed`; on success the client signs every other device out (U0k parity with Change password); on a refusal it releases the verifier. By direct REST without a fresh password sign-in the door answers 'recent sign-in required' (P0009); the call is rate-gated (`password_remove`, 5 an hour) and refused for a deactivated account. The last-method rule stands. Between M20's apply and the first Publish after it, the published client (which signed the verifier out before calling) was refused; the next Publish closes that window. Tests: e2e/auth-caller-gates.spec.ts CG-3 and CG-4.

## Account security (cursor bundle 5; DEC-435, DEC-436, DEC-439, INC-1247, INC-1258, INC-1264)

- **No screen links or unlinks a sign-in method (DEC-435).** Link Google and Unlink leave Settings with `linkGoogleIdentity` and `unlinkProviderIdentity`; the sign-in methods list is read-only, and the server has manual linking off in every project (`enable_manual_linking = false` in the CI backend's config; the hosted setting is the operator's, per project). `settings.lastMethodGuard` is no longer drawn. S-2 now names the password row; ACS-E2 asserts neither control exists.
- **The current password rides with the change (DEC-436).** `changePassword` sends `current_password` to `updateUser`; where the project requires it (`security_update_password_require_current_password`) the server judges it before anything is written. The browser's own throwaway-client proof stays beside it, so a wrong password changes nothing in a project that does not require the field yet either (ACS-U1..U4, ACS-E1).
- **A credential change says whether the other devices were signed out (DEC-435).** `changePassword`, `removeOwnPassword` and `completePasswordReset` answer `{ ok: true, othersSignedOut }` (`CredentialChangeResult`); Settings says `settings.othersStillSignedIn` beside the action and the reset page says `auth.resetOthersStillSignedIn` (`auth-reset-others-still-signed-in`) when the sign-out of the others failed, never only a console line (SETM-5..8, ARP-1, ARP-2).
- **A pending e-mail change is read from the server (INC-1258, DEC-439).** `pendingEmail()` reads `new_email` once on load and once after a change (the Settings page's one `getUser()`, a line of `session-reads-allowlist.txt`); the e-mail section says `settings.emailChangePending` (`settings-email-pending`), and a failed read says so in the section (`settings-email-pending-error`), never "nothing waits" (ACS-E3, on the temporary backend).
- **Who is signed in is the shell's one store (INC-1247).** Settings reads `useShell()`, not a second `useAuth()`; CF-SESSION-5 holds the nine callers of the shell's session to that.

## The Notifications section and the panels' own Settings pages (LS3B, INC-1658)

The notice settings are a section of a Settings page, never a block under a Notifications list. The section is its own component file (`src/features/notices/notice-settings.tsx`) and `src/routes/settings.tsx` only places it, after Security: `<NoticeSettings panel="account" quiet />`. The Seller Centre has its own Settings page, `/my-listings/settings` (`src/routes/my-listings_.settings.tsx`, a top row `ml-settings` of its menu), built of sections; its first is Notifications. The section's states and words: docs/features/notifications-core.md.

**Where each setting lives (LS3B, DEC-702).** A person's own settings live in the panel they belong to, and nothing personal lives in Admin.

- **My settings** (`/settings`; the row `ac-settings`, the account menu's item, the title, the trail and the head all say "My settings": `settings.navLabel`, `settings.title`, `head.settings.title`). Its Notifications section holds the Account panel's kinds (none today) and, while the person reads staff notices (`my_notice_prefs` answers `staff` not null), the group "Staff work": the one switch "Email for staff notices" first, then the staff kinds. Losing the staff role removes that group and nothing else. With no Account kind and `staff` null the page shows no Notifications section and no empty block, nor while the read is out; a failed read is said in the section, with Retry.
- **Seller settings** (`/my-listings/settings`; row, title and trail `settings.seller`). Its Notifications section holds the Seller Centre's kinds.
- **Admin settings** is a menu group (`ADMIN_GROUPS.settings`, docs/features/admin-shell.md) of site-wide settings alone; its first area is Notification control. There is no `/admin/settings` page.

The one rule of what each page's section holds, and where each panel's link leads, is `src/features/notices/notice-settings-rows.ts` (NSR-1 to NSR-4).

## The Telegram card (lovable-lx6 item 5)

Above the Notifications section of both Settings pages stands one card, `src/features/notices/telegram-card.tsx`, placed by the section's own component (`NoticeSettings`), so no page imports it and both pages draw it once. It has its own read (`my_telegram`, key `TELEGRAM_KEY`) and never depends on the notice settings' read: a page with no kind of notice still draws it.

- **Drawn** only while Telegram notices are open on the site with a bot set (`open` true and `bot` not null), or while the person's link stands, so a link is never left without its Disconnect. Nothing is drawn while the read is out; a failed read says "Your Telegram connection could not be read." with Retry.
- **Not linked**: "Get your notices in Telegram" and Connect Telegram, which asks `telegram_link_start` and opens the answered address once in a new tab (`noopener,noreferrer`, through `safeHref`). The address carries the link's code: it is opened and dropped, never drawn, kept in state, put in a query key or logged; the service refuses an address of any host but `https://t.me/` as malformed. The card keeps only the instant the address stops working, for "Press Start in Telegram. This link works until {time}.", and offers I pressed Start, which reads the link again. While the address is on its way the button says "Opening Telegram…" and no button of the card answers a second press.
- **Linked**: "Connected since {date}" and Disconnect behind its confirm (`telegram_unlink`). Done, the card and the notice settings read again.
- **Refusals** (`TELEGRAM_REFUSALS`, notice-refusals.ts) through the one refusal reader: `notOpen` "Telegram notices are not open yet."; the dial with when to try again; any other failure "Your Telegram connection could not be changed."
- **Each kind's Telegram cell** is the settings' own channel column, drawn from the channel's row of `my_notice_prefs` like e-mail's (name `post.who.channel.telegram`), and only while the link stands: the section reads the same `my_telegram` key and leaves the cell out otherwise.

Tests: telegram-card.test.tsx (TGC-1 to TGC-7, each for both pages), notices-service.test.ts (NSV-9 to NSV-11), telegram-refusals.test.ts (TGR-1 to TGR-3).
