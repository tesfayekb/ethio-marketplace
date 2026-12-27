import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { NativeSelect } from "@/components/ui/native-select";
import { useI18n } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";

import type { WriterLevel } from "./inbox-service";
import { WRITER_LEVEL_WORDS } from "./inbox-words";

const LEVELS = ["off", "draft", "alone"] as const;

/**
 * lovable-lx7 (item 2) — CHANGE LEVEL: the market (Every market, or one of the site's open
 * markets; a market the read names and the list no longer holds stays in the choice) and the
 * level (Off, Drafts for staff, Answers alone). Choosing a market shows the level that stands for
 * it. The door's refusal stands above the buttons and the choices stay.
 */
export function LevelEditor({
  first,
  levels,
  markets,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  /** The market the editor opens on; null is every market. */
  first: string | null;
  levels: readonly WriterLevel[];
  /** The site's open markets, by code. */
  markets: readonly string[];
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (country: string | null, level: string) => void;
}) {
  const { t, language } = useI18n();
  const id = useId();
  /** The level that stands for a market: its own, or every market's. */
  const standing = (country: string | null) =>
    levels.find((row) => row.country === country)?.level ??
    levels.find((row) => row.country === null)?.level ??
    LEVELS[0];
  const [country, setCountry] = useState(first ?? "");
  const [level, setLevel] = useState(() => standing(first));
  const own = levels.flatMap((row) => (row.country === null ? [] : [row.country]));
  const listed = [...markets, ...[...own, country].filter((c) => c !== "" && !markets.includes(c))];
  const choices = [...new Set(listed)];
  // A level the list does not know stays in the choice as it came.
  const offered = LEVELS.some((one) => one === level) ? LEVELS : [...LEVELS, level];
  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid="inbox-writer-editor" bands size="narrow">
        <PanelHeader>
          <AlertDialogTitle>{t("admin.inbox.drafts.level.title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("admin.inbox.drafts.levels.guide.what")}
          </AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <div className="min-w-0 space-y-3">
            <Field
              id={`${id}-market`}
              field="market"
              label={t("admin.inbox.drafts.col.market")}
              required
              marked={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="inbox-writer-market"
                  className="w-full"
                  value={country}
                  disabled={busy}
                  onChange={(event) => {
                    setCountry(event.target.value);
                    setLevel(standing(event.target.value === "" ? null : event.target.value));
                  }}
                >
                  <option value="">{t("admin.inbox.topics.everyMarket")}</option>
                  {choices.map((code) => (
                    <option key={code} value={code}>
                      {formatCountryName(code, language)}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <Field
              id={`${id}-level`}
              field="level"
              label={t("admin.inbox.drafts.col.level")}
              required
              marked={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="inbox-writer-level"
                  className="w-full"
                  value={level}
                  disabled={busy}
                  onChange={(event) => setLevel(event.target.value)}
                >
                  {offered.map((one) => {
                    const key = ownValue(WRITER_LEVEL_WORDS, one);
                    return (
                      <option key={one} value={one}>
                        {key === undefined ? one : t(key)}
                      </option>
                    );
                  })}
                </NativeSelect>
              )}
            </Field>
            <ActionMessage tone="error" testid="inbox-writer-problem" text={refusal} />
          </div>
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel disabled={busy} data-testid="inbox-writer-cancel">
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            className="min-h-11"
            data-testid="inbox-writer-save"
            disabled={busy}
            onClick={() => onSave(country === "" ? null : country, level)}
          >
            {t("admin.inbox.drafts.level.save")}
          </Button>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default LevelEditor;
