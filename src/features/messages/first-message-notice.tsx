import { Flag } from "lucide-react";

import { SafetyNote } from "@/components/shell/safety-note";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

/**
 * LX1 part 1 — the note at the top of a conversation, above its first message: messages are
 * checked, the deal stays here until the two meet, nothing is paid in advance. INC-1818 — where the
 * conversation holds a message that can be reported, the note carries Report too: the same act as
 * the conversation's menu, where a person looks when something is wrong.
 */
export function FirstMessageNotice({ onReport }: { onReport?: () => void }) {
  const { t } = useI18n();
  return (
    <SafetyNote
      testid="first-message-notice"
      lines={[t("messages.notice.checked"), t("messages.notice.keep"), t("messages.notice.pay")]}
    >
      {onReport === undefined ? null : (
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <span>{t("messages.notice.wrong")}</span>
          <Button
            type="button"
            variant="outline"
            size="touch"
            data-testid="first-message-report"
            aria-haspopup="dialog"
            onClick={onReport}
          >
            <Flag aria-hidden="true" />
            {t("messages.menu.report")}
          </Button>
        </div>
      )}
    </SafetyNote>
  );
}

export default FirstMessageNotice;
