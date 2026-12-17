import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

import { Field } from "@/components/forms/field";
import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { Switch } from "@/components/ui/switch";
import type { NoticePanel } from "@/config/panels.types";
import { useI18n } from "@/i18n";
import { readRefusal, refusalText, type RefusalRead } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { NOTICE_REFUSALS } from "./notice-refusals";
import {
  NOTICE_SETTINGS,
  NOTICE_SETTINGS_ANCHOR,
  STAFF_NOTICE_KINDS,
  noticeChannelLabel,
  noticeKindLabel,
  noticeKindTells,
  staffSwitchLabel,
} from "./notice-words";
import {
  NOTICE_PREFS_KEY,
  readNoticePrefs,
  setNoticePref,
  type NoticeChannelPref,
  type NoticePrefs,
} from "./notices-service";

/** The word `my_notice_pref_set` takes for the one staff switch. */
const STAFF = "staff";
type Row = { event: string; channels: readonly NoticeChannelPref[] };
/**
 * What a panel's section draws out of the door's answer: a row for every kind, the one staff
 * switch's channels (Admin alone), and whether the person gets no staff notice at all.
 */
type Shown = { rows: Row[]; staff: readonly NoticeChannelPref[]; noStaff: boolean };

/**
 * A member panel's kinds are the door's own events of that panel. The Admin panel's are the staff
 * kinds of the client's list (the door answers no staff event): each goes out in the app alone,
 * and the door's one staff switch sits above them.
 */
function shownOf(read: NoticePrefs, panel: NoticePanel): Shown {
  if (panel === "admin")
    return read.staff === null
      ? { rows: [], staff: [], noStaff: true }
      : {
          rows: STAFF_NOTICE_KINDS.map((event) => ({ event, channels: [] })),
          staff: read.staff.channels,
          noStaff: false,
        };
  return {
    rows: read.events
      .filter((event) => event.panel === panel)
      .map((event) => ({ event: event.event, channels: event.channels })),
    staff: [],
    noStaff: false,
  };
}

/**
 * Stage 3 (LS3A, DEC-664; LS3B, INC-1658) — THE SECTION "NOTIFICATIONS" OF A PANEL'S SETTINGS PAGE.
 * A row for every kind of notice of the panel: its name, one line of what it tells, "In the app"
 * with the lock and "Required" (never a switch), and one more cell for each channel the door
 * lists: a switch where the person may mute it, the lock and "Required" where they may not. While
 * no channel is on for the site the rows are drawn with the in-app cell alone, never a sentence in
 * their place. A member panel with no kind draws no section at all (the Account panel today); a
 * `quiet` section (the Account page's) also draws nothing while its read is out, so a page whose
 * panel has no kind never shows a block that then leaves. A failed read is always said, with Retry.
 * The Admin panel draws the door's one staff switch above the staff kinds, or the one line that the
 * person gets no staff notice. A refused switch is said through the one refusal reader, and the
 * switch keeps the state the door holds.
 */
export function NoticeSettings({
  panel,
  quiet = false,
  intro,
}: {
  panel: NoticePanel;
  /** No block while the read is out: the section appears once the door answers a kind. */
  quiet?: boolean;
  /** A line under the heading (the Admin page's scope line and its link). */
  intro?: ReactNode;
}) {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const heading = useId();
  const prefs = useQuery({ queryKey: NOTICE_PREFS_KEY, queryFn: readNoticePrefs, retry: false });
  const [busy, setBusy] = useState<string | null>(null);
  const [refused, setRefused] = useState<RefusalRead | null>(null);

  const shown = prefs.data === undefined ? undefined : shownOf(prefs.data, panel);
  const failed = prefs.error !== null;
  // A panel with no kind has no section; a quiet section waits for the answer before it draws.
  if (!failed && shown === undefined && quiet) return null;
  if (!failed && shown !== undefined && shown.rows.length === 0 && !shown.noStaff) return null;

  const set = (event: string, channel: string, on: boolean) => {
    setBusy(`${event}:${channel}`);
    setRefused(null);
    setNoticePref(event, channel, on)
      .then(
        () => refreshAfterWrite(queryClient, { queryKey: NOTICE_PREFS_KEY }),
        (error: unknown) => setRefused(readRefusal(error, NOTICE_REFUSALS)),
      )
      .finally(() => setBusy(null));
  };
  const required = (name: string, testid: string) => (
    <p
      key={testid}
      data-testid={testid}
      className="flex min-h-6 items-center gap-1.5 text-sm text-muted-foreground"
    >
      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        {name}: {t(NOTICE_SETTINGS.required)}
      </span>
    </p>
  );
  const toggle = (event: string, channel: NoticeChannelPref, label: string) => (
    <Field
      key={channel.channel}
      id={`${heading}-${event}:${channel.channel}`}
      label={label}
      required={false}
      layout="inline"
      refusal={null}
    >
      {(control) => (
        <Switch
          {...control}
          data-testid={`notice-setting-${event}-${channel.channel}`}
          checked={channel.on}
          disabled={busy !== null}
          onCheckedChange={(on) => set(event, channel.channel, on)}
        />
      )}
    </Field>
  );

  return (
    <Section id={NOTICE_SETTINGS_ANCHOR} testid="notice-settings" aria-labelledby={heading}>
      <h2 id={heading} className="text-base font-semibold text-foreground">
        {t("nav.notifications")}
      </h2>
      {intro}
      <div className="mt-3">
        {failed ? (
          <FailureNotice
            error={prefs.error}
            onRetry={() => void prefs.refetch()}
            testid="notice-settings-failed"
          />
        ) : shown === undefined ? (
          <LoadingState
            label={t(NOTICE_SETTINGS.loading)}
            shape="rows"
            testid="notice-settings-loading"
          />
        ) : shown.noStaff ? (
          <p data-testid="notice-settings-no-staff" className="text-sm text-muted-foreground">
            {t(NOTICE_SETTINGS.noStaff)}
          </p>
        ) : (
          <>
            {shown.staff.length === 0 ? null : (
              <div data-testid="notice-settings-staff" className="border-b border-border pb-3">
                {shown.staff.map((channel) =>
                  toggle(STAFF, channel, t(staffSwitchLabel(channel.channel))),
                )}
              </div>
            )}
            <ul className="divide-y divide-border">
              {shown.rows.map((row) => {
                const name = t(noticeKindLabel(row.event));
                const tells = noticeKindTells(row.event);
                return (
                  <li
                    key={row.event}
                    role="group"
                    aria-label={name}
                    data-testid={`notice-setting-${row.event}`}
                    className="flex flex-col gap-2 py-3 md:flex-row md:items-start md:justify-between md:gap-6"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{name}</p>
                      {tells === null ? null : (
                        <p className="mt-0.5 text-sm text-muted-foreground">{t(tells)}</p>
                      )}
                    </div>
                    <div className="flex min-w-0 shrink-0 flex-col gap-1 md:flex-row md:items-center md:gap-6">
                      {required(t(NOTICE_SETTINGS.inApp), `notice-setting-${row.event}-app`)}
                      {row.channels.map((channel) => {
                        const label = t(noticeChannelLabel(channel.channel));
                        return channel.mayMute
                          ? toggle(row.event, channel, label)
                          : required(label, `notice-setting-${row.event}-${channel.channel}`);
                      })}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        {refused === null || refused.silent ? null : (
          <p
            role="alert"
            data-testid="notice-settings-refused"
            className="mt-2 text-sm text-destructive"
          >
            {refusalText(refused, t, undefined, language)}
          </p>
        )}
      </div>
    </Section>
  );
}

export default NoticeSettings;
