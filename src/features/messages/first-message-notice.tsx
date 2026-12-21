import { ShieldCheck } from "lucide-react";

import { useI18n } from "@/i18n";

/**
 * LX1 part 1 — the note at the top of a conversation, above its first message: messages are
 * checked, the deal stays here until the two meet, nothing is paid in advance. The safety page's
 * link joins when that page lands.
 */
export function FirstMessageNotice() {
  const { t } = useI18n();
  return (
    <aside
      data-testid="first-message-notice"
      className="flex gap-3 rounded-md border-s-4 border-s-gold bg-muted p-3 text-sm text-foreground"
    >
      <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <ul className="min-w-0 space-y-1">
        <li>{t("messages.notice.checked")}</li>
        <li>{t("messages.notice.keep")}</li>
        <li>{t("messages.notice.pay")}</li>
      </ul>
    </aside>
  );
}

export default FirstMessageNotice;
