import { useState } from "react";

import { Field } from "@/components/forms/field";
import { controlClass } from "@/components/forms/control-class";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n";

import { POLICY_WORDS } from "./policy-words";
import { SafetyConfirm } from "./safety-confirm";
import { ownValue } from "@/lib/own-key";
import {
  MEANING_MAX,
  type SafetyPolicyEntry,
  type SetScreeningMeaningInput,
} from "./safety-service";

/**
 * Part D (D1): a code's meaning in its own dialog, so a pinned code reaches its
 * meaning without its kind, market or active. Single-line fields: the door
 * refuses a control character, a line break included. The door judges every
 * limit; its refusal arrives as `refusal`.
 */
export function MeaningEditor({
  entry,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  entry: SafetyPolicyEntry;
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: SetScreeningMeaningInput) => void;
}) {
  const { t } = useI18n();
  const prefix = `safety-meaning-${entry.code}`;
  const [refuses, setRefuses] = useState(entry.refuses);
  const [allows, setAllows] = useState(entry.allows);
  const words = ownValue(POLICY_WORDS, entry.code);
  return (
    <SafetyConfirm
      testid={prefix}
      open
      title={t("admin.safety.meaning.title")}
      body={
        <p className="text-sm">
          <span className="font-medium">{words === undefined ? entry.code : t(words)}</span>{" "}
          <code className="text-xs text-muted-foreground">{entry.code}</code>
        </p>
      }
      action={t("admin.safety.meaning.save")}
      busy={busy}
      refusal={refusal}
      onCancel={onCancel}
      onConfirm={(reason) => onSave({ code: entry.code, refuses, allows, reason })}
    >
      <Field
        id={`${prefix}-refuses`}
        field="refuses"
        label={t("admin.safety.policy.refuses")}
        required={false}
        marked={false}
        refusal={null}
        hint={
          <p className="text-xs text-muted-foreground">{t("admin.safety.meaning.refusesHint")}</p>
        }
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${prefix}-refuses`}
            className={controlClass(false, refuses.trim() === "", "dialog")}
            value={refuses}
            maxLength={MEANING_MAX}
            disabled={busy}
            onChange={(event) => setRefuses(event.target.value)}
          />
        )}
      </Field>
      <Field
        id={`${prefix}-allows`}
        field="allows"
        label={t("admin.safety.policy.allows")}
        required={false}
        marked={false}
        refusal={null}
        hint={
          <p className="text-xs text-muted-foreground">{t("admin.safety.meaning.allowsHint")}</p>
        }
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${prefix}-allows`}
            className={controlClass(false, allows.trim() === "", "dialog")}
            value={allows}
            maxLength={MEANING_MAX}
            disabled={busy}
            onChange={(event) => setAllows(event.target.value)}
          />
        )}
      </Field>
    </SafetyConfirm>
  );
}

export default MeaningEditor;
