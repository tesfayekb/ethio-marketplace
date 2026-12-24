/**
 * DEC-029 — SESSION INJECTION (lever 1).
 *
 * Signing a persona in through the real UI costs a page load, a hydration
 * wait, two hydration-stable fills, a network round trip and a redirect —
 * multiplied by every admin spec that needs a signed-in browser. For specs
 * whose SUBJECT IS NOT AUTH the same state is obtainable at node speed: ask
 * GoTrue for a session with a password grant, then hand the browser the exact
 * bytes @supabase/supabase-js would have persisted itself.
 *
 * LAW (non-negotiable): e2e/auth-*.spec.ts — sign-in, sign-up, sign-out,
 * callback, reset, google, step-up enrolment — keep the REAL UI flows. They
 * are the tests OF the door; a door proved by injection is not proved at all.
 * Those specs call the real door directly (DEC-041); no injection helper is
 * offered to them.
 *
 * DEC-048 — the pre-committed `E2E_UI_LOGIN` revert knob is DELETED. DEC-041
 * made it inert (the pool always injects; private mints and auth specs always
 * drive the real door), so it could no longer revert anything.
 *
 * ── PERSISTED-SESSION CENSUS (@supabase/supabase-js 2.110.9) ───────────────
 * Key   — `dist/index.mjs`: `sb-${baseUrl.hostname.split(".")[0]}-auth-token`,
 *         so for https://jatpuhfdjfzctjipklmk.supabase.co the localStorage key
 *         is `sb-jatpuhfdjfzctjipklmk-auth-token`.
 * Store — src/integrations/supabase/client.ts passes
 *         `brokeredPreviewStorage()`, which returns `localStorage` on any
 *         non-Lovable-preview host; 127.0.0.1 is such a host.
 * Value — auth-js `_saveSession` → `setItemAsync(storage, storageKey, session)`
 *         → `JSON.stringify(session)`. PLAIN JSON, no `base64-` envelope in
 *         this version (grepped: the prefix does not appear in auth-js dist).
 *         Shape = the GoTrue token response verbatim:
 *         { access_token, token_type, expires_in, expires_at, refresh_token,
 *           user: {...} }.
 */
import type { Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

import { errorText } from "../../src/lib/error-text";
import { deadlineFetch } from "./deadline-fetch";
import { authStorageKey, keyBeside, SUPABASE_PREFIX } from "../../src/lib/session-key";

export type PersistedSession = {
  access_token: string;
  token_type: string;
  expires_in: number;
  expires_at: number;
  refresh_token: string;
  user: Record<string, unknown>;
};

/** The backend's address, no trailing slash — the one reader of E2E_SUPABASE_URL for node calls. */
export function supabaseUrl(): string {
  const url = process.env["E2E_SUPABASE_URL"];
  if (!url) throw new Error("[e2e:session] E2E_SUPABASE_URL is not set.");
  return url.replace(/\/+$/, "");
}

/** The publishable key — the one reader of E2E_SUPABASE_PUBLISHABLE_KEY for node calls. */
export function publishableKey(): string {
  const key = process.env["E2E_SUPABASE_PUBLISHABLE_KEY"];
  if (!key) throw new Error("[e2e:session] E2E_SUPABASE_PUBLISHABLE_KEY is not set.");
  return key;
}

/**
 * The exact localStorage key supabase-js derives from the project URL — by the app's own rule
 * (src/lib/session-key.ts, turn 34c-4), so a test never looks for a session the app keeps elsewhere.
 */
export function storageKey(): string {
  const key = authStorageKey(supabaseUrl());
  if (key === null)
    throw new Error(`[e2e:session] E2E_SUPABASE_URL is not a URL: ${supabaseUrl()}`);
  return key;
}

/** A name the app keeps beside the stored session (`besideStoredSession`'s rule): `sb-<ref>-<name>`. */
export function besideSessionKey(name: string): string {
  return keyBeside(storageKey(), name);
}

/** Waits until the page's storage holds this project's session (a sign-in that persisted). */
export async function waitForStoredSession(page: Page): Promise<void> {
  await page.waitForFunction(
    (key: string) => window.localStorage.getItem(key) !== null,
    storageKey(),
    {
      timeout: 15000,
    },
  );
}

/**
 * INC-1324 — the header shows the signed-out state while the app's sign-out is still in flight
 * (app-shell.tsx flips on `signingOut` before `signOut()` clears the store), so a session written
 * into that gap is removed by the sign-out's own clearing. After a sign-out through the screen, a
 * helper that writes a session waits here until the page's stored session is gone
 * (CF-HELPERS-12). A poll in the page, never a sleep.
 */
export async function untilSignOutCleared(page: Page): Promise<void> {
  try {
    await page.waitForFunction(
      (key: string) => window.localStorage.getItem(key) === null,
      storageKey(),
      { timeout: 15000 },
    );
  } catch (error) {
    throw new Error(
      `[e2e:session] the sign-out never cleared the page's stored session within 15 s: ${errorText(error)}`,
    );
  }
}

/**
 * The names of every project's stored session in the page's storage (turn 34c-4's review, Foundations
 * turn C2) — supabase-js's session name by the app's own rule (src/lib/session-key.ts), whatever the
 * project: a sign-out's "no session" check reads that none is left, not only this project's.
 */
export async function sessionsIn(page: Page): Promise<string[]> {
  const own = storageKey();
  const sessionName = own.slice(keyBeside(own, "").length);
  return (await supabaseNamesIn(page)).filter((name) => name.endsWith(`-${sessionName}`));
}

/** The page's stored session as supabase-js keeps it, or null when it holds none. */
export async function readStoredSession(page: Page): Promise<PersistedSession | null> {
  const raw = await page.evaluate((key: string) => window.localStorage.getItem(key), storageKey());
  return raw === null ? null : (JSON.parse(raw) as PersistedSession);
}

/** Replaces the page's stored session with `edit(session)`; throws when the page holds none. */
export async function editStoredSession(
  page: Page,
  edit: (session: PersistedSession) => PersistedSession,
): Promise<void> {
  const session = await readStoredSession(page);
  if (session === null) throw new Error("[e2e:session] no persisted supabase session found");
  await page.evaluate(
    ({ key, value }: { key: string; value: string }) => window.localStorage.setItem(key, value),
    { key: storageKey(), value: JSON.stringify(edit(session)) },
  );
}

/** Removes the page's stored session; throws when the page holds none. */
export async function forgetStoredSession(page: Page): Promise<void> {
  const removed = await page.evaluate((key: string) => {
    if (window.localStorage.getItem(key) === null) return false;
    window.localStorage.removeItem(key);
    return true;
  }, storageKey());
  if (!removed) throw new Error("[e2e:session] no persisted supabase session found");
}

/** Every name supabase-js or the app keeps in the page's storage, of any project (`sb-…`). */
export async function supabaseNamesIn(page: Page): Promise<string[]> {
  return page.evaluate(
    (prefix: string) => Object.keys(window.localStorage).filter((k) => k.startsWith(prefix)),
    SUPABASE_PREFIX,
  );
}

/**
 * Per-WORKER persona cache. Each Playwright worker is its own process, so this
 * map never crosses the worker boundary — the same fixture user signing in
 * repeatedly inside one worker pays for exactly one token request.
 */
const grants = new Map<string, PersistedSession>();

function isFresh(session: PersistedSession): boolean {
  // 60s of headroom: a session that expires mid-test would force a refresh
  // round trip the app has to win before the first assertion.
  return session.expires_at * 1000 - Date.now() > 60_000;
}

/**
 * Node-side password grant against staging. Fails loudly, never half-way.
 *
 * G37 — `{ fresh: true }` skips the per-worker cache: it neither reads nor
 * stores, so a caller can mint two DISTINCT live sessions for one account
 * (CG-3/CG-4 need an older proof session beside a newer one). Default false:
 * every existing caller keeps the cached behaviour.
 */
export async function passwordGrant(
  email: string,
  password: string,
  opts: { fresh?: boolean } = {},
): Promise<PersistedSession> {
  const cacheKey = `${email}\u0000${password}`;
  const cached = grants.get(cacheKey);
  if (!opts.fresh && cached && isFresh(cached)) return cached;

  const response = await deadlineFetch(`${supabaseUrl()}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: publishableKey(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
  const body = (await response.json()) as Record<string, unknown>;
  if (!response.ok || typeof body["access_token"] !== "string") {
    throw new Error(
      `[e2e:session] password grant failed for ${email} (HTTP ${response.status}): ` +
        `${JSON.stringify(body).slice(0, 300)}`,
    );
  }
  const expiresIn = typeof body["expires_in"] === "number" ? body["expires_in"] : 3600;
  const session: PersistedSession = {
    access_token: body["access_token"],
    token_type: typeof body["token_type"] === "string" ? body["token_type"] : "bearer",
    expires_in: expiresIn,
    expires_at:
      typeof body["expires_at"] === "number"
        ? body["expires_at"]
        : Math.floor(Date.now() / 1000) + expiresIn,
    refresh_token: typeof body["refresh_token"] === "string" ? body["refresh_token"] : "",
    user: (body["user"] as Record<string, unknown>) ?? {},
  };
  if (!opts.fresh) grants.set(cacheKey, session);
  return session;
}

/**
 * The one anonymous REST helper (Foundations turn 1, D7): a door call with the
 * publishable key only, answering the raw status and parsed body so a test can
 * prove a refusal (M24's 42501) or a public answer.
 */
export async function anonRpc(
  fn: string,
  args: Record<string, unknown>,
): Promise<{ status: number; body: unknown }> {
  const response = await deadlineFetch(`${supabaseUrl()}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      apikey: publishableKey(),
      Authorization: `Bearer ${publishableKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  return { status: response.status, body: (await response.json()) as unknown };
}

/**
 * F1-1 (DEC-333) — THE ONE BEARER CLIENT: a supabase-js client that speaks with
 * one account's own access token and no browser session, for a spec that
 * drives a door directly and reads its refusal the way the app's client does
 * (`error.message` carries the door's code). The spec-local copies in
 * e2e/auth-caller-gates.spec.ts and e2e/admin-users.spec.ts fold onto this one
 * as their files are touched (K1).
 */
export function bearerClient(token: string) {
  return createClient(supabaseUrl(), publishableKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

/**
 * INC-120 — WHY THIS IS ONE-SHOT AND HINT-CLEARING.
 *
 * The first implementation re-wrote the grant bytes on EVERY navigation
 * (`addInitScript` runs before every document). Any token the app itself
 * persisted in the meantime — crucially the AAL2 access token GoTrue returns
 * from `supabase.auth.mfa.verify` (src/features/auth/mfa/mfa-service.ts:130) —
 * was silently replaced by the ORIGINAL aal1 password-grant bytes at the next
 * navigation, while the client's step-up freshness mirror
 * (`sb-<ref>-stepped-up-at`, src/features/session/session-policy.ts:93) lived
 * on in localStorage. The gate's three conditions
 * (src/features/auth/mfa/mfa-service.ts:88-94) then all read TRUE — factor
 * present, refreshed claim aal2, hint inside the window — so `useStepUp.guard`
 * (src/features/auth/mfa/use-step-up.ts:76) ran the action WITHOUT prompting,
 * and the server's stricter second condition (a `totp` amr row on the CURRENT
 * session inside the window, docs/features/step-up-auth.md:136-138) refused
 * with P0009. A UI login never diverges this way because the only writer of
 * the token is the app's own client, so the storage always holds the newest
 * session the server issued.
 *
 * Therefore: write the grant ONCE per identity and clear any stale step-up
 * hint at that moment, so an injected session starts exactly where a fresh UI
 * sign-in starts: aal1, no hint, gate prompts.
 *
 * INC-120b — WHY THE SENTINEL IS PER-USER.
 *
 * Write-once was user-blind: a sentinel keyed only on the storage key made the
 * SECOND persona's injection a no-op, so multi-persona gating tests kept
 * persona A's session and asserted persona B's permissions. The sentinel now
 * records the TARGET USER ID; a different user clears the stored session AND
 * its step-up hint (this project's names, turn 34c-4) before writing the new
 * grant once, and the same user stays a no-op.
 */
export function sessionUserId(session: PersistedSession): string {
  const id = session.user["id"];
  if (typeof id !== "string" || !id) {
    throw new Error("[e2e:session] password grant returned no user id — cannot inject.");
  }
  return id;
}

export async function injectSession(page: Page, session: PersistedSession): Promise<void> {
  await page.addInitScript(
    ({
      key,
      steppedUp,
      value,
      sentinel,
      userId,
    }: {
      key: string;
      steppedUp: string;
      value: string;
      sentinel: string;
      userId: string;
    }) => {
      try {
        if (window.localStorage.getItem(sentinel) === userId) return;
        // Switching personas: nothing of the previous identity may survive.
        window.localStorage.removeItem(key);
        window.localStorage.removeItem(steppedUp);
        window.localStorage.removeItem(sentinel);
        window.localStorage.setItem(key, value);
        window.localStorage.setItem(sentinel, userId);
      } catch {
        // A storage-denied context is a real failure, but it must surface as a
        // signed-out assertion in the caller, not as an init-script crash.
      }
    },
    {
      key: storageKey(),
      steppedUp: besideSessionKey("stepped-up-at"),
      value: JSON.stringify(session),
      sentinel: "__ethio-e2e-injected",
      userId: sessionUserId(session),
    },
  );
}

/**
 * Persona mix-ups name themselves: read the ACTIVE persisted session's user id
 * in the page and fail immediately with BOTH ids when it is not the target.
 */
export async function assertInjectedIdentity(page: Page, session: PersistedSession): Promise<void> {
  const expected = sessionUserId(session);
  const actual = await page.evaluate((key: string) => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { user?: { id?: string } };
      return parsed.user?.id ?? null;
    } catch {
      return null;
    }
  }, storageKey());
  if (actual !== expected) {
    throw new Error(
      `[e2e:session] injected identity mismatch — expected user ${expected}, page holds ${actual ?? "no session"}.`,
    );
  }
}
