import { useState } from "react";

import { FieldSelect } from "@/components/forms/field-select";
import { Button } from "@/components/ui/button";
import { CategoryModal } from "@/components/ui/category-modal";
import { PanelSubject } from "@/components/ui/dialog-parts-facade";
import { useCountryChoices } from "@/features/admin/use-country-choices";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";

import {
  TRANSLATION_REFUSALS,
  translationRefusalKey,
  type LanguageRow,
} from "./translations-service";
import { useUpsertLanguage } from "./use-translations";

/**
 * LWM part 2 — where a language is spoken, changed after it was added: the language menu offers a
 * country its own languages first. The other cells travel as they are stored.
 */
export function LanguageCountriesDialog({
  row,
  guard,
  onClose,
}: {
  row: LanguageRow;
  guard: GuardFn;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const upsert = useUpsertLanguage();
  const choices = useCountryChoices();
  const [codes, setCodes] = useState<string[]>(row.countryCodes);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const save = () => {
    setErrorKey(null);
    void guard(async () => {
      await upsert.mutateAsync({
        code: row.code,
        nameEn: row.nameEn,
        nameNative: row.nameNative,
        rtl: row.rtl,
        countryCodes: codes,
      });
      onClose();
    }).catch((failure: unknown) => setErrorKey(translationRefusalKey(failure)));
  };
  return (
    <CategoryModal
      testid="lang-countries-dialog"
      openedBy={`lang-actions-${row.code}`}
      title={t("admin.translations.add.countries")}
      onClose={onClose}
      description={t("admin.translations.countries.hint")}
      size="default"
      subject={<PanelSubject title={row.nameNative || row.nameEn} />}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            size="touch"
            data-testid="lang-countries-cancel"
            onClick={onClose}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            size="touch"
            data-testid="lang-countries-submit"
            disabled={upsert.isPending || choices.read.isLoading || choices.read.error !== null}
            onClick={save}
          >
            {t("common.save")}
          </Button>
        </>
      }
    >
      <FieldSelect
        {...choices}
        id="lang-countries"
        field="countryCodes"
        label={t("admin.translations.add.countries")}
        required={false}
        refusal={null}
        family={TRANSLATION_REFUSALS}
        multiple
        value={codes}
        onChange={(next) => setCodes([...next].sort())}
      />
      {errorKey === null ? null : (
        <p role="alert" data-testid="lang-countries-error" className="text-sm text-destructive">
          {t(errorKey)}
        </p>
      )}
    </CategoryModal>
  );
}
