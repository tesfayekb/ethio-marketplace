import { LoadingState } from "@/components/ui/loading-state";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";
import { CutText } from "@/components/ui/cut-text";
import { PasswordInput } from "@/components/ui/password-input";
import { Picture } from "@/components/ui/picture";
import { passwordPairProblem } from "@/features/auth/password-pair";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent } from "react";

import { controlClass } from "@/components/forms/control-class";
import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { ContentGrid } from "@/components/layout/content-grid";
import { useShell } from "@/components/shell-context";
import { FailureNotice } from "@/components/shell/failure-notice";
import { ActionMessage } from "@/components/ui/action-message";
import { PageHeader } from "@/components/layout/page-header";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { Switch } from "@/components/ui/switch";
import { canTapTick, setTapTick, subscribeTapTick, tapTickSnapshot } from "@/lib/press";
import {
  changeEmail,
  changePassword,
  getIdentities,
  hasPassword,
  pendingEmail,
  removeOwnPassword,
  signOutOtherDevices,
} from "@/features/auth/auth-service";
import { useMfa } from "@/features/auth/mfa/use-mfa";
import type { IdentitySummary } from "@/features/auth/types";
import { requireSignedIn } from "@/lib/signed-in-route";
import type { DoorFamily } from "@/lib/door-family";
import type { Refusal } from "@/lib/refusal";
import { SIGN_OUT_LANDING } from "@/lib/sign-out-landing";
import { currentSession, getSupabase } from "@/lib/supabase-door";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";
import { useI18n } from "@/i18n";
import { relativeTime } from "@/lib/relative-time";
import type { MessageKey } from "@/i18n";
import { dateFormatter } from "@/lib/format";

/** Mirrors the server's password rule; the server remains the authority. */
const MIN_PASSWORD_LENGTH = 8;

/** Shared shape of every settings action result (see law F4). */
type ActionOutcome = {
  ok: boolean;
  errorKey?: MessageKey;
  /** A credential change that ended the other devices' sessions says whether it did (DEC-435). */
  othersSignedOut?: boolean;
};

/** An action the surface can run; call-signature form keeps the scanner quiet. */
type SettingsAction = { (): Promise<ActionOutcome> };

/**
 * Bundle 11 turn C8 (INC-570) — WHERE AN OUTCOME IS SHOWN. Each action's refusal
 * or confirmation is drawn beside the control that produced it (never once under
 * the page header, screens above the form on a phone): the sign-in methods'
 * actions under that section, Remove password's refusal inside its confirmation,
 * and each form under its own button.
 */
type MessageSlot = "methods" | "removePassword" | "password" | "email" | "devices";
type SlotMessage = { slot: MessageSlot; tone: "error" | "done"; key: MessageKey };

export const Route = createFileRoute("/settings")({
  // INC-923 (Foundations turn 34b-1) — a signed-in screen's door-step, as /account's: a signed-out
  // visitor goes to sign in and comes back here, before the screen draws (INC-852).
  ssr: false,
  beforeLoad: async () => {
    await requireSignedIn("/settings");
  },
  head: () => ({
    meta: [
      ...pageHead(
        "head.site.pattern.title",
        "head.settings.description",
        "head.settings.title",
        null,
        "Account settings — ethio.com",
        "Manage your ethio.com sign-in methods and security.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  component: SettingsScreen,
});

/** L11 (DEC-339) — a blank required answer's words, under its own field (the shared gate). */
const SETTINGS_FORM_REFUSALS = {
  words: { required: "post.refusal.required" },
} as const satisfies DoorFamily<{ doors: never; also: { required: "formGate" } }>;

function markOf(marks: readonly Refusal[], field: string): Refusal | null {
  return marks.find((mark) => mark.field === field) ?? null;
}

const primaryButtonClass =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md bg-primary px-4 text-sm " +
  "font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60";

/** Bundle 11 C2 — a destructive act is red: the act in a list (or opening its confirmation), then its confirmation. */
const dangerOutlineClass =
  "min-h-11 rounded-md border border-destructive/50 px-3 text-sm font-medium text-destructive " +
  "hover:bg-destructive/10 disabled:opacity-60";
const dangerButtonClass =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md bg-destructive px-4 text-sm " +
  "font-medium text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:opacity-60";

const secondaryButtonClass =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md border border-input px-4 " +
  "text-sm font-medium text-foreground hover:bg-accent disabled:opacity-60";

function providerLabelKey(provider: string): MessageKey {
  return provider === "google" ? "settings.providerGoogle" : "settings.providerEmail";
}

/**
 * P-1c turn (b) (D315) — the page's Guide: identity, sign-in methods, the
 * second factor, security and this device, in reading order; texts under
 * `settings.guide.*` in the guide layer; next: the account overview.
 */
const GUIDE: BlockGuideSpec = { prefix: "settings", next: { to: "/account" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "identity" },
  { key: "methods" },
  { key: "mfa" },
  { key: "security" },
  { key: "device" },
];

function SettingsScreen() {
  const { t, language, star, publicLanguages } = useI18n();
  const navigate = useNavigate();
  // INC-1247 — who is signed in comes from the shell's one session store, never a second subscription.
  const { user, authLoading } = useShell();

  const [checkingSession, setCheckingSession] = useState(true);
  const [memberSince, setMemberSince] = useState<string | null>(null);
  /** U1d — own account status, for the deactivation banner (U1a leftover). */
  const [accountDeactivated, setAccountDeactivated] = useState(false);
  /** INC-1302 — a failed status read is drawn by the failure notice (its Retry reads again), never taken for active. */
  const [statusFailure, setStatusFailure] = useState<{ error: unknown } | null>(null);
  const [statusTry, setStatusTry] = useState(0);
  const [identities, setIdentities] = useState<IdentitySummary[] | null>(null);
  const [identitiesErrorKey, setIdentitiesErrorKey] = useState<MessageKey | null>(null);
  /** INC-1258 — the address an e-mail change still waits on, read from the server's own record. */
  const [pendingAddress, setPendingAddress] = useState<string | null>(null);
  const [pendingErrorKey, setPendingErrorKey] = useState<MessageKey | null>(null);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<SlotMessage | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [confirmingSignOutOthers, setConfirmingSignOutOthers] = useState(false);
  // P1-g truth model (R2): the password is its own sign-in method, reported by
  // the server, independent of whether an 'email' identity row exists.
  const [passwordPresent, setPasswordPresent] = useState<boolean | null>(null);
  const [passwordStateErrorKey, setPasswordStateErrorKey] = useState<MessageKey | null>(null);
  const [confirmingRemovePassword, setConfirmingRemovePassword] = useState(false);
  /** Bundle 11 turn C4 (D143) — Remove password asks for the password; a new one is typed twice. */
  const [removePasswordCurrent, setRemovePasswordCurrent] = useState("");
  const [newPasswordAgain, setNewPasswordAgain] = useState("");

  /** U1f — two-factor authentication (TOTP), the step-up enrollment surface. */
  const mfa = useMfa();
  const [enrollCode, setEnrollCode] = useState("");
  const [removeCode, setRemoveCode] = useState("");
  const [removingFactorId, setRemovingFactorId] = useState<string | null>(null);
  /** L11 — one gate per form: Change password, Change email. */
  const passwordGate = useFormGate();
  const emailGate = useFormGate();

  /**
   * U0j (INC-072) — LIVE guard. useAuth subscribes to onAuthStateChange, so
   * any signed-out transition (this tab, another tab, expiry) empties the
   * gated surface immediately and lands on the marketplace.
   */
  useEffect(() => {
    if (authLoading || user !== null) return;
    void navigate({ to: SIGN_OUT_LANDING, replace: true });
  }, [authLoading, user, navigate]);

  /**
   * INC-078 — AUTH-DERIVED READS ARE OWNED BY THE AUTH TRANSITION.
   *
   * The old bootstrap ran ONCE (deps: [navigate]) and, after its awaits, sent
   * ANY session-less outcome to /auth. U1d added two more awaits in front of
   * that branch (getUser + the profiles banner read), widening the window
   * enough that a desktop sign-out started on /settings resolved the tail of
   * this effect AFTER the session was gone: the page navigated to /auth while
   * the shell's hard reset was replace-navigating to "/", and the sign-out
   * assertions (SO-2/SO-4) saw the wrong destination.
   *
   * The law: every auth-derived read is keyed to the auth state and is
   * cancelled by an auth transition; post-sign-out routing belongs to the
   * shell's hard reset alone, never to a page bootstrap.
   *
   * INC-923 (Foundations turn 34b-1) — nor the sign-in: a signed-out visitor never reaches this
   * screen (the route's door-step is requireSignedIn). This screen's own send to /auth raced the
   * live guard's "/" above, and lost whenever the sign-in code's download was slow.
   */
  useEffect(() => {
    if (authLoading) return;
    let active = true;
    void (async () => {
      if (user === null) return;
      // INC-915 — a failed download leaves member-since unknown and ends the session check;
      // INC-911 — it is reported to the shell's one notice, which offers to refresh the page.
      let supabase: Awaited<ReturnType<typeof getSupabase>>;
      try {
        supabase = await getSupabase();
      } catch (error) {
        reportOnDemandFailure("the account's code", error);
        if (active) setCheckingSession(false);
        return;
      }
      // Turn 34c-5 (INC-933) — member since from the door's session read (local), not a server
      // round trip (`auth.getUser()` was one); a read that failed leaves it unknown (not shown).
      const read = await currentSession();
      if (!active || user === null) return;
      setMemberSince(read.failed ? null : (read.session?.user.created_at ?? null));
      const profile = await supabase
        .from("profiles")
        .select("account_status")
        .eq("user_id", user.id)
        .maybeSingle();
      if (!active) return;
      // INC-1264 / INC-1302 — a failed read is named, never an account taken for active: the person
      // stays signed in and the screen draws the failure notice, whose Retry reads it again.
      setStatusFailure(profile.error ? { error: profile.error } : null);
      setAccountDeactivated(profile.data?.account_status === "deactivated");
      setCheckingSession(false);
    })();
    return () => {
      active = false;
    };
  }, [authLoading, user, statusTry]);

  const loadIdentities = useCallback(async () => {
    const result = await getIdentities();
    if (!result.ok) {
      setIdentities([]);
      setIdentitiesErrorKey("settings.methodsError");
      return;
    }
    setIdentitiesErrorKey(null);
    setIdentities(result.identities);
  }, []);

  /** DEC-439 — the one server read of the page: once on load, once after an e-mail change. */
  const loadPendingEmail = useCallback(async () => {
    const result = await pendingEmail();
    if (!result.ok) {
      setPendingAddress(null);
      setPendingErrorKey(result.errorKey);
      return;
    }
    setPendingErrorKey(null);
    setPendingAddress(result.pendingEmail);
  }, []);

  const loadPasswordState = useCallback(async () => {
    const result = await hasPassword();
    if (!result.ok) {
      setPasswordPresent(null);
      setPasswordStateErrorKey("settings.passwordStateError");
      return;
    }
    setPasswordStateErrorKey(null);
    setPasswordPresent(result.hasPassword);
  }, []);

  useEffect(() => {
    if (checkingSession) return;
    void loadIdentities();
    void loadPasswordState();
    void loadPendingEmail();
  }, [checkingSession, loadIdentities, loadPasswordState, loadPendingEmail]);

  function reset() {
    setMessage(null);
  }

  function refuse(slot: MessageSlot, key: MessageKey) {
    setMessage({ slot, tone: "error", key });
  }

  /**
   * INC-017 precedent: busy engages on INITIATION, before the request leaves.
   * INC-570: a refusal is shown in `slot`; the confirmation in `doneSlot` (a
   * confirmation that closes as it succeeds answers in the section around it).
   */
  async function run(
    action: SettingsAction,
    done: MessageKey,
    slot: MessageSlot,
    doneSlot: MessageSlot = slot,
  ) {
    if (busy) return false;
    reset();
    setBusy(true);
    const result = await action();
    setBusy(false);
    if (!result.ok) {
      refuse(slot, result.errorKey ?? "auth.errorGeneric");
      return false;
    }
    // DEC-435 — the change is made but the other devices were not signed out: said beside the action
    // that fixes it, never only a console line.
    if (result.othersSignedOut === false) {
      setMessage({ slot: doneSlot, tone: "error", key: "settings.othersStillSignedIn" });
      return true;
    }
    setMessage({ slot: doneSlot, tone: "done", key: done });
    return true;
  }

  /** INC-570 — the outcome drawn beside its own control; nothing when it belongs elsewhere. */
  function messageAt(slot: MessageSlot, className?: string) {
    const here = message !== null && message.slot === slot ? message : null;
    return (
      <ActionMessage
        testid={`settings-message-${slot}`}
        tone={here?.tone ?? "done"}
        text={here === null ? null : t(here.key)}
        className={className}
      />
    );
  }

  /**
   * P1-g (R2/R3): the second remove direction. The server refuses unless a
   * non-email identity remains; the disabled control below is honesty only.
   */
  async function handleRemovePassword() {
    const ok = await run(
      () => removeOwnPassword(removePasswordCurrent),
      "settings.passwordRemoved",
      "removePassword",
      "methods",
    );
    // A wrong password keeps the confirmation open, its message beside it.
    if (!ok) return;
    setConfirmingRemovePassword(false);
    setRemovePasswordCurrent("");
    await loadPasswordState();
    await loadIdentities();
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!passwordGate.try()) return;
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      refuse("password", "auth.errorPasswordTooShort");
      return;
    }
    const mismatch = passwordPairProblem(newPassword, newPasswordAgain);
    if (mismatch !== null) {
      refuse("password", mismatch);
      return;
    }
    const ok = await run(
      () => changePassword(currentPassword, newPassword),
      "settings.passwordChanged",
      "password",
    );
    if (ok) {
      setCurrentPassword("");
      setNewPassword("");
      setNewPasswordAgain("");
    }
  }

  async function handleChangeEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = newEmail.trim();
    if (!emailGate.try()) return;
    const ok = await run(() => changeEmail(address), "settings.emailChangeSent", "email");
    if (ok) {
      setNewEmail("");
      await loadPendingEmail();
    }
  }

  async function handleSignOutOthers() {
    setConfirmingSignOutOthers(false);
    await run(() => signOutOtherDevices(), "settings.signOutOthersDone", "devices");
  }

  if (checkingSession) {
    return (
      <PageShell as="main" width="wide">
        <p className="text-sm text-muted-foreground">{t("auth.checking")}</p>
      </PageShell>
    );
  }

  // The password is a door in its own right ONLY when no email identity backs
  // it — an email identity's door IS its password (INC-024 ties them together).
  const hasFallbackIdentity = (identities ?? []).some((i) => i.provider !== "email");
  // Mirrors public.remove_own_password()'s guard. The server is the authority.
  const canRemovePassword = passwordPresent === true && hasFallbackIdentity;

  return (
    <PageShell as="main" width="wide" data-testid="settings-page-shell">
      <PageHeader
        title={t("settings.title")}
        guide={<PageGuide spec={GUIDE} title={t("settings.title")} parts={GUIDE_PARTS} />}
      />

      {statusFailure !== null ? (
        <Section className="mt-4" testid="account-status-failure">
          <FailureNotice
            error={statusFailure.error}
            testid="account-status-error"
            size="line"
            onRetry={() => setStatusTry((n) => n + 1)}
          />
        </Section>
      ) : null}

      {accountDeactivated ? (
        <Section className="mt-4 border-destructive" testid="account-deactivated-banner">
          <p role="alert" className="text-sm font-medium text-destructive">
            {t("account.deactivatedBanner")}
          </p>
        </Section>
      ) : null}

      <ContentGrid className="mt-6">
        {/* Section 1 — identity (read-only; editing waits for the REQ-021 gateway) */}
        <Section aria-labelledby="settings-identity">
          <h2 id="settings-identity" className="text-base font-semibold text-foreground">
            {t("settings.identity")}
          </h2>
          <dl className="mt-3 grid grid-cols-1 gap-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{t("settings.displayName")}</dt>
              <dd className="text-foreground">
                <CutText text={user?.displayName ?? "—"} />
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{t("settings.email")}</dt>
              <dd className="text-foreground">
                <CutText text={user?.email ?? "—"} />
              </dd>
            </div>
            {/* U4h — the DEVICE ★, shown here as a READ-OUT: the star is chosen in
              the language switcher (one affordance, C-laws), and this row only
              tells the operator which device default is currently in force. */}
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{t("settings.deviceLanguage")}</dt>
              <dd className="text-foreground" data-testid="settings-device-language">
                <CutText
                  text={
                    star
                      ? (publicLanguages.find((row) => row.code === star)?.name_native ?? star)
                      : t("settings.deviceLanguageNone")
                  }
                />
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{t("settings.memberSince")}</dt>
              <dd className="text-foreground">
                {memberSince ? dateFormatter("day", language).format(new Date(memberSince)) : "—"}
              </dd>
            </div>
          </dl>
        </Section>

        {/* Section 2 — sign-in methods */}
        <Section aria-labelledby="settings-methods">
          <h2 id="settings-methods" className="text-base font-semibold text-foreground">
            {t("settings.methods")}
          </h2>

          {identitiesErrorKey ? (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {t(identitiesErrorKey)}
            </p>
          ) : null}

          {identities === null ? (
            <LoadingState
              label={t("common.loading")}
              className="mt-3 text-sm text-muted-foreground"
            />
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {identities.map((identity) => (
                <li
                  key={identity.identityId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-foreground">
                      {t(providerLabelKey(identity.provider))}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {identity.lastUsedAt
                        ? t("settings.lastUsed").replace(
                            "{when}",
                            relativeTime(identity.lastUsedAt, language),
                          )
                        : t("settings.lastUsedNever")}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* P1-g TRUTH MODEL (R2): the password row. It renders whatever the
            server says — a password with no email identity is shown here
            rather than hidden, which is exactly the INC-024 ghost shape. */}
          {passwordStateErrorKey ? (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {t(passwordStateErrorKey)}
            </p>
          ) : null}

          {passwordPresent === null && !passwordStateErrorKey ? (
            <LoadingState
              label={t("common.loading")}
              className="mt-3 text-sm text-muted-foreground"
            />
          ) : null}

          {passwordPresent !== null ? (
            <div
              data-testid="password-method"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3"
            >
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">
                  {t("settings.passwordMethod")}
                </span>
                <span className="text-xs text-muted-foreground">
                  {passwordPresent
                    ? t("settings.passwordMethodPresent")
                    : t("settings.passwordMethodAbsent")}
                </span>
              </div>
              {passwordPresent ? (
                <Button
                  variant="ghost"
                  size="default"
                  type="button"
                  onClick={() => {
                    reset();
                    setConfirmingRemovePassword(true);
                  }}
                  disabled={busy || !canRemovePassword}
                  title={canRemovePassword ? undefined : t("settings.lastMethodGuard")}
                  className={cn(
                    "inline-block items-stretch justify-normal gap-0 whitespace-normal h-auto py-0 hover:text-destructive",
                    dangerOutlineClass,
                  )}
                >
                  {t("settings.removePassword")}
                </Button>
              ) : null}
            </div>
          ) : null}

          {passwordPresent === false ? (
            <p className="mt-2 text-xs text-muted-foreground">{t("settings.setPasswordHint")}</p>
          ) : null}

          {confirmingRemovePassword ? (
            <div
              data-testid="remove-password-confirmation"
              className="mt-3 flex flex-col gap-3 rounded-md border border-border p-3"
            >
              <p className="text-sm text-foreground">{t("settings.removePasswordConfirm")}</p>
              <Field
                id="remove-password-current"
                field="password"
                label={t("settings.removePasswordAsk")}
                required
                marked={false}
                refusal={null}
              >
                {(control) => (
                  <PasswordInput
                    {...control}
                    type="password"
                    autoComplete="current-password"
                    required
                    value={removePasswordCurrent}
                    onChange={(e) => setRemovePasswordCurrent(e.target.value)}
                    className={controlClass(false)}
                  />
                )}
              </Field>
              {messageAt("removePassword")}
              <Button
                variant="ghost"
                size="default"
                type="button"
                onClick={() => void handleRemovePassword()}
                disabled={busy || removePasswordCurrent === ""}
                className={cn(
                  "gap-0 whitespace-normal h-auto py-0 hover:text-destructive-foreground",
                  dangerButtonClass,
                )}
              >
                {busy ? t("auth.working") : t("settings.removePasswordConfirmYes")}
              </Button>
              <Button
                variant="ghost"
                size="default"
                type="button"
                onClick={() => {
                  setConfirmingRemovePassword(false);
                  setRemovePasswordCurrent("");
                }}
                disabled={busy}
                className={cn(
                  "gap-0 whitespace-normal h-auto py-0 hover:text-foreground",
                  secondaryButtonClass,
                )}
              >
                {t("settings.cancel")}
              </Button>
            </div>
          ) : null}

          {messageAt("methods", "mt-3")}
        </Section>

        {/* Section 3 — two-factor authentication (U1f) */}
        <Section aria-labelledby="settings-mfa" testid="settings-mfa">
          <h2 id="settings-mfa" className="text-base font-semibold text-foreground">
            {t("mfa.title")}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("mfa.description")}</p>

          {mfa.errorKey ? (
            <p role="alert" data-testid="mfa-error" className="mt-3 text-sm text-destructive">
              {t(mfa.errorKey)}
            </p>
          ) : null}
          {mfa.successKey ? (
            <p
              role="status"
              data-testid="mfa-success"
              className="mt-3 text-sm text-muted-foreground"
            >
              {t(mfa.successKey)}
            </p>
          ) : null}

          {mfa.factors === null ? (
            mfa.readFailed ? null : (
              <LoadingState
                label={t("common.loading")}
                className="mt-3 text-sm text-muted-foreground"
              />
            )
          ) : (
            <p data-testid="mfa-status" className="mt-3 text-sm font-medium text-foreground">
              {mfa.factors.length > 0 ? t("mfa.statusOn") : t("mfa.statusOff")}
            </p>
          )}

          {/* U1f-4: with no factor left, sensitive actions cannot be stepped up. */}
          {mfa.factors !== null && mfa.factors.length === 0 ? (
            <p data-testid="mfa-off-warning" className="mt-2 text-sm text-muted-foreground">
              {t("mfa.stepUpNoFactorBody")}
            </p>
          ) : null}

          {(mfa.factors ?? []).map((factor) => (
            <div
              key={factor.id}
              data-testid={`mfa-factor-${factor.id}`}
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3"
            >
              <div className="flex min-w-0 flex-col">
                <span className="text-sm font-medium text-foreground">
                  {factor.friendlyName ?? t("mfa.factorName")}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t("mfa.addedOn").replace("{when}", relativeTime(factor.createdAt, language))}
                </span>
              </div>
              <Button
                variant="ghost"
                size="default"
                type="button"
                data-testid="mfa-remove"
                onClick={() => {
                  setRemoveCode("");
                  setRemovingFactorId(factor.id);
                }}
                disabled={mfa.busy}
                className={cn(
                  "inline-block items-stretch justify-normal gap-0 whitespace-normal h-auto py-0 hover:text-destructive",
                  dangerOutlineClass,
                )}
              >
                {t("mfa.remove")}
              </Button>
            </div>
          ))}

          {/* MF-5 — removal re-verifies with a live code before the factor goes. */}
          {removingFactorId ? (
            <div className="mt-3 flex flex-col gap-3 rounded-md border border-border p-3">
              <p className="text-sm text-foreground">{t("mfa.removeConfirm")}</p>
              <Field
                id="mfa-remove-code"
                field="code"
                label={t("mfa.codeLabel")}
                required
                marked={false}
                refusal={null}
              >
                {(control) => (
                  <input
                    {...control}
                    data-testid="mfa-remove-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder={t("mfa.codePlaceholder")}
                    value={removeCode}
                    onChange={(e) => setRemoveCode(e.target.value)}
                    className={controlClass(false)}
                  />
                )}
              </Field>
              <Button
                variant="ghost"
                size="default"
                type="button"
                data-testid="mfa-remove-confirm"
                disabled={mfa.busy || removeCode.trim() === ""}
                onClick={() => {
                  void mfa.removeFactor(removingFactorId, removeCode).then((ok) => {
                    if (ok) {
                      setRemovingFactorId(null);
                      setRemoveCode("");
                    }
                  });
                }}
                className={cn(
                  "gap-0 whitespace-normal h-auto py-0 hover:text-destructive-foreground",
                  dangerButtonClass,
                )}
              >
                {mfa.busy ? t("auth.working") : t("mfa.removeConfirmYes")}
              </Button>
              <Button
                variant="ghost"
                size="default"
                type="button"
                onClick={() => setRemovingFactorId(null)}
                disabled={mfa.busy}
                className={cn(
                  "gap-0 whitespace-normal h-auto py-0 hover:text-foreground",
                  secondaryButtonClass,
                )}
              >
                {t("settings.cancel")}
              </Button>
            </div>
          ) : null}

          {/* INC-1147 class 2 — a setup the provider holds half-done (another tab, a reload) cannot be
              continued: the card says so and offers Start again, which clears it before it begins. */}
          {mfa.pending === null &&
          mfa.factors !== null &&
          mfa.factors.length === 0 &&
          mfa.unfinished ? (
            <div data-testid="mfa-unfinished" className="mt-4 flex flex-col gap-3">
              <p role="status" className="text-sm text-foreground">
                {t("mfa.setupInProgress")}
              </p>
              <Button
                variant="ghost"
                size="default"
                type="button"
                data-testid="mfa-start-again"
                disabled={mfa.busy}
                onClick={() => void mfa.startEnrollment(t("mfa.factorName"))}
                className={cn(
                  "gap-0 whitespace-normal h-auto py-0 hover:text-primary-foreground",
                  primaryButtonClass,
                )}
              >
                {mfa.busy ? t("auth.working") : t("mfa.startAgain")}
              </Button>
            </div>
          ) : null}

          {mfa.pending === null &&
          mfa.factors !== null &&
          mfa.factors.length === 0 &&
          !mfa.unfinished ? (
            <Button
              variant="ghost"
              size="default"
              type="button"
              data-testid="mfa-enroll"
              disabled={mfa.busy}
              onClick={() => void mfa.startEnrollment(t("mfa.factorName"))}
              className={cn(
                "gap-0 whitespace-normal h-auto py-0 hover:text-primary-foreground",
                `${primaryButtonClass} mt-4`,
              )}
            >
              {mfa.busy ? t("auth.working") : t("mfa.enroll")}
            </Button>
          ) : null}

          {mfa.pending ? (
            <div data-testid="mfa-enroll-panel" className="mt-4 flex flex-col gap-3">
              <p className="text-sm text-foreground">{t("mfa.step1")}</p>
              <Picture
                imgTestId="mfa-qr"
                src={mfa.pending.qrCode}
                fit="contain"
                alt={t("mfa.qrAlt")}
                width={200}
                height={200}
                loading="lazy"
                className="h-[200px] w-[200px] self-start rounded-md border border-border bg-background"
                imgClassName="p-2"
              />
              <Field
                id="mfa-secret"
                field="secret"
                label={t("mfa.secretLabel")}
                required
                marked={false}
                refusal={null}
              >
                {(control) => (
                  <input
                    {...control}
                    data-testid="mfa-secret"
                    readOnly
                    value={mfa.pending?.secret ?? ""}
                    className={controlClass(false)}
                  />
                )}
              </Field>
              <p className="text-sm text-foreground">{t("mfa.step2")}</p>
              <Field
                id="mfa-code"
                field="code"
                label={t("mfa.codeLabel")}
                required
                marked={false}
                refusal={null}
              >
                {(control) => (
                  <input
                    {...control}
                    data-testid="mfa-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder={t("mfa.codePlaceholder")}
                    value={enrollCode}
                    onChange={(e) => setEnrollCode(e.target.value)}
                    className={controlClass(false)}
                  />
                )}
              </Field>
              <Button
                variant="ghost"
                size="default"
                type="button"
                data-testid="mfa-verify"
                disabled={mfa.busy || enrollCode.trim() === ""}
                onClick={() => {
                  void mfa.confirmEnrollment(enrollCode).then((ok) => {
                    if (ok) setEnrollCode("");
                  });
                }}
                className={cn(
                  "gap-0 whitespace-normal h-auto py-0 hover:text-primary-foreground",
                  primaryButtonClass,
                )}
              >
                {mfa.busy ? t("auth.working") : t("mfa.verifyActivate")}
              </Button>
              <Button
                variant="ghost"
                size="default"
                type="button"
                onClick={() => {
                  setEnrollCode("");
                  void mfa.cancelEnrollment();
                }}
                disabled={mfa.busy}
                className={cn(
                  "gap-0 whitespace-normal h-auto py-0 hover:text-foreground",
                  secondaryButtonClass,
                )}
              >
                {t("settings.cancel")}
              </Button>
            </div>
          ) : null}
        </Section>

        {/* Section 4 — security. U6-C1-R3a: `id="security"` is the rail's anchor
            target ("Sign-in and security" → /settings#security), so that item can
            be current on its own instead of sharing the highlight with Settings. */}
        <Section id="security" aria-labelledby="settings-security">
          <h2 id="settings-security" className="text-base font-semibold text-foreground">
            {t("settings.security")}
          </h2>

          {/* P1-g: with no password there is nothing to change. The recovery flow
            is the way to set one, so the hint points there instead of showing a
            form that could only ever fail. */}
          {passwordPresent === false ? (
            <p className="mt-4 text-sm text-muted-foreground">{t("settings.setPasswordHint")}</p>
          ) : null}

          <form
            noValidate
            onSubmit={handleChangePassword}
            hidden={passwordPresent === false}
            className="mt-4 flex flex-col gap-3"
          >
            <h3 className="text-sm font-medium text-foreground">{t("settings.changePassword")}</h3>
            <Field
              id="current-password"
              field="current_password"
              label={t("settings.currentPassword")}
              required
              refusal={markOf(passwordGate.marks, "current_password")}
              family={SETTINGS_FORM_REFUSALS}
              gate={passwordGate}
              blank={currentPassword === ""}
            >
              {(control) => (
                <PasswordInput
                  {...control}
                  type="password"
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={controlClass(markOf(passwordGate.marks, "current_password") !== null)}
                />
              )}
            </Field>
            <Field
              id="new-password"
              field="password"
              label={t("settings.newPassword")}
              required
              refusal={markOf(passwordGate.marks, "password")}
              family={SETTINGS_FORM_REFUSALS}
              gate={passwordGate}
              blank={newPassword === ""}
            >
              {(control) => (
                <PasswordInput
                  {...control}
                  type="password"
                  autoComplete="new-password"
                  minLength={MIN_PASSWORD_LENGTH}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={t("auth.passwordPlaceholder")}
                  className={controlClass(markOf(passwordGate.marks, "password") !== null)}
                />
              )}
            </Field>
            <Field
              id="new-password-confirm"
              field="password_again"
              label={t("settings.newPasswordConfirm")}
              required
              refusal={markOf(passwordGate.marks, "password_again")}
              family={SETTINGS_FORM_REFUSALS}
              gate={passwordGate}
              blank={newPasswordAgain === ""}
            >
              {(control) => (
                <PasswordInput
                  {...control}
                  type="password"
                  autoComplete="new-password"
                  minLength={MIN_PASSWORD_LENGTH}
                  required
                  value={newPasswordAgain}
                  onChange={(e) => setNewPasswordAgain(e.target.value)}
                  className={controlClass(markOf(passwordGate.marks, "password_again") !== null)}
                />
              )}
            </Field>
            {messageAt("password")}
            <Button
              variant="ghost"
              size="default"
              type="submit"
              disabled={busy}
              className={cn(
                "gap-0 whitespace-normal h-auto py-0 hover:text-primary-foreground",
                primaryButtonClass,
              )}
            >
              {busy ? t("auth.working") : t("settings.changePassword")}
            </Button>
          </form>

          <form noValidate onSubmit={handleChangeEmail} className="mt-8 flex flex-col gap-3">
            <h3 className="text-sm font-medium text-foreground">{t("settings.changeEmail")}</h3>
            <Field
              id="new-email"
              field="email"
              label={t("settings.newEmail")}
              required
              refusal={markOf(emailGate.marks, "email")}
              family={SETTINGS_FORM_REFUSALS}
              gate={emailGate}
              blank={newEmail.trim() === ""}
            >
              {(control) => (
                <input
                  {...control}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder={t("auth.emailPlaceholder")}
                  className={controlClass(markOf(emailGate.marks, "email") !== null)}
                />
              )}
            </Field>
            {pendingAddress !== null ? (
              <p
                role="status"
                data-testid="settings-email-pending"
                className="text-sm text-muted-foreground"
              >
                {t("settings.emailChangePending").replace("{email}", pendingAddress)}
              </p>
            ) : null}
            {pendingErrorKey !== null ? (
              <p
                role="alert"
                data-testid="settings-email-pending-error"
                className="text-sm text-destructive"
              >
                {t(pendingErrorKey)}
              </p>
            ) : null}
            {messageAt("email")}
            <Button
              variant="ghost"
              size="default"
              type="submit"
              disabled={busy}
              className={cn(
                "gap-0 whitespace-normal h-auto py-0 hover:text-foreground",
                secondaryButtonClass,
              )}
            >
              {busy ? t("auth.working") : t("settings.changeEmail")}
            </Button>
          </form>

          <div data-testid="settings-devices" className="mt-8 flex flex-col gap-3">
            {confirmingSignOutOthers ? (
              <>
                <p className="text-sm text-foreground">{t("settings.signOutOthersConfirm")}</p>
                <Button
                  variant="ghost"
                  size="default"
                  type="button"
                  onClick={() => void handleSignOutOthers()}
                  disabled={busy}
                  className={cn(
                    "gap-0 whitespace-normal h-auto py-0 hover:text-primary-foreground",
                    primaryButtonClass,
                  )}
                >
                  {busy ? t("auth.working") : t("settings.signOutOthersConfirmYes")}
                </Button>
                <Button
                  variant="ghost"
                  size="default"
                  type="button"
                  onClick={() => setConfirmingSignOutOthers(false)}
                  disabled={busy}
                  className={cn(
                    "gap-0 whitespace-normal h-auto py-0 hover:text-foreground",
                    secondaryButtonClass,
                  )}
                >
                  {t("settings.cancel")}
                </Button>
              </>
            ) : (
              <Button
                variant="ghost"
                size="default"
                type="button"
                onClick={() => {
                  reset();
                  setConfirmingSignOutOthers(true);
                }}
                disabled={busy}
                className={cn(
                  "gap-0 whitespace-normal h-auto py-0 hover:text-foreground",
                  secondaryButtonClass,
                )}
              >
                {t("settings.signOutOthers")}
              </Button>
            )}
            {messageAt("devices")}
          </div>
        </Section>

        <ThisDeviceSection />
      </ContentGrid>
    </PageShell>
  );
}

/** A device's abilities do not change while the page is open: nothing to subscribe to. */
const steadyDevice = () => () => {};

/**
 * D272 (turn C2, ruling 1) — "This device": the tap tick's switch. The choice is this device's
 * (browser storage, src/lib/press.ts); the server draws the default (on).
 * D277 (INC-1032) — shown only where the browser can vibrate (canTapTick): the server draws none
 * and a device that can vibrate adds it after hydration. It is the page's last section, so
 * nothing above it moves.
 */
function ThisDeviceSection() {
  const { t } = useI18n();
  const able = useSyncExternalStore(steadyDevice, canTapTick, () => false);
  const on = useSyncExternalStore(subscribeTapTick, tapTickSnapshot, () => true);
  if (!able) return null;
  return (
    <Section aria-labelledby="settings-this-device" testid="settings-this-device">
      <h2 id="settings-this-device" className="text-base font-semibold text-foreground">
        {t("settings.thisDevice.title")}
      </h2>
      <div className="mt-3">
        <Field
          id="settings-tap-tick"
          field="tap_tick"
          label={t("settings.tapTick.label")}
          required={false}
          layout="inline"
          refusal={null}
          hint={<p className="text-sm text-muted-foreground">{t("settings.tapTick.help")}</p>}
        >
          {(control) => (
            <Switch
              {...control}
              data-testid="settings-tap-tick"
              checked={on}
              onCheckedChange={setTapTick}
            />
          )}
        </Field>
      </div>
    </Section>
  );
}
