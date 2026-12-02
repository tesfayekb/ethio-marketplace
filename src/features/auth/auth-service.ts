import type { EmailOtpType } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { clearSessionClocks } from "@/features/session/session-policy";
import { doorCode } from "@/lib/door-codes";
import { deadlineFetch } from "@/lib/call-deadline";
import { errorText } from "@/lib/error-text";
import { loadOnce } from "@/lib/load-once";
import { safeReturnPath } from "@/lib/return-path";
import {
  currentSession,
  forgetStoredSession,
  neverReachedTheServer,
  projectEnv,
  storedSessionKey,
} from "@/lib/supabase-door";

import { authClient, type Client } from "./auth-client";
import { failure } from "./auth-error-key";
import { reportSessionMissing } from "./session-end";
import { CLIENT_FAILED } from "./auth-result";

import type {
  AuthResult,
  CredentialChangeResult,
  Credentials,
  IdentitiesResult,
  PasswordStateResult,
  PendingEmailResult,
  VerificationResult,
} from "./types";

/** DEC-261 — supabase-js itself, for the current-password verifier only; fetched once on demand. */
const supabaseJs = loadOnce(() => import("@supabase/supabase-js"));
/** Where Supabase sends the user after they click the confirmation link. */
export function emailRedirectUrl(): string {
  return `${window.location.origin}/auth/callback`;
}

/**
 * INC-224 — WHERE THE GOOGLE DOOR COMES BACK TO, AND HOW THE RETURN TRAVELS.
 *
 * The return path rides in the OAuth `redirectTo` URL's own query string — NOT
 * in a cookie: `redirectTo` is the one value the provider hands back untouched,
 * it is validated against Supabase's allow-list as an origin, and a cookie would
 * have to survive a cross-site POST back to the callback (SameSite=Lax drops
 * exactly that). The callback re-validates the parameter with the SAME shared
 * rule before it navigates, so a tampered `return` is still only ever `/`.
 */
export function oauthRedirectUrl(returnPath?: string): string {
  const base = emailRedirectUrl();
  const safe = safeReturnPath(returnPath);
  return safe === "/" ? base : `${base}?return=${encodeURIComponent(safe)}`;
}

/**
 * DEC-010 Turnstile SEAM — structure only, no CAPTCHA today.
 *
 * Cloudflare Turnstile is enabled at launch; staging will use Cloudflare's
 * always-pass test keys. Until then this returns undefined, which Supabase
 * treats as "no captcha token supplied". No widget, no dependency, no network
 * call is introduced by this helper.
 */
export function getCaptchaToken(): string | undefined {
  return undefined;
}

/**
 * Bundle 22 turn 32 (D230) — `legalAccept`: the sign-up form's tick, sent as metadata in the signup
 * trigger's shape (M21); the trigger records only versions in force of the gate's kinds.
 */
export async function signUp(
  { email, password }: Credentials,
  legalAccept?: { versionIds: string[]; language: string },
): Promise<AuthResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: emailRedirectUrl(),
      captchaToken: getCaptchaToken(),
      ...(legalAccept
        ? {
            data: {
              legal_accept: {
                version_ids: legalAccept.versionIds,
                language: legalAccept.language,
                adult: true,
                data_consent: false,
              },
            },
          }
        : {}),
    },
  });
  if (error) return failure(error);
  return { ok: true };
}

/**
 * INC-266 / DEC-076 — THE EXPIRED PRIOR SESSION, AND THE COMMIT BEFORE THE
 * REDIRECT.
 *
 * REPRODUCTION: a tab idle ~12 h, then Sign in with correct credentials →
 * the marketplace with NO session and NO error; a second identical sign-in
 * works.
 *
 * CAUSE (the two decisive lines).
 *   1 `src/routes/auth.tsx` mount effect → `hasSessionRehydrating()`: the
 *     12-h-old persisted token is handed to `setSession`, which starts a
 *     refresh of an access token that is already expired and whose refresh
 *     token GoTrue may have retired. That request is IN FLIGHT while the
 *     operator types their password.
 *   2 `src/routes/auth.tsx` sign-in handler → `void navigate({ to: afterSignIn })`
 *     the instant the password grant resolves, with nothing establishing that
 *     the new session has been written to storage.
 *   When the stale refresh loses the race it does not merely fail: auth-js
 *   answers a retired refresh token by REMOVING the persisted session — the
 *   session it removes is the brand-new one the password grant had just
 *   written. No error is raised, because nothing failed from the form's point
 *   of view. The second attempt succeeds because the stale token is gone.
 *   The same removal, arriving on a live tab whose hourly refresh hit a
 *   retired token, is the earlier "signed out mid-session while active".
 *
 * THE RULE (DEC-076): an expired prior session is EVICTED before the
 * credentials are sent — a deliberate sign-in supersedes it, so there is no
 * stale refresh left to race — and the door reports success only once the new
 * session is COMMITTED to storage and readable. A live (unexpired) session is
 * never touched: a failed sign-in must not sign anybody out.
 */

/** The persisted token for THIS project, or null. Synchronous, no API call. */
function storedSession(): {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
} | null {
  if (typeof window === "undefined") return null;
  const key = storedSessionKey();
  if (key === null) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      access_token?: unknown;
      refresh_token?: unknown;
      expires_at?: unknown;
    } | null;
    if (typeof parsed?.access_token !== "string" || typeof parsed.refresh_token !== "string") {
      return null;
    }
    return {
      access_token: parsed.access_token,
      refresh_token: parsed.refresh_token,
      expires_at: typeof parsed.expires_at === "number" ? parsed.expires_at : undefined,
    };
  } catch {
    return null;
  }
}

/** Expired = the access token's own `expires_at` is in the past (10s of skew). */
function storedSessionIsExpired(): boolean {
  const stored = storedSession();
  if (stored === null) return false;
  if (stored.expires_at === undefined) return true;
  return stored.expires_at * 1000 <= Date.now() + 10_000;
}

/**
 * DEC-076 step 1 — drop an expired prior session locally, so no refresh of it
 * can land after the new one. `scope: "local"` only: this browser's stale
 * token is the problem, the user's other devices are not. DEC-268 (Foundations
 * turn 34b-1): when the library answers an error or throws, this device drops
 * the stored session itself (the door's forgetStoredSession), as signOut does.
 */
async function evictExpiredSession(supabase: Client): Promise<void> {
  if (!storedSessionIsExpired()) return;
  try {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) forgetStoredSession();
  } catch {
    forgetStoredSession();
  }
  clearSessionClocks();
}

/**
 * DEC-076 step 2 — the session is committed when the session read answers with
 * the access token the grant just issued. Bounded (≈3 s) and polled, because
 * the write goes through auth-js's storage lock. Turn 34c-5 (INC-933) — read
 * through the door: a read that failed is "not committed yet", and the poll goes on.
 */
async function awaitSessionCommit(accessToken: string | undefined): Promise<boolean> {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const read = await currentSession();
    const session = read.failed ? null : read.session;
    if (session && (accessToken === undefined || session.access_token === accessToken)) return true;
    await new Promise((resolve) => window.setTimeout(resolve, 50));
  }
  return false;
}

export async function signInWithPassword({ email, password }: Credentials): Promise<AuthResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  await evictExpiredSession(supabase);
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken: getCaptchaToken() },
  });
  if (error) return failure(error);
  // F4 — a sign-in that cannot be shown to hold a session is NOT a success.
  if (!(await awaitSessionCommit(data.session?.access_token))) {
    console.error("[ssr-error] /auth sign-in granted but no session committed");
    return { ok: false, errorKey: "auth.errorGeneric", emailNotConfirmed: false };
  }
  return { ok: true };
}

/**
 * Google door (P1-d). Scopes are passed explicitly so the request is
 * self-documenting even though the provider is configured server-side; they
 * stay minimal (email, profile, openid) — nothing else is ever requested.
 * The redirect target reuses the email door's helper: one source of truth.
 *
 * INC-224 — a `returnPath` the sign-in screen was given travels with it, so a
 * seller sent to sign in from the wizard lands back on the wizard.
 */
export async function signInWithGoogle(returnPath?: string): Promise<AuthResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: oauthRedirectUrl(returnPath),
      scopes: "email profile openid",
    },
  });
  if (error) return failure(error);
  return { ok: true };
}

export async function resendConfirmation(email: string): Promise<AuthResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: emailRedirectUrl(), captchaToken: getCaptchaToken() },
  });
  if (error) return failure(error);
  return { ok: true };
}

// DEC-348 (F1-1, ruling 5) — sign-out is the leaf sign-out.ts (DEC-268's law); the shell's hook
// imports the leaf, and the service re-exports it for its neighbours and tests.
export { signOut } from "./sign-out";

/**
 * Ends every OTHER session for this user; this browser stays signed in.
 * Server-side revocation — the only authority (law F3).
 */
export async function signOutOtherDevices(): Promise<AuthResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  const { error } = await supabase.auth.signOut({ scope: "others" });
  if (error) return failure(error);
  return { ok: true };
}

/**
 * Linked sign-in methods, flattened. Read-only (DEC-435): no screen links or unlinks a sign-in
 * method, and the server has manual linking off in every project (CF-AUTH-1).
 */
export async function getIdentities(): Promise<IdentitiesResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  const { data, error } = await supabase.auth.getUserIdentities();
  if (error || !data) return failure(error ?? { message: "" });
  return {
    ok: true,
    identities: data.identities.map((identity) => ({
      identityId: identity.identity_id,
      provider: identity.provider,
      lastUsedAt: identity.last_sign_in_at ?? null,
    })),
  };
}

/**
 * Ends every OTHER device's session after a credential changed (U0k session hardening (c)). The change
 * IS already made, so a failure here never turns it into a failed change: it is answered `false` and the
 * page tells the person to use "Sign out others" (DEC-435; the three sites share this one answer).
 */
async function endOtherSessions(supabase: Client): Promise<boolean> {
  const { error } = await supabase.auth.signOut({ scope: "others" });
  return error === null;
}

/**
 * Changes the password — only after a check the sign-in server makes itself (CF-AUTH-1).
 *
 * The current password travels with the change as `current_password`: where the project requires it
 * (`security_update_password_require_current_password`), the server judges it before anything is
 * written and answers `current_password_invalid` / `current_password_required`. DEC-436 keeps the
 * browser's own proof beside it: the current password is also checked on a THROWAWAY client that
 * persists nothing, so a wrong password fails there, `updateUser` is never reached and nothing changes
 * — in a project that does not yet require the field too. The throwaway client cannot disturb the
 * signed-in session in this browser. A session older than the hosted "Secure password change" window
 * answers `reauthentication_needed` (its own word, INC-1267).
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<CredentialChangeResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  const verified = await verifyCurrentPassword(supabase, currentPassword);
  if (!verified.ok) return verified;

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
    current_password: currentPassword,
  });
  if (error) return failure(error);
  return { ok: true, othersSignedOut: await endOtherSessions(supabase) };
}

/**
 * The signed-in person's current password, checked on a THROWAWAY client that
 * persists nothing (see `changePassword`, DEC-436): a wrong password answers
 * `auth.errorWrongCurrentPassword` and nothing else runs. Bundle 11 turn C4
 * (D143): Remove password asks for it too.
 */
async function verifyCurrentPassword(
  supabase: Client,
  currentPassword: string,
): Promise<AuthResult> {
  const proof = await currentPasswordProof(supabase, currentPassword);
  if (!proof.ok) return proof;
  const { error } = await proof.release();
  if (error) console.warn("[auth] password verifier release failed", error.message);
  return { ok: true };
}

async function currentPasswordProof(supabase: Client, currentPassword: string) {
  // INC-1274 — a session that is gone is the person's, not the page's: the library's missing-session
  // error (no stored session), or no user behind a session the shell still holds, ends the session
  // through the one cure and says so.
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) return failure(userError);
  if (userData.user === null) {
    reportSessionMissing();
    return { ok: false as const, errorKey: "session.expired" as const };
  }
  const email = userData.user.email;
  if (!email) return { ok: false as const, errorKey: "auth.errorGeneric" as const };

  // Turn 34c-2 — the project's address and key through the door (CF-PROJECT-1).
  const project = projectEnv();
  if (project === null) return { ok: false as const, errorKey: "auth.errorGeneric" as const };

  // DEC-261 — the second client's code arrives with the first, never on a first download.
  const { createClient } = await supabaseJs.load();
  const verifier = createClient<Database>(project.url, project.key, {
    // DEC-477 — the verifier's own client carries the deadline the shared client's fetch does.
    global: { fetch: deadlineFetch(fetch) },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
  const { error: verifyError } = await verifier.auth.signInWithPassword({
    email,
    password: currentPassword,
  });
  if (verifyError)
    return { ok: false as const, errorKey: "auth.errorWrongCurrentPassword" as const };
  return { ok: true as const, release: () => verifier.auth.signOut({ scope: "local" }) };
}

/**
 * Starts an email change. GoTrue's double confirmation is server-enforced:
 * links go to BOTH the old and the new address, and neither address changes
 * until both are opened.
 */
export async function changeEmail(newEmail: string): Promise<AuthResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  const { error } = await supabase.auth.updateUser(
    { email: newEmail },
    { emailRedirectTo: emailRedirectUrl() },
  );
  if (error) return failure(error);
  return { ok: true };
}

/**
 * The address an e-mail change is still waiting on (INC-1258, DEC-439): the server's own record
 * (`new_email`), because a change confirmed on another device is not yet in this device's session.
 * Read once on load and once after a change; a failed read is typed and said in the e-mail section,
 * never "nothing waits". The one `getUser()` of the Settings page (CF-SESSION-3's line names it).
 */
export async function pendingEmail(): Promise<PendingEmailResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  const { data, error } = await supabase.auth.getUser();
  if (error) return failure(error);
  const waiting = data.user?.new_email;
  return { ok: true, pendingEmail: typeof waiting === "string" && waiting !== "" ? waiting : null };
}

/**
 * True when a session exists for THIS browser, rehydrating from storage first
 * if the in-memory client is stale.
 *
 * iOS Safari suspends background tabs, so a tab sitting on the check-email view
 * misses the cross-tab storage event written by the confirmation tab; its
 * `getSession()` then keeps answering null from client memory even though
 * localStorage already holds a valid session. Reading the auth storage key
 * directly and calling `setSession` rehydrates this tab (INC-005 final).
 */
export async function hasSessionRehydrating(): Promise<boolean> {
  return (await sessionRehydration()) === "session";
}

/**
 * INC-914 (Foundations turn 34c) — the same read, with a client that did not load kept apart
 * from "no session": the reset screen says the page did not load (and offers a refresh) rather
 * than calling a good link dead.
 */
export async function sessionRehydration(): Promise<"session" | "none" | "unavailable"> {
  if (typeof window === "undefined") return "none";
  const supabase = await authClient();
  if (supabase === null) return "unavailable";
  try {
    return (await rehydrate(supabase)) ? "session" : "none";
  } catch (error) {
    // The client loaded; its own session read threw, or its refresh never reached the server
    // (INC-931): unread, never "no session".
    console.warn(`[auth] the session could not be read: ${errorText(error)}`);
    return "unavailable";
  }
}

async function rehydrate(supabase: Client): Promise<boolean> {
  // Turn 34c-5 (INC-933) — the session through the door: a read that failed is thrown, and
  // sessionRehydration answers "unavailable", never "no session".
  const direct = await currentSession();
  if (direct.failed) throw direct.error;
  if (direct.session) return true;

  // DEC-261 — the stored token is read under the door's key (storedSession above).
  const tokens = storedSession();
  if (tokens === null || tokens.access_token === "" || tokens.refresh_token === "") return false;

  /**
   * INC-266 / DEC-076 — AN EXPIRED TOKEN IS REFRESHED HERE, NOT HANDED TO
   * `setSession` AND LEFT TO A BACKGROUND REFRESH. `setSession` on an expired
   * access token returns before its refresh resolves, so the failure (and the
   * session REMOVAL auth-js performs on a retired refresh token) lands later —
   * on top of whatever session exists by then. The refresh is awaited instead,
   * and a stale token set is dropped here rather than allowed to race.
   */
  if (storedSessionIsExpired()) {
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: tokens.refresh_token,
    });
    // INC-931 (turn 34c-2, DEC-273) — a refresh that never reached the server (offline, a timeout)
    // proves nothing about the session: it stays stored, and the read is unknown —
    // sessionRehydration answers "unavailable". The eviction is for a refresh the server refused.
    if (error !== null && neverReachedTheServer(error)) throw error;
    if (error || !data.session) {
      await evictExpiredSession(supabase);
      return false;
    }
    return true;
  }

  await supabase.auth.setSession({
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
  });
  const after = await currentSession();
  if (after.failed) throw after.error;
  return after.session !== null;
}

/** The email-verification landing lives in its own leaf (email-verification.ts); re-exported for its neighbours. */
export { completeEmailVerification } from "./email-verification";

/* ==================================================================
 * P1-g — password as a first-class sign-in method (truth model, R2).
 *
 * INC-024 established that a password and an 'email' identity row can drift
 * apart. Rather than hide the drift, the surface RENDERS it: `hasPassword()`
 * answers "can this account be entered with a password?" independently of the
 * identity list, and `removeOwnPassword()` gives the owner the second remove
 * direction (the AFTER DELETE trigger covers the identity-unlink direction).
 * Both are SECURITY DEFINER functions scoped to auth.uid() — the server is the
 * authority (law F3); the disabled controls in the UI are honesty only.
 * ================================================================== */

/** Does the CURRENT user have a usable password? Server-answered. */
export async function hasPassword(): Promise<PasswordStateResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  const { data, error } = await supabase.rpc("has_password");
  if (error) return failure(error);
  // INC-1383: the answer is a boolean or it is a failed read — never a truthy guess.
  if (typeof data !== "boolean") {
    console.error("[client-error] has_password answered a value that is not a boolean");
    return { ok: false, errorKey: "auth.errorGeneric" };
  }
  return { ok: true, hasPassword: data };
}

/**
 * Removes the CURRENT user's password. The server refuses when no non-email
 * identity remains — the door code `lastSignInMethod` (DEC-333, F1-1; the
 * shell answers it as the error's message) — surfaced as `auth.errorLastMethod`.
 */
export async function removeOwnPassword(currentPassword: string): Promise<CredentialChangeResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  // DEC-242: keep GoTrue's password-proof session alive until the door answers.
  const verified = await currentPasswordProof(supabase, currentPassword);
  if (!verified.ok) return verified;
  let removed = false;
  try {
    const { error } = await supabase.rpc("remove_own_password");
    if (!error) {
      removed = true;
      return { ok: true, othersSignedOut: await endOtherSessions(supabase) };
    }
    if (doorCode(error).code === "lastSignInMethod")
      return { ok: false, errorKey: "auth.errorLastMethod" };
    return failure(error);
  } finally {
    if (!removed) {
      const { error } = await verified.release();
      if (error) console.warn("[auth] password verifier release failed", error.message);
    }
  }
}

/** Where Supabase sends the user after they click a password-reset link. */
export function resetRedirectUrl(): string {
  return `${window.location.origin}/auth/reset`;
}

/**
 * Requests a password-reset email.
 *
 * NEUTRAL-ALWAYS (ruling R4, B-3 enumeration guard): the caller learns nothing
 * about whether the address exists, so this resolves `ok` whatever GoTrue
 * answers. This is not a phantom success (law F4): the promise made to the user
 * is the neutral one — "if an account exists, a link is on its way" — and that
 * statement is true in every branch. Real failures are still logged for
 * operators; only the enumeration signal is withheld.
 */
export async function requestPasswordReset(email: string): Promise<AuthResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: resetRedirectUrl(),
    captchaToken: getCaptchaToken(),
  });
  if (error) {
    console.warn("[auth] password reset request did not send", error.code ?? error.message);
  }
  return { ok: true };
}

/**
 * Finishes a reset: sets the new password on the RECOVERY session that the
 * link established. Without such a session GoTrue refuses, and that refusal is
 * surfaced — never swallowed.
 */
export async function completePasswordReset(newPassword: string): Promise<CredentialChangeResult> {
  const supabase = await authClient();
  if (supabase === null) return CLIENT_FAILED;
  // Turn 34c-5 (INC-933) — the recovery session through the door: a read that failed (its
  // refresh never reached the server) is not a dead link — the person tries again.
  const read = await currentSession();
  if (read.failed) return { ok: false, errorKey: "auth.errorGeneric" };
  if (!read.session) return { ok: false, errorKey: "auth.errorResetLinkInvalid" };

  // CF-AUTH-1's one exception: a recovery session sets a password without the current one
  // (the server exempts it); every other password change goes through `changePassword`.
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return failure(error);
  // U0k session hardening (c): finishing a recovery also ends every other
  // device's session (the recovery may itself be an account takeover recovery).
  return { ok: true, othersSignedOut: await endOtherSessions(supabase) };
}
