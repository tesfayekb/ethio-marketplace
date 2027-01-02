# Auth — email sign-in door (P1-c)

The first door into the app: email + password sign-up, email verification, sign-in, sign-out.
Google (P1-d) and Telegram (P1-e) doors land on the same screen later.

## Files

- `src/routes/auth.tsx` — combined sign-in / create-account screen at `/auth`.
- `src/routes/auth_.callback.tsx` — post-verification landing at `/auth/callback`.
- `src/features/auth/auth-service.ts` — Supabase calls + error→translation-key mapping.
- `src/features/auth/use-auth.ts` — session hook (`user`, `loading`, actions).
- `src/features/auth/types.ts` — `AuthMode`, `Credentials`, `AuthResult`, `AuthUser`.
- `src/components/app-header.tsx` — session-aware header actions.

### Route filename note

The callback file is `auth_.callback.tsx`, not `auth.callback.tsx`. With flat routing,
`auth.callback.tsx` nests under `auth.tsx`, which is a leaf screen with no `<Outlet />` — the
result is that `/auth/callback` renders the sign-in form. The trailing underscore opts the
callback out of that nesting. Verified in the preview: `/auth/callback` now renders the callback
screen.

## Flow

1. **Sign up** — `supabase.auth.signUp({ email, password, options.emailRedirectTo })` where
   `emailRedirectTo` is `${window.location.origin}/auth/callback`, computed at call time so
   preview, published, and custom-domain origins all work. The screen then shows the
   "check your email" state with a resend button.
2. **Confirm** — the emailed link returns to `/auth/callback`, which calls
   `completeEmailVerification()` (in `auth-service.ts`). Supabase can return the session in three
   shapes, and all three are handled:
   - PKCE — `?code=...` → `exchangeCodeForSession(code)`
   - implicit — `#access_token=...&refresh_token=...&type=...` → `setSession(...)`
   - OTP link — `?token_hash=...&type=...` → `verifyOtp(...)`

   Failures arrive as `?error=`/`#error=` (with `error_code` / `error_description`).

   After processing, the callback **always re-reads `getSession()`**: if a session exists the page
   shows "Email confirmed / You're signed in" with a Continue action to `/`, regardless of which
   format the link used. The invalid/expired state (with the email field and resend action) renders
   only when no session can be established. This ordering is the INC-004 fix — previously a
   successful verification could render as "invalid or has expired" (success shown as failure).

3. **Sign in** — `signInWithPassword`; success navigates to `/`. Failures render a translated
   message. `email_not_confirmed` additionally reveals a resend button inline.
4. **Sign out** — header button calls `signOut()` then navigates to `/`.

No profile rows are created from client code — the `handle_new_user` trigger owns
`user_directory` + `profiles` (see `identity-schema.md`).

## Browser client configuration

`src/integrations/supabase/client.ts` configures the browser Supabase client with PKCE
explicitly enabled:

```ts
auth: {
  flowType: "pkce",
  detectSessionInUrl: true,
  storage: typeof window !== "undefined" ? localStorage : undefined,
  persistSession: true,
  autoRefreshToken: true,
},
```

`flowType: "pkce"` plus `detectSessionInUrl: true` means a `?code=...` confirmation link is
auto-detected and exchangeable, and the callback's `completeEmailVerification()` can safely
re-check `getSession()` to confirm success. This is the INC-004 follow-up that makes the
email-link session exchange reliable across preview, published, and custom-domain origins.

## Session exposure

`useAuth` subscribes to `supabase.auth.onAuthStateChange` and seeds from `getSession()`, so no
React provider was added to `__root.tsx`; the header and the auth screens each call the hook.
`display_name` is read from `profiles` under the owner-read RLS policy.

## Redirect-URL dependency (operator action)

Supabase Auth must list every origin the app runs on:

- **Site URL** — the published origin.
- **Redirect URLs** — `<origin>/auth/callback` for the preview origin, the published origin, and
  any custom domain.

If an origin is missing, the emailed link bounces to the Site URL instead of the callback, and the
callback shows the invalid-link state. This is configuration, not a code bug.

## Verification-required behavior

Email confirmation is required. Until the link is clicked, `signInWithPassword` fails with
`email_not_confirmed`, which maps to `auth.errorEmailNotConfirmed` and surfaces the resend action.
Resend is rate-limited by Supabase; a 429 maps to `auth.errorRateLimited` and is always shown —
never swallowed (law F4).

## Error handling

`auth-service.ts` is the only place that reads Supabase error objects. It returns
`{ ok: false, errorKey }` with a `MessageKey`; components render `t(errorKey)`. Raw messages,
codes, and status numbers never reach the DOM.

## Seams for the next doors

`/auth` renders a bordered "Or continue with" section holding two **disabled placeholder buttons**
(`auth.googleSlot`, `auth.telegramSlot`). P1-d replaces the Google slot with the Lovable OAuth
broker call; P1-e replaces the Telegram slot. Nothing else on the screen needs to move: both doors
reuse `useAuth` for the resulting session and the same `/auth/callback` landing.

## Flow correction (INC-004 fix, 2026-07-30)

The browser client uses `flowType: "implicit"`, not PKCE. An email confirmation link is
frequently opened in a different browser or in-app webview than the one that signed up, where the
PKCE `code_verifier` does not exist — so `exchangeCodeForSession` could never succeed and a
genuine confirmation rendered as "invalid or expired". Implicit returns `#access_token=&refresh_token=`
hash tokens that any browser can consume.

`completeEmailVerification()` now keeps two facts apart:

- **verification succeeded** — the account is confirmed (a clean `verifyOtp` proves this).
- **session established** — a session exists _in this browser_.

Order: read `getSession()` (detectSessionInUrl may already have consumed the hash) → `setSession`
from hash tokens → `verifyOtp` for `?token_hash=&type=` → best-effort `exchangeCodeForSession` for
legacy `?code=` links → final `getSession()` re-check.

The callback renders three outcomes:

- **confirmed** — a session exists, or `verifyOtp` succeeded.
- **noSession** — no error param and no session: the link was likely opened elsewhere. Shows
  `auth.noSessionTitle`/`auth.noSessionBody` and a "Back to sign in" action. This is never labelled
  a bad link.
- **invalid** — only when the URL carries a genuine `error`/`error_code` param AND no session.

## Check-your-email screen (BUG 2 / BUG 2b, INC-005)

The view is **URL-driven**: `/auth?view=check-email` renders the check-email screen, plain `/auth`
always renders the sign-in form. `validateSearch` on the route accepts only `view=check-email`;
anything else normalises to the sign-in form. Sign-up navigates to `/auth?view=check-email`, so the
header "Sign in" link (a plain `/auth` navigation) is no longer a no-op, and a refresh keeps the
user on the screen they were on. The in-page "Back to sign in" button navigates to `/auth`.

### Resend hardening (INC-005)

- **Throttle** — after each successful resend the button is disabled for 60 seconds and shows a
  translated countdown (`auth.resendCooldown`, `{s}` substituted in the component). At most 3
  resends per check-email visit; after that the button stays disabled and `auth.resendLimitReached`
  is shown. Supabase's server-side rate limit remains the backstop and its 429 still surfaces as
  `auth.errorRateLimited`.
- **Neutral messaging** — a successful resend renders `auth.resendNeutral` ("If your email isn't
  confirmed yet, a new link is on its way"), which never reveals whether an account exists or is
  already confirmed (no enumeration leak). The old `auth.resendSent` wording is retired from the UI.
- **Auto-advance** — while the check-email view is open, the screen subscribes to
  `supabase.auth.onAuthStateChange`; if a session appears (the user confirmed in another tab of the
  same browser) it switches to the confirmed state with a Continue-to-home action.

The temporary DEBUG panel and its console logging on `/auth/callback` have been removed; BUG 1 was
verified live.

### Resend target and URL-driven mode (D-004, BUG 2c)

- **No editable resend address (D-004)** — the check-email view has no email input. The resend
  target is only the address captured when sign-up succeeded, stored in `sessionStorage` under
  `ethio.auth.pendingEmail` (never in the URL) and displayed read-only via `auth.checkEmailSentTo`.
  If the view loads with no stored email (cold refresh or direct link), only "Back to sign in" is
  offered — no resend button and no input — so nobody can trigger confirmation mail to an arbitrary
  address. In the sign-in form, the conditional resend (shown when Supabase reports an unconfirmed
  email) still targets the address the user just typed into that form.
- **Mode lives in the URL (BUG 2c)** — plain `/auth` always renders the sign-in form;
  create-account is `/auth?view=sign-up`; `/auth?view=check-email` is unchanged. The in-form toggle
  navigates between the two search params instead of holding local mode state, so the header
  "Sign in" link always lands on the sign-in form.
- Throttle, resend limit and auto-advance behaviour are unchanged.

### Live confirmation detection (INC-005 completion, 2026-07-30)

While `/auth?view=check-email` is shown, three **local** mechanisms look for a session:

1. `supabase.auth.onAuthStateChange` (in-tab),
2. a `focus` / `visibilitychange` handler that re-reads `getSession()` when the tab regains focus,
3. a 5-second poll that runs only while the document is visible.

All three are cleaned up on unmount or when the view changes. If any finds a session, the entire
check-email UI (resend button, countdown, limit message, read-only address) is replaced by
`auth.confirmedInline` ("✓ Your email is confirmed") plus a Continue action to `/`, and the
`ethio.auth.pendingEmail` entry is cleared from `sessionStorage`.

Cross-device confirmation cannot be detected locally, and no server-side "is this email confirmed"
lookup is added — that would be an enumeration oracle. Instead the view renders a permanent
`auth.alreadyConfirmedSignIn` ("Already confirmed? Sign in") action as the **secondary** action
when a pending sign-up email exists, and `auth.backToSignIn` only when the view was loaded with no
stored email (cold load). The two "Back to sign in" and "Already confirmed? Sign in" buttons are
never shown together.

Throttle (60s), max 3 resends per visit, and the neutral resend message are unchanged for the
not-yet-confirmed path.

### iOS stale-client fix (INC-005 final, 2026-07-30)

On iOS Safari a suspended background tab misses the cross-tab storage event, so
`supabase.auth.getSession()` keeps answering `null` from client memory even though
the confirmation tab already wrote a valid session into `localStorage` — the
check-email view never flipped.

All recheck paths now go through `hasSessionRehydrating()` in `auth-service.ts`:

1. `getSession()` — if a session exists, advance to confirmed (unchanged).
2. Otherwise read the client's auth storage key (`sb-<project-ref>-auth-token`)
   straight from `localStorage`; if it holds `access_token` + `refresh_token`,
   call `setSession(...)` to rehydrate this tab and re-read `getSession()`.
3. Neither → stay in the check-email state.

A `pageshow` listener was added alongside `focus`, `visibilitychange` and the 5s
visible-poll so bfcache restores also trigger the recheck. Throttle, resend limit,
button hierarchy and the confirmed+Continue swap are unchanged; no new strings.

### Session-smart already-confirmed path (INC-005 close, 2026-07-30)

Two guarantees now do not depend on the best-effort auto-flip:

- **"Already confirmed? Sign in"** first calls `hasSessionRehydrating()`. If a session exists in
  this browser the user goes straight to `/` (the pending-email entry is cleared) — no sign-in form
  is shown to an already-signed-in user. Only when no session can be established does it navigate
  to `/auth`.
- **The sign-in view** runs the same check once on mount and redirects to `/` when a session
  already exists, whatever route the user arrived from.

The auto-flip mechanisms (auth state change, focus/visibility recheck, 5s visible poll, pageshow)
are unchanged and remain explicitly **best-effort**: iOS suspends background tabs, so no local
mechanism can be guaranteed to observe a confirmation. Cross-device confirmation still shows the
neutral, non-enumerating message by design.

### Resend throttle: cooldown-on-click (INC-017, 2026-08-02)

The 60s cooldown and the max-3-per-visit counter now engage when a resend is
**initiated**, not when it succeeds. A refused resend (429, network error, anything)
therefore cannot be retried immediately: the error alert renders as before, alongside
the now-active cooldown, so the user sees both why it failed and that they must wait.
A synchronous in-flight ref prevents a double-click from starting two cooldowns or
consuming two attempts.

Supabase enforces its own ~60s minimum between confirmation emails **per address**
(`over_email_send_rate_limit`), independent of the project's hourly email quota. The
client cooldown is set to 60s to align deliberately with that server limit, so the UI
never invites a request the server will refuse. No message text or i18n key changed.

### The expired prior session (INC-266, DEC-076, 2026-09-23)

**Reproduction.** A tab is left open ~12 h. The user opens Sign in, types correct
credentials, is redirected to the marketplace — signed OUT, with no error. A second,
identical sign-in works.

**Cause (the decisive lines).** Two things run at once.

1. `src/routes/auth.tsx:124` — the mount effect calls `hasSessionRehydrating()`, which used
   to hand the persisted 12-h-old tokens to `supabase.auth.setSession()`. That starts a
   refresh of an expired access token whose refresh token GoTrue may already have retired.
   The request is still in flight while the operator types.
2. `src/routes/auth.tsx:231` — `handleSubmit` calls `void navigate({ to: afterSignIn })`
   the instant the password grant resolves. Nothing establishes that the NEW session has
   been written to storage.

When the stale refresh loses the race it does not merely fail: `auth-js` answers a retired
refresh token by REMOVING the persisted session — and the session it removes is the
brand-new one the password grant had just written. Nothing failed from the form's point of
view, so nothing is reported. The second attempt succeeds because the stale token is gone.
The same removal arriving on a live tab whose hourly refresh met a retired token is the
earlier "signed out mid-session while active".

**DEC-076 — the rule.** A deliberate sign-in SUPERSEDES an expired prior session:

- the expired session is EVICTED before the credentials are sent, so no stale refresh is
  left to race (`evictExpiredSession()` = `signOut({ scope: "local" })` + `clearSessionClocks()`);
- a LIVE (unexpired) session is never touched — a failed sign-in must not sign anybody out;
- the door reports success only once the new session is COMMITTED to storage and readable
  (`awaitSessionCommit()` polls `getSession()` for ≈3 s); a grant that never commits is a
  failure with `auth.errorGeneric` and one `[ssr-error]` line (F4), never a silent redirect;
- `hasSessionRehydrating()` REFRESHES an expired token instead of handing it to
  `setSession()`, and evicts when the refresh is refused.

All four live in `src/features/auth/auth-service.ts` (`storedSession`,
`storedSessionIsExpired`, `evictExpiredSession`, `awaitSessionCommit`). The session-ref =
JWT `session_id` rule (INC-223) is untouched; eviction clears that session's clocks with it.

**Proof.** `e2e/auth-signin-errors.spec.ts` B-5: a scratch user's real grant is retired
server-side (`admin.signOut(access_token, "global")`), planted with `expires_at` twelve
hours in the past, and ONE sign-in through the real door must land signed in (DEC-041).

## Bundle 16 turn S2 — throwaway mail domains refused at sign-up (D185)

- **The list:** `public.blocked_email_domains` (no client role reads or writes it), seeded with the 9,892 domains of the public disposable-email-domains block list (CC0; read 2026-10-15). Staff add one with a row (a `note` says why); a listed domain covers its subdomains.
- **The hook:** `public.hook_before_user_created(event jsonb)`, Supabase Auth's "Before User Created" hook, runs before any account is made — the sign-up form, a direct call to the auth API, Google included. An e-mail whose domain or a parent of it is listed is refused with HTTP 403 and the message `disposableEmail: …`; every other account, and one without an e-mail, passes. Only `supabase_auth_admin` may execute it.
- **Switched on by the operator, once per project** (ethio-prod and ethio-staging): Supabase dashboard › Authentication › Hooks › "Before User Created" › Postgres › schema `public`, function `hook_before_user_created` › Enable. Until it is on, the function exists and nothing is refused.
- **The words:** the sign-up form reads the refusal as `auth.errorDisposableEmail` ("This email service gives out throwaway addresses. Please sign up with an email address you keep."), before the generic invalid-address check (`toErrorKey`).
- The test addresses (`@ethio-e2e.invalid`) are not listed (the migration's proof checks it).

## A banned detail is refused at sign-up (cursor-s2f1)

The same hook answers HTTP 403 `signupRefused` for an e-mail, a phone or a Google identity on the ban
list (`ban_mark_hit`), before the domain check, and creates nothing; the answer never says which
detail matched. Triggers on the Auth tables refuse the same details when an identity is linked to an
account, or an address or phone is changed on one. A banned account's own sign-in and refresh are
refused by the Auth service (`account-actions.md`). The sign-up form has no words of its own for
`signupRefused` yet (lane LS2F1's).

## The sign-up tick and the mail word (bundle 22 turn 32; INC-822)

The sign-up form carries the agree-to-document tick (AgreeToDocument); Create account is drawn closed until ticked, and the tick is recorded as the acceptance by the signup trigger (see docs/features/legal.md, Turn 32). When the auth server fails to send the confirmation e-mail, the form shows `auth.errorMailSend` ("We couldn't send the confirmation email. Try again in a minute, or use another email address.") instead of the generic word: the auth server (GoTrue) answers "Error sending confirmation email" (internal/api/mail.go :346/:350/:354), "Error sending recovery email" (:424/:429/:433) and "Error sending magic link email" (:509/:513/:517); the not-authorised refusal reads `Email address %q cannot be used as it is not authorized` (:775). The mail branch in auth-error-key.ts sits before the general e-mail check so the not-authorised message, which contains "Email address", does not map to the invalid-email word.

## The six security notices (cursor bundle 5; DEC-437)

The auth service sends a notice when a password or e-mail changes, an identity is linked or unlinked, or a second factor is enrolled or removed. The repository holds the text: `supabase/templates/{password_changed,email_changed,identity_linked,identity_unlinked,mfa_factor_enrolled,mfa_factor_unenrolled}.html` (static) and their subjects in `supabase/templates/subjects.json`. CI's temporary backend turns each on (`[auth.email.notification.<kind>]` in `scripts/ci/local-backend-config.toml`, its `content_path` copied by `prepare-local-backend.sh`), and CF-BCFG-1 (`scripts/ci/backend-config.test.ts`) holds the config's section list; the hosted projects' toggles, subjects and templates are the operator's settings. A notice that fails to send never fails the request, and notices share the auth service's `email_sent` limiter. ACS-E4 reads the password-changed notice from the temporary backend's mail sink (`e2e/helpers/mail-sink.ts`); hosted staging has no sink.

## Every sign-in mail (cursor bundle 6; INC-1276)

The three action e-mails the app sends — sign-up confirmation, password reset and e-mail change — are repository files too, in the notices' form (`<div lang="en">…</div><hr /><div lang="am">…</div>`): `supabase/templates/{confirmation,recovery,email_change}.html`, with their subjects in `subjects.json` (`confirmation`, `recovery`, `email_change`). Each holds the provider's one link, `{{ .ConfirmationURL }}`, once in EACH language half (twice in all) and no other link; a notice holds none. CI's temporary backend reads them through `[auth.email.template.<kind>]` tables in `scripts/ci/local-backend-config.toml`: an action template's `content_path` is `supabase/templates/<kind>.html`, resolved by the CLI against the folder above `supabase/` (unlike a notice's), and the table has no `enabled` switch, so `backend-config.py`'s `images` variant drops the three tables (CF-BCFG-3). The e-mail change goes to both addresses (`double_confirm_changes`), each with its own link. `invite`, `magic_link` and `reauthentication` are not sent by the app and stay at the hosted defaults. CF-TPL-1 (`scripts/conformance/auth-templates.test.ts`) holds every html, subject and table in step; the hosted projects' templates and subjects are the operator's settings (the report's §12 lists each).
