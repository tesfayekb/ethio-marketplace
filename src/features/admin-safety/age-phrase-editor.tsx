import { useState } from "react";
import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PanelHeader, PanelBody, PanelFooter } from "@/components/ui/dialog-parts-facade";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useI18n } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";
import { formatCountryName } from "@/lib/reader-locale";
import { AGE_KIND, SCHOOL_KIND, agePhraseProblem } from "./age-phrase-form";
import {
  AGE_PHRASE_REFUSALS,
  type AgePhrase,
  type MarketSwitch,
  type SetAgePhraseInput,
} from "./safety-service";
/** Every stored field is round-tripped, including a language/market no longer in the offered list. */
export function AgePhraseEditor({
  row,
  markets,
  busy,
  problem,
  onClose,
  onSave,
}: {
  row: AgePhrase | null;
  markets: readonly MarketSwitch[];
  busy: boolean;
  problem: string | null;
  onClose: () => void;
  onSave: (input: SetAgePhraseInput) => void;
}) {
  const { t, publicLanguages, language } = useI18n(),
    languageName = useLanguageName(),
    gate = useFormGate();
  const [form, setForm] = useState(row?.form ?? ""),
    [chosenLanguage, setChosenLanguage] = useState(row?.language ?? ""),
    [kind, setKind] = useState(row?.kind ?? AGE_KIND),
    [country, setCountry] = useState(row?.country ?? ""),
    [on, setOn] = useState(row?.on ?? true),
    [badForm, setBadForm] = useState(false);
  const save = () => {
    if (!gate.try()) return;
    const bad = agePhraseProblem(form, kind);
    setBadForm(bad !== null);
    if (bad !== null) return;
    onSave({
      id: row?.id ?? null,
      language: chosenLanguage,
      kind,
      form,
      country: country === "" ? null : country,
      on,
    });
  };
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent bands size="narrow" data-testid="age-phrase-editor">
        <PanelHeader>
          <DialogTitle>
            {t(row === null ? "admin.safety.agePhrases.add" : "admin.safety.agePhrases.edit")}
          </DialogTitle>
          <DialogDescription>{t("admin.safety.agePhrases.body")}</DialogDescription>
        </PanelHeader>
        <PanelBody end>
          <form
            noValidate
            id="age-phrase-form"
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
            className="space-y-3"
          >
            <Field
              id="age-phrase-text"
              field="form"
              label={t("admin.safety.agePhrases.col.form")}
              required
              gate={gate}
              blank={form.trim() === ""}
              refusal={null}
              hint={t("admin.safety.agePhrases.formHint")}
            >
              {(control) => (
                <Input
                  {...control}
                  data-testid="age-phrase-text"
                  value={form}
                  disabled={busy}
                  onChange={(event) => {
                    setForm(event.target.value);
                    setBadForm(false);
                  }}
                />
              )}
            </Field>
            {badForm ? (
              <p
                role="alert"
                data-testid="age-phrase-form-failed"
                className="text-sm text-destructive"
              >
                {t("admin.safety.agePhrases.badForm")}
              </p>
            ) : null}
            <Field
              id="age-phrase-language"
              field="language"
              label={t("admin.safety.agePhrases.col.language")}
              required
              gate={gate}
              blank={chosenLanguage === ""}
              refusal={gate.marks.find((mark) => mark.field === "language") ?? null}
              family={AGE_PHRASE_REFUSALS}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="age-phrase-language"
                  value={chosenLanguage}
                  disabled={busy}
                  onChange={(event) => setChosenLanguage(event.target.value)}
                >
                  <option value="">{t("prim.select.choose")}</option>
                  {publicLanguages.map((item) => (
                    <option key={item.code} value={item.code}>
                      {languageName(item.code)}
                    </option>
                  ))}
                  {chosenLanguage !== "" &&
                  !publicLanguages.some((item) => item.code === chosenLanguage) ? (
                    <option value={chosenLanguage}>{languageName(chosenLanguage)}</option>
                  ) : null}
                </NativeSelect>
              )}
            </Field>
            <Field
              id="age-phrase-kind"
              label={t("admin.safety.agePhrases.col.kind")}
              required
              marked={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="age-phrase-kind"
                  value={kind}
                  disabled={busy}
                  onChange={(event) => setKind(event.target.value)}
                >
                  <option value={AGE_KIND}>{t("admin.safety.agePhrases.kind.age")}</option>
                  <option value={SCHOOL_KIND}>{t("admin.safety.agePhrases.kind.school")}</option>
                  {kind !== AGE_KIND && kind !== SCHOOL_KIND ? (
                    <option value={kind}>{kind}</option>
                  ) : null}
                </NativeSelect>
              )}
            </Field>
            <Field
              id="age-phrase-market"
              label={t("admin.safety.agePhrases.col.market")}
              required
              marked={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="age-phrase-market"
                  value={country}
                  disabled={busy}
                  onChange={(event) => setCountry(event.target.value)}
                >
                  <option value="">{t("admin.safety.agePhrases.everyMarket")}</option>
                  {markets.map((item) => (
                    <option key={item.country} value={item.country}>
                      {formatCountryName(item.country, language)}
                    </option>
                  ))}
                  {country !== "" && !markets.some((item) => item.country === country) ? (
                    <option value={country}>{formatCountryName(country, language)}</option>
                  ) : null}
                </NativeSelect>
              )}
            </Field>
            <Field
              id="age-phrase-on"
              label={t("admin.safety.agePhrases.col.on")}
              required
              marked={false}
              layout="choice"
              refusal={null}
            >
              {(control) => (
                <input
                  {...control}
                  type="checkbox"
                  data-testid="age-phrase-on"
                  checked={on}
                  disabled={busy}
                  className="size-5 accent-primary"
                  onChange={(event) => setOn(event.target.checked)}
                />
              )}
            </Field>
            {problem === null ? null : (
              <p
                role="alert"
                data-testid="age-phrase-save-failed"
                className="text-sm text-destructive"
              >
                {problem}
              </p>
            )}
          </form>
        </PanelBody>
        <PanelFooter>
          <Button
            variant="outline"
            size="touch"
            disabled={busy}
            onClick={onClose}
            data-testid="age-phrase-cancel"
          >
            {t("common.cancel")}
          </Button>
          <Button
            size="touch"
            type="submit"
            form="age-phrase-form"
            disabled={busy}
            data-testid="age-phrase-save"
          >
            {t("admin.safety.agePhrases.save")}
          </Button>
        </PanelFooter>
      </DialogContent>
    </Dialog>
  );
}
