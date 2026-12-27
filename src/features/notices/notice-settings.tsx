import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { Suspense, useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { LoadFailedHere } from "@/components/shell/on-demand-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/i18n";
import { readRefusal, refusalText, type RefusalRead } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { resilientLazy } from "@/lib/resilient-lazy";

import { NOTICE_REFUSALS } from "./notice-refusals";
import {
  noticeSettingsDrawn,
  noticeSettingsShown,
  type NoticeSettingsPage,
  type NoticeSettingsRow,
} from "./notice-settings-rows";
import {
  NOTICE_SETTINGS,
  NOTICE_SETTINGS_ANCHOR,
  noticeChannelLabel,
  noticeKindLabel,
  noticeKindTells,
  staffSwitchLabel,
} from "./notice-words";
import {
  NOTICE_PREFS_KEY,
  TELEGRAM_KEY,
  readNoticePrefs,
  readTelegram,
  setNoticePref,
  type NoticeChannelPref,
} from "./notices-service";

function TelegramUnreachable() {
  return (
    <LoadFailedHere testid="telegram-unreachable" refreshTestid="telegram-unreachable-refresh" />
  );
}

/** The card is fetched only for a visit that draws it. */
const TelegramCard = resilientLazy<object>(
  () => import("./telegram-card").then((module) => module.TelegramCard),
  "the Telegram card",
  TelegramUnreachable,
  { inPlace: true },
);

/** The word `my_notice_pref_set` takes for the one staff switch. */
const STAFF = "staff";
/** The channel whose cells are drawn only while the person's link stands. */
const TELEGRAM = "telegram";

/**
 * Stage 3 (LS3A, DEC-664; LS3B, INC-1658, DEC-702) — THE SECTION "NOTIFICATIONS" OF A SETTINGS
 * PAGE. A row for every kind of notice the page holds (notice-settings-rows.ts): its name, one line
 * of what it tells, "In the app" with the lock and "Required" (never a switch), and one more cell
 * for each channel the door lists: a switch where the person may mute it, the lock and "Required"
 * where they may not. While no channel is on for the site the rows are drawn with the in-app cell
 * alone, never a sentence in their place. My settings also draws, for a person who reads staff
 * notices, the group "Staff work": the door's one staff switch first, then the staff kinds; losing
 * the staff role removes that group and nothing else. A page with no row and no group draws no
 * section at all (My settings for a member today); a `quiet` section (My settings') also draws
 * nothing while its read is out, so a page with nothing to set never shows a block that then
 * leaves. A failed read is always said, with Retry. A refused switch is said through the one
 * refusal reader, and the switch keeps the state the door holds.
 *
 * INC-1665 — a list's item keeps no role (a role takes it out of its list): the kind's group and
 * its name sit on the item's one child (LIR-1, src/components/ui/list-items.census.test.ts).
 *
 * lovable-lx6 (item 5) — THE TELEGRAM CARD stands above the section (telegram-card.tsx), with its
 * own read: it is drawn whether or not the section has a row. A kind's Telegram cell is the
 * channel's own, drawn from the door's row like e-mail's, and only while the person's link stands.
 */
export function NoticeSettings(props: {
  /** The Settings page the section sits in: My settings (account) or Seller settings (selling). */
  panel: NoticeSettingsPage;
  /** No block while the read is out: the section appears once the door answers a row. */
  quiet?: boolean;
}) {
  // The card's own read, shared by its key with the section below and the card itself.
  const link = useQuery({ queryKey: TELEGRAM_KEY, queryFn: readTelegram, retry: false });
  // Shut for the site, or with no bot, and no link of the person's: no card, and nothing of it is
  // fetched. While the read is out nothing is drawn.
  const card =
    link.isError ||
    (link.isSuccess && (link.data.linked || (link.data.open && link.data.bot !== null)));
  return (
    <>
      {card ? (
        <Suspense fallback={null}>
          <TelegramCard />
        </Suspense>
      ) : null}
      <NoticeSection {...props} />
    </>
  );
}

function NoticeSection({
  panel,
  quiet = false,
}: {
  /** The Settings page the section sits in: My settings (account) or Seller settings (selling). */
  panel: NoticeSettingsPage;
  /** No block while the read is out: the section appears once the door answers a row. */
  quiet?: boolean;
}) {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const heading = useId();
  const prefs = useQuery({ queryKey: NOTICE_PREFS_KEY, queryFn: readNoticePrefs, retry: false });
  // The card's own read, shared by its key: no link (or no answer yet) draws no Telegram cell.
  const telegram = useQuery({ queryKey: TELEGRAM_KEY, queryFn: readTelegram, retry: false });
  const linked = telegram.data?.linked === true;
  const drawn = (channels: readonly NoticeChannelPref[]) =>
    channels.filter((channel) => channel.channel !== TELEGRAM || linked);
  const [busy, setBusy] = useState<string | null>(null);
  const [refused, setRefused] = useState<RefusalRead | null>(null);

  const shown = prefs.data === undefined ? undefined : noticeSettingsShown(prefs.data, panel);
  const failed = prefs.error !== null;
  // A page with nothing to set has no section; a quiet section waits for the answer before it draws.
  if (!failed && shown === undefined && quiet) return null;
  if (!failed && shown !== undefined && !noticeSettingsDrawn(shown)) return null;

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

  const kinds = (rows: readonly NoticeSettingsRow[]) => (
    <ul className="divide-y divide-border">
      {rows.map((row) => {
        const name = t(noticeKindLabel(row.event));
        const tells = noticeKindTells(row.event);
        return (
          <li key={row.event}>
            <div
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
                {drawn(row.channels).map((channel) => {
                  const label = t(noticeChannelLabel(channel.channel));
                  return channel.mayMute
                    ? toggle(row.event, channel, label)
                    : required(label, `notice-setting-${row.event}-${channel.channel}`);
                })}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );

  return (
    <Section id={NOTICE_SETTINGS_ANCHOR} testid="notice-settings" aria-labelledby={heading}>
      <h2 id={heading} className="text-base font-semibold text-foreground">
        {t("nav.notifications")}
      </h2>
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
        ) : (
          <>
            {shown.rows.length === 0 ? null : kinds(shown.rows)}
            {shown.staffWork === null ? null : (
              <div
                data-testid="notice-settings-staff-work"
                className={shown.rows.length === 0 ? undefined : "mt-4"}
              >
                <h3 className="text-sm font-semibold text-foreground">
                  {t(NOTICE_SETTINGS.staffWork)}
                </h3>
                {drawn(shown.staffWork.channels).length === 0 ? null : (
                  <div
                    data-testid="notice-settings-staff"
                    className="mt-2 border-b border-border pb-3"
                  >
                    {drawn(shown.staffWork.channels).map((channel) =>
                      toggle(STAFF, channel, t(staffSwitchLabel(channel.channel))),
                    )}
                  </div>
                )}
                {kinds(shown.staffWork.rows)}
              </div>
            )}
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
