import { useState, type FormEvent } from "react";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";
import type { Refusal } from "@/lib/refusal";
import { translationRefusalKey } from "./translations-service";
import { CARD_SURFACE } from "@/components/layout/surface";
import { Textarea } from "@/components/ui/textarea";
import { KIT_LIMITS, KIT_REFUSALS, setKitGuide } from "./kit-service";
import { GUIDE_FIELDS, fieldRefusal, type Run } from "./kit-fields";

export function KitStyleEditor({
  lang,
  rtl,
  guide,
  mayStyle,
  busy,
  run,
}: {
  lang: string;
  rtl: boolean;
  guide: string | null;
  mayStyle: boolean;
  busy: boolean;
  run: Run;
}) {
  const { t, tv } = useI18n();
  const [text, setText] = useState(guide ?? "");
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const removing = text.trim() === "" && guide !== null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setRefusal(null);
    setErrorKey(null);
    void run(
      () => setKitGuide(lang, text),
      removing ? "admin.translations.kit.style.removed" : "admin.translations.kit.style.saved",
    ).catch((failure: unknown) => {
      const own = fieldRefusal(failure, GUIDE_FIELDS);
      if (own !== null) setRefusal(own);
      else setErrorKey(translationRefusalKey(failure, KIT_REFUSALS));
    });
  };

  return (
    <section className={`${CARD_SURFACE} min-w-0 space-y-3 p-4`} data-testid="kit-guide">
      <div className="space-y-1">
        <h2 className="font-display text-base font-semibold">
          {t("admin.translations.kit.style.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("admin.translations.kit.style.help")}</p>
      </div>
      {mayStyle ? (
        <form className="min-w-0 space-y-3" onSubmit={submit} noValidate>
          <Field
            id={`kit-guide-${lang}`}
            field="guide"
            label={t("admin.translations.kit.style.title")}
            required={false}
            hint={
              <p className="text-xs text-muted-foreground" data-testid="kit-guide-count">
                {tv("admin.translations.kit.limit", {
                  count: Array.from(text).length,
                  max: KIT_LIMITS.guide,
                })}
              </p>
            }
            refusal={refusal}
            family={KIT_REFUSALS}
          >
            {(control) => (
              <Textarea
                {...control}
                dir={rtl ? "rtl" : "ltr"}
                rows={6}
                value={text}
                maxLength={KIT_LIMITS.guide}
                data-testid="kit-guide-text"
                onChange={(event) => setText(event.target.value)}
              />
            )}
          </Field>
          {removing ? (
            <p className="text-sm text-muted-foreground" data-testid="kit-guide-remove-note">
              {t("admin.translations.kit.style.removeNote")}
            </p>
          ) : null}
          {errorKey === null ? null : (
            <p role="alert" className="text-sm text-destructive" data-testid="kit-guide-error">
              {t(errorKey)}
            </p>
          )}
          <Button type="submit" className="min-h-11" disabled={busy} data-testid="kit-guide-save">
            {t("admin.translations.kit.style.save")}
          </Button>
        </form>
      ) : guide === null ? (
        <p className="text-sm text-muted-foreground" data-testid="kit-guide-empty">
          {t("admin.translations.kit.style.empty")}
        </p>
      ) : (
        <p className="whitespace-pre-wrap break-words text-sm" dir={rtl ? "rtl" : "ltr"}>
          {guide}
        </p>
      )}
    </section>
  );
}
