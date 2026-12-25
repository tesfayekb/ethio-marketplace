import { useState } from "react";

import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n";

/** What the confirm is for: the checks marked as passed, the feature turned on, or turned off. */
export type FeatureAsk = "ready" | "on" | "off";

/** The note's limit: the doors take 1 to 280 characters. */
export const FEATURE_NOTE_MAX = 280;

/**
 * lovable-lx2 part 1 (DEC-720) — THE CONFIRM OF ONE FEATURE'S CHANGE, in place under its row: what
 * will happen, in words (it starts now, it stops now and nothing is deleted, or the checks are
 * marked and nothing is switched on), a note that is kept in the audit log, and two buttons.
 * Nothing changes until the door answers. The door's refusal of the note is said under the note.
 */
export function MarketFeatureConfirm({
  id,
  ask,
  feature,
  country,
  charges,
  busy,
  noteRefused,
  onCancel,
  onConfirm,
}: {
  /** The row's own id: the note's and the group's ids are made from it. */
  id: string;
  ask: FeatureAsk;
  /** The feature's name and the country's, as the sentences say them. */
  feature: string;
  country: string;
  charges: boolean;
  busy: boolean;
  /** The door refused the note (`badValue:note`). */
  noteRefused: boolean;
  onCancel: () => void;
  onConfirm: (note: string) => void;
}) {
  const { t, tv } = useI18n();
  const [note, setNote] = useState("");
  const trimmed = note.trim();
  const tooLong = Array.from(trimmed).length > FEATURE_NOTE_MAX;
  return (
    <div
      role="group"
      aria-label={feature}
      data-testid="market-feature-confirm"
      data-ask={ask}
      className="min-w-0 space-y-2"
    >
      <div className="space-y-1 text-sm" data-testid="market-feature-confirm-words">
        {ask === "ready" ? (
          <p>{t("admin.countries.features.readyConfirm")}</p>
        ) : (
          <p>
            {tv(
              ask === "on"
                ? "admin.countries.features.confirmOn"
                : "admin.countries.features.confirmOff",
              { feature, country },
            )}
          </p>
        )}
        {ask === "on" && charges ? <p>{t("admin.countries.features.charges")}</p> : null}
      </div>
      <Field
        id={`${id}-note`}
        field="note"
        label={t("admin.countries.features.note")}
        required={true}
        refusal={null}
        hint={
          <>
            <p className="text-xs text-muted-foreground">
              {t("admin.countries.features.noteHelp")}
            </p>
            {tooLong || noteRefused ? (
              <p
                role="alert"
                data-testid="market-feature-note-refused"
                className="text-sm text-destructive"
              >
                {t("admin.countries.error.badValue.note")}
              </p>
            ) : null}
          </>
        }
      >
        {(control) => (
          <Textarea
            {...control}
            rows={2}
            data-testid="market-feature-note"
            value={note}
            disabled={busy}
            onChange={(event) => setNote(event.target.value)}
          />
        )}
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="touch"
          data-testid="market-feature-confirm-cancel"
          disabled={busy}
          onClick={onCancel}
        >
          {t("common.cancel")}
        </Button>
        <Button
          type="button"
          variant={ask === "off" ? "destructive" : "default"}
          size="touch"
          data-testid="market-feature-confirm-yes"
          disabled={busy || trimmed === "" || tooLong}
          onClick={() => onConfirm(trimmed)}
        >
          {t(
            ask === "ready"
              ? "admin.countries.features.markReady"
              : ask === "on"
                ? "admin.countries.features.turnOn"
                : "admin.countries.features.turnOff",
          )}
        </Button>
      </div>
    </div>
  );
}

export default MarketFeatureConfirm;
