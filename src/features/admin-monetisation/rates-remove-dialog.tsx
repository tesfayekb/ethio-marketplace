import { TriangleAlert } from "lucide-react";

import { CategoryModal } from "@/components/ui/category-modal";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";

import { MonetisationDialogActions, MonetisationProblemLine } from "./monetisation-dialogs";
import { RATES_DOOR_REFUSALS } from "./monetisation-refusals";
import { useClearHandRate } from "./use-monetisation";
import { useMonetisationError } from "./use-monetisation-error";

/**
 * L5A2 (ruling 6) — REMOVE A HAND RATE: a confirmation in the removal look (red). The door
 * (`admin_fx_hand_clear`) decides, behind the page's second sign-in guard; a refusal stays in
 * the dialog as its words, and nothing closes on a failure.
 */
export function RatesRemoveDialog({
  currency,
  guard,
  openedBy,
  onClose,
}: {
  currency: string;
  guard: GuardFn;
  openedBy: string;
  onClose: () => void;
}) {
  const { t, tv } = useI18n();
  const remove = useClearHandRate();
  const { refusal, clear, fail } = useMonetisationError(RATES_DOOR_REFUSALS);
  const prefix = "monetisation-rate-remove";

  const submit = () => {
    clear();
    void guard(async () => {
      try {
        await remove.mutateAsync({ currency });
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
      title={t("admin.rates.remove")}
      onClose={onClose}
      description={tv("admin.rates.removeConfirm", { currency })}
      size="narrow"
      tone="danger"
      icon={<TriangleAlert />}
      footer={
        <MonetisationDialogActions
          onCancel={onClose}
          onSubmit={submit}
          busy={remove.isPending}
          cancelTestId={`${prefix}-cancel`}
          submitTestId={`${prefix}-confirm`}
          submitLabel={t("admin.rates.remove")}
          destructive
        />
      }
    >
      <MonetisationProblemLine refusal={refusal} testid={`${prefix}-error`} />
    </CategoryModal>
  );
}

export default RatesRemoveDialog;
