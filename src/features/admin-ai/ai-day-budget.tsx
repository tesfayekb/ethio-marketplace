import { useState } from "react";

import { Field } from "@/components/forms/field";
import { controlClass } from "@/components/forms/control-class";
import { Button } from "@/components/ui/button";
import { CategoryModal } from "@/components/ui/category-modal";
import { PanelSubject } from "@/components/ui/dialog-parts-facade";
import { Input } from "@/components/ui/input";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n, type MessageKey } from "@/i18n";
import type { DoorFamily } from "@/lib/door-family";

import { aiDayRefusalOf, type AiRefusal } from "./ai-refusals";
import { budgetCentsOf, budgetField, spendText, type AiFeatureRow } from "./ai-service";
import { useSetAiDayBudget } from "./use-ai-features";

const AI_DAY_FORM_REFUSALS = {
  words: { badDayBudget: "admin.ai.error.badDayBudget" },
} as const satisfies DoorFamily<{
  doors: never;
  also: { badDayBudget: "parser" };
}>;

/** One feature's UTC-day budget, saved through the page's second-factor gate. */
export function AiDayBudgetDialog({
  row,
  name,
  guard,
  openedBy,
  onClose,
}: {
  row: AiFeatureRow;
  name: string;
  guard: GuardFn;
  openedBy: string;
  onClose: () => void;
}) {
  const { t, tv } = useI18n();
  const save = useSetAiDayBudget();
  const [budget, setBudget] = useState(() => budgetField(row.dailyBudgetCents));
  const [badBudget, setBadBudget] = useState(false);
  const [refusal, setRefusal] = useState<AiRefusal | null>(null);

  const fail = (error: unknown) => {
    const abort = stepUpAbortKey(error);
    if (abort !== undefined) {
      setRefusal(abort === null ? null : { key: abort as MessageKey, raw: null });
      return;
    }
    setRefusal(aiDayRefusalOf(error));
  };

  const submit = () => {
    setRefusal(null);
    setBadBudget(false);
    const parsed = budgetCentsOf(budget);
    if (!parsed.ok) {
      setBadBudget(true);
      return;
    }
    void guard(async () => {
      try {
        await save.mutateAsync({ feature: row.feature, dailyBudgetCents: parsed.cents });
        onClose();
      } catch (error) {
        fail(error);
      }
    }).catch(fail);
  };

  return (
    <CategoryModal
      testid="ai-day-budget"
      openedBy={openedBy}
      title={t("admin.ai.day.title")}
      description={t("admin.ai.day.description")}
      size="default"
      subject={<PanelSubject title={name} testId="ai-day-budget-feature" />}
      footer={
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="touch"
            data-testid="ai-day-budget-cancel"
            onClick={onClose}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            size="touch"
            data-testid="ai-day-budget-save"
            disabled={save.isPending}
            onClick={submit}
          >
            {t("common.save")}
          </Button>
        </div>
      }
      onClose={onClose}
    >
      <p className="text-sm text-muted-foreground" data-testid="ai-day-budget-spend">
        {tv("admin.ai.day.spent", { spent: spendText(row.todaySpentMicrousd) })}
      </p>
      <Field
        id="ai-day-budget-input"
        field="dailyBudgetCents"
        label={t("admin.ai.day.field")}
        required={false}
        refusal={badBudget ? { field: "dailyBudgetCents", reason: "badDayBudget" } : null}
        family={AI_DAY_FORM_REFUSALS}
        hint={<p className="text-xs text-muted-foreground">{t("admin.ai.day.fieldHint")}</p>}
      >
        {(control) => (
          <Input
            {...control}
            data-testid="ai-day-budget-input"
            inputMode="decimal"
            className={controlClass(badBudget, false, "dialog")}
            value={budget}
            onChange={(event) => {
              setBudget(event.target.value);
              setBadBudget(false);
            }}
          />
        )}
      </Field>
      {refusal === null ? null : (
        <p role="alert" data-testid="ai-day-budget-error" className="text-sm text-destructive">
          {t(refusal.key)}
        </p>
      )}
    </CategoryModal>
  );
}

export default AiDayBudgetDialog;
