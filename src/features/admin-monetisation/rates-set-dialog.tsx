import { useState } from "react";

import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { CategoryModal } from "@/components/ui/category-modal";
import { Input } from "@/components/ui/input";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { parseNumber, parseText } from "@/lib/parse-input";

import { MonetisationDialogActions, MonetisationProblemLine } from "./monetisation-dialogs";
import { MONETISATION_REFUSALS, RATES_DOOR_REFUSALS, refusalFor } from "./monetisation-refusals";
import { HAND_NOTE_MAX, HAND_RATE_BELOW, type FxRateRow } from "./monetisation-service";
import { useSetHandRate } from "./use-monetisation";
import { useMonetisationError } from "./use-monetisation-error";

/**
 * L5A2 (ruling 6) — SET A RATE BY HAND: the amount (the currency's units for one unit of the
 * reference currency, typed as a decimal and read as typed — a blank or unreadable answer is
 * never a number) and a note. The browser names no currency for the reference: the label speaks
 * of it in words. The door (`admin_fx_hand_set`) decides; its refusals are read by the page's
 * refusal reader over the rates' own words. Nothing closes on a failure. The dialog's own
 * description says how a hand rate is used; the note's hint (its length, and that the audit log
 * keeps it) sits under the note (DG-11).
 */
export function RatesSetDialog({
  row,
  guard,
  openedBy,
  onClose,
}: {
  row: FxRateRow;
  guard: GuardFn;
  openedBy: string;
  onClose: () => void;
}) {
  const { t, tv } = useI18n();
  const save = useSetHandRate();
  const { refusal, clear, fail, render } = useMonetisationError(RATES_DOOR_REFUSALS);
  const gate = useFormGate();
  const [amount, setAmount] = useState(row.hand === null ? "" : String(row.hand.perUsd));
  const [note, setNote] = useState(row.hand?.note ?? "");
  const prefix = "monetisation-rate-set";

  const submit = () => {
    clear();
    if (!gate.try()) return;
    const typed = parseNumber(amount);
    const noted = parseText(note, { maxLength: HAND_NOTE_MAX });
    if (
      typed.kind !== "number" ||
      typed.value <= 0 ||
      typed.value >= HAND_RATE_BELOW ||
      noted.kind === "invalid"
    ) {
      render("admin.rates.refusal.badValue");
      return;
    }
    const input = {
      currency: row.currency,
      perUsd: typed.value,
      note: noted.kind === "text" ? noted.value : null,
    };
    void guard(async () => {
      try {
        await save.mutateAsync(input);
        onClose();
      } catch (error) {
        fail(error);
      }
    }).catch(fail);
  };

  return (
    <CategoryModal
      testid={prefix}
      openedBy={openedBy}
      title={tv("admin.rates.dialog.title", { currency: row.currency })}
      onClose={onClose}
      description={t("admin.rates.dialog.description")}
      size="narrow"
      footer={
        <MonetisationDialogActions
          onCancel={onClose}
          onSubmit={submit}
          busy={save.isPending}
          cancelTestId={`${prefix}-cancel`}
          submitTestId={`${prefix}-save`}
          submitLabel={t("common.save")}
        />
      }
    >
      <Field
        id={`${prefix}-amount`}
        field="per_usd"
        label={tv("admin.rates.field.amount", { currency: row.currency })}
        required
        gate={gate}
        blank={amount.trim() === ""}
        refusal={refusalFor("per_usd", gate.marks, [])}
        family={MONETISATION_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${prefix}-amount`}
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        )}
      </Field>
      <Field
        id={`${prefix}-note`}
        field="note"
        label={t("admin.rates.field.note")}
        required={false}
        refusal={null}
        hint={
          <p className="min-w-0 break-words text-xs text-muted-foreground">
            {t("admin.rates.field.noteHint")}
          </p>
        }
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${prefix}-note`}
            maxLength={HAND_NOTE_MAX}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        )}
      </Field>
      <MonetisationProblemLine refusal={refusal} testid={`${prefix}-error`} />
    </CategoryModal>
  );
}

export default RatesSetDialog;
