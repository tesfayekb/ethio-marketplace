import { useState, type FormEvent } from "react";
import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";
import type { Refusal } from "@/lib/refusal";
import { translationRefusalKey } from "./translations-service";
import { Input } from "@/components/ui/input";
import {
  KIT_LIMITS,
  KIT_REFUSALS,
  addKitEntry,
  changeKitEntry,
  type KitEntry,
  type KitKind,
} from "./kit-service";
import { ENTRY_FIELDS, fieldRefusal, type ListId, type Run } from "./kit-fields";

export function KitTermEditor({
  lang,
  rtl,
  list,
  kind,
  entry,
  busy,
  run,
  onClose,
}: {
  lang: string;
  rtl: boolean;
  list: ListId;
  kind: KitKind;
  entry: KitEntry | null;
  busy: boolean;
  run: Run;
  onClose: () => void;
}) {
  const { t, tv } = useI18n();
  const [source, setSource] = useState(entry?.source ?? "");
  const [target, setTarget] = useState(entry?.target ?? "");
  const [note, setNote] = useState(entry?.note ?? "");
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const gate = useFormGate();
  const shared = list === "shared";
  const prefix = `kit-${list}-${entry?.id ?? "new"}`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!gate.try()) return;
    setRefusal(null);
    setErrorKey(null);
    const input = {
      lang: shared ? null : lang,
      kind,
      source: source.trim(),
      target: kind === "term" ? target.trim() || null : null,
      note: note.trim() || null,
    };
    void run(() => (entry === null ? addKitEntry(input) : changeKitEntry(entry.id, input)))
      .then((saved) => {
        if (saved) onClose();
      })
      .catch((failure: unknown) => {
        const own = fieldRefusal(failure, ENTRY_FIELDS);
        if (own !== null) setRefusal(own);
        else setErrorKey(translationRefusalKey(failure, KIT_REFUSALS));
      });
  };

  const limit = (value: string, max: number) => (
    <p className="text-xs text-muted-foreground">
      {tv("admin.translations.kit.limit", { count: Array.from(value).length, max })}
    </p>
  );
  const refusalOf = (field: string) =>
    refusal?.field === field ? refusal : (gate.marks.find((mark) => mark.field === field) ?? null);

  return (
    <form className="min-w-0 space-y-3" onSubmit={submit} data-testid="kit-editor" noValidate>
      {shared ? (
        <p className="text-sm text-muted-foreground" data-testid="kit-shared-note">
          {t("admin.translations.kit.shared.note")}
        </p>
      ) : null}
      <Field
        id={`${prefix}-source`}
        field="source"
        gate={gate}
        blank={source.trim() === ""}
        label={t("admin.translations.kit.source")}
        required
        hint={limit(source, KIT_LIMITS.source)}
        refusal={refusalOf("source")}
        family={KIT_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            dir={kind === "keep" && rtl ? "rtl" : "ltr"}
            value={source}
            maxLength={KIT_LIMITS.source}
            data-testid="kit-source"
            onChange={(event) => setSource(event.target.value)}
          />
        )}
      </Field>
      {kind === "term" ? (
        <Field
          id={`${prefix}-target`}
          field="target"
          gate={gate}
          blank={target.trim() === ""}
          label={t("admin.translations.kit.target")}
          required
          hint={limit(target, KIT_LIMITS.target)}
          refusal={refusalOf("target")}
          family={KIT_REFUSALS}
        >
          {(control) => (
            <Input
              {...control}
              dir={rtl ? "rtl" : "ltr"}
              value={target}
              maxLength={KIT_LIMITS.target}
              data-testid="kit-target"
              onChange={(event) => setTarget(event.target.value)}
            />
          )}
        </Field>
      ) : null}
      <Field
        id={`${prefix}-note`}
        field="note"
        label={t("admin.translations.kit.note")}
        required={false}
        hint={limit(note, KIT_LIMITS.note)}
        refusal={refusalOf("note")}
        family={KIT_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            value={note}
            maxLength={KIT_LIMITS.note}
            data-testid="kit-note"
            onChange={(event) => setNote(event.target.value)}
          />
        )}
      </Field>
      {errorKey === null ? null : (
        <p role="alert" className="text-sm text-destructive" data-testid="kit-editor-error">
          {t(errorKey)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" className="min-h-11" disabled={busy} data-testid="kit-save">
          {t("admin.translations.kit.save")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={busy}
          data-testid="kit-cancel"
          onClick={onClose}
        >
          {t("common.cancel")}
        </Button>
      </div>
    </form>
  );
}
