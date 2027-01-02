import { LoadingState } from "@/components/ui/loading-state";
import { Link } from "@tanstack/react-router";
import { Suspense, useState } from "react";

import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { FormSection } from "@/components/shell/form-section";
import { UserLegalCard } from "@/features/admin/legal/user-legal-card";
import { TranslatorLanguagesCard } from "@/features/admin/translations/translator-card";
import { PageCard } from "@/components/shell/page-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ImpersonationStarter } from "@/features/admin/impersonation/impersonation-starter";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useShell } from "@/components/shell-context";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";

import {
  asksAliasReason,
  PROFILE_EDIT_REFUSALS,
  profileEditRefusalKey,
  UNASSIGNABLE_ROLES,
} from "./admin-users-service";
import { accessRefusalKey } from "./access-refusals";
import {
  useAdminRoles,
  useAdminUser,
  useAdminUserActivity,
  useCountries,
  useRoleAssignment,
  useSetAccountStatus,
  useUpdateProfile,
} from "./use-admin-users";
import { dateFormatter } from "@/lib/format";
import { formatCountryName } from "@/lib/reader-locale";
import { FailureNotice } from "@/components/shell/failure-notice";
import { LoadFailedHere } from "@/components/shell/on-demand-notice";
import { resilientLazy } from "@/lib/resilient-lazy";
import { useMayCall } from "@/features/permissions/use-may-call";

function RecordsUnreachable() {
  return (
    <LoadFailedHere testid="user-records-failed" refreshTestid="user-records-failed-refresh" />
  );
}

const UserRecords = resilientLazy<{ person: string; guard: GuardFn }>(
  () => import("./user-records").then((module) => module.UserRecords),
  "the person's records card",
  RecordsUnreachable,
  { inPlace: true },
);

/**
 * The per-user detail (Phase U1). Buttons are hidden without the matching
 * permission AND every action is independently gated in the definer RPC
 * (Law F3 — defence in depth, the server is the authority).
 */
export function AdminUserDetailPage({ userId }: { userId: string }) {
  const { t, language } = useI18n();
  const { mayCall } = useMayCall();
  const { user: authUser } = useShell();
  /** U1d (INC-077): never offer status controls on your OWN record. */
  const isOwnAccount = authUser?.id === userId;
  const mayUpdate = mayCall({ door: "admin_update_profile" });
  const mayAssign = mayCall({ door: "assign_role" });
  // INC-1310 — each control is switched by the door it calls (DEC-507).
  const mayStatus = mayCall({ door: "admin_set_account_status" });
  const mayRevoke = mayCall({ door: "revoke_role" });

  const { data: user, isLoading, error, refetch } = useAdminUser(userId);
  const activity = useAdminUserActivity(userId);
  const roles = useAdminRoles();
  const status = useSetAccountStatus(userId);
  const { assign, revoke } = useRoleAssignment(userId);

  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState(false);
  const reasonGate = useFormGate();
  const [selectedRole, setSelectedRole] = useState("");

  const fmt = dateFormatter("dayTime", language);
  const when = (value: string | null) => (value ? fmt.format(new Date(value)) : "—");

  /**
   * INC-104 / INC-102 law — PAGES RENDER THEIR SHELL BEFORE THEIR QUERIES.
   * The detail RPC (admin_get_user) is auth-derived: its query only starts once
   * the session identity has settled, so on a cold mobile load it can stall
   * behind the auth settle. Early-returning a bare card left the page with
   * nothing but the footer (AU-3). The shell — container, heading, back link —
   * renders immediately and the body carries a NAMED loading/error/not-found
   * state in place.
   */
  if (isLoading || error || !user) {
    return (
      <div data-testid="admin-user-detail" className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="min-w-0 truncate text-lg font-semibold text-foreground">
            {t("admin.users.detail.identity")}
          </h1>
          <Link
            to="/admin/users"
            className="text-sm text-muted-foreground underline underline-offset-4"
          >
            {t("admin.users.detail.back")}
          </Link>
        </div>
        {isLoading ? (
          <PageCard testid="user-detail-loading">
            <LoadingState
              label={t("admin.users.loading")}
              className="text-sm text-muted-foreground"
            />
          </PageCard>
        ) : error ? (
          <PageCard testid="user-detail-error">
            <FailureNotice
              error={error}
              testid="user-detail-failure"
              subject={t("admin.users.error")}
              onRetry={() => void refetch()}
            />
          </PageCard>
        ) : (
          <PageCard testid="user-not-found">
            <p className="text-sm text-muted-foreground">{t("admin.users.detail.notFound")}</p>
          </PageCard>
        )}
      </div>
    );
  }

  const deactivated = user.accountStatus === "deactivated";
  // INC-1280 (D30) — a door's refusal draws its own words; other failures the notice.
  const statusRefusal = status.error ? accessRefusalKey(status.error, "status") : null;
  const rolesError = assign.error ?? revoke.error;
  const rolesRefusal = rolesError ? accessRefusalKey(rolesError, "roles") : null;
  const assignable = (roles.data ?? []).filter(
    (role) => !UNASSIGNABLE_ROLES.includes(role.name as (typeof UNASSIGNABLE_ROLES)[number]),
  );

  /**
   * U1f — the four sensitive actions run through the step-up gate. `guard`
   * verifies (or asks for) AAL2 first; the RPC itself refuses at aal1 anyway
   * (public.require_step_up_if_needed), so this is UX, not authorization.
   * Non-step-up failures stay on the mutation's own error state (law F4).
   */
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-user-detail" className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="min-w-0 truncate text-lg font-semibold text-foreground">
              {user.displayName}
            </h1>
            <Link
              to="/admin/users"
              className="text-sm text-muted-foreground underline underline-offset-4"
            >
              {t("admin.users.detail.back")}
            </Link>
          </div>

          <PageCard className="space-y-2" testid="user-identity-card">
            <h2 className="text-sm font-semibold text-foreground">
              {t("admin.users.detail.identity")}
            </h2>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <InfoRow label={t("admin.users.col.email")} value={user.email} testid="user-email" />
              <InfoRow label={t("admin.users.detail.alias")} value={user.sellerAlias ?? "—"} />
              <InfoRow label={t("admin.users.col.country")} value={user.homeCountryCode ?? "—"} />
              <InfoRow label={t("admin.users.detail.joined")} value={when(user.createdAt)} />
              <InfoRow
                label={t("admin.users.detail.lastSignIn")}
                value={user.lastSignInAt ? when(user.lastSignInAt) : t("admin.users.detail.never")}
              />
            </dl>
            {/* lovable-lx2 part 2a — this person's conversations in the staff Inbox (who writes to
                whom, never a word), for a reader of the conversations' list. */}
            {mayCall({ door: "admin_conversations" }) ? (
              <Link
                to="/admin/inbox/conversations"
                search={{ person: userId }}
                data-testid="user-conversations-link"
                className="inline-flex min-h-11 items-center text-sm text-primary underline"
              >
                {t("admin.users.detail.conversations")}
              </Link>
            ) : null}
          </PageCard>

          {/* U1g — EDIT PROFILE. Hidden on your own record (same rule as the
              status controls: staff edit themselves in Settings) and hidden
              without profiles:update; the RPC refuses either way. */}
          {isOwnAccount ? (
            <PageCard testid="user-edit-own-note">
              <p data-testid="own-account-note-edit" className="text-sm text-muted-foreground">
                {t("admin.users.status.ownAccount")}
              </p>
            </PageCard>
          ) : mayUpdate ? (
            <AdminUserEditForm
              userId={userId}
              displayName={user.displayName}
              sellerAlias={user.sellerAlias}
              homeCountryCode={user.homeCountryCode}
              guard={guard}
            />
          ) : null}

          {/* lovable-lx6 (items 6, 7) — this person's records (user-records.tsx), for a caller
              whom one of its two doors admits. */}
          {mayCall({ door: "admin_channel_objection_set" }) ||
          mayCall({ door: "admin_hold_set" }) ? (
            <Suspense fallback={null}>
              <UserRecords person={userId} guard={guard} />
            </Suspense>
          ) : null}

          {/* U3 / DEC-016 — VIEW AS. Super-admin only, step-up gated, never on
              your own record. The RPC re-checks all three (law F3). */}
          {!isOwnAccount && mayCall({ door: "begin_impersonation" }) ? (
            <ImpersonationStarter userId={userId} guard={guard} />
          ) : null}

          <PageCard className="space-y-3" testid="user-status-card">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                {t("admin.users.status.title")}
              </h2>
              <Badge data-testid="user-status" variant={deactivated ? "destructive" : "secondary"}>
                {deactivated ? t("admin.users.status.deactivated") : t("admin.users.status.active")}
              </Badge>
            </div>
            {user.statusChangedAt ? (
              <p className="text-xs text-muted-foreground">
                {t("admin.users.status.changedAt")}: {when(user.statusChangedAt)}
                {user.statusReason ? ` · ${user.statusReason}` : ""}
              </p>
            ) : null}

            {isOwnAccount ? (
              <p data-testid="own-account-note" className="text-sm text-muted-foreground">
                {t("admin.users.status.ownAccount")}
              </p>
            ) : mayStatus ? (
              <div className="space-y-2">
                {!deactivated ? (
                  <>
                    <Field
                      id="deactivate-reason"
                      field="reason"
                      label={t("admin.users.status.reasonLabel")}
                      required
                      gate={reasonGate}
                      blank={reason.trim() === ""}
                      refusal={null}
                    >
                      {(control) => (
                        <Input
                          {...control}
                          aria-invalid={reasonError || undefined}
                          aria-describedby={reasonError ? "reason-error" : undefined}
                          data-testid="deactivate-reason"
                          value={reason}
                          placeholder={t("admin.users.status.reasonPlaceholder")}
                          onChange={(event) => {
                            setReason(event.target.value);
                            setReasonError(false);
                          }}
                        />
                      )}
                    </Field>
                    {reasonError ? (
                      <p
                        id="reason-error"
                        role="alert"
                        data-testid="reason-error"
                        className="text-sm text-destructive"
                      >
                        {t("admin.users.status.reasonRequired")}
                      </p>
                    ) : null}
                    <Button
                      variant="destructive"
                      className="min-h-11 w-full sm:w-auto"
                      data-testid="deactivate-user"
                      disabled={status.isPending}
                      onClick={() => {
                        if (!reasonGate.try()) {
                          setReasonError(true);
                          return;
                        }
                        void guard(() =>
                          status.mutateAsync({ status: "deactivated", reason: reason.trim() }),
                        ).catch(() => undefined);
                      }}
                    >
                      {t("admin.users.status.deactivate")}
                    </Button>
                  </>
                ) : (
                  <Button
                    className="min-h-11 w-full sm:w-auto"
                    data-testid="activate-user"
                    disabled={status.isPending}
                    onClick={() => {
                      setReason("");
                      void guard(() => status.mutateAsync({ status: "active" })).catch(
                        () => undefined,
                      );
                    }}
                  >
                    {t("admin.users.status.activate")}
                  </Button>
                )}
                {status.error ? (
                  statusRefusal !== null ? (
                    <p role="alert" data-testid="status-error" className="text-sm text-destructive">
                      {t(statusRefusal)}
                    </p>
                  ) : (
                    <FailureNotice
                      error={status.error}
                      testid="status-error"
                      subject={t("admin.users.status.failed")}
                    />
                  )
                ) : null}
              </div>
            ) : null}
          </PageCard>

          <PageCard className="space-y-3" testid="user-roles-card">
            <h2 className="text-sm font-semibold text-foreground">
              {t("admin.users.roles.title")}
            </h2>
            {user.roles.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("admin.users.roles.none")}</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {user.roles.map((role) => {
                  const locked = UNASSIGNABLE_ROLES.includes(
                    role as (typeof UNASSIGNABLE_ROLES)[number],
                  );
                  return (
                    <li key={role} className="flex items-center gap-1">
                      <Badge variant="outline" data-testid={`role-chip-${role}`}>
                        {role}
                      </Badge>
                      {locked ? (
                        <span className="text-xs text-muted-foreground">
                          {t("admin.users.roles.locked")}
                        </span>
                      ) : mayRevoke ? (
                        <Button
                          variant="ghost"
                          // Bundle 11 C2 — removing a role is a destructive act: red.
                          className="min-h-11 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                          data-testid={`role-remove-${role}`}
                          disabled={revoke.isPending}
                          onClick={() =>
                            void guard(() => revoke.mutateAsync(role)).catch(() => undefined)
                          }
                        >
                          {t("admin.users.roles.remove")}
                        </Button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}

            {mayAssign ? (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="grow">
                  <Field
                    id="assign-role"
                    field="role_name"
                    label={t("admin.users.roles.assign")}
                    required
                    marked={false}
                    refusal={null}
                  >
                    {(control) => (
                      <NativeSelect
                        {...control}
                        data-testid="assign-role-select"
                        className="w-full"
                        value={selectedRole}
                        onChange={(event) => setSelectedRole(event.target.value)}
                      >
                        <option value="">—</option>
                        {assignable.map((role) => (
                          <option key={role.name} value={role.name}>
                            {role.displayName ?? role.name}
                          </option>
                        ))}
                      </NativeSelect>
                    )}
                  </Field>
                </div>
                <Button
                  className="min-h-11"
                  data-testid="assign-role"
                  disabled={selectedRole === "" || assign.isPending}
                  onClick={() =>
                    void guard(() => assign.mutateAsync(selectedRole)).catch(() => undefined)
                  }
                >
                  {t("admin.users.roles.assignAction")}
                </Button>
              </div>
            ) : null}
            {mayAssign && roles.error ? (
              <FailureNotice
                error={roles.error}
                testid="assign-role-list-error"
                subject={t("admin.roles.error")}
                size="line"
                onRetry={() => void roles.refetch()}
              />
            ) : null}
            {assign.error || revoke.error ? (
              rolesRefusal !== null ? (
                <p role="alert" data-testid="roles-error" className="text-sm text-destructive">
                  {t(rolesRefusal)}
                </p>
              ) : (
                <FailureNotice
                  error={assign.error ?? revoke.error}
                  testid="roles-error"
                  subject={t("admin.users.roles.failed")}
                />
              )
            ) : null}
          </PageCard>

          {/* U4b — translator SCOPE (which languages), manage-gated; the RPC
              re-checks translations:manage server-side (law F3). */}
          {mayCall({ door: "admin_set_translator_languages" }) ? (
            <TranslatorLanguagesCard userId={user.userId} guard={guard} />
          ) : null}

          {/* INC-110 — the activity list is NEVER behind a gesture, a
              collapse or a twin-specific branch: the same <ul> renders at 360
              and at 1280, and a background refetch keeps the rows already
              known on screen (law C4: the caption sits BESIDE the rows, it
              never replaces them). */}
          <PageCard className="space-y-3" testid="user-activity-card">
            <h2 className="text-sm font-semibold text-foreground">
              {t("admin.users.activity.title")}
            </h2>
            {(activity.data ?? []).length > 0 ? (
              <ul data-testid="user-activity-list" className="space-y-2 text-sm">
                {(activity.data ?? []).map((row) => (
                  <li key={row.id} data-testid={`activity-${row.action}`} className="min-w-0">
                    <span className="font-medium text-foreground">{row.action}</span>
                    <span className="text-muted-foreground">
                      {" · "}
                      {row.entityType}
                      {" · "}
                      {when(row.createdAt)}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {JSON.stringify(row.meta)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            {activity.isPending ? (
              <LoadingState
                label={t("admin.users.activity.loading")}
                testid="user-activity-loading"
                className="text-sm text-muted-foreground"
              />
            ) : activity.error ? (
              <FailureNotice
                error={activity.error}
                testid="user-activity-error"
                onRetry={() => void activity.refetch()}
              />
            ) : (activity.data ?? []).length === 0 ? (
              <p data-testid="user-activity-empty" className="text-sm text-muted-foreground">
                {t("admin.users.activity.empty")}
              </p>
            ) : null}
          </PageCard>
          <UserLegalCard userId={user.userId} />
        </div>
      )}
    </StepUpGate>
  );
}

/**
 * U1g — EDIT PROFILE FORM.
 *
 * Three columns of the profile only (display name, seller alias, home
 * country). Save runs through the same StepUpGate `guard` as the other
 * sensitive actions; the RPC's refusals are mapped onto translated inline
 * errors (law F4 — nothing is swallowed).
 */
function AdminUserEditForm({
  userId,
  displayName,
  sellerAlias,
  homeCountryCode,
  guard,
}: {
  userId: string;
  displayName: string;
  sellerAlias: string | null;
  homeCountryCode: string | null;
  guard: GuardFn;
}) {
  const { t, language } = useI18n();
  const countries = useCountries();
  const save = useUpdateProfile(userId);

  const [name, setName] = useState(displayName);
  const [alias, setAlias] = useState(sellerAlias ?? "");
  const [country, setCountry] = useState(homeCountryCode ?? "");
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const [saved, setSaved] = useState(false);
  // Bundle 3 step 22 — the reason is asked for only after the door refuses the
  // name for want of one; changing the name withdraws the question.
  const [reasonAsked, setReasonAsked] = useState(false);
  const [reason, setReason] = useState("");
  const gate = useFormGate();
  const nameMark = gate.marks.find((mark) => mark.field === "display_name") ?? null;
  /** Whether the edit-error line's refusal is about a control (the line itself stays). */
  const lineNames = (keys: readonly MessageKey[]) =>
    errorKey !== null && keys.includes(errorKey) ? true : false;
  const aliasLine = lineNames([
    "admin.users.edit.errorAliasTaken",
    "admin.users.edit.errorAliasFormat",
  ]);
  const reasonLine = lineNames(["admin.users.edit.errorAliasReason"]);
  const countryLine = lineNames(["admin.users.edit.errorCountry"]);

  return (
    <FormSection
      testid="user-edit-form"
      title={t("admin.users.edit.title")}
      description={t("admin.users.edit.description")}
      columns={2}
      actions={
        <>
          <Button
            className="min-h-11 w-full sm:w-auto"
            data-testid="edit-save"
            disabled={save.isPending}
            onClick={() => {
              setSaved(false);
              setErrorKey(null);
              if (!gate.try()) return;
              void guard(() =>
                save.mutateAsync({
                  displayName: name.trim(),
                  sellerAlias: alias.trim() === "" ? null : alias.trim(),
                  homeCountryCode: country === "" ? null : country,
                  reason: reasonAsked && reason.trim() !== "" ? reason.trim() : null,
                }),
              )
                .then(() => {
                  setSaved(true);
                  setReasonAsked(false);
                  setReason("");
                })
                .catch((error: unknown) => {
                  if (asksAliasReason(error)) setReasonAsked(true);
                  setErrorKey(profileEditRefusalKey(error));
                });
            }}
          >
            {t("admin.users.edit.save")}
          </Button>
          {saved ? (
            <p data-testid="edit-saved" role="status" className="text-sm text-muted-foreground">
              {t("admin.users.edit.saved")}
            </p>
          ) : null}
          {errorKey ? (
            <p
              id="edit-error"
              data-testid="edit-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {t(errorKey)}
            </p>
          ) : null}
        </>
      }
    >
      <Field
        id="edit-display-name"
        field="display_name"
        label={t("admin.users.edit.displayName")}
        required
        gate={gate}
        blank={name.trim() === ""}
        refusal={nameMark}
        family={PROFILE_EDIT_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            data-testid="edit-display-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setSaved(false);
            }}
          />
        )}
      </Field>

      <Field
        id="edit-seller-alias"
        field="seller_alias"
        label={t("admin.users.edit.alias")}
        required={false}
        refusal={null}
        hint={<p className="text-xs text-muted-foreground">{t("admin.users.edit.aliasHelp")}</p>}
      >
        {(control) => (
          <Input
            {...control}
            aria-invalid={aliasLine ? true : control["aria-invalid"]}
            aria-describedby={
              aliasLine
                ? [control["aria-describedby"], "edit-error"].filter(Boolean).join(" ")
                : control["aria-describedby"]
            }
            data-testid="edit-seller-alias"
            value={alias}
            onChange={(event) => {
              setAlias(event.target.value);
              setSaved(false);
              setReasonAsked(false);
              setReason("");
            }}
          />
        )}
      </Field>

      {reasonAsked ? (
        <Field
          id="edit-alias-reason"
          field="reason"
          label={t("admin.users.edit.aliasReason")}
          required
          marked={false}
          refusal={null}
          hint={
            <p className="text-xs text-muted-foreground">{t("admin.users.edit.aliasReasonHelp")}</p>
          }
        >
          {(control) => (
            <Input
              {...control}
              aria-invalid={reasonLine ? true : control["aria-invalid"]}
              aria-describedby={
                reasonLine
                  ? [control["aria-describedby"], "edit-error"].filter(Boolean).join(" ")
                  : control["aria-describedby"]
              }
              data-testid="edit-alias-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          )}
        </Field>
      ) : null}

      <Field
        id="edit-country"
        field="home_country_code"
        label={t("admin.users.edit.country")}
        required={false}
        refusal={null}
      >
        {(control) => (
          <NativeSelect
            {...control}
            aria-invalid={countryLine ? true : control["aria-invalid"]}
            aria-describedby={
              countryLine
                ? [control["aria-describedby"], "edit-error"].filter(Boolean).join(" ")
                : control["aria-describedby"]
            }
            data-testid="edit-country"
            className="w-full"
            value={country}
            heldLabel={formatCountryName(country, language)}
            onChange={(event) => {
              setCountry(event.target.value);
              setSaved(false);
            }}
          >
            <option value="">{t("admin.users.edit.countryNone")}</option>
            {(countries.data ?? []).map((option) => (
              <option key={option.code} value={option.code}>
                {formatCountryName(option.code, language)}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      {countries.error ? (
        <FailureNotice
          error={countries.error}
          testid="edit-country-list-error"
          subject={t("admin.countries.error")}
          size="line"
          onRetry={() => void countries.refetch()}
        />
      ) : null}
    </FormSection>
  );
}

function InfoRow({ label, value, testid }: { label: string; value: string; testid?: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd data-testid={testid} className="truncate text-foreground">
        {value}
      </dd>
    </div>
  );
}

export default AdminUserDetailPage;
