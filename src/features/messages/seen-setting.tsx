import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/i18n";
import { readRefusal, refusalText, type RefusalRead } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import {
  MESSAGING_PREFS_KEY,
  SEEN_REFUSALS,
  readMessagingPrefs,
  setSeenMarks,
} from "./seen-setting-service";

/**
 * lovable-lset3 (INC-1701, DEC-677, DEC-754) — THE SECTION "MESSAGES" OF MY SETTINGS: the person's
 * own Seen switch, with one line of what it does. Nothing is drawn while the read is out, so the
 * page shows no block that then changes; a failed read is said, with Retry. A refused switch is
 * said through the one refusal reader, and the switch keeps the state the door holds.
 */
export function SeenSetting() {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const heading = useId();
  const prefs = useQuery({
    queryKey: MESSAGING_PREFS_KEY,
    queryFn: readMessagingPrefs,
    retry: false,
  });
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState<RefusalRead | null>(null);
  const failed = prefs.error !== null;
  if (!failed && prefs.data === undefined) return null;

  const set = (on: boolean) => {
    setBusy(true);
    setRefused(null);
    setSeenMarks(on)
      .then(
        () => refreshAfterWrite(queryClient, { queryKey: MESSAGING_PREFS_KEY }),
        (error: unknown) => setRefused(readRefusal(error, SEEN_REFUSALS)),
      )
      .finally(() => setBusy(false));
  };

  return (
    <Section testid="seen-setting" aria-labelledby={heading}>
      <h2 id={heading} className="text-base font-semibold text-foreground">
        {t("nav.messages")}
      </h2>
      <div className="mt-3">
        {failed || prefs.data === undefined ? (
          <FailureNotice
            error={prefs.error}
            onRetry={() => void prefs.refetch()}
            testid="seen-setting-failed"
          />
        ) : (
          <Field
            id={`${heading}-seen`}
            field="seen_marks"
            label={t("settings.seen.label")}
            required={false}
            layout="inline"
            refusal={null}
            hint={<p className="text-sm text-muted-foreground">{t("settings.seen.help")}</p>}
          >
            {(control) => (
              <Switch
                {...control}
                data-testid="seen-setting-switch"
                checked={prefs.data.seenMarks}
                disabled={busy}
                onCheckedChange={set}
              />
            )}
          </Field>
        )}
        {refused === null || refused.silent ? null : (
          <p
            role="alert"
            data-testid="seen-setting-refused"
            className="mt-2 text-sm text-destructive"
          >
            {refusalText(refused, t, undefined, language)}
          </p>
        )}
      </div>
    </Section>
  );
}

export default SeenSetting;
