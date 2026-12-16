import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { FailureNotice } from "@/components/shell/failure-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { Switch } from "@/components/ui/switch";
import type { NoticePanel } from "@/config/panels.types";
import { useI18n, type MessageKey } from "@/i18n";
import { readRefusal, refusalText, type RefusalRead } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { NOTICE_REFUSALS } from "./notice-refusals";
import { NOTICE_SETTINGS, noticeChannelLabel, noticeKindLabel } from "./notice-words";
import {
  NOTICE_PREFS_KEY,
  readNoticePrefs,
  setNoticePref,
  type NoticeChannelPref,
  type NoticePrefs,
} from "./notices-service";

/** The word `my_notice_pref_set` takes for the one staff switch. */
const STAFF = "staff";

type Row = { event: string; label: string; channels: readonly NoticeChannelPref[] };

/** The panel's rows: its member events, or the one staff switch (null when there is none). */
function rowsOf(
  read: NoticePrefs,
  panel: NoticePanel,
  t: (key: MessageKey) => string,
): Row[] | null {
  if (panel === "admin")
    return read.staff === null
      ? null
      : [{ event: STAFF, label: t(NOTICE_SETTINGS.staff), channels: read.staff.channels }];
  return read.events
    .filter((event) => event.panel === panel)
    .map((event) => ({
      event: event.event,
      label: t(noticeKindLabel(event.event)),
      channels: event.channels,
    }));
}

/**
 * Stage 3 (LS3A, DEC-664) — ONE PANEL'S NOTICE SETTINGS, under that panel's list. A member panel
 * draws its own events, each with its channels: a switch where the person may switch it, the word
 * "Required" and no switch where they may not. The Admin panel draws the one staff switch, and
 * nothing for a person who reads no staff notice. While no channel can be switched (the e-mail
 * channel is off) the section draws one line that says so, never an empty box (DEC-464). A refused
 * switch is said through the one refusal reader, and the switch keeps the state the door holds.
 */
export function NoticeSettings({ panel }: { panel: NoticePanel }) {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const heading = useId();
  const prefs = useQuery({ queryKey: NOTICE_PREFS_KEY, queryFn: readNoticePrefs, retry: false });
  const [busy, setBusy] = useState<string | null>(null);
  const [refused, setRefused] = useState<RefusalRead | null>(null);

  const rows = prefs.data === undefined ? undefined : rowsOf(prefs.data, panel, t);
  // A person who reads no staff notice has no staff switch: the Admin page draws no section.
  if (rows === null) return null;

  const set = (event: string, channel: string, on: boolean) => {
    const id = `${event}:${channel}`;
    setBusy(id);
    setRefused(null);
    setNoticePref(event, channel, on)
      .then(
        () => refreshAfterWrite(queryClient, { queryKey: NOTICE_PREFS_KEY }),
        (error: unknown) => setRefused(readRefusal(error, NOTICE_REFUSALS)),
      )
      .finally(() => setBusy(null));
  };

  return (
    <section data-testid="notice-settings" aria-labelledby={heading} className="mt-8 min-w-0">
      <h2 id={heading} className="text-base font-semibold text-foreground">
        {t(NOTICE_SETTINGS.title)}
      </h2>
      <div className="mt-3">
        {prefs.error !== null ? (
          <FailureNotice
            error={prefs.error}
            onRetry={() => void prefs.refetch()}
            testid="notice-settings-failed"
          />
        ) : rows === undefined ? (
          <LoadingState
            label={t(NOTICE_SETTINGS.loading)}
            shape="rows"
            testid="notice-settings-loading"
          />
        ) : rows.every((row) => row.channels.length === 0) ? (
          <p data-testid="notice-settings-none" className="text-sm text-muted-foreground">
            {t(NOTICE_SETTINGS.none)}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {rows
              .filter((row) => row.channels.length > 0)
              .map((row) => (
                <li
                  key={row.event}
                  role="group"
                  aria-label={row.label}
                  data-testid={`notice-setting-${row.event}`}
                  className="py-3"
                >
                  <p className="text-sm font-medium text-foreground">{row.label}</p>
                  {row.channels.map((channel) => {
                    const id = `${row.event}:${channel.channel}`;
                    const name = t(noticeChannelLabel(channel.channel));
                    return channel.mayMute ? (
                      <Field
                        key={channel.channel}
                        id={`${heading}-${id}`}
                        label={name}
                        required={false}
                        layout="inline"
                        refusal={null}
                      >
                        {(control) => (
                          <Switch
                            {...control}
                            data-testid={`notice-setting-${row.event}-${channel.channel}`}
                            checked={channel.on}
                            disabled={busy !== null}
                            onCheckedChange={(on) => set(row.event, channel.channel, on)}
                          />
                        )}
                      </Field>
                    ) : (
                      <p
                        key={channel.channel}
                        data-testid={`notice-setting-${row.event}-${channel.channel}`}
                        className="mt-1 text-sm text-muted-foreground"
                      >
                        {name}: {t(NOTICE_SETTINGS.required)}
                      </p>
                    );
                  })}
                </li>
              ))}
          </ul>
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
    </section>
  );
}

export default NoticeSettings;
